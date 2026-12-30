{
const $=i=>document.getElementById(i), scene=$('scene'), cv=$('jeu'), cx=cv.getContext('2d'), DT=1/60, RP=24, VIE=400;
let G=null, T=null, id='iles', t=0, vue={x0:0,y0:0,x1:W,y1:H,s:1}, SW=0,SH=0,DPR=1,tourne=false,fond=null, pause=false, demo=null;
const defaut={modes:{renard:1,grenouille:2,herisson:2,raton:0},carte:'iles',niveau:1,son:true,mus:true,vic:{},aide:0,ars:{...ARSENAUX.street.q}};
let R=defaut;try{R=Object.assign({},defaut,JSON.parse(localStorage.getItem('chamaille')||'{}'))}catch{}
if(!CARTES[R.carte])R.carte=Object.keys(CARTES)[0];
for(const a of LISTE)if(!(R.ars[a]>=-1))R.ars[a]=0;
const garde=()=>{try{localStorage.setItem('chamaille',JSON.stringify(R))}catch{}};
Sons.on=R.son;Sons.mus=R.mus;

// ————— collisions —————
// le corps va des pieds (p.y+RP) à la tête (p.y-TETE)
const TETE=46, loin=(p,x,y)=>Math.hypot(p.x-x,y-clamp(y,p.y-TETE,p.y));
const plein=(x,y)=>{x|=0;y|=0;return x>=0&&x<W&&y>=0&&y<H&&T.m[y*W+x]===1};
const PTS=[];for(let i=0;i<14;i++)PTS.push([Math.cos(i/14*TAU+Math.PI/2)*(RP*.62),Math.sin(i/14*TAU+Math.PI/2)*RP]);
const libre=(x,y)=>{for(const[a,b]of PTS)if(plein(x+a,y+b))return false;return true};
const ausol=p=>!libre(p.x,p.y+1.5)||p.y>=H-RP;
function pas(p,s){ // un pixel de marche
  if(p.x+s<RP||p.x+s>W-RP)return false;
  for(let k=0;k<=4;k++)if(libre(p.x+s,p.y-k)){p.x+=s;p.y-=k;if(p.sol)for(let j=0;j<5&&libre(p.x,p.y+1);j++)p.y++;return true}
  return false}
function saute(p){
  const M=CARTES[id],nage=p.y>G.eau-12,f=Math.sqrt(M.g/.32)*(p.k==='grenouille'?12.4:9.2);
  if(p.colle>0)return;
  if(p.sol||nage){p.vy=-f*(nage?1.15:1);p.sauts=1}else if(p.k==='renard'&&p.sauts<2){p.vy=-f*.95;p.sauts=2;poussiere(p.x,p.y+RP,5,'#fff')}else return;
  p.sol=false;p.vx=p.sens*(p.pousse?3.4:0);p.ecr=1.25;Sons.saut()}
function bougeAnimal(p){
  const M=CARTES[id];
  if(!libre(p.x,p.y)){let k=0;while(k<70&&!libre(p.x,p.y)){p.y--;k++}}
  const eau=p.y>G.eau+4;
  if(p.y<0)p.vy+=.1;
  p.vy+=M.g;if(eau){p.vy-=M.g*1.7;p.vy*=.9;p.vx*=.95}
  p.vx=clamp(p.vx,-16,16);p.vy=clamp(p.vy,-18,17);
  p.sol=ausol(p)&&p.vy>=0;
  if(p.sol){p.vx*=p.toupie>0?.985:.78;if(p.pousse&&!p.colle){const v=p.k==='renard'?2.6:2.3;p.mv=(p.mv||0)+v;while(p.mv>=1){if(!pas(p,p.pousse)){p.mv=0;break}p.mv--}p.marche=true}else p.marche=false}
  else{p.marche=false;if(p.pousse&&!p.colle&&Math.abs(p.vx)<3.6)p.vx+=p.pousse*.35}
  let n=Math.ceil(Math.max(Math.abs(p.vx),Math.abs(p.vy))/2)||1;
  for(let i=0;i<n;i++){const nx=clamp(p.x+p.vx/n,RP,W-RP);
    if(libre(nx,p.y))p.x=nx;else if(p.sol&&libre(nx,p.y-3)){p.x=nx;p.y-=3}else p.vx*=-.35;
    const ny=p.y+p.vy/n;if(ny>H-RP){p.y=H-RP;p.vy=0;p.sol=true}
    else if(libre(p.x,ny))p.y=ny;else{if(p.vy>0){if(p.vy>5){p.ecr=.72;poussiere(p.x,p.y+RP,4,'#fff8')}p.sol=true;p.sauts=0}p.vy=0}}
  if(eau&&!p.mouille){p.mouille=true;Sons.plouf();eclabousse(p.x)}if(p.y<G.eau-14)p.mouille=false;
  if(p.toupie>0){p.toupie--;if(p.toupie%6===0)G.fx.push({k:'fumee',x:p.x,y:p.y+14,vx:rnd(-2,2),vy:-.5,v:.8,d:.05,q:7,col:p.toupie%12?'#38e0c8':'#ff2f8f'});for(const q of G.p)if(q!==p&&q.vie>0&&!p.touches.includes(q)&&Math.hypot(q.x-p.x,q.y-p.y)<RP*2+8){p.touches.push(q);blesse(q,ARMES.coupole.deg*(q.k==='herisson'?.93:1),Math.sign(q.x-p.x||1)*8,-7);p.vx*=.6;Sons.boum(50)}if(p.sol&&Math.abs(p.vx)<.5&&p.toupie>25)p.toupie=25}
  p.ecr+=(1-p.ecr)*.16;p.mal=Math.max(0,p.mal-DT);p.vieAff+=(p.vie-p.vieAff)*.12}
const calme=p=>(p.sol&&Math.abs(p.vx)<.4)||(p.y>G.eau-8&&Math.abs(p.vy)<1.2&&Math.abs(p.vx)<.6);

// ————— projectiles : la même règle sert au jeu, au tracé et à l'ordinateur —————
function lance(p,arme,ang,pui){const v=CARTES[id].v*pui*(arme==='coupole'?.85:1);if(arme==='coupole')return{k:arme,x:p.x,y:p.y-6,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,n:0,o:p,fore:0};return{k:arme,x:p.x+Math.cos(ang)*34,y:p.y-16+Math.sin(ang)*34,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,n:0,o:p,fore:0}}
const LEGER={vinyle:.22,punchline:.5};
function avance(b){ // renvoie 'choc', 'perdu' ou rien
  b.n++;b.vy+=CARTES[id].g*(b.k==='foreuse'&&b.fore?0:LEGER[b.k]||1);
  const n=Math.ceil(Math.hypot(b.vx,b.vy)/4)||1;
  for(let i=0;i<n;i++){const nx=b.x+b.vx/n,ny=b.y+b.vy/n;
    if(b.n>1||i>4)for(const p of G.p)if(p.vie>0&&(p!==b.o||b.n>22)&&loin(p,nx,ny)<RP+1&&b.k!=='grenade'){b.x=nx;b.y=ny;b.t=p;return'choc'}
    const s=plein(nx,ny);
    if(b.k==='grenade'){if(s){const e=6;let gx=0,gy=0;for(let a=0;a<12;a++){const u=Math.cos(a/12*TAU),w=Math.sin(a/12*TAU);if(plein(nx+u*e,ny+w*e)){gx-=u;gy-=w}}const l=Math.hypot(gx,gy)||1;gx/=l;gy/=l;const d=b.vx*gx+b.vy*gy;if(d<0){b.vx=(b.vx-2*d*gx)*.62;b.vy=(b.vy-2*d*gy)*.52;b.reb=Math.abs(d)}else{b.y-=2}break}}
    else if(b.k==='foreuse'){if(s){if(!b.fore){const l=Math.hypot(b.vx,b.vy)||1;b.vx*=6/l;b.vy*=6/l}b.fore++;if(b.fore>75)return'choc'}else if(b.fore>20&&!plein(nx+b.vx*2,ny+b.vy*2)){return'choc'}}
    else if(b.k==='vinyle'){if(s){b.ric=(b.ric||0)+1;if(b.ric>5)return'choc';const mx=plein(nx,b.y),my=plein(b.x,ny);if(mx||!my)b.vx*=-.94;if(my||!mx)b.vy*=-.94;b.reb=3;b.o=b.ric>1?{}:b.o;break}}
    else if(s)return'choc';
    b.x=nx;b.y=ny}
  if(b.k==='grenade'){if(b.y>G.eau){b.vx*=.93;b.vy*=.9}if(b.n>=180)return'choc'}
  else if(b.y>G.eau+16)return'perdu';
  if(b.x<-250||b.x>W+250||b.y>H+60)return'perdu'}
const lancerCanard=x=>{let y=60;for(;y<G.eau;y+=6)for(let d=-50;d<=50;d+=25)if(plein(x+d,y+30))return y;return y};
function degats(p,x,y,Ray,deg){const d=Math.max(0,loin(p,x,y)-RP);if(d>=Ray)return 0;const f=1-d/Ray;return deg*(.3+.7*f)*(p.k==='herisson'?.93:1)}

function creuse(x,y,r){
  for(let j=Math.max(0,y-r|0);j<=Math.min(H-1,y+r);j++)for(let i=Math.max(0,x-r|0);i<=Math.min(W-1,x+r);i++)if((i-x)**2+(j-y)**2<r*r)T.m[j*W+i]=0;
  const c=T.c;c.globalCompositeOperation='destination-out';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalCompositeOperation='source-atop';c.strokeStyle='#1a0d2466';c.lineWidth=9;c.beginPath();c.arc(x,y,r+3,0,TAU);c.stroke();c.strokeStyle='#1a0d2433';c.lineWidth=22;c.stroke();c.globalCompositeOperation='source-over';
  T.deco=T.deco.filter(d=>{if(plein(d.x,d.y+5)&&Math.hypot(d.x-x,d.y-y)>r)return true;for(let i=0;i<8;i++)G.fx.push({k:'eclat',x:d.x+rnd(-15,15),y:d.y-rnd(5,50),vx:rnd(-4,4),vy:rnd(-6,-1),v:1,d:.02,q:rnd(3,7),col:CARTES[id].herbe});return false})}
const poussiere=(x,y,n,col)=>{for(let i=0;i<n;i++)G.fx.push({k:'fumee',x:x+rnd(-10,10),y,vx:rnd(-1.4,1.4),vy:rnd(-1,-.1),v:1,d:.04,q:rnd(4,9),col})};
const eclabousse=x=>{for(let i=0;i<16;i++)G.fx.push({k:'eclat',x:x+rnd(-14,14),y:G.eau,vx:rnd(-3,3),vy:rnd(-8,-3),v:1,d:.025,q:rnd(3,6),col:CARTES[id].ecume})};
function blesse(p,d,vx=0,vy=0){if(p.vie<=0)return;d=Math.round(d);p.vie=Math.max(0,p.vie-d);p.mal=1;p.vx+=vx;p.vy+=vy;p.sol=false;G.fx.push({k:'txt',x:p.x,y:p.y-84,vx:0,vy:-1.1,v:1,d:.014,txt:'-'+d,col:'#fff'});Sons.aie();const o=G.p[G.tour];if(o&&o!==p)o.score+=d}
function boum(x,y,Ray,deg,b,souffle=1,trou=.8){
  if(trou)creuse(x,y,Ray*trou);G.sec=Math.min(26,G.sec+Ray*.17);Sons.boum(Ray);
  G.fx.push({k:'eclair',x,y,v:1,d:.09,q:Ray});for(let i=0;i<Ray/5;i++){const a=rnd(0,TAU),v=rnd(1,Ray*.075);G.fx.push({k:'feu',x:x+Math.cos(a)*Ray*.25,y:y+Math.sin(a)*Ray*.25,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,v:1,d:rnd(.02,.04),q:rnd(.16,.36)*Ray})}
  for(let i=0;i<Ray/6;i++)G.fx.push({k:'eclat',x,y,vx:rnd(-8,8),vy:rnd(-11,-2),v:1,d:.016,q:rnd(3,8),col:CARTES[id].sol[i%2]});
  for(const p of G.p){if(p.vie<=0)continue;const d=degats(p,x,y,Ray,deg);if(d>0){let a=Math.atan2(p.y-18-y,p.x-x);const f=(2.5+d/deg*Ray*.075)*souffle;blesse(p,d,Math.cos(a)*f,Math.sin(a)*f-3)}}
  for(const c of G.caisses)if(Math.hypot(c.x-x,c.y-y)<Ray)c.mort=true}

function tire(p,arme,ang,pui){
  if(G.phase!=='tour'||p.mun[arme]<=0)return;p.mun[arme]--;p.sens=Math.cos(ang)<0?-1:1;p.visee=ang;p.recul=1;
  const b=lance(p,arme,ang,pui);
  if(arme==='coupole'){p.vx=b.vx;p.vy=b.vy;p.sol=false;p.y-=3;p.toupie=130;p.touches=[];p.pousse=0;Sons.scratch()}
  else if(arme==='lowrider'){G.e.push({k:'lowrider',x:p.x+p.sens*30,y:p.y-14,vy:-4,dir:p.sens,n:0,o:p});Sons.klaxon()}
  else{if(arme==='peinture')b.col=PEINTURES[Math.random()*6|0];if(arme==='punchline')b.mot=REPLIQUES[Math.random()*REPLIQUES.length|0];if(p.aveugle&&arme!=='bulle'){const a=rnd(-.22,.22),c=Math.cos(a),d=Math.sin(a);[b.vx,b.vy]=[b.vx*c-b.vy*d,b.vx*d+b.vy*c]}G.b.push(b);arme==='vinyle'?Sons.scratch():Sons.tir()}
  poussiere(b.x,b.y,5,'#fffc');
  if(arme==='bulle'){G.bulle=true}else{G.phase='vol';G.reste=4}
  if(R.aide<2&&p.mode===1){R.aide++;garde()}majUI()}
function impact(b){const A=ARMES[b.k],{x,y}=b;
  if(b.k==='bulle'){const p=b.o;let yy=y-RP;for(let k=0;k<90&&!libre(x,yy);k+=2)yy-=2;poussiere(p.x,p.y,12,'#9ff3ff');p.x=clamp(x,RP,W-RP);p.y=yy;p.vx=p.vy=0;poussiere(p.x,p.y,12,'#9ff3ff');Sons.pouf();return}
  if(b.k==='boombox'){G.e.push({k:'boombox',x:b.t?b.t.x:clamp(x,20,W-20),y:y-10,vy:0,n:0});return}
  if(b.k==='dentier'){G.e.push({k:'dentier',x:clamp(x,20,W-20),y:y-14,vy:-3,n:0,o:b.o,dir:Math.sign(b.vx)||1});Sons.clac();return}
  if(b.k==='basket'){boum(x,y,A.R,A.deg,b,.5,.25);G.e.push({k:'nuage',x,y,tours:4,n:0});Sons.pouf();return}
  if(b.k==='pigeons'){const dir=Math.random()<.5?1:-1;for(let i=0;i<6;i++)G.e.push({k:'pigeon',x:dir>0?-60-i*62:W+60+i*62,y:70+(i%3)*22,dir,cx:clamp(x,30,W-30)+dir*(2.5-i)*58,n:i*7});Sons.roucoule();return}
  if(b.k==='peinture'){boum(x,y,A.R,A.deg,b,.6,.3);barbouille(x,y,A.R,[b.col,...PEINTURES]);for(const p of G.p)if(p.vie>0&&loin(p,x,y)<A.R+RP){p.aveugle=p===G.p[G.tour]?2:1;p.coul=b.col}for(let i=0;i<34;i++)G.fx.push({k:'eclat',x,y,vx:rnd(-10,10),vy:rnd(-11,1),v:1,d:.014,q:rnd(5,12),col:i%3?b.col:PEINTURES[i%6]});return}
  if(b.k==='punchline'){boum(x,y,A.R,A.deg,b,2.6,.5);G.fx.push({k:'txt',x,y:y-30,vx:0,vy:-.7,v:1,d:.01,txt:b.mot+' !',col:'#ff5b97'});return}
  if(b.k==='vinyle'){boum(x,y,A.R,A.deg,b,1,.6);for(let i=0;i<10;i++)G.fx.push({k:'eclat',x,y,vx:rnd(-8,8),vy:rnd(-8,1),v:1,d:.02,q:rnd(3,7),col:'#1d1826'});return}
  if(b.k==='crotte'){boum(x,y,44,50,b,.5,.35);barbouille(x,y,34,['#fff','#e4e8f0']);return}
  if(b.k==='canard'){b.k='fusee';G.c.push({x,y:-160,vy:6});Sons.coin();G.fx.push({k:'txt',x,y:y-40,vx:0,vy:-.6,v:1,d:.012,txt:'Coin ?',col:'#ffd52e'});return}
  boum(x,y,A?A.R:42,A?A.deg:40);
  if(b.k==='pasteque')for(let i=0;i<6;i++)G.b.push({k:'morceau',x,y:y-12,vx:(i-2.5)*1.9*Math.sqrt(CARTES[id].g/.32)+b.vx*.1,vy:-(6+i%3*1.6)*Math.sqrt(CARTES[id].g/.32),n:0,o:{},fore:0});
  if(b.k==='ruche')for(let i=0;i<10;i++)G.ab.push({x:x+rnd(-20,20),y:y-15+rnd(-20,20),vx:rnd(-5,5),vy:rnd(-6,0),v:240+i*4,o:b.o,p:rnd(0,9)});
  if(b.k==='glu'){for(const p of G.p)if(p.vie>0&&Math.hypot(p.x-x,p.y-y)<A.R+RP)p.colle=p===G.p[G.tour]?2:1;for(let i=0;i<26;i++)G.fx.push({k:'eclat',x,y,vx:rnd(-9,9),vy:rnd(-10,1),v:1,d:.014,q:rnd(5,11),col:'#ff62b0'})}}

// taches de peinture sur ce qui reste du décor
function barbouille(x,y,R,cols){const c=T.c;c.save();c.globalCompositeOperation='source-atop';for(let i=0;i<26;i++){const a=rnd(0,TAU),d=R*rnd(.25,1.15),q=R*rnd(.06,.24);c.fillStyle=cols[i<14?0:Math.random()*cols.length|0];const X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;c.beginPath();c.arc(X,Y,q,0,TAU);c.fill();if(i%3===0){c.beginPath();c.roundRect(X-q*.3,Y,q*.6,q*rnd(2,4),q*.3);c.fill()}}c.restore()}
// objets posés ou en mouvement ; renvoie 'boum' ou 'fin'. Sert aussi à l'ordinateur pour prévoir le lowrider.
function roule(o){ // lowrider
  o.n++;o.vy+=CARTES[id].g;const bas=(x,y)=>plein(x,y+22)||plein(x-26,y+20)||plein(x+26,y+20);
  let nx=o.x+o.dir*6.2;let k=0;while(k<16&&(plein(nx+o.dir*36,o.y+10-k)||plein(nx+o.dir*36,o.y-10-k)))k+=2;if(k>=16)return'boum';o.y-=k;o.x=nx;
  o.y+=clamp(o.vy,-16,14);if(o.vy>=0&&bas(o.x,o.y)){let j=0;while(j++<18&&bas(o.x,o.y))o.y--;o.vy=o.n%3?-5.4:-7.5;o.saut=1}
  for(const p of G.p)if(p.vie>0&&(p!==o.o||o.n>60)&&Math.abs(p.x-o.x)<RP+34&&loin(p,p.x,o.y)<RP+18)return'boum';
  if(o.y>G.eau+10)return'fin';if(o.x<-120||o.x>W+120)return'fin';if(o.n>420)return'boum'}
function objets(){
  for(const o of G.e){
    if(o.k==='lowrider'){o.saut=0;const r=roule(o);if(o.saut)Sons.rebond();if(o.n%3===0)G.fx.push({k:'fumee',x:o.x-o.dir*50,y:o.y+12,vx:-o.dir,vy:-.3,v:.8,d:.04,q:6,col:'#fff'});if(r){o.fin=1;if(r==='boum')boum(o.x+o.dir*30,o.y,ARMES.lowrider.R,ARMES.lowrider.deg);else if(o.y>G.eau){Sons.plouf();eclabousse(o.x)}}}
    if(o.k==='boombox'){o.vy+=CARTES[id].g;for(let i=0;i<Math.max(1,o.vy);i++)if(!plein(o.x,o.y+20)&&!plein(o.x-14,o.y+20)&&!plein(o.x+14,o.y+20))o.y++;else{o.vy=0;break}
      if(o.y>G.eau+6){o.fin=1;Sons.plouf();eclabousse(o.x);continue}o.n++;if(o.n%38===0){const A=ARMES.boombox;Sons.basse();G.sec=Math.max(G.sec,11);G.fx.push({k:'onde',x:o.x,y:o.y,v:1,d:.035,q:A.R});for(const p of G.p){if(p.vie<=0)continue;const d=Math.max(0,loin(p,o.x,o.y)-RP);if(d<A.R){const f=1-d/A.R,a=Math.atan2(p.y-30-o.y,p.x-o.x||.1);blesse(p,A.deg*(.4+.6*f)*(p.k==='herisson'?.93:1),Math.sign(p.x-o.x||1)*(3+6*f),Math.min(-3,Math.sin(a)*7*f))}}}if(o.n>=165){o.fin=1;poussiere(o.x,o.y,10,'#fff')}}
    if(o.k==='dentier'){o.n++;let c=null,m=1e9;for(const p of G.p)if(p.vie>0&&p!==o.o){const d=Math.abs(p.x-o.x)+Math.abs(p.y-o.y)*.5;if(d<m){m=d;c=p}}if(c)o.dir=Math.sign(c.x-o.x)||o.dir;
      o.vy+=CARTES[id].g;const sol=()=>plein(o.x,o.y+13)||plein(o.x-8,o.y+12)||plein(o.x+8,o.y+12);let k=0;const nx=clamp(o.x+o.dir*3,12,W-12);while(k<14&&plein(nx+o.dir*10,o.y+6-k))k++;if(k<14){o.x=nx;o.y-=k}else if(sol())o.vy=-9*Math.sqrt(CARTES[id].g/.32);
      o.y+=clamp(o.vy,-14,12);if(o.vy>=0&&sol()){let j=0;while(j++<16&&sol())o.y--;o.vy=o.n%2?0:-2}if(o.n%9===0)Sons.clac();
      if(c&&loin(c,o.x,o.y)<RP+13){o.fin=1;blesse(c,ARMES.dentier.deg*(c.k==='herisson'?.93:1),o.dir*6,-6);Sons.clac();Sons.boum(40);for(let i=0;i<16;i++)G.fx.push({k:'eclat',x:o.x,y:o.y,vx:rnd(-7,7),vy:rnd(-9,0),v:1,d:.02,q:rnd(3,6),col:'#ffd21f'});G.fx.push({k:'txt',x:o.x,y:o.y-20,vx:0,vy:-.6,v:1,d:.014,txt:'CROC !',col:'#ffd21f'})}
      else if(o.y>G.eau+8){o.fin=1;Sons.plouf();eclabousse(o.x)}else if(o.n>260){o.fin=1;boum(o.x,o.y,50,45)}}
    if(o.k==='pigeon'){o.n++;o.x+=o.dir*9;if(!o.fait&&(o.x-o.cx)*o.dir>=0){o.fait=1;Sons.ton(900,300,.12,.12);G.b.push({k:'crotte',x:o.x,y:o.y+14,vx:o.dir*.6,vy:1,n:0,o:{},fore:0})}if(o.x<-500||o.x>W+500)if(o.fait)o.fin=1}
    if(o.k==='nuage')o.n++}
  G.e=G.e.filter(o=>!o.fin)}

// ————— partie —————
function nouvelle(){
  id=R.carte;T=construitTerrain(id);fond=null;
  const ks=Object.keys(R.modes).filter(k=>R.modes[k]);for(let i=ks.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ks[i],ks[j]]=[ks[j],ks[i]]}
  G={p:[],b:[],e:[],ab:[],c:[],fx:[],caisses:[],eau:MER,eauC:MER,tour:-1,nt:0,manche:0,phase:'debut',temps:0,sec:0,arme:'roquette',att:0};
  ks.forEach((k,i)=>{const x=(i+.5)/ks.length*(W-240)+120+rnd(-60,60);const q=place(x);const mun={};for(const a of LISTE){const q=R.ars[a];mun[a]=q<0?Infinity:q&&k==='raton'?q+1:q}
    G.p.push({k,mode:R.modes[k],x:q[0],y:q[1],vx:0,vy:0,vie:VIE,vieAff:VIE,sens:q[0]<W/2?1:-1,mun,colle:0,mal:0,ecr:1,sauts:0,pousse:0,recul:0,score:0,sol:false,joie:0})});
  pause=false;$('menu').hidden=true;$('fin').hidden=true;$('pause').hidden=true;$('hud').hidden=false;$('fiches').innerHTML=G.p.map((p,i)=>`<div class="fiche" id="f${i}"><canvas width="88" height="88"></canvas><div><b>${ANIMAUX[p.k].nom}</b><i><u style="background:${ANIMAUX[p.k].couleur}"></u></i></div></div>`).join('');
  G.p.forEach((p,i)=>portrait($('f'+i).firstChild,p.k,true));suivant()}
function place(x0){for(let k=0;k<60;k++){const x=clamp(x0+(k%2?1:-1)*k*14,60,W-60)|0,ys=[];for(let y=40;y<MER-40;y++)if(plein(x,y)&&!plein(x,y-1))ys.push(y);if(ys.length){let y=ys[Math.random()*ys.length|0]-RP-2;let n=0;while(!libre(x,y)&&n++<60)y--;if(n<50&&!G.p.some(p=>Math.hypot(p.x-x,p.y-y)<150))return[x,y]}}return[x0,100]}
const vivants=()=>G.p.filter(p=>p.vie>0);
function suivant(){
  const v=vivants();if(v.length<2)return finir(v[0]);
  G.nt++;do{G.tour=(G.tour+1)%G.p.length;if(G.tour===0)G.manche++}while(G.p[G.tour].vie<=0);
  if(G.nt>1&&G.p.slice(0,G.tour).every(p=>p.vie<=0)&&G.manche>=6){G.eauC-=34;if(G.manche===6||!G.mont){G.mont=true;annonce("L'eau monte !")}}
  if(G.nt%3===0){const x=rnd(80,W-80);G.caisses.push({x,y:-80,k:Math.random()<.5||!LISTE.some(a=>R.ars[a]>0)?'soin':'arme',para:true})}
  const p=G.p[G.tour];p.pousse=0;G.bulle=false;G.ia=null;G.temps=20;G.phase='tour';G.att=.9;p.visee=null;
  if(!LISTE.some(a=>a!=='bulle'&&p.mun[a]>0)){p.mun.roquette=1;G.secours=true}else G.secours=false;
  if(!(p.mun[G.arme]>0))G.arme=LISTE.find(a=>a!=='bulle'&&p.mun[a]>0);
  const hum=G.p.filter(q=>q.mode===1).length;
  if(p.mode===1&&hum>1&&!demo){G.phase='passe';$('passe').hidden=false;$('passeNom').textContent=`À ${ANIMAUX[p.k].nom} de jouer`;portrait($('passeImg'),p.k)}
  else annonce(G.secours&&p.mode===1?'À sec ! Roquette de secours':p.aveugle&&p.mode===1?'Plein de peinture : vise au jugé !':p.mode===1?'À toi de jouer !':`Au tour de ${ANIMAUX[p.k].nom}`);
  majUI()}
function annonce(s){const a=$('annonce');a.textContent=s;a.classList.remove('va');void a.offsetWidth;a.classList.add('va')}
function finTour(){
  const p=G.p[G.tour];p.visee=null;p.pousse=0;if(p.colle>0)p.colle--;if(p.aveugle>0)p.aveugle--;p.toupie=0;
  for(const o of G.e)if(o.k==='nuage'){for(const q of G.p)if(q.vie>0&&loin(q,o.x,o.y)<95+RP*.5)blesse(q,35);if(--o.tours<=0)o.fin=1}G.e=G.e.filter(o=>!o.fin);
  for(const q of G.p)if(q.vie>0&&q.y>G.eau-6)blesse(q,40);
  G.phase='pause';G.att=1}
function morts(){for(const p of G.p)if(p.vie<=0&&!p.ko){p.ko=true;Sons.perdu();poussiere(p.x,p.y,16,'#fff');G.fx.push({k:'ange',x:p.x,y:p.y,vx:0,vy:-1.6,v:1,d:.006,a:p.k});annonce(ANIMAUX[p.k].nom+' est K.-O. !')}}
function finir(g){
  if(G.phase==='fin')return;G.phase='fin';G.att=1.6;G.gagnant=g;if(g){g.joie=1;R.vic[g.k]=(R.vic[g.k]||0)+1;garde()}Sons.gagne();majUI();if(demo)return;
  setTimeout(()=>{if(!G||G.phase!=='fin')return;$('hud').hidden=true;$('fin').hidden=false;$('finNom').textContent=g?`${ANIMAUX[g.k].nom} gagne !`:'Tout le monde est K.-O. !';
    $('finTxt').textContent=g?(g.mode===1?'Bien visé.':'L\'ordinateur a eu le dernier mot. Tu prends ta revanche ?'):'Égalité parfaite. On recommence ?';
    portrait($('finImg'),g?g.k:'renard');$('finScores').innerHTML=[...G.p].sort((a,b)=>b.score-a.score).map(p=>`<li><b>${ANIMAUX[p.k].nom}</b> ${p.score} dégâts, ${R.vic[p.k]||0} victoire${(R.vic[p.k]||0)>1?'s':''}</li>`).join('')},1900)}

// ————— ordinateur —————
function essai(p,arme,ang,pui){
  if(arme==='lowrider'){const o={x:p.x+(Math.cos(ang)<0?-30:30),y:p.y-14,vy:-4,dir:Math.cos(ang)<0?-1:1,n:0,o:p};let r;while(!r)r=roule(o);if(r!=='boum')return{s:-30};let s=0;for(const q of G.p)if(q.vie>0){const d=Math.min(degats(q,o.x+o.dir*30,o.y,125,150),q.vie+20);s+=q===p?-d*1.6:d}return{s}}
  const b=lance(p,arme,ang,pui);let r;for(let i=0;i<420&&!r;i++)r=avance(b);
  if(arme==='coupole'){if(r!=='choc')return{s:-90};if(!b.t)return{s:-20};return{s:Math.min(105,b.t.vie+40)*(b.y>G.eauC-70?.5:1)}}
  if(r!=='choc')return{s:-30,b};let s=0;let{x,y}=b;const A=ARMES[arme];if(arme==='canard')y=lancerCanard(x);
  for(const q of G.p){if(q.vie<=0)continue;const l=Math.max(0,loin(q,x,y)-RP);let d;
    if(arme==='boombox')d=l<A.R?A.deg*1.7*(.4+.6*(1-l/A.R)):0;else if(arme==='pigeons')d=Math.abs(q.x-x)<170?70:0;else if(arme==='dentier')d=q!==p&&Math.abs(q.x-x)<260&&Math.abs(q.y-y)<90?95:0;else d=degats(q,x,y,A.R,A.deg);
    if(d&&(arme==='basket'||arme==='peinture'||arme==='punchline'||arme==='boombox'))d+=42;if(q.k==='herisson')d/=.93;if(q!==p)d*=.8+.4*q.vie/VIE;if(arme==='ruche'&&q!==p&&l<240)d+=75;if(arme==='pasteque'&&l<100)d+=45;d=Math.min(d,q.vie+20);if(q.vie<=d)d+=40;s+=q===p?-d*1.6:d}
  return{s,b}}
const arsenalOrdi=p=>LISTE.filter(a=>a!=='bulle'&&p.mun[a]>0&&(a!=='canard'&&a!=='lowrider'&&a!=='pigeons'||p.mun[a]===Infinity||R.niveau>0&&G.manche>=(a==='canard'?4:2)));
function evalue(p,a,best){ // une arme par image, pour ne jamais bloquer l'écran
  const n=a==='lowrider'?2:[60,110,200][R.niveau],cout=p.mun[a]===Infinity?0:a==='foreuse'||a==='ruche'?42:a==='glu'?-15:4,h=p.mun[a]===Infinity&&a!=='roquette'&&a!=='grenade'?rnd(.5,1.3):rnd(.78,1.18);
  for(let i=0;i<n;i++){const ang=a==='lowrider'?-Math.PI*i:-Math.PI*rnd(-.15,1.15),pui=rnd(.35,1),r=essai(p,a,ang,pui),s=(r.s>0?r.s*h:r.s)-cout;if(s>best.s)Object.assign(best,{s,a,ang,pui})}}
function joueOrdi(p){
  const I=G.ia||(G.ia={e:0,t:.7,m:0});I.t-=DT;
  if(I.e===1){if(I.t>0){const c=I.but;if(c<p.x-8)p.pousse=-1;else if(c>p.x+8)p.pousse=1;else{p.pousse=0;I.t=0}
      if(p.pousse){p.sens=p.pousse;if(p.sol&&Math.abs(p.x-I.dx)<.4){I.bl=(I.bl||0)+1;if(I.bl===8)saute(p);if(I.bl>45)I.t=0}const v=p.x+p.pousse*40;if(p.sol&&!plein(v,p.y+60)&&!plein(v,p.y+110)&&!plein(v,p.y+35)){I.t=0}I.dx=p.x}return}p.pousse=0;if(calme(p)){I.e=0;I.t=.3}return}
  if(I.t>0||!calme(p)&&G.temps>3)return;
  if(I.e===0){
    const c=G.caisses.find(c=>!c.para&&Math.abs(c.x-p.x)<240&&Math.abs(c.y-p.y)<60);if(c&&!I.c&&!p.colle){I.c=1;I.e=1;I.but=c.x;I.t=2.4;return}
    if(!I.file){I.file=arsenalOrdi(p);I.b={s:-1e9}}
    if(I.file.length){evalue(p,I.file.pop(),I.b);if(I.file.length)return}I.file=null;
    const bas=p.y>G.eauC-50;
    if((I.b.s<25||bas)&&I.m<2&&!p.colle){I.m++;
      if(p.mun.bulle>0&&!I.tp){I.tp=1;let q=null;for(let i=0;i<160;i++){const ang=-rnd(.1,.9)*Math.PI,pui=rnd(.4,1),b=lance(p,'bulle',ang,pui);let r;for(let j=0;j<420&&!r;j++)r=avance(b);if(r==='choc'&&!b.t&&b.y<G.eauC-90){const dm=Math.min(...G.p.filter(o=>o!==p&&o.vie>0).map(o=>Math.hypot(o.x-b.x,o.y-b.y)));const s=-Math.abs(dm-330);if(!q||s>q.s)q={s,ang,pui}}}
        if(q){tire(p,'bulle',q.ang,q.pui);I.t=2;return}}
      const e=vivants().filter(o=>o!==p).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];I.e=1;I.but=bas?p.x+(Math.random()<.5?-200:200):p.x+Math.sign(e.x-p.x)*140;I.t=1.6;if(bas)saute(p);return}
    const er=[.2,.09,.03][R.niveau]*(p.aveugle?2.5:1);I.b.ang+=(Math.random()+Math.random()-1)*er;I.b.pui=clamp(I.b.pui*(1+(Math.random()+Math.random()-1)*er),.3,1);
    G.arme=I.b.a;p.visee=-Math.PI/2;p.sens=Math.cos(I.b.ang)<0?-1:1;I.e=2;I.t=1;majUI();return}
  if(I.e===2)tire(p,I.b.a,I.b.ang,I.b.pui)}

// ————— un soixantième de seconde —————
function tick(){
  t+=DT;const p=G.p[G.tour];
  G.eau+=(G.eauC-G.eau)*.02;G.sec*=.88;
  for(const q of G.p)if(q.vie>0||!q.ko)bougeAnimal(q);
  if(G.phase==='tour'){
    if(!G.b.length||!G.bulle)G.temps-=DT;const s=Math.ceil(G.temps);if(p.mode===1&&s<=5&&s!==G.dernier&&s>0){G.dernier=s;Sons.tic()}
    if(p.mode===2&&p.vie>0){if(G.ia&&G.ia.e===2&&p.visee!=null){let d=G.ia.b.ang-p.visee;d=Math.atan2(Math.sin(d),Math.cos(d));p.visee+=d*.08}joueOrdi(p)}
    if(p.vie<=0||G.temps<=0&&!G.b.length){tirAnnule();G.phase='vol';G.reste=0}}
  else if(G.phase==='vol'){
    G.reste-=DT;if(p.mode===2)p.pousse=0;const actif=G.b.length||G.ab.length||G.c.length||p.toupie>0||G.e.some(o=>o.k!=='nuage');if(!actif)G.reste=Math.min(G.reste,1.2);
    G.long=(G.long||0)+DT;if(G.reste<=0)p.pousse=0;if(!actif&&G.reste<=0&&(vivants().every(calme)||G.long>14)){G.long=0;finTour()}}
  else if(G.phase==='pause'){G.att-=DT;if(G.att<.6)morts();if(G.att<=0){if(vivants().length<2){finir(vivants()[0])}else suivant()}}
  for(const b of G.b){const r=avance(b);if(b.reb>1.5)Sons.rebond();b.reb=0;
    if(b.k==='foreuse'&&b.fore){creuse(b.x,b.y,15);G.sec=Math.max(G.sec,3);if(b.n%4===0){Sons.bruit(900,300,.08,.3);G.fx.push({k:'eclat',x:b.x,y:b.y,vx:rnd(-4,4),vy:rnd(-6,-1),v:1,d:.03,q:5,col:CARTES[id].sol[0]})}}
    if(b.n%2===0&&!b.fore&&b.k!=='grenade')G.fx.push({k:'fumee',x:b.x-b.vx*.5,y:b.y-b.vy*.5,vx:rnd(-.3,.3),vy:rnd(-.5,.1),v:.8,d:.035,q:b.k==='roquette'?9:5,col:b.k==='bulle'?'#9ff3ff':b.k==='canard'?'#ff8a9c':b.k==='peinture'?b.col:b.k==='basket'?'#8fd13f':b.k==='glu'?'#ff9ccf':'#fff'});
    if(r){b.fin=true;if(r==='choc')impact(b);else if(b.y>G.eau){Sons.plouf();eclabousse(b.x)}}}
  G.b=G.b.filter(b=>!b.fin);
  objets();
  for(const a of G.ab){a.v--;let c=null,m=420;for(const q of G.p)if(q.vie>0&&q!==a.o){const d=Math.hypot(q.x-a.x,q.y-20-a.y);if(d<m){m=d;c=q}}
    if(c){a.vx+=(c.x-a.x)/m*.5;a.vy+=(c.y-20-a.y)/m*.5;if(m<RP+4&&a.v<215){blesse(c,10,rnd(-1,1),-1);a.v=0}}else a.vy-=.02;
    a.vx=(a.vx+Math.sin(t*9+a.p)*.4)*.95;a.vy=(a.vy+Math.cos(t*11+a.p)*.4)*.95;a.x+=a.vx;a.y+=a.vy;if(a.v%26===0)Sons.bzz()}
  G.ab=G.ab.filter(a=>a.v>0);
  for(const c of G.c){c.vy+=.5;c.y+=c.vy;const y=lancerCanard(c.x);if(c.y+30>=y||c.y>G.eau){c.fin=true;boum(c.x,Math.min(c.y+30,G.eau),135,170);Sons.coin()}}
  G.c=G.c.filter(c=>!c.fin);
  for(const c of G.caisses){if(plein(c.x,c.y+17)||plein(c.x-12,c.y+17)||plein(c.x+12,c.y+17))c.para=false;else c.y+=c.para?2.2:5;if(c.y>G.eau){c.mort=true;eclabousse(c.x)}
    for(const q of G.p)if(q.vie>0&&!c.mort&&Math.hypot(q.x-c.x,q.y-c.y)<RP+20){c.mort=true;let s;if(c.k==='soin'){q.vie=Math.min(VIE,q.vie+100);s='+100'}else{const L=LISTE.filter(a=>R.ars[a]>0),a=L[Math.random()*L.length|0];q.mun[a]++;s=ARMES[a].nom+' +1'}G.fx.push({k:'txt',x:q.x,y:q.y-84,vx:0,vy:-.8,v:1,d:.01,txt:s,col:'#b8ff8a'});Sons.prix();majUI()}}
  G.caisses=G.caisses.filter(c=>!c.mort);
  for(const f of G.fx){f.v-=f.d;if(f.k==='eclat')f.vy+=.35;f.x+=f.vx||0;f.y+=f.vy||0}G.fx=G.fx.filter(f=>f.v>0);if(G.fx.length>420)G.fx.splice(0,G.fx.length-420)}

// ————— image —————
function taille(){
  const pw=innerWidth,ph=innerHeight,tactile=matchMedia('(pointer:coarse)').matches;tourne=tactile&&ph>pw;
  SW=tourne?ph:pw;SH=tourne?pw:ph;DPR=Math.min(devicePixelRatio||1,2);
  scene.style.cssText=`width:${SW}px;height:${SH}px;transform:${tourne?`translateX(${pw}px) rotate(90deg)`:'none'}`;
  cv.width=SW*DPR;cv.height=SH*DPR;const s=Math.min(SW/W,SH/715);const lw=SW/s,lh=SH/s,ex=lh-715;
  vue={s,x0:(W-lw)/2,x1:(W+lw)/2,y1:H-15+ex*.3,y0:H-15+ex*.3-lh};fond=null;scene.classList.toggle('petit',SH<480)}
const enMonde=e=>{let x=e.clientX,y=e.clientY;if(tourne)[x,y]=[y,innerWidth-x];return[x,y,x/vue.s+vue.x0,y/vue.s+vue.y0]};
// chaque personnage est dessiné à part ; ceux qui attendent sont redessinés moins souvent (fluidité)
const HAUT={renard:90,grenouille:74,herisson:82,raton:82};let nim=0;const GR=.8,LU=[92,150,184,164];
function lutin(c,p,actif,K){
  const k=GR*K,w=Math.ceil(LU[2]*k),h=Math.ceil(LU[3]*k);let l=p.lu;
  if(!l){l=p.lu=document.createElement('canvas')}
  let v=p.visee;const agit=p.marche||!p.sol;if(v==null&&agit)v=p.sens<0?Math.PI+.12:-.12;const ang=v==null?null:p.sens<0?Math.PI-v:v;
  const cle=[w,p.sens,v==null,p.mal>.3||p.vie<=0].join();
  if(l.width!==w||l.height!==h||actif||agit||p.cle!==cle||(nim+G.p.indexOf(p))%5===0){if(l.width!==w||l.height!==h){l.width=w;l.height=h}p.cle=cle;const q=l.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.setTransform(k,0,0,k,LU[0]*k,LU[1]*k);
    dessineRebelle(q,p.k==='grenouille'?'crapaud':p.k,'rue',{t:t+p.k.length,dir:p.sens,visee:ang==null?null:Math.atan2(Math.sin(ang),Math.cos(ang)),marche:p.marche,air:!p.sol,mal:p.mal>.3||p.vie<=0})}
  c.drawImage(l,-LU[0]*GR,-LU[1]*GR,w/K,h/K)}
function image(){nim++;
  const c=cx,K=vue.s*DPR;
  if(!fond){fond=document.createElement('canvas');fond.width=cv.width;fond.height=cv.height;const f=fond.getContext('2d');f.setTransform(K,0,0,K,-vue.x0*K,-vue.y0*K);dessineFond(f,id,vue)}
  c.setTransform(1,0,0,1,0,0);c.drawImage(fond,0,0);
  const sx=rnd(-1,1)*G.sec,sy=rnd(-1,1)*G.sec;c.setTransform(K,0,0,K,(-vue.x0+sx)*K,(-vue.y0+sy)*K);
  dessineEau(c,id,G.eau,t,vue,false);
  for(const d of T.deco)dessineDeco(c,d,t);
  c.drawImage(T.tc,0,0,W,H);
  c.drawImage(T.tc,0,0,2,H*2,-500,0,501,H);c.drawImage(T.tc,W*2-2,0,2,H*2,W-1,0,501,H);
  for(const k of G.caisses){c.save();c.translate(k.x,k.y);dessineCaisse(c,k.k,k.para,t);c.restore()}
  const act=G.p[G.tour];
  for(const p of G.p){if(p.vie<=0&&p.ko)continue;c.save();c.translate(p.x,p.y+RP+2-(p.joie?Math.abs(Math.sin(t*7))*16:0));const e=p.ecr;c.scale(1/Math.sqrt(e),e);
    if(p.toupie>0){c.translate(0,-34);c.rotate(Math.PI+t*26*(p.vx<0?-1:1));c.translate(0,44)}lutin(c,p,p===act,K);c.restore();
    if(p.aveugle>0){const h=p.y+26-HAUT[p.k]*.72;for(const[a,b,q]of[[0,0,15],[-13,6,9],[12,7,10],[5,-10,8],[-8,-9,7]])rond(c,p.x+a,h+b,q,p.coul||'#38e0c8');for(const[a,l]of[[-11,20],[2,26],[13,17]]){c.beginPath();c.roundRect(p.x+a-2.5,h,5,l,2.5);c.fillStyle=p.coul||'#38e0c8';c.fill()}}
    if(p.colle>0){c.fillStyle='#ff62b0dd';c.beginPath();c.ellipse(p.x,p.y+22,32,9,0,0,TAU);for(const o of[-20,-4,14])c.ellipse(p.x+o,p.y+15,7,13,0,0,TAU);c.fill()}
    if(!p.joie){const w=62,y=p.y-HAUT[p.k];c.fillStyle=INK;c.beginPath();c.roundRect(p.x-w/2-3,y-3,w+6,13,6);c.fill();c.fillStyle='#ffffff40';c.beginPath();c.roundRect(p.x-w/2,y,w,7,3.5);c.fill();const f=p.vieAff/VIE;c.fillStyle=f>.55?'#7be04b':f>.28?'#ffc53a':'#ff5263';c.beginPath();c.roundRect(p.x-w/2,y,Math.max(5,w*f),7,3.5);c.fill()}
    if(p===act&&(G.phase==='tour'||G.phase==='passe')&&!visee){const y=p.y-HAUT[p.k]-22+Math.sin(t*5)*6;poly(c,[p.x-13,y-14,p.x+13,y-14,p.x,y+4],'#ffe14a',3)}}
  for(const b of G.b){c.save();c.translate(b.x,b.y);c.rotate(b.k==='punchline'?Math.sin(b.n*.3)*.08:b.k==='crotte'?0:['vinyle','boombox','peinture','basket','dentier','pigeons'].includes(b.k)?b.n*.2*Math.sign(b.vx||1):b.k==='grenade'||b.k==='pasteque'||b.k==='morceau'||b.k==='ruche'?b.n*.14*Math.sign(b.vx||1):b.k==='bulle'?0:Math.atan2(b.vy,b.vx));if(b.k==='vinyle')c.scale(1.2,b.ric?1.2:1);else if(b.k!=='punchline'&&b.k in ARSENAUX.street.q&&b.k!=='roquette'&&b.k!=='grenade'&&b.k!=='bulle')c.scale(1.2,1.2);dessineArme(c,b.k==='canard'?'fusee':b.k==='pigeons'?'pain':b.k,t,b);c.restore();
    if(b.k==='grenade'){const n=3-Math.floor(b.n/60);texte(c,n,b.x,b.y-24,26,'#ffe14a')}}
  for(const o of G.e){c.save();c.translate(o.x,o.y);
    if(o.k==='lowrider'){c.rotate(clamp(o.vy*.03,-.3,.3)*o.dir);c.scale(3*o.dir,3);dessineArme(c,'lowrider',t,{roue:o.n*.4})}
    if(o.k==='boombox'){const b=Math.max(0,1-(o.n%38)/12)*(o.n>37?1:0);c.scale(1.7+b*.25,1.7+b*.25);dessineArme(c,'boombox',t,{bat:b})}
    if(o.k==='dentier'){c.scale(1.45*o.dir,1.45);dessineArme(c,'dentier',t,{ouvre:.5+Math.sin(o.n*.7)*.45})}
    if(o.k==='pigeon'){c.scale(1.7*o.dir,1.7);dessineArme(c,'pigeons',t,{aile:Math.sin(o.n*.5)*.9})}
    if(o.k==='nuage'){const a=clamp(o.n/20,0,1)*(.3+o.tours*.09);for(let i=0;i<13;i++){const u=i*2.4+t*.25*(i%2?1:-1),d=i?26+(i*37%50):0;c.globalAlpha=a*.55;c.fillStyle=i%3?'#8fd13f':'#c6ef5a';c.beginPath();c.arc(Math.cos(u)*d,Math.sin(u)*d*.6-14+Math.sin(t*1.6+i)*5,24+i*7%17,0,TAU);c.fill()}c.globalAlpha=1;c.save();c.translate(0,-6);c.scale(1.2,1.2);dessineArme(c,'basket',t);c.restore()}
    c.restore()}
  for(const a of G.ab){c.save();c.translate(a.x,a.y);c.scale(a.vx<0?-1.2:1.2,1.2);c.save();c.globalAlpha=.75;ov(c,-1,-5,3,5,'#dff6ff',1,Math.sin(t*60)*.5);c.restore();ov(c,0,0,6.5,4.6,'#ffc53a',1.6);c.fillStyle=INK;c.fillRect(-2.5,-4,2,8);c.fillRect(1,-4,2,8);c.restore()}
  for(const d of G.c){c.save();c.translate(d.x,d.y);c.scale(6,6);c.globalAlpha=1;dessineArme(c,'canard');c.restore()}
  for(const f of G.fx){c.globalAlpha=clamp(f.v*1.6,0,1);
    if(f.k==='fumee'){c.fillStyle=f.col;c.globalAlpha*=.6;c.beginPath();c.arc(f.x,f.y,f.q*(1.6-f.v*.7),0,TAU);c.fill()}
    if(f.k==='eclat'){c.fillStyle=f.col;c.beginPath();c.arc(f.x,f.y,f.q*f.v,0,TAU);c.fill()}
    if(f.k==='feu'){c.fillStyle=f.v>.75?'#fffbe0':f.v>.5?'#ffd23a':f.v>.28?'#ff7a2f':'#5a4468';c.beginPath();c.arc(f.x,f.y,f.q*(f.v<.28?f.v*4.1:1.25-f.v*.35),0,TAU);c.fill()}
    if(f.k==='onde'){for(const e of[0,.18,.36]){const q=f.q*clamp(1.15-f.v-e,0,1);if(q<=0)continue;c.strokeStyle=['#ff2f8f','#ffd21f','#38e0c8'][e*5.6|0];c.lineWidth=9*f.v+1;c.beginPath();c.arc(f.x,f.y,q,0,TAU);c.stroke()}}
    if(f.k==='eclair'){c.fillStyle='#fff';c.beginPath();c.arc(f.x,f.y,f.q*(1.15-f.v*.3),0,TAU);c.fill();c.strokeStyle='#ffe9a0';c.lineWidth=8*f.v;c.beginPath();c.arc(f.x,f.y,f.q*(1.9-f.v),0,TAU);c.stroke()}
    if(f.k==='ange'){c.save();c.translate(f.x+Math.sin(t*3)*14,f.y);c.globalAlpha=clamp(f.v*1.4,0,.85);c.fillStyle='#fff';for(const s of[-1,1]){c.beginPath();c.ellipse(s*30,-38,17,8+Math.sin(t*14)*5,s*-.5,0,TAU);c.fill()}c.scale(.7,.7);dessineRebelle(c,f.a==='grenouille'?'crapaud':f.a,'rue',{t});c.scale(1/.7,1/.7);c.strokeStyle='#ffe14a';c.lineWidth=4;c.beginPath();c.ellipse(2,-94,15,5,0,0,TAU);c.stroke();c.restore()}
    if(f.k==='txt')texte(c,f.txt,f.x,f.y,32,f.col);c.globalAlpha=1}
  dessineEau(c,id,G.eau,t,vue,true);
  if(visee&&visee.pui>.12&&act){if(!act.aveugle&&G.arme!=='lowrider'){const b=lance(act,G.arme,visee.ang,visee.pui);c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=2;for(let i=0;i<46;i++){if(avance(b)||b.fore)break;if(i%4===3){c.globalAlpha=1-i/52;c.beginPath();c.arc(b.x,b.y,6.5-i*.08,0,TAU);c.fill();c.stroke()}}c.globalAlpha=1}
    const w=90,y=act.y-HAUT[act.k]-26;c.fillStyle=INK;c.beginPath();c.roundRect(act.x-w/2-4,y-4,w+8,20,10);c.fill();const g=c.createLinearGradient(act.x-w/2,0,act.x+w/2,0);g.addColorStop(0,'#ffe14a');g.addColorStop(1,'#ff4d5e');c.fillStyle=g;c.beginPath();c.roundRect(act.x-w/2,y,w*visee.pui,12,6);c.fill()}
  if(visee){c.setTransform(DPR,0,0,DPR,0,0);c.strokeStyle='#ffffffaa';c.lineWidth=3;c.setLineDash([4,7]);c.beginPath();c.moveTo(visee.x,visee.y);c.lineTo(visee.cx,visee.cy);c.stroke();c.setLineDash([]);c.beginPath();c.arc(visee.x,visee.y,9,0,TAU);c.stroke();c.fillStyle='#ffffff66';c.beginPath();c.arc(visee.cx,visee.cy,20,0,TAU);c.fill();c.stroke()}
}
function texte(c,s,x,y,q,col){c.font=q+'px Titre,sans-serif';c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=q*.24;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
// buste ; tete=vrai pour la petite vignette du haut de l'écran
function portrait(el,k,tete){const c=el.getContext('2d'),s=el.width/88,z=tete?1:.68;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,88,88);c.translate(tete?36:46,tete?126:86);c.scale(z,z);dessineRebelle(c,k==='grenouille'?'crapaud':k,'rue',{t:1})}

// ————— commandes —————
let visee=null;
const monTour=()=>G&&G.phase==='tour'&&G.p[G.tour].mode===1&&!pause&&!G.b.length;
const peutMarcher=()=>G&&!pause&&G.p[G.tour]&&G.p[G.tour].mode===1&&(G.phase==='tour'||G.phase==='vol'&&G.reste>0);
function tirAnnule(){visee=null}
cv.addEventListener('pointerdown',e=>{Sons.init();if(!monTour()||visee)return;const[x,y]=enMonde(e);visee={id:e.pointerId,x,y,cx:x,cy:y,pui:0,ang:0};$('aide').hidden=true;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!visee||e.pointerId!==visee.id)return;const[x,y]=enMonde(e);visee.cx=x;visee.cy=y;const dx=visee.x-x,dy=visee.y-y;visee.pui=Math.min(1,Math.hypot(dx,dy)/Math.min(150,SH*.36));visee.ang=Math.atan2(dy,dx);if(visee.pui>.12){const p=G.p[G.tour];p.visee=visee.ang;p.sens=dx<0?-1:1}});
const lache=(e,ok)=>{if(!visee||e.pointerId!==visee.id)return;const v=visee;visee=null;if(ok&&v.pui>.12&&monTour())tire(G.p[G.tour],G.arme,v.ang,v.pui);else if(G.p[G.tour]){G.p[G.tour].visee=null;majUI()}};
cv.addEventListener('pointerup',e=>lache(e,true));cv.addEventListener('pointercancel',e=>lache(e,false));
const pousse=d=>{if(!G||!G.p[G.tour])return;const p=G.p[G.tour];if(d===0){if(p.mode===1)p.pousse=0;return}if(peutMarcher()){p.pousse=d;p.sens=d;p.visee=null}};
for(const[b,d]of[['gauche',-1],['droite',1]]){const e=$(b);e.addEventListener('pointerdown',v=>{v.preventDefault();Sons.init();try{e.setPointerCapture(v.pointerId)}catch{}pousse(d)});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,()=>pousse(0))}
$('saut').addEventListener('pointerdown',e=>{e.preventDefault();Sons.init();if(peutMarcher())saute(G.p[G.tour])});
const touches={};addEventListener('keydown',e=>{if(!G||$('hud').hidden)return;const k=e.key.toLowerCase();if(k==='escape'){$('bpause').click();return}if(['arrowleft','q','a'].includes(k)){touches.g=1;pousse(-1);e.preventDefault()}if(['arrowright','d'].includes(k)){touches.d=1;pousse(1);e.preventDefault()}if([' ','arrowup','z','w'].includes(k)){e.preventDefault();if(!e.repeat&&peutMarcher())saute(G.p[G.tour])}const i=+e.code.replace('Digit','')-1,L=LISTE.filter(a=>!$('a-'+a).hidden);if(L[i])choisir(L[i])});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['arrowleft','q','a'].includes(k))touches.g=0;else if(['arrowright','d'].includes(k))touches.d=0;else return;pousse(touches.g?-1:touches.d?1:0)});
function choisir(a){if(!monTour()||!(G.p[G.tour].mun[a]>0))return;G.arme=a;Sons.clic();majUI();$('a-'+a).scrollIntoView({block:'nearest',inline:'nearest'});$('info').textContent=ARMES[a].nom+' : '+ARMES[a].txt;$('info').classList.remove('va');void $('info').offsetWidth;$('info').classList.add('va')}
$('armes').innerHTML=LISTE.map(a=>`<button id="a-${a}" aria-label="${ARMES[a].nom}"><canvas width="96" height="96"></canvas><span></span></button>`).join('');
for(const a of LISTE){const b=$('a-'+a),c=b.firstChild.getContext('2d');c.translate(48,50);c.scale(2.2,2.2);dessineArme(c,a,.4);b.addEventListener('click',()=>choisir(a))}
function majUI(){if(!G||demo)return;const p=G.p[G.tour];if(!p)return;const m=p.mode===1&&G.phase==='tour';$('armes').classList.toggle('off',!m);$('hud').classList.toggle('ordi',p.mode!==1);
  for(const a of LISTE){const b=$('a-'+a);b.classList.toggle('choix',a===G.arme);b.disabled=!(p.mun[a]>0);b.hidden=!R.ars[a]&&!(p.mun[a]>0);b.lastChild.textContent=p.mun[a]===Infinity?'':p.mun[a]}
  G.p.forEach((q,i)=>{const f=$('f'+i);if(f){f.classList.toggle('actif',i===G.tour&&G.phase!=='fin');f.classList.toggle('ko',!!q.ko)}});$('aide').hidden=!(m&&R.aide<2)}
function chrono(){const p=G.p[G.tour];const s=G.phase==='tour'?Math.max(0,Math.ceil(G.temps)):G.phase==='vol'&&p.mode===1?Math.max(0,Math.ceil(G.reste)):'';const e=$('chrono');if(e.textContent!==String(s))e.textContent=s;e.classList.toggle('vite',s!==''&&s<=5);G.p.forEach((q,i)=>{const f=$('f'+i);if(f)f.querySelector('u').style.width=Math.max(0,q.vieAff/VIE*100)+'%'})}

// ————— menus —————
const MODES=['Absent','Joueur','Ordi'],NIV=['Facile','Moyen','Difficile'];
$('persos').innerHTML=Object.keys(ANIMAUX).map(k=>`<button id="p-${k}"><canvas width="176" height="176"></canvas><b>${ANIMAUX[k].nom}</b><small>${ANIMAUX[k].don}</small><em></em></button>`).join('');
$('cartes').innerHTML=Object.keys(CARTES).map(k=>`<button id="c-${k}"><canvas width="320" height="160"></canvas><b>${CARTES[k].nom}</b></button>`).join('');
$('niveaux').innerHTML=NIV.map((n,i)=>`<button id="n-${i}">${n}</button>`).join('');
for(const k in ANIMAUX){portrait($('p-'+k).firstChild,k);$('p-'+k).onclick=()=>{Sons.init();Sons.clic();R.modes[k]=(R.modes[k]+1)%3;garde();majMenu()}}
for(const k in CARTES)$('c-'+k).onclick=()=>{Sons.init();Sons.clic();R.carte=k;garde();majMenu();vitrine()};
NIV.forEach((n,i)=>$('n-'+i).onclick=()=>{Sons.clic();R.niveau=i;garde();majMenu()});
function apercus(){for(const k in CARTES){const c=$('c-'+k).firstChild.getContext('2d'),q=.2;c.setTransform(q,0,0,q,0,-10);dessineFond(c,k,{x0:0,y0:0,x1:W,y1:H+60});const o=construitTerrain(k);for(const d of o.deco)dessineDeco(c,d,1);c.drawImage(o.tc,0,0,W,H);dessineEau(c,k,MER,1,{x0:0,y0:0,x1:W,y1:H+60},true);o.tc.width=1}}
function majMenu(){let n=0,h=0;for(const k in ANIMAUX){const m=R.modes[k],b=$('p-'+k);b.dataset.m=m;b.querySelector('em').textContent=MODES[m];if(m)n++;if(m===1)h++;b.setAttribute('aria-label',`${ANIMAUX[k].nom}, ${ANIMAUX[k].don}, ${MODES[m]}`)}
  for(const k in CARTES)$('c-'+k).classList.toggle('choix',k===R.carte);NIV.forEach((_,i)=>$('n-'+i).classList.toggle('choix',i===R.niveau));
  $('jouer').disabled=n<2;$('regle').textContent=n<2?'Il faut au moins deux animaux.':h===0?'Que des ordis : tu regardes le spectacle.':h===1?'Touche un animal pour changer qui le joue.':`${h} joueurs, on se passe l'appareil.`;
  for(const[i,v]of[['bson',R.son],['bson2',R.son]])$(i).textContent=v?'Bruitages : oui':'Bruitages : non';for(const i of['bmus','bmus2'])$(i).textContent=R.mus?'Musique : oui':'Musique : non'}
for(const i of['bson','bson2'])$(i).onclick=()=>{R.son=Sons.on=!R.son;Sons.init();Sons.clic();garde();majMenu()};for(const i of['bmus','bmus2'])$(i).onclick=()=>{R.mus=Sons.mus=!R.mus;Sons.init();garde();majMenu()};
function vitrine(){id=R.carte;T=construitTerrain(id);fond=null;G={p:[],b:[],e:[],ab:[],c:[],fx:[],caisses:[],eau:MER,eauC:MER,tour:0,phase:'vitrine',sec:0,arme:'roquette'}}
function menu(){vitrine();pause=false;for(const i of['hud','fin','pause','passe','options'])$(i).hidden=true;$('menu').hidden=false;majMenu()}
// — options : armes et quantités —
const PAS=[0,1,2,3,4,5,6,7,8,9,10,15,20,30,50,99,-1],lib=q=>q<0?'∞':q;
$('arsenal').innerHTML=LISTE.map(a=>`<div class="arme" id="o-${a}"><canvas width="112" height="112"></canvas><div><b>${ARMES[a].nom}</b><small>${ARMES[a].txt}</small></div><div class="qte"><button aria-label="Moins de ${ARMES[a].nom}">−</button><output></output><button aria-label="Plus de ${ARMES[a].nom}">+</button><button class="inf" aria-label="${ARMES[a].nom} à l'infini">∞</button></div></div>`).join('');
$('presets').innerHTML=Object.keys(ARSENAUX).map(k=>`<button class="petitb" id="z-${k}">${ARSENAUX[k].nom}</button>`).join('')+'<button class="petitb" id="z-vide">Tout retirer</button>';
for(const a of LISTE){const o=$('o-'+a),c=o.firstChild.getContext('2d'),[m,p,i]=o.querySelectorAll('button');c.translate(54,58);c.scale(2.5,2.5);dessineArme(c,a,.4);const va=q=>{R.ars[a]=q;Sons.init();Sons.clic();garde();majOptions()};
  const rang=()=>{const q=R.ars[a];let i=PAS.indexOf(q);return i<0?PAS.findIndex(x=>x>q):i};m.onclick=()=>va(PAS[Math.max(0,rang()-1)]);p.onclick=()=>va(PAS[Math.min(PAS.length-1,rang()+1)]);i.onclick=()=>va(R.ars[a]<0?(ARSENAUX.tout.q[a]>0?ARSENAUX.tout.q[a]:3):-1)}
for(const k in ARSENAUX)$('z-'+k).onclick=()=>{for(const a of LISTE)R.ars[a]=ARSENAUX[k].q[a]||0;Sons.clic();garde();majOptions()};$('z-vide').onclick=()=>{for(const a of LISTE)R.ars[a]=0;Sons.clic();garde();majOptions()};
function majOptions(){let n=0;for(const a of LISTE){const q=R.ars[a],o=$('o-'+a);if(q&&a!=='bulle')n++;o.classList.toggle('non',!q);o.querySelector('output').textContent=lib(q);o.querySelector('.inf').classList.toggle('choix',q<0);const[m,p]=o.querySelectorAll('button');m.disabled=!q;p.disabled=q<0}
  for(const k in ARSENAUX)$('z-'+k).classList.toggle('choix',LISTE.every(a=>(ARSENAUX[k].q[a]||0)===R.ars[a]));const t=LISTE.filter(a=>R.ars[a]).length;$('bilan').textContent=n?`${t} arme${t>1?'s':''} dans la partie`:'Garde au moins une arme pour jouer.';$('ofin').disabled=!n}
$('boptions').onclick=()=>{Sons.init();Sons.clic();$('menu').hidden=true;$('options').hidden=false;majMenu();majOptions()};
$('ofin').onclick=()=>{Sons.clic();$('options').hidden=true;$('menu').hidden=false};
$('jouer').onclick=()=>{Sons.init();Sons.clic();nouvelle()};$('encore').onclick=()=>{Sons.clic();nouvelle()};$('versmenu').onclick=menu;$('quitter').onclick=menu;
$('bpause').onclick=()=>{if(!G||G.phase==='passe'||G.phase==='fin')return;pause=!pause;tirAnnule();$('pause').hidden=!pause;majMenu()};$('reprendre').onclick=()=>{pause=false;$('pause').hidden=true};
$('pret').onclick=()=>{$('passe').hidden=true;G.phase='tour';Sons.clic();majUI()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!pause&&(G.phase==='tour'||G.phase==='vol'))$('bpause').click()});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());let doigt=null; // quand l'image est tournée (téléphone tenu droit), on fait défiler les listes nous-mêmes
document.addEventListener('touchstart',e=>{const d=e.target.closest('.defile');doigt=d&&tourne?{d,x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
document.addEventListener('touchmove',e=>{if(doigt){const q=e.touches[0];doigt.d.scrollLeft-=q.clientY-doigt.y;doigt.d.scrollTop+=q.clientX-doigt.x;doigt.x=q.clientX;doigt.y=q.clientY;e.preventDefault()}else if(!e.target.closest('.defile'))e.preventDefault()},{passive:false});
addEventListener('resize',taille);

let av=performance.now(),cumul=0;
function boucle(m){requestAnimationFrame(boucle);const d=Math.min(.1,(m-av)/1000);av=m;if(!G)return;
  if(!pause&&G.phase!=='passe'){cumul+=d;let n=0;while(cumul>=DT&&n++<6){cumul-=DT;if(G.phase==='vitrine')t+=DT;else tick()}if(cumul>DT)cumul=0}
  image();if(G.phase!=='vitrine'&&!$('hud').hidden)chrono()}
taille();apercus();menu();requestAnimationFrame(boucle);if(document.fonts)document.fonts.load('20px Titre');
window.essaiJeu={suivant,get G(){return G},R,tick,nouvelle,menu,tire,impact,boum,saute,set demo(v){demo=v},plein:(x,y)=>plein(x,y),get vue(){return vue}};
}
