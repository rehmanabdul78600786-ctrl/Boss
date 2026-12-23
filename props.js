/* Real products: scanned or hand-built models, loaded only on the page that shows them. */
(()=>{const X=window.STUDIO;if(!X||!X.ok)return;const {T}=X,src=(document.currentScript||{}).src||'',base=src.replace(/props\.js.*$/,''),wait={},bins={};
const load=id=>wait[id]=wait[id]||new Promise((ok,no)=>{if(window.PROPS&&PROPS[id])return ok();const s=document.createElement('script');s.src=base+'p_'+id+'.js';s.onload=ok;s.onerror=()=>{wait[id]=null;no()};document.head.append(s)});
/* paint only the marked part of a photo texture: the mask lives in its alpha channel */
X.dye=(m,u)=>{m.onBeforeCompile=s=>{s.uniforms.dye=u;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 dye;').replace('#include <map_fragment>',`#ifdef USE_MAP
vec4 tx=texture2D(map,vUv);float dm=clamp((1.-tx.a)*1.275,0.,1.);diffuseColor.rgb*=mix(tx.rgb,tx.rgb*dye*1.25,dm);
#endif`)};m.customProgramCacheKey=()=>'dye';return m};
X.prop=(id,o={},done)=>{const g=new T.Group(),A={g,ready:false,size:[1,1,1],lights:[]},tok=X.scene,dye={value:new T.Color(o.paint||'#1557ff')};
 A.paint=c=>{const a=dye.value.clone(),b=new T.Color(c);A.goal=c;if(X.still||!A.ready){dye.value.copy(b);A.pm?.forEach(m=>m.color.copy(b));return}const q={v:0};X.G.to(q,{v:1,duration:.7,ease:'power2.inOut',onUpdate(){dye.value.copy(a).lerp(b,q.v);A.pm?.forEach(m=>m.color.copy(dye.value))}})};
 A.lamp=v=>{A.on=v;A.lights.forEach(m=>m.emissiveIntensity=v?m.userData.k:.05)};
 load(id).then(()=>{if(X.scene!==tok)return;const D=PROPS[id];const u=bins[id]=bins[id]||(()=>{const b=atob(D.bin),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer})();const tc={};
  const tx=(k,srgb,rep)=>{if(!k)return null;const q=k+srgb+(rep||'');if(tc[q])return tc[q];const im=new Image(),t=new T.Texture(im);t.flipY=false;if(srgb)t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(...rep);t.anisotropy=X.lite?4:8;im.onload=()=>{t.needsUpdate=true};im.src=D.tex[k];return tc[q]=t};
  A.pm=[];const S=o.fit||3;for(const p of D.parts){const e=p.mat,ge=new T.BufferGeometry(),P=new Int16Array(u,p.pos[0],p.pos[1]),f=new Float32Array(P.length);for(let i=0;i<P.length;i++)f[i]=P[i]/32000*S;ge.setAttribute('position',new T.BufferAttribute(f,3));ge.setAttribute('normal',new T.BufferAttribute(new Int8Array(u,p.nor[0],p.nor[1]),3,true));if(p.uv)ge.setAttribute('uv',new T.BufferAttribute(new Float32Array(u,p.uv[0],p.uv[1]),2));ge.setIndex(new T.BufferAttribute(new(p.w===4?Uint32Array:Uint16Array)(u,p.ix[0],p.ix[1]),1));
   const c=new T.Color().setRGB(e.c[0],e.c[1],e.c[2]),q={color:c,metalness:e.m,roughness:e.r,envMapIntensity:1.15,map:tx(e.map,true,e.rep),normalMap:tx(e.nm,false,e.rep)};if(e.mr){q.roughnessMap=q.metalnessMap=tx(e.mr,false,e.rep)}if(e.cut){q.alphaTest=.4;q.side=2}
   let m;if(e.gl){m=new T.MeshStandardMaterial({color:o.glass||'#0a0d12',roughness:.03,metalness:.1,transparent:true,opacity:o.glassA??.62,envMapIntensity:2,depthWrite:false});m.userData.gl=1}
   else if(e.paint===1&&id!=='sofa'){q.color=dye.value.clone();q.metalness=.55;q.roughness=.3;m=X.lite?new T.MeshStandardMaterial({...q,roughness:.2,metalness:.45,envMapIntensity:1.4}):new T.MeshPhysicalMaterial({...q,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.35});A.pm.push(m)}
   else if(e.paint===1){q.color=dye.value.clone();q.roughness=.82;q.normalScale=new T.Vector2(.8,.8);m=X.lite?new T.MeshStandardMaterial(q):new T.MeshPhysicalMaterial({...q,sheen:1,sheenRoughness:.35,sheenColor:new T.Color('#ffffff').multiplyScalar(.35)});A.pm.push(m)}
   else m=e.paint===2?X.dye(new T.MeshStandardMaterial(q),dye):new T.MeshStandardMaterial(q);
   if(/light/i.test(e.n)){m.emissive=new T.Color(/Head/.test(e.n)?'#ffffff':/Brake/.test(e.n)?'#ff1020':'#ff8a1f');m.userData.k=/Head/.test(e.n)?6:3;A.lights.push(m)}
   if(e.n==='License')m.map=X.tex(512,128,(x,w,h)=>{x.fillStyle='#f4f4f4';x.fillRect(0,0,w,h);x.save();x.translate(0,h);x.scale(1,-1);x.fillStyle='#101014';X.glyph(x,'BOSS',w/2,h*.8,84,'center');x.restore()});
   const k=new T.Mesh(ge,m);k.castShadow=!e.gl;k.receiveShadow=true;if(e.gl)k.renderOrder=2;g.add(k)}
  A.size=D.size.map(v=>v*S);A.ready=true;if(A.goal)A.paint(A.goal);A.lamp(A.on??false);done&&done(A)}).catch(e=>console.warn('prop',id,e&&e.message));return A};
X.preprop=load;
})();
