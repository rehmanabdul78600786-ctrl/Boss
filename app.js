// ===== Abdul Rehman — site behaviour (light, fast) =====
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WA='https://wa.me/923076411099';

// ---- scroll progress bar ----
const bar=$('#bar');
if(bar){const upd=()=>{const h=document.documentElement;const m=h.scrollHeight-h.clientHeight;bar.style.width=(m>0?(h.scrollTop/m*100):0)+'%';};
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();}

// ---- reveal on scroll (bottom → up) ----
const rvs=$$('.rv');
if(rvs.length){
  if(reduce||!('IntersectionObserver'in window)){rvs.forEach(e=>e.classList.add('in'));}
  else{const io=new IntersectionObserver((es)=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    rvs.forEach(e=>io.observe(e));}
}

// ---- mobile menu ----
const menu=$('#menu'),mb=$('#mb');
if(menu&&mb){
  mb.addEventListener('click',()=>{try{menu.showModal();}catch(_){menu.setAttribute('open','');}});
  $('.mx',menu)?.addEventListener('click',()=>menu.close());
  menu.addEventListener('click',e=>{if(e.target===menu||e.target.closest('a'))menu.close();});
}

// ---- SPA mode (artifact): show one page at a time ----
if(document.body.dataset.mode==='spa'){
  const pages=$$('main[data-page]');
  const show=(slug)=>{let found=false;pages.forEach(m=>{const on=m.dataset.page===slug;m.hidden=!on;if(on)found=true;});
    if(!found)pages.forEach((m,i)=>m.hidden=i>0);
    scrollTo(0,0);
    // re-run reveals for the now-visible page
    $$('.rv',document).forEach(e=>{const m=e.closest('main[data-page]');if(m&&!m.hidden)e.classList.add('in');});
  };
  const route=()=>show((location.hash||'#home').slice(1));
  addEventListener('hashchange',route);
  // intercept internal links
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-s]');if(a){const s=a.getAttribute('data-s');e.preventDefault();if(location.hash!=='#'+s)location.hash=s;else route();menu?.close();}});
  route();
}

// ---- hero image parallax ----
const art=$('.hero-art');
if(art&&!reduce){let ty=0,cur=0,raf=0;
  const loop=()=>{cur+=(ty-cur)*.08;art.style.transform=`translateY(${cur.toFixed(2)}px)`;if(Math.abs(ty-cur)>.1)raf=requestAnimationFrame(loop);else raf=0;};
  addEventListener('scroll',()=>{ty=Math.min(40,scrollY*.06);if(!raf)raf=requestAnimationFrame(loop);},{passive:true});
}

// ---- SEO snippet tool ----
const st=$('#st'),sd=$('#sd'),serp=$('#serp');
if(st&&sd&&serp){
  const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const hint=(el,val,max)=>{const n=val.length;const s=$(`[data-count=${el}]`);if(s){const ok=n<=max;s.textContent=n+'/'+max;s.className=ok?'good':'warn';}};
  const draw=()=>{
    const t=st.value.trim()||'Your page title',d=sd.value.trim()||'Your meta description shows here.';
    hint('st',st.value,60);hint('sd',sd.value,160);
    serp.innerHTML=`<div class="u">boss-abdul-rehman.vercel.app<b> ▾</b></div><div class="t">${esc(t).slice(0,120)}</div><div class="d">${esc(d).slice(0,180)}</div>`;
  };
  st.addEventListener('input',draw);sd.addEventListener('input',draw);draw();
}

// ---- estimate builders ----
$$('[data-est]').forEach(est=>{
  const list=$('.est-list',est),send=$('.est-send',est);
  const upd=()=>{const picks=$$('input:checked',est).map(i=>({l:i.dataset.label,p:i.dataset.price}));
    if(!picks.length){list.innerHTML='Pick what you need.';send.href=WA+'?text='+encodeURIComponent('Hi Abdul, I want to discuss a project.');return;}
    list.innerHTML='Your list: '+picks.map(p=>`<b>${p.l}</b> (${p.p})`).join(', ');
    const msg='Hi Abdul, I\'m interested in:\n'+picks.map(p=>`• ${p.l} — ${p.p}`).join('\n')+'\n\nPlease send me the details.';
    send.href=WA+'?text='+encodeURIComponent(msg);
  };
  $$('input',est).forEach(i=>i.addEventListener('change',upd));upd();
});

// ---- contact project pass ----
const pass=$('[data-pass]');
if(pass){
  const name=$('#c-name',pass),need=$('#c-need',pass),when=$('#c-when',pass),note=$('#c-note',pass),msg=$('#c-msg',pass),send=$('.pass-send',pass);
  const upd=()=>{
    const n=name.value.trim();
    const lines=[`Hi Abdul,${n?' my name is '+n+'.':''}`,``,`I need: ${need.value}`,`Timing: ${when.value}`];
    if(note.value.trim())lines.push(``,note.value.trim());
    const text=lines.join('\n');
    msg.textContent=text;
    send.href=WA+'?text='+encodeURIComponent(text);
  };
  [name,need,when,note].forEach(el=>el&&el.addEventListener('input',upd));upd();
}

// ---- home hero: 3D crystal (Three.js, home only) ----
const canvas=$('#hero3d');
if(canvas&&window.THREE){heroGem(canvas);}
else if(canvas){ // three failed to load → graceful gradient
  canvas.style.background='radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--ac) 35%,transparent),transparent 70%)';
}
function heroGem(cv){
  const T=THREE;let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){return;}
  const main=cv.closest('main');const acc=(main&&getComputedStyle(main).getPropertyValue('--ac').trim())||'#2f6bff';
  const AC=new T.Color(acc);
  const w=()=>cv.clientWidth||cv.parentElement.clientWidth, h=()=>cv.clientHeight||420;
  R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(w(),h(),false);
  R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,w()/h(),.1,100);cam.position.z=6.2;
  // env for reflections
  const es=new T.Scene();const g=(c,i,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);};
  es.background=new T.Color('#05070d');g('#'+AC.getHexString(),1.6,-7,4,4);g('#8a6bff',1.2,8,2,2);g('#ffffff',1.0,0,7,-6);
  const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(es,.04).texture;
  scene.add(new T.AmbientLight('#1a2440',.4));
  const l1=new T.PointLight('#'+AC.getHexString(),40,40);l1.position.set(-5,4,5);scene.add(l1);
  const l2=new T.DirectionalLight('#fff',1.1);l2.position.set(2,5,7);scene.add(l2);
  const gem=new T.Group();scene.add(gem);
  const geo=new T.IcosahedronGeometry(1.5,0);
  gem.add(new T.Mesh(geo,new T.MeshPhysicalMaterial({color:AC.clone().multiplyScalar(.5),metalness:.25,roughness:.06,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15,flatShading:true,transparent:true,opacity:.92,emissive:AC.clone().multiplyScalar(.12)})));
  const eg=new T.EdgesGeometry(geo);
  const ed=new T.LineSegments(eg,new T.LineBasicMaterial({color:AC.clone().lerp(new T.Color('#ffffff'),.5),transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));ed.scale.setScalar(1.015);gem.add(ed);
  gem.add(new T.Mesh(new T.IcosahedronGeometry(.62,1),new T.MeshBasicMaterial({color:AC.clone().lerp(new T.Color('#ffffff'),.6),transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false})));
  // particles
  const N=w()<640?350:800,pg=new T.BufferGeometry(),pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){const r=3+Math.random()*7,a=Math.random()*6.28,b=Math.acos(2*Math.random()-1);pos[i*3]=r*Math.sin(b)*Math.cos(a);pos[i*3+1]=r*Math.sin(b)*Math.sin(a)*.7;pos[i*3+2]=r*Math.cos(b);}
  pg.setAttribute('position',new T.BufferAttribute(pos,3));
  scene.add(new T.Points(pg,new T.PointsMaterial({size:.045,color:AC.clone().lerp(new T.Color('#ffffff'),.4),transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending})));
  const stars=scene.children[scene.children.length-1];
  let mx=0,my=0,px=0,py=0,run=true;
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;},{passive:true});
  addEventListener('resize',()=>{R.setSize(w(),h(),false);cam.aspect=w()/h();cam.updateProjectionMatrix();});
  // pause when off-screen
  new IntersectionObserver(es=>{run=es[0].isIntersecting;if(run)loop();}).observe(cv);
  const clock=new T.Clock();
  function loop(){if(!run)return;const t=clock.getElapsedTime();
    gem.rotation.y=t*.3;gem.rotation.x=Math.sin(t*.4)*.2;gem.position.y=Math.sin(t*.8)*.1;
    stars.rotation.y=t*.03;
    px+=(mx-px)*.05;py+=(my-py)*.05;cam.position.x=px*.6;cam.position.y=-py*.5;cam.lookAt(0,0,0);
    R.render(scene,cam);requestAnimationFrame(loop);}
  loop();
}
})();
