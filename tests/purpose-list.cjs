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
      addEventListener() {}, focus() {}, blur() {},
    });
  }
  return elements.get(id);
}

const ctx = vm.createContext({
  URL, URLSearchParams, console, Date, Math,
  location: new URL('https://atrium.example/?lang=zh'),
  navigator: { language: 'zh-CN' },
  localStorage: { getItem() { return null; }, setItem() {} },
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

vm.runInContext('state.data = demo; state.buckets = buildBuckets(demo); state.activeDomain = "markets"; renderUI();', ctx);
assert(el('bot-svg').innerHTML.includes('pkG'), 'Pocket Bot renders');
assert(el('caps').innerHTML.includes('市场'), 'domain dock renders');
assert(el('sheet').innerHTML.includes('sh-head'), 'selected domain opens sheet');

vm.runInContext('state.query = "gitea"; renderUI();', ctx);
assert(el('sheet').innerHTML.includes('Gitea'), 'global search finds matching service');

console.log(`Passed: ${allLinkCount} entries + ${buckets.nodes.length} devices, Pocket Bot, domain dock and search verified.`);
