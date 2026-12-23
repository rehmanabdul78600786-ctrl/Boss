/* Studio: one renderer, one wall with a giant word, one glossy floor. Each page supplies its own scene. */
(()=>{
const T=window.THREE,G=window.gsap,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const X=window.STUDIO={still,scenes:{}};if(!T||!G)return;
T.ColorManagement.legacyMode=false;let R;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){return}
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.LinearToneMapping;R.toneMappingExposure=.8;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
X.ok=true;X.canvas=R.domElement;const lite=X.lite=matchMedia('(pointer:coarse)').matches||innerWidth<860||(navigator.deviceMemory||8)<4;const gl2=R.capabilities.isWebGL2;R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();X.lost=true});R.domElement.addEventListener('webglcontextrestored',()=>{X.lost=false;window.__page&&X.host&&X.mount(X.host,X.name)});
const C=c=>new T.Color(c),lin=c=>C(c);
/* ---------- helpers for models ---------- */
const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.35,envMapIntensity:1,...o});
const lac=(c,o)=>lite&&!(o&&o.iridescence)?new T.MeshStandardMaterial({color:c,roughness:.2,envMapIntensity:.95,...o}):new T.MeshPhysicalMaterial({color:c,roughness:.28,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.95,...o});
const chrome=(c='#ffffff',r=.08)=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:r,envMapIntensity:1.25});
const add=(p,g,m,x=0,y=0,z=0)=>{const k=new T.Mesh(g,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;p.add(k);return k};
/* one continuous surface across the rounded edge, weighted by face size so flat sides stay flat */
const smooth=g=>{const p=g.attributes.position,n=p.count,N=new Float32Array(n*3),m=new Map(),F=new Float32Array(n);const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),k=new Array(n);for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);b.cross(c);for(let j=i;j<i+3;j++){F[j]=b.length();N[j*3]=b.x;N[j*3+1]=b.y;N[j*3+2]=b.z;const q=k[j]=Math.round(p.getX(j)*2e3)+'_'+Math.round(p.getY(j)*2e3)+'_'+Math.round(p.getZ(j)*2e3);const l=m.get(q);l?l.push(j):m.set(q,[j])}}const o=new Float32Array(n*3);for(let i=0;i<n;i++){let x=0,y=0,z=0;for(const j of m.get(k[i])){const d=(N[i*3]*N[j*3]+N[i*3+1]*N[j*3+1]+N[i*3+2]*N[j*3+2])/(F[i]*F[j]||1);if(d>.45){x+=N[j*3];y+=N[j*3+1];z+=N[j*3+2]}}const l=Math.hypot(x,y,z)||1;o[i*3]=x/l;o[i*3+1]=y/l;o[i*3+2]=z/l}g.setAttribute('normal',new T.BufferAttribute(o,3));return g};
const RB=(w,h,d,r=.1,b)=>{b=b??Math.min(r*.45,d*.32);const x=w/2-b,y=h/2-b;r=Math.max(.001,Math.min(r,x*.999,y*.999));const P=[],n=7;[[x-r,-y+r,-.5],[x-r,y-r,0],[-x+r,y-r,.5],[-x+r,-y+r,1]].forEach(([a,c,q])=>{for(let i=0;i<=n;i++){const t=(q+.5*i/n)*Math.PI;P.push(new T.Vector2(a+Math.cos(t)*r,c+Math.sin(t)*r))}});const s=new T.Shape(P.filter((p,i)=>p.distanceTo(P[(i+1)%P.length])>1e-4));const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:8});g.translate(0,0,-(d-2*b)/2);return smooth(g)};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.draw=g=>{if(g)f=g;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,w,h);f(x,w,h);t.needsUpdate=true;return t};all.push(t);return t.draw()};
let all=[];
const screenM=t=>new T.MeshBasicMaterial({map:t,toneMapped:false});
/* giant letters from outlines */
const len=(s,k='w')=>[...s].reduce((a,c)=>a+(c===' '?500:(GLYPHS[k][c]||[600])[0]),0);
const glyph=(x,s,X0,Y,size,al='left',k='w',max)=>{let q=size/1350;const L=len(s,k);if(max&&L*q>max)q=max/L;let px=al==='center'?X0-L*q/2:al==='right'?X0-L*q:X0;for(const c of s){const g=GLYPHS[k][c];if(g){x.save();x.translate(px,Y);x.scale(q,-q);x.fill(new Path2D(g[1]));x.restore()}px+=(c===' '?500:(g||[600])[0])*q}return L*q};
const f=(x,s,w=600)=>x.font=`${w} ${s}px Onest,"Helvetica Neue",Arial,sans-serif`;
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const wrap=(x,t,a,b,w,lh)=>{for(const p of t.split('\n')){let l='';for(const k of p.split(' ')){const n=l?l+' '+k:k;if(x.measureText(n).width>w&&l){x.fillText(l,a,b);b+=lh;l=k}else l=n}x.fillText(l,a,b);b+=lh}return b};
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
Object.assign(X,{T,G,C,mat,lac,chrome,add,RB,tex,screenM,glyph,f,rr,wrap,rnd,len});

/* ---------- studio ---------- */
let env;{const e=new T.Scene();e.background=C('#0c0c0e');const p=(x,y,z,w,h,i,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:C(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,1,0);e.add(m)};
 p(0,11,2,14,8,5);p(-11,4,5,3,11,7);p(11,5,3,2,12,8);p(-5,3,11,1.2,9,4);p(7,2,10,4,4,1.6);p(0,5,-11,18,3,2.2);p(0,-8,0,30,30,.18);const g=new T.PMREMGenerator(R);env=g.fromScene(e,.02).texture;g.dispose()}
const FOV=30;let WALL=-5.2;
let S,root,cam,wall,floor,key,fill,U,FU,rt,W=1,H=1,tall=false,host=null,cur=null,cu={},raf=0,last=0,t0=0;
const ptr={x:0,y:0,tx:0,ty:0,down:false};X.ptr=ptr;
const wordTex=(s,ink)=>{const w=tall?900:2048,k=tall?'t':'w',h=Math.round(w*(cu.wh/cu.ww)),t=tex(w,h,(x)=>{x.fillStyle='#fff';glyph(x,s,w/2,h*.985,h*.97,'center',k,w*.985)});t.encoding=T.LinearEncoding;return t};
const wallMat=()=>new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
fragmentShader:`varying vec3 p;uniform vec3 a,b,ia,ib,hot,gl,dc,cl,pc;uniform float ga,st;uniform sampler2D wa,wb;uniform float m,t,rib;uniform vec4 box;
float w(sampler2D s,vec2 u){return (u.x<0.||u.x>1.||u.y<0.||u.y>1.)?0.:texture2D(s,u).a;}
void main(){vec2 u=(p.xy-box.xy)/box.zw;float n=fract(sin(floor(p.x*2.6)*12.98)*437.5),k=smoothstep(n*.55,n*.55+.45,m);float y=(1.-k)*0.+k;
vec2 ua=u+vec2(0.,k*1.25*step(.001,m)),ub=u-vec2(0.,(1.-k)*1.25);
vec3 c=mix(a,b,k),i=mix(ia,ib,k);float sq=fract((p.x+p.y*.42)*.115+.18);vec3 sc=sq<.26?pc:sq<.5?vec3(.9):sq<.76?pc*.3:vec3(.012);float sk=smoothstep(0.,1.,st*1.6-abs(p.x)*.05);c=mix(c,sc,sk);float g=max(w(wa,ua)*step(k,.999),w(wb,ub)*step(.001,k));
float d=length((p.xy-hot.xy)*vec2(.8,1.));float l=.86+.5*exp(-d*d*.028*hot.z);l*=1.-.10*rib*smoothstep(.4,.5,abs(fract(p.x*1.15)-.5));l*=mix(.55,1.,smoothstep(-.2,2.4,p.y));
float fa=exp(-d*d*.075)*ga;vec3 bg=mix(c*l,gl,fa*(1.-sk));float dd=length(p.xy-dc.xy),on=step(.02,dc.z),di=smoothstep(dc.z+.03,dc.z-.03,dd)*on;bg+=gl*exp(-max(dd-dc.z,0.)*1.05)*.42*on*(1.-di);bg=mix(bg,gl*(1.12+.25*smoothstep(-dc.z,dc.z,p.y-dc.y))+vec3(.05),di);vec2 cd=p.xy-cl.xy;bg+=(gl*.3+vec3(.035))*exp(-dot(cd,cd)*.16)*cl.z;float dk=step(dot(c,vec3(1.)),1.);vec3 wd=mix(bg*.86,bg*1.7+.03,dk);gl_FragColor=vec4(mix(bg,mix(i*(.6+.4*l),wd,min(1.,fa*2.2+.25)),g),1.);
#include <encodings_fragment>
}`});
const floorMat=()=>new T.ShaderMaterial({uniforms:FU,vertexShader:'varying vec3 p;varying vec4 c;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;c=projectionMatrix*viewMatrix*q;gl_Position=c;}',
fragmentShader:`varying vec3 p;varying vec4 c;uniform sampler2D r;uniform vec2 px;uniform vec3 a,b,sh,gl;uniform float m,gloss,lift,ga,oz;

void main(){vec2 u=c.xy/c.w*.5+.5;float s=1.6+clamp(-p.z+oz+7.,0.,14.)*.3;vec3 k=vec3(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-1;j<=1;j++){float g=exp(-float(i*i)*.22-float(j*j)*.35);k+=min(texture2D(r,u+vec2(float(j)*1.3,float(i)*1.7)*px*s,2.2).rgb,vec3(1.6))*g;w+=g;}k/=w;
vec3 f=mix(a,b,m)*lift+gl*ga*.05*exp(-p.x*p.x*.03);float e=smoothstep(9.,-5.,p.z-oz);float q=length((p.xz-sh.xy)*vec2(1.,1.35));f*=1.-.55*exp(-q*q*.55*sh.z);
gl_FragColor=vec4(mix(f,k,gloss*(.26+.34*e)),1.);
#include <encodings_fragment>
}`});
const tone=(a,b)=>{const h=s=>[1,3,5].map(i=>parseInt((s.length===4?'#'+[...s.slice(1)].map(c=>c+c).join(''):s).slice(i,i+2),16)),x=h(a),y=h(b),k=b==='#101014'?.13:.2;return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const GL={SITES:'#1557ff',SEARCH:'#ff5a1f','BOSS MD':'#0c9f5c',JAWAB:'#ffb020',SHOP:'#e81e3c',REELS:'#5b3df5',OUTREACH:'#ff5a1f','329':'#0c9f5c',MINI:'#e81e3c',WORK:'#0d9a9a',START:'#1557ff',HELLO:'#9db8ff',REPLY:'#ffb020',LOCAL:'#ff9d1e',BOTS:'#0c9f5c',DUKAAN:'#ff9d1e',SALAM:'#9db8ff',EIGHT:'#c9d6ff',READY:'#ffc9bd',ABOUT:'#4e9a52',PRICE:'#c2247a','':'#1238b8'},gt=new T.Color();
const cfg=n=>typeof n==='function'?n():n;
X.word=(s,col,ink,inst,glow,full)=>{ /* change wall: word, colour, ink */
 if(!cur)return;const A={s,col,ink:ink||'#fff',glow,full};if(cur.wall&&cur.wall.s===s&&cur.wall.col===col&&cur.wall.ink===A.ink&&cur.wall.glow===glow)return;const first=!cur.wall;cur.wall=A;gt.set(glow||GL[s]||col);const lt=A.ink==='#101014',ga=lt?.42:s===''?.5:full?.8:.46,dr=full||lt||s===''||s==='WORK'?0:tall?1.95:2.6;if(first||inst||still)U.dc.value.z=dr;else G.to(U.dc.value,{z:dr,duration:.9,ease:'power3.inOut',overwrite:true});FU.lift.value=lt?.86:.8;FU.gl.value=U.gl.value;if(first||inst||still){U.gl.value.copy(gt);U.ga.value=FU.ga.value=ga}else{G.to(U.gl.value,{r:gt.r,g:gt.g,b:gt.b,duration:.85,ease:'power2.inOut',overwrite:true});G.to([U.ga,FU.ga],{value:ga,duration:.85,ease:'power2.inOut',overwrite:true})}dispatchEvent(new CustomEvent('wall',{detail:A.ink==='#101014'?'#101014':'#fff'}));const t=(cur.tx[s]=cur.tx[s]||wordTex(s));
 host?.closest('.hero')?.style.setProperty('--c',col);document.documentElement.style.setProperty('--pc',col);
 if(first||inst||still){U.wa.value=U.wb.value=t;U.a.value.set(col);U.b.value.set(col);U.ia.value.set(tone(col,A.ink));U.ib.value.set(tone(col,A.ink));U.m.value=0;FU.a.value.set(col);FU.b.value.set(col);FU.m.value=0}
 else{if(cur.tw&&cur.tw.isActive()){cur.tw.progress(1)}U.wa.value=U.wb.value;U.a.value.copy(U.b.value);U.ia.value.copy(U.ib.value);U.wb.value=t;U.b.value.set(col);U.ib.value.set(tone(col,A.ink));U.m.value=0;FU.a.value.copy(FU.b.value);FU.b.value.set(col);
  cur.tw=G.to(U.m,{value:1,duration:.85,ease:'power2.inOut',onUpdate(){FU.m.value=U.m.value}})}
 fill.color.set(glow||GL[s]||col).lerp(C('#fff'),.72)};
const size=q0=>{if(!host)return;W=host.clientWidth||1;H=host.clientHeight||1;tall=W/H<.95;X.tall=tall;X.short=tall&&H/W<1.98;R.setPixelRatio(Math.min(devicePixelRatio||1,(lite?1.5:1.75))*qs);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
 const q=Math.tan(FOV*Math.PI/360),D=X.D=tall?Math.max(14,2.35/(q*W/H)):Math.max(12.4,8.2/(2*q*W/H));const vw=2*q*(D-WALL)*W/H,vh=2*q*(D-WALL);
 cu.ww=vw*(tall?.92:.9);cu.wh=tall?Math.min(cu.ww*.78,vh*.25):Math.min(cu.ww*.3,vh*.35);const y0=tall?1.75+vh*.262-cu.wh:Math.max(1.1,1.75+vh*.33-cu.wh);cu.y0=y0;
 U.box.value.set(-cu.ww/2,y0,cu.ww,cu.wh);X.ox=tall?0:Math.min(vw*.115,2.05);U.hot.value.set(X.ox*1.25,2.7,1);U.dc.value.x=X.ox*1.4;U.dc.value.y=tall?2.85:2.6;X.vw=vw;X.vh=vh;FU.px.value.set(1/(W*.5),1/(H*.5));rt?.dispose();rt=new T.WebGLRenderTarget(Math.max(2,W*.5|0),Math.max(2,H*.5|0),{type:gl2?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:gl2,minFilter:gl2?T.LinearMipmapLinearFilter:T.LinearFilter});FU.r.value=rt.texture;
 if(cur){cur.view.oy=tall?.14:.05;if(q0!==1)cur.tx={};const w=cur.wall;cur.wall=null;if(w)X.word(w.s,w.col,w.ink,1,w.glow,w.full);cur.o.size?.(X)}};
let qs=1,slow=0,seen=0;const pace=dt=>{ /* drop resolution on a phone that cannot keep up */ if(++seen<40||window.__hold)return;slow+=((dt>.03?1:0)-slow)*.03;if(slow>.6&&qs>.55){qs=Math.max(.55,qs-.15);slow=0;seen=0;if(qs<.8&&key.castShadow){key.castShadow=false}size(1)}};
const render=()=>{if(X.lost)return; /* mirrored pass for the floor, then the real one */
 floor.visible=false;root.scale.y=-1;const tm=R.toneMapping;R.shadowMap.autoUpdate=false;wall.scale.y=1;R.setRenderTarget(rt);R.render(S,cam);R.setRenderTarget(null);root.scale.y=1;floor.visible=true;R.shadowMap.autoUpdate=true;R.render(S,cam)};
X.frame=(t,dt)=>{if(!cur)return;const h=host.closest('.hero'),r=h.getBoundingClientRect(),range=Math.max(1,r.height-H);const pr=Math.max(0,Math.min(1,-r.top/range));cur.p+=(pr-cur.p)*(still?1:1-Math.exp(-dt*9));cur.raw=pr;
 ptr.x+=(ptr.tx-ptr.x)*Math.min(1,dt*6);ptr.y+=(ptr.ty-ptr.y)*Math.min(1,dt*6);
 const v=cur.view,sw=still?0:1;U.t.value=t;U.cl.value.x=ptr.x*X.vw*.5;U.cl.value.y=1.75-ptr.y*X.vh*.5;
 cur.o.update?.(t,cur.p,dt,X);
 const z=v.z??X.D;cam.position.set(v.x+ptr.x*.5*sw,Math.max(.4,v.y-ptr.y*.25*sw),z);cam.lookAt(v.lx,v.ly,v.lz);cam.setViewOffset(W,H,(v.ox||0)*W,(v.oy||0)*H,W,H);
 if(cur.o.tag&&cur.tagEl){const q=cur.o.tag(tv).project(cam);cur.tagEl.style.setProperty('--x',((q.x*.5+.5)*W).toFixed(1)+'px');cur.tagEl.style.setProperty('--y',Math.max(tall?cur.tagEl.offsetHeight+66:cur.tagEl.offsetHeight*.6+74,(.5-q.y*.5)*H).toFixed(1)+'px')}if(cur.callEl&&cur.o.calls)calls();render()};const tv=new T.Vector3();
/* labels tied to parts of an object by a thin line */
const calls=()=>{const el=cur.callEl,a=cur.o.callA();el.style.opacity=a;if(a<.01)return;const ls=el.querySelectorAll('span'),ps=el.querySelectorAll('path');const c=cur.o.calls(-1,tv).project(cam),cx=(c.x*.5+.5)*W;ls.forEach((l,i)=>{const q=cur.o.calls(i,tv).project(cam),x=(q.x*.5+.5)*W,y=(.5-q.y*.5)*H,s=i%2?1:-1,ex=tall?(s>0?W-12-l.offsetWidth:12):cx+s*Math.min(W*.19,W-cx-l.offsetWidth-24)-(s<0?l.offsetWidth:0),ey=y-l.offsetHeight/2+(tall&&i===3?58:0);l.style.transform=`translate(${ex.toFixed(1)}px,${ey.toFixed(1)}px)`;const lx=s>0?ex-6:ex+l.offsetWidth+6;ps[i].setAttribute('d',`M${x.toFixed(1)} ${y.toFixed(1)}L${(tall&&i===3?ex+l.offsetWidth/2:lx).toFixed(1)} ${(tall&&i===3?ey-3:y).toFixed(1)}`)})};
const loop=n=>{raf=requestAnimationFrame(loop);if(window.__hold)return;const t=n/1000,rd=t-last||.016,dt=Math.min(.05,Math.max(0,rd));last=t;if(cur&&cur.vis&&!document.hidden&&!document.getElementById('menu')?.open){pace(rd>.4?0:rd);X.frame(t,dt)}};
const io=new IntersectionObserver(e=>{if(cur)cur.vis=e[e.length-1].isIntersecting}),ro=new ResizeObserver(()=>{if(!host)return;if(host.clientWidth===W&&Math.abs(host.clientHeight-H)<2)return;size()});
const dispose=o=>o.traverse(k=>{k.geometry?.dispose();(Array.isArray(k.material)?k.material:[k.material]).forEach(m=>m?.dispose?.())});
X.unmount=()=>{if(!cur)return;cur.off.forEach(f=>f());cur.tw?.kill();io.disconnect();ro.disconnect();dispose(S);all.forEach(t=>t.dispose());all=[];cur=null;R.domElement.remove();host=null};
X.mount=(el,name)=>{X.unmount();const def=X.scenes[name];if(!def)return;host=el;el.append(R.domElement);WALL=def.wall||-5.2;
 S=new T.Scene();S.environment=env;root=new T.Group();S.add(root);cam=new T.PerspectiveCamera(FOV,1,.1,160);
 U={a:{value:C('#111')},b:{value:C('#111')},ia:{value:C('#fff')},ib:{value:C('#fff')},wa:{value:null},wb:{value:null},m:{value:0},t:{value:0},rib:{value:.35},gl:{value:C('#111')},ga:{value:.8},hot:{value:new T.Vector3(2,2.4,1)},pc:{value:C('#1557ff')},st:{value:0},dc:{value:new T.Vector3(0,2.6,0)},cl:{value:new T.Vector3(0,2,still?0:1)},box:{value:new T.Vector4(0,0,1,1)}};
 FU={r:{value:null},px:{value:new T.Vector2()},a:{value:C('#111')},b:{value:C('#111')},m:{value:0},gl:{value:C('#111')},ga:{value:.8},oz:{value:0},gloss:{value:1},lift:{value:.8},sh:{value:new T.Vector3(0,0,1)}};
 wall=new T.Mesh(new T.PlaneGeometry(140,60),wallMat());wall.position.set(0,30,WALL);root.add(wall);
 floor=new T.Mesh(new T.PlaneGeometry(120,(def.deep||24)-WALL),floorMat());floor.rotation.x=-Math.PI/2;floor.position.set(0,0,WALL+((def.deep||24)-WALL)/2);S.add(floor);
 key=new T.SpotLight('#fff',1.5,60,.6,.7,0);key.position.set(-7,12,9);key.castShadow=true;key.shadow.mapSize.set(lite?512:1024,lite?512:1024);key.shadow.bias=-.0005;key.shadow.normalBias=.03;fill=new T.HemisphereLight('#fff','#222',.55);S.add(key,key.target,fill);
 cur={off:[],tx:{},p:0,vis:true,view:{x:0,y:2.3,lx:0,ly:1.75,lz:0,ox:0,oy:0}};X.view=cur.view;X.name=name;cur.tagEl=el.closest('.pin').querySelector('.bub');cur.callEl=el.closest('.pin').querySelector('.calls');{const h=el.closest('.hero'),r=h.getBoundingClientRect();cur.p=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-innerHeight)))}X.root=root;X.scene=S;X.cam=cam;X.key=key;X.floor=floor;X.R=R;X.gl2=gl2;X.U=U;X.FU=FU;X.host=host;X.fill=fill;X.wall=wall;
 cur.o={};size();cur.o=def(X)||{};size();
 const on=(t,e,f,o)=>{t.addEventListener(e,f,o);cur.off.push(()=>t.removeEventListener(e,f,o))};X.on=on;
 const mv=e=>{const b=host.getBoundingClientRect();ptr.tx=Math.max(-1,Math.min(1,(e.clientX-b.left)/W*2-1));ptr.ty=Math.max(-1,Math.min(1,(e.clientY-b.top)/H*2-1))};if(!still)on(window,'pointermove',mv,{passive:true});
 /* drag and tap on the stage area */
 const zone=el.closest('.pin');let d=null;on(zone,'pointerdown',e=>{if(e.target.closest('a,button,input,select,textarea,label,.ui'))return;d={x:e.clientX,y:e.clientY,m:0,t:performance.now()};mv(e);cur.o.down?.(ray(e))});
 on(window,'pointermove',e=>{if(!d)return;const dx=e.clientX-d.x;d.m+=Math.abs(dx)+Math.abs(e.clientY-d.y);d.x=e.clientX;d.y=e.clientY;cur.o.drag?.(dx/W,e)});
 on(window,'pointerup',e=>{if(!d)return;const tap=d.m<9;d=null;cur.o.up?.();if(tap)cur.o.tap?.(ray(e))});on(window,'pointercancel',()=>{d=null;cur?.o.up?.()});
 io.observe(host);ro.observe(host);if(!raf){last=performance.now()/1000;raf=requestAnimationFrame(loop)}
 if(!still)cur.o.enter?.();X.cur=cur;return cur.o};
const rc=new T.Raycaster();const ray=e=>{const b=host.getBoundingClientRect();rc.setFromCamera({x:(e.clientX-b.left)/W*2-1,y:1-(e.clientY-b.top)/H*2},cam);return rc};
X.ray=ray;
/* solid letters from the same outlines as the wall words */
X.letter=(ch,h=1,d=.4)=>{const src=GLYPHS.w[ch][1],q=h/1350,cs=[];let s=null,x=0,y=0;src.replace(/([MLHVQCZ])([^MLHVQCZ]*)/g,(m,c,r)=>{const n=(r.match(/-?[\d.]+/g)||[]).map(v=>v*q);if(c==='M'||c==='L'){for(let i=0;i<n.length;i+=2){if(c==='M'&&!i){s=new T.Path();cs.push(s);s.moveTo(n[0],n[1])}else s.lineTo(n[i],n[i+1]);x=n[i];y=n[i+1]}}else if(c==='H')s.lineTo(x=n[0],y);else if(c==='V')s.lineTo(x,y=n[0]);else if(c==='Q')for(let i=0;i<n.length;i+=4){s.quadraticCurveTo(n[i],n[i+1],x=n[i+2],y=n[i+3])}else if(c==='C')for(let i=0;i<n.length;i+=6){s.bezierCurveTo(n[i],n[i+1],n[i+2],n[i+3],x=n[i+4],y=n[i+5])}});const P=cs.map(c=>{const p=c.getPoints(10).filter((v,i,a)=>!i||v.distanceTo(a[i-1])>1e-4);if(p[0].distanceTo(p[p.length-1])<1e-4)p.pop();return{p,a:T.ShapeUtils.area(p)}}),big=P.reduce((a,b)=>Math.abs(a.a)>Math.abs(b.a)?a:b),sg=Math.sign(big.a),sh=P.filter(o=>Math.sign(o.a)===sg).map(o=>new T.Shape(o.p));P.filter(o=>Math.sign(o.a)!==sg).forEach(o=>sh[0].holes.push(new T.Path(o.p)));const b=h*.018,g=new T.ExtrudeGeometry(sh,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:8});g.computeBoundingBox();const B=g.boundingBox;g.translate(-(B.min.x+B.max.x)/2,-B.min.y,-(d-2*b)/2);g.userData={w:B.max.x-B.min.x,h:B.max.y-B.min.y,d};return g};
X.act=(n,...a)=>cur?.o[n]?.(...a);
X.redraw=()=>{all.forEach(t=>t.draw&&t.draw())};
X.hit=(r,g)=>{const h=r.intersectObject(g,true)[0];return h||null};
})();
