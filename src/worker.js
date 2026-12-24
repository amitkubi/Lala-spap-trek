// The live part of the site: guest reviews, and the private /admin page where they are approved.
// All other pages are static files from dist/.
import { DurableObject } from 'cloudflare:workers';

const MINUTE = 60_000, DAY = 86_400_000;
const MAX_PENDING = 300; // stops a flood of spam from filling the database

export class Reviews extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.hits = new Map(); // rate limits, in memory only: no visitor address is stored
    this.sql.exec(`CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, email TEXT NOT NULL, stars INTEGER NOT NULL, text TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending', created INTEGER NOT NULL)`);
  }

  allow(key, limit, period) {
    const now = Date.now();
    if (this.hits.size > 5000) this.hits.clear();
    const recent = (this.hits.get(key) || []).filter(t => now - t < period);
    if (recent.length >= limit) return false;
    this.hits.set(key, [...recent, now]);
    return true;
  }

  add({ name, email, stars, text }) {
    if (this.sql.exec(`SELECT count(*) n FROM reviews WHERE status = 'pending'`).one().n >= MAX_PENDING) return false;
    this.sql.exec(`INSERT INTO reviews (name, email, stars, text, created) VALUES (?, ?, ?, ?, ?)`, name, email, stars, text, Date.now());
    return true;
  }

  // Emails are left out here on purpose: this is what visitors see
  approved() {
    return this.sql.exec(`SELECT name, stars, text, created FROM reviews WHERE status = 'approved' ORDER BY created DESC LIMIT 200`).toArray();
  }

  all() {
    return this.sql.exec(`SELECT * FROM reviews ORDER BY created DESC`).toArray();
  }

  setStatus(id, status) {
    this.sql.exec(`UPDATE reviews SET status = ? WHERE id = ?`, status, id);
  }

  // Only a hidden review can be deleted, so one wrong tap never loses a published one
  remove(id) {
    this.sql.exec(`DELETE FROM reviews WHERE id = ? AND status = 'hidden'`, id);
  }
}

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
const store = env => env.REVIEWS.get(env.REVIEWS.idFromName('reviews'));
const visitor = request => request.headers.get('cf-connecting-ip') || 'unknown';

export function readReview(input) {
  const line = v => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');
  const review = {
    name: line(input?.name),
    email: line(input?.email),
    stars: Number(input?.stars),
    text: typeof input?.text === 'string' ? input.text.trim().replace(/\n{3,}/g, '\n\n') : '',
  };
  const ok = review.name && review.name.length <= 60
    && review.email.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(review.email)
    && Number.isInteger(review.stars) && review.stars >= 1 && review.stars <= 5
    && review.text && review.text.length <= 2000;
  return ok ? review : null;
}

async function api(request, env) {
  if (request.method === 'GET') return json(await store(env).approved());
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  if (Number(request.headers.get('content-length')) > 20_000) return json({ error: 'too long' }, 413);
  const input = await request.json().catch(() => null);
  if (input?.website) return json({ ok: true }); // a hidden field that only bots fill in
  const review = readReview(input);
  if (!review) return json({ error: 'invalid' }, 400);
  const reviews = store(env);
  if (!await reviews.allow(`review ${visitor(request)}`, 5, 10 * MINUTE)) return json({ error: 'slow down' }, 429);
  return await reviews.add(review) ? json({ ok: true }) : json({ error: 'full' }, 503);
}

// ---------- /admin ----------
const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function sign(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
async function same(secret, a, b) { // compares signatures, so timing reveals nothing
  return await sign(secret, a) === await sign(secret, b);
}
async function signedIn(request, env) {
  const [until, mac] = (request.headers.get('cookie')?.match(/(?:^|;\s*)admin=([^;]+)/)?.[1] || '').split('.');
  return Number(until) > Date.now() && !!mac && same(env.ADMIN_PASSWORD, mac, await sign(env.ADMIN_PASSWORD, `admin ${until}`));
}

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const page = (body, status = 200, headers = {}) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Reviews | Lala Sapa Trek</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/styles.css"><style>
main{max-width:760px;margin:auto;padding:32px 18px 80px;display:grid;gap:18px}h2{margin-top:22px}
.acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:6px}.acts form{width:auto}.acts button{border:1.5px solid var(--ink);background:none;border-radius:99px;min-height:46px;padding:0 20px;font-weight:600}
.acts .yes{background:var(--wa);border-color:var(--wa);color:#fff}
</style></head><body><main>${body}</main></body></html>`, {
  status,
  headers: {
    'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin', 'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'self'; script-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'", ...headers,
  },
});
const loginForm = (note = '') => `<h1>Reviews</h1>${note && `<p class="err" role="alert">${note}</p>`}<form method="post" action="/admin/login"><div><label for="pw">Password</label><input id="pw" type="password" name="password" autocomplete="current-password" required style="width:100%;font:inherit;padding:12px 14px;border:1.5px solid #83817c;border-radius:10px"></div><button class="send">Sign in</button></form>`;

const GROUPS = [
  ['pending', 'Waiting for you', 'Nothing is waiting.', [['approved', 'Approve', 'yes'], ['hidden', 'Reject']]],
  ['approved', 'On the site', 'No reviews are on the site yet.', [['hidden', 'Take off the site']]],
  ['hidden', 'Rejected or taken off', 'None.', [['approved', 'Put on the site'], ['delete', 'Delete forever']]],
];
const dashboard = rows => `<h1>Reviews</h1>${GROUPS.map(([status, title, empty, actions]) => {
  const group = rows.filter(r => r.status === status);
  return `<h2>${title} (${group.length})</h2>${group.length ? '' : `<p>${empty}</p>`}${group.map(r => `<article class="review"><div class="rate" role="img" aria-label="${r.stars} / 5">${'★'.repeat(r.stars)}<i>${'★'.repeat(5 - r.stars)}</i></div><p>${esc(r.text)}</p><div class="by">${esc(r.name)}<time>${new Date(r.created).toISOString().slice(0, 10)} · ${esc(r.email)}</time></div><div class="acts">${actions.map(([to, label, cls = '']) => `<form method="post" action="/admin/review"><input type="hidden" name="id" value="${r.id}"><input type="hidden" name="to" value="${to}"><button class="${cls}">${label}</button></form>`).join('')}</div></article>`).join('')}`;
}).join('')}<form method="post" action="/admin/logout" style="margin-top:30px"><button class="send">Sign out</button></form>`;

const go = (headers = {}) => new Response(null, { status: 303, headers: { location: '/admin', ...headers } });
const cookie = (value, age) => ({ 'set-cookie': `admin=${value}; Path=/admin; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict` });

async function admin(request, env, url) {
  if (!env.ADMIN_PASSWORD) return page('<h1>Reviews</h1><p>Set the ADMIN_PASSWORD secret in Cloudflare to use this page.</p>', 503);
  const post = request.method === 'POST';
  if (post && request.headers.get('origin') !== url.origin) return page('<p>Request refused.</p>', 403);
  if (post && url.pathname === '/admin/login') {
    if (!await store(env).allow(`login ${visitor(request)}`, 8, 15 * MINUTE)) return page(loginForm('Too many tries. Wait 15 minutes.'), 429);
    const typed = String((await request.formData()).get('password') || '');
    if (!await same(env.ADMIN_PASSWORD, typed, env.ADMIN_PASSWORD)) return page(loginForm('That password is not right.'), 401);
    const until = Date.now() + 30 * DAY;
    return go(cookie(`${until}.${await sign(env.ADMIN_PASSWORD, `admin ${until}`)}`, 30 * DAY / 1000));
  }
  if (!await signedIn(request, env)) return page(loginForm(), 401);
  if (post && url.pathname === '/admin/logout') return go(cookie('', 0));
  if (post && url.pathname === '/admin/review') {
    const form = await request.formData();
    const id = Number(form.get('id')), to = form.get('to');
    if (to === 'delete') await store(env).remove(id);
    else if (to === 'approved' || to === 'hidden') await store(env).setStatus(id, to);
    return go();
  }
  return url.pathname === '/admin' ? page(dashboard(await store(env).all())) : go();
}

// ---------- the Reviews pages ----------
// Approved reviews are written into the page here, not by the browser, so that search engines and AI assistants can read them too
async function reviewsPage(request, env, url) {
  const page = await env.ASSETS.fetch(new Request(url, { method: request.method }));
  const reviews = await store(env).approved().catch(() => []); // the page and its form still work if the reviews cannot be read
  const month = new Intl.DateTimeFormat(url.pathname.startsWith('/vi/') ? 'vi' : 'en', { month: 'long', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });
  const html = reviews.map(r => `<article class="review"><div class="rate" role="img" aria-label="${r.stars} / 5">${'★'.repeat(r.stars)}<i>${'★'.repeat(5 - r.stars)}</i></div><p>${esc(r.text)}</p><div class="by">${esc(r.name)}<time datetime="${new Date(r.created).toISOString().slice(0, 10)}">${month.format(r.created)}</time></div></article>`).join('');
  const fresh = new Response(page.body, page);
  fresh.headers.delete('etag'); // it names the page without its reviews
  fresh.headers.set('cache-control', 'no-cache');
  return html ? new HTMLRewriter().on('#reviews', { element(e) { e.setInnerContent(html, { html: true }); } }).transform(fresh) : fresh;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/reviews') return api(request, env);
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return admin(request, env, url);
    if (/^(\/vi)?\/reviews\/$/.test(url.pathname)) return reviewsPage(request, env, url);
    if (url.pathname.startsWith('/api/')) return json({ error: 'not found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
