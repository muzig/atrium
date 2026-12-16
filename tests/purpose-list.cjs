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
      children: [], style: {}, dataset: {},
      classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
      addEventListener() {}, focus() {}, blur() {},
    });
  }
  return elements.get(id);
}

const ctx = vm.createContext({
  URL, URLSearchParams, console, Math,
  location: new URL('https://atrium.example/?lang=zh'),
  navigator: { language: 'zh-CN' },
  localStorage: { getItem() { return null; }, setItem() {} },
  window: { innerWidth: 1280, innerHeight: 860, devicePixelRatio: 1, addEventListener() {} },
  document: {
    title: '', body: { appendChild() {} },
    getElementById: el,
    createElement: () => el('tmp'),
    addEventListener() {},
  },
  setTimeout() {}, clearTimeout() {}, setInterval() {}, requestAnimationFrame() {},
});

vm.runInContext(source.replace('startApp();', ''), ctx);
ctx.demo = JSON.parse(fs.readFileSync(path.join(root, 'demo/data.json'), 'utf8'));

const buckets = vm.runInContext('buildBuckets(demo)', ctx);
const allLinkCount = ['daily', 'markets', 'library', 'home', 'systems'].reduce((n, k) => n + buckets[k].length, 0);
const expectedLinks = ctx.demo.services.filter(s => s.url).length
  + (ctx.demo.bookmarks || []).filter(b => b.url).length
  + (ctx.demo.apps || []).filter(a => a.url).length;

assert.equal(allLinkCount, expectedLinks, 'all services, bookmarks, and apps map into buildings');
assert.equal(buckets.nodes.length, ctx.demo.devices.length, 'all Tailnet devices appear in Nodes building');
assert.equal(vm.runInContext("classifyEntry({ name: 'Stock Atlas', tags: ['Finance'] }, 'service')", ctx), 'markets');
assert.equal(vm.runInContext("classifyEntry({ name: 'Tempo', tags: ['Daily'] }, 'service')", ctx), 'daily');
assert.equal(vm.runInContext("classifyEntry({ name: 'Immich', tags: ['Photos'] }, 'service')", ctx), 'home');
assert.equal(vm.runInContext("classifyEntry({ name: 'Gitea', tags: ['Dev'] }, 'service')", ctx), 'systems');
assert.equal(vm.runInContext("classifyEntry({ name: 'Docmost', tags: ['Learning'] }, 'service')", ctx), 'library');

vm.runInContext('state.data = demo; state.buckets = buildBuckets(demo); state.focusedIdx = 1; renderUI();', ctx);
assert(el('pins').innerHTML.includes('市场'), 'Chinese building pins render');
assert(el('drawer').innerHTML.includes('dr-head'), 'focused building opens service drawer');

vm.runInContext('state.query = "gitea"; renderUI();', ctx);
assert(el('drawer').innerHTML.includes('Gitea'), 'global search finds matching service across buildings');

console.log(`Passed: ${allLinkCount} entries + ${buckets.nodes.length} devices mapped across 6 buildings, focus drawer and search verified.`);
