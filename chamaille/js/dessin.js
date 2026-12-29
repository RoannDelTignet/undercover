// Dessins : animaux, armes, décors. Tout est tracé par le code, sans image.
const INK='#2c1b33', TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v;
function graine(n){return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}
function forme(c,fill,lw=2.6){c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke()}}
function ov(c,x,y,rx,ry,fill,lw,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);forme(c,fill,lw)}
function poly(c,p,fill,lw){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();forme(c,fill,lw)}
function chemin(c,d,fill,lw){const p=new Path2D(d);c.fillStyle=fill;c.fill(p);if(lw!==0){c.strokeStyle=INK;c.lineWidth=lw||2.6;c.lineJoin=c.lineCap='round';c.stroke(p)}}

const ANIMAUX={
  renard:{nom:'Roxane',espece:'La renarde',don:'Double saut',couleur:'#ff7a2f',fonce:'#c94d12'},
  grenouille:{nom:'Gaston',espece:'Le crapaud',don:'Saute très haut',couleur:'#6cc832',fonce:'#3d8a1c'},
  herisson:{nom:'Picot',espece:'Le hérisson',don:'Encaisse mieux les coups',couleur:'#b9784a',fonce:'#6b3f2a'},
  raton:{nom:'Filou',espece:'Le raton laveur',don:'Plus de munitions',couleur:'#9aa3b8',fonce:'#5b6279'}
};

// e : {t, dir, visee, marche, air, mal, joie, arme}
function dessineAnimal(c,k,e={}){
  const t=e.t||0, pas=e.marche?Math.sin(t*14):0, resp=Math.sin(t*3)*.8, A=ANIMAUX[k];
  c.save(); c.scale(e.dir||1,1); c.translate(0,resp*.3);
  // queue
  if(k==='renard'){c.save();c.translate(-11,13);c.rotate(Math.sin(t*2.6)*.14+(e.air?-.5:0));
    chemin(c,'M0 4C-12 12-34 8-36-12C-37-22-30-28-26-30C-26-20-20-16-12-14C-2-12 4-6 0 4Z','#ff7a2f');
    chemin(c,'M-36-12C-37-22-30-28-26-30C-26-24-24-20-20-17C-24-16-26-12-27-9C-30-12-33-13-36-12Z','#fff4e2',2);c.restore()}
  if(k==='raton'){c.save();c.translate(-10,14);c.rotate(Math.sin(t*2.6)*.12+(e.air?-.5:0));
    const q='M0 4C-14 10-32 4-33-12C-34-22-24-24-20-16C-17-9-8-10-2-7Z';chemin(c,q,'#aeb6c9');c.save();c.clip(new Path2D(q));
    c.strokeStyle='#4a4f63';c.lineWidth=6;for(const[a,b,d,f]of[[-10,-14,-9,12],[-20,-9,-22,10],[-18,-18,-36,-6]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,f);c.stroke()}c.restore();c.strokeStyle=INK;c.lineWidth=2.6;c.stroke(new Path2D(q));c.restore()}
  // pieds
  const pied={renard:'#4a2a2c',grenouille:'#4fa524',herisson:'#e9b98c',raton:'#4a4f63'}[k];
  const l=k==='grenouille'?10:7.5;
  ov(c,-8-pas*5,22-Math.max(0,pas)*4,l,4.5,pied); ov(c,8+pas*5,22-Math.max(0,-pas)*4,l,4.5,pied);
  // piquants du hérisson
  if(k==='herisson'){c.beginPath();const n=15;for(let i=0;i<=n;i++){const a=.62*Math.PI+i/n*1.12*Math.PI,r1=31+(i%2)*3+Math.sin(t*3+i)*.6,r0=21;const m=a+.56*Math.PI/n;
      c.lineTo(Math.cos(a)*r0,-6+Math.sin(a)*r0*1.12);c.lineTo(Math.cos(m)*r1,-6+Math.sin(m)*r1*1.12)}c.closePath();forme(c,'#7a4a32');
    c.save();c.clip();c.strokeStyle='#a56a48';c.lineWidth=2;for(let i=0;i<12;i++){const a=.68*Math.PI+i/12*1.0*Math.PI;c.beginPath();c.moveTo(Math.cos(a)*22,-6+Math.sin(a)*24);c.lineTo(Math.cos(a)*28,-6+Math.sin(a)*31);c.stroke()}c.restore()}
  // corps
  const corps={renard:'#ff7a2f',grenouille:'#6cc832',herisson:'#efc397',raton:'#9aa3b8'}[k];
  ov(c,0,10,14.5,13.5,corps); ov(c,3,13,8.5,8.5,{renard:'#fff4e2',grenouille:'#e6f5a8',herisson:'#fbe3c4',raton:'#dfe4ef'}[k],0);
  // oreilles
  const f=Math.sin(t*3)*.05;
  if(k==='renard')for(const s of[-1,1]){c.save();c.translate(s*13,-28);c.rotate(s*(.2+f));poly(c,[-8,6,s*3,-19,9,6],'#ff7a2f');poly(c,[-3.5,4,s*2,-10,5,4],'#5a2c33',0);c.restore()}
  if(k==='raton')for(const s of[-1,1]){ov(c,s*16,-31,7.5,8,'#7c849b');ov(c,s*16,-30,3.8,4.5,'#f3c9cf',0)}
  if(k==='herisson')for(const s of[-1,1]){ov(c,4+s*14,-25,5,5.5,'#efc397');ov(c,4+s*14,-24.5,2.4,3,'#d98c78',0)}
  // tête
  if(k==='renard'){chemin(c,'M0-38C14-38 23-29 25-17C26-10 18-1 0 3C-18-1-26-10-25-17C-23-29-14-38 0-38Z','#ff7a2f');
    chemin(c,'M2-13C8-20 20-18 24.5-13C24-7 15-1 1 2C-14-1-22-7-23-13C-18-18-6-20 2-13Z','#fff4e2',0);}
  if(k==='grenouille'){for(const s of[-1,1])ov(c,3+s*12,-31,10,10,'#6cc832');ov(c,0,-16,26,18.5,'#6cc832');ov(c,2,-7,20,8.5,'#e6f5a8',0);
    c.fillStyle='#57ab26';for(const[x,y,r]of[[-17,-22,2.6],[-20,-15,1.8],[-12,-25,1.6]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}
  if(k==='herisson'){ov(c,4,-14,21,18.5,'#efc397');ov(c,13,-8,12,9,'#fbe3c4',0)}
  if(k==='raton'){chemin(c,'M0-36C15-36 24-27 25-16C25-7 14 2 0 2C-14 2-25-7-25-16C-24-27-15-36 0-36Z','#9aa3b8');
    ov(c,4,-6,13,8,'#f4f6fb',0);chemin(c,'M-24-19C-18-26-8-23-2-17C2-14 6-14 9-17C14-23 21-25 24-19C25-12 18-8 13-10C8-12 6-12 3-11C-3-9-20-5-24-19Z','#3f4358',0);
    c.strokeStyle='#f4f6fb';c.lineWidth=3;c.beginPath();c.moveTo(-19,-26);c.quadraticCurveTo(-11,-29,-4,-24);c.moveTo(9,-24);c.quadraticCurveTo(15,-29,20,-25);c.stroke()}
  // reflet
  c.save();c.globalAlpha=.28;ov(c,-9,-30,7,3.4,'#fff',0,-.45);c.restore();
  // yeux
  const clign=(t*.7+k.length)%3.1<.1, oy=k==='grenouille'?-31:-17, ex=k==='grenouille'?[-9,15]:k==='herisson'?[-3,13]:[-8,13], R=k==='grenouille'?6.6:5.6;
  const vx=e.visee!=null?Math.cos(e.visee)*2.2:1.4, vy=e.visee!=null?Math.sin(e.visee)*2.2:Math.sin(t*.9)*.8;
  for(const x of ex){
    if(e.mal){c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(x-4,oy-4);c.lineTo(x+4,oy+4);c.moveTo(x+4,oy-4);c.lineTo(x-4,oy+4);c.stroke()}
    else if(e.joie||clign){c.strokeStyle=k==='raton'?'#fff':INK;c.lineWidth=3;c.beginPath();if(e.joie)c.arc(x,oy+3,5,Math.PI*1.1,Math.PI*1.9);else{c.moveTo(x-5,oy);c.lineTo(x+5,oy)}c.stroke()}
    else{ov(c,x,oy,R,R*1.14,'#fff',2);c.fillStyle='#22152b';c.beginPath();c.arc(x+vx,oy+vy,R*.62,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+vx+1.3,oy+vy-1.6,1.4,0,TAU);c.fill()}
  }
  if(!e.mal&&!e.joie&&e.visee!=null){c.strokeStyle=INK;c.lineWidth=2.8;c.beginPath();c.moveTo(ex[0]-6,oy-11);c.lineTo(ex[0]+4,oy-8);c.moveTo(ex[1]+6,oy-11);c.lineTo(ex[1]-4,oy-8);c.stroke()}
  // nez et bouche
  c.strokeStyle=INK;c.lineWidth=2.2;
  if(k==='grenouille'){c.beginPath();if(e.mal)c.arc(3,1,8,Math.PI*1.15,Math.PI*1.85);else{c.moveTo(-14,-11);c.quadraticCurveTo(4,e.joie?6:-1,20,-11)}c.stroke();c.fillStyle='#3d8a1c';c.fillRect(1,-19,1.8,1.8);c.fillRect(6,-19,1.8,1.8)}
  else{const nx=k==='herisson'?16:3, ny=k==='herisson'?-9:-9;ov(c,nx,ny,k==='herisson'?4.6:4,3.4,'#2c1b33',0);c.fillStyle='#ffffff99';c.fillRect(nx-2,ny-2,2,1.4);
    c.beginPath();if(e.mal)c.arc(nx,2,4,Math.PI*1.1,Math.PI*1.9);else if(e.joie){c.arc(nx-1,-5,5,.1,Math.PI-.1);c.closePath();c.fillStyle='#d8434e';c.fill()}else{c.moveTo(nx-6,-4.5);c.quadraticCurveTo(nx-2,-1,nx,-5);c.quadraticCurveTo(nx+2,-1,nx+5,-5)}c.stroke()}
  c.save();c.globalAlpha=.45;for(const x of[ex[0]-6,ex[1]+5])ov(c,x,-8,3.8,2.4,'#ff6b6b',0);c.restore();
  // accessoires
  if(k==='renard'){chemin(c,'M-15 0C-6 6 8 6 16 0L17 6C8 12-6 12-15 6Z','#17a3a6');c.save();c.translate(-13,4);c.rotate(.3+Math.sin(t*5)*.15);poly(c,[0,-3,-15,-2,-12,3,-16,7,0,4],'#17a3a6');c.restore()}
  if(k==='grenouille')chemin(c,'M-13 1C-4 6 8 6 14 1L9 9L2 6L-2 12Z','#ffc53a');
  if(k==='herisson'){chemin(c,'M-15-27C-4-33 14-33 23-25L24-20C13-27-4-27-16-21Z','#e83a4f');c.save();c.translate(-15,-24);c.rotate(-.1+Math.sin(t*5)*.2);poly(c,[0,-3,-14,-6,-11,-1,-15,4,0,3],'#e83a4f');c.restore()}
  if(k==='raton'){chemin(c,'M-17-32C-17-48 17-48 18-32C8-36-8-36-17-32Z','#8a4bd6');chemin(c,'M-19-29C-10-35 10-35 20-29L20-34C10-40-10-40-19-34Z','#b67cf2');ov(c,0,-46,4.5,4.5,'#ffd34d')}
  // lanceur
  if(e.visee!=null&&e.arme){c.save();c.translate(4,8);c.rotate(e.visee);
    c.beginPath();c.roundRect(-10,-7,30,13,5);forme(c,'#4d5a8a');c.fillStyle='#8592c9';c.fillRect(-6,-5,20,3);c.beginPath();c.roundRect(16,-9,8,17,3);forme(c,'#ffc53a');
    ov(c,2,6,4.5,4,pied===INK?'#fff':corps);c.restore()}
  c.restore();
}

const ARMES={
  roquette:{nom:'Roquette',txt:'Explose au premier choc',mun:Infinity,R:74,deg:110},
  grenade:{nom:'Grenade',txt:'Rebondit, explose après 3 secondes',mun:Infinity,R:86,deg:125},
  ruche:{nom:'Ruche',txt:'Libère des abeilles qui poursuivent les autres',mun:2,R:34,deg:25},
  pasteque:{nom:'Pastèque',txt:'Éclate en six morceaux explosifs',mun:2,R:50,deg:45},
  foreuse:{nom:'Foreuse',txt:'Creuse à travers le décor',mun:2,R:88,deg:135},
  glu:{nom:'Glu',txt:'Colle sur place au tour suivant',mun:2,R:78,deg:55},
  bulle:{nom:'Téléporteur',txt:'T\'emmène où elle tombe, puis tu tires encore',mun:2,R:0,deg:0},
  canard:{nom:'Canard géant',txt:'Appelle un énorme canard de bain',mun:1,R:135,deg:170}
};
const LISTE=Object.keys(ARMES);

function dessineArme(c,k,t=0){ // centré, rayon ≈ 14
  if(k==='roquette'){poly(c,[-10,-5,-17,-11,-15,0,-17,11,-10,5],'#ffc53a');chemin(c,'M-12-6H4C11-6 16-2 17 0C16 2 11 6 4 6H-12Z','#eef1fb');chemin(c,'M5-6C11-6 16-2 17 0C16 2 11 6 5 6Z','#e83a4f');ov(c,-2,0,2.8,2.8,'#4bb8f0',1.8)}
  if(k==='grenade'){ov(c,0,2,11,12,'#4f9a43');c.strokeStyle='#2f6b2c';c.lineWidth=2;c.beginPath();c.moveTo(-10,-1);c.lineTo(10,-1);c.moveTo(-10,6);c.lineTo(10,6);c.moveTo(-3.5,-9);c.lineTo(-3.5,13);c.moveTo(3.5,-9);c.lineTo(3.5,13);c.stroke();c.beginPath();c.roundRect(-5,-14,10,5,1.5);forme(c,'#8b94a8');c.strokeStyle=INK;c.lineWidth=2.4;c.beginPath();c.arc(9,-12,4,0,TAU);c.stroke()}
  if(k==='ruche'){for(const[y,w]of[[-10,7],[-4,11],[3,13],[10,9]]){c.beginPath();c.roundRect(-w,y-4,w*2,8,4);forme(c,y%4?'#f2a81d':'#ffc53a',2.2)}ov(c,0,4,4,4.5,'#4a2a18',0)}
  if(k==='pasteque'){ov(c,0,0,14.5,12.5,'#3f9d46');c.save();c.beginPath();c.ellipse(0,0,13.2,11.2,0,0,TAU);c.clip();c.strokeStyle='#1f6632';c.lineWidth=3;for(const x of[-9,-3,4,10]){c.beginPath();c.moveTo(x*.5,-13);c.quadraticCurveTo(x*1.5,0,x*.5,13);c.stroke()}c.restore();c.globalAlpha*=.5;ov(c,-5,-6,4,2,'#fff',0,-.4);c.globalAlpha*=2}
  if(k==='morceau'){chemin(c,'M-9-4A10 10 0 0 0 9-4Z','#3f9d46',2);chemin(c,'M-7-4A7 7 0 0 0 7-4Z','#ff4d5e',0)}
  if(k==='foreuse'){c.beginPath();c.roundRect(-16,-7,14,14,3);forme(c,'#ff9d2e');chemin(c,'M-3-9L18 0L-3 9Z','#c3cbdd');c.strokeStyle='#6d7690';c.lineWidth=2;const o=(t*40)%6;for(let x=o-3;x<16;x+=6){const h=9*(1-(x+3)/21);c.beginPath();c.moveTo(x,-h);c.lineTo(x+3,h*.8);c.stroke()}}
  if(k==='glu'){chemin(c,'M-12-7H12L9 13H-9Z','#f4f6fb');chemin(c,'M-13-8C-13-13 13-13 13-8C13-3 9-5 8 1C7 5 3 4 3-2C2-5-3-5-4 4C-5 8-9 7-9 0C-9-4-13-4-13-8Z','#ff62b0')}
  if(k==='bulle'){ov(c,0,0,13,13,'#5b48e0');c.save();c.rotate(t*3);c.strokeStyle='#9ff3ff';c.lineWidth=3;c.beginPath();for(let a=0;a<9;a+=.3)c.lineTo(Math.cos(a)*a*1.15,Math.sin(a)*a*1.15);c.stroke();c.restore();ov(c,-5,-6,3,2,'#fff',0,-.5)}
  if(k==='canard'){chemin(c,'M-15 2C-18-3-15-7-12-6C-9-1-4 0 0-1C-5-6-3-15 5-15C13-15 15-7 11-2C16 3 14 13 2 13C-9 13-13 8-15 2Z','#ffd52e');chemin(c,'M12-10C18-11 20-8 17-6C15-4 12-5 11-6Z','#ff7a2f',2);ov(c,7,-10,1.8,2.2,INK,0);c.strokeStyle='#d99a10';c.lineWidth=2;c.beginPath();c.moveTo(-8,4);c.quadraticCurveTo(-2,9,4,3);c.stroke()}
  if(k==='fusee'){c.beginPath();c.roundRect(-9,-4,18,8,3);forme(c,'#e83a4f');ov(c,10,0,4,4,'#ffe27a',0)}
}
function dessineCaisse(c,type,para,t){
  if(para){c.save();c.rotate(Math.sin(t*2)*.08);c.strokeStyle=INK;c.lineWidth=1.6;c.beginPath();for(const x of[-32,-11,11,32]){c.moveTo(x,-48);c.lineTo(x*.35,-14)}c.stroke();
    chemin(c,'M-34-47C-34-82 34-82 34-47C26-53 18-53 11-47C4-53-4-53-11-47C-18-53-26-53-34-47Z',type==='soin'?'#ff6b7d':'#4bb8f0');chemin(c,'M-11-47C-12-64-6-73 0-73C6-73 12-64 11-47C4-53-4-53-11-47Z','#fff',2);c.restore()}
  c.beginPath();c.roundRect(-16,-15,32,30,5);forme(c,type==='soin'?'#fff':'#d9954a');
  if(type==='soin'){c.fillStyle='#e83a4f';c.fillRect(-3.5,-9,7,18);c.fillRect(-9,-3.5,18,7)}
  else{c.strokeStyle='#8a5424';c.lineWidth=3;c.beginPath();c.moveTo(-13,-5);c.lineTo(13,-5);c.moveTo(-13,6);c.lineTo(13,6);c.stroke();ov(c,0,0,7.5,7.5,'#ffc53a',2);c.fillStyle=INK;c.font='13px Titre,sans-serif';c.textAlign='center';c.fillText('?',0,5)}
}

// ————— Terrains —————
const W=1600,H=800,MER=690;
const CARTES={
  iles:{nom:'Îles du couchant',g:.32,v:19.5,eau:['#1d8fb0','#0c4a75'],ecume:'#d8fbff',sol:['#d98d52','#8c4a3c'],herbe:'#5cc24a',clair:'#a9e65a',pierre:'#f0b072',
    formes:[[-40,800,-40,470,60,430,190,440,300,500,330,600,300,800],[420,800,440,620,520,560,640,540,740,590,770,680,780,800],[880,800,890,640,960,570,1050,560,1150,610,1170,800],[1270,800,1260,590,1330,480,1440,440,1560,450,1650,490,1650,800],
      [500,330,590,300,720,305,790,335,740,385,650,410,560,385],[930,300,1010,275,1120,280,1170,310,1110,355,1020,365]],
    deco:[['pin',70],['pin',215],['fleur',130],['pin',560],['fleur',650],['fleur',1010],['pin',1080],['pin',1390],['pin',1530],['fleur',1450],['fleur',620,1],['buisson',700,1],['buisson',1050,1]]},
  foret:{nom:'Bois des champignons',g:.32,v:19.5,eau:['#4a3fae','#231a63'],ecume:'#d9c8ff',sol:['#6b5a94','#352a5c'],herbe:'#25a78c',clair:'#86f0bd',pierre:'#8f7fc0',
    formes:[[-40,800,-40,560,90,520,260,540,420,600,560,620,700,570,850,560,980,610,1130,620,1290,550,1450,510,1640,540,1640,800],[640,250,740,225,860,230,950,262,880,310,790,325,700,305]],
    champ:[[300,585,330,150,'#f0476b'],[555,640,455,105,'#ffae3a'],[1090,640,400,140,'#c95bf0'],[1340,560,280,130,'#f0476b']],
    deco:[['fougere',60],['lumi',180],['fougere',430],['lumi',700],['fougere',860],['lumi',980],['fougere',1210],['lumi',1480],['fougere',1560],['lumi',800,1],['fougere',730,1]]},
  lune:{nom:'Lune de fromage',g:.17,v:14.6,eau:['#ffb52e','#c4560f'],ecume:'#fff2b0',sol:['#ffd75a','#e08a2a'],herbe:'#f59a2f',clair:'#fff0a0',pierre:'#ffe891',
    formes:[[-40,800,-40,520,80,450,230,440,360,500,440,590,500,800],[590,800,610,640,700,560,820,535,930,570,1000,660,1010,800],[1120,800,1160,600,1250,510,1390,450,1530,460,1640,520,1640,800],[270,270,370,235,480,245,540,280,470,335,370,345],[720,330,800,305,900,315,940,350,870,395,780,390],[1060,250,1150,220,1270,230,1320,265,1240,315,1140,315]],
    trous:[[150,560,42],[330,600,30],[60,640,34],[780,650,46],[890,620,24],[1330,570,44],[1490,600,54],[1240,650,26],[400,290,20],[830,350,17],[1190,268,20]],
    deco:[['drapeau',120],['cristal',260],['cristal',760],['cristal',1290],['drapeau',1450],['cristal',430,1],['cristal',1200,1]]}
};
function lisse(c,p){const n=p.length/2,P=i=>[p[((i+n)%n)*2],p[((i+n)%n)*2+1]];let[a,b]=P(0),[d,e]=P(1);c.beginPath();c.moveTo((a+d)/2,(b+e)/2);for(let i=1;i<=n;i++){[a,b]=P(i);[d,e]=P(i+1);c.quadraticCurveTo(a,b,(a+d)/2,(b+e)/2)}c.closePath()}

function construitTerrain(id){
  const M=CARTES[id],S=2,tc=document.createElement('canvas');tc.width=W*S;tc.height=H*S;const c=tc.getContext('2d');c.scale(S,S);const r=graine(id.length*977+5);
  const g=c.createLinearGradient(0,220,0,H);g.addColorStop(0,M.sol[0]);g.addColorStop(1,M.sol[1]);
  for(const f of M.formes){lisse(c,f);c.fillStyle=g;c.fill()}
  if(M.trous){c.globalCompositeOperation='destination-out';for(const[x,y,q]of M.trous){c.beginPath();c.arc(x,y,q,0,TAU);c.fill()}}
  c.globalCompositeOperation='source-atop';
  // strates et cailloux
  for(let i=0;i<13;i++){c.strokeStyle=i%2?'#00000018':'#ffffff1c';c.lineWidth=5+r()*12;c.beginPath();const y=250+i*46;for(let x=-20;x<=W+20;x+=40)c.lineTo(x,y+Math.sin(x*.009+i*1.7)*16+Math.sin(x*.031+i)*6);c.stroke()}
  for(let i=0;i<210;i++){const x=r()*W,y=230+r()*560,q=3+r()*10,a=r()*3;if(id==='lune'){c.fillStyle='#d97b1e55';c.beginPath();c.arc(x,y,q*.8,0,TAU);c.fill();c.fillStyle='#fff3a855';c.beginPath();c.arc(x+1,y+q*.35,q*.55,0,TAU);c.fill()}
    else{c.fillStyle='#00000026';c.beginPath();c.ellipse(x+1,y+2,q,q*.65,a,0,TAU);c.fill();c.fillStyle=M.pierre+'aa';c.beginPath();c.ellipse(x,y,q,q*.62,a,0,TAU);c.fill();c.fillStyle='#ffffff33';c.beginPath();c.ellipse(x-q*.2,y-q*.2,q*.5,q*.22,a,0,TAU);c.fill()}}
  const lit=()=>{const m=document.createElement('canvas');m.width=W;m.height=H;const q=m.getContext('2d',{willReadFrequently:true});q.drawImage(tc,0,0,W,H);const d=q.getImageData(0,0,W,H).data,o=new Uint8Array(W*H);for(let i=0;i<o.length;i++)o[i]=d[i*4+3]>120?1:0;return o};
  let m=lit();
  // surface herbeuse
  const pistes=[];let vifs=[];
  for(let x=0;x<W;x++){const ys=[];for(let y=1;y<H;y++)if(m[y*W+x]&&!m[(y-1)*W+x])ys.push(y);const suiv=[];
    for(const y of ys){let p=vifs.find(v=>!v.u&&Math.abs(v.y-y)<9);if(p){p.y=y;p.pts.push(x,y);p.u=1}else{p={y,pts:[x,y],u:1};pistes.push(p)}suiv.push(p)}vifs=suiv;vifs.forEach(v=>v.u=0)}
  const trace=(p,dy)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]+dy)};
  c.lineJoin='round';c.lineCap='butt';
  for(const p of pistes){if(p.pts.length<30)continue;c.strokeStyle='#0000002e';c.lineWidth=34;trace(p.pts,4);c.stroke();c.strokeStyle=M.herbe;c.lineWidth=26;trace(p.pts,1);c.stroke();
    c.fillStyle=M.herbe;for(let i=0;i<p.pts.length;i+=14){const x=p.pts[i],y=p.pts[i+1];c.beginPath();c.ellipse(x,y+11,6+r()*3,6+r()*8,0,0,TAU);c.fill()}
    c.strokeStyle=M.clair;c.lineWidth=11;trace(p.pts,0);c.stroke()}
  c.globalCompositeOperation='source-over';
  // champignons géants (solides)
  const cc=document.createElement('canvas');cc.width=M.champ?W*S:1;cc.height=M.champ?H*S:1;{const c=cc.getContext('2d');c.scale(S,S);
  for(const[x,b,h,w,col]of M.champ||[]){const s=c.createLinearGradient(x-20,0,x+22,0);s.addColorStop(0,'#fff3df');s.addColorStop(1,'#c9a9b4');c.beginPath();c.moveTo(x-15,h+24);c.quadraticCurveTo(x-11,(h+b)/2,x-25,b+14);c.lineTo(x+25,b+14);c.quadraticCurveTo(x+11,(h+b)/2,x+15,h+24);c.closePath();c.fillStyle=s;c.fill();c.strokeStyle=INK+'cc';c.lineWidth=2.5;c.stroke();
    c.beginPath();c.moveTo(x-w/2,h+26);c.bezierCurveTo(x-w*.46,h-32,x+w*.46,h-32,x+w/2,h+26);c.quadraticCurveTo(x,h+44,x-w/2,h+26);c.closePath();c.fillStyle=col;c.fill();c.stroke();c.save();c.clip();c.fillStyle='#00000030';c.beginPath();c.ellipse(x,h+38,w*.55,14,0,0,TAU);c.fill();c.fillStyle='#fff4e6';for(const[a,d,q]of[[-.28,8,8],[-.05,-6,10],[.2,6,9],[.36,17,6],[-.12,18,5]]){c.beginPath();c.ellipse(x+a*w,h+d,q*1.25,q*.8,0,0,TAU);c.fill()}c.fillStyle='#ffffff44';c.beginPath();c.ellipse(x-w*.1,h-12,w*.22,4,-.08,0,TAU);c.fill();c.restore()}}
  if(M.champ){c.globalCompositeOperation='destination-over';c.drawImage(cc,0,0,W,H);c.globalCompositeOperation='source-over'}cc.width=1;
  m=lit();
  // brins d'herbe (non solides)
  if(id!=='lune')for(const p of pistes){if(p.pts.length<30)continue;for(let i=4;i<p.pts.length-4;i+=8){if(r()<.35)continue;const x=p.pts[i],y=p.pts[i+1]+3;c.strokeStyle=r()<.5?M.clair:M.herbe;c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-6,x+(r()-.5)*9,y-7-r()*6);c.stroke()}}
  const deco=[];for(const[k,x,haut]of M.deco){let y=haut?0:400;while(y<H-1&&!(m[y*W+x]&&!m[(y-1)*W+x]))y++;if(y<MER-10)deco.push({k,x,y,s:.85+r()*.35,p:r()*6})}
  return{tc,c,m,deco,id};
}
function dessineDeco(c,d,t){
  c.save();c.translate(d.x,d.y+3);c.scale(d.s,d.s);const v=Math.sin(t*1.3+d.p)*.03;
  if(d.k==='pin'){c.beginPath();c.roundRect(-6,-34,12,36,3);forme(c,'#7a4630');c.translate(0,-26);for(let i=0;i<3;i++){c.rotate(v);const w=40-i*9,y=-i*27;chemin(c,`M${-w} ${y+4}Q0 ${y+16} ${w} ${y+4}Q${w*.35} ${y-16} 0 ${y-42}Q${-w*.35} ${y-16} ${-w} ${y+4}Z`,['#1f8a6b','#2aa377','#43bd80'][i]);c.save();c.globalAlpha=.25;chemin(c,`M${-w*.7} ${y+3}Q${-w*.25} ${y-14} -2 ${y-34}Q${-w*.05} ${y-8} ${-w*.2} ${y+6}Z`,'#fff',0);c.restore()}}
  if(d.k==='buisson'){for(const[x,y,q]of[[-15,-9,13],[14,-10,14],[0,-17,16]])ov(c,x,y,q,q*.9,'#35a869');for(const[x,y]of[[-12,-12],[4,-22],[15,-10]])ov(c,x,y,3,3,'#ff5f78',1.4)}
  if(d.k==='fleur')for(const[x,h,q]of[[-11,20,'#ff7fb2'],[2,30,'#fff'],[14,18,'#ffd34d']]){c.strokeStyle='#2c8a3d';c.lineWidth=3;c.beginPath();c.moveTo(x,0);c.lineTo(x+v*60,-h);c.stroke();for(let i=0;i<5;i++)ov(c,x+v*60+Math.cos(i*1.257)*4.6,-h+Math.sin(i*1.257)*4.6,3.6,3.6,q,1);ov(c,x+v*60,-h,2.8,2.8,'#f59a1d',0)}
  if(d.k==='fougere')for(let i=-3;i<=3;i++){c.strokeStyle=i%2?'#1b7f74':'#2fbf97';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(i*5,-26-9*(3-Math.abs(i)),i*14+v*70,-20-12*(3-Math.abs(i))+Math.abs(i)*5);c.stroke()}
  if(d.k==='lumi')for(const[x,h,w]of[[-10,18,9],[4,32,13],[17,14,8]]){c.save();c.globalAlpha=.22+Math.sin(t*2+d.p)*.06;ov(c,x,-h,w*2,w*1.8,'#7fffe0',0);c.restore();c.beginPath();c.roundRect(x-2.5,-h,5,h+2,2);forme(c,'#dff',1.6);chemin(c,`M${x-w} ${-h+2}Q${x} ${-h-w*2} ${x+w} ${-h+2}Z`,'#4fe6d0',2)}
  if(d.k==='cristal')for(const[x,h,a,q]of[[-9,24,-.3,'#ff9ec4'],[8,20,.35,'#8fd3ff'],[0,36,.02,'#d7b1ff']]){c.save();c.rotate(a);poly(c,[x*.4-7,2,x*.4-8,-h*.7,x*.4,-h,x*.4+8,-h*.7,x*.4+7,2],q,2);poly(c,[x*.4-4,0,x*.4-5,-h*.66,x*.4-1,-h*.8,x*.4-1,0],'#ffffff77',0);c.restore()}
  if(d.k==='drapeau'){c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(0,2);c.lineTo(0,-66);c.stroke();const w=Math.sin(t*3)*4;chemin(c,`M0-64Q16 ${-70+w} 40 ${-62+w}L40 ${-38+w}Q16 ${-46+w} 0-40Z`,'#e83a4f');ov(c,20,-54+w*.7,6,6,'#fff',0)}
  c.restore();
}

// Fond : dessiné une fois à la taille de l'écran. vue = {x0,y0,x1,y1} en unités du monde
function dessineFond(c,id,v){
  const r=graine(77),lg=(y0,y1,...s)=>{const g=c.createLinearGradient(0,y0,0,y1);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g};
  const L=v.x0-10,D=v.x1+10,rect=f=>{c.fillStyle=f;c.fillRect(L,v.y0-10,D-L,v.y1-v.y0+20)};
  const crete=(y,a,f,pas,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(L,H+400);for(let x=L;x<=D+pas;x+=pas)c.lineTo(x,y+Math.sin(x*f+a)*a*9+Math.sin(x*f*2.7+a*3)*a*4);c.lineTo(D+pas,H+400);c.fill()};
  const nuage=(x,y,s,col)=>{c.fillStyle=col;c.beginPath();for(const[a,b,q]of[[-46,4,20],[-20,-8,28],[14,-14,34],[46,2,22]]){c.moveTo(x+a*s+q*s,y+b*s);c.arc(x+a*s,y+b*s,q*s,0,TAU)}c.rect(x-58*s,y+2*s,116*s,21*s);c.fill()};
  if(id==='iles'){rect(lg(-150,680,'#3d3aa8','#a14bb5','#ff7d7d','#ffc56b','#ffe9a3'));
    const h=c.createRadialGradient(1060,500,30,1060,500,560);h.addColorStop(0,'#fffbdcff');h.addColorStop(.18,'#fff0a8cc');h.addColorStop(1,'#ffd27a00');rect(h);c.fillStyle='#fffbe0';c.beginPath();c.arc(1060,500,86,0,TAU);c.fill();
    c.save();c.globalCompositeOperation='soft-light';for(let i=0;i<14;i++){const a=i/14*TAU;c.fillStyle='#ffffff38';c.beginPath();c.moveTo(1060,500);c.lineTo(1060+Math.cos(a)*1700,500+Math.sin(a)*1700);c.lineTo(1060+Math.cos(a+.2)*1700,500+Math.sin(a+.2)*1700);c.fill()}c.restore();
    for(const[x,y,s]of[[180,130,1.5],[620,70,1.1],[1330,170,1.7],[900,190,.8],[-250,240,1.3],[1800,110,1.4]]){nuage(x,y+9*s,s,'#e2619a77');nuage(x,y,s,'#ffd9c9cc')}
    crete(560,5,.004,24,'#e0708f88');crete(610,4,.007,18,'#b9508fbb');crete(655,3,.011,14,'#7d3d8acc')}
  if(id==='foret'){rect(lg(-150,760,'#120b3d','#33207a','#6a3aa6','#b95fb8'));
    for(let i=0;i<150;i++){c.fillStyle='#ffffff'+(i%3?'66':'cc');c.beginPath();c.arc(L+r()*(D-L),v.y0+r()*520,.7+r()*1.6,0,TAU);c.fill()}
    const h=c.createRadialGradient(420,150,20,420,150,420);h.addColorStop(0,'#fff6ddcc');h.addColorStop(.2,'#e9b7ff66');h.addColorStop(1,'#b95fb800');rect(h);c.fillStyle='#fff6dd';c.beginPath();c.arc(420,150,64,0,TAU);c.fill();c.fillStyle='#ead9c6';for(const[x,y,q]of[[400,135,13],[440,170,9],[432,122,7]]){c.beginPath();c.arc(x,y,q,0,TAU);c.fill()}
    for(const[k,col,n,w]of[[0,'#4d2f93',15,30],[1,'#3a2279',12,46],[2,'#291762',9,64]]){for(let i=0;i<n;i++){const x=L+(i+r()*.7)*(D-L)/n,q=w*(.6+r()*.7);c.fillStyle=col;c.beginPath();c.moveTo(x-q*.28,v.y0-20);c.quadraticCurveTo(x-q*.16,300,x-q*.7,H);c.lineTo(x+q*.7,H);c.quadraticCurveTo(x+q*.16,300,x+q*.28,v.y0-20);c.fill()}
      c.fillStyle=col;for(let x=L;x<D;x+=60){c.beginPath();c.arc(x+r()*40,v.y0-20+r()*40+k*4,60+r()*50-k*8,0,TAU);c.fill()}const b=lg(420,H,'#c77bd800','#c77bd855');rect(b)}}
  if(id==='lune'){rect(lg(-150,800,'#0a0c2e','#1b1f63','#4b2f8f','#a2477f'));
    for(let i=0;i<230;i++){c.fillStyle=['#ffffff','#ffe9a8','#a8e4ff'][i%3]+(i%4?'77':'ee');c.beginPath();c.arc(L+r()*(D-L),v.y0+r()*(v.y1-v.y0),.6+r()*1.8,0,TAU);c.fill()}
    c.save();c.globalAlpha=.3;for(const[x,y,q,k]of[[500,200,420,'#e052c4'],[1100,420,460,'#3f8cff'],[1500,80,340,'#8a4bff']]){const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,k);g.addColorStop(1,k+'00');rect(g)}c.restore();
    // la Terre
    c.save();c.translate(640,150);const g=c.createRadialGradient(-26,-26,10,0,0,92);g.addColorStop(0,'#8fe6ff');g.addColorStop(1,'#1e5fc4');c.beginPath();c.arc(0,0,84,0,TAU);c.fillStyle=g;c.fill();c.clip();c.fillStyle='#5fcf72';for(const[x,y,a,b,o]of[[-30,-25,34,20,.4],[25,20,28,38,-.3],[-45,40,22,12,0],[45,-50,24,12,.5]]){c.beginPath();c.ellipse(x,y,a,b,o,0,TAU);c.fill()}c.strokeStyle='#ffffffaa';c.lineWidth=9;c.lineCap='round';for(const[x,y,w]of[[-50,-4,50],[10,-34,44],[-10,48,56]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y-10,x+w,y);c.stroke()}c.fillStyle='#0a0c2e66';c.beginPath();c.arc(34,26,104,0,TAU);c.arc(-18,-16,96,0,TAU,true);c.fill();c.restore();
    c.save();c.translate(1430,150);c.rotate(-.35);c.fillStyle='#ff9e6b';c.beginPath();c.arc(0,0,34,0,TAU);c.fill();c.strokeStyle='#ffd9a0';c.lineWidth=7;c.beginPath();c.ellipse(0,0,60,13,0,-.25,Math.PI+.25);c.stroke();c.restore();
    crete(610,5,.005,20,'#c4702f66');crete(660,3,.012,16,'#a4541f99')}
}
function dessineEau(c,id,y,t,v,avant){
  const M=CARTES[id];if(!avant){c.fillStyle=M.eau[0]+'aa';c.beginPath();c.moveTo(v.x0,v.y1+20);for(let x=v.x0;x<=v.x1+20;x+=20)c.lineTo(x,y-9+Math.sin(x*.018-t*1.3)*5);c.lineTo(v.x1+20,v.y1+20);c.fill();return}
  const g=c.createLinearGradient(0,y,0,y+150);g.addColorStop(0,M.eau[0]+'c8');g.addColorStop(1,M.eau[1]+'f6');const l=o=>{for(let x=v.x0-10;x<=v.x1+20;x+=16)c.lineTo(x,y+o+Math.sin(x*.022+t*1.9)*5+Math.sin(x*.05-t)*2)};
  c.fillStyle=g;c.beginPath();c.moveTo(v.x0-10,v.y1+20);l(0);c.lineTo(v.x1+20,v.y1+20);c.fill();c.strokeStyle=M.ecume;c.lineWidth=4;c.globalAlpha=.85;c.beginPath();l(1);c.stroke();c.globalAlpha=.22;c.lineWidth=3;for(const o of[26,56]){c.setLineDash([60,90]);c.lineDashOffset=t*(o-60);c.beginPath();l(o);c.stroke()}c.setLineDash([]);c.globalAlpha=1;
}
