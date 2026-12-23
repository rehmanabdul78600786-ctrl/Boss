/* Live people: a skinned character with idle, talk, wave and point clips, blinking, eye contact and lip movement. */
(()=>{const X=window.STUDIO;if(!X||!X.ok)return;const {T,G}=X;const src=(document.currentScript||{}).src||'',base=src.replace(/actor\.js.*$/,'');
const wait={},cache={};
const load=id=>wait[id]=wait[id]||new Promise((ok,no)=>{if(window.ACTORS&&ACTORS[id])return ok(ACTORS[id]);const s=document.createElement('script');s.src=base+id+'.js';s.onload=()=>ok(ACTORS[id]);s.onerror=()=>{wait[id]=null;no()};document.head.append(s)});
const parse=id=>{if(cache[id])return cache[id];const D=ACTORS[id];D.dye=id==='lady'||id==='guest';const b=atob(D.bin),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const get=(k,C)=>new C(u.buffer,D[k][0],D[k][1]);
 const p=get('pos',Int16Array),pos=new Float32Array(p.length);for(let i=0;i<p.length;i++)pos[i]=p[i]/10000;const mv=get('mv',Uint16Array),mo=get('mo',Int16Array),mor=D.mn.map((_,m)=>{const a=new Float32Array(p.length);for(let i=0;i<mv.length;i++)for(let c=0;c<3;c++)a[mv[i]*3+c]=mo[(m*mv.length+i)*3+c]/100000;return a});
 const clips={};for(const k in D.clips)clips[k]={n:D.clips[k],q:get('q_'+k,Int16Array),r:get('r_'+k,Int16Array)};
 return cache[id]={D,pos,nor:get('nor',Int8Array),uv:get('uv',Uint16Array),si:get('si',Uint8Array),sw:get('sw',Uint8Array),idx:get('idx',Uint16Array),mor,clips}};
const FPS=15,qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion(),qd=new T.Quaternion(),eu=new T.Euler();
X.actor=(id,done)=>{const g=new T.Group(),A={g,ready:false,look:{x:0,y:0},talking:0},tok=X.scene;A.dye={value:new T.Color('#23262e')};A.wear=c=>{const a=A.dye.value.clone(),b=new T.Color(c),q={v:0};if(X.still){A.dye.value.copy(b);return}G.to(q,{v:1,duration:.7,ease:'power2.inOut',onUpdate(){A.dye.value.copy(a).lerp(b,q.v)}})};
 let bones,C,mesh,cur='idle',t=0,prev=null,pt=0,bl=1,once=false,next=2,M,hy=0,hp=0,say=null,rate=1;
 const build=()=>{C=parse(id);const D=C.D,ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(C.pos,3));ge.setAttribute('normal',new T.BufferAttribute(C.nor,3,true));ge.setAttribute('uv',new T.BufferAttribute(C.uv,2,true));ge.setAttribute('skinIndex',new T.BufferAttribute(C.si,4));ge.setAttribute('skinWeight',new T.BufferAttribute(C.sw,4,true));ge.setIndex(new T.BufferAttribute(C.idx,1));ge.morphTargetsRelative=true;ge.morphAttributes.position=C.mor.map(a=>new T.BufferAttribute(a,3));
  let s=0;D.tri.forEach((n,i)=>{if(n)ge.addGroup(s,n,i);s+=n});
  const tx=k=>{const im=new Image(),x=new T.Texture(im);x.encoding=T.sRGBEncoding;x.anisotropy=8;im.onload=()=>{x.needsUpdate=true};im.src=D.tex[k];return x};
  const ms=[X.dye&&D.dye?X.dye(new T.MeshStandardMaterial({map:tx('body'),roughness:.82,envMapIntensity:.75}),A.dye):new T.MeshStandardMaterial({map:tx('body'),roughness:.82,envMapIntensity:.75}),new T.MeshStandardMaterial({map:tx('head'),roughness:.56,envMapIntensity:.7})];if(D.tri[2])ms.push(new T.MeshStandardMaterial({map:tx('opacity'),roughness:.7,envMapIntensity:.6,alphaTest:.32,side:2}));
  bones=D.par.map((p,i)=>{const b=new T.Bone();b.position.fromArray(D.off[i]);b.name=D.names[i];return b});D.par.forEach((p,i)=>p>=0&&bones[p].add(bones[i]));
  mesh=new T.SkinnedMesh(ge,ms);mesh.add(bones[0]);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;g.add(mesh);M=mesh.morphTargetInfluences;A.mesh=mesh;A.B=Object.fromEntries(bones.map(b=>[b.name,b]));A.ready=true;pose(0);done&&done(A)};
 const smp=(k,tm,i,o)=>{const c=C.clips[k],f=((tm*FPS)%(c.n-1)+(c.n-1))%(c.n-1),a=Math.floor(f),n=C.D.par.length,j=(a*n+i)*4,l=j+n*4;o.set(c.q[j],c.q[j+1],c.q[j+2],c.q[j+3]);qd.set(c.q[l],c.q[l+1],c.q[l+2],c.q[l+3]);return o.normalize().slerp(qd.normalize(),f-a)};
 const root=(k,tm)=>{const c=C.clips[k],f=((tm*FPS)%(c.n-1)+(c.n-1))%(c.n-1),a=Math.floor(f),w=f-a;return[0,1,2].map(x=>(c.r[a*3+x]*(1-w)+c.r[a*3+3+x]*w)/10000)};
 const len=k=>(C.clips[k].n-1)/FPS;
 A.play=(k,o={})=>{if(!A.ready||!C.clips[k]||(k===cur&&!o.force))return;prev=cur;pt=t;cur=k;t=0;bl=0;once=!!o.once;rate=o.rate||1};
 A.len=k=>A.ready?len(k):0;A.walkSpeed=()=>C?C.D.wspd:1.4;
 const pose=dt=>{bl=Math.min(1,bl+dt/.45);const w=bl*bl*(3-2*bl),e=bl<1&&prev;bones.forEach((b,i)=>{smp(cur,t,i,qa);if(e){smp(prev,pt,i,qb);qa.copy(qc.copy(qb).slerp(qa,w))}b.quaternion.copy(qa)});let r=root(cur,t);if(e){const p=root(prev,pt);r=r.map((v,i)=>p[i]*(1-w)+v*w)}bones[0].position.set(r[0],r[1],r[2]);
  const nk=A.B.Neck,hd=A.B.Head;hy+=(A.look.x*.62-hy)*Math.min(1,dt*5);hp+=(A.look.y*.24-hp)*Math.min(1,dt*5);nk.quaternion.multiply(qa.setFromEuler(eu.set(hp*.4,hy*.4,0)));hd.quaternion.multiply(qa.setFromEuler(eu.set(hp*.6,hy*.6,0)));
  for(const n of['LEye','REye'])if(A.B[n])A.B[n].quaternion.setFromEuler(eu.set(A.look.y*.12,A.look.x*.1,0))};
 const VI={a:0,o:1,u:1,w:1,e:2,i:2,y:2,m:3,b:3,p:3,f:7,v:7};
 A.say=(s,sec)=>{const n=s.length;say={s:s.toLowerCase(),t:0,d:sec||Math.max(1.2,n*.058)};A.play(A.nextTalk||'talk');A.nextTalk=null;return say.d};A.hush=()=>{if(say)say.t=say.d};A.hold=()=>{if(say)say.d=1e9};
 let bt=1.5,br=0;
 A.tick=(tm,dt)=>{if(!A.ready)return;if(X.still)dt=0;t+=dt*rate;if(once&&t>len(cur)-.45){const k=say?'talk':'idle';once=false;prev=cur;pt=t;cur=k;t=0;bl=0;rate=1}
  if(!once&&cur!=='walk'&&t>len(cur)-.45){prev=cur;pt=t;t=0;bl=0}
  pt+=bl<1?dt:0;pose(dt||.001);
  bt-=dt;if(bt<0){bt=2.2+Math.random()*3;br=1}br=Math.max(0,br-dt*7);const T8=[0,0,0,0,0,0,0,0];
  if(say){say.t+=dt;const i=Math.floor(say.t/.075),c=say.s[i%say.s.length],v=VI[c];if(v!==undefined)T8[v]=v===3?.9:.62+.25*Math.sin(i*1.7);if(say.t>=say.d){say=null;if(cur==='talk'||cur==='show')A.play('idle');A.onQuiet&&A.onQuiet()}}
  T8[4]=Math.sin(Math.min(1,br)*Math.PI);T8[5]=say?.2:.42;T8[6]=say?.25+.25*Math.sin(tm*2.3):.06;
  for(let i=0;i<8;i++)M[i]+=(T8[i]-M[i])*Math.min(1,dt*(i===4?40:i<4||i===7?17:4));A.talking=say?1:0};
 load(id).then(()=>{if(X.scene===tok)build()}).catch(()=>{});return A};
X.preload=load;
})();
