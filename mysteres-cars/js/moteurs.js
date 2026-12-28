// Bruits de moteur : un moteur par carrosserie, calculé cylindre par cylindre (aucun fichier à télécharger).
// Pour chaque voiture on fabrique des boucles à plusieurs régimes, pied au plancher et pied levé ; le jeu passe de l'une à l'autre.
const PAIR=n=>[...Array(n)].map((_,i)=>[i/n,i%2]);
export const MOTEURS={
  // al : allumages [position dans le cycle 0..1, côté d'échappement] ; tube : longueur des échappements (m) ; res : résonances [Hz, largeur, force]
  supercar:{nom:'V12 atmosphérique',mot:'Aigu et chantant, il hurle dans les tours',al:PAIR(12),ral:1000,max:8900,tube:[.92,.98],ret:.58,sourd:6200,res:[[310,1.4,5],[1250,1.3,8],[2900,1.6,6]],grain:.17,irr:.05,sat:1.7,adm:.42,vol:.92,crepite:.35},
  gt:{nom:'V8 à gros cylindres',mot:'Grave et musclé, il crépite quand on lève le pied',al:[[0,0],[1/8,1],[2/8,1],[3/8,0],[4/8,1],[5/8,0],[6/8,0],[7/8,1]],ral:750,max:6900,tube:[1.75,1.9],ret:.66,sourd:3000,res:[[95,1.2,8],[210,1.3,5],[640,1.2,3]],grain:.20,irr:.10,sat:2.3,adm:.30,vol:1,crepite:.9},
  cabrio:{nom:'6 cylindres à plat',mot:'Rauque et vif, avec une note métallique',al:[[0,0],[1/6,1],[2/6,0],[3/6,1],[4/6,0],[5/6,1]],ral:900,max:7900,tube:[1.05,1.32],ret:.62,sourd:4300,res:[[180,1.2,4],[720,1.4,8],[1750,1.4,6]],grain:.24,irr:.09,sat:2.0,adm:.38,vol:.94,crepite:.45},
  suv:{nom:'V8 biturbo',mot:'Ronflement très grave et souffle du turbo',al:[[0,0],[1/8,1],[2/8,0],[3/8,0],[4/8,1],[5/8,0],[6/8,1],[7/8,1]],ral:680,max:5800,tube:[2.3,2.45],ret:.60,sourd:1700,res:[[72,1.2,9],[150,1.3,6],[420,1.2,3]],grain:.15,irr:.08,sat:2.0,adm:.22,vol:1.05,turbo:.55,crepite:.2},
  buggy:{nom:'4 cylindres sans silencieux',mot:'Pétaradant et sec, comme un engin de rallye',al:[[0,0],[.235,0],[.5,1],[.765,1]],ral:950,max:7300,tube:[.55,.74],ret:.50,sourd:5600,res:[[135,1.1,2],[520,1.3,6],[1500,1.3,6]],grain:.36,irr:.17,sat:3.0,adm:.30,vol:.86,crepite:1},
  berline:{nom:'6 cylindres en ligne turbo',mot:'Lisse et feutré, avec un petit sifflement',al:PAIR(6),ral:720,max:6900,tube:[1.5,1.5],ret:.52,sourd:2500,res:[[140,1.2,6],[390,1.3,6],[980,1.2,3]],grain:.11,irr:.04,sat:1.5,adm:.26,vol:.92,turbo:.40,crepite:.15},
  limousine:{nom:'V12 silencieux',mot:'Un velours très discret, presque un souffle',al:PAIR(12),ral:600,max:5600,tube:[2.6,2.7],ret:.42,sourd:900,res:[[110,1.1,5],[260,1.2,4]],grain:.08,irr:.03,sat:1.1,adm:.18,vol:.74,crepite:0}};
// Le moteur choisi au garage : 'moteur1' électrique, 'moteur2' celui d'origine de la voiture, 'moteur3' V8 turbo.
// Le V8 turbo garde une part de l'échappement de la voiture, pour ne pas sonner pareil sur un buggy et sur une limousine.
const V8=[[0,0],[1/8,1],[2/8,1],[3/8,0],[4/8,1],[5/8,0],[6/8,0],[7/8,1]],mi=(a,b,t)=>a+(b-a)*t;
export function moteurDe(k,mot='moteur2'){const m=MOTEURS[k]||MOTEURS.supercar;if(mot!=='moteur3')return m;
  return{...m,nom:'V8 turbo',mot:'Grave et rageur, le turbo siffle puis souffle quand on lève le pied',al:V8,ral:Math.round(m.ral*.82),max:Math.round(mi(m.max,5600,.65)),tube:m.tube.map((t,i)=>mi(t,2.05+.2*i,.6)),ret:.68,sourd:mi(m.sourd,2900,.5),res:[[78,1.1,9],...m.res.map(([f,w,g])=>[f*.72,w,g*.7])],grain:mi(m.grain,.26,.6),irr:.12,sat:mi(m.sat,2.8,.7),adm:.34,vol:mi(m.vol,1.06,.6),turbo:1.5,crepite:Math.max(.55,m.crepite)}}
// Le moteur électrique : hauteur du sifflement et brillance, selon la voiture.
const ELEC={supercar:[1.3,1.25],gt:[1,1],cabrio:[1.14,1.1],suv:[.70,.75],buggy:[1.5,1.5],berline:[.88,.7],limousine:[.58,.4]};
export const REGIMES=[0,.14,.29,.45,.62,.80,1],FS=32000;
export const tours=(m,r)=>m.ral+(m.max-m.ral)*r;
const hasard=g=>()=>{g|=0;g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// filtres du second ordre (résonance, passe-bas, passe-haut), appliqués en rond pour que la boucle se referme sans clic
function filtre(x,type,f,q,db=0){const w=2*Math.PI*Math.min(f,FS*.46)/FS,c=Math.cos(w),a=Math.sin(w)/(2*q),A=10**(db/40);let b0,b1,b2,a0,a1=-2*c,a2;
  if(type==='pic'){b0=1+a*A;b1=-2*c;b2=1-a*A;a0=1+a/A;a2=1-a/A}else if(type==='bas'){b1=1-c;b0=b2=b1/2;a0=1+a;a2=1-a}else if(type==='haut'){b1=-1-c;b0=b2=-b1/2;a0=1+a;a2=1-a}else{b0=a;b1=0;b2=-a;a0=1+a;a2=1-a}
  b0/=a0;b1/=a0;b2/=a0;a1/=a0;a2/=a0;const n=x.length;let x1=0,x2=0,y1=0,y2=0;for(let p=0;p<2;p++)for(let i=p?0:Math.max(0,n-6000);i<n;i++){const v=x[i],y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=y;if(p)x[i]=0,s_[i]=y}
  for(let i=0;i<n;i++)x[i]=s_[i];return x}
let s_=new Float32Array(1);
/** une boucle stéréo du moteur m au régime r (0..1), charge ch (1 = accélérateur, 0 = pied levé) */
export function boucle(m,r,ch,graine=1){
  const rnd=hasard(graine*977+Math.round(r*100)*31+ch*7),T=120/tours(m,r),cy=Math.max(4,Math.round(.85/T)),n=Math.round(cy*T*FS);if(s_.length<n)s_=new Float32Array(n);
  const E=[new Float32Array(n),new Float32Array(n)],souffle=new Float32Array(n),cyl=m.al.map(()=>1+(rnd()-.5)*2*m.irr),pas=T*FS;
  // chaque explosion : montée brutale, détente, puis dépression, avec un souffle turbulent par-dessus
  const mont=Math.max(2,FS*.00022),det=Math.min(pas*.075,FS*.0062),lon=Math.ceil(det*5.5),force=ch?1:.40;
  for(let c=0;c<cy;c++)m.al.forEach(([p,b],k)=>{const jit=(rnd()-.5)*m.irr*.05*pas*(1-.6*r),g=cyl[k]*(1+(rnd()-.5)*m.irr*(ch?1.1:2.2))*force,o=(c+p)*pas+jit,i0=Math.floor(o),e=E[b],gr=m.grain*(.55+.8*r)*(ch?1:.7);let bl=0;
    for(let j=0;j<lon;j++){const t=j-(o-i0);if(t<0)continue;const a=(1-Math.exp(-t/mont))*Math.exp(-t/det),d=-.34*Math.exp(-(((t-det*2.6)/(det*1.1))**2));bl+=.55*((rnd()*2-1)-bl);const i=((i0+j)%n+n)%n;e[i]+=g*(a+d+a*bl*gr*2.4);souffle[i]+=g*a}});
  // l'onde rebondit dans chaque tuyau d'échappement
  for(const b of[0,1]){const D=2*m.tube[b]/(ch?560:500)*FS,di=Math.floor(D),df=D-di,L=di+2,buf=new Float32Array(L),e=E[b];let w=0,lp=0,moy=0;for(let i=0;i<n;i++)moy+=e[i]/n;for(let p=0;p<3;p++)for(let i=0;i<n;i++){const u=buf[(w-di+L)%L]*(1-df)+buf[(w-di-1+L)%L]*df;lp+=.52*(u-lp);const y=e[i]-moy-m.ret*lp;buf[w]=y;w=(w+1)%L;if(p===2)s_[i]=y}for(let i=0;i<n;i++)e[i]=s_[i]}
  // admission (grondement d'air) et mécanique (soupapes, chaînes)
  const adm=new Float32Array(n),mec=new Float32Array(n);let q=0;for(let i=0;i<n;i++){const z=rnd()*2-1;q+=.35*(z-q);adm[i]=q*(.25+souffle[i]);const ph=(i/pas*m.al.length*2)%1;mec[i]=z*Math.exp(-ph*7)}
  filtre(adm,'bande',420+900*r,.8);filtre(mec,'bande',3300+1800*r,1.1);
  const S=[new Float32Array(n),new Float32Array(n)],coupe=m.sourd*(.42+.58*r)*(ch?1:.55);
  for(const b of[0,1])for(let i=0;i<n;i++)S[b][i]=E[b][i]*.70+E[1-b][i]*.30;
  for(const x of S){filtre(x,'haut',34,.7);for(const[f,w,g]of m.res)filtre(x,'pic',f*(.94+.12*r),w,g*(ch?1:.75));let e=0;for(let i=0;i<n;i++)e+=x[i]*x[i];const k=m.sat*(ch?1:.55)*(.75+.5*r)/(Math.sqrt(e/n)*2.4+1e-6);for(let i=0;i<n;i++){const v=x[i]*k;x[i]=Math.tanh(v+.18*v*v*Math.exp(-v*v))}
    filtre(x,'bas',coupe,.75);filtre(x,'bas',coupe*1.9,.6)}
  // niveau égal d'une boucle à l'autre, un peu plus fort dans les tours
  let e=0;for(let i=0;i<n;i++){const a=adm[i]*m.adm*(ch?1:.25)*(.5+r)*1.35,z=mec[i]*.050*(.5+r);S[0][i]+=a*.8+z;S[1][i]+=a+z*.8;e+=S[0][i]**2+S[1][i]**2}
  const v=m.vol*(.150+.075*r)*(ch?1:.52)/Math.sqrt(e/n/2);for(const x of S)for(let i=0;i<n;i++)x[i]=Math.max(-.95,Math.min(.95,x[i]*v));return S}
/** toutes les boucles d'une voiture : [régime][charge] = [gauche, droite] */
export const boucles=m=>REGIMES.map((r,i)=>[boucle(m,r,0,i+1),boucle(m,r,1,i+1)]);
/** le moteur en marche dans un contexte audio. sortie : nœud de destination ; mot : moteur choisi au garage */
export function allumer(C,sortie,k,mot='moteur2'){
  const m=moteurDe(k,mot),opt={electrique:mot==='moteur1'},[haut,bril]=ELEC[k]||ELEC.supercar,g=C.createGain(),f=C.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=9000;f.Q.value=.5;f.connect(g).connect(sortie);
  const src=[],el=[],os=(type,v,d=f)=>{const o=C.createOscillator(),a=C.createGain();o.type=type;a.gain.value=v;o.connect(a).connect(d);o.start();src.push(o);return{o,a}};
  let B=[];if(opt.electrique)for(const[t,x,v]of[['sine',1,.26],['sine',2.02,.12],['triangle',5.98,.055*bril],['sine',9.03,.05*bril],['sine',16.1,.028*bril]])el.push({...os(t,v),x});
  else B=boucles(m).map((L,i)=>L.map(S=>{const b=C.createBuffer(2,S[0].length,FS);S.forEach((x,c)=>b.getChannelData(c).set(x));const s=C.createBufferSource(),a=C.createGain();s.buffer=b;s.loop=true;a.gain.value=0;s.connect(a).connect(f);s.start(0,Math.random()*b.duration*.9);src.push(s);return{s,a,t:tours(m,REGIMES[i])}}));
  const tb=opt.electrique?0:m.turbo||0,si=tb?[os('sine',0),os('sine',0)]:null;
  let br=null;const bruit=()=>{if(!br){br=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=br.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=C.createBufferSource();s.buffer=br;s.loop=true;return s};
  const bouffee=(type,f0,f1,q,v,d,at=0)=>{const t=C.currentTime+at,s=bruit(),b=C.createBiquadFilter(),a=C.createGain();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+Math.min(.012,d*.15));a.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b).connect(a).connect(g);s.start(t,Math.random()*.8);s.stop(t+d+.02)};
  const claque=(v,at=0)=>{bouffee('bandpass',900+700*Math.random(),160,.9,v*1.5,.05+.05*Math.random(),at);bouffee('lowpass',260,70,1.2,v*1.3,.09,at)};
  let r=0,ch=0,pr=0,avant=0,coupe=0,mort=false;
  return{m,etat:()=>({r,ch,tours:Math.round(tours(m,r))}),
    /** r : régime voulu 0..1 ; gaz : 0..1 ; dt en secondes ; change : une vitesse vient de passer */
    regler(rv,gaz,dt=1/60,change=0){if(mort)return;const t=C.currentTime;if(change>0){coupe=.11;if(!opt.electrique&&gaz>.4&&m.crepite>.3)claque(.16+.14*m.crepite,.03)}coupe-=dt;const G=coupe>0?0:gaz;
      r+=(rv-r)*(1-Math.exp(-dt*(change||coupe>0?26:14)));r=Math.max(0,Math.min(1.04,r));ch+=(G-ch)*(1-Math.exp(-dt*(G>ch?16:11)));
      if(el.length){const b=(70+r*620)*haut;for(const e of el)e.o.frequency.setTargetAtTime(b*e.x,t,.04);g.gain.setTargetAtTime((.27+.43*r)*(.35+.65*ch),t,.06);f.frequency.setTargetAtTime(2500+7000*r,t,.05);return}
      let i=0;while(i<REGIMES.length-2&&r>REGIMES[i+1])i++;const u=Math.max(0,Math.min(1,(r-REGIMES[i])/(REGIMES[i+1]-REGIMES[i]))),now=tours(m,r),c1=Math.sin(ch*Math.PI/2),c0=Math.cos(ch*Math.PI/2);
      B.forEach((L,j)=>{const w=j===i?Math.cos(u*Math.PI/2):j===i+1?Math.sin(u*Math.PI/2):0;L.forEach((b,c)=>{b.a.gain.setTargetAtTime(w*(c?c1:c0),t,.018);if(w>0)b.s.playbackRate.setTargetAtTime(now/b.t,t,.018)})});
      g.gain.setTargetAtTime(1,t,.05);
      if(si){pr+=(ch*Math.min(1,r*1.7)-pr)*(1-Math.exp(-dt*(ch>.5?2.2:5)));const w=1500+pr*5200;si[0].o.frequency.setTargetAtTime(w,t,.05);si[1].o.frequency.setTargetAtTime(w*1.51,t,.05);si[0].a.gain.setTargetAtTime(tb*pr*pr*.030,t,.05);si[1].a.gain.setTargetAtTime(tb*pr*pr*.010,t,.05)}
      if(avant>.6&&G<.3){if(si&&pr>.45)bouffee('bandpass',3800,900,1.1,.16*tb*pr,.30);if(coupe<=0&&r>.42&&m.crepite>.1){const n=Math.round(m.crepite*(2+Math.random()*5));for(let k=0;k<n;k++)claque(m.crepite*(.08+.15*Math.random()),.06+k*.075+Math.random()*.06)}avant=0}
      if(G>avant)avant=G},
    couper(){if(mort)return;mort=true;g.gain.setTargetAtTime(0,C.currentTime,.05);setTimeout(()=>{for(const s of src)try{s.stop()}catch(e){}g.disconnect()},350)}}}
/** boîte de vitesses : de la vitesse (m/s) au régime, avec un peu de retenue entre deux rapports */
export function boite(mot){if(mot==='moteur1')return v=>({r:Math.min(1,Math.max(0,v)/58),rapport:1,change:0});/* pas de vitesses à passer en électrique */const V=[0,11,20,30,41,53,96];let i=1;return v=>{v=Math.max(0,v);let c=0;if(i<6&&v>V[i]){i++;c=1}else if(i>1&&v<V[i-1]*.86){i--;c=-1}const b=V[i-1]*.60;return{r:i===1?.05+.95*Math.min(1,v/V[1]):Math.max(.12,Math.min(1,.18+.82*(v-b)/(V[i]-b))),rapport:i,change:c}}}
