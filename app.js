/* Koyla: menu, order drawer and WhatsApp hand-off. Change the restaurant here. */
(() => {
const WHATSAPP = '923076411099', NAME = 'Koyla';
const MENU = {
  classic: ['Koyla Classic', 650, 'Charcoal chicken, toum, pickled onion and fries rolled in saj bread.', 'wrap', 1100, 1672],
  mirch: ['Mirch Wrap', 690, 'The Classic with charred red chilli sauce in place of toum. Hot.', 'spicy', 900, 1368],
  box: ['Loaded Box', 990, 'Chicken over fries with salad, pickled onion and a pot of toum.', 'box', 1400, 1288],
  plate: ['Charcoal Plate', 1250, 'A double portion straight from the spit, for two to share.', 'plate', 1400, 980],
  fries: ['Hand-cut Fries', 350, 'Fried twice, tossed in chilli salt while they are still loud.', 'fries', 900, 1170],
  toum: ['Pot of Toum', 120, 'Garlic, lemon and oil, whipped white. You will want two.', 'toum', 800, 640],
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rs = n => 'Rs ' + n.toLocaleString('en-US'), cart = {};
const count = () => Object.values(cart).reduce((a, b) => a + b, 0), total = () => Object.entries(cart).reduce((a, [k, n]) => a + MENU[k][1] * n, 0);
const K = window.KOYLA = { lenis: null, go(t) { const y = typeof t === 'number' ? t : t.getBoundingClientRect().top + scrollY; K.lenis ? (K.lenis.start(), K.lenis.scrollTo(y, { duration: 1.5 })) : scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } };

const img = m => `<img src="img/${m[3]}.webp" width="${m[4]}" height="${m[5]}" loading="lazy" alt="">`;
$('#list').innerHTML = Object.entries(MENU).map(([k, m]) => `<li data-k="${k}">${img(m)}<div><h3>${m[0]}</h3><p>${m[2]}</p></div><strong>${rs(m[1])}</strong><button class="add" type="button" data-add="${k}" aria-label="Add ${m[0]}"></button></li>`).join('');
$('.show').insertAdjacentHTML('beforeend', Object.entries(MENU).map(([k, m]) => img(m).replace('<img', `<img data-s="${k}"`)).join(''));
const pick = k => { $$('#list li').forEach(l => l.classList.toggle('sel', l.dataset.k === k)); $$('.show img').forEach(i => i.classList.toggle('sel', i.dataset.s === k)); };
pick('classic');
for (const ev of ['pointerover', 'focusin']) $('#list').addEventListener(ev, e => { const l = e.target.closest('li'); if (l) pick(l.dataset.k); });

let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); };
const how = () => $('[name=how]:checked').value;
function draw() {
  const n = count(), b = $('.bag b'); b.textContent = n; b.hidden = !n; $('.bag').setAttribute('aria-label', `Open your order, ${n} item${n === 1 ? '' : 's'}`);
  $$('.add').forEach(a => a.classList.toggle('done', !!cart[a.dataset.add]));
  const f = document.activeElement?.dataset?.q;
  $('#lines').innerHTML = n ? Object.keys(cart).map(k => `<div class="it"><span>${MENU[k][0]}<small>${rs(MENU[k][1])}</small></span><div class="stp"><button type="button" data-q="${k},-1" aria-label="One less ${MENU[k][0]}">−</button><i>${cart[k]}</i><button type="button" data-q="${k},1" aria-label="One more ${MENU[k][0]}">+</button></div></div>`).join('') : '<p class="empty">Nothing here yet. Tap a plus on the menu and it lands here.</p>';
  if (f) ($(`[data-q="${f}"]`) || $('.x')).focus();
  $('#who').hidden = $('.sum').hidden = $('#send').hidden = !n; $('.sum').style.display = $('#send').style.display = n ? '' : 'none';
  $('#tot').textContent = rs(total()); $('#adw').hidden = how() !== 'Delivery';
  const t = [`Order for ${NAME}`, ...Object.entries(cart).map(([k, q]) => `${q} x ${MENU[k][0]}`), `Total ${rs(total())}`, `${how()}, ${$('#nm').value.trim()}`, ...(how() === 'Delivery' ? [$('#ad').value.trim()] : [])].join('\n');
  $('#send').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
}
const open = () => { draw(); $('#cart').showModal(); K.lenis?.stop(); };
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.add) { cart[d.add] = (cart[d.add] || 0) + 1; draw(); const b = $('.bag'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); toast(`${MENU[d.add][0]} added`); }
  if (d.q) { const [k, n] = d.q.split(','); cart[k] = (cart[k] || 0) + +n; if (cart[k] < 1) delete cart[k]; draw(); }
  if ('cart' in d) open();
  if ('order' in d) count() ? open() : K.go($('#menu'));
  if (t.id === 'send') { const a = !$('#nm').value.trim(), b = how() === 'Delivery' && !$('#ad').value.trim(); $('#ne').hidden = !a; $('#ae').hidden = !b; if (a || b) { e.preventDefault(); $(a ? '#nm' : '#ad').focus(); } }
  const h = t.getAttribute('href'); if (h && h[0] === '#' && !t.classList.contains('skip')) { e.preventDefault(); K.go(h === '#top' ? 0 : $(h)); }
});
$('#who').addEventListener('input', () => { $('#ne').hidden = $('#ae').hidden = true; draw(); });
$('#cf').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); $('#send').click(); } });
$('#cart').addEventListener('close', () => K.lenis?.start()); $('#cart').addEventListener('click', e => { if (e.target.id === 'cart') e.target.close(); });
const hr = new Date().getHours(), op = hr >= 12 || hr < 1; $('#open').textContent = op ? 'Coals are lit, open until 1 am' : 'Coals are lit at 12 noon'; $('.pill').classList.toggle('shut', !op);
draw();
})();
