// Run with: node tests/purpose-list.cjs. Uses only Node's built-in modules.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];

const elements = new Map();
function el(id) {
  if (!elements.has(id)) {
    elements.set(id, {
      innerHTML: '', textContent: '', value: '', placeholder: '', hidden: false,
      style: {}, dataset: {},
      classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
      addEventListener() {}, setAttribute() {}, focus() {}, blur() {},
    });
  }
  return elements.get(id);
}

const store = new Map();
const ctx = vm.createContext({
  URL, URLSearchParams, console, Date, Math,
  location: new URL('https://atrium.example/?lang=zh'),
  navigator: { language: 'zh-CN' },
  localStorage: {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(k, String(v)); },
  },
  window: { innerWidth: 1280, innerHeight: 860, addEventListener() {} },
  document: {
    title: '', documentElement: { dataset: {} },
    getElementById: el, addEventListener() {},
  },
  setTimeout() {}, clearTimeout() {}, setInterval() {},
});

vm.runInContext(source.replace('startApp();', ''), ctx);
ctx.demo = JSON.parse(fs.readFileSync(path.join(root, 'demo/data.json'), 'utf8'));

const buckets = vm.runInContext('buildBuckets(demo)', ctx);
const allLinkCount = ['daily', 'markets', 'library', 'home', 'systems'].reduce((n, k) => n + buckets[k].length, 0);
const expectedLinks = ctx.demo.services.filter(s => s.url).length
  + (ctx.demo.bookmarks || []).filter(b => b.url).length
  + (ctx.demo.apps || []).filter(a => a.url).length;

assert.equal(allLinkCount, expectedLinks, 'all services, bookmarks, and apps map into domains');
assert.equal(buckets.nodes.length, ctx.demo.devices.length, 'all Tailnet devices appear in Nodes');

vm.runInContext('state.data = demo; state.buckets = buildBuckets(demo); initLang(demo.lang); renderUI();', ctx);
assert(el('bot-svg').innerHTML.includes('pkG'), 'Pocket Bot renders');
assert(el('caps').innerHTML.includes('工程'), 'domain bar renders');
assert(el('stream').innerHTML.includes('sec-daily-0'), 'horizontal swipe pages render');
assert(el('pager-nav').innerHTML.includes('data-page="0"'), 'page indicator dots render');
assert(el('dock').innerHTML.includes('dock-item'), 'floating bottom dock renders');

vm.runInContext('state.query = "gitea"; renderUI();', ctx);
assert(el('stream').innerHTML.includes('Gitea'), 'global search finds matching service');

// Auto-frequency Dock ranking (max 5 items)
vm.runInContext('state.query = ""; const g = state.buckets.systems.find(x => x.name === "Gitea"); recordClick(g.url); recordClick(g.url); renderUI();', ctx);
const dockMatches = el('dock').innerHTML.match(/class="dock-item"/g) || [];
assert.equal(dockMatches.length, 5, 'dock holds at most 5 items');
assert(el('dock').innerHTML.indexOf('Gitea (2)') !== -1, 'most-clicked service promotes into dock with count');

// PWA assets check
const manifestPath = path.join(root, 'public/manifest.webmanifest');
assert(fs.existsSync(manifestPath), 'manifest.webmanifest exists');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert.equal(manifest.display, 'standalone', 'manifest uses standalone display');
for (const icon of manifest.icons) {
  assert(fs.existsSync(path.join(root, 'public', icon.src)), `icon exists: ${icon.src}`);
}
assert(fs.existsSync(path.join(root, 'public/sw.js')), 'sw.js exists');

console.log(`Passed: ${allLinkCount} entries + ${buckets.nodes.length} devices, Liquid Glass scrollable icon stream, dock, search, and PWA assets verified.`);
