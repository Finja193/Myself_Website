const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const publishedData = JSON.parse(read('data.json'));
const scripts = Object.fromEntries(['data', 'main', 'admin'].map(name => [name, read(`js/${name}.js`)]));
const response = data => ({ ok: true, status: 200, json: async () => structuredClone(data) });

function page({ url = 'https://example.test/', admin = false, fetch }) {
  const html = read(admin ? 'admin/index.html' : 'index.html');
  const scriptSrc = html.match(/<script src="([^"]*js\/data\.js)[^"]*"/)[1];
  const elements = new Map();
  for (const id of ['hero-name', 'hero-avatar', 'pf-name', 'pf-avatar', 'pf-avatar-preview']) {
    const element = { textContent: '', value: '' };
    let src = '';
    Object.defineProperty(element, 'src', {
      get: () => src,
      set: value => { src = new URL(value, url).href; }
    });
    elements.set(id, element);
  }
  const calls = [];
  const context = vm.createContext({
    URL,
    console: { warn() {}, error() {} },
    document: {
      currentScript: { src: new URL(scriptSrc, url).href },
      getElementById: id => elements.get(id) || null,
      addEventListener() {}
    },
    fetch: async (request, options) => {
      calls.push({ url: String(request), options });
      return fetch(String(request), options);
    }
  });
  context.window = context;
  vm.runInContext(scripts.data, context, { filename: 'js/data.js' });
  vm.runInContext(admin ? scripts.admin : scripts.main, context, {
    filename: admin ? 'js/admin.js' : 'js/main.js'
  });
  return { db: vm.runInContext('DB', context), context, elements, calls };
}

test('a working API remains authoritative and does not request the static fallback', async () => {
  const apiData = structuredClone(publishedData);
  apiData.profile.name = 'Updated from API';
  const { db, calls, context, elements } = page({ fetch: async () => response(apiData) });
  await db.init();
  context.renderHero();
  assert.equal(elements.get('hero-name').textContent, 'Updated from API');
  assert.deepEqual(calls.map(call => call.url), ['https://example.test/api/all']);
  assert.equal(calls[0].options.cache, 'no-store');
});

for (const [failure, fail] of [
  ['HTTP 404', async () => ({ ok: false, status: 404 })],
  ['network error', async () => { throw new TypeError('Failed to fetch'); }],
  ['non-JSON response', async () => ({
    ok: true,
    status: 200,
    json: async () => { throw new SyntaxError('Unexpected token <'); }
  })]
]) {
  test(`${failure} falls back to published data and renders Allen with the cat avatar`, async () => {
    const { db, context, elements, calls } = page({
      fetch: async url => url.endsWith('/api/all') ? fail() : response(publishedData)
    });
    await db.init();
    context.renderHero();
    assert.equal(elements.get('hero-name').textContent, 'Allen');
    assert.equal(elements.get('hero-avatar').src, 'https://example.test/images/avatar.jpg');
    assert.equal(db.get('profile').bio, publishedData.profile.bio);
    assert.equal(db.get('photos').length, publishedData.photos.length);
    assert.deepEqual(calls.map(call => call.url), [
      'https://example.test/api/all', 'https://example.test/data.json'
    ]);
    assert.ok(calls.every(call => call.options.cache === 'no-store'));
  });
}

for (const [url, base, admin] of [
  ['https://example.test/index.html', 'https://example.test/', false],
  ['https://example.test/Myself_Website/', 'https://example.test/Myself_Website/', false],
  ['https://example.test/admin/', 'https://example.test/', true],
  ['https://example.test/admin/index.html', 'https://example.test/', true],
  ['https://example.test/Myself_Website/admin/', 'https://example.test/Myself_Website/', true],
  ['https://example.test/Myself_Website/admin/index.html', 'https://example.test/Myself_Website/', true]
]) {
  test(`published data and avatar resolve from the project root at ${url}`, async () => {
    const { db, context, elements, calls } = page({
      url,
      admin,
      fetch: async request => request.endsWith('/api/all')
        ? { ok: false, status: 404 }
        : response(publishedData)
    });
    await db.init();
    assert.deepEqual(calls.map(call => call.url), [`${base}api/all`, `${base}data.json`]);
    if (admin) {
      context.renderProfilePanel();
      assert.equal(elements.get('pf-name').value, 'Allen');
      assert.equal(elements.get('pf-avatar').value, 'images/avatar.jpg');
      assert.equal(elements.get('pf-avatar-preview').src, `${base}images/avatar.jpg`);
    } else {
      context.renderHero();
      assert.equal(elements.get('hero-name').textContent, 'Allen');
      assert.equal(elements.get('hero-avatar').src, `${base}images/avatar.jpg`);
    }
  });
}

test('both sources failing still render Allen and the local cat avatar', async () => {
  const { db, context, elements, calls } = page({
    fetch: async () => { throw new TypeError('Offline'); }
  });
  await db.init();
  context.renderHero();
  assert.equal(elements.get('hero-name').textContent, 'Allen');
  assert.equal(elements.get('hero-avatar').src, 'https://example.test/images/avatar.jpg');
  assert.equal(calls.length, 2);
  assert.ok(fs.existsSync(path.join(root, db.get('profile').avatar)));
});

test('admin image previews also preserve external and uploaded image URLs', () => {
  const { context, elements } = page({
    url: 'https://example.test/Myself_Website/admin/',
    admin: true,
    fetch: async () => response(publishedData)
  });
  for (const src of ['https://cdn.example.test/avatar.jpg', 'data:image/png;base64,aGVsbG8=']) {
    context.updateMediaPreview('pf-avatar-preview', src, 'img');
    assert.equal(elements.get('pf-avatar-preview').src, src);
  }
});
