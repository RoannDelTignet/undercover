// Ce qui est solide sur un circuit : on relit le décor construit (troncs, rochers, murs, barrières, poteaux, bâtiments)
// et on en tire, pour chaque point de la piste, jusqu'où la voiture peut s'écarter sans rien traverser.
import * as T from './three.js';
const CAR=1.12,PAS=.45,BAS=.35,HAUT=1.5; // demi-largeur de la voiture avec une petite marge ; hauteurs où un objet gêne
const mou=m=>!m||m.alphaTest>0||m.transparent||m.userData.sol||m.isShaderMaterial||m.userData.mou;
/** points répartis sur la surface d'une forme, tous les 45 cm environ */
function semis(g,s,M,out){const P=g.attributes.position,I=g.index,n=I?I.count:P.count,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),vu=new Set(),q=1/PAS;
  const add=(x,y,z)=>{const k=(Math.floor(x*q)+20000)*40000*600+(Math.floor(z*q)+20000)*600+Math.max(0,Math.min(599,Math.floor(y*q)+100));if(vu.has(k))return;vu.add(k);out.push(x,y,z)};
  for(let t=0;t<n;t+=3){const i=I?I.getX(t):t,j=I?I.getX(t+1):t+1,k=I?I.getX(t+2):t+2;a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,j);c.fromBufferAttribute(P,k);if(M){a.applyMatrix4(M);b.applyMatrix4(M);c.applyMatrix4(M)}
    if(s&&!s(a,b,c))continue;const L=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)),e=Math.min(90,Math.ceil(L/PAS));
    for(let u=0;u<=e;u++)for(let v=0;v<=e-u;v++){const p=u/e,r=v/e,w=1-p-r;add(a.x*w+b.x*p+c.x*r,a.y*w+b.y*p+c.y*r,a.z*w+b.z*p+c.z*r)}}
  return out}
export function collisions(K,plat,audit){const{S,N,M,BR,ext,lnk,dead,lim,step,HALF,hAt}=K,C=12,grid=new Map(),key=(x,z)=>Math.floor(x/C)*4096+Math.floor(z/C),haut=audit?3.4:HAUT;
  // cases du plan traversées par la piste (avec sa largeur utile)
  const R=Math.ceil((HALF+13)/C);S.forEach((o,i)=>{if(i>=M&&(o.b<0||i>BR[o.b].of+BR[o.b].nb))return;const X=Math.floor(o.p.x/C),Z=Math.floor(o.p.z/C);for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const k=(X+a)*4096+Z+b;let c=grid.get(k);if(!c)grid.set(k,c={y0:1e9,y1:-1e9,L:[]});c.L.push(i);c.y0=Math.min(c.y0,o.p.y-6);c.y1=Math.max(c.y1,o.p.y+5)}});
  const dur=[],vu=new Set(),bord=[new Float32Array(N).fill(1e9),new Float32Array(N).fill(1e9)],fautes=[],qui=[],tout=[];
  const point=(x,y,z,nom)=>{const c=grid.get(key(x,z));if(!c||y<c.y0||y>c.y1)return;const kv=Math.floor(x/.3)+'/'+Math.floor(z/.3)+'/'+Math.floor(y/.5);if(vu.has(kv))return;vu.add(kv);
    // au ras d'une voie (bordure, dalle) ou dans son tablier : on roule dessus
    for(const i of c.L){const o=S[i],dx=x-o.p.x,dz=z-o.p.z,al=dx*o.t.x+dz*o.t.z;if(al>step*.75||al<-step*.75)continue;const lat=dx*o.l.x+dz*o.l.z;const e=y-o.p.y-al*o.t.y-lat*Math.sin(o.bank);if(Math.abs(lat)<HALF+1.2&&e<BAS&&e>-3)return}
    for(const i of c.L){const o=S[i],dx=x-o.p.x,dz=z-o.p.z,al=dx*o.t.x+dz*o.t.z;if(al>step*.75||al<-step*.75)continue;const lat=dx*o.l.x+dz*o.l.z,q=lat>0?0:1,A=Math.abs(lat);if(A>lim[q][i]+CAR+.3)continue;
      let g=o.p.y+al*o.t.y+lat*Math.sin(o.bank);const e=A-HALF-.3;if(e>0&&!plat&&!K.span[i]){g-=Math.min(e,3.9)/3.9*.41;if(e>3.9)g=Math.max(hAt(x,z),g-(e-3.9)*.5)}
      const h=y-g;if(h<BAS||h>haut)continue;if(audit&&A<HALF+.9&&!(dead[i]&&i>=M))fautes.push([nom,i,+lat.toFixed(1),+h.toFixed(1),x|0,y|0,z|0]);if(h>HAUT)continue;if(audit)tout.push([x,y,z,nom]);
      // à une bifurcation, ce qui est entre les deux voies est contourné, pas repoussé
      const E=i<M?ext[q][i]:lnk[i]!=null?1e3:0;if(E>0&&A<E+HALF){dur.push([x,z,i,lat,nom,h]);continue}
      if(A<bord[q][i]){bord[q][i]=A;if(audit)qui[q*N+i]=nom}}};
  const v=new T.Vector3(),m4=new T.Matrix4(),proches=(s)=>{const r=s.radius,x=s.center.x,z=s.center.z;for(let a=Math.floor((x-r)/C);a<=Math.floor((x+r)/C);a++)for(let b=Math.floor((z-r)/C);b<=Math.floor((z+r)/C);b++){const c=grid.get(a*4096+b);if(c&&s.center.y+r>c.y0&&s.center.y-r<c.y1)return true}return false},sp=new T.Sphere();
  K.group.updateMatrixWorld(true);K.group.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position||o.userData.mou)return;const mt=[].concat(o.material)[0];if(mou(mt))return;const g=o.geometry,nom=o.name||mt.name||mt.userData.nom||(o.isInstancedMesh?'I':'')+mt.type.slice(4,12)+(mt.map?.source?.data?.src?.split('/').pop()||'')+g.attributes.position.count;if(!g.boundingSphere)g.computeBoundingSphere();
    if(o.isInstancedMesh){const P=[],E=new Map();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);sp.copy(g.boundingSphere).applyMatrix4(m4);if(!proches(sp))continue;const k=Math.max(1,Math.round(m4.getMaxScaleOnAxis()*2)/2);
        let L=E.get(k);if(!L){const s=new T.Matrix4().makeScale(k,k,k);L=semis(g,null,s,[]).map(a=>a/k);E.set(k,L)}for(let j=0;j<L.length;j+=3){v.set(L[j],L[j+1],L[j+2]).applyMatrix4(m4);point(v.x,v.y,v.z,nom)}}}
    else{sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(!proches(sp))return;const L=[];semis(g,(a,b,c)=>{const x0=Math.floor(Math.min(a.x,b.x,c.x)/C),x1=Math.floor(Math.max(a.x,b.x,c.x)/C),z0=Math.floor(Math.min(a.z,b.z,c.z)/C),z1=Math.floor(Math.max(a.z,b.z,c.z)/C),y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const q=grid.get(x*4096+z);if(q&&y1>q.y0&&y0<q.y1)return true}return false},o.matrixWorld,L);for(let j=0;j<L.length;j+=3)point(L[j],L[j+1],L[j+2],nom)}});
  // la limite se rapproche en douceur avant chaque obstacle : la voiture glisse le long au lieu de s'y planter
  const pente=.38*step;for(const q of[0,1]){const L=lim[q],V=new Float32Array(N);for(let i=0;i<N;i++)V[i]=Math.min(L[i],Math.max(HALF+.1,bord[q][i]-CAR));
    for(let t=0;t<2;t++){for(let i=0;i<N;i++){if(i>=M&&S[i].b<0)continue;const j=K.nx(i,1);if(j<N&&!(i<M&&ext[q][i]>0))V[j]=Math.min(V[j],V[i]+pente)}for(let i=N-1;i>=0;i--){if(i>=M&&S[i].b<0)continue;const j=K.nx(i,1);if(j<N&&!(i<M&&ext[q][i]>0))V[i]=Math.min(V[i],V[j]+pente)}}
    for(let i=0;i<N;i++)if(!(i<M&&ext[q][i]>0))L[i]=V[i]}
  const D=new Map();for(const[x,z]of dur){const k=key(x,z);(D.get(k)||D.set(k,[]).get(k)).push(x,z)}
  /** repousse un cercle hors des obstacles des bifurcations : renvoie le décalage à faire */
  const pousse=(x,z,r)=>{let ox=0,oz=0,m=0;const X=Math.floor(x/C),Z=Math.floor(z/C);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=D.get((X+a)*4096+Z+b);if(L)for(let j=0;j<L.length;j+=2){const dx=x-L[j],dz=z-L[j+1],d=Math.hypot(dx,dz);if(d<r&&r-d>m){m=r-d;ox=dx/(d||1)*m;oz=dz/(d||1)*m}}}return m?[ox,oz]:null};
  return{pousse,dur,bord,fautes,qui,tout}}
