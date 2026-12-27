// Builds the static site into dist/: every page twice, English at / and Vietnamese at /vi/.
import { readFile, writeFile, mkdir, rm, cp, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { SITE, PLACES, WALKS, TOURS, FAQ, STRIP, PAGES } from './content.mjs';

const OUT = 'dist';
const LANGS = ['en', 'vi'];
const WIDTHS = [480, 800, 1300];
await rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}/img`, { recursive: true });
await mkdir(`${OUT}/fonts`, { recursive: true });

// ---------- photos: small WebP copies for phones, one JPEG for link previews ----------
const photos = {};
for (const file of await readdir('photos')) {
  const name = file.replace(/\.\w+$/, '');
  const src = sharp(`photos/${file}`).rotate();
  const { width, height } = await sharp(`photos/${file}`).metadata();
  const widths = [...new Set(WIDTHS.map(w => Math.min(w, width)))];
  photos[name] = { width, height, widths };
  for (const w of widths) await src.clone().resize(w).webp({ quality: 76 }).toFile(`${OUT}/img/${name}-${w}.webp`);
}
for (const name of new Set([...Object.values(PAGES), ...TOURS].map(p => p.photo)))
  await sharp(`photos/${name}.jpg`).resize(1200, 630, { position: 'attention' }).jpeg({ quality: 78 }).toFile(`${OUT}/img/${name}-share.jpg`);

function img(name, alt = '', { style = '', sizes = '(max-width:680px) 100vw, 50vw', lazy = true, cls = '' } = {}) {
  const p = photos[name];
  if (!p) throw new Error(`No photo called "${name}" in photos/`);
  const url = w => `/img/${name}-${w}.webp`;
  return `<img${cls && ` class="${cls}"`} src="${url(p.widths.at(-1))}" srcset="${p.widths.map(w => `${url(w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${p.width}" height="${p.height}" alt="${alt}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}${style && ` style="${style}"`}>`;
}

// ---------- fonts ----------
let fontCss = '';
for (const [font, weights] of [['be-vietnam-pro', [400, 500, 600, 700]], ['phudu', [600, 700]]])
  for (const w of weights) {
    const css = await readFile(`node_modules/@fontsource/${font}/${w}.css`, 'utf8');
    for (const face of css.match(/@font-face \{[^}]+\}/g)) {
      const file = face.match(/files\/([\w-]+\.woff2)/)[1];
      if (/cyrillic/.test(file)) continue;
      await cp(`node_modules/@fontsource/${font}/files/${file}`, `${OUT}/fonts/${file}`);
      fontCss += face.replace(/src: [^;]+;/, `src: url(/fonts/${file}) format('woff2');`) + '\n';
    }
  }

// ---------- css and js, with a hash so that a change reaches visitors at once ----------
async function asset(name, text) {
  await writeFile(`${OUT}/${name}`, text);
  return `/${name}?v=${createHash('sha256').update(text).digest('hex').slice(0, 8)}`;
}
const cssUrl = await asset('styles.css', fontCss + await readFile('src/styles.css', 'utf8'));
for (const f of ['leaflet.js', 'leaflet.css']) await cp(`node_modules/leaflet/dist/${f}`, `${OUT}/${f}`); // for the area maps
const jsUrl = await asset('site.js', await readFile('src/site.js', 'utf8'));

// ---------- templates ----------
const WA_ICON = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 2a12 12 0 0 0-10.3 18L2 26l6.2-1.6A12 12 0 1 0 14 2Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M9.8 8.200c.9-.5 1.500-.2 1.800.6l.7 1.700c.2.500 0 1-.9 1.900 1 1.900 2.300 3.100 4.200 4 .9-1.100 1.300-1.300 1.900-1l1.800.900c.700.400.800.900.500 1.700-.600 1.600-2.300 2.200-4 1.700-3.800-1.100-6.700-4-7.500-7.600-.300-1.700.200-3.100 1.500-3.900Z" fill="currentColor"/></svg>';
const p = ([en, vi]) => `[[${en}||${vi}]]`;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.800l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z"/></svg>';

const card = t => `<a class="tour" href="~/tours/${t.id}/">${img(t.photo, p(t.alt), { style: `object-position:${t.position || '50%'}`, sizes: '(max-width:940px) 50vw, 25vw' })}<h3>${p(t.name)}</h3><div><p>${p(t.levelText)}</p><span class="price">${p(t.price)}</span></div></a>`;
const tourList = () => `<div class="tours">${TOURS.filter(t => !t.onRequest).map(card).join('')}</div>
${TOURS.filter(t => t.onRequest).map(t => `<a class="fan" href="~/tours/${t.id}/"><div><h3>${p(t.name)}</h3><p>${p(t.intro)}</p></div><span class="price">${p(t.price)}</span></a>`).join('')}
<p style="margin-top:22px">[[Group discounts available, ask on WhatsApp.||Có giảm giá cho nhóm, hãy hỏi qua WhatsApp.]]</p>`;
const strip = () => STRIP.map(([name, text]) => `<figure>${img(name, p(text), { sizes: '300px' })}</figure>`).join('');
const faq = () => FAQ.map(([q, a]) => `<div><h3>${p(q)}</h3><p>${p(a)}</p></div>`).join('');
const stars = () => [5, 4, 3, 2, 1].map(n => `<input type="radio" name="stars" id="star-${n}" value="${n}" required><label for="star-${n}" aria-label="${n} / 5">${STAR}</label>`).join('');

const ticks = (items, cls = '') => `<ul class="ticks${cls}">${items.map(i => `<li>${p(i)}</li>`).join('')}</ul>`;
// ---------- maps ----------
// A drawn map of one walk. It shows the order of the places, not their exact distances.
const COLORS = { blue: '#4e6a83', sun: '#fab44b', brown: '#4c3625' };
const winding = ([x1, y1], [x2, y2]) => Array.from({ length: 25 }, (_, n) => {
  const t = n / 24, dx = x2 - x1, dy = y2 - y1, off = Math.sin(t * Math.PI * 4) * Math.sin(t * Math.PI) * 11 / Math.hypot(dx, dy);
  return `${(x1 + dx * t - dy * off).toFixed(1)} ${(y1 + dy * t + dx * off).toFixed(1)}`;
});
const LABEL = { above: [0, -24, 'middle'], below: [0, 42, 'middle'], left: [-24, 8, 'end'], right: [24, 8, 'start'] };
const drawnMap = w => {
  const points = w.stops.map(([, x, y]) => [x, y]);
  if (w.loop) points.push(points[0]);
  const line = `M${points.slice(1).flatMap((b, n) => winding(points[n], b)).join('L')}`;
  const label = [0, 1].map(i => w.stops.map(([id]) => PLACES[id].name[i]).join(', '));
  const edge = w.color === 'sun' ? COLORS.brown : COLORS[w.color]; // yellow needs a dark outline to be seen
  const terraces = [0, 1, 2, 3, 4].map(n => `<path d="M-10 ${352 + n * 24}C110 ${316 + n * 24} 190 ${392 + n * 20} 320 ${360 + n * 22}S520 ${318 + n * 26} 610 ${352 + n * 24}"/>`).join('');
  return `<svg viewBox="0 0 600 440" role="img" aria-label="${p([`Map of the walk: ${label[0]}`, `Bản đồ cung đường: ${label[1]}`])}">
<path fill="#fff6e6" d="M0 0h600v440H0z"/><path fill="#a9b5b4" opacity=".3" d="M0 118 70 58l46 34 74-76 62 62 40-28 70 60 78-84 60 58 40-26 60 48v120H0z"/><path fill="#fff6e6" d="M0 150c90-46 170 10 290-14s210-40 310 2v100H0z"/>
<g fill="none" stroke="#fab44b" stroke-width="3" opacity=".45">${terraces}</g>${w.river ? '<path fill="none" stroke="#a9b5b4" stroke-width="12" stroke-linecap="round" opacity=".55" d="M-10 300c90 4 130 66 220 66s130 34 210 32 120 12 190 24"/>' : ''}
<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path stroke="#fff" stroke-width="16" d="${line}"/><path stroke="${edge}" stroke-width="10" d="${line}"/><path stroke="${COLORS[w.color]}" stroke-width="6" d="${line}"/></g>
${w.stops.map(([id, x, y, side]) => {
    const [dx, dy, anchor] = LABEL[side];
    return `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${edge}" stroke-width="6"/><text x="${x + dx}" y="${y + dy}" text-anchor="${anchor}">${p(PLACES[id].name)}</text>`;
  }).join('')}</svg>`;
};
const walkFigure = (w, day) => {
  const from = PLACES[w.stops[0][0]].name, to = PLACES[w.stops.at(-1)[0]].name;
  const title = w.loop ? [`Around ${from[0]}`, `Vòng quanh ${from[1]}`] : [`${from[0]} to ${to[0]}`, `${from[1]} đến ${to[1]}`];
  return `<figure class="map">${drawnMap(w)}<div class="weave"></div><figcaption><b>${day ? `[[Day ${day}: ||Ngày ${day}: ]]` : ''}${p(title)}</b><span>${w.km ? `[[About ${w.km} km, ||Khoảng ${w.km} km, ]]` : ''}${p(w.time)}</span></figcaption></figure>`;
};
// The real map of the area, from OpenStreetMap. src/site.js fills it in.
const areaMap = t => {
  const pins = t.pins.map(id => PLACES[id]);
  const middle = n => ((Math.min(...pins.map(q => q.geo[n])) + Math.max(...pins.map(q => q.geo[n]))) / 2).toFixed(4);
  return `<figure class="map area"><div class="live" data-pins="${pins.map(q => `${q.geo.join(',')},${p(q.name)}`).join(';')}" role="region" aria-label="[[Map of the area around Sapa||Bản đồ khu vực Sa Pa]]"></div><figcaption><b>[[The area around Sapa||Khu vực quanh Sa Pa]]</b><a href="https://www.openstreetmap.org/#map=13/${middle(0)}/${middle(1)}" target="_blank" rel="noopener">[[Open the large map||Mở bản đồ lớn]]</a></figcaption></figure>`;
};
const maps = t => `<div class="maps n${t.walks?.length || 0}">${(t.walks || []).map((id, n) => walkFigure(WALKS[id], t.walks.length > 1 && n + 1)).join('')}${areaMap(t)}</div>
${t.walks ? `<p class="note">${t.homestay ? '[[This is the usual route. ||Đây là lộ trình thường đi. ]]' : ''}[[The drawn maps show the way in simple form, not to scale. Lala leads you on the trail.||Bản đồ vẽ chỉ minh họa đơn giản, không theo tỷ lệ. Lala sẽ dẫn đường cho bạn.]]</p>` : ''}`;

const tourPage = t => `<section class="hero"><div class="stackv"><h1>${p(t.name)}</h1><p>${p(t.intro)}</p><a class="wa" data-wa>[[Ask Lala about this tour||Hỏi Lala về tour này]]</a></div>${img(t.photo, p(t.alt), { style: `object-position:${t.position || '50%'}`, lazy: false })}</section>
<section class="band"><div class="in"><dl class="facts"><div><dt>[[Price per person||Giá mỗi người]]</dt><dd>${p(t.price)}</dd></div>${t.time ? `<div><dt>[[Length||Thời gian]]</dt><dd>${p(t.time)}</dd></div>` : ''}<div><dt>[[Difficulty||Độ khó]]</dt><dd>${p(t.levelText)}<span class="lvl" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i${i <= t.level ? ' class="on"' : ''}></i>`).join('')}</span></dd></div><div><dt>[[Groups||Đi theo nhóm]]</dt><dd>[[Discounts available, ask on WhatsApp||Có giảm giá, hỏi qua WhatsApp]]</dd></div></dl></div></section>
${t.route ? `<section class="band" style="padding-top:0"><div class="in"><h2>[[The way||Lộ trình]]</h2><p style="margin-top:12px">${p(t.summary)}${t.homestay ? ' [[Lala plans the route with you on WhatsApp.||Lala lên lộ trình cùng bạn qua WhatsApp.]]' : ''}</p><ol class="route">${t.route.map(([a, b]) => `<li>${p(a)}${b ? `<small>${p(b)}</small>` : ''}</li>`).join('')}</ol>${maps(t)}</div></section>
<section class="band sun"><div class="in two">${img(t.photo2, p(t.alt2))}<div class="stackv"><h2>[[What’s included||Giá đã bao gồm]]</h2>${ticks([
    ['Your guide', 'Hướng dẫn viên'],
    ['Meals, with vegetarian and vegan food if you ask', 'Các bữa ăn, có món chay và thuần chay nếu bạn yêu cầu'],
    ['Pickup in Sapa town and the ride back', 'Đón tại thị xã Sa Pa và xe đưa về'],
    ...(t.homestay ? [['A family homestay in Hau Thao with home-cooked food', 'Homestay gia đình ở Hầu Thào với bữa ăn nhà nấu']] : []),
  ])}${t.homestay ? '<p>[[Rooms are private or shared, depending on the group. Bathrooms are shared, with a western toilet and a shower.||Phòng riêng hoặc phòng chung tùy số người. Phòng tắm dùng chung, có bồn cầu và vòi sen.]]</p>' : ''}</div></div></section>
<section class="band"><div class="in"><h2>[[Good to know||Cần biết]]</h2><div style="margin-top:20px">${ticks([
    ['Pay Lala in cash on the day.', 'Trả tiền mặt cho Lala trong ngày đi.'],
    ['Paths get muddy in the rainy season.', 'Đường lầy lội vào mùa mưa.'],
    ['Coming alone? You can join other guests.', 'Đi một mình? Bạn có thể ghép đoàn với khách khác.'],
    ['Children pay the same price.', 'Trẻ em trả cùng mức giá.'],
  ], ' cols')}</div><a class="more" href="~/tours/" style="margin-top:20px">[[See all tours||Xem tất cả các tour]]</a></div></section>` : `<section class="band" style="padding-top:0"><div class="in">${maps(t)}</div></section>`}`;

const NAV = [['tours', ['Tours', 'Các tour']], ['about', ['About Lala', 'Về Lala']], ['getting-here', ['Getting to Sapa', 'Đường đến Sa Pa']], ['reviews', ['Reviews', 'Đánh giá']], ['contact', ['Contact', 'Liên hệ']]];

// ---------- facts for search engines (schema.org), taken from the same texts as the pages ----------
// No ratings in here: Google does not accept a business's own reviews of itself.
const facts = ({ path, title, tour, lang }) => {
  const i = LANGS.indexOf(lang);
  const root = `${SITE.url}/`, home = `${SITE.url}${lang === 'vi' ? '/vi' : ''}/`, url = home + path;
  const business = { '@id': `${root}#business` }, lala = { '@id': `${root}#lala` };
  const graph = [
    {
      '@type': 'LocalBusiness', ...business, name: SITE.name, url: root, telephone: `+${SITE.whatsapp}`, description: PAGES.home.text[i],
      image: `${SITE.url}/img/${PAGES.home.photo}-share.jpg`, address: { '@type': 'PostalAddress', addressLocality: 'Sa Pa', addressRegion: 'Lào Cai', addressCountry: 'VN' },
      areaServed: { '@type': 'Place', name: 'Sa Pa', alternateName: 'Sapa' }, priceRange: '500,000₫ - 1,500,000₫', currenciesAccepted: 'VND', paymentAccepted: 'Cash', founder: lala,
    },
    {
      '@type': 'Person', ...lala, name: 'Lala', url: `${home}about/`, image: `${SITE.url}/img/${PAGES.about.photo}-share.jpg`, description: PAGES.about.text[i],
      jobTitle: ['Trekking guide', 'Hướng dẫn viên trekking'][i], knowsLanguage: ['hmn', 'en', 'vi'], worksFor: business,
    },
  ];
  if (path === '') graph.push({ '@type': 'WebSite', '@id': `${root}#website`, name: SITE.name, url: root, inLanguage: LANGS, publisher: business });
  else {
    const steps = [[SITE.name, home], ...(tour ? [[PAGES.tours.title[i], `${home}tours/`]] : []), [title[i], url]];
    graph.push({ '@type': 'BreadcrumbList', itemListElement: steps.map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) });
  }
  if (tour) graph.push({
    '@type': 'TouristTrip', name: tour.name[i], url, description: fill(tour.summary[i], tour, i), image: `${SITE.url}/img/${tour.photo}-share.jpg`, provider: business,
    ...(tour.route && {
      itinerary: { '@type': 'ItemList', itemListElement: tour.route.map(([a, b], n) => ({ '@type': 'ListItem', position: n + 1, name: a[i], ...(b && { description: b[i] }) })) },
      offers: { '@type': 'Offer', price: tour.price[0].replace(/\D/g, ''), priceCurrency: 'VND', url },
    }),
  });
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>`;
};

// {price} is this tour's price, {price:valley} the price of the tour called valley
const fill = (text, tour, i) => text.replace(/\{price(?::([\w-]+))?\}/g, (_, id) => (id ? TOURS.find(t => t.id === id) : tour).price[i]);

const layout = ({ path, title, text, photo, body, section, bar, message, lang, lost }) => {
  const home = path === '';
  const abs = l => `${SITE.url}${l === 'vi' ? '/vi' : ''}/${path}`;
  const fullTitle = home ? `${SITE.name} | ${p(title)}` : `${p(title)} | ${SITE.name}`;
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${p(text)}">
${lost ? '<meta name="robots" content="noindex">' : SITE.url && `<link rel="canonical" href="${abs(lang)}">
${LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${abs(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${abs('en')}">
<meta property="og:url" content="${abs(lang)}">
<meta property="og:image" content="${SITE.url}/img/${photo}-share.jpg">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang === 'vi' ? 'vi_VN' : 'en_US'}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${p(text)}">
<meta name="twitter:card" content="summary_large_image">
${home && SITE.google ? `<meta name="google-site-verification" content="${SITE.google}">
` : ''}<meta name="theme-color" content="#4e6a83">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/phudu-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${cssUrl}">
{{facts}}
<script src="${jsUrl}" defer></script>
</head>
<body>
<header><div class="in">
 <a class="brand" href="~/">${SITE.name}</a>
 <button id="menu" aria-expanded="false" aria-controls="nav">[[Menu||Mục lục]]</button>
 <div class="lang">${LANGS.map(l => `<a href="${l === 'vi' ? '/vi' : ''}/${path}" lang="${l}" hreflang="${l}" aria-label="${l === 'vi' ? 'Tiếng Việt' : 'English'}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('')}</div>
 <nav id="nav">${NAV.map(([id, t]) => `<a href="~/${id}/"${id === section ? ' aria-current="page"' : ''}>${p(t)}</a>`).join('')}</nav>
</div></header>
<main id="main">
${body}
</main>
${bar ? '<div id="bar" class="on"><a class="wa" data-wa>[[Message Lala||Nhắn cho Lala]]</a></div>' : ''}
<section class="ask band"><div class="in"><h2>[[Which day would you like to walk?||Bạn muốn đi ngày nào?]]</h2><a class="wa" data-wa>[[Ask Lala on WhatsApp||Hỏi Lala qua WhatsApp]]</a></div></section>
<div class="weave"></div>
<footer><div class="in">${NAV.map(([id, t]) => `<a href="~/${id}/">${p(t)}</a>`).join('')}</div></footer>
</body>
</html>
`.replaceAll('<a class="wa" data-wa>', `<a class="wa" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message[LANGS.indexOf(lang)])}" target="_blank" rel="noopener">${WA_ICON}`);
};

// Pick one language, and point ~/ links at it
const render = page => {
  const i = LANGS.indexOf(page.lang);
  const html = fill(layout(page).replace(/\[\[([\s\S]+?)\|\|([\s\S]+?)\]\]/g, (_, ...m) => m[i]), page.tour, i).replaceAll('"~/', page.lang === 'vi' ? '"/vi/' : '"/');
  const done = html.replace('{{facts}}', '');
  if (/\[\[|\|\||\{\{|\{price|~\//.test(done)) throw new Error(`Unfinished text in ${page.lang}/${page.path}`);
  return html.replace('{{facts}}', () => (SITE.url && !page.lost ? facts(page) : ''));
};

const pages = [];
const ASK = ['Hi Lala, I would like to ask about your treks.', 'Chào Lala, tôi muốn hỏi về các tour trekking.'];
for (const [id, meta] of Object.entries(PAGES)) {
  let first = true;
  const body = (await readFile(`src/pages/${id}.html`, 'utf8'))
    .replace('{{tours}}', tourList).replace('{{strip}}', strip).replace('{{stars}}', stars).replace('{{faq}}', faq)
    .replace(id === 'tours' ? ' loading="lazy"' : /$^/, '') // the first tour photo is on screen at once
    .replace(/<img (?:class="(\w+)" )?src="img\/(\w+)\.jpg" alt="([^"]*)"(?: style="([^"]*)")?>/g, (_, cls, name, alt, style) => {
      const lazy = !first; first = false;
      return img(name, alt, { cls, style, lazy });
    });
  if (/src="img\//.test(body)) throw new Error(`Unrecognised photo tag in ${id}.html`);
  pages.push({ path: id === 'home' ? '' : `${id}/`, ...meta, body, section: id, bar: ['tours', 'about', 'getting-here'].includes(id), message: ASK });
}
for (const t of TOURS)
  pages.push({
    path: `tours/${t.id}/`, title: t.title, text: t.summary, photo: t.photo, tour: t, body: tourPage(t), section: 'tours', bar: true,
    message: [`Hi Lala, I would like to ask about the ${t.name[0]}${/trek/.test(t.name[0]) ? '' : ' trek'}.`, `Chào Lala, tôi muốn hỏi về tour ${t.name[1]}.`],
  });

for (const lang of LANGS)
  for (const page of pages) {
    const dir = `${OUT}/${lang === 'vi' ? 'vi/' : ''}${page.path}`;
    await mkdir(dir, { recursive: true });
    await writeFile(`${dir}index.html`, render({ ...page, lang }));
  }

const lost = { lost: true, path: '', title: ['Page not found', 'Không tìm thấy trang'], text: ['Page not found', 'Không tìm thấy trang'], photo: 'view', message: ASK, body: '<section class="band"><div class="in stackv"><h1>[[This path leads nowhere||Đường này không có lối đi]]</h1><p>[[The page you were looking for isn’t here.||Không tìm thấy trang bạn cần.]]</p><a class="more" href="~/">[[Back to the start||Về trang đầu]]</a></div></section>' };
await writeFile(`${OUT}/404.html`, render({ ...lost, lang: 'en' }));
await writeFile(`${OUT}/vi/404.html`, render({ ...lost, lang: 'vi' }));

if (SITE.url) await writeFile(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${LANGS.flatMap(l => pages.map(g => `<url><loc>${SITE.url}${l === 'vi' ? '/vi' : ''}/${g.path}</loc>${[...LANGS, 'x-default'].map(h => `<xhtml:link rel="alternate" hreflang="${h}" href="${SITE.url}${h === 'vi' ? '/vi' : ''}/${g.path}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
// A plain summary for AI assistants that look for one (llmstxt.org). Google ignores it.
if (SITE.url) await writeFile(`${OUT}/llms.txt`, `# ${SITE.name}\n\n> ${PAGES.home.text[0]}\n\nBooking is by WhatsApp, voice or text: +${SITE.whatsapp}. Guests pay in cash on the day. Every page is also in Vietnamese under /vi/.\n\n## Tours\n\n${TOURS.map(t => `- [${t.name[0]}](${SITE.url}/tours/${t.id}/): ${fill(t.summary[0], t, 0)}`).join('\n')}\n\n## Questions\n\n${FAQ.map(([q, a]) => `- ${q[0]} ${fill(a[0], null, 0)}`).join('\n')}\n\n## Other pages\n\n${Object.entries(PAGES).filter(([id]) => !['home', 'tours'].includes(id)).map(([id, m]) => `- [${m.title[0]}](${SITE.url}/${id}/): ${m.text[0]}`).join('\n')}\n`);
await writeFile(`${OUT}/robots.txt`, `User-agent: *\nDisallow: /admin\n${SITE.url && `Sitemap: ${SITE.url}/sitemap.xml\n`}`);
await cp('public', OUT, { recursive: true });

let bytes = 0;
for (const f of await readdir(OUT, { recursive: true })) { const s = await stat(`${OUT}/${f}`); if (s.isFile()) bytes += s.size; }
console.log(`Built ${pages.length * 2} pages in ${OUT}/ (${(bytes / 1e6).toFixed(1)} MB with photos)`);
