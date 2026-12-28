// La course : conduite, rivaux, caméra, effets
import * as T from './three.js';
import {buildCar,stats,DEF,adapt,ADHERENCE} from './voiture.js';import {buildTrack,HALF} from './circuit.js';import * as Son from './son.js';import {PILOTES} from './pilotes.js';import {asseoir} from './assise.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const LEVELS={facile:['Facile',.9],normal:['Normal',1.05],difficile:['Difficile',1.14]};
const adapte=c=>{const o={...DEF,...c};adapt(o);return o};
const fmt=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return`${m}:${s<10?'0':''}${s.toFixed(2).replace('.',',')}`};export{fmt};
/** portrait rond qui flotte au-dessus d'une rivale */
const pastille=k=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const i=new Image();i.onload=()=>{x.beginPath();x.arc(64,64,62,0,7);x.fillStyle=PILOTES[k].c;x.fill();x.beginPath();x.arc(64,64,54,0,7);x.clip();x.drawImage(i,8,8,112,112);t.needsUpdate=true};i.src=`tex/tete-${k}.jpg`;
  const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.renderOrder=5;return s};
export async function createRace(R,{track:id,cfg,pilote='plage',level='normal',low,hud,onEnd,laps=2,amb:ab=0,chez=false}){
  const K=await buildTrack(id,{low,amb:ab}),scene=new T.Scene(),{S,N,M,BR,nx,at0,step,len}=K,GR=K.def.grip||1;scene.add(K.group);scene.fog=new T.FogExp2(K.def.hor,K.def.fog);
  const cam=new T.PerspectiveCamera(62,1,.25,2600);
  let envRT=null;
  // reflets : le vrai décor vu depuis la ligne de départ
  {const p=K.at(6,0,2.2),cc=new T.CubeCamera(.5,2400,new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType}));cc.position.set(...p);K.light.castShadow=false;const f=scene.fog;const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;cc.update(R,scene);const pg=new T.PMREMGenerator(R);envRT=pg.fromCubemap(cc.renderTarget.texture);scene.environment=envRT.texture;pg.dispose();cc.renderTarget.dispose();R.toneMapping=tm;scene.fog=f;K.light.castShadow=true;scene.environmentIntensity=K.def.env||.85}
  // de nuit : phares du joueur et lueur des plantes voisines sur la voiture
  let spot=null,amb=null;if(K.def.phares&&!K.LM){spot=new T.SpotLight(0xffe6c4,1500,85,.5,.75,1.7);scene.add(spot,spot.target)}if(K.LM){spot=new T.SpotLight(0xffe6c4,900,75,.46,.75,1.75);amb=new T.PointLight(0xffffff,0,16,1.4);scene.add(spot,spot.target,amb);for(const l of[spot,amb])l.layers.enable(1)}const lc=new T.Color();
  const st=stats(cfg),P={vmax:(41+st[0]*.19)*({moteur1:.95,moteur3:1.05}[cfg.mot]||1),acc:7.5+st[1]*.085,grip:(13+st[2]*.105)*GR*(ADHERENCE[cfg.pneu]||[1,1])[GR<1||K.def.pluie||K.def.neige?1:0],off:.4+Math.min(100,st[3])*.0052,mot:cfg.mot};
  const blobT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(0,0,4,0,0,32);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.55,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.translate(32,64);x.scale(1,2);x.fillStyle=g;x.fillRect(-32,-32,64,64);return new T.CanvasTexture(c)})();
  const mk=(c,lite)=>{const g=new T.Group(),car=buildCar(c,{lite,merge:true,leger:low}),body=new T.Group();body.add(car);g.add(body);const b=new T.Mesh(new T.PlaneGeometry(2.7,5.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,opacity:.62,fog:false,polygonOffset:true,polygonOffsetFactor:-2}));b.position.y=.035;g.add(b);scene.add(g);return{g,body,car,w:car.userData.wheels,r:car.userData.r,m:car.userData.merged}};
  const me={...mk(cfg,false),p:pilote,n:'Toi',v:0,yaw:0,slip:0,lat:-2.4,pr:0,steer:0,me:true},cars=[me];me.wx=me.car.userData.wb.x;me.wr=me.car.userData.wb.r;const HAUT=new T.Vector3(0,1,0);
  // les six autres pilotes sont les rivales, dans un ordre de force tiré au sort à chaque course
  const rivales=Object.keys(PILOTES).filter(k=>k!==pilote);for(let i=rivales.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rivales[i],rivales[j]]=[rivales[j],rivales[i]]}
  // au Grand Prix, la pilote du circuit court chez elle : c'est la plus forte
  if(chez&&rivales.includes(id))rivales.unshift(rivales.splice(rivales.indexOf(id),1)[0]);
  rivales.forEach((k,i)=>{const r=PILOTES[k],c={...mk(adapte(r.auto),true),p:k,n:r.n,ch:r.ch,v:0,lat:0,k:LEVELS[level][1]*(K.def.pace||1)*(1-.022*i)};c.tag=pastille(k);scene.add(c.tag);cars.push(c)});
  // chacune au volant de sa voiture
  for(const c of cars){c.pil=asseoir(c.p,c.car.userData.cfg.body);if(c.pil)c.m.add(c.pil)}
  if(K.monde?.reflect)for(const c of cars)c.g.traverse(o=>{if(!o.material?.map||o.material.map!==blobT)o.layers.enable(1)});
  // grille : le joueur part dernier
  cars.forEach((c,i)=>{const n=i||cars.length,s=2-8*n,l=n%2?-2.4:2.4;c.s=s-3;c.lat=l;const f=((c.s%len)+len)%len,q=Math.round(f/step)%M,o=S[q];const p=at0(q,l);c.x=p[0];c.z=p[2];c.h=Math.atan2(o.t.x,o.t.z);c.i=q;c.dist=c.s;c.latT=l;c.tl=-1;c.best=Infinity});
  // fumée et poussière
  const PN=90,pg=new T.BufferGeometry(),pp=new Float32Array(PN*3).fill(-999),pa=new Float32Array(PN*2),pd=[...Array(PN)].map(()=>({t:9}));pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('a',new T.BufferAttribute(pa,2));
  const pm=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c1:{value:K.LM&&!K.def.poussiere?new T.Color(.2,.14,.24):new T.Color(.86,.86,.88)},c2:{value:new T.Color(K.def.poussiere||(K.LM?0x6a3f58:0xa89a7c))},h:{value:600}},vertexShader:'attribute vec2 a;varying vec2 v;uniform float h;void main(){v=a;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=(.5+(1.-abs(a.x))*2.4)*h/-p.z;}',fragmentShader:'varying vec2 v;uniform vec3 c1,c2;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.1,d)*abs(v.x)*.38;gl_FragColor=vec4(mix(c1,c2,v.y),k);\n#include <colorspace_fragment>\n}'}));pm.frustumCulled=false;scene.add(pm);let pi=0;
  const puff=(x,y,z,dust)=>{const p=pd[pi];p.t=0;p.d=dust;p.vx=(Math.random()-.5)*1.4;p.vy=.6+Math.random()*.6;p.vz=(Math.random()-.5)*1.4;pp.set([x,y,z],pi*3);pi=(pi+1)%PN};
  // plus la courbe à venir est serrée, plus il faut ralentir
  const safe=(i,v,g)=>{let m=99;const n=Math.ceil((v*v/2/15+14)/step);for(let j=0;j<n;j+=2){const k=Math.abs(S[nx(i,j)].k);if(k>.003){const q=Math.sqrt(g/k),d=Math.max(0,j*step-4);m=Math.min(m,Math.sqrt(q*q+2*15*d))}}return m};
  // traces de pneus laissées par les dérapages : un ruban par roue arrière, les plus vieilles s'effacent les premières
  const TN=420,tg=new T.BufferGeometry(),tp=new Float32Array(TN*18).fill(-999),tm=new T.MeshBasicMaterial({color:K.def.blanc?0x5b6b80:0x08080a,transparent:true,opacity:K.def.blanc?.4:.5,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});tg.setAttribute('position',new T.BufferAttribute(tp,3));const traces=new T.Mesh(tg,tm);traces.frustumCulled=false;traces.renderOrder=1;scene.add(traces);let ti=0;const tl=[null,null],tq=new T.Vector3();
  const trace=(on)=>{for(const j of[0,1]){if(!on){tl[j]=null;continue}const s=j?1:-1,a=[];for(const w of[-.12,.12]){tq.set(s*me.wx+w,.03,me.wr).applyAxisAngle(HAUT,me.body.rotation.y).applyQuaternion(me.g.quaternion).add(me.g.position);a.push(tq.x,tq.y,tq.z)}const p=tl[j];if(p&&Math.hypot(a[0]-p[0],a[2]-p[2])<.35)continue;if(p&&Math.hypot(a[0]-p[0],a[2]-p[2])<4){tp.set([p[0],p[1],p[2],p[3],p[4],p[5],a[0],a[1],a[2],a[0],a[1],a[2],p[3],p[4],p[5],a[3],a[4],a[5]],ti*18);ti=(ti+1)%TN;tg.attributes.position.needsUpdate=true}tl[j]=a}};
  let coince=0,ancre=[0,0],phase='intro',t=0,time=0,lapT=0,best=Infinity,turbo=.35,boost=0,wrong=0,view=0,shake=0,last=-1,camP=new T.Vector3(),camL=new T.Vector3(),done=false,auto=false,W=1,H=1,sh=0;
  const input={l:0,r:0,b:0,t:0,ax:null,g:null},V=new T.Vector3(),n0=new T.Vector3(),mq=new T.Matrix4(),fw=new T.Vector3(),rt=new T.Vector3();
  const place=()=>1+cars.filter(c=>!c.me&&(c.fin?(me.fin?c.fin<me.fin:true):c.dist>me.dist)).length;
  const rang=()=>cars.slice().sort((a,b)=>(a.fin||1e7-a.dist)-(b.fin||1e7-b.dist)).map(c=>c.p);
  function pose(c,dt,steer,roll,pitch){const f=c.i,q=K.ground(c.x,c.z,f);c.i=q.i;c.lat=q.lat;c.off=q.off;c.gy=q.y;const s=Math.sin(c.h),k=Math.cos(c.h);
    const a=K.ground(c.x+s*1.4,c.z+k*1.4,q.i).y,b=K.ground(c.x-s*1.4,c.z-k*1.4,q.i).y,l=K.ground(c.x+k*.9,c.z-s*.9,q.i).y,r=K.ground(c.x-k*.9,c.z+s*.9,q.i).y;
    fw.set(s*2.8,a-b,k*2.8).normalize();rt.set(k*1.8,l-r,-s*1.8).normalize();n0.crossVectors(fw,rt).normalize();rt.crossVectors(n0,fw);mq.makeBasis(rt,n0,fw);
    const y=Math.max(q.y,(a+b)/2);c.y=c.y==null?y:lerp(c.y,y,1-Math.exp(-dt*26));c.g.position.set(c.x,c.y,c.z);const Q=new T.Quaternion().setFromRotationMatrix(mq);if(!c.q)c.q=Q.clone();c.q.slerp(Q,1-Math.exp(-dt*14));c.g.quaternion.copy(c.q);
    c.rl=lerp(c.rl||0,roll,1-Math.exp(-dt*7));c.pt=lerp(c.pt||0,pitch,1-Math.exp(-dt*6));if(c.m){c.m.rotation.set(c.pt,0,c.rl);c.m.position.y=.0}c.body.rotation.y=lerp(c.body.rotation.y,c.slip||0,1-Math.exp(-dt*9));
    c.sp=(c.sp||0)+c.v*dt/c.r;for(const w of c.w){const u=w.userData;u.spin.rotation.x=c.sp*u.x;if(u.front)w.rotation.y=u.base+steer*.45}c.pil?.userData.vie(steer,dt)}
  const curv=S.map((_,i)=>{let s=0;for(let j=-3;j<14;j++)s+=S[nx(i,j)].k;return s/17});
  // caractère du moteur : l'électrique pousse fort au démarrage puis s'essouffle ; le turbo met un instant à monter, puis pousse très fort
  let souffle=0,gli=0;const elan=()=>P.mot==='moteur1'?1.35-.6*Math.min(1,Math.max(0,me.v)/P.vmax):P.mot==='moteur3'?.72+.56*souffle:1;
  function drive(dt){const go=phase==='race';let sr=(input.l?1:0)-(input.r?1:0);if(input.ax!=null&&!sr)sr=input.ax;/* à la manette, la joueuse accélère et freine elle-même, sans aide */const gaz=auto?null:input.g,pousse=gaz==null||gaz>.05;
    const o=S[me.i],rh=Math.atan2(o.t.x,o.t.z),e=wrap(rh-me.h),g=P.grip*(me.off?.62:1);
    if(auto){const q=S[nx(me.i,6)].p;sr=clamp(wrap(Math.atan2(q.x-me.x,q.z-me.z)-me.h)*2.6,-1,1)}
    me.steer=lerp(me.steer,sr,1-Math.exp(-dt*(sr?8:11)));
    // moteur, freins, aide au freinage
    let vm=P.vmax*(boost>0?1.2:1);if(me.off)vm*=P.off;let sv=safe(me.i,me.v,g*1.0);
    // à l'approche d'une bifurcation, l'aide au freinage regarde la voie vers laquelle on tourne
    if(S[me.i].b<0)for(const b of BR){let e=(me.i-b.i0+M)%M;if(e>M/2)e-=M;if(e>-50&&e<b.za){const cote=b.s0?-1:1;if(sr*cote>.12)me.vise=b;else if(sr*cote<-.12)me.vise=null;if(me.vise===b)sv=Math.min(sv,safe(b.of+Math.max(0,e),me.v,g)+Math.max(0,-e)*.35)}else if(me.vise===b)me.vise=null}let a=0,br=0;
    if(go){if(input.b){br=1;a=-19*Math.max(.3,Math.min(1,+input.b))*(1-.45*Math.abs(gli));if(me.v<1.5)a=me.v>-7?-6:0}else if(auto){a=me.v>Math.min(24,sv)?-9:6}else{const x=me.v/vm;a=x<1?P.acc*elan()*(1-Math.max(0,x)**2.4)*(boost>0?1.9:1)*(me.v<14?1.15:1):-(me.off?16:5)*(x-1)*2-2;if(gaz!=null){/* pied levé : frein moteur ; à moitié enfoncé : moitié de la puissance */if(boost<=0&&x<1)a=pousse?Math.max(-3.5,P.acc*elan()*(gaz**1.2-Math.max(0,x)**2.4)*(me.v<14?1.15:1)):0;if(!pousse&&boost<=0)a=Math.min(a,-(1.6+Math.max(0,me.v)*.06))}else if(me.v>sv*1.04&&boost<=0)a=-10}}
    if(me.v<0&&!input.b)a=Math.max(a,8);const v0=me.v;me.v=clamp(me.v+a*dt,-7,90);/* sans accélérer, la voiture s'arrête au lieu de repartir */if(!pousse&&!input.b&&boost<=0&&(v0<0?me.v>0:me.v<0||v0===0)){me.v=0;a=0};me.a=a;souffle+=((go&&a>0&&!me.off?1:0)-souffle)*(1-Math.exp(-dt*(a>0?1.1:4)));
    // direction : le rayon de virage dépend de l'adhérence
    // dérapage : freiner en tournant fait partir l'arrière ; plus on va vite et moins ça accroche, plus la glisse est grande
    {const v=clamp((me.v-9)/16,0,1),but=go&&!auto&&input.b&&me.v>9&&Math.abs(sr)>.3?me.steer*v*clamp(24/g,.8,1.35):0;gli+=(but-gli)*(1-Math.exp(-dt*(but?5.5:3.2)));if(Math.abs(gli)<.004||me.v<3)gli*=.8}
    const av=Math.abs(me.v),lim=Math.min(1.75,av/6.5,(g*1.12)/Math.max(av,4));let yr=me.steer*lim*(input.b&&av>12?1.22+.22*Math.abs(gli):1)*Math.sign(me.v||1);
    const as=(1-Math.min(1,Math.abs(sr)*1.4)*.8);if(go&&!auto)yr+=as*clamp(e*2.2+me.v*o.k*.0,-.75,.75)*Math.min(1,av/12)+ (sr?0:me.v*o.k*.55);
    me.h+=yr*dt;const sat=clamp((Math.abs(me.steer)*av*av*.0021-.35),0,1)*(av>16?1:0)*(input.b?1.5:1);me.slip=me.steer*clamp(av/60,0,1)*.13*(1+sat)+gli*.52;me.sk=clamp(Math.max(sat*Math.abs(me.steer),Math.abs(gli)*1.25),0,1);
    me.x+=Math.sin(me.h)*me.v*dt;me.z+=Math.cos(me.h)*me.v*dt;
    /* la voiture glisse un peu vers l'extérieur du virage */me.x-=Math.cos(me.h)*gli*av*.05*dt;me.z+=Math.sin(me.h)*gli*av*.05*dt;
    // obstacles : glissières et bords du décor
    const q=K.ground(me.x,me.z,me.i),sd=q.lat>0?1:-1,lm=K.lim[sd>0?0:1],bi=wrap(me.h-Math.atan2(S[q.i].t.x,S[q.i].t.z)),/* de travers, l'avant et l'arrière dépassent : on garde la carrosserie entière du bon côté */mx=Math.min(lm[q.i],lm[nx(q.i,1)]+.1)-Math.max(0,.98*Math.abs(Math.cos(bi))+2.1*Math.abs(Math.sin(bi))-1.08);if(Math.abs(q.lat)>mx){const c=S[q.i],d=Math.abs(q.lat)-mx;me.x-=c.l.x*sd*d;me.z-=c.l.z*sd*d;const ang=wrap(me.h-Math.atan2(c.t.x,c.t.z))*sd;if(ang>0){const hit=Math.sin(ang)*av;me.v*=1-Math.min(.5,hit*.02);me.h-=ang*sd*(1-Math.exp(-dt*9));if(hit>3){shake=Math.min(1,hit*.05);Son.clank(.6)}if(Math.random()<.5)puff(me.x+c.l.x*sd*1.1,me.y+.4,me.z+c.l.z*sd*1.1,0)}}
    // pointe des bifurcations : l'avant, le milieu et l'arrière de la voiture sont repoussés par les obstacles
    if(K.dead[me.i]||K.lnk[me.i]!=null)for(const a of[1.45,0,-1.45]){const s=Math.sin(me.h),k=Math.cos(me.h),d=K.solide.pousse(me.x+s*a,me.z+k*a,1.15);if(!d)continue;me.x+=d[0];me.z+=d[1];const m=Math.hypot(d[0],d[1])||1,hit=-(s*d[0]+k*d[1])/m*me.v;if(a>0)me.h+=(k*d[0]-s*d[1])*.35;/* nez contre l'obstacle : la voiture se dégage vers le milieu de sa voie */if(go&&!input.b&&pousse&&Math.abs(me.v)<9){const c=S[me.i],g=Math.sign(me.lat)*dt*3.5;me.x-=c.l.x*g;me.z-=c.l.z*g;me.h+=wrap(rh-me.h)*dt*2.5}if(hit>0){me.v*=1-Math.min(.6,hit*.03);if(hit>3){shake=Math.min(1,hit*.05);Son.clank(.6)}}}
    // sécurité : jamais de vitesse impossible, et une voiture qui n'avance plus depuis 2,5 secondes est remise au milieu de la route
    if(!Number.isFinite(me.v))me.v=0;if(!go||input.b||!pousse||!(Math.hypot(me.x-ancre[0],me.z-ancre[1])<6)){coince=0;ancre=[me.x,me.z]}else coince+=dt;if(coince>2.5||!Number.isFinite(me.x+me.z+me.h)){const p=at0(me.i,0);me.x=p[0];me.z=p[2];me.h=rh;me.v=4;coince=0}
    if(Math.abs(wrap(me.h-rh))>2&&go&&me.v>=0&&!input.b&&pousse){wrong+=dt;if(wrong>2.2){me.h=rh;me.v=5;const p=at0(me.i,clamp(me.lat,-4,4));me.x=p[0];me.z=p[2];wrong=0}}else wrong=0;
    if(boost>0)boost-=dt;else turbo=Math.min(1,turbo+dt*(.055+me.sk*.22));if(input.t&&turbo>=.33&&boost<=0&&go){boost=2.6*turbo;turbo=0;Son.spray();shake=.25}
    pose(me,dt,me.steer,-me.steer*clamp(av/45,0,1)*.045+(me.off?(Math.random()-.5)*.02*Math.min(1,av/20):0),br?.022:a>3?-.014:0);
    if(me.sk>.5||(me.off&&av>8)||(input.b&&av>18))for(const s of[-.9,.9])if(Math.random()<.6)puff(me.x-Math.sin(me.h)*1.4+Math.cos(me.h)*s,me.y+.15,me.z-Math.cos(me.h)*1.4-Math.sin(me.h)*s,me.off?1:0);
    trace(go&&Math.abs(gli)>.22&&!me.off&&av>5);if(Math.abs(gli)>.3)for(const s of[-.9,.9]){const y=me.h+me.body.rotation.y;puff(me.x-Math.sin(y)*1.5+Math.cos(y)*s,me.y+.12,me.z-Math.cos(y)*1.5-Math.sin(y)*s,me.off?1:0)}
    progress(me)}
  function progress(c){const s=S[c.i].m;let d=s-(((c.dist%len)+len)%len);if(d>len/2)d-=len;if(d<-len/2)d+=len;c.dist+=d}
  const CH={facile:.18,normal:.3,difficile:.6}[level]??.3;
  function ai(c,dt){const go=phase!=='intro'&&phase!=='count',g=(21.5+c.k*4)*c.k*GR,vm=(P.vmax*.55+58*.45)*c.k*(1+clamp((me.dist-c.dist)/300,-.09,.13)),sv=safe(c.i,c.v,g*(1+clamp((me.dist-c.dist)/500,-.1,.14)));if(go){const x=c.v/vm;c.v+=(c.v>sv?-15:x<1?13*(1-x**2)*.95:-4)*dt}c.v=Math.max(0,c.v);
    const k=curv[c.i];let L=clamp(k*170,-3.6,3.6);for(const o of cars)if(o!==c){const d=o.dist-c.dist;if(d>0&&d<13&&S[o.i].b===S[c.i].b&&Math.abs(o.lat-L)<2.5)L=o.lat>0?o.lat-2.9:o.lat+2.9}c.latT=lerp(c.latT,clamp(L,-4.6,4.6),1-Math.exp(-dt*1.1));
    const s=((c.dist%len)+len)%len;let F=null,fi=-1;BR.forEach((b,j)=>{const a=(s-b.i0*step+len)%len;if(a<b.Lm){F=b;fi=j}});
    // à l'entrée d'une bifurcation, chaque rivale choisit sa route
    if(fi!==c.fk){c.fk=fi;c.vb=fi>=0&&/* une rivale déjà loin devant reste sur la route principale */c.dist-me.dist<140&&Math.random()<CH*c.ch}const vb=c.vb&&F;c.dist+=c.v*dt*(vb?F.Lm/F.Lb:1);
    const f=vb?Math.min(1,((s-F.i0*step+len)%len)/F.Lm)*F.nb:s/step,i=vb?F.of+Math.min(F.nb-1,Math.floor(f)):Math.floor(f)%M,u=vb?f-(i-F.of):f-Math.floor(f),p=at0(i,c.latT),q=at0(vb?i+1:(i+1)%M,c.latT);c.x=lerp(p[0],q[0],u);c.z=lerp(p[2],q[2],u);const h=Math.atan2(q[0]-p[0],q[2]-p[2]);const dh=wrap(h-c.h);c.h=wrap(c.h+dh*(1-Math.exp(-dt*12)));c.i=i;pose(c,dt,clamp(S[i].k*14,-1,1),-clamp(S[i].k*c.v*.05,-.05,.05),0);c.lat=c.latT}
  function bump(){for(let a=0;a<cars.length;a++)for(let b=a+1;b<cars.length;b++){const A=cars[a],B=cars[b],dx=B.x-A.x,dz=B.z-A.z,s=Math.sin(A.h),k=Math.cos(A.h),f=dx*s+dz*k,l=dx*k-dz*s;if(Math.abs((A.y||0)-(B.y||0))<3&&Math.abs(f)<4.35&&Math.abs(l)<1.98){const pl=1.98-Math.abs(l),pf=4.35-Math.abs(f);if(A.me){const hit=Math.abs(A.v-B.v);if(pf<pl*1.4){if(f>0){A.v=Math.min(A.v,B.v*.97);B.v+=1.2;A.x-=s*pf*.6;A.z-=k*pf*.6}else if(A.v>6&&!input.b){A.v+=.8;B.v=Math.min(B.v,A.v*.96)}else{/* joueuse qui freine ou recule : la rivale ralentit et la contourne */B.v=Math.min(B.v,Math.max(3,A.v*.96));B.latT=clamp(B.latT+(l<0?-.16:.16)*(Math.abs(B.lat)>4.4&&B.lat*l>0?-1:1),-5,5)}}else{const q=Math.sign(l)*pl;A.x-=k*q*.6;A.z+=s*q*.6;B.latT=clamp(B.latT+q*.6,-6,6)}if(hit>4&&shake<.2){shake=.35;Son.clank(.7)}}else{B.latT=clamp(B.latT+Math.sign(B.lat-A.lat||1)*.03,-5,5);if(f>0&&pf<pl*1.5)A.v=Math.min(A.v,B.v)}}}}
  function camera(dt){const s=Math.sin(me.h),k=Math.cos(me.h),por=H>W,y=me.y||0;let p,l,fv;
    if(phase==='intro'||phase==='end'){const a=(phase==='intro'?me.h+2.4-t*.55:t*.35+me.h*0),d=por?9:6.6;p=V.set(me.x+Math.sin(a)*d,y+1.5+(phase==='intro'?t*.35:.3),me.z+Math.cos(a)*d);l=[me.x,y+.6,me.z];fv=por?58:46;camP.lerp(p,phase==='intro'&&t<.05?1:1-Math.exp(-dt*6));camL.lerp(new T.Vector3(...l),phase==='intro'&&t<.05?1:1-Math.exp(-dt*8))}
    else if(view===1){const b=me.car.userData.body;p=V.set(me.x+s*b.eu,y+b.eye,me.z+k*b.eu);camP.copy(p);camL.set(me.x+s*20,p.y-.6+(fw.y||0)*0,me.z+k*20);const q=S[nx(me.i,8)].p;camL.y=lerp(camL.y,q.y+.8,.6);fv=70}
    else{const sp=clamp(me.v/60,0,1),d=(por?7.4:6.1)+sp*1.1+(boost>0?.7:0),h=(por?2.9:2.15);p=V.set(me.x-s*d,y+h,me.z-k*d);const gy=K.ground(p.x,p.z,me.i).y;p.y=Math.max(p.y,gy+1.2);camP.x=lerp(camP.x,p.x,1-Math.exp(-dt*11));camP.z=lerp(camP.z,p.z,1-Math.exp(-dt*11));camP.y=lerp(camP.y,p.y,1-Math.exp(-dt*7));const dd=Math.hypot(camP.x-me.x,camP.z-me.z);if(dd>d*1.35){camP.x=me.x+(camP.x-me.x)*d*1.35/dd;camP.z=me.z+(camP.z-me.z)*d*1.35/dd}camL.lerp(new T.Vector3(me.x+s*7,y+1.0,me.z+k*7),1-Math.exp(-dt*16));fv=58+sp*14+(boost>0?9:0)}
    if(por)fv+=9;cam.fov=lerp(cam.fov,fv,1-Math.exp(-dt*5));cam.position.copy(camP);shake=Math.max(0,shake-dt*1.6);const j=shake*.09+(boost>0?.012:0)+(me.off?.018*Math.min(1,me.v/20):0);cam.position.x+=(Math.random()-.5)*j;cam.position.y+=(Math.random()-.5)*j;cam.lookAt(camL);if(phase==='race'&&view===0)cam.rotateZ(me.steer*.012);cam.updateProjectionMatrix()}
  let dernier=true,son=0,cnt=4,vu=null;const h0=K.hemi.intensity;
  function step1(dt){t+=dt;if(phase==='intro'&&(t>3.2||input.skip)){phase='count';t=0;cnt=4;const s=Math.sin(me.h),k=Math.cos(me.h);camP.set(me.x-s*6.2,(me.y||0)+2.2,me.z-k*6.2);camL.set(me.x+s*7,(me.y||0)+1,me.z+k*7)}
    if(phase==='count'){const c=3-Math.floor(t/.85);if(c!==cnt){cnt=c;if(c>0){hud.big(c);Son.beep(440)}else{hud.big('Partez !');Son.beep(880,.45);Son.chorus();phase='race';time=lapT=0;me.v=1}}}
    if(phase==='race'||phase==='end'){time+=dt;lapT+=dt}
    drive(dt);for(const c of cars)if(!c.me)ai(c,dt);if(phase==='race')bump();
    if(phase==='race'){for(const b of BR){const a=(b.i0*step-S[me.i].m+len)%len;if(S[me.i].b<0&&a<130&&a>40){if(vu!==b){vu=b;const g=b.s0===0;hud.flash(b.nom,g?'← à gauche':'à droite →')}}else if(vu===b&&a>=130)vu=null}
      const l=Math.floor(me.dist/len);if(l>last&&me.dist>0){if(last>=0){best=Math.min(best,lapT);if(l<laps)hud.flash(l===laps-1?'Dernier tour !':`Tour ${l+1}`,fmt(lapT))}last=l;lapT=0;if(l>=laps){me.fin=time;const pl=place();me.place=pl;phase='end';t=0;auto=true;Son.engineStop();onEnd({place:pl,time,best,track:id,tours:cars.map(c=>({p:c.p,me:!!c.me,t:c.me?best:c.best})).filter(x=>isFinite(x.t))})}}
      // tours des rivales, chronométrés comme ceux de la joueuse
      for(const c of cars)if(!c.me){const l=Math.floor(c.dist/len);if(l>c.tl&&c.dist>0){if(c.tl>=0)c.best=Math.min(c.best,time-c.t0);c.tl=l;c.t0=time}}
      for(const c of cars)if(!c.me&&!c.fin&&c.dist>=len*laps)c.fin=time;
      if(dernier)hud.set({recul:input.b&&me.v<1.5||Math.abs(me.v)<1.5&&phase==='race',place:place(),rang:rang(),lap:clamp(last+1,1,laps),laps,time,v:Math.abs(me.v)*3.6,turbo:boost>0?boost/2.6:turbo,boost:boost>0,ready:turbo>=.33,wrong:wrong>.6})}
    camera(dt);
    if(me.pil)me.pil.visible=view===0||phase==='intro'||phase==='end';
    // portraits des rivales : discrets de près, lisibles de loin
    for(const c of cars)if(c.tag){const d=Math.hypot(c.x-camP.x,c.z-camP.z),z=clamp(.55+d*.016,.7,2.6);if(c.pil)c.pil.visible=d<(low?48:70);c.tag.position.set(c.x,(c.y||0)+2+z*.5,c.z);c.tag.scale.setScalar(z);c.tag.material.opacity=clamp((d-3)/3,0,1)*clamp((190-d)/50,0,1);c.tag.visible=c.tag.material.opacity>.02&&phase!=='intro'&&view===0||phase==='race'&&d>9&&d<190}
    for(let i=0;i<PN;i++){const p=pd[i];if(p.t<1){p.t+=dt/(p.d?1.1:.8);pp[i*3]+=p.vx*dt;pp[i*3+1]+=p.vy*dt;pp[i*3+2]+=p.vz*dt;pa[i*2]=Math.max(0,1-p.t);pa[i*2+1]=p.d}else pp[i*3+1]=-999}pg.attributes.position.needsUpdate=pg.attributes.a.needsUpdate=true;
    son+=dt;if(son>.03){son=0;Son.engine(phase==='count'?4.2+3.4*Math.sin(t*5.5):Math.abs(me.v),phase==='count'?(Math.cos(t*5.5)>0?1:0):me.a>1?1:me.a>-1&&me.v>3?.6:0,me.sk||0,me.off&&me.v>5)}
    const br=input.b||me.a<-6;me.car.userData.mats.brk.emissiveIntensity=br?5:1.2;
    if(K.monde)K.monde.tick(dt,me.g.position,me);{const ab=S[me.i].tun;K.meteo.tick(dt,cam.position,ab,Son.thunder);if(K.def.pluie)Son.rain(phase==='intro'||!ab?K.def.pluie:.15);K.hemi.intensity=h0*(1+K.meteo.eclair*(ab?.3:2.6))}
    if(spot&&!K.LM){const s=Math.sin(me.h),k=Math.cos(me.h),y=me.y||0;spot.position.set(me.x+s*1.7,y+.75,me.z+k*1.7);spot.target.position.set(me.x+s*20,y-.6+(fw.y||0)*18,me.z+k*20)}if(K.LM){const s=Math.sin(me.h),k=Math.cos(me.h),y=me.y||0;spot.position.set(me.x+s*1.7,y+.75,me.z+k*1.7);spot.target.position.set(me.x+s*20,y-.6,me.z+k*20);K.LM.at(me.x,me.z,lc);amb.position.set(me.x-s*1.2,y+3.1,me.z-k*1.2);amb.color.setRGB(lc.r+.25,lc.g+.14,lc.b+.3);amb.intensity=16}
    K.light.target.position.set(me.x+Math.sin(me.h)*14,me.y||0,me.z+Math.cos(me.h)*14);K.light.position.copy(K.light.target.position).addScaledVector(K.sun,130);K.sky.position.copy(cam.position)}
  Son.engineStart(cfg.mot,cfg.body);Son.musicMode('depart');
  return{input,K,cars,rang,get phase(){return phase},view(){view=(view+1)%2;camP.set(me.x-Math.sin(me.h)*6,me.y+2.2,me.z-Math.cos(me.h)*6)},
    /** dessine une fois tout le circuit derrière l'écran de chargement : plus rien à préparer en pleine course */
    prechauffer(){const L=[];K.figer();step1(.001);scene.traverse(o=>{L.push([o,o.visible,o.frustumCulled]);if(o.isMesh||o.isPoints||o.isSprite){o.frustumCulled=false;if(o.geometry?.attributes.position)o.visible=true}else o.visible=true});K.monde?.reflect?.(R,scene,cam);R.render(scene,cam);for(const[o,v,f]of L){o.visible=v;o.frustumCulled=f}},
    frame(dt){const d=Math.min(dt,.1),n=Math.max(1,Math.ceil(d*50-.25));for(let i=0;i<n;i++){dernier=i===n-1;step1(d/n)}if(!this.nodraw){if(K.monde?.reflect)K.monde.reflect(R,scene,cam);R.render(scene,cam)}},size(w,h){W=w;H=h;cam.aspect=w/h;pm.material.uniforms.h.value=K.meteo.un.h.value=h*R.getPixelRatio()*.9;if(K.monde?.px)K.monde.px.value=h*R.getPixelRatio()*.83},
    vue(p,l,f=60){K.monde?.tick(.001,{x:p[0],y:p[1],z:p[2]},me);K.meteo.tick(.001,{x:p[0],y:p[1],z:p[2]},false);cam.position.set(...p);cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(...l);K.sky.position.copy(cam.position);K.monde?.reflect?.(R,scene,cam);R.render(scene,cam)},
    test(o){Object.assign(this.input,o)},debug:()=>({phase,time,me:{d:me.dist,v:me.v,lat:me.lat,off:me.off},r:cars.slice(1).map(c=>[c.dist|0,c.v|0]),place:place(),best,grip:P.grip,gli,traces:ti}),set auto(v){auto=v},
    dispose(){Son.engineStop();Son.rainStop();Son.musicMode('garage');K.dispose();envRT?.dispose();pm.material.dispose();blobT.dispose();pg.dispose();tg.dispose();tm.dispose();for(const c of cars){c.g.traverse(o=>{if(o.material?.map===blobT){o.material.dispose();o.geometry.dispose()}});c.car.userData.propres.forEach(m=>m.dispose());c.m?.children.forEach(m=>m.geometry?.dispose());c.tag?.material.map.dispose();c.tag?.material.dispose()}}}}
