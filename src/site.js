const $ = s => document.querySelector(s);

// Phone menu
$('#menu').onclick = () => {
  const open = $('#nav').classList.toggle('open');
  $('#menu').setAttribute('aria-expanded', open);
};

// Photo strip on the home page
const strip = $('#strip');
if (strip) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const slide = d => strip.scrollBy({ left: d * 314, behavior: still.matches ? 'auto' : 'smooth' });
  for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => slide(+b.dataset.go);
  strip.onkeydown = e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); slide(d); }
  };
}

// Review form
const form = $('#rev');
if (form) {
  form.onsubmit = async e => {
    e.preventDefault();
    const send = form.querySelector('.send');
    send.disabled = true;
    $('#err').hidden = true;
    const ok = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    }).then(r => r.ok, () => false);
    send.disabled = false;
    if (!ok) { $('#err').hidden = false; return; }
    form.hidden = true;
    $('#done').hidden = false;
    $('#done').focus();
  };
}

// Area maps from OpenStreetMap, loaded only when the visitor gets near one
const live = $('.live');
if (live) {
  const load = async () => {
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/leaflet.css' });
    const js = Object.assign(document.createElement('script'), { src: '/leaflet.js' });
    const ready = [css, js].map(e => new Promise((ok, no) => { e.onload = ok; e.onerror = no; }));
    document.head.prepend(css);
    document.head.append(js);
    await Promise.all(ready);
    const touch = matchMedia('(pointer: coarse)').matches; // on phones one finger scrolls the page, two fingers move the map
    const map = L.map(live, { scrollWheelZoom: false, dragging: !touch, zoomControl: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    map.attributionControl.setPrefix('Leaflet');
    const pins = live.dataset.pins.split(';').map(s => s.split(','));
    map.fitBounds(pins.map(([lat, lon]) => [+lat, +lon]), { padding: [58, 52] });
    pins.forEach(([lat, lon, name], n) => L.marker([+lat, +lon], { icon: L.divIcon({ className: 'pin' }), title: name, alt: name, keyboard: false })
      .bindTooltip(name, { permanent: true, className: 'place', direction: n % 2 ? 'bottom' : 'top', offset: [0, n % 2 ? 10 : -10] }).addTo(map));
  };
  const near = new IntersectionObserver(seen => {
    if (seen.some(s => s.isIntersecting)) { near.disconnect(); load().catch(() => live.closest('.map').classList.add('off')); }
  }, { rootMargin: '400px' });
  near.observe(live);
}
