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
export const manette={active:false,id:'',av:[],crans:{}};
const lues=()=>{try{return[...navigator.getGamepads?.()||[]].filter(p=>p&&p.connected)}catch(e){return[]}};
/** noms des boutons selon la marque : bas, droite, gauche, haut, gâchettes, menu */
export const noms=()=>/054c|playstation|dualse|dualsh|^wireless controller/i.test(manette.id)?['Croix','Rond','Carré','Triangle','R2','L2','Options']:/057e|switch|joy-?con|pro controller/i.test(manette.id)?['B','A','Y','X','ZR','ZL','+']:['A','B','X','Y','RT','LT','Menu'];
/** lit la manette ; renvoie null s'il n'y en a pas d'active, sinon l'état et les boutons qui viennent d'être appuyés */
export function lire(){const L=lues();let p=L.find(x=>x.index===manette.index);if(manette.active&&!p){manette.active=false;manette.av=[];return{perdue:true}}
  const bouge=x=>x.buttons.some(b=>b.pressed||b.value>.5)||x.axes.slice(0,2).some(a=>Math.abs(a)>.6);let neuve=false;
  if(!manette.active){p=L.find(bouge);if(!p)return null;manette.active=neuve=true;manette.index=p.index;manette.id=p.id;manette.av=p.buttons.map(()=>true)}
  const v=i=>{const b=p.buttons[i];return!b?0:b.value>.06?b.value:b.pressed?1:0},on=p.buttons.map(b=>b.pressed||b.value>.5),neuf=i=>!!on[i]&&!manette.av[i];
  const x=p.axes[0]||0,y=p.axes[1]||0,e={neuve,g:Math.max(v(7),v(0)),b:Math.max(v(6),v(1)),t:on[2]||on[5]?1:0,ax:on[14]?1:on[15]?-1:-course(x,.14,1.35),vue:neuf(3),pause:neuf(9),ok:neuf(0),retour:neuf(1),dir:''};
  // menus : croix ou joystick, un pas par poussée
  const d=on[12]||y<-.6?'haut':on[13]||y>.6?'bas':on[14]||x<-.6?'gauche':on[15]||x>.6?'droite':'';if(d!==manette.dir){manette.dir=d;if(!neuve)e.dir=d}manette.av=on;return e}
export const lacher=()=>{manette.active=false;manette.index=-1};
/** le bouton le plus proche dans une direction */
export function voisin(L,a,dir){const r=a.getBoundingClientRect(),cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2,h=dir==='gauche'||dir==='droite',s=dir==='bas'||dir==='droite'?1:-1;let m=null,mi=1e9;
  for(const b of L){if(b===a)continue;const q=b.getBoundingClientRect(),dx=(q.left+q.right)/2-cx,dy=(q.top+q.bottom)/2-cy,av=(h?dx:dy)*s,ec=h?Math.max(0,q.top-r.bottom,r.top-q.bottom)*4+Math.abs(dy)*.4:Math.max(0,q.left-r.right,r.left-q.right)*2+Math.abs(dx)*.3;if(av<4)continue;if(av+ec<mi){mi=av+ec;m=b}}return m}
