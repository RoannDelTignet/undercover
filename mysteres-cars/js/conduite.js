// façons de conduire : boutons de l'écran, inclinaison de l'appareil, manette. Remplit race.input (ax : direction, gauche positive ; g : accélérateur, null = automatique)
const borne=(x,a,b)=>Math.min(b,Math.max(a,x));
/** zone neutre puis progression douce */
const course=(x,vide,p)=>{const a=Math.abs(x);return a<=vide?0:Math.sign(x)*Math.min(1,(a-vide)/(1-vide))**p};

// ------------------------------------------------------------ inclinaison
export const SENS={douce:['Douce',34],normale:['Normale',25],vive:['Vive',17]};
const inc={pret:false,ecoute:false,vu:0,sans:0,roulis:0,zero:0,h:[0,0],axe:null,fort:0};
export const inclinable=()=>'DeviceOrientationEvent'in self&&matchMedia('(pointer:coarse)').matches;
// Le sens de l'appareil se lit sur la pesanteur, pas sur l'angle annoncé par le navigateur : certains iPad annoncent 0 alors qu'ils sont tenus en largeur.
/** direction du haut dans le plan de l'écran, repère de l'appareil */
export function haut(beta,gamma){const r=Math.PI/180,b=beta*r,g=gamma*r;return[-Math.cos(b)*Math.sin(g),Math.sin(b)]}
/** le côté de l'appareil qui est en haut ; presque à plat, on se fie à la forme de l'écran ; null si on ne peut pas savoir */
export const cote=([x,y])=>Math.hypot(x,y)<.35?(innerWidth>innerHeight?(Math.abs(x)>.08?[Math.sign(x),0]:null):Math.abs(y)>.08?[0,Math.sign(y)]:null):Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)];
/** angle du volant, en degrés, positif à droite, pour un côté du haut donné */
export const roulis=([x,y],[hx,hy])=>-Math.asin(borne(x*hy-y*hx,-1,1))*180/Math.PI;
const lit=()=>{inc.axe??=cote(inc.h);inc.roulis=inc.axe?roulis(inc.h,inc.axe):0};
/** avant le départ : retrouve le sens dans lequel l'appareil est tenu */
export const caler=()=>{if(inc.vu){inc.axe=cote(inc.h)||inc.axe;lit()}};
function recu(e){if(e.beta==null||e.gamma==null)return;inc.vu=1;inc.sans=0;inc.h=haut(e.beta,e.gamma);lit()}
const tourne=()=>{inc.axe=null;inc.zero=0};addEventListener('orientationchange',tourne);self.screen?.orientation?.addEventListener?.('change',tourne);
/** à appeler pendant un appui : l'appareil demande l'autorisation la première fois */
export async function autoriser(){try{const D=self.DeviceOrientationEvent;if(D?.requestPermission&&!inc.pret&&await D.requestPermission()!=='granted')return false}catch(e){return false}
  inc.pret=true;if(!inc.ecoute){inc.ecoute=true;addEventListener('deviceorientation',recu)}
  for(let i=0;i<15&&!inc.vu;i++)await new Promise(r=>setTimeout(r,100));return!!inc.vu}
export const recentrer=()=>{caler();inc.zero=borne(inc.roulis,-40,40)};
// compté en images : un court blocage de l'appareil ne fait pas revenir les flèches
export const penche=()=>{/* personne ne tient le volant à plus de 55 degrés plus d'une seconde : le sens a changé, on le relit */if(Math.abs(inc.roulis)>55){if(++inc.fort>60){inc.fort=0;inc.zero=0;caler()}}else inc.fort=0;return inc.vu>0&&inc.sans++<90};
export const volant=s=>-course((inc.roulis-inc.zero)/(SENS[s]||SENS.normale)[1],.09,1.15);

// ------------------------------------------------------------ manette
export const manette={active:false,id:'',index:-1,av:{},dir:''};
const lues=()=>{try{return[...navigator.getGamepads?.()||[]].filter(p=>p&&p.connected)}catch(e){return[]}};
/** noms des boutons selon la marque : bas, droite, gauche, haut, gâchettes, menu */
export const noms=()=>/054c|playstation|dualse|dualsh|^wireless controller/i.test(manette.id)?['Croix','Rond','Carré','Triangle','R2','L2','Options']:/057e|switch|joy-?con|pro controller/i.test(manette.id)?['B','A','Y','X','ZR','ZL','+']:['A','B','X','Y','RT','LT','Menu'];
// commandes : b = bouton, a = axe (sens + ou -), h = axe à crans. Rangement habituel, remplacé action par action si la joueuse le change
export const ACTIONS={g:'Accélérer',b:'Freiner, reculer',l:'Tourner à gauche',r:'Tourner à droite',t:'Turbo',v:'Vue',p:'Pause'};
const HABITUEL={g:['b7','b0'],b:['b6','b2'],l:['b14','a0-'],r:['b15','a0+'],t:['b1','b5'],v:['b3'],p:['b9']};
export const reglages={tous:{}};const regle=()=>reglages.tous[manette.id];
export const sources=k=>{const m=regle();if(!m)return HABITUEL[k];return m[k]||HABITUEL[k].filter(c=>!Object.values(m).flat().includes(c))};
/** appui sur une commande, de 0 à 1 */
export function appui(p,c){const n=parseInt(c.slice(1));if(c[0]==='b'){const b=p.buttons[n];return!b?0:b.value>.06?b.value:b.pressed?1:0}const x=p.axes[n];if(x==null)return 0;
  if(c[0]==='h')return Math.abs(x-parseFloat(c.split(':')[1]))<.12?1:0;const s=c.includes('+')?1:-1,r=parseFloat(c.split(':')[1]||0);return borne(s*(x-r)/(1-s*r),0,1)}
const nomBouton=c=>{const n=parseInt(c.slice(1)),N=noms();if(c[0]==='b')return({0:N[0],1:N[1],2:N[2],3:N[3],4:'L1',5:'R1',6:N[5],7:N[4],9:N[6],12:'Flèche haut',13:'Flèche bas',14:'Flèche gauche',15:'Flèche droite'})[n]||'Bouton '+(n+1);return n===0?'Joystick':'Axe '+(n+1)};
export const nomAction=k=>[...new Set(sources(k).map(nomBouton))].join(' ou ');
/** change une commande : attend que tout soit relâché, puis prend le premier appui */
export const apprendre={k:'',repos:null};
function apprend(p){const a=apprendre;if(!a.repos){if(!p.buttons.some(b=>b.pressed||b.value>.3))a.repos=[...p.axes];return}
  let c='';const i=p.buttons.findIndex(b=>b.pressed||b.value>.6);if(i>=0)c='b'+i;else{const n=p.axes.findIndex((x,i)=>Math.abs(a.repos[i])>1.05?Math.abs(x)<=1.05:Math.abs(x-a.repos[i])>.6);if(n>=0){const r=a.repos[n],x=p.axes[n];c=Math.abs(r)>1.05?`h${n}:${x.toFixed(2)}`:`a${n}${x>r?'+':'-'}${Math.abs(r)>.5?':'+Math.round(r):''}`}}
  if(!c)return;const m=reglages.tous[manette.id]??={};for(const q in m)m[q]=m[q].filter(x=>x!==c);for(const q in m)if(!m[q].length)delete m[q];m[a.k]=[c];a.k='';a.repos=null;manette.av={};return true}
/** ce que le navigateur voit, pour l'écran « Manette » */
export function etat(){const L=lues();if(!('getGamepads'in navigator))return{rien:'navigateur'};const p=L.find(x=>x.index===manette.index)||L[0];if(!p)return{rien:'aucune'};
  return{id:p.id,type:p.mapping,pris:p.buttons.map((b,i)=>b.pressed||b.value>.3?i+1:0).filter(Boolean),axes:p.axes.map(x=>+x.toFixed(1)),k:Object.keys(ACTIONS).filter(k=>sources(k).some(c=>appui(p,c)>.3))}}
/** lit la manette ; renvoie null s'il n'y en a pas d'active, sinon l'état et les boutons qui viennent d'être appuyés */
export function lire(){const L=lues();let p=L.find(x=>x.index===manette.index);if(manette.active&&!p){manette.active=false;manette.av={};return{perdue:true}}
  const bouge=x=>x.buttons.some(b=>b.pressed||b.value>.5)||x.axes.slice(0,2).some(a=>Math.abs(a)>.6&&Math.abs(a)<=1);let neuve=false;
  if(!manette.active){p=L.find(bouge);if(!p)return null;manette.active=neuve=true;manette.index=p.index;manette.id=p.id}
  if(apprendre.k)return{neuve,appris:!!apprend(p),dir:''};
  const v=k=>Math.max(0,...sources(k).map(c=>appui(p,c))),on={},neuf={},dig=(k,x)=>{on[k]=x>.5;neuf[k]=on[k]&&!manette.av[k]&&!neuve},b=n=>appui(p,'b'+n),m=regle();
  const g=v('g'),f=v('b'),y=p.mapping==='standard'||Math.abs(p.axes[1]||0)<=1?p.axes[1]||0:0,ax=course(v('l')-v('r'),.14,1.35);
  dig('v',v('v'));dig('p',v('p'));dig('ok',Math.max(m?.g?g:0,m&&sources('g').includes('b0')||!m||!Object.values(m).flat().includes('b0')?b(0):0));dig('non',m?.t?v('t'):b(1));
  // garage : L1 et R1 changent d'onglet, les gâchettes changent de pièce, le second joystick tourne la voiture
  const st=p.mapping==='standard';for(const[k,n]of[['lb',4],['rb',5],['lt',6],['rt',7]])dig(k,st?b(n):0);
  const e={neuve,g,b:f,t:v('t')>.5?1:0,ax,vue:neuf.v,pause:neuf.p,ok:neuf.ok,retour:neuf.non,lb:neuf.lb,rb:neuf.rb,lt:neuf.lt,rt:neuf.rt,rx:st?course(p.axes[2]||0,.15,1.3):0,dir:''};
  // menus : croix ou joystick, un pas par poussée, puis répété si on garde appuyé
  const d=b(12)>.5||y<-.6?'haut':b(13)>.5||y>.6?'bas':ax>.6?'gauche':ax<-.6?'droite':'';const h=performance.now();if(d!==manette.dir){manette.dir=d;manette.rep=h+480;if(!neuve)e.dir=d}else if(d&&h>manette.rep){manette.rep=h+110;e.dir=d}manette.av=on;return e}
export const lacher=()=>{manette.active=false;manette.index=-1};
/** le bouton le plus proche dans une direction */
export function voisin(L,a,dir){const r=a.getBoundingClientRect(),cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2,h=dir==='gauche'||dir==='droite',s=dir==='bas'||dir==='droite'?1:-1;let m=null,mi=1e9;
  // à gauche et à droite, on reste d'abord sur la même ligne
  for(const b of L){if(b===a)continue;const q=b.getBoundingClientRect(),dx=(q.left+q.right)/2-cx,dy=(q.top+q.bottom)/2-cy,av=(h?dx:dy)*s,ec=h?(Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)>Math.min(q.height,r.height)*.3?0:600)+Math.max(0,q.top-r.bottom,r.top-q.bottom)*4+Math.abs(dy)*.4:Math.max(0,q.left-r.right,r.left-q.right)*2+Math.abs(dx)*.3;if(av<4||h&&Math.max(q.top-r.bottom,r.top-q.bottom)>160)continue;if(av+ec<mi){mi=av+ec;m=b}}return m}
