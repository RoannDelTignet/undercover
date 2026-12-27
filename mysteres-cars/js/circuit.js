// Construction d'un circuit 3D : relief, route, bordures, végétation, ciel. Chaque monde (plage, château…) a son propre fichier.
import * as T from './three.js';import {buildTokyo,wet,mirror} from './tokyo.js';import * as jungle from './jungle.js';
import {tracer} from './trace.js';import {TRACES} from './traces.js';import {AMB} from './ambiances.js';import {ouvrages} from './ouvrages.js';import {meteo} from './meteo.js';import {collisions} from './collisions.js';
import * as plage from './plage.js';import * as chateau from './chateau.js';import * as grotte from './grotte.js';import * as ciel from './ciel.js';import * as ocean from './ocean.js';
const {lightMap,lit}=jungle,MONDES={plage,chateau,grotte,ciel,ocean,jungle};
export const HALF=6.2; // demi-largeur de la route, en mètres
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
export const TRACKS={
 plage:plage.def,chateau:chateau.def,grotte:grotte.def,ciel:ciel.def,ocean:ocean.def,jungle:jungle.def,
 tokyo:{name:'Tokyo la nuit',pace:.98,info:'Voie express au-dessus des néons',laps:2,seed:57,city:1,flat:1,wall:HALF+3.1,env:1.25,nuage:.16,pont:{m:'uni',c:[.36,.33,.46],bas:[.3,.28,.38],p:'rail',ruban:1,lum:[2.8,.6,2.1]},ground:'route',rock:'route',sun:[-.4,.8,.3],sunC:0xa9b4ff,sunI:.7,top:0x05061a,hor:0x47205c,hemi:[0x6a62b8,0x2a1838,1.6],fog:.0019,cloud:.25,night:1,
  h:()=>3.75,trees:[],tint:[1,1,1]}};
for(const k in TRACKS)Object.assign(TRACKS[k],TRACES[k]);
export function makeNoise(seed){const P=new Uint8Array(512);let s=seed*7919+1;const r=()=>(s=(s*16807)%2147483647)/2147483647;const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255];
  const v=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,w=y-Y,f=u*u*(3-2*u),g=w*w*(3-2*w),h=(i,j)=>P[P[(X+i)&255]+((Y+j)&255)]/255;return lerp(lerp(h(0,0),h(1,0),f),lerp(h(0,1),h(1,1),f),g)};
  return{r,n:(x,y)=>v(x,y)*.55+v(x*2.1+5,y*2.1)*.28+v(x*4.3,y*4.3+9)*.17}}
const TL=new T.TextureLoader(),tcache={};
export function tex(n,ext='jpg',rep=true){return tcache[n]??=new Promise(ok=>TL.load(`tex/${n}.${ext}`,t=>{t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;ok(t)},undefined,()=>ok(new T.Texture())))}
export function sky(d,sun){return new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{nt:{value:d.nuage??(d.night?.16:1)},st:{value:d.night?1:0},top:{value:new T.Color(d.top)},hor:{value:new T.Color(d.hor)},sun:{value:sun},sc:{value:new T.Color(d.sunC)},cl:{value:d.cloud}},
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*900.,1.);gl_Position=p.xyww;gl_Position.z=p.w*.99999;}',
  fragmentShader:`varying vec3 d;uniform vec3 top,hor,sun,sc;uniform float cl,nt,st;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,1.-pow(1.-y,3.2));float s=max(dot(v,sun),0.);
  c+=sc*(pow(s,900.)*14.+pow(s,60.)*.28+pow(s,8.)*.16);
  if(v.y>.015){vec2 p=v.xz/(v.y+.12)*1.5;float f=fb(p+fb(p*.7)*.6),k=smoothstep(1.-cl-.12,1.-cl+.28,f+.12)*smoothstep(.015,.2,v.y);float lit=clamp(.62+(f-fb(p+sun.xz*.22))*2.6,0.,1.2);c+=st*(1.-k)*vec3(.9,.9,1.2)*step(.9988,h(floor(v.xz/(v.y+.3)*170.)));c=mix(c,mix(hor*.62,(vec3(1.)*1.12+sc*.08)*nt,lit),k*.9);}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}))}
// ------------------------------------------------------------------ arbres : tronc et branches texturées
function card(w,h,m,arr){const g=new T.PlaneGeometry(w,h);g.applyMatrix4(m);arr.push(g)}
const M4=(x,y,z,rx,ry,rz,o='YXZ')=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,o)),new T.Vector3(1,1,1));
function treeGeo(kind,rnd){const L=[],K=[];let H=1;
  if(kind==='sapin'){H=11;K.push(new T.CylinderGeometry(.03,.2,H,6).translate(0,H/2,0));let a=0;for(let i=0;i<15;i++){const t=i/14,y=1.1+t*(H-1.7),l=lerp(2.9,.5,t**.85),n=i>11?4:6;for(let j=0;j<n;j++){a+=2.4;const g=new T.PlaneGeometry(l,l*.95,2,1);const p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)/l+.5;p.setZ(k,-u*u*l*.16)}g.translate(l/2,0,0).rotateX(-Math.PI/2+.0).rotateZ(-.12-.12*(1-t)+rnd()*.12).rotateY(a).translate(0,y+rnd()*.3,0);L.push(g)}}for(let j=0;j<2;j++){const g=new T.PlaneGeometry(1.3,.9).translate(.45,0,0).rotateZ(Math.PI/2).rotateY(j*1.57).translate(0,H-.7,0);L.push(g)}}
  else if(kind==='automne'){H=8;K.push(new T.CylinderGeometry(.09,.22,H*.6,7).translate(0,H*.3,0));for(let i=0;i<5;i++)K.push(new T.CylinderGeometry(.03,.08,2.6,5).translate(0,1.3,0).rotateZ(.7).rotateY(i*1.26).translate(0,H*.38+i*.25,0));for(let i=0;i<20;i++){const a=i*2.4,q=(i+.5)/20,y=H*.42+q*H*.5,r=Math.sin(Math.min(1,q*1.1+.12)*Math.PI)*2.3*(.55+.5*rnd());card(3.1,3.1,M4(Math.cos(a)*r,y,Math.sin(a)*r,rnd()*1.2-.6,rnd()*6.28,rnd()*6),L)}}
  else if(kind==='pin'){H=8.5;K.push(new T.CylinderGeometry(.1,.24,H*.86,7).translate(0,H*.43,0));for(let i=0;i<6;i++)K.push(new T.CylinderGeometry(.03,.08,2.8,5).translate(0,1.4,0).rotateZ(.95).rotateY(i*1.05).translate(0,H*.62+.12*i,0));for(let i=0;i<22;i++){const a=i*2.4,r=3.1*Math.sqrt((i+.5)/22),y=H*.93-r*r*.09;card(3,3,M4(Math.cos(a)*r,y+rnd()*.35,Math.sin(a)*r,-1.57+rnd()*1.1-.55,rnd()*6.28,0),L);if(i%3===0)card(2.6,1.7,M4(Math.cos(a)*r,y,Math.sin(a)*r,0,a,0),L)}}
  else if(kind==='buisson'){for(let i=0;i<7;i++)card(1.5,1.5,M4(rnd()*.7-.35,.42+rnd()*.2,rnd()*.7-.35,rnd()-.5,i*.9,rnd()*6),L)}
  else if(kind==='touffe'){for(let i=0;i<5;i++)card(1.1,.8,M4(0,.28,0,rnd()*.5-.25,i*.63,0),L)}
  // normales tournées vers l'extérieur : lumière douce sur le feuillage
  const c=new T.Vector3(0,kind==='buisson'?.1:H*.45,0),v=new T.Vector3();for(const g of L){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).sub(c);v.y=v.y*.6+H*.22;v.normalize();n.setXYZ(i,v.x,v.y,v.z)}}
  return{leaf:L.length?T.mergeGeometries(L):null,trunk:K.length?T.mergeGeometries(K):null}}
export async function buildTrack(id,opt={}){
  const d={...TRACKS[id],...AMB[id][opt.amb||0]},{r:rnd,n}=makeNoise(d.seed),X=MONDES[id],TK=!!d.city,NT=TK,MI=TK?mirror(opt.low):null,LM=NT||d.lm?lightMap():null,time={value:0},G=new T.Group(),sun=new T.Vector3(...d.sun).normalize();
  // ---- tracé : boucle et bifurcations (voir trace.js)
  const TC=tracer(d,HALF),{S,N,M,len,step,BR,ext,lnk,dead,nx,at,at0,exo}=TC;
  // recherche rapide du point de route le plus proche
  const C=24,grid=new Map(),key=(x,z)=>Math.floor(x/C)*4096+Math.floor(z/C);S.forEach((o,i)=>{if(i>=M&&(o.b<0||i>BR[o.b].of+BR[o.b].nb))return;const k=key(o.p.x,o.p.z);(grid.get(k)||grid.set(k,[]).get(k)).push(i)});
  const near0=(x,z,R=2,ok)=>{let b=-1,m=1e9;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const L=grid.get((Math.floor(x/C)+i)*4096+Math.floor(z/C)+j);if(L)for(const q of L){const e=(S[q].p.x-x)**2+(S[q].p.z-z)**2;if(e<m&&(!ok||ok(q))){m=e;b=q}}}return[b,Math.sqrt(m)]};
  // pour le décor : on garde ses distances avec les tunnels
  const near=(x,z,R=2)=>{const q=near0(x,z,R);if(q[0]>=0&&S[q[0]].tun)q[1]-=6;return q},solOK=i=>!S[i].pont,nearT=(x,z,R)=>near0(x,z,R,solOK);
  const run=f=>{const R=[];let a=-1;for(let i=0;i<N;i++){if(!dead[i]&&f(i)){if(a<0)a=i}else if(a>=0){if(i-a>5)R.push([a,i]);a=-1}}if(a>=0)R.push([a,N]);return R};
  const cou0=(i,l)=>i<0?false:l>HALF+.01?Math.abs((exo[0][i]||0)-(exo[0][i+1]||0))>2.6:l<-HALF-.01?Math.abs((exo[1][i]||0)-(exo[1][i+1]||0))>2.6:false,coupe=(i,l)=>cou0(i,l)||(cou0(i-1,l)||cou0(i-2,l))&&(cou0(i+1,l)||cou0(i+2,l));
  let c=null;
  /** vrai si un objet posé en (x, y, z), haut de H mètres, gênerait une des voies (r : marge au bord de la route) */
  const gene=(x,z,r=1,y=c?.hAt?.(x,z)??0,H=5)=>near0(x,z,2,q=>S[q].p.y>y-5&&S[q].p.y<y+H)[1]<HALF+r;
  // près d'une bifurcation, une barrière ou un muret s'interrompt là où passe l'autre voie
  const jonc=new Uint8Array(N),jm=i=>{for(let j=-16;j<=16;j++)jonc[nx(i,j)%N]=1};for(let i=0;i<N;i++)if(ext[0][i]>0||ext[1][i]>0||(i>=M&&S[i].b>=0&&dead[i]))jm(i);
  const bar_=new Map(),barre=(i,l,h)=>{i=(i+N)%N;if(!jonc[i]||dead[i]||Math.abs(l)<HALF+.6&&h>-1)return false;const k=i*4000+Math.round(l*20)+2000;let v=bar_.get(k);if(v==null){const p=at(i,l),[b,m]=near0(p[0],p[2],2,q=>Math.min(Math.abs(q-i),N-Math.abs(q-i))>20&&S[q].p.y>p[1]-5&&S[q].p.y<p[1]+5);bar_.set(k,v=m<HALF+1?S[b].p.y-p[1]:1e9)}return v<1e8&&(h>.15||(h<-.4||Math.abs(l)>HALF+1.6)&&h>v+.15)};
  // les bords d'une voie qui vient de se séparer commencent un peu plus tôt, pour ne pas laisser de trou
  const bout=new Uint8Array(N);for(let i=M;i<N;i++)if(dead[i])for(let j=-7;j<=7;j++){const q=i+j;if(q>=M&&q<N&&!dead[q]&&S[q].b===S[i].b)bout[i]=1}
  const autre=(i,l)=>{const p=at0(i,l);return near0(p[0],p[2],2,q=>Math.abs(q-i)>20&&S[q].p.y>p[1]-5&&S[q].p.y<p[1]+5)[1]<HALF+1};
  /** bande qui suit la route de i0 à i1. brut : sans écart aux bifurcations ni coupure */
  const ribbon=(prof,i0,i1,uvs,vk=1,brut)=>{const P=[],U=[],I=[],k=prof.length,f=brut?at0:at;for(let i=i0;i<=i1;i++){prof.forEach(([l,h],j)=>{P.push(...(dead[i%N]?at0:f)(i%N,l,h));U.push(uvs?uvs[j]:j/(k-1),i*step*vk)});if(i<i1&&(brut||!dead[i%N]||bout[i%N]))for(let j=0;j<k-1;j++){if(!brut&&dead[i%N]&&[i,i+1].some(q=>autre(q%N,prof[j][0])||autre(q%N,prof[j+1][0])))continue;if(!brut&&[i,i+1].some(q=>{const h=Math.max(prof[j][1],prof[j+1][1]);return barre(q,prof[j][0],h)||barre(q,prof[j+1][0],h)}))continue;if(!brut&&i<M&&(coupe(i,prof[j][0])||coupe(i,prof[j+1][0])))continue;const a=(i-i0)*k+j;I.push(a,a+1,a+k,a+1,a+k+1,a+k)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
  const RL=HALF+4.4,rail=[[],[]],SZ=d.SZ||1000;c={G,S,N,M,step,len,at,at0,near,nearT,gene,BR,ext,dead,nx,rnd,n,tex,LM,lit,low:opt.low,HALF,ribbon,run,d,sun,RL,rail,SZ,time,fx:m=>m};
  if(X?.fx)c.fx=(m,k)=>X.fx(m,k,c);
  // un « pont » n'en est un que là où il domine vraiment le terrain
  {const sol0=(x,z)=>{const h=d.h(x,z,n),[b,m]=near0(x,z,4,i=>!S[i].pont);return b<0?h:lerp(S[b].p.y-.2,h,sm(11,d.fondu||62,m))},w=(i,j)=>nx(i,j),vrai=new Uint8Array(N);
    for(let i=0;i<N;i++)if(S[i].pont&&!dead[i])vrai[i]=S[i].p.y>sol0(S[i].p.x,S[i].p.z)+2.2?1:0;
    for(let i=0;i<N;i++)if(S[i].pont&&!dead[i]){let k=0;for(let j=-5;j<=5;j++)k+=vrai[w(i,j)];S[i].pv=k>5}for(const o of S)o.pont=!!o.pv}
  c.pont=S.map(o=>o.pont?1:0);
  /** ponts : tronçons sans bas-côté */
  const PR=X?.prep?.(c)||{},span=new Uint8Array(N);for(const[a,b]of PR.spans||[])for(let i=a;i<=b;i++)span[((i%N)+N)%N]=1;for(let i=0;i<N;i++)if(c.pont[i])span[i]=1;c.span=span;c.prep=PR;
  // ---- relief
  const Q=d.Q?d.Q[opt.low?0:1]:opt.low?170:220,st=SZ/Q,hs=new Float32Array((Q+1)**2),ds=new Float32Array((Q+1)**2);
  const base=(x,z)=>{const h=d.h(x,z,n),[A,w,f]=d.collines||[0];if(!A)return h;const q=n(x/w+31,z/w+17),r=1-Math.abs(n(x/w*.6+5,z/w*.6+71)*2-1);return h+A*((q-.42)*1.5+r*r*.9)*(f?.(x,z)??1)};
  // sous un pont, le terrain se creuse en vallon : il ne touche jamais le tablier
  const vide=new Float32Array(N);for(let i=0;i<N;i++)if(c.pont[i]){let e=0;while(e<16&&c.pont[nx(i,e)]&&c.pont[nx(i,-e)])e++;vide[i]=.4+Math.min(5.5,e*step*.32)}
  const creux=(x,z,h)=>{const[b,m]=near0(x,z,2,i=>c.pont[i]);return b<0||m>34?h:Math.min(h,S[b].p.y-vide[b]+sm(HALF+4,34,m)*16)};
  if(!d.vide)for(let j=0;j<=Q;j++)for(let i=0;i<=Q;i++){const x=-SZ/2+i*st,z=-SZ/2+j*st;let h=base(x,z);const[b,m]=nearT(x,z,4);if(b>=0){const o=S[b],lat=(x-o.p.x)*o.l.x+(z-o.p.z)*o.l.z,rh=o.p.y-.16+Math.max(-9,Math.min(9,lat))*Math.sin(o.bank)-(m<7.5?.25:0);h=PR.h?PR.h(x,z,m,b,rh,h):lerp(rh,h,sm(11,d.fondu||62,m))}else if(PR.h)h=PR.h(x,z,1e9,-1,0,h);{const y=creux(x,z,h);if(y<h){const[g,m]=nearT(x,z,2);h=g<0?y:lerp(h,y,sm(HALF+1.5,HALF+12,m))}}hs[j*(Q+1)+i]=h;ds[j*(Q+1)+i]=b<0?99:m}
  const hAt=c.hAt=d.vide?()=>-999:(x,z)=>{const u=Math.min(Q-.001,Math.max(0,(x+SZ/2)/st)),v=Math.min(Q-.001,Math.max(0,(z+SZ/2)/st)),i=u|0,j=v|0,a=u-i,b=v-j,W=Q+1,k=j*W+i;return a+b<1?hs[k]+(hs[k+1]-hs[k])*a+(hs[k+W]-hs[k])*b:hs[k+W+1]+(hs[k+W]-hs[k+W+1])*(1-a)+(hs[k+1]-hs[k+W+1])*(1-b)};
  const tg=new T.BufferGeometry(),pos=new Float32Array((Q+1)**2*3),idx=[];for(let j=0;j<=Q;j++)for(let i=0;i<=Q;i++){const k=j*(Q+1)+i;pos.set([-SZ/2+i*st,hs[k],-SZ/2+j*st],k*3);if(i<Q&&j<Q)idx.push(k,k+Q+1,k+1,k+1,k+Q+1,k+Q+2)}
  tg.setAttribute('position',new T.BufferAttribute(pos,3));tg.setAttribute('rd',new T.BufferAttribute(ds,1));tg.setIndex(idx);tg.computeVertexNormals();
  const[tG,tR,tV,tA,tE]=await Promise.all([tex(d.ground),tex(d.rock),tex(d.bord||'gravier'),tex(d.route?.map||'route'),tex('ecorce')]);
  const tm=new T.MeshStandardMaterial({roughness:.95});
  tm.onBeforeCompile=s=>{Object.assign(s.uniforms,{tG:{value:tG},tR:{value:tR},tV:{value:tV},snow:{value:d.snow||1e4},uT:time});
    s.vertexShader='attribute float rd;varying float vR;varying vec3 vW,vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rd;vW=position;vN=normal;');
    s.fragmentShader='varying float vR;varying vec3 vW,vN;uniform sampler2D tG,tR,tV;uniform float snow,uT;float hh(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n#define H(a) fract(sin(dot(a,vec2(12.98,78.2)))*43758.5)\nreturn mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec3 N=normalize(vN);vec2 p=vW.xz;float dst=length(vViewPosition),fr=smoothstep(18.,90.,dst);
      float m1=hh(p*.035),m2=hh(p*.13+7.);
      vec3 g=mix(texture2D(tG,p*.28).rgb,texture2D(tG,p*.043+.3).rgb,.35+.45*fr);g*=.72+.5*m1+.22*m2;
      vec2 ru=abs(N.x)>abs(N.z)?vW.zy:vW.xy;vec3 r=mix(texture2D(tR,ru*${d.rk||'.085'}).rgb,texture2D(tR,ru*.021).rgb,.35+.35*fr)*(.8+.35*m2);
      vec3 v=texture2D(tV,p*.4).rgb*.85;float sl=1.-N.y;
      float k=smoothstep(.13,.28,sl+m2*.1-.05);vec3 c=mix(g,r,k);
      c=mix(c,v*mix(vec3(1.),g*2.2,.35),1.-smoothstep(7.6,10.6,vR+m2*2.2));
      ${d.glsl||''}${d.fin||''}
      c=mix(c,vec3(.93,.95,1.),smoothstep(snow,snow+26.,vW.y+m1*40.)*(1.-smoothstep(.3,.5,sl)));
      diffuseColor.rgb*=c;`)};
  if(X)c.fx(tm,'sol');if(TK){tm.color.set(0x5a5668);wet(lit(tm,LM,1.6),MI,d.blanc?.12:.5)}
  const terr=new T.Mesh(tg,tm);terr.userData.mou=1;terr.receiveShadow=true;if(!d.vide)G.add(terr);
  // ---- rubans : route, bas-côtés, bordures
  const v3=a=>`vec3(${a.map(q=>q.toFixed(3)).join()})`,D=d.route,RT=D&&(D.code||`vec3 a=texture2D(tA,vec2(x,y)*${(D.k||.24).toFixed(3)}).rgb,b=texture2D(tA,vec2(x*.05+.2,y*.013)).rgb;vec3 c=a*mix(1.,dot(b,vec3(.7)),.55)*${v3(D.teinte||[1,1,1])};
     float rub=exp(-pow((ax-1.3)/.6,2.));c*=1.-${(D.trace??.16).toFixed(2)}*rub*(.6+.8*b.g);${D.sol||''}
     float wear=.66+.34*smoothstep(.25,.45,a.r+b.g*.2);float ln=smoothstep(${(HALF-.42).toFixed(2)}-wx,${(HALF-.42).toFixed(2)}+wx,ax)*(1.-smoothstep(${(HALF-.22).toFixed(2)}-wx,${(HALF-.22).toFixed(2)}+wx,ax));c=mix(c,vec3(.84,.82,.78),ln*wear*${(D.bande??1).toFixed(2)});
     ${D.tirets?`float ds=(1.-smoothstep(.09-wx,.09+wx,ax))*step(fract(y/9.),.36)*(1.-smoothstep(60.,200.,wy*300.));c=mix(c,${v3(D.tirets)},ds*wear);`:''}`);
  const route=()=>{const rm=new T.MeshStandardMaterial({roughness:.82,side:T.DoubleSide});
  rm.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA:{value:tA},len:{value:len}});s.vertexShader='varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvU=uv;');
    s.fragmentShader='varying vec2 vU;uniform sampler2D tA;uniform float len;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     float x=(vU.x-.5)*${(HALF*2+.6).toFixed(1)},y=vU.y,ax=abs(x),wx=fwidth(x)+.01,wy=fwidth(y);${RT?RT:`vec3 a=texture2D(tA,vec2(x,y)*.24).rgb,b=texture2D(tA,vec2(x*.05+.2,y*.013)).rgb;vec3 c=a*(.45+b*1.35);
     float rub=exp(-pow((ax-1.1)/.55,2.));c*=1.-.2*rub;
     float patchy=step(.93,fract(sin(floor(y/9.)*91.7)*437.5));c*=1.-.14*patchy*step(0.,x*sin(floor(y/9.)*7.));
     float ln=smoothstep(${(HALF-.42).toFixed(2)}-wx,${(HALF-.42).toFixed(2)}+wx,ax)*(1.-smoothstep(${(HALF-.24).toFixed(2)}-wx,${(HALF-.24).toFixed(2)}+wx,ax));
     float ds=(1.-smoothstep(.07-wx,.07+wx,ax))*step(fract(y/9.),.36);
     float wear=.62+.38*smoothstep(.25,.45,a.r+b.g*.2);c=mix(c,vec3(.82,.82,.79),max(ln,ds*(1.-smoothstep(60.,200.,wy*300.)))*wear);`}
     float sy=y<len*.5?y:y-len;if(sy>-1.&&sy<1.){float q=mod(floor((x+50.)*1.0)+floor((sy+1.)),2.);c=mix(vec3(.04),vec3(.88),q);}
     for(int i=0;i<${d.grille??4};i++){float gy=-7.-float(i)*8.,gx=mod(float(i),2.)<.5?2.4:-2.4;vec2 e=vec2(x-gx,sy-gy);if(abs(e.x)<1.35&&e.y>-.0&&e.y<4.8&&(abs(e.x)>1.2||e.y>4.65))c=vec3(.85);}
     diffuseColor.rgb*=c;`)};rm.userData.sol='route';if(X)c.fx(rm,'route');if(TK)wet(lit(rm,LM,1.5),MI,d.blanc?.3:1.15);return rm};
  const rm=route(),PRF=[[HALF+.3,0],[0,.03],[-HALF-.3,0]],road=new T.Mesh(ribbon(PRF,0,M,[1,.5,0],1,1),rm);road.receiveShadow=true;G.add(road);
  if(BR.length){const m=route();m.polygonOffset=true;m.polygonOffsetFactor=1.5;m.polygonOffsetUnits=3;const r=new T.Mesh(T.mergeGeometries(BR.map(b=>ribbon(PRF.map(([l,h])=>[l,h-.008]),b.of,b.of+b.nb,[1,.5,0],1,1))),m);r.receiveShadow=true;G.add(r)}
  const sd_=TK||d.plat?-.03:-.42,cont=run(i=>!span[i]),SHG=cont.flatMap(([a,b])=>[ribbon([[HALF+4.2,sd_],[HALF+.28,-.01]],a,b),ribbon([[-HALF-.28,-.01],[-HALF-4.2,sd_]],a,b)]);
  if(!d.vide){const sh=new T.Mesh(T.mergeGeometries(SHG),new T.MeshStandardMaterial({map:tV.clone(),roughness:1,color:d.bordC||0xb4ab97,side:T.DoubleSide}));sh.material.map.repeat.set(1.5,.35);sh.receiveShadow=true;sh.userData.mou=1;if(X)c.fx(sh.material,'bord');if(TK){sh.material.color.set(0x4c4858);wet(lit(sh.material,LM,1.8),MI,d.blanc?.12:.6)}G.add(sh)}
  // vibreurs rouges et blancs dans les virages serrés
  const kc=document.createElement('canvas');kc.width=8;kc.height=64;const kx=kc.getContext('2d');kx.fillStyle='#e9e6df';kx.fillRect(0,0,8,64);kx.fillStyle=d.vibreur||'#b3191f';kx.fillRect(0,0,8,32);const kt=new T.CanvasTexture(kc);kt.wrapS=kt.wrapT=T.RepeatWrapping;kt.colorSpace=T.SRGBColorSpace;kt.anisotropy=8;
  const KG=[];for(const[a,b]of run(i=>d.vibreurs===2||Math.max(...[-6,0,6].map(j=>Math.abs(S[(i+j+N)%N].k)))>.014)){KG.push(ribbon([[HALF+1.15,.0],[HALF+.6,.09],[HALF+.02,.025]],a,b,null,.42),ribbon([[-HALF-.02,.025],[-HALF-.6,.09],[-HALF-1.15,0]],a,b,null,.42))}
  if(KG.length&&d.vibreurs!==0){const k=new T.Mesh(T.mergeGeometries(KG),new T.MeshStandardMaterial({map:kt,roughness:TK?.35:.7,side:T.DoubleSide}));k.userData.mou=1;if(TK)lit(k.material,LM,1.5,0,.1);if(X)c.fx(k.material,'vibreur');k.receiveShadow=true;G.add(k)}
  // glissières : extérieur des virages et bords de ravin
  const GG=[],posts=[];if(d.rails!==0)for(const sd of[1,-1]){for(const[a,b]of run(i=>{const o=S[i],e=at(i,sd*(HALF+22));return span[i]?0:hAt(e[0],e[2])<o.p.y-3.5||Math.max(...[-10,-5,0,5,10].map(j=>-S[(i+j+N)%N].k*sd))>.011})){const L=sd*RL,y=-.42;GG.push(ribbon([[L,y+.84],[L-sd*.07,y+.78],[L-sd*.01,y+.68],[L-sd*.07,y+.58],[L,y+.52]],a,b));for(let i=a;i<=b;i+=2){const p=at(i%N,L+sd*.08,y);if(!gene(p[0],p[2],.5,p[1]))posts.push([i%N,L+sd*.08,y])};for(let i=a;i<b;i++)rail[sd>0?0:1][i%N]=1}}
  if(GG.length&&!NT&&d.rails!==2){const m=new T.Mesh(T.mergeGeometries(GG),new T.MeshStandardMaterial({color:d.railC||0xb4b8ba,metalness:.8,roughness:.42,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;G.add(m);
    const pm=new T.InstancedMesh(new T.BoxGeometry(.09,1.1,.12).translate(0,.25,0),new T.MeshStandardMaterial({color:0x8b8e90,metalness:.7,roughness:.5}),posts.length),o=new T.Object3D();posts.forEach(([i,l,y],q)=>{const p=at(i,l,y);o.position.set(...p);o.rotation.y=Math.atan2(S[i].t.x,S[i].t.z);o.updateMatrix();pm.setMatrixAt(q,o.matrix)});pm.castShadow=true;G.add(pm)}
  // chevrons des virages serrés
  const cv=document.createElement('canvas');cv.width=128;cv.height=128;const cx=cv.getContext('2d');cx.fillStyle=d.chev?.[0]||(NT?'#1c0838':'#14365f');cx.fillRect(0,0,128,128);cx.fillStyle=d.chev?.[1]||(NT?'#ff5fd8':'#f4f4ef');cx.beginPath();cx.moveTo(28,12);cx.lineTo(66,12);cx.lineTo(106,64);cx.lineTo(66,116);cx.lineTo(28,116);cx.lineTo(68,64);cx.fill();const ct=new T.CanvasTexture(cv);ct.colorSpace=T.SRGBColorSpace;
  const sg=[];for(const[a,b]of run(i=>Math.abs(S[i].k)>.021))for(let i=a;i<b;i+=5)sg.push([i,S[i].k>0?-1:1]);
  const bm=NT?new T.MeshBasicMaterial({map:ct,color:0xffffff}):new T.MeshStandardMaterial({map:ct,roughness:.5}),bk=new T.MeshStandardMaterial({color:0x777b7e,roughness:.5});
  for(const[i,sd]of sg){if(span[i])continue;const e=at(i,sd*(HALF+(d.chevL||(TK?4:5.6))),TK?2:d.chevY??-.4);if(gene(e[0],e[2],1.3,e[1]))continue;const g=new T.Mesh(new T.BoxGeometry(1.1,1.1,.05),[bk,bk,bk,bk,bm,bk]);g.position.set(e[0],e[1]+1.35,e[2]);const o=S[(i-7+N)%N].p;g.lookAt(o.x,g.position.y,o.z);if(sd<0)g.rotateZ(Math.PI);g.castShadow=true;G.add(g);const q=new T.Mesh(new T.CylinderGeometry(.04,.04,1.6,6),bk);q.position.set(e[0],e[1]+.5,e[2]);G.add(q)}
  await ouvrages(c,{sig:d.br,lit,LM});
  // portique de départ et panneaux
  const sign=(txt,w,h,bg,fg)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,1024,c.height);x.fillStyle=fg;let z=c.height*.62;x.font=`italic 800 ${z}px "Saira Condensed",sans-serif`;const q=x.measureText(txt).width;if(q>940){z*=940/q;x.font=`italic 800 ${z}px "Saira Condensed",sans-serif`}x.textAlign='center';x.textBaseline='middle';x.fillText(txt,512,c.height*.54);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return d.lm?new T.MeshBasicMaterial({map:t}):new T.MeshStandardMaterial({map:t,roughness:.55})};
  if(!TK&&d.portique!==0){const pq=d.portique||{},g=new T.Group(),mt=new T.MeshStandardMaterial({color:pq.c||0xd8dadb,metalness:pq.m??.6,roughness:.4}),W=HALF+(pq.w||2.6);for(const s of[-1,1])for(const[a,b]of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]]){const p=new T.Mesh(new T.CylinderGeometry(.07,.07,7.6,8),mt);p.position.set(s*W+a,3.3,b);g.add(p)}
    for(const s of[-1,1])for(let i=0;i<8;i++)for(const z of[-.3,.3]){const p=new T.Mesh(new T.CylinderGeometry(.035,.035,1.05,6),mt);p.position.set(s*W,.3+i*.86,z);p.rotation.z=i%2?.75:-.75;g.add(p)}
    const f=sign('DÉPART  •  ARRIVÉE',W*2+1,1.5,pq.bg||'#d11b52',pq.fg||'#ffffff'),p=new T.Mesh(new T.BoxGeometry(W*2+1,1.5,.7),[mt,mt,mt,mt,f,f]);p.position.y=6.4;g.add(p);const o=S[0];g.position.copy(o.p);g.rotation.y=Math.atan2(o.t.x,o.t.z);g.traverse(m=>m.castShadow=!!m.isMesh);G.add(g)}
  const AD=[['TURBO','#1b1b1f','#ffd21f'],['PLEINS GAZ','#ffffff','#d11b52'],['GARAGE 3D','#1450c8','#ffffff'],['DRIFT','#ff7a1a','#1b1b1f']];
  {const straights=NT||X?[]:run(i=>Math.abs(S[i].k)<.004);let q=0;for(const[a,b]of straights)for(let i=a+8;i<b-8;i+=26){const sd=q%2?1:-1,e=at(i,sd*(HALF+7.2),-.45);if(gene(e[0],e[2],4.2,e[1])){q++;continue}const A=AD[q%4],f=sign(A[0],7,1.3,A[1],A[2]),m=new T.Mesh(new T.BoxGeometry(7,1.3,.16),[bk,bk,bk,bk,f,f]);m.position.set(e[0],Math.max(e[1],hAt(e[0],e[2]))+.8,e[2]);m.rotation.y=Math.atan2(S[i].l.x*-sd,S[i].l.z*-sd)-sd*.35;m.castShadow=true;G.add(m);if(++q>13)break}}
  // ---- végétation et rochers
  const O=new T.Object3D(),spots=(n,min,max,ok)=>{const L=[];let g=0;while(L.length<n&&g++<n*30){const o=S[Math.floor(rnd()*N)],sd=rnd()<.5?-1:1,l=sd*(min+(max-min)*rnd()**1.7),x=o.p.x+o.l.x*l,z=o.p.z+o.l.z*l;if(Math.abs(x)>SZ/2-9||Math.abs(z)>SZ/2-9)continue;const[,m]=near(x,z,4);if(m<min)continue;const y=hAt(x,z),sl=Math.hypot(hAt(x+2,z)-y,hAt(x,z+2)-y)/2;if(ok(y,sl))L.push([x,y,z])}return L};
  const inst=(g,m,L,f,cast=true)=>{if(!g||!L.length)return;const I=new T.InstancedMesh(g,m,L.length);L.forEach((p,i)=>{O.position.set(...p);O.rotation.set(0,(p[0]*13.7+p[2]*7.1)%6.28,0);const s=f(i,p);O.scale.set(s[0],s[1],s[2]??s[0]);if(s[3])O.rotation.set(s[3],s[4],s[5]);O.updateMatrix();I.setMatrixAt(i,O.matrix);const v=.8+.35*((Math.abs(p[0]*3.3+p[2]*1.7))%1);I.setColorAt(i,new T.Color(v,v*(.95+.1*((p[2]*9.1)%1)),v))});I.castShadow=cast;I.receiveShadow=true;I.computeBoundingSphere();G.add(I)};
  const q=opt.low?.6:1;
  for(const[k,cnt]of d.trees){
    if(k==='cactus'){const m=new T.MeshStandardMaterial({color:0x55703f,roughness:.85}),A=[new T.CapsuleGeometry(.24,2.9,5,12).translate(0,1.6,0)];for(const[s,h,l]of[[1,1.5,1.1],[-1,1.1,.8]]){A.push(new T.CapsuleGeometry(.15,.5,4,10).rotateZ(1.57).translate(s*.5,h,0),new T.CapsuleGeometry(.15,l,4,10).translate(s*.82,h+l/2,0))}const g=T.mergeGeometries(A),P=g.attributes.position,Nn=g.attributes.normal;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i));const w=.985+.03*Math.cos(a*14);P.setX(i,P.getX(i)*w);P.setZ(i,P.getZ(i)*w)}inst(g,m,spots(cnt*q,HALF+7,120,(y,s)=>s<.35),i=>{const s=.7+rnd()*.8;return[s,s*(.8+rnd()*.5)]});continue}
    if(k==='rocher'){const g=new T.IcosahedronGeometry(1,3),P=g.attributes.position,v=new T.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const w=.72+.55*n(v.x*1.3+4,v.y*1.3+v.z*1.7+4);P.setXYZ(i,v.x*w,v.y*w*.8,v.z*w)}g.computeVertexNormals();inst(g,new T.MeshStandardMaterial({map:tR,roughness:.95}),spots(cnt*q,HALF+7,110,()=>true),()=>{const s=.4+rnd()**3*3.4;return[s,s*(.6+rnd()*.5),s*(.7+rnd()*.6)]});continue}
    const im=k==='touffe'?'pin':k==='buisson'?(id==='foret'?'automne':'feuilles'):k,ti=await tex(im,'webp',false),tg2=treeGeo(k,rnd);
    const lm=new T.MeshStandardMaterial({map:ti,alphaTest:.42,side:T.DoubleSide,roughness:.9,color:k==='touffe'?0xd9b98a:0xffffff});
    lm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};
    const L=spots(Math.round(cnt*q),HALF+(k==='buisson'||k==='touffe'?6:8.5),k==='sapin'?230:k==='buisson'||k==='touffe'?45:150,(y,s)=>s<.75&&(!d.sea||y>3)&&(!d.snow||y<d.snow)),sc=L.map(()=>.72+rnd()*.6);
    inst(tg2.leaf,lm,L,i=>[sc[i],sc[i]]);inst(tg2.trunk,new T.MeshStandardMaterial({map:tE,roughness:1}),L,i=>[sc[i],sc[i]])}
  const JG=X?await X.build(c):TK?await buildTokyo({...c,W:MI,Y:4}):null;if(MI)MI.y=4.01;
  // ---- montagnes lointaines
  if(d.monts!==0){const P=[],I=[],R=60;for(let i=0;i<=R;i++){const a=i/R*6.2832,r=780,x=Math.cos(a)*r,z=Math.sin(a)*r,h=(40+150*n(Math.cos(a)*3+8,Math.sin(a)*3+8))*(d.montsH||(id==='foret'?1.5:.9))*(d.montsF?.(x,z)??1);P.push(x,-30,z,x*1.05,h*.62,z*1.05,x*1.2,h,z*1.2);if(i<R){const b=i*3;I.push(b,b+1,b+3,b+1,b+4,b+3,b+1,b+2,b+4,b+2,b+5,b+4)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:d.monts||(id==='foret'?0x6b7568:0x100c22),roughness:1,side:T.DoubleSide}));G.add(m)}
  const sk=JG?.sky||sky(d,sun);sk.frustumCulled=false;sk.renderOrder=-10;if(TK)sk.layers.enable(1);G.add(sk);
  const MT=meteo(c,G);
  const hemi=new T.HemisphereLight(...d.hemi),light=new T.DirectionalLight(d.sunC,d.sunI);hemi.intensity*=.55;G.add(hemi,light,light.target);if(TK){hemi.layers.enable(1);light.layers.enable(1)}
  light.castShadow=true;light.shadow.mapSize.set(opt.low?1024:2048,opt.low?1024:2048);Object.assign(light.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:260});light.shadow.bias=-.0006;light.shadow.normalBias=.04;
    /** hauteur et inclinaison du sol sous un point */
  const ground=(x,z,hint)=>{let b=hint,m=1e9;if(hint==null)[b]=near0(x,z,3);else{const D=(i,k)=>{const e=(S[i].p.x-x)**2+(S[i].p.z-z)**2;if(e<m-k){m=e;b=i}};for(let j=-6;j<=6;j++)D(nx(hint,j),0);
      // à une bifurcation, on passe sur la voie la plus proche
      const q=lnk[b];if(q!=null)for(let j=-6;j<=6;j++)D(nx(q,j),.6)}
    const o=S[b],dx=x-o.p.x,dz=z-o.p.z,al=(dx*o.t.x+dz*o.t.z)/(o.t.x**2+o.t.z**2),lat=dx*o.l.x+dz*o.l.z,ah=o.p.y+al*o.t.y,e=Math.abs(lat)-HALF-.3;
    let y=ah+lat*Math.sin(o.bank)+(e<0?.03*(1-Math.abs(lat)/(HALF+.3)):0);if(e>0&&(d.flat||d.plat||span[b]||(lnk[b]!=null&&(b>=M||ext[lat>0?0:1][b]>0))))y=d.flat&&!TK?ah:y;else if(e>0){const sh=y-Math.min(e,3.9)/3.9*.41;y=e<3.9?sh:Math.max(hAt(x,z),sh-(e-3.9)*.5)}return{i:b,al,lat,y,o,off:e>0}};
  // limite de circulation de chaque côté
  const lim=[1,-1].map((sd,q)=>Float32Array.from({length:N},(_,i)=>S[i].tun?HALF+2:c.pont[i]?HALF+.75:PR.lim?.(i,sd)??(d.wall?d.wall-1.1:rail[q][i]?RL-1.12:HALF+11)));
  for(const b of BR){const ou=(i,q)=>{const p=S[i].p,m=near0(p.x,p.z,2,j=>j<M)[1];lim[q][i]=Math.max(lim[q][i],m+HALF+2.4)};
    for(let i=0;i<M;i++)for(const q of[0,1])if(ext[q][i]>0)lim[q][i]=ext[q][i]+HALF+2.4;
    // la voie secondaire est ouverte du côté de la route principale
    for(let j=0;j<=b.nb;j++)if(j<=b.za)ou(b.of+j,b.s0?0:1);else if(j>=b.zb)ou(b.of+j,b.s1?0:1);
    // juste après la séparation : chacun reste de son côté
    for(const[j0,sg,q]of[[b.za,1,b.s0],[b.zb,-1,b.s1]])for(let e=0;e<45;e++){const j=j0+e*sg;if(j<=0||j>=b.nb)break;const p=S[b.of+j].p,[mi,m]=near0(p.x,p.z,2,i=>i<M);if(mi<0||Math.abs(S[mi].p.y-p.y)>4)continue;const v=Math.max(HALF+.8,m/2);if(e){lim[q?0:1][b.of+j]=Math.min(lim[q?0:1][b.of+j],v);if(!(ext[q][mi]>0))lim[q][mi]=Math.min(lim[q][mi],v)}}}
  const K={id,def:d,group:G,span,HALF,S,N,M,BR,nx,at0,lnk,ext,dead,step,len,sun,light,lim,monde:JG,meteo:MT,time,LM,hemi,sky:sk,at,ground,rail,RL,hAt,dispose(){MI?.rt.dispose();LM?.t.dispose();G.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh||o.isLight)o.dispose();for(const m of[].concat(o.material||[])){for(const k in m)if(m[k]?.isTexture)m[k].dispose();for(const k in m.uniforms||{})if(m.uniforms[k]?.value?.isTexture)m.uniforms[k].value.dispose();m.dispose()}});light.dispose();for(const k in tcache)tcache[k].then(t=>t.dispose())},
    /** le décor ne bouge pas : inutile de recalculer la place de chaque objet à chaque image */
    figer(){G.updateMatrixWorld(true);G.traverse(o=>{if(o!==G&&o!==sk&&!o.isLight&&o!==light.target)o.matrixAutoUpdate=false})}};
  K.solide=collisions(K,d.flat||d.plat,globalThis.__audit);return K}
