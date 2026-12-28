// Assemblage d'une voiture à partir des pièces de data/pieces.bin
import * as T from './three.js';
let IDX,BUF;const cache=new Map();
// versions allégées pour la course (outils/alleger.mjs) : une autre liste de triangles pour les mêmes sommets
let AL=null,ALB;export async function chargerAllege(url){const r=await fetch(url);if(!r.ok)throw Error('allege '+r.status);const s=atob((await r.json()).gz),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const b=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),h=new DataView(b).getUint32(0,true);ALB=b.slice(4+h);AL=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)))}
/** ne garde que les sommets utiles à la version allégée */
function alleger(G,name,e){const q=AL?.[name]?.[IDX[name].indexOf(e)];if(!q)return G;const D=new Int32Array(ALB,q[0],q[1]),I=new Uint32Array(q[1]*(e.s?2:1));for(let i=0,v=0;i<q[1];i++){v+=D[i];I[i]=v}if(e.s)for(let i=0;i<q[1];i+=3){I[q[1]+i]=I[i]+e.n;I[q[1]+i+1]=I[i+2]+e.n;I[q[1]+i+2]=I[i+1]+e.n}
  const N=G.attributes.position.count,m=new Int32Array(N).fill(-1);let n=0;for(let i=0;i<I.length;i++){const v=I[i];if(m[v]<0)m[v]=n++;I[i]=m[v]}const R=new T.BufferGeometry();for(const k of['position','normal','color']){const a=G.attributes[k],b=new a.array.constructor(n*3);for(let v=0;v<N;v++)if(m[v]>=0)for(let c=0;c<3;c++)b[m[v]*3+c]=a.array[v*3+c];R.setAttribute(k,new T.BufferAttribute(b,3,a.normalized))}R.setIndex(new T.BufferAttribute(I,1));return R}
export async function loadParts(url,onp){
  const r=await fetch(url);if(!r.ok)throw Error('pieces '+r.status);
  let b;if(r.body&&onp){const rd=r.body.getReader(),c=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);n+=value.length;onp(Math.min(1,n/9.07e6))}b=new Uint8Array(n);let o=0;for(const x of c){b.set(x,o);o+=x.length}b=b.buffer}else b=await r.arrayBuffer();
  // le fichier est du texte (base64) pour rester lisible par lien public
  {const s=atob(JSON.parse(new TextDecoder().decode(b)).gz),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);b=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
  const h=new DataView(b).getUint32(0,true);IDX=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));BUF=b.slice(4+h);
  // dimensions propres à chaque carrosserie, calculées avec les pièces
  for(const k in IDX._)Object.assign(BODIES[k],IDX._[k],{lift:IDX._[k].B-.13,s_:IDX._[k].s,s:BODIES[k].s});delete IDX._;
}
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const BODIES={
  supercar:{name:'Supercar',s:[92,78,80,25]},
  gt:{name:'Coupé GT',s:[88,82,74,32]},
  cabrio:{name:'Cabriolet',open:1,s:[82,82,76,32]},
  suv:{name:'SUV',s:[72,70,72,78]},
  buggy:{name:'Buggy',open:1,s:[62,80,76,98]},
  berline:{name:'Berline',s:[80,76,82,42]},
  limousine:{name:'Limousine',s:[74,66,78,40]}};
const FZ=1.4855,RZ=-1.314,AY=.384;
// le châssis d'origine s'allonge et se resserre pour chaque voiture
function deformer(b){const sf=(b.F-.24-b.f)/(2.39-FZ),sr=(-b.R-.24+b.r)/(1.89+RZ),kx=(b.W-.05)/1.09,k=(b.f-b.r)/(FZ-RZ);return([x,y,z])=>[x*kx,b.lift+y*Math.min(1,b.hood/.98),z>FZ?b.f+(z-FZ)*sf:z<RZ?b.r+(z-RZ)*sr:b.r+(z-RZ)*k]}
export const wheelPos=b=>({f:b.f,r:b.r,y:b.y,x:b.x,s:b.s_});
function raw(name,e){const k=name+e.m+(e.s||'');let g=cache.get(k);if(g)return g;
  const P=Int16Array.from(new Int16Array(BUF,e.p,e.n*3)),N=e.h?new Int16Array(BUF,e.r,e.n*3):new Int8Array(BUF,e.r,e.n*3),A=new Uint8Array(BUF,e.a,e.n),I=e.n>65535?new Uint32Array(BUF.slice(e.i,e.i+e.k*4)):new Uint16Array(BUF.slice(e.i,e.i+e.k*2));
  // positions et index sont enregistrés en différences successives
  for(let i=3;i<P.length;i++)P[i]+=P[i-3];for(let i=1;i<I.length;i++)I[i]+=I[i-1];
  g={p:Float32Array.from(P,v=>v/1e4),n:Float32Array.from(N,e.h?v=>v/4095:v=>v/127),a:A,i:I};
  if(e.s){// pièce symétrique : on ajoute l'autre côté
    const n=e.n,p=new Float32Array(n*6),q=new Float32Array(n*6),a=new Uint8Array(n*2),J=new Uint32Array(e.k*2);p.set(g.p);p.set(g.p,n*3);q.set(g.n);q.set(g.n,n*3);a.set(A);a.set(A,n);for(let i=n;i<2*n;i++){p[i*3]*=-1;q[i*3]*=-1}J.set(I);for(let i=0;i<e.k;i+=3){J[e.k+i]=I[i]+n;J[e.k+i+1]=I[i+2]+n;J[e.k+i+2]=I[i+1]+n}g={p,n:q,a,i:J}}
  cache.set(k,g);return g}
const WHEELY=/^(jante|pneu|frein|L_jante|L_pneu)/;
function geo(name,e,b,bk,leger){if(leger){const k='~'+name+'|'+e.m+(e.s||'')+'|'+IDX[name].indexOf(e)+'|'+bk;if(!cache.has(k))cache.set(k,alleger(geo(name,e,b,bk),name,e));return cache.get(k)}const w=WHEELY.test(name),k=name+'|'+e.m+(e.s||'')+'|'+(w?'':bk);let G=cache.get(k);if(G)return G;
  const r=raw(name,e),n=r.a.length;let p=r.p,nn=r.n;
  if(!w&&!name.includes('@')){const f=deformer(b),h=.004;p=new Float32Array(n*3);nn=new Float32Array(n*3);
    const rigid=name.startsWith('moteur'),o=f([0,.35,RZ]);
    for(let i=0;i<n;i++){const a=[r.p[i*3],r.p[i*3+1],r.p[i*3+2]];
      if(rigid){p[i*3]=a[0];p[i*3+1]=a[1]+o[1]-.35;p[i*3+2]=a[2]+o[2]-RZ;nn.set(r.n.subarray(i*3,i*3+3),i*3);continue}
      p.set(f(a),i*3);const z=a[2]>FZ||a[2]<RZ?1:1/((b.f-b.r)/(FZ-RZ)),x=r.n[i*3]*1.09/(b.W-.05),y=r.n[i*3+1],q=r.n[i*3+2]*z,l=Math.hypot(x,y,q)||1;nn[i*3]=x/l;nn[i*3+1]=y/l;nn[i*3+2]=q/l}}
  G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(nn,3));
  const c=new Uint8Array(n*3);for(let i=0;i<n;i++)c[i*3]=c[i*3+1]=c[i*3+2]=r.a[i];G.setAttribute('color',new T.BufferAttribute(c,3,true));G.setIndex(new T.BufferAttribute(r.i,1));cache.set(k,G);return G}
// ---------------------------------------------------------------- peinture
export const FINISH={brillant:{name:'Brillant',metalness:0,roughness:.38,clearcoat:1,fl:0},metal:{name:'Métallisé',metalness:.75,roughness:.3,clearcoat:1,fl:.16},nacre:{name:'Nacré',metalness:.45,roughness:.3,clearcoat:1,fl:.1,iri:1},satin:{name:'Satiné',metalness:.55,roughness:.42,clearcoat:.0,fl:0},mat:{name:'Mat',metalness:.05,roughness:.72,clearcoat:0,fl:0},chrome:{name:'Chromé',metalness:1,roughness:.07,clearcoat:0,fl:0}};
export const MOTIFS={uni:'Uni',bandes:'Deux bandes',bande:'Bande large',degrade:'Dégradé',biton:'Bicolore',course:'Bandes latérales',damier:'Damier'};
const MOT=Object.keys(MOTIFS);
export function paint(col,fin='brillant',col2,mot='uni',ht=1,pail=1){const f=FINISH[fin]||FINISH.brillant;
  const m=new T.MeshPhysicalMaterial({color:col,metalness:f.metalness,roughness:f.roughness,clearcoat:f.clearcoat,clearcoatRoughness:.03,side:T.DoubleSide,iridescence:f.iri?1:0,iridescenceIOR:1.6,iridescenceThicknessMinimum:180,iridescenceThicknessMaximum:420});
  const u={uC2:{value:new T.Color(col2||col)},uM:{value:MOT.indexOf(mot)},uF:{value:f.fl*pail},uH:{value:ht}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader='varying vec3 vCar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCar=position;');
    s.fragmentShader='varying vec3 vCar;uniform vec3 uC2;uniform float uF;uniform int uM;uniform float uH;\nfloat h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {float k=0.,cy=vCar.y/uH,aw=fwidth(vCar.x)+1e-4,ax=abs(vCar.x);
      if(uM==1)k=smoothstep(.07-aw,.07+aw,ax)*(1.-smoothstep(.24-aw,.24+aw,ax))*step(.58,cy);
      else if(uM==2){k=(1.-smoothstep(.3-aw,.3+aw,ax));k=max(k,smoothstep(.34-aw,.34+aw,ax)*(1.-smoothstep(.365-aw,.365+aw,ax)));k*=step(.58,cy);}
      else if(uM==3)k=smoothstep(-1.7,1.9,vCar.z+(.5-cy)*.7);
      else if(uM==4){float d=cy-(.66+.1*sin(vCar.z*1.1+.5)),w=fwidth(d);k=1.-smoothstep(-w,w,d);}
      else if(uM==5){float d=cy-vCar.z*.05,w=fwidth(d);k=(smoothstep(.56-w,.56+w,d)*(1.-smoothstep(.66-w,.66+w,d))+smoothstep(.69-w,.69+w,d)*(1.-smoothstep(.71-w,.71+w,d)))*step(.62,ax);}
      else if(uM==6){vec2 c=floor(vec2(vCar.x*7.+100.,vCar.z*7.));k=mod(c.x+c.y,2.)*smoothstep(-.5,-.9,vCar.z+.15*sin(c.x*4.));}
      diffuseColor.rgb=mix(diffuseColor.rgb,uC2,k);}`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      if(uF>0.){float dst=length(vViewPosition),fd=1.-smoothstep(2.5,7.,dst);float r=h31(floor(vCar*900.));diffuseColor.rgb*=1.+uF*fd*(r-.42)*1.1;roughnessFactor=mix(roughnessFactor,.12+r*.4,uF*fd*.7);}`)};
  m.customProgramCacheKey=()=>'paint';return m}
const std=o=>new T.MeshStandardMaterial(o),K={};
function shared(){if(K.black)return K;Object.assign(K,{
  black:std({color:0x0b0b0c,roughness:.62,vertexColors:true,side:T.DoubleSide}),mech:std({color:0x2b2c2e,roughness:.55,metalness:.6,vertexColors:true,side:T.DoubleSide}),
  int:std({color:0x18181a,roughness:.8,vertexColors:true,side:T.DoubleSide}),metal:std({color:0xb9bcc0,roughness:.3,metalness:1,vertexColors:true}),chrome:std({color:0xf2f3f5,roughness:.06,metalness:1}),
  tire:std({color:0x141415,roughness:.86}),disc:std({color:0xa9abad,roughness:.35,metalness:1,side:T.DoubleSide}),rimb:std({color:0x101012,roughness:.35,metalness:.4}),
  carbon:std({color:0x17181a,roughness:.32,metalness:.4}),red:std({color:0xb3121c,roughness:.35,metalness:.5}),orange:std({color:0xf07a12,roughness:.5}),copper:std({color:0xa8734a,roughness:.35,metalness:1}),mirror:std({color:0xdddddd,roughness:.02,metalness:1}),
  lens:new T.MeshPhysicalMaterial({color:0xffffff,roughness:.02,transparent:true,opacity:.16,clearcoat:1,clearcoatRoughness:.01,depthWrite:false,envMapIntensity:1.6}),
  bezel:std({color:0x4a4c54,roughness:.2,metalness:1,side:T.DoubleSide}),
  lamp:std({color:0xffffff,emissive:0xfff2d8,emissiveIntensity:1.6,roughness:.2}),head:std({color:0xffffff,emissive:0xe4efff,emissiveIntensity:3}),brk:std({color:0x7a0008,emissive:0xff1420,emissiveIntensity:1.2}),sig:std({color:0x7a3300,emissive:0xff7a10,emissiveIntensity:.6})});return K}
// pièces proposées pour chaque carrosserie : seulement celles qui existent pour ce genre de voiture
const A4=['','aileron1','aileron2','aileron3','aileron4'],R2=['pneu1','pneu2'],E4=['echap1','echap2','echap3','echap4'];
export const FITS={
  supercar:{aileron:A4,avant:['','avant2'],capot:['','capot1','capot2'],toit:['','toit1','toit2'],echap:E4,ailes:['','ailes1','ailes2'],pneu:R2},
  gt:{aileron:A4,avant:['','avant2'],capot:['','capot1','capot2'],toit:['','toit1','toit2'],echap:E4,ailes:['','ailes1','ailes2'],pneu:R2},
  cabrio:{aileron:['','aileron1','aileron2'],avant:['','avant2'],capot:['','capot1','capot2'],toit:['','toit2'],echap:E4,ailes:['','ailes1','ailes2'],pneu:R2},
  suv:{aileron:['','aileron5'],avant:['','avant3'],capot:['','capot1','capot2'],toit:['','toit2'],echap:E4,ailes:['','ailes1','ailes2'],pneu:['pneu1','pneu3']},
  buggy:{aileron:['','aileron2'],avant:[''],capot:['','capot1','capot2'],toit:['','toit2'],echap:['echap1','echap2','echap3'],ailes:['','ailes2'],pneu:['pneu3','pneu1']},
  berline:{aileron:['','aileron1','aileron2','aileron3'],avant:['','avant2'],capot:['','capot1','capot2'],toit:['','toit1','toit2'],echap:E4,ailes:['','ailes1','ailes2'],pneu:R2},
  limousine:{aileron:['','aileron1','aileron2'],avant:['','avant2'],capot:['','capot1','capot2'],toit:['','toit1','toit2'],echap:['echap1','echap2','echap4'],ailes:['','ailes1','ailes2'],pneu:R2}};
export const fits=(body,slot,id)=>!FITS[body]?.[slot]||FITS[body][slot].includes(id);
/** remplace les pièces qui ne vont pas avec la carrosserie ; renvoie les emplacements modifiés */
export function adapt(cfg){const L=[];for(const k in FITS[cfg.body]||{})if(!fits(cfg.body,k,cfg[k])){L.push(k);const O=FITS[cfg.body][k];cfg[k]=k==='pneu'?O[cfg.body==='suv'?1:0]:cfg[k]===''||k==='echap'?O[0]:k==='avant'?O[O.length-1]:k==='aileron'?O[1]:k==='ailes'&&O[1]?O[1]:O[0]}return L}
export const DEF={body:'supercar',mot:'moteur2',jante:'jante1',pneu:'pneu1',aileron:'',avant:'',capot:'',toit:'',echap:'echap1',ailes:'',
  c1:'#d5122a',f1:'metal',c2:'#17181b',f2:'satin',motif:'uni',cj:'#c9ccd1',fj:'metal',cp:'#141415',ce:'#e8b500',cs:'#8c1522',cv:'#20262c',ca:'#17181b',name:'Éclair'};
// couleur propre à chaque équipement : pour chaque pièce, les matières qui prennent la couleur choisie ; sans choix, la pièce garde son aspect d'origine
const PROPRE={capot1:['cg','p1'],capot2:['cg','black','carbon'],avant2:['cf','carbon'],avant3:['cf','metal'],toit1:['ct','p2'],toit2:['ct','black'],ailes1:['cw','p2'],ailes2:['cw','black'],echap1:['cx','chrome'],echap2:['cx','chrome'],echap3:['cx','metal','carbon'],echap4:['cx','chrome'],moteur1:['cm','metal','p1'],moteur2:['cm','red'],moteur3:['cm','red']};
const PROPRES=['cg','cf','ct','cw','cx','cm'];
function propres(c){const o={};for(const k of PROPRES)if(c[k])o[k]=k==='cx'?std({color:c[k],roughness:.16,metalness:.85}):k==='cm'?std({color:c[k],roughness:.35,metalness:.4}):paint(c[k],c.f1);return o}
const matiere=(base,m,M)=>{const q=PROPRE[base];return q&&M[q[0]]&&q.indexOf(m)>0?q[0]:m};
function mats(c,ht){const k=shared();return{...k,...propres(c),p1:paint(c.c1,c.f1,c.c2,c.motif,ht),p2:paint(c.c2,c.f2),wing:paint(c.ca,c.f1),rim:paint(c.cj,c.fj,0,'uni',1,0),tire:std({color:c.cp,roughness:.86}),cal:std({color:c.ce,roughness:.3,metalness:.2}),seat:std({color:c.cs,roughness:.6,vertexColors:true,side:T.DoubleSide}),
  glass:new T.MeshPhysicalMaterial({color:c.cv,roughness:.02,metalness:0,transparent:true,opacity:.36,clearcoat:1,clearcoatRoughness:.01,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.3})}}
const plates={};
function plateMat(n){n=n.toUpperCase().slice(0,22);if(plates[n])return plates[n];const c=document.createElement('canvas');c.width=512;c.height=122;const x=c.getContext('2d');x.fillStyle='#f3f3ee';x.fillRect(0,0,512,122);x.fillStyle='#1746a2';x.fillRect(0,0,38,122);x.fillRect(474,0,38,122);x.fillStyle='#15161a';let z=92;x.font=`700 ${z}px "Saira Condensed",sans-serif`;const w=x.measureText(n).width;if(w>410)z*=410/w;x.font=`700 ${z}px "Saira Condensed",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,256,66);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return plates[n]=std({map:t,roughness:.4})}
const add=(g,name,b,bk,M,slot,leger)=>{const base=name;if(IDX[name+'@'+bk])name+='@'+bk;for(const e of IDX[name]||[]){const m=new T.Mesh(geo(name,e,b,bk,leger),M[matiere(base,e.m,M)]||M.black);const tr=e.m==='glass'||e.m==='lens';m.castShadow=!tr;m.receiveShadow=!tr;m.renderOrder=tr?2:0;m.userData.m=matiere(base,e.m,M);m.userData.src=base;g.add(m)}g.name=slot;return g};
/** cfg : voir DEF. opt.lite : version légère ; opt.on : liste des emplacements montés (garage) */
export function buildCar(cfg,opt={}){const c={...DEF,...cfg},bk=BODIES[c.body]?c.body:'supercar',b=BODIES[bk],M=mats(c,Math.max(1,b.hood/.86)),root=new T.Group(),slots={},on=opt.on||null,has=s=>!on||on.includes(s);
  const S=(s,...n)=>{const g=new T.Group();for(const x of n)if(x)add(g,x,b,bk,M,s,opt.leger);slots[s]=g;root.add(g)};
  const lite=opt.lite;
  // une fois la carrosserie posée, seul le buggy laisse voir la mécanique
  const nu=!has('body');
  if(nu){S('chassis','chassis');S('siege','cockpit')}
  if(has('mot')&&!lite&&(nu||bk==='buggy'))S('mot',c.mot);
  if(has('body')){if(lite)S('body','L_caisse');else S('body','avant','bas','arriere','portes','toit','int')}
  for(const s of['aileron','avant','capot','toit','echap','ailes'])if(c[s]&&has(s)&&fits(bk,s,c[s]))S(s,c[s]);
  const w=wheelPos(b),wheels=[];
  for(const[i,x,z]of[[0,1,w.f],[1,-1,w.f],[2,1,w.r],[3,-1,w.r]]){
    const st=new T.Group(),sp=new T.Group(),fr=new T.Group();st.position.set(x*w.x,w.y,z);if(x<0)st.rotation.y=Math.PI;st.userData={x,front:i<2,base:st.rotation.y,y:w.y};
    if(!lite)add(fr,'frein',b,bk,M,'',opt.leger);
    const jl=lite&&/^jante[123]$/.test(c.jante)?'L_'+c.jante:lite?'L_jante1':c.jante;
    if(has('jante')){const jg=new T.Group();add(jg,jl,b,bk,M,'',opt.leger);jg.scale.set(1,1.065,1.065);sp.add(jg)}if(has('pneu'))add(sp,lite?(c.pneu==='pneu3'?'L_pneu3':'L_pneu'):c.pneu,b,bk,M,'',opt.leger);
    sp.scale.setScalar(w.s);fr.scale.setScalar(w.s);st.add(fr,sp);st.userData.spin=sp;wheels.push(st);root.add(st)}
  if(has('body')&&c.name&&typeof document!=='undefined'){const g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(.44,.105),plateMat(c.name));m.position.set(0,b.plate[0],-b.plate[1]-(lite?.03:.012));m.rotation.set(b.plate[2],Math.PI,0,'YXZ');m.userData={m:'plate',src:'arriere'};g.add(m);slots.plate=g;root.add(g);M.plate=m.material}
  root.userData={cfg:c,body:b,mats:M,slots,wheels,r:AY*w.s,wb:w};
  if(opt.merge)mergeStatic(root,M);if(opt.leger){/* ombre : la carrosserie et les pneus suffisent */root.traverse(o=>{if(o.isMesh&&o.castShadow&&![M.p1,M.cg,M.cw,M.black,M.tire].includes(o.material))o.castShadow=false})}
  root.userData.propres=[...PROPRES.map(k=>M[k]).filter(Boolean),M.p1,M.p2,M.wing,M.rim,M.tire,M.cal,M.seat,M.glass];
  return root}
// une seule maille par matière : bien plus rapide pendant la course
function mergeStatic(root,M){const by={};for(const k in root.userData.slots){const g=root.userData.slots[k];g.traverse(o=>{if(o.isMesh)(by[o.userData.m]??=[]).push(o.userData.m==='plate'?(o.updateMatrix(),o.geometry.clone().applyMatrix4(o.matrix)):o.geometry)});root.remove(g)}
  const G=new T.Group();for(const m in by)if(by[m]){const g=by[m].length>1?T.mergeGeometries(by[m].map(x=>{const y=x.clone();if(y.index.array instanceof Uint16Array)y.setIndex(new T.BufferAttribute(Uint32Array.from(y.index.array),1));return y})):by[m][0];const o=new T.Mesh(g,M[m]||M.black);o.castShadow=m!=='glass'&&m!=='lens';o.receiveShadow=o.castShadow;o.renderOrder=o.castShadow?0:2;G.add(o)}
  root.userData.merged=G;root.add(G)}
/** la pièce est-elle dessinée pour cette carrosserie ? */
export const pieceExiste=(n,bk)=>!!(IDX[n+'@'+bk]||IDX[n]);
export function single(name,cfg){const g=new T.Group();const bk=BODIES[cfg?.body]?cfg.body:'supercar';add(g,name,BODIES[bk],bk,mats({...DEF,...cfg}));return g}
// ---------------------------------------------------------------- caractéristiques (0 à 100)
const FX={mot:{moteur1:[-8,18,0,0],moteur2:[0,0,6,0],moteur3:[14,4,-6,0]},pneu:{pneu1:[0,0,0,0],pneu2:[4,2,14,-18],pneu3:[-7,-2,-10,30]},aileron:{'':[4,0,-3,0],aileron1:[2,0,1,0],aileron2:[0,0,4,0],aileron3:[-3,0,9,0],aileron4:[-6,0,12,0],aileron5:[-3,0,7,2]},avant:{'':[0,0,0,0],avant1:[0,0,2,-3],avant2:[-1,0,5,-6],avant3:[-5,-3,-2,9]},capot:{'':[0,0,0,0],capot1:[2,2,0,0],capot2:[2,0,1,0],capot3:[4,8,-3,0]},toit:{'':[0,0,0,0],toit1:[1,2,0,0],toit2:[-2,0,0,4],toit3:[-5,-3,-2,8],toit4:[-4,-2,-1,1]},echap:{echap1:[0,0,0,0],echap2:[1,1,0,0],echap3:[2,2,0,0],echap4:[1,3,0,-3]},ailes:{'':[0,0,0,0],ailes1:[-1,0,4,1],ailes2:[-3,-1,3,7]},jante:{}};
// au-delà de 100 la barre continue : sinon un meilleur moteur ne changeait rien sur les voitures déjà rapides
export const MAXI=120;
export const STATS=['Vitesse','Accélération','Tenue de route','Tout-terrain'];
/** adhérence des pneus, sur route sèche puis sur route mouillée ou enneigée */
export const ADHERENCE={pneu1:[1,1],pneu2:[1.08,.78],pneu3:[.93,1.07]};
export function stats(cfg){const c={...DEF,...cfg},s=[...BODIES[c.body].s];for(const k in FX){const f=FX[k][c[k]];if(f)f.forEach((v,i)=>s[i]+=v)}return s.map(v=>Math.max(8,Math.min(MAXI,v)))}
