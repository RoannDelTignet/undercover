// Géométrie d'un circuit : boucle principale et bifurcations.
// Tous les points de route sont rangés dans un seul tableau S : la boucle (0 à M-1), puis chaque bifurcation.
// Entre les deux, des points de raccord « morts » (dead) servent seulement aux calculs de voisinage.
import * as T from './three.js';
const lerp=(a,b,t)=>a+(b-a)*t,PAD=24,SEP=21.6;
export function tracer(d,HALF){
  const flat=(t,p)=>new T.Vector3(t.z,0,-t.x).normalize(),V3=p=>new T.Vector3(p[0],p[2],p[1]);
  /** arrondit les virages trop serrés (rayon R) et les cassures de pente, sans toucher au reste */
  const doux=(cv,ferme,R)=>{const L=cv.getLength(),n=Math.round(L/4),P=[];for(let i=0;i<(ferme?n:n+1);i++)P.push(cv.getPointAt(i/n));const m=P.length,g=i=>ferme?(i+m)%m:Math.max(0,Math.min(m-1,i)),fix=i=>!ferme&&(i<5||i>m-6);
    for(let it=0;it<500;it++){const mv=[];for(let i=0;i<m;i++){if(fix(i))continue;const a=P[g(i-3)],b=P[i],c=P[g(i+3)],ux=b.x-a.x,uz=b.z-a.z,vx=c.x-b.x,vz=c.z-b.z,k=Math.abs(Math.atan2(ux*vz-uz*vx,ux*vx+uz*vz))/((Math.hypot(ux,uz)+Math.hypot(vx,vz))/2);if(k>1/R)for(let j=-4;j<=4;j++)if(!fix(g(i+j)))mv.push(g(i+j))}if(!mv.length)break;for(const i of new Set(mv)){const a=P[g(i-1)],c=P[g(i+1)];P[i].x+=.4*((a.x+c.x)/2-P[i].x);P[i].z+=.4*((a.z+c.z)/2-P[i].z)}}
    for(let it=0;it<(ferme?26:34);it++){const y=P.map((_,i)=>fix(i)?P[i].y:(P[g(i-1)].y+2*P[i].y+P[g(i+1)].y)/4);y.forEach((v,i)=>P[i].y=v)}
    const o=new T.CatmullRomCurve3(P,ferme,'centripetal');o.arcLengthDivisions=6000;return o};
  const cur0=new T.CatmullRomCurve3(d.pts.map(V3),true,'centripetal');cur0.arcLengthDivisions=5000;const cur=doux(cur0,true,d.R||20);const len=cur.getLength(),M=Math.round(len/2),step=len/M,S=[];
  for(let i=0;i<M;i++){const p=cur.getPointAt(i/M),t=cur.getTangentAt(i/M);S.push({p,t,l:flat(t),k:0,m:i*step,b:-1})}
  // bosses et creux : la route ondule au-dessus du tracé (jamais en dessous), sauf au départ et là où deux voies se croisent
  const lignes=(d.br||[]).map(b=>{const P=[d.pts[b.de],...b.pts,d.pts[b.a]],Q=[];for(let i=1;i<P.length;i++)for(let t=0;t<1;t+=.05)Q.push([0,1,2].map(k=>lerp(P[i-1][k],P[i][k],t)));return Q});
  const onde=(L,A,gene,calme,ph)=>{const n=L.length,W=n*step,h=[190,112,68].map(w=>Math.max(1,Math.round(W/w))),q=Math.round(26/step);let m=L.map((o,i)=>calme(i)||gene(o.p,i)?0:1);
    for(let r=0;r<3;r++){const P=[0];for(let i=0;i<3*n;i++)P.push(P[i]+m[i%n]);m=m.map((_,i)=>(P[n+i+q+1]-P[n+i-q])/(2*q+1))}
    L.forEach((o,i)=>{const a=i/n*Math.PI*2,w=.5*Math.sin(a*h[0]+ph)+.33*Math.sin(a*h[1]+ph*2.3+1)+.17*Math.sin(a*h[2]+ph*3.1);o.p.y+=A*(1+w)*m[i]*m[i]});
    };
  const tangentes=(L,ix)=>{const Y=L.map(o=>o.p.clone());L.forEach((o,i)=>{o.t=Y[ix(i+1)].clone().sub(Y[ix(i-1)]).normalize();o.l=flat(o.t)})};
  if(d.bosses){onde(S,d.bosses,(p,i)=>{for(let j=0;j<M;j+=2){const e=Math.min(Math.abs(i-j),M-Math.abs(i-j));if(e>14&&Math.abs(S[j].p.y-p.y)>2.5&&Math.hypot(S[j].p.x-p.x,S[j].p.z-p.z)<24)return true}return lignes.some(Q=>Q.some(q=>Math.abs(q[2]-p.y)>4&&Math.hypot(q[0]-p.x,q[1]-p.z)<22))},i=>i<22||i>M-24,d.pts.length);tangentes(S,i=>(i+M)%M)}
  const courbure=(L,ix)=>{const n=L.length;L.forEach((o,i)=>{const a=L[ix(i-3)].t,b=L[ix(i+3)].t;o.k=Math.atan2(a.z*b.x-a.x*b.z,a.x*b.x+a.z*b.z)/(6*step)});for(let q=0;q<2;q++){const k=L.map((_,i)=>{let s=0;for(let j=-4;j<=4;j++)s+=L[ix(i+j)].k;return s/9});L.forEach((o,i)=>o.k=k[i])}},
    devers=o=>{o.bank=d.flat?0:Math.max(-(d.bank||.09),Math.min(d.bank||.09,-o.k*(d.bank?5:3)))};
  courbure(S,i=>(i+M)%M);S.forEach(devers);
  const idx=q=>{const v=V3(d.pts[q]);let b=0,m=1e9;for(let i=0;i<M;i++){const e=S[i].p.distanceToSquared(v);if(e<m){m=e;b=i}}return b},w=i=>((i%M)+M)%M;
  const ext=[new Float32Array(M),new Float32Array(M)],lnk=[],BR=[],B=[];
  for(const b of d.br||[]){
    const i0=w(idx(b.de)-(b.av??9)),i1=w(idx(b.a)+(b.ap??9)),span=w(i1-i0),B3=b.pts.map(V3);
    // la branche s'écarte doucement, du côté où elle va
    const biais=(i,sg,v)=>{const o=S[w(i+20*sg)],c=(v.x-o.p.x)*o.l.x+(v.z-o.p.z)*o.l.z>0?1:-1;return[0,1.1,4.3,9.6].map((l,k)=>{const e=S[w(i+k*5*sg)];return new T.Vector3(e.p.x+e.l.x*l*c,e.p.y,e.p.z+e.l.z*l*c)})};
    const q=[...biais(i0,1,B3[0]),...B3,...biais(i1,-1,B3[B3.length-1]).reverse()],cv0=new T.CatmullRomCurve3(q,false,'centripetal');cv0.arcLengthDivisions=3000;const cv=doux(cv0,false,d.R||20);
    const Lb=cv.getLength(),nb=Math.round(Lb/step),L=[];for(let j=0;j<=nb;j++){const p=cv.getPointAt(j/nb),t=cv.getTangentAt(j/nb);L.push({p,t,l:flat(t),k:0,m:(i0*step+j/nb*span*step),b:BR.length})}
    courbure(L,i=>Math.max(0,Math.min(nb,i)));L.forEach(devers);
    // zone commune : la branche suit exactement la surface de la route principale
    const cote=(j,bout)=>{const p=L[j].p;let bi=0,m=1e9;for(let e=-6;e<130;e++){const i=w(bout?i1-e:i0+e),o=S[i].p,D=(o.x-p.x)**2+(o.z-p.z)**2;if(D<m){m=D;bi=i}}const o=S[bi];return[bi,(p.x-o.p.x)*o.l.x+(p.z-o.p.z)*o.l.z]};
    const zone=bout=>{const Z=[];for(let e=0;e<nb/2;e++){const j=bout?nb-e:e,[i,l]=cote(j,bout);Z.push([j,i,l]);if(Math.abs(l)>SEP)break}return Z},Za=zone(0),Zb=zone(1),za=Za.length-1,zb=nb-Zb.length+1;
    const pose=(Z,sg)=>{const sd=Z[Z.length-1][2]>0?0:1;let pi=Z[0][1],pl=0;for(const[j,i,l]of Z){const o=S[i];L[j].y0=o.p.y+l*Math.sin(o.bank);L[j].bank=o.bank;L[j].lk=i;const n=w((i-pi)*sg);if(n>=M/2)continue;for(let e=1;e<=n;e++){const q=w(pi+e*sg);ext[sd][q]=Math.max(.01,lerp(pl,Math.abs(l),e/n));lnk[q]=[BR.length,j]}pi=i;pl=Math.abs(l)}return sd};
    const s0=pose(Za,1),s1=pose(Zb,-1),R=16;
    const da=L[za].y0-L[za].p.y,db=L[zb].y0-L[zb].p.y,ba=L[za].bank-0,bb=L[zb].bank,sm=x=>x*x*(3-2*x);
    L.forEach((o,j)=>{if(j<=za||j>=zb)o.p.y=o.y0;else{const a=Math.max(0,1-(j-za)/R),e=Math.max(0,1-(zb-j)/R);o.p.y+=da*sm(a)+db*sm(e);o.bank=o.bank*(1-sm(a))*(1-sm(e))+ba*sm(a)+bb*sm(e)}});
    if(d.bosses)onde(L,d.bosses*.8,p=>S.some(o=>Math.abs(o.p.y-p.y)>2.5&&Math.hypot(o.p.x-p.x,o.p.z-p.z)<24),j=>j<za+22||j>zb-22,BR.length+2);
    L.forEach((o,j)=>{const a=L[Math.max(0,j-1)].p,e=L[Math.min(nb,j+1)].p;o.t=e.clone().sub(a).normalize();o.l=flat(o.t);o.pont=!!b.pont;o.tun=!!b.tunnel&&j>za+7&&j<zb-7});
    BR.push({i0,i1,span,nb,za,zb,s0,s1,Lb,L,Lm:span*step,def:b,nom:b.nom})}
  // bord extérieur : tient compte de l'angle entre les deux voies
  const exo=ext.map(E=>E.map((e,i)=>{if(!(e>0))return 0;const a=E[w(i-1)]||e,b=E[w(i+1)]||e,p=(b-a)/(2*step);return e+HALF*(Math.min(2.2,Math.hypot(1,p))-1)}));
  for(let i=0;i<PAD;i++)S.push(S[i]);
  const dead=[];for(let i=0;i<S.length;i++)dead.push(i>=M?1:0);
  for(const b of BR){b.of=S.length;b.L.forEach((o,j)=>{S.push(o);dead.push(j<=b.za||j>=b.zb?1:0)});for(let i=1;i<=PAD;i++){S.push(S[w(b.i1+i)]);dead.push(1)}}
  for(let i=0;i<PAD;i++){S.push(S[M-PAD+i]);dead.push(1)}
  const N=S.length;for(const q in lnk)lnk[q]=BR[lnk[q][0]].of+lnk[q][1];
  for(const b of BR)b.L.forEach((o,j)=>{if(o.lk!=null)lnk[b.of+j]=o.lk});
  for(const[a,e]of d.tun||[]){for(let i=idx(a),z=idx(e);i!==z;i=w(i+1))S[i].tun=true}
  for(const[a,e]of d.ponts||[]){for(let i=idx(a),z=idx(e);i!==z;i=w(i+1))S[i].pont=true}
  /** point situé j pas plus loin sur la même voie */
  const nx=(i,j)=>{const o=S[i];if(o.b<0||i<M)return w(i+j);const b=BR[o.b],q=i-b.of+j;return q>b.nb?w(b.i1+q-b.nb):q<0?w(b.i0+q):b.of+q};
  const at0=(i,lat,h=0)=>{const o=S[((i%N)+N)%N],b=o.bank;return[o.p.x+o.l.x*lat,o.p.y+lat*Math.sin(b)+h,o.p.z+o.l.z*lat]};
  /** point au bord de la route : s'écarte tout seul à une bifurcation ; sous terre pour un point mort */
  const at=(i,lat,h=0)=>{i=((i%N)+N)%N;if(dead[i]){const p=at0(i,lat,h);p[1]-=999;return p}if(i<M&&(lat>HALF+.01||lat<-HALF-.01))lat+=lat>0?exo[0][i]:-exo[1][i];return at0(i,lat,h)};
  return{S,N,M,len,step,BR,ext,exo,lnk,dead,nx,at,at0,idx,SEP}}
