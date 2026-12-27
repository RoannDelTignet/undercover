// Les pilotes assises dans les voitures : data/pilotes.json (fabriqué par outils/pilotes/assise.py et embarquer.py)
import * as T from './three.js';
let IDX,BUF;const cache=new Map(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide,envMapIntensity:1.1});
export async function chargerPilotes(url){
  const r=await fetch(url);if(!r.ok)throw Error('pilotes '+r.status);const s=atob((await r.json()).gz),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const b=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),h=new DataView(b).getUint32(0,true);IDX=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));BUF=b.slice(4+h)}
// volant dans le repère de la pilote : centre, plan incliné, position des mains
const VC=[0,-1.10,1.42],EV=[0,.92,.39],R0=1.138,A0=6*Math.PI/180,COU=[0,-1.15,-.25];
function geo(id,part,body){const k=id+part+body;if(cache.has(k))return cache.get(k);const e=IDX.p[id][part],L=IDX.place[body],n=e.n,G=new T.BufferGeometry(),q=new Int16Array(BUF,e.p,n*3),p=new Float32Array(n*3),c=new Float32Array(n*3),C=new Uint8Array(BUF,e.c,n*3);
  for(let i=0;i<n*3;i++){p[i]=q[i]/5000;c[i]=(C[i]/255)**2}
  if(e.w){// les mains suivent le volant : deux déformations, à gauche et à droite
    const w=new Int8Array(BUF,e.w,n),M=[new Float32Array(n*3),new Float32Array(n*3)];
    for(let i=0;i<n;i++){if(!w[i])continue;const s=Math.sign(w[i]),v=Math.abs(w[i])/127,a=s>0?A0:Math.PI-A0,at=(b,r)=>[r*Math.cos(b),r*Math.sin(b)],h=at(a,L.r),z=at(a,R0),add=(o,x,y)=>{o[i*3]+=v*x;o[i*3+1]+=v*y*EV[1];o[i*3+2]+=v*y*EV[2]};add(p,h[0]-z[0],h[1]-z[1]);
      for(const[j,t]of[[0,-.75],[1,.75]]){const g=at(a+t,L.r);add(M[j],g[0]-h[0],g[1]-h[1])}}
    G.morphAttributes.position=M.map(m=>new T.BufferAttribute(m,3));G.morphTargetsRelative=true}
  // voitures fermées : cheveux et oreilles restent sous le toit et derrière les vitres
  if(L.toit)for(let i=0;i<n;i++){const x=p[i*3]*L.s+L.o[0],z=p[i*3+2]*L.s+L.o[2];let y=p[i*3+1]*L.s+L.o[1];const m=L.toit[0]+L.toit[1]*x+L.toit[2]*z;{const k=.07,e=y-(m-k);if(e>0){y=m-k*Math.exp(-e/k);p[i*3+1]=(y-L.o[1])/L.s}}const l=L.cote[0]+L.cote[1]*Math.max(y,1.05*L.o[1]-.05);{const k=.05,e=x-(l-k);if(e>0)p[i*3]=(l-k*Math.exp(-e/k)-L.o[0])/L.s}}
  G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(new Int8Array(BUF.slice(e.r,e.r+n*3)),3,true));G.setAttribute('color',new T.BufferAttribute(c,3));G.setIndex(new T.BufferAttribute(new Uint16Array(BUF.slice(e.i,e.i+e.k*2)),1));cache.set(k,G);return G}
// volant : l'anneau et ses branches, tournés par les mains
const noir=new T.MeshStandardMaterial({color:0x17181b,roughness:.5});
function volant(L){const k='vol'+L.r;let g=cache.get(k);if(!g){const b=(w,h,x,y)=>new T.BoxGeometry(w,h,.09).translate(x,y,0);g=T.mergeGeometries([new T.TorusGeometry(L.r,.105,6,26),b(L.r*2,.15,0,0),b(.15,L.r,0,-L.r/2),b(.5,.5,0,0)]);cache.set(k,g)}
  const m=new T.Mesh(g,noir),h=new T.Group();h.matrixAutoUpdate=false;h.matrix.makeBasis(new T.Vector3(1,0,0),new T.Vector3(...EV),new T.Vector3(0,-EV[2],EV[1])).setPosition(...VC);h.add(m);return[h,m]}
/** pilote assise, à ajouter à une voiture. vie(volant de -1 à 1, secondes) l'anime. */
export function asseoir(id,body){if(!IDX?.p[id]||!IDX.place[body])return null;const L=IDX.place[body],g=new T.Group(),o=!L.toit,co=new T.Mesh(geo(id,'corps',body),mat),cou=new T.Group(),te=new T.Mesh(geo(id,'tete',body),mat);
  g.scale.setScalar(L.s);g.position.set(...L.o);cou.position.set(...COU);te.position.set(...COU.map(v=>-v));cou.add(te);const[vh,vm]=volant(L);g.add(co,cou,vh);for(const m of[co,te]){m.castShadow=m.receiveShadow=o;m.userData.m='pilote';m.userData.src='pilote'}
  let v=0,t=Math.random()*9;const am=o?1:.55;
  g.userData.vie=(s,dt)=>{t+=dt;v+=(Math.max(-1,Math.min(1,s))-v)*(1-Math.exp(-dt*9));const I=co.morphTargetInfluences;I[0]=Math.max(0,v);I[1]=Math.max(0,-v);vm.rotation.z=-.75*v;cou.rotation.set(Math.sin(t*2.3)*.018,v*.42*am+Math.sin(t*.7)*.05,-v*.13*am+Math.sin(t*1.1)*.02)};g.userData.vie(0,0);return g}
