// Boîte à outils des décors : pièces réutilisables, regroupement par secteurs, eau, cascades, guirlandes, rochers.
import * as T from './three.js';
import {halos} from './jungle.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const lin=(h,k=1)=>{const c=new T.Color(h);return[c.r*k,c.g*k,c.b*k]};
/** distance à une ligne brisée : [distance, avancement en mètres] */
export function toLine(P){const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return(x,z)=>{let m=1e18,s=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1),e=(x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2;if(e<m){m=e;s=L[i-1]+(L[i]-L[i-1])*t}}return[Math.sqrt(m),s]}}
export const smooth=(P,n=60)=>new T.CatmullRomCurve3(P.map(p=>V(p[0],0,p[1]))).getSpacedPoints(n).map(p=>[p.x,p.z]);
/** coordonnées d'image selon la pente des faces, en mètres */
export function uvw(g,s=.4){g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),h=Math.hypot(nx,nz),x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(h<.25){u[i*2]=x*s;u[i*2+1]=z*s}else{u[i*2]=(x*nz-z*nx)/h*s;u[i*2+1]=(h>.99?y:y/h)*s}}
  g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
export const uvs=(g,a,b)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*a,u.getY(i)*b);return g};
export const box=(w,h,d,x=0,y=0,z=0,s=.4)=>{const g=uvw(new T.BoxGeometry(w,h,d),s);if(h<.8&&Math.max(w,d)>h*2.5&&Math.min(w,d)<1.2){const u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++)if(Math.abs(n.getY(i))<.5||w>d)u.setXY(i,u.getY(i),u.getX(i))}return g.translate(x,y,z)};
export const cyl=(a,b,h,x=0,y=0,z=0,n=8,su=1,sv=1)=>uvs(new T.CylinderGeometry(a,b,h,n),su,sv).translate(x,y+h/2,z);
const between=(g,a,b)=>g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
export const bar=(a,b,r,n=6,r2=r)=>between(new T.CylinderGeometry(r2,r,a.distanceTo(b),n),a,b);
export const plank=(a,b,w,h,s=.4)=>between(uvw(new T.BoxGeometry(w,a.distanceTo(b),h),s),a,b);
/** anneaux le long d'un chemin */
export function loft(P,rad,seg,uk=1,vk=.28){const n=P.length,p=[],u=[],I=[];let s=0;const X=V(1,0,0),up=V(),a=V(),b=V();
  for(let i=0;i<n;i++){up.subVectors(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]).normalize();a.copy(Math.abs(up.x)>.9?V(0,0,1):X).cross(up).normalize();b.crossVectors(up,a);if(i)s+=P[i].distanceTo(P[i-1]);
    for(let j=0;j<=seg;j++){const q=j/seg*PI*2,r=rad(i/(n-1),q,P[i]),c=Math.cos(q)*r,d=Math.sin(q)*r;p.push(P[i].x+a.x*c+b.x*d,P[i].y+a.y*c+b.y*d,P[i].z+a.z*c+b.z*d);u.push(j/seg*uk,s*vk)}
    if(i)for(let j=0;j<seg;j++){const k=(i-1)*(seg+1)+j;I.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1)}}
  return geo(p,u,I)}
export function geo(p,u,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(u)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(I)g.setIndex(I);g.computeVertexNormals();return g}
export function rockGeo(n,seed,det=2,flat=.72,s=.5){const g=new T.IcosahedronGeometry(1,det),P=g.attributes.position,v=V();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const w=.7+.6*n(v.x*1.2+seed*3.7+9,v.y*1.2+v.z*1.6+seed)+.14*n(v.x*4+seed,v.z*4+v.y*3);P.setXYZ(i,v.x*w,v.y*w*flat,v.z*w)}
  const u=g.attributes.uv;for(let i=0;i<P.count;i++)u.setXY(i,(P.getX(i)+P.getZ(i)*.6)*s,(P.getY(i)*1.2+P.getZ(i)*.5)*s);g.computeVertexNormals();return g}
/** couleur par point */
export const paint=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*3),v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);a.set(typeof f==='function'?f(v,i):f,i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const norm=(g,c)=>{if(typeof c==='string')c=lin(c);const n=g.attributes.position.count;if(!g.index){const I=new Uint32Array(n);for(let i=0;i<n;i++)I[i]=i;g.setIndex(new T.BufferAttribute(I,1))}
  if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));if(c||!g.attributes.color)paint(g,c||[1,1,1]);
  for(const k in g.attributes)if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);return g};
/** modèle : liste de morceaux (matière, forme, couleur) */
export const prefab=()=>{const f=(m,g,c)=>{f.L.push([m,norm(g,c)]);return f};f.L=[];return f};
export const NOISE='float hN(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float nN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+vec2(1,1)),f.x),f.y);}\n';
export function kit(c,R=260){const{G,rnd,near,hAt,S,N,at,low,HALF}=c,far=[],bags=new Map(),mats={},O=new T.Object3D(),halo=[],px={value:700},time=c.time;let tk=0;
  const std=o=>c.fx(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,...o}),'objet');
  const K={px,time,mats,far,halo,std,q:low?.65:1,
    mat(k,m,cast=true){m.userData.cast=cast;mats[k]=m;return m},
    add(p,s,col,k=1){if(p[1]>-300)halo.push([p[0],p[1],p[2],s,col[0]*k,col[1]*k,col[2]*k])},
    /** pièce unique, fondue avec ses voisines */
    put(m,g,col){norm(g,col);g.computeBoundingSphere();const o=g.boundingSphere.center;if(!(o.y>-300)){g.dispose();return}const k=m+'|'+Math.floor(o.x/110)+'|'+Math.floor(o.z/110);(bags.get(k)||bags.set(k,[]).get(k)).push(g)},
    /** modèle posé une seule fois */
    set(p,M){for(const[m,g]of p.L)K.put(m,g.clone().applyMatrix4(M))},
    flush(){for(const[k,A]of bags){const m=mats[k.split('|')[0]],g=T.mergeGeometries(A),o=new T.Mesh(g,m);A.forEach(a=>a.dispose());o.castShadow=m.userData.cast;o.receiveShadow=true;g.computeBoundingSphere();G.add(o);far.push([o,g.boundingSphere])}bags.clear();if(halo.length)halos(G,halo,px,c.haze||.004)},
    /** o : [x,y,z, rotation, taille, tangage, roulis, [r,g,b], [sx,sy,sz]] */
    inst(g,m,L,cast=true,sect=180){const M=new Map();for(const o of L){if(!(o[1]>-300))continue;const k=Math.floor(o[0]/sect)+'/'+Math.floor(o[2]/sect);(M.get(k)||M.set(k,[]).get(k)).push(o)}
      for(const A of M.values()){const I=new T.InstancedMesh(g,m,A.length);A.forEach((o,i)=>{O.position.set(o[0],o[1],o[2]);O.rotation.set(o[5]||0,o[3]||0,o[6]||0,'YXZ');const s=o[4]??1;O.scale.setScalar(s);if(o[8])O.scale.set(s*o[8][0],s*o[8][1],s*o[8][2]);O.updateMatrix();I.setMatrixAt(i,O.matrix);if(o[7])I.setColorAt(i,new T.Color(...o[7]))});
        I.castShadow=cast;I.receiveShadow=true;I.computeBoundingSphere();G.add(I);/* petits objets : inutile de les dessiner de très loin */if(low){g.boundingSphere||g.computeBoundingSphere();const s=Math.max(...A.map(o=>(o[4]??1)*(o[8]?Math.max(...o[8]):1)));I.userData.R=Math.max(110,Math.min(R,g.boundingSphere.radius*s*60))}far.push([I,I.boundingSphere])}},
    many(p,L,sect){if(!L.length)return;const M=new Map();for(const[m,g]of p.L)(M.get(m)||M.set(m,[]).get(m)).push(g);for(const[m,A]of M)K.inst(T.mergeGeometries(A),mats[m],L,mats[m].userData.cast,sect)},
    /** endroits au hasard le long de la piste, entre a et b mètres du bord */
    ring(cnt,a,b,pw,f,side=0){let k=0,g=0;cnt=Math.round(cnt*K.q);while(k<cnt&&g++<cnt*8){const i=Math.floor(rnd()*N),sd=side||(rnd()<.5?-1:1),l=HALF+a+(b-a)*rnd()**pw,p=at(i,sd*l);if(near(p[0],p[2],4)[1]<HALF+a-.3||Math.abs(p[0])>c.SZ/2-8||Math.abs(p[2])>c.SZ/2-8)continue;if(f(p[0],hAt(p[0],p[2]),p[2],i,sd,l)!==false)k++}},
    /** barrière : une pièce d'un mètre (le long de z) étirée entre deux points de la piste */
    along(p,R,lat,y=0,st=2,sect){const L=[];for(const[a,b]of R)for(let i=a;i<b;i+=st){const A=at(i,lat),B=at(i+st,lat),d=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);if(A[1]<-300||B[1]<-300||d>st*5||c.gene(A[0],A[2],.8,A[1])||c.gene(B[0],B[2],.8,B[1])||c.gene((A[0]+B[0])/2,(A[2]+B[2])/2,.8,A[1]))continue;L.push([A[0],A[1]+y,A[2],Math.atan2(B[0]-A[0],B[2]-A[2]),1,-Math.asin((B[1]-A[1])/d),0,null,[1,1,d]])}K.many(p,L,sect)},
    face:(i,sd)=>{const o=S[(i+N)%N];return Math.atan2(-o.l.x*sd,-o.l.z*sd)},dir:i=>{const o=S[(i+N)%N];return Math.atan2(o.t.x,o.t.z)},
    /** guirlande : fil, ampoules, lampions */
    string(a,b,sag,o={}){const L=a.distanceTo(b),P=[];if(a.y<-300||b.y<-300)return;const n=Math.max(4,Math.round(L/1.2));for(let i=0;i<=n;i++){const t=i/n;P.push(V(lerp(a.x,b.x,t),lerp(a.y,b.y,t)-sag*4*t*(1-t),lerp(a.z,b.z,t)))}
      const cv=new T.CatmullRomCurve3(P),m=Math.round(L/(o.every||.8)),C=o.cols||[lin('#ffd9a0',3)];K.put('flat',new T.TubeGeometry(cv,n,.018,3),[.05,.04,.035]);
      for(let i=1;i<m;i++){const p=cv.getPointAt(i/m),q=C[i%C.length];K.put('glow',new T.IcosahedronGeometry(o.r||.075,0).translate(p.x,p.y-.08,p.z),q);if(o.halo&&i%3===0)K.add([p.x,p.y,p.z],o.halo,q,.09)}
      for(let i=1;i<=(o.lamps||0);i++){const p=cv.getPointAt(i/(o.lamps+1));K.lantern(p.x,p.y-.1,p.z,o.ls||1,i%2?'rose':'or',o.lh)}},
    lantern(x,y,z,s=1,k='rose',h=.12){const C=k==='rose'?[2.2,.62,.72]:[2.5,1.35,.5],D=[.12,.07,.05];K.put('glow',new T.SphereGeometry(.2*s,9,6).scale(1,1.35,1).translate(x,y-.42*s,z),C);K.put('flat',cyl(.1*s,.12*s,.07*s,x,y-.17*s,z,7),D);K.put('flat',cyl(.12*s,.1*s,.07*s,x,y-.74*s,z,7),D);K.put('flat',cyl(.01,.01,.22,x,y-.12,z,3),D);if(h)K.add([x,y-.42*s,z],2.6*s,C,h)},
    tick(dt,p){time.value+=dt;if(--tk<0){tk=10;for(const[o,b]of far)o.visible=Math.hypot(b.center.x-p.x,b.center.z-p.z)<(o.userData.R||R)+b.radius}}};
  K.mat('flat',std({}));K.mat('glow',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),false);K.mat('metal',std({metalness:.85,roughness:.32}));return K}
/** eau. Mer : couleur selon la profondeur (attribut pf), écume au bord. Rivière (flow) : uv.x en travers, uv.y le long du courant, en mètres */
export function waterMat(time,o={}){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:o.rough??.1,metalness:0,transparent:true,side:T.DoubleSide,envMapIntensity:o.env??1});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:time,cS:{value:new T.Color(o.shallow||0x4fd0c4)},cD:{value:new T.Color(o.deep||0x0b5a78)}});
  s.vertexShader='attribute float pf;varying float vPf;varying vec3 vP;varying vec2 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPf=pf;vQ=uv;vP=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying float vPf;varying vec3 vP;varying vec2 vQ;uniform float uT;uniform vec3 cS,cD;float foamK;\n'+NOISE+(o.flow?'float wv(vec2 q){return nN(vec2(q.x*1.1,q.y*.42-uT*1.5))*1.3+nN(vec2(q.x*2.7+4.,q.y*1.2-uT*2.6))*.7+nN(vec2(q.x*6.,q.y*3.-uT*4.))*.22;}':'float wv(vec2 p){float s=0.;s+=sin(p.x*.21+p.y*.27+uT*.9);s+=sin(p.x*-.23+p.y*.41+uT*1.2)*.7;s+=sin(p.x*.83+p.y*.61+uT*1.7)*.32;s+=(nN(p*.9+uT*.5)-.5)*1.1;s+=(nN(p*2.3-uT*.8)-.5)*.5;return s;}')+'\n'+s.fragmentShader.replace('#include <color_fragment>',o.flow?`float ed=abs(vQ.x-.5)*2.;vec2 fq=vec2((vQ.x-.5)*${(o.w||9).toFixed(1)},vQ.y);foamK=smoothstep(.55,.9,nN(vec2(fq.x*1.6,fq.y*.5-uT*1.7))*.6+nN(vec2(fq.x*4.,fq.y*1.6-uT*3.1))*.4+ed*ed*.28);diffuseColor=vec4(mix(mix(cD,cS,ed*.7),vec3(.95),foamK*.8),${(o.alpha||.9).toFixed(2)});`
    :`float dp=max(0.,vPf),wob=nN(vP.xz*.12)*1.2+nN(vP.xz*.5+uT*.1)*.35;float ph=dp*1.15+wob-uT*.42;foamK=smoothstep(.78,.98,fract(ph))*smoothstep(3.4,.5,dp)*(.45+.75*nN(vP.xz*1.7+uT*.2));foamK=max(foamK,smoothstep(.42,.12,dp+.12*sin(uT*.8+vP.x*.08)+wob*.12)*.9);foamK*=.55+.6*nN(vP.xz*3.1);
     vec3 wc=mix(cS,cD,1.-exp(-dp*.24));wc*=.86+.28*nN(vP.xz*.03+3.);diffuseColor=vec4(mix(wc,vec3(1.),clamp(foamK,0.,1.)),clamp(smoothstep(0.,.35,dp)*(.52+dp*.2)+foamK*.6,0.,.97)*step(0.,vPf));`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.8,clamp(foamK,0.,1.));').replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   {float dd=length(vViewPosition),am=${(o.amp||.13).toFixed(3)}/(1.+dd*.012);vec2 e=vec2(.14,0.);vec2 q=${o.flow?'fq':'vP.xz'};vec3 wn=normalize(vec3((wv(q-e.xy)-wv(q+e.xy))*am/.28,1.,(wv(q-e.yx)-wv(q+e.yx))*am/.28));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)};return m}
/** cascade : nappe blanche qui défile ; uv.y en mètres vers le bas */
export const fallMat=(time,tint=[1,1,1],k=1)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,uniforms:{uT:time,ti:{value:V(...tint)}},vertexShader:'varying vec2 vQ;varying float vD;void main(){vQ=uv;vec4 p=modelViewMatrix*vec4(position,1.);vD=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec2 vQ;varying float vD;uniform float uT;uniform vec3 ti;'+NOISE+`void main(){float x=vQ.x,y=vQ.y;float a=nN(vec2(x*9.,y*.35-uT*2.3))*.6+nN(vec2(x*23.,y*.8-uT*4.1))*.4;float ed=smoothstep(0.,.14,x)*smoothstep(1.,.86,x);float k=smoothstep(.22,.75,a+.12)*ed;gl_FragColor=vec4(ti*(.62+.5*a)*${k.toFixed(2)},k*.92*exp(-vD*.0035));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
/** nappe de cascade : départ en y=0, chute de h mètres vers +z */
export const fallGeo=(w,h,out=.5,n=10)=>{const g=new T.PlaneGeometry(w,1,4,n),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const t=.5-p.getY(i),x=p.getX(i)/w*2;p.setXYZ(i,p.getX(i)*(1+.12*t),-h*t*t*.35-h*.65*t,out*Math.sin(t*PI*.5)+.16*Math.sin(x*4+t*3)-.12*x*x);u.setXY(i,u.getX(i),t*h)}g.computeVertexNormals();return g};
/** ruban d'eau le long d'une ligne */
export function streamGeo(P,w,y){const p=[],u=[],f=[],I=[],n=P.length-1;let s=0;for(let i=0;i<=n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;if(i)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const Y=typeof y==='function'?y(s):y;for(const k of[-1,-.5,0,.5,1]){p.push(P[i][0]+nx*k*w/2,Y,P[i][1]+nz*k*w/2);u.push(k/2+.5,s);f.push(1)}if(i<n)for(let j=0;j<4;j++){const q=i*5+j;I.push(q,q+1,q+5,q+1,q+6,q+5)}}const g=geo(p,u,I);g.setAttribute('pf',new T.Float32BufferAttribute(f,1));return g}
/** feuillage doux : la lumière suit la forme générale de l'arbre */
export function leafMat(c,t,col=[1,1,1],o={}){const m=new T.MeshStandardMaterial({map:t,alphaTest:o.cut||.42,side:T.DoubleSide,roughness:.85,color:new T.Color(...col)});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};if(o.glow){m.emissive=new T.Color(...col).multiplyScalar(o.glow);m.emissiveMap=t}return c.fx(m,'feuille')}
export const puff=(g,cy,k=.22,up=.6)=>{const p=g.attributes.position,n=g.attributes.normal,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.y-=cy;v.y=v.y*up+k*Math.max(1,cy);v.normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};
/** buisson de cartes d'image */
export const bush=(rnd,n=7,s=1.5,y=.5)=>{const A=[];for(let i=0;i<n;i++)A.push(new T.PlaneGeometry(s,s).rotateZ(rnd()*6).rotateX(rnd()-.5).rotateY(i*.9).translate((rnd()-.5)*s*.5,y+rnd()*.25*s,(rnd()-.5)*s*.5));return puff(T.mergeGeometries(A),.1,.5)};
/** palmiers : tronc courbé et palmes tombantes */
export const palms=(rnd,cnt=3)=>[...Array(cnt)].map((_,v)=>{const H=6.6+v*1.3,b=1.1+v*.7,P=[];for(let i=0;i<=9;i++){const t=i/9;P.push(V(b*t*t*1.25-.12*b*Math.sin(t*3),-.5+(H+.5)*t,.3*Math.sin(t*2.5+v)))}
  const trunk=paint(loft(P,(t)=>(.2-.09*t+.13*Math.exp(-t*14))*(1+.07*Math.sin(t*70)),8,1,.5),p=>{const k=.8+.25*Math.sin(p.y*9);return[k*1.05,k*.98,k*.86]}),e=P[9],L=[],n=15,nuts=[];
  for(let i=0;i<n;i++){const l=3.3+rnd()*.9,g=new T.PlaneGeometry(l,1.7,6,2),p=g.attributes.position,el=.95-1.35*(i/n)+rnd()*.2;for(let j=0;j<p.count;j++){const x=p.getX(j)+l/2,z=p.getY(j),t=x/l;p.setXYZ(j,x*Math.cos(el)*.92,Math.sin(el)*x-t*t*l*.62-Math.abs(z)*.42,z)}g.computeVertexNormals();L.push(g.rotateY(i*2.4+rnd()*.3).translate(e.x,e.y-.05,e.z))}
  for(let i=0;i<5;i++)nuts.push(new T.IcosahedronGeometry(.14,1).translate(e.x+Math.cos(i*1.3)*.22,e.y-.28,e.z+Math.sin(i*1.3)*.22));
  return{trunk,leaf:puff(T.mergeGeometries(L),H-1.2,.12,.8),nuts:paint(T.mergeGeometries(nuts),[.32,.22,.1]),H,top:e}});
/** arbre feuillu : tronc, branches et houppier en cartes d'image */
export function arbre(rnd,o={}){const H=o.h||8,R=o.r||3,A=[],L=[],tr=o.tr||.26,P=[];for(let i=0;i<=6;i++){const t=i/6;P.push(V(Math.sin(t*3+H)*.35,-.6+(H*.62+.6)*t,Math.cos(t*2.6)*.3))}
  A.push(loft(P,(t,q)=>tr*(1-.5*t)+tr*1.1*Math.exp(-t*9)*(1+.35*Math.cos(q*5)),8,2));const e=P[5];for(let i=0;i<6;i++){const a=i*1.05+rnd()*.4,l=R*(.8+rnd()*.3);A.push(bar(V(e.x,e.y-1+i*.22,e.z),V(e.x+Math.cos(a)*l*.75,e.y+l*.55,e.z+Math.sin(a)*l*.75),tr*.42,5,.05))}
  const n=o.n||24,s=o.s||R*1.05;for(let i=0;i<n;i++){const a=i*2.4,q=(i+.5)/n,y=H*(o.bas||.44)+q*H*(o.haut||.52),r=Math.sin(Math.min(1,q*1.02+.16)*PI)**.8*R*(.5+.55*rnd());L.push(new T.PlaneGeometry(s,s).rotateZ(rnd()*6).rotateX(rnd()*1.3-.65).rotateY(rnd()*6.28).translate(e.x+Math.cos(a)*r,y,e.z+Math.sin(a)*r))}
  return{trunk:paint(T.mergeGeometries(A),o.tc||[1,1,1]),leaf:puff(T.mergeGeometries(L),H*.6,.25,.7)}}
/** toit de chaume à quatre pans, avec bords épais */
export function chaume(p,m,w,d,y,h,ar,o=0){const E=[[-w,-d],[w,-d],[w,d],[-w,d]],top=[[-ar,0],[ar,0]],q=[],T3=(a,b,c)=>q.push(...a,...b,...c),e=E.map(v=>[v[0],y,v[1]]),t=top.map(v=>[v[0],y+h,v[1]]);const mid=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
  const quad=(a,b,c,f)=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++){const P=(u,v)=>{const r=mid(mid(a,b,u),mid(f,c,u),v);r[1]-=Math.sin(v*PI)*h*.09;return r};const A=P(i/4,j/3),B=P((i+1)/4,j/3),C=P((i+1)/4,(j+1)/3),D=P(i/4,(j+1)/3);T3(A,D,B);T3(B,D,C)}};
  quad(e[0],e[1],t[1],t[0]);quad(e[1],e[2],t[1],t[1]);quad(e[2],e[3],t[0],t[1]);quad(e[3],e[0],t[0],t[0]);p(m,uvw(geo(q),.45),[1,1,1]);
  for(const[a,b]of[[0,1],[1,2],[2,3],[3,0]]){const g=[];for(let i=0;i<12;i++){const A=mid(e[a],e[b],i/12),B=mid(e[a],e[b],(i+1)/12),C=mid(A,B,.5),l=.34+.12*Math.sin(i*2.7);g.push(...A,...B,B[0],B[1]-l*.6,B[2],...A,B[0],B[1]-l*.6,B[2],A[0],A[1]-l*.6,A[2],A[0],A[1]-l*.6,A[2],B[0],B[1]-l*.6,B[2],C[0],C[1]-l,C[2])}p(m,uvw(geo(g),.45),[.8,.76,.7])}
  p(m,uvs(new T.CylinderGeometry(.2,.2,ar*2+.7,7).rotateZ(PI/2),3,1).translate(0,y+h,0),[.85,.8,.72])}
