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
