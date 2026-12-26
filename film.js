/* Koyla opening film: a live Three.js scene (rendered food on depth planes, shader smoke, wet floor, sauce vortex) flown by one scroll timeline. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], K = window.KOYLA, root = document.documentElement;
if (matchMedia('(prefers-reduced-motion:reduce)').matches || !window.THREE || !window.gsap || !window.ScrollTrigger) return;
gsap.registerPlugin(ScrollTrigger);
const T = THREE, cv = $('#gl'), tallQ = matchMedia('(max-aspect-ratio:1/1)');
let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return; }
R.outputColorSpace = T.LinearSRGBColorSpace; R.sortObjects = true;
const small = Math.min(screen.width, screen.height) < 700, DIR = small ? 'img/s/' : 'img/';
const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .04, 90), time = { value: 0 };
const mgr = new T.TextureLoader();
const tex = n => { const t = mgr.load(`${DIR}${n}.webp`, () => t.ok = true); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.premultiplyAlpha = true; return t; };

const NOISE = `float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+1.),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.54+n3(p*2.1+3.)*.29+n3(p*4.3+7.)*.17;}`;

/* ---------- backdrop: fire-lit smoke and the wet floor it reflects in ---------- */
const BG = { t: time, cp: { value: new T.Vector3() }, inv: { value: new T.Matrix4() }, gz: { value: -8 }, gc: { value: new T.Vector2(1.2, 2.2) }, gs: { value: new T.Vector2(4.6, 3.1) }, k: { value: 1 } };
const quad = new T.PlaneGeometry(2, 2);
const bg = new T.Mesh(quad, new T.ShaderMaterial({ uniforms: BG, depthTest: false, depthWrite: false,
  vertexShader: 'uniform mat4 inv;uniform vec3 cp;varying vec3 d;void main(){vec4 q=inv*vec4(position.xy,1.,1.);d=q.xyz/q.w-cp;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 cp;uniform float t,gz,k;uniform vec2 gc,gs;${NOISE}
  vec3 smoke(vec2 p){vec2 q=(p-gc)/gs;float f=exp(-dot(q,q));vec3 w=vec3(p*.42,t*.05);float n=fb(w+vec3(0.,-t*.10,0.)+1.6*fb(w*1.3+vec3(4.,-t*.07,1.)));
    float e=f*smoothstep(.24,.74,n)*1.55;return (vec3(.012,.006,.004)+mix(vec3(.30,.045,.004),vec3(1.,.40,.07),smoothstep(.1,.9,e))*e)*k;}
  void main(){vec3 r=normalize(d);vec3 c;
    if(r.y<-.0005&&cp.y/-r.y<70.){float s=cp.y/-r.y;vec3 h=cp+r*s;float far=smoothstep(34.,10.,s);
      float b=fb(vec3(h.xz*vec2(.55,.8),2.)),b2=n3(vec3(h.xz*vec2(3.,5.),t*.15));
      vec3 o=vec3(.010,.008,.008)+vec3(.030,.022,.018)*smoothstep(.45,.8,b)*far;
      float s2=max(.0,(h.z-gz));vec2 p=vec2(h.x+r.x*s2/max(.2,-r.z)*.6+(b2-.5)*1.1,(-r.y)*s2/max(.2,-r.z)*2.6+(b-.5)*1.6);
      c=o+smoke(p)*(.42+.62*smoothstep(.62,.38,b))*mix(.85,1.,smoothstep(0.,.05,-r.y));
    }else{float s=(gz-cp.z)/min(-.05,r.z);c=smoke((cp+r*s).xy);}
    gl_FragColor=vec4(pow(c,vec3(.80)),1.);}` }));
bg.renderOrder = -10; bg.frustumCulled = false; scene.add(bg);

/* ---------- food planes ---------- */
const TX = {}, FOCUS = { value: 9 }, planes = [];
const VS = `varying vec2 v;varying float d,wy;uniform float t,sway;void main(){v=uv;vec3 p=position;p.y+=sway*sin(p.x*1.3+t*.9)*.05;p.x+=sway*sin(p.y*1.7+t*.7)*.03;vec4 w=modelMatrix*vec4(p,1.);wy=w.y;vec4 e=viewMatrix*w;d=-e.z;gl_Position=projectionMatrix*e;}`;
const FS = `varying vec2 v;varying float d,wy;uniform sampler2D m;uniform float o,foc,ref,t,br;${NOISE}
void main(){vec2 u=v;float bl=clamp(abs(d-foc)/max(foc,1.)*2.6-.45,0.,4.5);
if(ref>.5){float n=n3(vec3(v*vec2(9.,26.),t*.5))-.5;u.x+=n*.028;u.y+=n*.012;bl=3.6;}
vec4 c=texture2D(m,u,bl);
if(ref>.5){c*=.62*exp(wy*.75);}
c.rgb*=br;c*=o*smoothstep(.10,.55,d);gl_FragColor=c;}`;
const geo = new T.PlaneGeometry(1, 1, 24, 16);
function plane(name, w, ar, x, y, z, ord, sway = 0, mirror = true, br = 1) {
  const mk = ref => { const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { m: { value: TX[name] ||= tex(name) }, o: { value: 1 }, foc: FOCUS, t: time, sway: { value: sway }, ref: { value: ref }, br: { value: br } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); m.scale.set(w, w * ar * (ref ? -1 : 1), 1); m.renderOrder = ref ? ord - .5 : ord; scene.add(m); return m; };
  const p = { a: mk(0), b: mirror ? mk(1) : null, x, y, z, ord, bob: 0, ph: Math.random() * 6 }; planes.push(p); return p;
}
const RING = 7.4, STR = 13;
const ring = plane('ring', RING, .6, 0, 2.5, -.25, 6, 1), wrap = plane('wrap', 2.95, 1.52, 0, 2.5, .1, 7), front = plane('front', 5.6, .6, 0, 1.55, .5, 8, 1);
const sA = plane('strandA', STR, .44, 0, 2.7, -15.5, -4, 1.6, false), sB = plane('strandB', STR * .9, .44, .4, 1.8, -12.4, -3, 1.6, false), sC = plane('strandA', STR * 1.2, .44, -1.4, 2.2, -20, -5, 1.6, false), sD = plane('front', 15, .34, 0, 2.2, -34.8, -6, 1.2, true);
sA.a.rotation.z = .10; sB.a.rotation.z = -.16; sC.a.scale.x *= -1; [[sA, 10], [sB, 9], [sC, 12]].forEach(([p, f]) => p.far = f);
const P = [plane('wrap', 2.05, 1.52, 0, 2.15, -34, -2), plane('fries', 2.35, 1.3, 0, 1.92, -34, -2), plane('box', 3.35, .92, 0, 1.75, -34, -2, 0, true, 1.12)]; P.forEach((p, i) => p.bob = .05);
wrap.bob = .06;

/* ---------- loose pieces: cells of one sheet, tumbling in depth ---------- */
const BT = tex('bits'), bits = [];
const cell = i => { const g = new T.PlaneGeometry(1, 1), u = g.attributes.uv, c = i % 4, r = 2 - (i >> 2); for (let k = 0; k < 4; k++) u.setXY(k, (u.getX(k) + c) / 4, (u.getY(k) + r) / 3); return g; };
const CELLS = Array.from({ length: 12 }, (_, i) => cell(i));
function bit(i, x, y, z, s) {
  const m = new T.Mesh(CELLS[i], new T.ShaderMaterial({ uniforms: { m: { value: BT }, o: { value: 1 }, foc: FOCUS, t: time, sway: { value: 0 }, ref: { value: 0 }, br: { value: 1 } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
  m.scale.setScalar(s); m.renderOrder = z > .3 ? 9 : z > -5 ? 5 : z > -30 ? -3.5 : z > -34 ? -1 : -5.5; scene.add(m); bits.push({ m, x, y, z, r: Math.random() * 6.28, w: (Math.random() - .5) * .5, ph: Math.random() * 6.28 });
}
let sd = 5; const rnd = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; };
/* hero ring of pieces, placed clear of the headline */
[[0, .2, 4.4, -1, 1.5], [1, 1.35, 4.75, -.6, 1.3], [2, 4.2, 4.6, -1.2, 1.7], [3, 4.9, 3.3, -.4, 1.5], [0, 4.5, 1.2, .9, 1.4], [2, .9, .75, 1.0, 1.4], [5, -.5, 3.95, .7, 1.1], [4, 4.3, 2.6, -1.4, 1.2], [10, 3.9, 4.05, .4, .42], [11, .75, 3.7, .2, .32], [8, 1.2, 1.3, .9, 1.0], [9, 3.75, .95, 1.1, .62], [11, 4.65, 2.1, .2, .3], [7, .35, 1.25, -.8, 1.3], [10, 2.2, 5.0, -.7, .34], [3, -1.6, .55, -1.4, 1.2], [1, -2.9, 4.7, -2, 1.1]].forEach(a => bit(...a));
/* inside the sauce, among the strands, around the dishes */
for (let i = 0; i < 26; i++) bit([0, 1, 2, 3, 4, 5, 6, 10, 11, 8, 1, 2, 0][i % 13], rnd(-3.6, 3.6), rnd(.3, 4.8), -4 - i * .84, rnd(.8, 1.4) * (i % 13 === 7 || i % 13 === 8 ? .35 : 1));
[[0, -1.7, 3.9, -33.2, 1.2], [2, 1.75, 3.85, -34.6, 1.2], [1, 1.5, 1.1, -33, 1.1], [3, -4.6, 3.6, -34.8, 1.2], [5, 4.9, 3.5, -34.6, 1.1], [8, -1.6, 1.3, -33.2, .9], [10, 1.4, 2.9, -33.4, .28], [11, -4.7, 1.7, -33.4, .3], [9, 5.2, 1.6, -33.6, .5]].forEach(a => bit(...a));

/* ---------- sauce vortex ---------- */
const VX = { t: time, c: { value: new T.Vector2() }, rs: { value: new T.Vector2(1, 1) }, out: { value: 0 }, hole: { value: .1 }, tr: { value: 0 }, o: { value: 0 } };
const vx = new T.Mesh(quad, new T.ShaderMaterial({ uniforms: VX, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
  vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 v;uniform float t,out_,hole,tr,o;uniform vec2 c,rs;${NOISE}
  void main(){vec2 p=(v-c)*rs;float r=length(p)+1e-4,l=log(r),a=atan(p.y,p.x);
    float s=a-l*1.55+tr*1.4+t*.10,z=l*1.25-tr*.9-t*.06;vec3 q=vec3(cos(s),sin(s),z);
    float w1=fb(q*vec3(1.5,1.5,.8)),w2=fb(q*vec3(3.6,3.6,1.1)+5.);
    float h=.95*sin(s*2.+w1*5.)+.55*sin(s*5.+w1*6.+w2*3.)+.24*sin(s*11.+w2*8.)+.10*sin(s*23.+w1*14.);
    float ed=r+(w1-.5)*.30*hole+h*.05*hole;                       /* ragged lip of the pour */
    vec2 g=vec2(dFdx(h),dFdy(h))/max(fwidth(r),1e-4)*r;           /* slope, independent of zoom */
    g=clamp(g,-9.,9.);vec3 n=normalize(vec3(-g*.26,1.));
    vec3 L=normalize(vec3(-.45,.75,.55)),L2=normalize(vec3(.8,-.3,.45));
    float df=max(dot(n,L),0.),d2=max(dot(n,L2),0.),sp=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.),sp2=pow(max(dot(reflect(-L2,n),vec3(0,0,1)),0.),12.);
    float dep=smoothstep(hole*.7,hole*3.4+.5,r);                  /* light falls away down the throat */
    vec3 k=mix(vec3(.40,.13,.006),vec3(.97,.57,.07),clamp(df*.95+.14+h*.07,0.,1.));k=mix(k,vec3(1.,.78,.30),smoothstep(.78,1.,df)*.55);
    k+=vec3(1.,.42,.06)*d2*.20+vec3(1.,.93,.72)*sp*.62+vec3(1.,.66,.25)*sp2*.16;k*=mix(.16,1.08,dep);
    float al=smoothstep(hole*.94,hole*1.10,ed)*smoothstep(out_,out_*.90,r+(w2-.5)*.16*out_)*o;
    gl_FragColor=vec4(k*al,al);}`.replace(/out_/g, 'outr') }));
vx.material.uniforms.outr = VX.out; vx.renderOrder = 4; vx.frustumCulled = false; scene.add(vx);

/* ---------- embers ---------- */
const EN = small ? 130 : 240, eg = new T.BufferGeometry(), ep = new Float32Array(EN * 3), es = new Float32Array(EN * 2);
for (let i = 0; i < EN; i++) { const st = i % 5; ep[i * 3] = rnd(-6, 6.5); ep[i * 3 + 1] = rnd(0, 6); ep[i * 3 + 2] = st < 2 ? rnd(-6, 5) : st < 4 ? rnd(-40, -26) : rnd(-26, -5); es[i * 2] = rnd(0, 1); es[i * 2 + 1] = rnd(0, 1); }
eg.setAttribute('position', new T.BufferAttribute(ep, 3)); eg.setAttribute('q', new T.BufferAttribute(es, 2));
const EU = { t: time, px: { value: 1 } }, em = new T.Points(eg, new T.ShaderMaterial({ uniforms: EU, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'attribute vec2 q;uniform float t,px;varying float o;void main(){vec3 p=position;float y=mod(p.y+t*(.16+.34*q.x),6.);p.y=y;p.x+=.25*sin(t*(.5+q.y)+q.x*20.);o=sin(y/6.*3.14)*(.4+.6*abs(sin(t*(1.+q.y*3.)+q.x*20.)));vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=clamp(px*(.010+.030*q.y*q.y)/max(.3,-e.z),1.2,px*.02);}',
  fragmentShader: 'varying float o;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.45,.12,1.)*smoothstep(.5,.05,r)*o;}' })); em.frustumCulled = false; em.renderOrder = 10; scene.add(em);

/* ---------- layout and the flight ---------- */
let tall, L, S = { x: 0, y: 2, z: 9, roll: 0, foc: 9, tr: 0, vo: 0, out: .4, hole: .12, gk: 1 }, tl, picksAt = .9, W, H, px = 0, py = 0, mx = 0, my = 0;
const setX = (p, x, y, s) => { p.x = x; if (y !== undefined) p.y = y; };
function layout() {
  W = cv.clientWidth; H = cv.clientHeight; if (!W) return; const was = tall; tall = tallQ.matches;
  const d = Math.min(devicePixelRatio || 1, small ? 1.75 : 1.5); R.setPixelRatio(d); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); EU.px.value = H * d; VX.rs.value.set(cam.aspect, 1).multiplyScalar(tallQ.matches ? 1.7 : 1);
  const T2 = 2 * Math.tan(16 * Math.PI / 180), ar = cam.aspect;
  if (tall) { const wd = 3.95; L = { z: Math.min(19, wd / ar / T2), y: 2.95, wx: .62, rx: .62, pd: Math.max(9.5, 3.25 / ar / T2), py: 1.35, gap: 4.6 }; }
  else { const need = Math.max(10.1, 9.2 / ar / T2); L = { z: need, y: 2.02, wx: Math.min(2.55, need * T2 * ar * .275), rx: 0, pd: Math.max(10.6, 10.4 / ar / T2), py: 1.55, gap: 3.55 }; L.rx = L.wx - .55; }
  setX(wrap, L.wx, tall ? 2.35 : 2.5); setX(ring, L.rx, tall ? 2.3 : 2.5); setX(front, L.wx - .3, tall ? 1.35 : 1.55);
  L.lx = L.rx - 1.75 * RING / 7; P.forEach((p, i) => setX(p, (i - 1) * L.gap)); L.b = L.wx - 2.55;
  if (was !== tall || !tl) score(); else { place(); ScrollTrigger.refresh(); }
}
function place() { score(); }
function score() {
  const at = tl?.scrollTrigger?.progress || 0; tl?.scrollTrigger?.kill(); tl?.kill(); gsap.set('.hero,.chips li,.picks,.picks h2,.row article,.cue', { clearProps: 'opacity,transform,visibility' });
  Object.assign(S, { x: 0, y: L.y, z: L.z, roll: 0, foc: L.z, tr: 0, vo: 0, out: .4, hole: .16, gk: 1 });
  if (tall) S.x = .05;
  const c = $$('.chips li'), ar = $$('.row article'), N = 'none', ly = ring.y;
  tl = gsap.timeline({ defaults: { ease: N }, scrollTrigger: { trigger: '.track', start: 'top top', end: 'bottom bottom', scrub: .6 } });
  const chip = (e, a, b) => tl.fromTo(e, { autoAlpha: 0, x: e === c[1] ? 50 : -50 }, { autoAlpha: 1, x: 0, duration: 2.5, ease: 'power2.out' }, a).to(e, { autoAlpha: 0, duration: 2 }, b);
  const cap = (e, a, b) => { tl.fromTo(e, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 2.5, ease: 'power2.out' }, a); if (b) tl.to(e, { autoAlpha: 0, y: -20, duration: 2 }, b); };
  /* 0-26 drift, then dive through the ring */
  tl.to(S, { z: L.z * .90, duration: 7 }, 0).to(S, { z: 1.7, duration: 15, ease: 'power1.in' }, 7).to(S, { x: L.lx, y: ly, duration: 17, ease: 'sine.inOut' }, 5).to(S, { z: -1.4, duration: 4 }, 22).to(S, { foc: 2.2, duration: 18 }, 6);
  tl.to(S, { vo: 1, duration: 7, ease: 'power1.in' }, 9).to(S, { tr: 6.4, duration: 34, ease: 'sine.inOut' }, 9).to(S, { roll: .5, duration: 16, ease: 'sine.inOut' }, 16).to(S, { roll: 0, duration: 16, ease: 'sine.inOut' }, 34);
  /* 26-46 inside, the throat opens */
  tl.to(S, { z: -7.2, duration: 18 }, 26).to(S, { x: 0, y: 2.3, duration: 16, ease: 'sine.inOut' }, 28).to(S, { foc: 7, duration: 8 }, 28).to(S, { hole: .34, duration: 11, ease: 'sine.in' }, 24).to(S, { hole: 5, duration: 12, ease: 'power2.in' }, 35).set(S, { vo: 0 }, 47.2);
  tl.to(S, { gk: .16, duration: 5 }, 20).to(S, { gk: 1, duration: 14 }, 48);
  /* 44-70 past the strands to the dishes */
  const px0 = tall ? P[0].x : 0;
  tl.to(S, { z: -20.5, duration: 14 }, 44).to(S, { z: -34 + L.pd, duration: 14, ease: 'power2.out' }, 58).to(S, { x: px0, y: L.py + .35, duration: 18, ease: 'sine.inOut' }, 52).to(S, { foc: L.pd, duration: 12 }, 56);
  tl.to('.hero', { autoAlpha: 0, x: -70, duration: 6, ease: 'power1.in' }, 4).to('.cue', { autoAlpha: 0, duration: 2 }, 2);
  chip(c[0], 21, 36); chip(c[1], 30, 45); chip(c[2], 39, 54); tl.set('.picks', { visibility: 'visible' }, 58).fromTo('.picks h2', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 4, ease: 'power2.out' }, tall ? 63 : 69);
  if (tall) {
    tl.to(S, { x: P[1].x, duration: 8, ease: 'sine.inOut' }, 78).to(S, { x: P[2].x, duration: 8, ease: 'sine.inOut' }, 92).to({}, { duration: 8 }, 100);
    cap(ar[0], 69, 78); cap(ar[1], 83.5, 92); cap(ar[2], 97.5);
  } else { ar.forEach((e, i) => cap(e, 71 + i * 2)); tl.to({}, { duration: 14 }, 80); }
  if (at) { tl.scrollTrigger.refresh(); }
}
const v3 = new T.Vector3(), project = (x, y, z) => { v3.set(x, y, z).project(cam); return v3; };
let vis = true, t0 = performance.now(), last = 0;
new IntersectionObserver(e => vis = e[0].isIntersecting).observe($('.stage'));
function frame(now) {
  requestAnimationFrame(frame); if (!vis || document.hidden || !L) return;
  const t = time.value = (now - t0) / 1000, k = Math.min(1, (now - last) / 1000 * 4); last = now; mx += (px - mx) * k; my += (py - my) * k;
  const near = Math.min(1, Math.max(.12, Math.abs(S.z) / 9)); cam.position.set(S.x + mx * .45 * near, Math.max(.35, S.y + my * .25 * near), S.z); cam.rotation.set(0, -mx * .018, S.roll); cam.updateMatrixWorld(); FOCUS.value = S.foc;
  BG.cp.value.copy(cam.position); BG.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
  const far = S.z < -4; BG.gz.value = far ? -43 : -8; BG.gc.value.set(far ? (tall ? cam.position.x : 0) : L.wx - .6, far ? 2.4 : 2.3); BG.gs.value.set(far ? 6.4 : tall ? 3.4 : 4.4, 3.1); BG.k.value = S.gk;
  for (const p of planes) { const y = p.y + p.bob * Math.sin(t * .9 + p.ph), on = p.z < cam.position.z - .05 && cam.position.z - p.z < 21; p.a.visible = on; p.a.position.set(p.x, y, p.z); if (p.b) { p.b.visible = on && cam.position.z - p.z > 2; p.b.position.set(p.x, -y, p.z); } if (p.far) p.a.material.uniforms.o.value = Math.min(1, Math.max(0, ((tall ? p.far * 1.6 : p.far) - cam.position.z + p.z) / 3)); if (p === front) p.a.material.uniforms.o.value = p.b.material.uniforms.o.value = Math.min(1, Math.max(0, (S.z / L.z - .62) / .22)); }
  for (const b of bits) { const dz = cam.position.z - b.z; b.m.visible = dz > .08 && dz < 17; if (!b.m.visible) continue; const hx = b.z > -3 ? L.b : 0; b.m.position.set((tall && b.z > -3 ? b.x * .62 - .35 : b.x) + hx, b.y + .09 * Math.sin(t * .7 + b.ph), b.z); b.m.rotation.set(.35 * Math.sin(t * .4 + b.ph), .5 * Math.sin(t * .33 + b.ph * 2), b.r + t * b.w + S.z * .12); }
  vx.visible = S.vo > .002; if (vx.visible) {
    const dz = S.z + .25, inR = .80 * RING / 7, T1 = Math.tan(16 * Math.PI / 180);
    if (dz > .12) { const q = project(L.lx, ring.y, -.25); VX.c.value.set(q.x, q.y); VX.out.value = inR / (dz * T1) * 1.16 * (tall ? 1.7 : 1); } else { VX.c.value.multiplyScalar(.86); VX.out.value = 40; }
    VX.hole.value = dz > .12 ? S.hole * Math.min(1, VX.out.value * .9) : S.hole; VX.tr.value = S.tr; VX.o.value = S.vo; }
  R.render(scene, cam);
  if (S.z < -14 && !tall) $$('.row article').forEach((a, i) => { a.style.left = (project(P[i].x, 1, P[i].z).x * .5 + .5) * W + 'px'; });
}
if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = .5 - e.clientY / innerHeight; }, { passive: true });

/* ---------- the spit: 30 rendered frames cover a third of a turn, and the spit repeats every third ---------- */
function spit() {
  const c = $('#spit'), x = c.getContext('2d'), im = new Image(), N = 30, C = 6; let ready = false, seen = false, ph = 0, l = 0, sc = 0; const li = $$('.steps li');
  im.onload = () => { ready = true; c.style.background = 'none'; }; im.src = 'img/spit.webp';
  new IntersectionObserver(e => seen = e[0].isIntersecting, { rootMargin: '20%' }).observe($('.fire'));
  li[0].classList.add('now');
  ScrollTrigger.create({ trigger: '.fire', start: 'top top', end: 'bottom bottom', onUpdate: s => { sc = s.progress; const n = Math.min(3, Math.floor(s.progress * 4)); li.forEach((e, i) => e.classList.toggle('now', i === n)); } });
  const put = (i, a) => { const w = im.width / C, h = im.height / 5; x.globalAlpha = a; x.drawImage(im, (i % C) * w, (i / C | 0) * h, w, h, 0, 0, c.width, c.height); };
  (function run(now) { requestAnimationFrame(run); if (!ready || !seen || document.hidden) return; ph += Math.min(60, now - l) / 1000 * 5; l = now; const f = (ph + sc * 70) % N, i = f | 0; x.clearRect(0, 0, c.width, c.height); put(i, 1); if (f - i > .04) { put((i + 1) % N, f - i); } })(0);
}
cv.addEventListener('webglcontextlost', () => { root.classList.remove('on'); ScrollTrigger.getAll().forEach(s => s.kill()); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 140); });
if (window.Lenis && matchMedia('(pointer:fine)').matches) { const l = K.lenis = new Lenis({ lerp: .09 }); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
root.classList.add('on'); layout(); spit(); ScrollTrigger.refresh(); requestAnimationFrame(frame); gsap.from(cv, { opacity: 0, duration: 1.1, ease: 'power2.out' });
if (scrollY < 40) gsap.from('.hero>*', { opacity: 0, y: 36, duration: .9, stagger: .11, ease: 'power3.out', delay: .15, clearProps: 'opacity,transform' });
})();
