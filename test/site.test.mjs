// Runs against a local copy: node --test starts `wrangler dev` with an empty, throwaway database.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';

const BASE = 'http://127.0.0.1:8799', PASSWORD = 'local-test-password';
let server, dir;

before(async () => {
  dir = mkdtempSync(`${tmpdir()}/lala-`);
  server = spawn('npx', ['wrangler', 'dev', '--port', '8799', '--ip', '127.0.0.1', '--persist-to', dir, '--var', `ADMIN_PASSWORD:${PASSWORD}`], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 120; i++) {
    if (await fetch(`${BASE}/api/reviews`).then(r => r.ok, () => false)) return;
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error('The local server did not start');
});
after(() => { process.kill(-server.pid); rmSync(dir, { recursive: true, force: true }); });

const send = (body, ip = '1.1.1.1') => fetch(`${BASE}/api/reviews`, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip }, body: JSON.stringify(body) });
const good = { name: 'Test Guest', email: 'guest@example.com', stars: '5', text: 'Lovely <b>walk</b>', website: '' };
const post = (path, fields, headers = {}) => fetch(BASE + path, { method: 'POST', redirect: 'manual', headers: { origin: BASE, ...headers }, body: new URLSearchParams(fields) });

test('every page answers and every link and file it uses exists', async () => {
  const pages = (await readdir('dist', { recursive: true })).filter(f => f.endsWith('index.html'));
  assert.equal(pages.length, 22);
  for (const f of pages) {
    const html = await readFile(`dist/${f}`, 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"?]*)/g))
      assert.ok(existsSync(`dist${url}${url.endsWith('/') ? 'index.html' : ''}`), `${f} points at missing ${url}`);
  }
  assert.equal((await fetch(`${BASE}/vi/tours/valley/`)).status, 200);
  assert.equal((await fetch(`${BASE}/nope`)).status, 404);
});

test('search engines get a unique title, matching languages and readable facts on every page', async () => {
  const titles = new Set(), sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const pages = (await readdir('dist', { recursive: true })).filter(f => f.endsWith('index.html'));
  for (const f of pages) {
    const html = await readFile(`dist/${f}`, 'utf8');
    titles.add(html.match(/<title>(.+)<\/title>/)[1]);
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`), `${f} is missing from the sitemap`);
    assert.ok(html.includes(`hreflang="${f.startsWith('vi/') ? 'vi' : 'en'}" href="${canonical}"`), `${f} does not name itself`);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+)<\/script>/)[1])['@graph'];
    assert.ok(!/undefined|null|\{price|Rating/.test(JSON.stringify(graph)), f);
    const trip = graph.find(g => g['@type'] === 'TouristTrip');
    assert.equal(!!trip, /tours\/.+\/index/.test(f), f);
    if (trip?.offers) assert.ok(html.replace(/\D/g, '').includes(trip.offers.price) && Number(trip.offers.price) >= 100000, f);
  }
  assert.equal(titles.size, pages.length);
  assert.ok((await readFile('dist/404.html', 'utf8')).includes('content="noindex"'));
});

test('a review waits for approval, never shows its email, and can be taken off', async () => {
  assert.equal((await send(good)).status, 200);
  assert.deepEqual(await (await fetch(`${BASE}/api/reviews`)).json(), []);

  const login = await post('/admin/login', { password: PASSWORD });
  assert.equal(login.status, 303);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const html = await (await fetch(`${BASE}/admin`, { headers: { cookie } })).text();
  assert.ok(html.includes('guest@example.com') && !html.includes('<b>walk'));
  const id = html.match(/name="id" value="(\d+)"/)[1];

  await post('/admin/review', { id, to: 'approved' }, { cookie });
  const shown = await (await fetch(`${BASE}/api/reviews`)).json();
  assert.equal(shown.length, 1);
  assert.deepEqual(Object.keys(shown[0]).sort(), ['created', 'name', 'stars', 'text']);

  for (const [path, month] of [['/reviews/', 'en'], ['/vi/reviews/', 'vi']]) {
    const page = await fetch(BASE + path);
    const body = await page.text();
    assert.ok(body.includes('Test Guest') && body.includes('Lovely &#60;b&#62;walk') && !body.includes('guest@example.com'), `${path} shows the review as plain text`);
    assert.ok(body.includes(new Intl.DateTimeFormat(month, { month: 'long', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())));
    assert.equal(page.headers.get('x-frame-options'), 'DENY');
  }

  await post('/admin/review', { id, to: 'delete' }, { cookie });
  assert.equal((await (await fetch(`${BASE}/api/reviews`)).json()).length, 1, 'a published review cannot be deleted directly');
  await post('/admin/review', { id, to: 'hidden' }, { cookie });
  assert.deepEqual(await (await fetch(`${BASE}/api/reviews`)).json(), []);
});

test('bad reviews and bots are turned away', async () => {
  for (const bad of [{ email: 'nope' }, { stars: 6 }, { stars: '' }, { text: ' ' }, { name: '' }, { text: 'x'.repeat(2001) }])
    assert.equal((await send({ ...good, ...bad }, '2.2.2.2')).status, 400);
});

test('the admin page needs the password and refuses other sites', async () => {
  assert.equal((await fetch(`${BASE}/admin`)).status, 401);
  assert.equal((await fetch(`${BASE}/admin`, { headers: { cookie: `admin=${Date.now() + 1e9}.abc` } })).status, 401);
  assert.equal((await post('/admin/login', { password: 'wrong' })).status, 401);
  assert.equal((await post('/admin/review', { id: 1, to: 'approved' })).status, 401);
  assert.equal((await post('/admin/login', { password: PASSWORD }, { origin: 'https://evil.example' })).status, 403);
});

test('one visitor cannot flood the form', async () => {
  const codes = [];
  for (let i = 0; i < 7; i++) codes.push((await send({ ...good, website: '' }, '3.3.3.3')).status);
  assert.ok(codes.includes(429), String(codes));
});
