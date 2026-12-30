// Personnages rebelles. Pieds en y=0, environ 115 unités de haut, tournés vers la droite.
// dessineRebelle(c, animal, style, {t, dir, visee, marche, mal, joie})   style : 'punk' | 'route' | 'rue'
const NOIR='#17121d';
const P2=new Map(),pth=d=>{let p=P2.get(d);if(!p)P2.set(d,p=new Path2D(d));return p};
const TOUT='M-300-300H300V300H-300Z';
const ombres=new Map();
function forme2(c,d,fill,o={}){ // aplat, ombre à gauche et en bas, liseré clair à droite, contour
  const p=pth(d);c.fillStyle=fill;c.fill(p);
  if(!o.plat){let q=ombres.get(d);if(!q){q=new Path2D(TOUT);q.addPath(p,new DOMMatrix().translate(o.dx||5,o.dy||-4));ombres.set(d,q)}
    c.save();c.clip(p);c.fillStyle=o.ombre||'#12082a55';c.fill(q,'evenodd');c.restore()}
  if(o.lw!==0){c.strokeStyle=NOIR;c.lineWidth=o.lw||2.6;c.lineJoin='round';c.lineCap='round';c.stroke(p)}}
const trait=(c,d,col=NOIR,lw=2)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke(pth(d))};
const plat=(c,d,col)=>{c.fillStyle=col;c.fill(pth(d))};
const rond=(c,x,y,r,col,lw=0)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill();if(lw){c.strokeStyle=NOIR;c.lineWidth=lw;c.stroke()}};
const clous=(c,l,col='#e8ecf5')=>{for(const[x,y]of l){rond(c,x,y,1.7,NOIR);rond(c,x+.2,y-.3,1.1,col)}};

const BANDES={
  punk:{nom:'Les Punks',veste:'#2b2733',vesteC:'#4c4659',pant:'#3b5488',botte:'#4a1f2b',accent:'#ff2f7d'},
  route:{nom:'Les Pillards',veste:'#8a5a34',vesteC:'#b98350',pant:'#4b4636',botte:'#33261f',accent:'#ff8a1f'},
  rue:{nom:'Les Tagueurs',veste:'#d6263c',vesteC:'#ff5a62',pant:'#2c3040',botte:'#eef0f6',accent:'#38e0c8'}};
const VESTES={punk:{renard:'#2b2733',crapaud:'#2b2733',herisson:'#6d1530',raton:'#263a35'},
  route:{renard:'#8a5a34',crapaud:'#5f6440',herisson:'#6b3b2c',raton:'#4e5566'},
  rue:{renard:'#2a2f4a',crapaud:'#e0a21b',herisson:'#c8243b',raton:'#5b3aa8'}};
const PEAU={renard:'#e8601c',crapaud:'#6f8f2f',herisson:'#c99a6b',raton:'#7d8597'};

function lanceur(c,s){
  forme2(c,'M-26-6H22V6H-26Z',s==='route'?'#7b5b43':s==='rue'?'#39405e':'#5a5f70',{dx:0,dy:-5});forme2(c,'M20-9H31V9H20Z',s==='punk'?'#ff2f7d':s==='route'?'#c9c0ae':'#38e0c8',{dx:0,dy:-6});forme2(c,'M-31-8H-24V8H-31Z','#2b2733',{plat:1});
  if(s==='punk'){plat(c,'M-14-6L-8-6L-14 6L-20 6ZM-2-6L4-6L-2 6L-8 6Z','#ffd21f');clous(c,[[12,-2],[16,2]])}
  if(s==='route'){trait(c,'M-18-6V6M-12-6V6M8-6V6','#d8c7a6',2.4);plat(c,'M31-7L38-9L34-2L39 2L33 4L36 9L31 7Z','#c9c0ae');trait(c,'M31-7L38-9L34-2L39 2L33 4L36 9L31 7',NOIR,1.8)}
  if(s==='rue'){trait(c,'M-18 3C-14-6-10-6-10 0C-10 4-5 3-3-3C-1-5 2-3 1 2C5 3 8-2 12-3','#ff4fa0',2.6);trait(c,'M-18 5L14 4','#ffe14a',1.4)}
}

// ——— têtes (centre en 0,0) ———
function yeux(c,e,iris,o={}){ // regard plissé, sourcil lourd
  const ex=o.x||0,ey=o.y||0;c.save();c.translate(ex,ey);
  if(e.mal){trait(c,'M3-6L12 1M12-6L3 1M18-5L24 1M24-5L18 1',o.clair||NOIR,3);c.restore();return}
  const pr=pth('M1-6L14-2.5L12.5 2.5C9 4.5 4 3.5 2 1Z'),lo=pth('M18-2.5L26-5L25.5 1C23 3.5 20 3 18.5 1.5Z');
  for(const p of[pr,lo]){c.fillStyle='#fffbe6';c.fill(p);c.save();c.clip(p);const x=p===pr?9:22.4;rond(c,x,-.5,4.2,iris);c.fillStyle=NOIR;if(o.pupille==='h')c.fillRect(x-3.4,-1.6,6.8,2.4);else{c.beginPath();c.ellipse(x+.4,-.4,1.4,3.6,0,0,7);c.fill()}c.restore();c.strokeStyle=NOIR;c.lineWidth=1.8;c.lineJoin='round';c.stroke(p)}
  if(!o.sansSourcil)trait(c,'M-1-8.5L15-3.6M17.5-4L27-7.5',o.sourcil||NOIR,3.6);
  c.restore()}
const sourire=(c,e,d,cx,cy)=>{ // rictus avec croc
  if(e.mal){trait(c,`M${cx-6} ${cy+3}L${cx-2} ${cy-1}L${cx+2} ${cy+3}L${cx+6} ${cy-1}`,NOIR,2.4);return}trait(c,d,NOIR,2.4)};

function tete(c,k,s,e){
  const t=e.t||0,v=Math.sin(t*3.2)*1.2;
  if(k==='renard'){
    // oreilles hautes, une déchirée
    forme2(c,'M-17-9L-23-40L-15-33L-13-36L-2-17Z','#e8601c');plat(c,'M-15-14L-19-32L-8-19Z','#3a1622');
    if(s==='punk'){const cr='M-14-14L-24-22L-15-24L-23-35L-11-31L-14-45L-3-35L-1-48L7-34L15-43L14-27L21-29L13-15Z';forme2(c,cr,'#ff2f7d',{ombre:'#6a005a66'});trait(c,'M-8-18L-13-28M0-18L-1-36M8-18L11-30','#ff9cc4',2)}
    forme2(c,'M-22-3L-17-15L-4-20L12-18L21-9L25-2L39 7L38 12L26 15L10 19L-6 17L-13 12L-19 13L-17 7L-24 6Z','#e8601c');
    plat(c,'M24 1L38 8L37 11L26 14L10 17.6L-5 16L-12 11L-17 11.5L-14 6L-5 8L6 6L14 8Z','#fff0dc');
    plat(c,'M34 4.4L40 7L38.6 11L34 9Z',NOIR);
    if(s!=='punk'){forme2(c,'M1-17L8-43L13-34L19-14Z','#e8601c');plat(c,'M6-19L10-33L14-17Z','#3a1622')}
    yeux(c,e,'#ffd21f',{y:-2});
    sourire(c,e,'M36 11.5C28 13 20 13 13 9.5L10 6',22,12);if(!e.mal)plat(c,'M27 12.6L30.5 12.4L29.3 17Z','#fff'),trait(c,'M27 12.6L29.3 17L30.5 12.4',NOIR,1.2);
    trait(c,'M-9 3L-1 11M-8 9L-3 5','#7c2a10',2);
    if(s==='punk'){for(const[x,y]of[[-19,-17]]){c.strokeStyle='#ffe07a';c.lineWidth=2;c.beginPath();c.arc(x,y,2.6,0,7);c.stroke()}trait(c,'M-2 6L4 8','#111',0.01)}
    if(s==='route'){lunettes(c)}
    if(s==='rue'){capuche(c,'#2a2f4a','#38e0c8')}
  }
  if(k==='crapaud'){
    const h='M-25 4L-24-8L-15-14L-12-22L-3-25L5-20L9-15L15-21L23-20L27-12L31-3L34 6L30 15L16 20L-8 20L-21 14Z';forme2(c,h,'#6f8f2f');
    plat(c,'M-20 11C0 15 20 13 33 6L30 14L16 18.6L-8 18.6Z','#c9cf86');
    for(const[x,y,r]of[[-18,-3,2.6],[-13,3,1.8],[-19,5,1.5],[-6,-19,1.6],[11,-9,1.8]]){rond(c,x,y,r,'#4c6a1e');rond(c,x-.4,y-.6,r*.5,'#9dbb55')}
    // paupières lourdes
    if(e.mal)trait(c,'M-8-17L2-9M2-17L-8-9M15-16L24-9M24-16L15-9',NOIR,3);
    else for(const[x,r]of[[-3,8],[20,6.6]]){rond(c,x,-13,r,'#ffc21f',2);c.fillStyle=NOIR;c.fillRect(x-r*.55+1,-12.6,r*1.2,3);c.save();c.beginPath();c.arc(x,-13,r,0,7);c.clip();c.fillStyle='#55721f';c.fillRect(x-10,-24,20,10.6);c.restore();trait(c,`M${x-r-1} -13.8L${x+r+1} -12.6`,NOIR,2.8)}
    sourire(c,e,'M-19 8C-8 13 12 13 27 7L32 2',10,11);
    if(!e.mal){plat(c,'M-6 11L-2 11.6L-4.6 6Z','#fff');trait(c,'M-6 11L-4.6 6L-2 11.6',NOIR,1.2);if(s==='route')trait(c,'M24 8L38 4','#e6c88a',2.2)}
    rond(c,26,-3,1,NOIR);rond(c,30,-2,1,NOIR);
    if(s==='punk'){c.strokeStyle='#ffe07a';c.lineWidth=2.2;c.beginPath();c.arc(28,1.5,3.2,-.6,3.8);c.stroke();for(const[x,a]of[[-19,-.7],[-11,-.35],[-3,-.05],[5,.2]]){c.save();c.translate(x+3,-21-Math.cos(a)*2);c.rotate(a);forme2(c,'M-4 3L0-15L4 3Z','#9dff2e',{ombre:'#1c5a0066'});c.restore()}}
    if(s==='route'){forme2(c,'M-24-10C-22-32 22-34 25-19L30-17L29-13L-24-9Z','#8d8f96');trait(c,'M-10-27L-8-12M8-29L9-15','#5d5f68',2.4);clous(c,[[-18,-14],[-1,-15],[17,-17]]);forme2(c,'M-4-29L1-44L6-29Z','#d9d2c2')}
    if(s==='rue'){forme2(c,'M-23-10C-24-31 20-33 24-17L23-14Z','#17171f');forme2(c,'M-20-15L-39-10L-38-6L-20-8Z','#17171f');plat(c,'M-19-13L22-18L24-14L-21-9Z','#38e0c8');trait(c,'M-3-24L3-21L-1-18L5-16','#ffe14a',2)}
  }
  if(k==='herisson'){
    const teint=s==='punk'?'#1fd47a':s==='rue'?'#2d2a38':'#6a4a36',pt=s==='punk'?'#c9ffb0':s==='rue'?'#ff3b57':'#d8b48c';
    const L=[[-10,20,-34,26],[-14,12,-45,10],[-16,4,-49,-5],[-15,-4,-47,-20],[-12,-10,-41,-33],[-7,-15,-29,-43],[0,-17,-14,-47],[7,-17,2,-43]];
    for(const[x,y,a,b]of L){const n=Math.hypot(a-x,b-y),u=-(b-y)/n*6.4,w=(a-x)/n*6.4,aa=a+v*.6,bb=b+v*.4;forme2(c,`M${(x+u).toFixed(1)} ${(y+w).toFixed(1)}L${aa.toFixed(0)} ${bb.toFixed(0)}L${(x-u).toFixed(1)} ${(y-w).toFixed(1)}L${x+8} ${y}Z`,teint,{plat:1,lw:2.4});
      const m=.62;c.fillStyle=pt;c.beginPath();const px=x+(aa-x)*m,py=y+(bb-y)*m;c.moveTo(px+u*.3,py+w*.3);c.lineTo(aa,bb);c.lineTo(px-u*.3,py-w*.3);c.fill()}
    forme2(c,'M-17 6L-15-10L-4-18L12-17L20-9L25-1L37 6L36 11L25 14L10 19L-6 18L-15 14Z','#c99a6b');
    plat(c,'M24 1L36 7L35 10L25 13L10 17.6L-4 16.6L-9 9L4 7L14 7Z','#efd2a6');rond(c,37,6.5,3.4,NOIR);
    forme2(c,'M-13-4L-15-13L-6-15L-3-6Z','#b07f55',{lw:2.2});
    if(s==='route'){yeux(c,e,'#ff6b1f',{y:-1});plat(c,'M0-8L15-4L14 4L3 5Z',NOIR);trait(c,'M-15-9L1-6M14-3L20-13',NOIR,2.4)}else yeux(c,e,s==='rue'?'#ff3b57':'#9dff2e',{y:-1});
    trait(c,'M10-12L15-6M9 4L16 13','#8a3a2c',2.2);trait(c,'M9-8L14-11','#8a3a2c',1.6);
    sourire(c,e,'M34 11C27 13.5 19 13 12 9',21,12);if(!e.mal)plat(c,'M25 12.6L28.4 12L27.6 8.4Z','#fff'),trait(c,'M25 12.6L27.6 8.4L28.4 12',NOIR,1.1);
    if(s==='punk'){clous(c,[[6,-10.5],[3,-11.4]]);c.strokeStyle='#e8ecf5';c.lineWidth=2;c.beginPath();c.arc(30,13,2.6,-.4,3.4);c.stroke()}
    if(s==='rue'){trait(c,'M-9-13C-8-30 12-32 15-17',NOIR,7);trait(c,'M-9-13C-8-30 12-32 15-17','#eef0f6',3.4);forme2(c,'M-17-12C-17-18-4-18-4-12V0C-4 6-17 6-17 0Z','#eef0f6');rond(c,-10.5,-6,3.6,'#ff3b57',1.6)}
  }
  if(k==='raton'){
    forme2(c,'M-17-9L-23-31L-13-33L-9-28L-3-17Z','#7d8597');plat(c,'M-15-13L-18-26L-8-19Z','#2b2f3d');
    if(s!=='rue'){forme2(c,'M4-17L10-33L19-30L20-12Z','#7d8597');plat(c,'M8-18L12-27L17-16Z','#2b2f3d')}
    forme2(c,'M-23 0L-17-14L-4-19L12-18L21-9L25-2L38 6L37 12L26 15L10 19L-6 17L-12 13L-19 15L-17 8L-25 8Z','#7d8597');
    plat(c,'M-22-1L-15-13L-3-17L11-16L15-12L2-12L-10-6L-19 3Z','#aeb6c6');
    plat(c,'M24 1L38 7L36 11L26 14L10 17.6L-5 16L-10 11L4 8L14 8Z','#eceff5');
    plat(c,'M-17 6L-7-7L4-10L16-8L20-7L28-7L29 0L22 5L12 7L2 7L-8 12Z','#22202c');rond(c,37.5,7,3.4,NOIR);
    yeux(c,e,'#46d6ff',{y:-1,sourcil:'#eceff5'});
    if(s!=='rue'){sourire(c,e,'M36 11.5C28 13.5 20 13 13 9.5',22,12);if(!e.mal)plat(c,'M27 12.6L30.4 12.2L29.4 17Z','#fff'),trait(c,'M27 12.6L29.4 17L30.4 12.2',NOIR,1.2)}
    if(s==='punk'){forme2(c,'M-21-6L-17-17L-4-22L13-21L21-12L19-8L10-14L-4-15L-14-10L-18-3Z','#ffd21f',{ombre:'#a0400066'});plat(c,'M-10-15L-6-19L-2-17L-6-13ZM4-19L8-20L10-16L5-15Z',NOIR);c.save();c.translate(-20,-6);c.rotate(v*.08);forme2(c,'M0-2L-17-7L-13-1L-19 6L-1 3Z','#ffd21f');c.restore();trait(c,'M-21-29L-17-19','#e8ecf5',2);rond(c,-17.4,-19,1.6,'#e8ecf5')}
    if(s==='route'){forme2(c,'M-20-3C-24-28 18-32 22-10L12-13L-4-13L-13-8L-11 9L-18 11Z','#5a3a28');trait(c,'M-1-24L1-14','#c9a06a',1.8);lunettes(c,-5)}
    if(s==='rue'){forme2(c,'M-21 3L4 5L16 6L27 2L40 6L38 14L24 25L12 33L-2 22L-16 13Z','#1b1b24');for(const[x,y]of[[-10,8],[0,12],[10,11],[20,9],[31,8],[6,20],[16,18],[26,16]]){plat(c,`M${x-2.4} ${y}L${x} ${y-2.4}L${x+2.4} ${y}L${x} ${y+2.4}Z`,'#fff')}capuche(c,'#5b3aa8','#ff4fa0')}
  }
}
function lunettes(c,y=0){c.save();c.translate(0,y);trait(c,'M-20-7L22-13',NOIR,8);trait(c,'M-20-7L22-13','#4a3526',4);for(const[x,q]of[[3,-15],[18,-16.5]]){rond(c,x,q,7,'#c9a06a',2.4);rond(c,x,q,4.4,'#ff8a1f',1.4);plat(c,`M${x-3} ${q}L${x+1} ${q-3.6}L${x+2.6} ${q-2.6}L${x-1.6} ${q+2}Z`,'#ffe0a8')}c.restore()}
function capuche(c,col,bord){forme2(c,'M-14 22L-27 10L-30-10L-20-27L0-33L16-27L22-14L12-19L-2-20L-13-12L-16 2L-8 16Z',col);trait(c,'M21-15L12-20L-2-21L-14-12.5L-17 2L-9 15.5',bord,2)}

function dessineRebelle(c,k,s,e={}){
  const t=e.t||0,B=BANDES[s],V=VESTES[s][k],air=e.air,m=e.marche?Math.sin(t*14)*.5:0,resp=Math.sin(t*2.6)*.7,vise=e.visee!=null;
  const g=k==='crapaud'?1.24:k==='herisson'?1.1:1,ht=k==='crapaud'?.95:k==='herisson'?.93:1;
  c.save();c.scale((e.dir||1)*ht,ht);
  // queue
  c.save();c.translate(-8,-36);c.rotate(Math.sin(t*2.2)*.07+(air?.3:0));
  if(k==='renard'){forme2(c,'M4 4C-12 12-34 4-39-16C-42-30-38-40-32-48C-31-34-24-27-15-21C-5-16 2-8 4 4Z','#e8601c');plat(c,'M-39.5-17C-42-30-38-40-32-48C-31-40-29-34-25-29L-29-25L-29-19L-34-21Z','#fff0dc');trait(c,'M-25-29L-29-25L-29-19L-34-21L-39-17',NOIR,1.6)}
  if(k==='raton'){const q='M4 4C-14 12-34 6-39-12C-42-26-34-36-26-35C-22-28-23-20-14-15C-5-11 2-6 4 4Z';forme2(c,q,'#8f97a9');c.save();c.clip(pth(q));trait(c,'M-10-18L-15 12M-22-24L-29 8M-24-32L-46-14','#22202c',7);c.restore();trait(c,q)}
  c.restore();
  // jambes
  const large=s==='rue';
  for(const d of[-1,1]){c.save();c.translate(d<0?-6*g:6*g,-32);c.rotate((air?d*-.35:d*m));
    forme2(c,d<0?(large?'M-8-2L-11 24L3 24L7-1Z':'M-7-2L-9 24L1 24L6-1Z'):(large?'M-7-2L-5 24L10 24L9-1Z':'M-6-2L-3 24L8 24L8-1Z'),s==='rue'?B.pant:k==='raton'&&s==='punk'?'#5d2230':B.pant);
    if(s==='punk'&&d>0){plat(c,'M-1 8L6 7L5 12L0 13Z','#d8c3b0');trait(c,'M-2 8L7 7M-1 10.5L6 10M-1 13L6 12','#dfe6ff',1.1)}
    if(s==='route'){trait(c,d>0?'M-4 10L8 8M-4 14L8 12':'M-8 12L3 10',NOIR,2);}
    if(s==='rue')trait(c,d>0?'M8 2L8.6 21':'M-8 2L-9.6 21',B.accent,1.8);
    forme2(c,d<0?'M-12 21L3 21L4 26L9 28L9 32L-12 32Z':'M-5 21L9 21L10 25L17 28L17 32L-5 32Z',B.botte);
    if(s==='punk')trait(c,d>0?'M2 23.5L8 23M3 26L9 25.5':'M-5 23.5L2 23','#ffd21f',1.4);if(s==='route'){trait(c,d>0?'M-5 25L10 25':'M-12 25L4 25','#c9a06a',2.4)}if(s==='rue'){plat(c,d>0?'M-3 23L6 23L9 27L-3 28Z':'M-10 23L0 23L3 27L-10 28Z',V);plat(c,d>0?'M-4 29.4H16V31H-4Z':'M-11 29.4H8V31H-11Z','#aab')}
    c.restore()}
  c.translate(0,resp*.5);
  // arme sur l'épaule
  if(!vise&&k==='raton'){c.save();c.translate(31,-31);c.rotate(-Math.PI/2+.06);c.scale(1.05,1.05);lanceur(c,s);c.restore()}
  else if(!vise){c.save();c.translate(-4*g,-72);c.rotate(.82);c.scale(1.08,1.08);c.rotate(Math.PI);lanceur(c,s);c.restore()}
  // bras du fond
  c.save();c.scale(g,1);
  if(!vise&&k==='herisson'){forme2(c,'M6-58L18-57L27-45L33-53L41-48L33-33L23-33L9-46Z',V);forme2(c,'M33-62L43-63L48-55L45-47L37-46L31-53Z',PEAU[k],{plat:1,lw:2.4});trait(c,'M39-62L43-57M36-60L40-55',NOIR,1.6)}
  else if(!vise&&k==='raton'){forme2(c,'M8-58L19-56L34-46L30-38L17-43L7-49Z',V)}
  else if(!vise&&k!=='crapaud'){forme2(c,'M8-58L20-55L25-43L17-34L11-38L15-44L6-50Z',V);rond(c,14,-37,5,PEAU[k],2.4)}
  // torse
  forme2(c,'M-15-61L13-61L20-54L14-29L-12-29L-20-52Z',V);
  if(s==='punk'){plat(c,'M0-61L12-61L6-29L-2-29Z','#e9e4ec');trait(c,'M3-50L8-46M8-50L3-46M2-42H9',NOIR,1.7);forme2(c,'M-6-62L3-61L-1-46L-9-50L-6-54L-12-56Z',B.vesteC,{lw:2});forme2(c,'M12-62L18-56L14-45L8-49L10-61Z',B.vesteC,{lw:2});trait(c,'M-2-46L-4-30','#cfd3e0',1.6);trait(c,'M-13-31L13-31',NOIR,5);clous(c,[[-9,-31],[-4,-31],[1,-31],[6,-31],[11,-31]]);rond(c,-10,-45,2.8,B.accent,1.2);rond(c,-6,-40,2,'#ffd21f',1);
    trait(c,'M2-31C2-24 11-23 12-30','#e8ecf5',1.7)}
  if(s==='route'){plat(c,'M-1-61L9-61L6-29L0-29Z','#c7b592');trait(c,'M-16-57L12-32',NOIR,6.5);trait(c,'M-16-57L12-32','#3b2a1e',3.6);for(let i=0;i<5;i++){c.save();c.translate(-10+i*4.8,-52+i*4.3);c.rotate(.75);forme2(c,'M-1.6-4H1.6V4H-1.6Z','#e0a13a',{plat:1,lw:1.2});c.restore()}trait(c,'M-13-31L13-31',NOIR,5);forme2(c,'M-1-34H7V-28H-1Z','#c9a06a',{plat:1,lw:1.6})}
  if(s==='rue'){trait(c,'M-1-60L-1-30',NOIR,1.8);forme2(c,'M-11-41L10-41L13-31L-13-31Z',V,{lw:1.8,plat:1});trait(c,'M-5-58L-6-48M4-58L5-47','#fff',1.6);plat(c,'M7-55L13-53L9-49L14-46L6-44L9-48L5-51Z',B.accent);if(k==='crapaud'){trait(c,'M-9-60C-6-45 8-45 11-60',NOIR,4.4);trait(c,'M-9-60C-6-45 8-45 11-60','#ffd84a',2.4);rond(c,1,-46,4,'#ffd84a',1.8);trait(c,'M-.6-47.6L2.6-47.6L-.6-44.4L2.6-44.4',NOIR,1)}}
  c.restore();
  // col
  if(s==='punk')forme2(c,'M-11-64L14-64L12-57L-9-57Z','#17121d',{plat:1}),[[-7,-60],[0,-60],[7,-60]].forEach(([x,y])=>{plat(c,`M${x-2.4} ${y+2}L${x} ${y-5}L${x+2.4} ${y+2}Z`,'#e8ecf5')});
  if(s==='route'){const f=k==='renard'?'#c8342a':k==='raton'?'#d9a441':k==='crapaud'?'#a8482a':'#59706b';c.save();c.translate(-10,-60);c.rotate(Math.sin(t*4)*.1);forme2(c,'M2-3L-20-1L-17 5L-25 11L-1 6Z',f);c.restore();forme2(c,'M-14-66L16-66L18-56L4-50L-12-54Z',f);trait(c,'M-8-60L6-57M0-54L12-59',NOIR,1.4)}
  // tête
  c.save();c.translate(3,-78+resp*.4);c.rotate(vise?clamp(e.visee,-.7,.5)*.35:{renard:-.1,crapaud:.03,herisson:-.14,raton:.09}[k]);c.scale(k==='crapaud'?1.02:.97,k==='crapaud'?1.02:.97);tete(c,k,s,e);c.restore();
  if(s==='route'){forme2(c,k==='crapaud'?'M-28-62L-12-68L-6-56L-16-46L-29-50Z':'M-23-62L-9-67L-4-56L-13-47L-24-51Z',k==='herisson'?'#33302e':'#8d8f96');if(k==='herisson')trait(c,'M-21-58L-8-62M-22-54L-7-57M-19-49L-8-52','#6a6560',2);else clous(c,[[-18,-60],[-11,-62],[-16,-52]]);if(k==='crapaud'||k==='herisson')for(const x of[-23,-15])forme2(c,`M${x-3}-63L${x-3}-75L${x+3}-65Z`,'#d9d2c2',{plat:1,lw:2})}
  // bras de devant
  if(vise){c.save();c.translate(3,-50);c.rotate(e.visee);c.scale(1.12,1.12);lanceur(c,s);c.restore();
    const a=e.visee,hx=3+Math.cos(a)*7-Math.sin(a)*7,hy=-50+Math.sin(a)*7+Math.cos(a)*7,sx=-12*g,sy=-53;c.lineCap='round';c.lineJoin='round';for(const[l,co]of[[13,NOIR],[8.4,V]]){c.strokeStyle=co;c.lineWidth=l;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+3,-39);c.lineTo(hx,hy);c.stroke()}rond(c,hx,hy,5,PEAU[k],2.4)}
  else if(k==='crapaud'){c.save();c.scale(g,1);forme2(c,'M10-60L20-54L22-42L14-38L-8-44L-8-51L9-49Z',V);rond(c,-10,-48,4.6,PEAU[k],2.4);forme2(c,'M-14-60L-22-53L-23-40L-15-36L10-42L9-49L-12-47L-9-54Z',V);if(s==='punk')clous(c,[[-18,-54],[-20,-48],[-20,-42]]);if(s==='rue')trait(c,'M-19-54L-20-42','#fff',2);forme2(c,'M8-50L15-52L19-48L18-42L10-41Z',PEAU[k],{plat:1,lw:2.4});c.restore()}
  else if(k==='raton'){rond(c,32,-41,5.4,PEAU[k],2.4);forme2(c,'M-15-60L-22-54L-24-40L-19-28L-10-29L-13-40L-9-53Z',V);if(s==='punk')clous(c,[[-19,-53],[-20,-47],[-20,-41]]);if(s==='rue')trait(c,'M-19-54L-20-40','#fff',2)}
  else{c.save();c.scale(g,1);forme2(c,'M-15-60L-21-55L-29-42L-15-30L-9-35L-18-43L-9-53Z',V);if(s==='punk')clous(c,[[-19,-54],[-22,-49],[-25,-44]]);if(s==='rue')trait(c,'M-19-54L-26-42','#fff',2);rond(c,-11,-33,5,PEAU[k],2.4);if(s!=='rue'){trait(c,'M-15-37L-9-41',NOIR,4.6);trait(c,'M-15-37L-9-41',s==='punk'?'#e8ecf5':'#c9a06a',2.2)}c.restore()}
  c.restore()}
