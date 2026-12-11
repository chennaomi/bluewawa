import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { contactTopics } from '../templates/contact-topics.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const filterScript = fs.readFileSync(path.join(root, 'insights', 'assets', 'filter.js'), 'utf8');

function makeClassList(initial = []) {
  const set = new Set(initial);
  return {
    add: name => set.add(name),
    remove: name => set.delete(name),
    contains: name => set.has(name)
  };
}

function makeTab({ filter, label = '', heading }) {
  const attrs = new Map(filter === 'all' ? [['aria-current', 'true']] : []);
  const listeners = {};
  return {
    dataset: { filter, label, heading },
    setAttribute: (k, v) => attrs.set(k, v),
    removeAttribute: k => attrs.delete(k),
    getAttribute: k => attrs.get(k) ?? null,
    addEventListener: (name, fn) => { listeners[name] = fn; },
    click() { listeners.click({ preventDefault() {} }); }
  };
}

function makeCard(slug, category, featured = false) {
  return {
    id: `guide-${slug}`,
    dataset: { category },
    hidden: false,
    parentElement: null,
    classList: makeClassList(featured ? ['guide-card', 'featured-guide'] : ['guide-card'])
  };
}

function filterFixture(search = '') {
  const tabs = [
    makeTab({ filter: 'all', heading: 'Build your next move.' }),
    makeTab({ filter: 'china-market-planning', label: 'China planning', heading: 'China market planning.' }),
    makeTab({ filter: 'rednote', label: 'Rednote', heading: 'Rednote guides.' }),
    makeTab({ filter: 'wechat', label: 'WeChat', heading: 'WeChat guides.' })
  ];
  const featuredCard = makeCard('rednote-vs-wechat', 'china-market-planning', true);
  const gridCards = [
    makeCard('evaluate-china-social-media-agency', 'china-market-planning'),
    makeCard('rednote-juguang-ads', 'rednote'),
    makeCard('rednote-account-setup', 'rednote'),
    makeCard('wechat-service-account-vs-mini-program', 'wechat')
  ];
  const allCards = [featuredCard, ...gridCards];

  const featuredSection = {
    hidden: false,
    children: [featuredCard],
    querySelector: () => featuredCard,
    append(node) {
      if (node.parentElement && node.parentElement !== this) {
        node.parentElement.children = node.parentElement.children.filter(c => c !== node);
      }
      if (!this.children.includes(node)) this.children.push(node);
      node.parentElement = this;
    }
  };
  featuredCard.parentElement = featuredSection;

  const guideGrid = {
    children: [...gridCards],
    get firstElementChild() { return this.children[0] || null; },
    prepend(node) {
      if (node.parentElement) {
        node.parentElement.children = node.parentElement.children.filter(c => c !== node);
      }
      this.children.unshift(node);
      node.parentElement = this;
    }
  };
  for (const card of gridCards) card.parentElement = guideGrid;

  const heading = { textContent: 'Build your next move.' };
  const status = { textContent: '5 guides · Strategy, budgets & delivery' };
  const nav = { querySelectorAll: () => tabs };
  const windowListeners = {};
  const location = {
    search,
    get href() { return `https://www.bluewawa.media/insights/${this.search}`; }
  };
  const history = {
    lastUrl: '/insights/',
    replaceState(_state, _title, nextUrl) {
      this.lastUrl = nextUrl;
      const parsed = new URL(nextUrl, 'https://www.bluewawa.media');
      location.search = parsed.search;
    }
  };
  const document = {
    querySelector: selector => ({
      '[data-topic-filter]': nav,
      '.featured-section': featuredSection,
      '.guide-grid': guideGrid
    })[selector] || null,
    querySelectorAll: selector => selector === '.guide-card[data-category]' ? allCards : [],
    getElementById: id => ({ 'guides-title': heading, 'guides-status': status })[id] || null
  };
  const window = {
    location,
    history,
    addEventListener: (name, fn) => { windowListeners[name] = fn; }
  };

  vm.runInNewContext(filterScript, { document, window, URL, URLSearchParams });
  return { tabs, featuredSection, featuredCard, guideGrid, allCards, heading, status, history, location, windowListeners };
}

test('category tabs filter cards, relocate matching featured guide and restore all view', () => {
  const fixture = filterFixture();
  const [allTab, planningTab, rednoteTab, wechatTab] = fixture.tabs;

  // Filter by Rednote
  rednoteTab.click();
  assert.equal(fixture.featuredSection.hidden, true);
  assert.equal(rednoteTab.getAttribute('aria-current'), 'true');
  assert.equal(allTab.getAttribute('aria-current'), null);
  assert.equal(fixture.heading.textContent, 'Rednote guides.');
  assert.equal(fixture.status.textContent, 'Showing 2 Rednote guides');
  assert.equal(fixture.history.lastUrl, '/insights/?category=rednote');
  assert.deepEqual(
    fixture.allCards.filter(c => !c.hidden).map(c => c.id),
    ['guide-rednote-juguang-ads', 'guide-rednote-account-setup']
  );

  // Filter by China planning (featured card moves into grid without featured-guide class)
  planningTab.click();
  assert.equal(fixture.featuredSection.hidden, true);
  assert.equal(fixture.featuredCard.parentElement, fixture.guideGrid);
  assert.equal(fixture.featuredCard.classList.contains('featured-guide'), false);
  assert.equal(fixture.guideGrid.firstElementChild, fixture.featuredCard);
  assert.equal(fixture.status.textContent, 'Showing 2 China planning guides');
  assert.deepEqual(
    fixture.allCards.filter(c => !c.hidden).map(c => c.id),
    ['guide-rednote-vs-wechat', 'guide-evaluate-china-social-media-agency']
  );

  // Filter by WeChat (single guide uses singular noun)
  wechatTab.click();
  assert.equal(fixture.featuredCard.parentElement, fixture.featuredSection);
  assert.equal(fixture.featuredCard.classList.contains('featured-guide'), true);
  assert.equal(fixture.status.textContent, 'Showing 1 WeChat guide');
  assert.equal(fixture.history.lastUrl, '/insights/?category=wechat');

  // Restore All guides
  allTab.click();
  assert.equal(fixture.featuredSection.hidden, false);
  assert.equal(fixture.featuredCard.parentElement, fixture.featuredSection);
  assert.equal(fixture.featuredCard.classList.contains('featured-guide'), true);
  assert.equal(fixture.heading.textContent, 'Build your next move.');
  assert.equal(fixture.status.textContent, '5 guides · Strategy, budgets & delivery');
  assert.equal(fixture.history.lastUrl, '/insights/');
  assert.equal(fixture.allCards.every(c => !c.hidden), true);
});

test('initial ?category query filters immediately while unknown values fall back safely', () => {
  const valid = filterFixture('?category=wechat');
  assert.equal(valid.featuredSection.hidden, true);
  assert.equal(valid.heading.textContent, 'WeChat guides.');
  assert.equal(valid.status.textContent, 'Showing 1 WeChat guide');

  for (const hostile of ['?category=unknown', '?category=%3Cscript%3Ealert(1)%3C/script%3E']) {
    const fallback = filterFixture(hostile);
    assert.equal(fallback.featuredSection.hidden, false);
    assert.equal(fallback.heading.textContent, 'Build your next move.');
    assert.equal(fallback.allCards.every(c => !c.hidden), true);
  }
});

test('every published insight markdown file has a registered contact topic', () => {
  const files = fs.readdirSync(path.join(root, 'content', 'insights')).filter(f => f.endsWith('.md'));
  for (const file of files) {
    const raw = fs.readFileSync(path.join(root, 'content', 'insights', file), 'utf8');
    const meta = JSON.parse(raw.match(/^---\r?\n([\s\S]+?)\r?\n---/)[1]);
    assert.ok(Object.hasOwn(contactTopics, meta.slug), `${file} (${meta.slug}) is missing from contactTopics`);
  }
});

test('all insights meet title/description budgets, dual Rednote naming, and zero-orphan linking', () => {
  const dir = path.join(root, 'content', 'insights');
  const articles = fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(file => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const [, fm, body] = raw.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/);
    const meta = JSON.parse(fm);
    const bodySlugs = [...body.matchAll(/\]\(\/insights\/([a-z0-9-]+)\/\)/g)].map(m => m[1]);
    const serviceLinks = [...body.matchAll(/\]\((\/(?:rednote-marketing|wechat-marketing)\/)\)/g)].map(m => m[1]);
    return { ...meta, file, bodySlugs, serviceLinks };
  });

  for (const article of articles) {
    const fullTitle = `${article.title} | Bluewawa`;
    assert.ok(fullTitle.length <= 72, `${article.slug}: full <title> too long (${fullTitle.length} chars): ${fullTitle}`);
    assert.ok(article.description.length <= 160, `${article.slug}: meta description too long (${article.description.length} chars)`);
    if (article.categoryId === 'rednote') {
      assert.match(article.title, /Rednote/i, `${article.slug}: missing Rednote in title`);
      assert.match(article.title, /Xiaohongshu/i, `${article.slug}: missing Xiaohongshu in title`);
    }
    assert.ok(article.serviceLinks.length >= 1, `${article.slug}: missing contextual body link to service page`);
    const incomingBody = articles.filter(other => other.slug !== article.slug && other.bodySlugs.includes(article.slug)).length;
    const incomingRelated = articles.filter(other => other.slug !== article.slug && other.relatedGuides.some(r => r.slug === article.slug)).length;
    assert.ok(incomingBody >= 1, `${article.slug}: has 0 incoming body links`);
    assert.ok(incomingRelated >= 1, `${article.slug}: has 0 incoming relatedGuides links`);
  }
});

