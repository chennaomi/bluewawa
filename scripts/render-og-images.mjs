import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = path.join(root, 'insights', 'assets');
const ogDir = path.join(assetsDir, 'og');

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].filter(Boolean);
  return candidates.find(candidate => fs.existsSync(candidate)) || null;
}

function pngDimensions(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') {
    throw new Error(`${file}: not a valid PNG`);
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function renderHtmlToPng(browser, html, outputPath, width, height) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bluewawa-og-'));
  const htmlFile = path.join(tempDir, 'render.html');
  try {
    fs.writeFileSync(htmlFile, html, 'utf8');
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    execFileSync(browser, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--force-device-scale-factor=1',
      `--window-size=${width},${height}`,
      `--screenshot=${outputPath}`,
      pathToFileURL(htmlFile).href
    ], { stdio: 'pipe' });
    const size = pngDimensions(outputPath);
    if (size.width !== width || size.height !== height) {
      throw new Error(`${outputPath}: expected ${width}x${height}, got ${size.width}x${size.height}`);
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function svgWrapper(svgMarkup, width, height) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${width}px; height: ${height}px; overflow: hidden; background: #182E66; }
  svg { display: block; width: ${width}px; height: ${height}px; }
</style>
</head>
<body>${svgMarkup}</body>
</html>`;
}

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="180" viewBox="0 0 600 180" role="img" aria-label="Bluewawa Media logo">
  <rect width="600" height="180" fill="#182E66"/>
  <rect x="246" y="42" width="272" height="96" fill="#FFCE06"/>
  <text x="50" y="116" font-family="Georgia, 'Times New Roman', serif" font-size="82" font-weight="700" letter-spacing="-1">
    <tspan fill="#4391D4">Blue</tspan><tspan x="262" fill="#150D13">wawa</tspan><tspan x="526" fill="#BD5A3D">.</tspan>
  </text>
</svg>`;

export function renderOgImages({ force = false, covers = null } = {}) {
  const browser = findBrowser();
  fs.mkdirSync(ogDir, { recursive: true });
  const coverNames = (covers
    ? [...new Set(covers)]
    : fs.readdirSync(assetsDir).filter(file => file.endsWith('.svg')).map(file => path.basename(file, '.svg'))
  ).sort();

  const rendered = [];
  for (const cover of coverNames) {
    const sourcePath = path.join(assetsDir, `${cover}.svg`);
    const pngPath = path.join(ogDir, `${cover}.png`);
    const needsRender = force || !fs.existsSync(pngPath) || fs.statSync(sourcePath).mtimeMs > fs.statSync(pngPath).mtimeMs;
    if (!needsRender) continue;
    if (!browser) {
      throw new Error(`Cannot render ${path.relative(root, pngPath)}: no Chrome/Edge binary found (set CHROME_PATH).`);
    }
    const html = svgWrapper(fs.readFileSync(sourcePath, 'utf8'), 1200, 630);
    renderHtmlToPng(browser, html, pngPath, 1200, 630);
    rendered.push(path.relative(root, pngPath));
  }

  const logoPath = path.join(root, 'logo.png');
  if (force || !fs.existsSync(logoPath)) {
    if (!browser) {
      throw new Error('Cannot render logo.png: no Chrome/Edge binary found (set CHROME_PATH).');
    }
    renderHtmlToPng(browser, svgWrapper(logoSvg, 600, 180), logoPath, 600, 180);
    rendered.push('logo.png');
  }

  return rendered;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const force = process.argv.includes('--force');
  const rendered = renderOgImages({ force });
  console.log(rendered.length ? `Rendered ${rendered.length} PNG asset(s): ${rendered.join(', ')}` : 'All OG PNG assets and logo.png are up to date.');
}
