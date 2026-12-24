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

// Reviews
const list = $('#reviews');
if (list) {
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text || '' });
  const month = new Intl.DateTimeFormat(document.documentElement.lang, { month: 'long', year: 'numeric' });
  fetch('/api/reviews').then(r => (r.ok ? r.json() : [])).then(reviews => {
    if (!reviews.length) return;
    list.replaceChildren(...reviews.map(r => {
      const card = el('article', 'review');
      const rate = el('div', 'rate', '★'.repeat(r.stars));
      rate.setAttribute('role', 'img');
      rate.setAttribute('aria-label', `${r.stars} / 5`);
      rate.append(el('i', '', '★'.repeat(5 - r.stars)));
      const by = el('div', 'by', r.name);
      const when = el('time', '', month.format(r.created));
      when.dateTime = new Date(r.created).toISOString().slice(0, 10);
      by.append(when);
      card.append(rate, el('p', '', r.text), by);
      return card;
    }));
  }).catch(() => {});

  const form = $('#rev');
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
