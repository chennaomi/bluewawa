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

const appleIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Bluewawa icon">
  <rect width="180" height="180" fill="#182E66"/>
  <circle cx="90" cy="90" r="72" fill="#FFCE06"/>
  <text x="90" y="124" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="104" font-weight="700" fill="#4391D4">B</text>
</svg>`;

function serviceOgHtml({ kicker, line1, accentWord, line2, subtitle, accentColor, badgeText, route }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; overflow: hidden; background: #182E66; }
  body {
    background: radial-gradient(1300px 820px at 20% 10%, #1F3B82 0%, #182E66 52%, #11224E 100%);
    color: #FAF6EE;
    font-family: 'Segoe UI', Arial, sans-serif;
    position: relative;
  }
  .frame {
    position: absolute;
    inset: 0;
    padding: 52px 68px 46px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 24px;
    border-bottom: 1px solid rgba(250,246,238,0.16);
  }
  .logo {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 40px;
    font-weight: 700;
    letter-spacing: -0.5px;
  }
  .logo .b { color: #4391D4; }
  .logo .w { background: #FFCE06; color: #150D13; padding: 1px 7px; margin-left: 2px; }
  .logo .dot { color: #BD5A3D; }
  .kicker {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 3.5px;
    color: rgba(250,246,238,0.8);
    text-transform: uppercase;
  }
  .kicker-dot {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: ${accentColor};
  }
  .hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 40px;
    padding: 12px 0;
  }
  .title {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 82px;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -2px;
    max-width: 820px;
  }
  .title .accent { color: #FFCE06; font-style: italic; }
  .sub {
    margin-top: 22px;
    font-size: 22px;
    line-height: 1.45;
    color: rgba(250,246,238,0.78);
    max-width: 760px;
  }
  .badge {
    width: 184px;
    height: 184px;
    border-radius: 50%;
    border: 2px solid rgba(250,246,238,0.22);
    display: flex;
    align-items: center;
    justify-content: center;
    transform: rotate(-6deg);
    flex-shrink: 0;
    position: relative;
  }
  .badge-inner {
    width: 158px;
    height: 158px;
    border-radius: 50%;
    border: 3.5px solid ${accentColor};
    background: rgba(15,30,72,0.65);
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-family: 'Microsoft YaHei', 'SimHei', sans-serif;
    font-size: 38px;
    font-weight: 700;
    color: #FAF6EE;
    letter-spacing: 2px;
  }
  .footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 22px;
    border-top: 1px solid rgba(250,246,238,0.16);
    font-size: 17px;
    color: rgba(250,246,238,0.74);
  }
  .route { font-weight: 700; color: #FAF6EE; letter-spacing: 0.8px; }
</style>
</head>
<body>
  <div class="frame">
    <div class="header">
      <div class="logo"><span class="b">Blue</span><span class="w">wawa</span><span class="dot">.</span></div>
      <div class="kicker"><span class="kicker-dot"></span>${kicker}</div>
    </div>
    <div class="hero">
      <div>
        <div class="title">${line1} <span class="accent">${accentWord}</span><br>${line2}</div>
        <div class="sub">${subtitle}</div>
      </div>
      <div class="badge"><div class="badge-inner">${badgeText}</div></div>
    </div>
    <div class="footer">
      <div class="route">${route}</div>
      <div>China-based · Bilingual Strategy &amp; Execution</div>
    </div>
  </div>
</body>
</html>`;
}

const staticRenders = [
  {
    file: 'apple-touch-icon.png',
    width: 180,
    height: 180,
    html: () => svgWrapper(appleIconSvg, 180, 180)
  },
  {
    file: path.join('assets', 'og-rednote.png'),
    width: 1200,
    height: 630,
    html: () => serviceOgHtml({
      kicker: 'Rednote · Xiaohongshu',
      line1: 'Rednote',
      accentWord: 'Marketing',
      line2: 'for Global Brands.',
      subtitle: 'Localized Chinese notes, search discovery, Pugongying creator seeding and Juguang ads.',
      accentColor: '#FF2442',
      badgeText: '小红书',
      route: 'bluewawa.media/rednote-marketing'
    })
  },
  {
    file: path.join('assets', 'og-wechat.png'),
    width: 1200,
    height: 630,
    html: () => serviceOgHtml({
      kicker: 'WeChat Ecosystem',
      line1: 'WeChat',
      accentWord: 'Marketing',
      line2: 'for Global Brands.',
      subtitle: 'Official Accounts, Channels, Mini Programs and private-traffic conversion journeys.',
      accentColor: '#07C160',
      badgeText: '微信',
      route: 'bluewawa.media/wechat-marketing'
    })
  }
];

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

  for (const asset of staticRenders) {
    const outPath = path.join(root, asset.file);
    if (force || !fs.existsSync(outPath)) {
      if (!browser) {
        throw new Error(`Cannot render ${asset.file}: no Chrome/Edge binary found (set CHROME_PATH).`);
      }
      renderHtmlToPng(browser, asset.html(), outPath, asset.width, asset.height);
      rendered.push(asset.file);
    }
  }

  return rendered;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const force = process.argv.includes('--force');
  const rendered = renderOgImages({ force });
  console.log(rendered.length ? `Rendered ${rendered.length} PNG asset(s): ${rendered.join(', ')}` : 'All OG PNG assets and logo.png are up to date.');
}
