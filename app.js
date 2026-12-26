/* BOSS Orderly: scroll film (Three.js compositor + GSAP playhead) and the connected order demo. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MENU = { burger: ['Double Flame Burger', 149], fries: ['Hand-cut Fries', 119], box: ['Loaded Box', 249] };
const rs = n => '₹' + n.toLocaleString('en-IN');
const cart = {}; let order = null, paid = 0, no = 107, lenis;
const count = () => Object.values(cart).reduce((a, b) => a + b, 0), total = c => Object.entries(c).reduce((a, [k, n]) => a + MENU[k][1] * n, 0);

/* ---------- order demo ---------- */
const toastEl = $('#toast'); let tt;
function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 3000); }
const stepper = k => `<div class="it"><span>${MENU[k][0]}<small>${rs(MENU[k][1])}</small></span><div class="stp"><button type="button" data-q="${k},-1" aria-label="One less ${MENU[k][0]}">−</button><i>${cart[k] || 0}</i><button type="button" data-q="${k},1" aria-label="One more ${MENU[k][0]}">+</button></div></div>`;
const list = c => Object.entries(c).map(([k, n]) => `<p>${n} × ${MENU[k][0]}</p>`).join('');
const ST = ['Order received', 'Accepted', 'Cooking', 'Ready'], NEXT = ['Accept', 'Start cooking', 'Mark ready'];
function set(el, h) { if (el._h !== h) { const f = document.activeElement?.dataset?.q; el.innerHTML = el._h = h; if (f && !el.contains(document.activeElement)) el.querySelector(`[data-q="${f}"]`)?.focus(); } }
function draw() {
  const n = count(), b = $('.bag b'); b.textContent = n; b.hidden = !n; $('.bag').setAttribute('aria-label', `Open cart, ${n} item${n === 1 ? '' : 's'}`);
  $$('.add').forEach(a => a.classList.toggle('done', !!cart[a.dataset.add]));
  set($('#lines'), n ? Object.keys(cart).filter(k => cart[k]).map(stepper).join('') : '<p class="empty" style="margin-top:60px">Nothing here yet. Add a dish with the plus button.</p>');
  $('#tot').textContent = rs(total(cart)); $('#place').disabled = !n || !!order; $('#place').textContent = order ? 'Table 7 already has an order' : 'Place order';
  set($('#g'), order
    ? `<div><div class="num">#${order.no}</div></div><ul class="prog">${ST.map((s, i) => `<li class="${i <= order.s ? 'ok' : ''}">${s}</li>`).join('')}</ul><div class="end"><div class="tl"><span>${order.paid ? 'Paid' : 'Bill'}</span><span>${rs(total(order.c))}</span></div>${order.paid ? '<button class="btn line wide" data-act="again" type="button">Order again</button>' : ''}</div>`
    : `${Object.keys(MENU).map(stepper).join('')}<div class="end"><div class="tl"><span>Total</span><span>${rs(total(cart))}</span></div><button class="btn fill wide" data-act="place" type="button" ${n ? '' : 'disabled'}>Place order</button></div>`);
  const live = order && order.s < 3;
  $('#kc').textContent = live ? '1 order open' : 'No open orders';
  set($('#k'), !order ? '<p class="empty">Waiting for table 7. Place an order on the guest phone.</p>'
    : `<article class="tk ${order.s ? '' : 'new'}"><div class="hd">#${order.no}, table 7<span>${['New', 'Accepted', 'Cooking', 'Ready to serve'][order.s]}</span></div>${list(order.c)}${order.s < 3 ? `<button class="btn fill wide" data-act="next" type="button">${NEXT[order.s]}</button>` : ''}</article>`);
  $('#mt').textContent = `Paid today ${rs(paid)}`;
  set($('#m'), `<div class="tabs">${[1, 2, 3, 4, 5, 6, 7, 8].map(t => t === 7 ? `<div class="tb ${order && !order.paid ? 'on7' : ''}"><b>7</b>${order && !order.paid ? rs(total(order.c)) : 'Free'}</div>` : `<div class="tb"><b>${t}</b>Free</div>`).join('')}</div>`
    + (order && !order.paid ? `<div class="end"><div class="tl"><span>Table 7 bill</span><span>${rs(total(order.c))}</span></div><button class="btn fill wide" data-act="pay" type="button" ${order.s < 3 ? 'disabled' : ''}>${order.s < 3 ? 'Payment opens when food is ready' : 'Payment received'}</button></div>` : `<p class="empty">${order ? 'Table 7 is paid and closed.' : 'Open bills appear here.'}</p>`));
}
const say = m => $('#say').textContent = m;
function place() {
  if (!count() || order) return; order = { no: ++no, s: 0, c: Object.fromEntries(Object.entries(cart).filter(e => e[1])), paid: false };
  for (const k in cart) delete cart[k]; draw(); say(`Order #${order.no} is on the kitchen screen. Press Accept there.`);
}
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.add) { cart[d.add] = (cart[d.add] || 0) + 1; draw(); $('.bag').classList.remove('hit'); void $('.bag').offsetWidth; $('.bag').classList.add('hit'); toast(`${MENU[d.add][0]} added to cart`); }
  if (d.q) { const [k, n] = d.q.split(','); cart[k] = Math.max(0, (cart[k] || 0) + +n); if (!cart[k]) delete cart[k]; draw(); }
  if ('cart' in d) { draw(); $('#cart').showModal(); lenis?.stop(); }
  if ('order' in d) { if (count()) { draw(); $('#cart').showModal(); lenis?.stop(); } else toPicks(); }
  if ('picks' in d) { e.preventDefault(); toPicks(); }
  if (t.id === 'place') { place(); $('#cart').close(); go($('#live')); }
  if (d.act === 'place') place();
  if (d.act === 'next') { order.s++; draw(); say(['', 'The guest now sees Accepted.', 'The guest now sees Cooking.', 'Ready. Now take payment on the manager screen.'][order.s]); }
  if (d.act === 'pay') { order.paid = true; paid += total(order.c); draw(); say('Paid. The table is free and the day total has gone up.'); }
  if (d.act === 'again') { order = null; draw(); say('Table 7 is ready for a new order.'); }
  if (t.matches('a[href="#live"],a[href="#software"],a[href="#yours"],a[href="#top"]')) { e.preventDefault(); go(t.getAttribute('href') === '#top' ? 0 : $(t.getAttribute('href'))); }
});
$('#cart').addEventListener('close', () => lenis?.start());
$('#cart').addEventListener('click', e => { if (e.target.id === 'cart') e.target.close(); });
$('#nm').addEventListener('input', e => { const v = e.target.value.trim() || 'Spice Garden'; $$('[data-name]').forEach(x => x.textContent = v); $('#wa').href = 'https://wa.me/923076411099?text=' + encodeURIComponent(`Hello Abdul, I want the ordering system for ${v}.`); });
draw();

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function go(t) { const y = typeof t === 'number' ? t : t.getBoundingClientRect().top + scrollY; lenis ? (lenis.start(), lenis.scrollTo(y, { duration: 1.6 })) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
let picksAt = null;
function toPicks() { const tr = $('.track'); picksAt === null ? go($('#picks')) : go(tr.offsetTop + (tr.offsetHeight - innerHeight) * picksAt); }
addEventListener('scroll', () => $('.top').classList.toggle('solid', $('.live').getBoundingClientRect().top < 70), { passive: true });

/* ---------- scroll film ---------- */
if (calm || !window.THREE || !window.gsap || !window.ScrollTrigger) return;
gsap.registerPlugin(ScrollTrigger);
const T = THREE, cv = $('#film'), tallQ = matchMedia('(max-aspect-ratio:1/1)');
let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return; }
R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = true;
const SETS = window.FILM, FAIL = () => { document.documentElement.classList.remove('on'); ScrollTrigger.getAll().forEach(s => s.kill()); };

/* frames ship as sheets of 8; sheets stay compressed and only those near the playhead are decoded */
class Reel {
  constructor(name) { Object.assign(this, SETS[name]); this.name = name; this.blob = []; this.bmp = new Map(); this.busy = new Set(); this.dead = false; this.at = 0; }
  async get(s) { if (this.blob[s]) return; const r = await fetch(`film/${this.name}-${SETS.v}-${String(s).padStart(2, '0')}.webp`); if (!r.ok) throw Error(r.status); this.blob[s] = await r.blob(); }
  async load() {
    const q = Array.from({ length: this.n }, (_, i) => i);
    const work = async () => { while (q.length && !this.dead) { const s = q.shift(); for (let k = 0; k < 3; k++) try { await this.get(s); break; } catch (e) { await new Promise(r => setTimeout(r, 800)); } } };
    await Promise.all([work(), work(), work()]);
  }
  async want(s) {
    if (!this.blob[s] || this.busy.has(s) || this.bmp.has(s * 8)) return; this.busy.add(s);
    try {
      const sheet = await createImageBitmap(this.blob[s]), c = [];
      for (let k = 0; k < 8 && s * 8 + k < this.f.length; k++) c.push(createImageBitmap(sheet, (k % 2) * this.w, (k >> 1) * this.h, this.w, this.h, { imageOrientation: 'flipY' }));
      const all = await Promise.all(c); sheet.close();
      if (this.dead) return all.forEach(b => b.close()); all.forEach((b, k) => this.bmp.set(s * 8 + k, b));
      const have = [...new Set([...this.bmp.keys()].map(i => i >> 3))], here = this.at / 8 - .5;
      if (have.length > 3) { const far = have.sort((x, y) => Math.abs(y - here) - Math.abs(x - here))[0]; for (let k = 0; k < 8; k++) { this.bmp.get(far * 8 + k)?.close(); this.bmp.delete(far * 8 + k); } }
    } catch (e) {} finally { this.busy.delete(s); }
  }
  best(i) { let b = -1; for (const k of this.bmp.keys()) if (b < 0 || Math.abs(k - i) < Math.abs(b - i)) b = k; return b; }
}
const mk = () => { const t = new T.Texture(); t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.flipY = false; t._i = -1; return t; };
const ta = mk(), tb = mk();
const U = { a: { value: ta }, b: { value: tb }, m: { value: 0 }, s: { value: new T.Vector2(1, 1) }, c: { value: new T.Vector2(.5, .5) }, t: { value: 0 }, heat: { value: 1 }, z: { value: new T.Vector2() } };
const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D a,b;uniform float m,t,heat;uniform vec2 s,c,z;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 u=(v-.5)*s+c+z;
  float w=heat*smoothstep(.05,.45,v.y)*.0032;
  u+=w*vec2(n(u*vec2(26.,13.)-vec2(0.,t*2.2))-.5,n(u*vec2(19.,11.)-vec2(4.,t*1.8))-.5);
  vec3 k=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,m);
  k*=1.+heat*.05*(n(vec2(t*3.,1.))-.5); gl_FragColor=vec4(k,1.);}` })));
/* live embers in front of the film */
const EN = 70, eg = new T.BufferGeometry(), ep = new Float32Array(EN * 3), es = new Float32Array(EN * 2);
for (let i = 0; i < EN; i++) { ep[i * 3] = Math.random() * 2 - 1; ep[i * 3 + 1] = Math.random() * 2 - 1; es[i * 2] = Math.random(); es[i * 2 + 1] = Math.random(); }
eg.setAttribute('position', new T.BufferAttribute(ep, 3)); eg.setAttribute('q', new T.BufferAttribute(es, 2));
const EU = { t: U.t, k: { value: 1 }, d: { value: 1 } };
const em = new T.Points(eg, new T.ShaderMaterial({ uniforms: EU, transparent: true, depthTest: false, blending: T.AdditiveBlending,
  vertexShader: 'attribute vec2 q;uniform float t,d;varying float o;void main(){float y=fract(position.y*.5+.5+t*(.03+.06*q.x));float x=position.x+.05*sin(t*(.5+q.y)+q.x*9.);o=sin(y*3.14)*(.35+.65*abs(sin(t*(1.+q.y*3.)+q.x*20.)));gl_Position=vec4(x,y*2.2-1.1,0.,1.);gl_PointSize=d*(1.5+3.5*q.y*q.y);}',
  fragmentShader: 'uniform float k;varying float o;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.42,.1,1.)*smoothstep(.5,.05,r)*o*k;}' })); em.frustumCulled = false; scene.add(em);

let reel, need = true, head = { f: 0 }, tl, px = 0, py = 0;
function size() {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio || 1, 1.6);
  R.setPixelRatio(d); R.setSize(w, h, false); EU.d.value = d * 1.4;
  const ar = w / h, r = reel.w / reel.h; U.s.value.set(ar > r ? 1 : ar / r, ar > r ? r / ar : 1); U.s.value.multiplyScalar(.985);
  U.c.value.set(.5, ar > r ? .5 : .5);
  if (reel.name === 'wide') $$('.row article').forEach(a => a.style.left = Math.min(w - 120, Math.max(120, ((+a.dataset.u - focus()) / U.s.value.x + .5) * w)) + 'px');
  need = true;
}
const focus = () => .5; /* narrow windows: the hero looks towards the burger, the product shot stays centred */
function pan(p) { const slack = (1 - U.s.value.x) / 2; U.c.value.x = .5 + slack * (reel.name === 'wide' ? (p < .3 ? .75 * (1 - p / .3) : 0) : (p < .16 ? .7 * (1 - p / .16) : 0)); }
function put(t, i) { if (t._i === i || !reel.bmp.has(i)) return t._i === i; t.image = reel.bmp.get(i); t.needsUpdate = true; t._i = i; return true; }
function idx(f) { const a = reel.f; let i = 0; while (i < a.length - 2 && a[i + 1] <= f) i++; const x = Math.min(1, Math.max(0, ((f - a[i]) / (a[i + 1] - a[i]) - .25) * 2)); return [i, x * x * (3 - 2 * x)]; }
let vis = true, t0 = performance.now();
new IntersectionObserver(e => vis = e[0].isIntersecting).observe($('.stage'));
function frame(now) {
  requestAnimationFrame(frame); if (!vis || document.hidden || !reel) return;
  U.t.value = (now - t0) / 1000; const [i, m] = idx(head.f); reel.at = i;
  const s = i >> 3; reel.want(s); reel.want(i % 8 > 3 ? s + 1 : Math.max(0, s - 1)); if (i < 5) reel.want(1);
  let A = reel.bmp.has(i) ? i : reel.best(i), B = reel.bmp.has(i + 1) ? i + 1 : A; if (A < 0) return;
  if (B === tb._i || A === ta._i) { put(ta, A); put(tb, B); U.m.value = A === B ? 0 : m; }
  else if (A === tb._i || B === ta._i) { const x = ta.image, y = ta._i; ta.image = tb.image; ta._i = tb._i; tb.image = x; tb._i = y; put(ta, A); put(tb, B); ta.needsUpdate = tb.needsUpdate = true; U.m.value = A === B ? 0 : m; }
  else { put(ta, A); put(tb, B); U.m.value = A === B ? 0 : m; }
  U.z.value.x += (px * .006 - U.z.value.x) * .06; U.z.value.y += (py * .006 - U.z.value.y) * .06;
  R.render(scene, cam);
}
if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = .5 - e.clientY / innerHeight; }, { passive: true });

function score() {
  tl?.scrollTrigger?.kill(); tl?.kill(); gsap.set('.hero,.hero>*,.chips li,.picks,.picks h2,.row article,.cue', { clearProps: 'opacity,transform,visibility' });
  const tall = reel.name === 'tall', L = 'none', c = $$('.chips li'), ar = $$('.row article');
  tl = gsap.timeline({ defaults: { ease: L }, scrollTrigger: { trigger: '.track', start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true, onUpdate: s => pan(s.progress) } });
  const chip = (e, a, b) => tl.fromTo(e, { autoAlpha: 0, x: e === c[1] ? 50 : -50 }, { autoAlpha: 1, x: 0, duration: 2.5, ease: 'power2.out' }, a).to(e, { autoAlpha: 0, duration: 2 }, b);
  const cap = (e, a, b) => { tl.fromTo(e, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 2.5, ease: 'power2.out' }, a); if (b) tl.to(e, { autoAlpha: 0, y: -20, duration: 2 }, b); };
  head.f = 0; tl.to(head, { f: 5, duration: 6 }, 0).to(head, { f: 24, duration: 16 }, 6).to(head, { f: 46, duration: 18 }, 22).to(head, { f: 62, duration: 14 }, 40);
  tl.to('.hero', { autoAlpha: 0, x: -70, duration: 6, ease: 'power1.in' }, 4).to('.cue', { autoAlpha: 0, duration: 2 }, 2).to([U.heat, EU.k], { value: .25, duration: 10 }, 12);
  chip(c[0], 21, 37); chip(c[1], 30, 46); chip(c[2], 40, 55);
  tl.set('.picks', { visibility: 'visible' }, 56);
  if (tall) {
    tl.to(head, { f: 80, duration: 10 }, 54).to(head, { f: 82, duration: 6 }, 64).to(head, { f: 95, duration: 8 }, 70).to(head, { f: 97, duration: 6 }, 78).to(head, { f: 111, duration: 8 }, 84).to({}, { duration: 8 }, 92);
    tl.fromTo('.picks h2', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 3, ease: 'power2.out' }, 59); cap(ar[0], 62, 71); cap(ar[1], 75.5, 85); cap(ar[2], 89.5); picksAt = .655;
  } else {
    tl.to(head, { f: 95, duration: 32, ease: 'power1.out' }, 54).to({}, { duration: 14 }, 86);
    tl.fromTo('.picks h2', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 4, ease: 'power2.out' }, 74); ar.forEach((e, i) => cap(e, 78 + i * 2.2)); picksAt = .93;
  }
}
async function start() {
  const name = tallQ.matches ? 'tall' : 'wide'; if (reel) { reel.dead = true; reel.bmp.forEach(b => b.close()); }
  const r = new Reel(name); try { await r.get(0); } catch (e) { return FAIL(); }
  reel = r; ta._i = tb._i = -1; ta.dispose(); tb.dispose(); document.documentElement.classList.add('on'); size(); score(); pan(0); ScrollTrigger.refresh(); r.load();
}
cv.addEventListener('webglcontextlost', FAIL);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (reel && (tallQ.matches ? 'tall' : 'wide') !== reel.name) start(); else if (reel) size(); }, 120); });
if (window.Lenis && matchMedia('(pointer:fine)').matches) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
start().then(() => { requestAnimationFrame(frame); if (scrollY < 40) gsap.from('.hero>*', { opacity: 0, y: 36, duration: .9, stagger: .11, ease: 'power3.out', delay: .15, clearProps: 'opacity,transform' }); });
})();
