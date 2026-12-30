// Décors de ville pour les Tagueurs. Chaque décor ajoute une carte : solide() dessine ce qui se casse, fond() l'arrière-plan.
{const enc=NOIR;
const bloc=(c,x,y,w,h,f,lw=4)=>{c.fillStyle=f;c.fillRect(x,y,w,h);if(lw){c.strokeStyle=enc;c.lineWidth=lw;c.lineJoin='round';c.strokeRect(x,y,w,h)}};
const dedans=(c,x,y,w,h,f)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();f();c.restore()};
function tag(c,x,y,mot,q,col,bord,rot=-.06,o={}){c.save();c.translate(x,y);c.rotate(rot);c.font=q+'px Titre,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=enc;c.lineWidth=q*.42;c.strokeText(mot,q*.05,q*.07);c.strokeStyle=bord;c.lineWidth=q*.24;c.strokeText(mot,0,0);
  const w=c.measureText(mot).width;const g=c.createLinearGradient(0,-q*.4,0,q*.4);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,bord);c.fillStyle=o.uni?col:g;c.fillText(mot,0,0);
  if(o.coule)for(const u of[-.36,-.1,.22,.4]){c.fillStyle=bord;c.beginPath();c.roundRect(u*w,q*.3,q*.07,q*(.35+Math.abs(u)*.5),q*.04);c.fill()}
  if(o.couronne){c.beginPath();c.moveTo(-w*.5,-q*.55);for(const[a,b]of[[-.56,-1],[-.44,-.75],[-.36,-1.08],[-.28,-.75],[-.16,-1],[-.2,-.55]])c.lineTo(w*a,q*b);c.closePath();c.fillStyle='#ffe14a';c.fill();c.strokeStyle=enc;c.lineWidth=q*.06;c.stroke()}
  c.restore()}
const giclee=(c,x,y,q,col,r)=>{c.fillStyle=col;for(let i=0;i<26;i++){const a=r()*7,d=q*Math.sqrt(r())*1.3;c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.7,q*.03+r()*q*.07,0,7);c.fill()}};
function briques(c,x,y,w,h,cs,r){dedans(c,x,y,w,h,()=>{bloc(c,x,y,w,h,cs[0],0);for(let j=0,b=y;b<y+h;b+=15,j++)for(let a=x-20+(j%2)*17;a<x+w;a+=34){c.fillStyle=cs[1+(r()*(cs.length-1)|0)];c.fillRect(a,b,32,13);c.fillStyle='#ffffff14';c.fillRect(a,b,32,3)}});c.strokeStyle=enc;c.lineWidth=5;c.strokeRect(x,y,w,h)}
function immeuble(c,x,top,w,cs,r,mot,col,bord,lum='#ffd97a'){briques(c,x,top,w,860-top,cs,r);
  for(let y=top+72;y<680;y+=74)for(let a=x+26;a<x+w-34;a+=52){const on=r()<.55;bloc(c,a-3,y+38,36,6,'#e9d9cf',2);bloc(c,a,y,30,38,on?lum:'#2a3352',3);c.fillStyle=on?'#fff6d055':'#ffffff18';c.beginPath();c.moveTo(a+3,y+20);c.lineTo(a+18,y+2);c.lineTo(a+27,y+2);c.lineTo(a+3,y+32);c.fill();c.strokeStyle=enc;c.lineWidth=2;c.beginPath();c.moveTo(a+15,y);c.lineTo(a+15,y+38);c.stroke()}
  const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#0a052acc');g.addColorStop(.18,'#0a052a00');g.addColorStop(.9,'#ffb0e000');g.addColorStop(1,'#ffb0e044');c.fillStyle=g;c.fillRect(x,top,w,800-top);
  bloc(c,x-8,top,w+16,20,'#c9bcc9',4);c.fillStyle='#fff7';c.fillRect(x-6,top+2,w+12,4);if(mot)tag(c,x+w/2,top+66,mot,Math.min(62,w/3.1),col,bord,-.05,{coule:1})}
function conteneur(c,x,y,w,h,col,mot,m1,m2){bloc(c,x,y,w,h,col,5);dedans(c,x,y,w,h,()=>{for(let a=x+12;a<x+w;a+=14){c.fillStyle='#0000002b';c.fillRect(a,y,6,h);c.fillStyle='#ffffff22';c.fillRect(a+6,y,2.5,h)}});bloc(c,x,y,w,9,col,3);bloc(c,x,y+h-9,w,9,col,3);for(const a of[x,x+w-10])bloc(c,a,y,10,h,col,3);c.fillStyle='#ffffff55';c.fillRect(x+4,y+2,w-8,3);if(mot)tag(c,x+w/2,y+h/2+1,mot,h*.56,m1,m2,-.04)}
const lampes=(c,x,y,q,col)=>{const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)};
const deg=(c,v,s,y0=v.y0,y1=v.y1)=>{const g=c.createLinearGradient(0,y0,0,y1);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));c.fillStyle=g;c.fillRect(v.x0-10,v.y0-10,v.x1-v.x0+20,v.y1-v.y0+20)};
function ville(c,v,base,haut,col,lum,r,pas){for(let x=v.x0-20;x<v.x1+40;){const w=pas*(.6+r()*.8),h=haut*(.4+r()*.8);c.fillStyle=col;c.fillRect(x,base-h,w+1,900);if(r()<.35)c.fillRect(x+w*.45,base-h-34,4,36);if(r()<.3)c.fillRect(x+w*.2,base-h-14,w*.5,16);if(lum)for(let y=base-h+12;y<base+80;y+=17)for(let a=x+8;a<x+w-9;a+=14)if(r()<.36){c.fillStyle=lum[r()*lum.length|0];c.fillRect(a,y,6,8)}x+=w}}
const etoiles=(c,v,r,n)=>{for(let i=0;i<n;i++){c.fillStyle='#ffffff'+(i%3?'66':'cc');c.beginPath();c.arc(v.x0+r()*(v.x1-v.x0),v.y0+r()*420,.6+r()*1.5,0,7);c.fill()}};

CARTES.toits={nom:'Toits de nuit',g:.32,v:19.5,eau:['#2b4a9e','#121a4d'],ecume:'#ffb8f0',sol:['#a5505a','#6b2f49'],herbe:'#c9bcc9',clair:'#fff',
  deco:[['antenne',215],['clim',330],['parabole',440],['clim',1010],['antenne',1170],['parabole',1290],['clim',1440],['antenne',1570],['cables',1035,1]],
  solide(c,r){const A=['#4a2440','#8d3f4f','#99485a','#7e3648'],B=['#26304f','#4a5a8c','#546699','#41507e'],D=['#3a2350','#7a4a8f','#86559c','#6d4082'];
    immeuble(c,-30,430,285,A,r,'ROX','#38e0c8','#1464a0');immeuble(c,300,560,200,B,r,'GAZ','#ffd21f','#e0601c');immeuble(c,565,480,250,D,r,'',0,0,'#8ff0ff');immeuble(c,880,600,185,A,r);immeuble(c,1120,515,215,B,r,'ZEF','#ff7ad0','#6a2fd0');immeuble(c,1390,400,250,D,r,'PIK','#ff8a5a','#d6263c','#8ff0ff');
    for(const x of[600,770])bloc(c,x,372,12,110,'#6a7189',3);bloc(c,568,268,246,108,'#1b1730',6);bloc(c,578,278,226,88,'#ff2f8f',3);tag(c,691,322,'LES RELOUS',37,'#ffe14a','#7a1fd0',-.04,{uni:1});
    for(const x of[58,100,142])bloc(c,x,372,9,60,'#6a7189',3);bloc(c,46,300,118,76,'#b8763f',5);for(let x=62;x<160;x+=16){c.fillStyle='#0003';c.fillRect(x,303,3,70)}bloc(c,46,318,118,7,'#4b3a4a',2);bloc(c,46,350,118,7,'#4b3a4a',2);c.beginPath();c.moveTo(38,302);c.lineTo(105,262);c.lineTo(172,302);c.closePath();forme(c,'#5a4a68',5);
    bloc(c,905,300,260,26,'#e8a020',5);for(let x=915;x<1160;x+=26){c.fillStyle=enc;c.beginPath();c.moveTo(x,323);c.lineTo(x+12,303);c.lineTo(x+20,303);c.lineTo(x+8,323);c.fill()}},
  fond(c,v,r){deg(c,v,['#0b0a2e','#27186b','#7a2a8f','#e0508f','#ff9a7a'],-150,690);etoiles(c,v,r,140);lampes(c,1250,210,330,'#ffd9f088');c.fillStyle='#ffeef6';c.beginPath();c.arc(1250,210,78,0,7);c.fill();c.fillStyle='#f0c9dc';for(const[x,y,q]of[[1225,190,16],[1275,235,11],[1262,175,8]]){c.beginPath();c.arc(x,y,q,0,7);c.fill()}
    ville(c,v,560,330,'#5a2a86',['#ff9ad066'],r,90);ville(c,v,620,260,'#3c1d6b',['#ffd97a99','#ff8ad099'],r,74);ville(c,v,690,190,'#25124c',['#ffd97acc','#8ff0ffcc','#ff6ac0cc'],r,60);
    c.save();c.strokeStyle='#1a0d38';c.lineWidth=9;c.beginPath();c.moveTo(1035,v.y0-10);c.lineTo(1035,60);c.stroke();c.restore()}};

function rame(c,x,y,w,h,mot,m1,m2,col){c.beginPath();c.roundRect(x,y,w,h,[26,26,8,8]);forme(c,'#d5dbe6',5);dedans(c,x+3,y+3,w-6,h-6,()=>{c.fillStyle='#fff8';c.fillRect(x,y+5,w,6);c.fillStyle=col;c.fillRect(x,y+h-34,w,14);c.fillStyle='#0002';c.fillRect(x,y+h-20,w,20)});
  const n=Math.floor(w/82);for(let i=0;i<n;i++){const a=x+16+i*(w-24)/n,p=i%2;if(p){bloc(c,a,y+24,46,h-32,'#aeb7c8',3);bloc(c,a+6,y+32,15,40,'#ffe9a8',2.4);bloc(c,a+25,y+32,15,40,'#ffe9a8',2.4)}else{bloc(c,a,y+28,56,42,'#ffe9a8',3);c.fillStyle='#ffffff88';c.beginPath();c.moveTo(a+6,y+62);c.lineTo(a+30,y+32);c.lineTo(a+42,y+32);c.lineTo(a+16,y+66);c.fill()}}
  tag(c,x+w/2,y+h*.62,mot,h*.6,m1,m2,-.03,{coule:0});for(const a of[x+50,x+w-50])for(const d of[-18,18]){c.beginPath();c.arc(a+d,y+h+6,13,0,7);forme(c,'#3a3f52',4)}}
CARTES.metro={nom:'Métro fantôme',g:.32,v:19.5,eau:['#1f8a7a','#0a3a44'],ecume:'#b8ffe0',sol:['#cfd6e0','#5a6178'],herbe:'#ffd21f',clair:'#fff',
  deco:[['banc',95],['panneau',330],['banc',1320],['panneau',1520],['tiges',800,1],['neon',470],['neon',1130]],
  solide(c,r){for(const[x,w]of[[-40,460],[1180,470]]){bloc(c,x,580,w,240,'#4a5068',5);dedans(c,x,600,w,200,()=>{for(let y=602,j=0;y<800;y+=22,j++)for(let a=x-10+(j%2)*22;a<x+w;a+=44){c.fillStyle=['#e6ebf2','#d8dfe9','#cbd3e0'][r()*3|0];c.fillRect(a,y,42,20);c.fillStyle='#fff9';c.fillRect(a+2,y+2,38,3)}});bloc(c,x-6,566,w+12,22,'#8d93a8',5);c.fillStyle='#ffd21f';c.fillRect(x,569,w,6)}
    tag(c,200,650,'PIK',74,'#ff8a5a','#d6263c',-.07,{coule:1,couronne:0});tag(c,1420,652,'GAZ',74,'#ffd21f','#1f9a4a',.04,{coule:1});
    for(const x of[210,1385]){bloc(c,x-17,350,34,218,'#2f7f8f',5);for(let y=362;y<560;y+=22){c.fillStyle='#ffffff2e';c.fillRect(x-14,y,28,10)}bloc(c,x-74,330,148,24,'#8d93a8',5);c.fillStyle='#fff8';c.fillRect(x-71,333,142,4)}
    rame(c,455,520,335,132,'ZEF','#ff7ad0','#6a2fd0','#e8304a');rame(c,815,520,335,132,'ROX','#5af0dc','#1464a0','#e8304a');bloc(c,440,668,730,14,'#6b5a50',4);for(let x=460;x<1160;x+=44)bloc(c,x,680,22,130,'#4b3f3a',3);
    bloc(c,590,300,420,28,'#c9433f',5);for(let x=600;x<1000;x+=40){c.strokeStyle='#7a1f2a';c.lineWidth=5;c.beginPath();c.moveTo(x,325);c.lineTo(x+20,304);c.lineTo(x+40,325);c.stroke()}},
  fond(c,v,r){deg(c,v,['#1a2036','#2f3d5c','#4d6480','#36465f']);for(let y=Math.floor(v.y0/26)*26,j=0;y<v.y1;y+=26,j++)for(let x=v.x0-30+(j%2)*26;x<v.x1;x+=52){c.fillStyle=`rgba(200,225,245,${.05+r()*.07})`;c.fillRect(x,y,49,23)}
    for(const x of[-260,130,520,910,1300,1690]){c.strokeStyle='#18203a';c.lineWidth=34;c.beginPath();c.moveTo(x-195,900);c.lineTo(x-195,250);c.arc(x,250,195,Math.PI,0);c.stroke();c.strokeStyle='#5f7a98';c.lineWidth=7;c.beginPath();c.arc(x,250,174,Math.PI,0);c.stroke();lampes(c,x-195,150,190,'#fff0c066')}
    for(const[x,t]of[[130,1],[910,1],[1690,1]]){bloc(c,x-150,205,300,66,'#1f4fb0',6);c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(x-141,214,282,48);c.fillStyle='#fff';c.font='36px Titre,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('LES RELOUS',x,240)}
    giclee(c,520,300,90,'#ff4fa066',r);tag(c,520,410,'TROP RELOU',42,'#ff7ad0','#7a1f8f',-.1,{coule:1});giclee(c,1300,330,90,'#5af0dc55',r);tag(c,1215,430,'LA NUIT',46,'#ffd21f','#d6263c',.07,{coule:1});c.textBaseline='alphabetic';
    const g=c.createLinearGradient(0,430,0,760);g.addColorStop(0,'#0c102000');g.addColorStop(1,'#0c1020dd');c.fillStyle=g;c.fillRect(v.x0-10,430,v.x1-v.x0+20,600)}};

CARTES.skate={nom:'Skatepark',g:.32,v:19.5,eau:['#2f9fd0','#14507f'],ecume:'#e8fcff',sol:['#c8bccb','#7f7390'],herbe:'#e0483f',clair:'#fff',
  deco:[['palmier',60],['lampadaire',160],['cone',470],['plot',690],['cone',1075],['lampadaire',1430],['palmier',1545],['panier',860,1]],
  solide(c,r){for(const x of[540,1040])briquesPile(c,x,r);const p=new Path2D('M-40 820V400H205C212 545 285 640 430 640H505L590 565H775L860 640H925V820ZM1000 820V640H1090C1240 640 1322 550 1330 380H1660V820Z');const g=c.createLinearGradient(0,380,0,800);g.addColorStop(0,'#d9ccd6');g.addColorStop(1,'#80708f');c.fillStyle=g;c.fill(p);c.save();c.clip(p);
    c.strokeStyle='#0000001f';c.lineWidth=3;for(let x=0;x<W;x+=120){c.beginPath();c.moveTo(x,380);c.lineTo(x,800);c.stroke()}for(let y=470;y<800;y+=90){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}for(let i=0;i<240;i++){c.fillStyle=r()<.5?'#0000001c':'#ffffff2a';c.beginPath();c.arc(r()*W,390+r()*400,1+r()*3,0,7);c.fill()}
    giclee(c,110,560,80,'#ff4fa088',r);tag(c,105,560,'ROX',78,'#5af0dc','#1464a0',-.1,{coule:1,couronne:1});tag(c,685,632,'GAZ',62,'#ffd21f','#e0601c',-.03);giclee(c,1490,540,90,'#ffd21f88',r);tag(c,1490,540,'ZEF',92,'#ff7ad0','#6a2fd0',.06,{coule:1});c.restore();
    c.strokeStyle=enc;c.lineWidth=5;c.lineJoin='round';c.stroke(p);c.lineCap='round';for(const d of['M-40 402H200','M1335 382H1660','M590 567H775'])trait(c,d,enc,13),trait(c,d,'#e0483f',7);
    bloc(c,430,268,720,40,'#a99db3',5);c.fillStyle='#fff7';c.fillRect(434,272,712,6);bloc(c,430,292,720,10,'#7d7089',3);for(let x=470;x<1140;x+=100){c.fillStyle='#ffd21f';c.fillRect(x,278,46,6)}},
  fond(c,v,r){deg(c,v,['#2b4fc0','#6f6fe0','#ff8fb0','#ffc078','#ffe6a8'],-150,680);lampes(c,350,430,460,'#fff3c0cc');c.fillStyle='#fffbe0';c.beginPath();c.arc(350,430,74,0,7);c.fill();
    for(const[x,y,s]of[[900,80,1.5],[1400,140,1.2],[120,110,1],[-300,160,1.3],[1850,90,1.3]]){c.fillStyle='#fff5f0bb';c.beginPath();for(const[a,b,q]of[[-46,4,20],[-20,-8,28],[14,-14,34],[46,2,22]]){c.moveTo(x+a*s+q*s,y+b*s);c.arc(x+a*s,y+b*s,q*s,0,7)}c.fill()}
    ville(c,v,600,250,'#d9749a',0,r,100);ville(c,v,650,190,'#a9558f',['#ffe6a877'],r,76);
    c.fillStyle='#6d3f7d';c.fillRect(v.x0-10,560,v.x1-v.x0+20,300);c.strokeStyle='#4f2c66';c.lineWidth=2;for(let x=v.x0-200;x<v.x1+200;x+=18){c.beginPath();c.moveTo(x,440);c.lineTo(x+120,560);c.moveTo(x,560);c.lineTo(x+120,440);c.stroke()}c.lineWidth=6;for(let x=Math.floor(v.x0/160)*160;x<v.x1;x+=160){c.beginPath();c.moveTo(x,430);c.lineTo(x,570);c.stroke()}c.beginPath();c.moveTo(v.x0-10,436);c.lineTo(v.x1+10,436);c.stroke()}};
function briquesPile(c,x,r){bloc(c,x-24,300,48,360,'#9a8da6',5);dedans(c,x-21,304,42,338,()=>{c.fillStyle='#ffffff30';c.fillRect(x+10,300,10,345);c.fillStyle='#0002';c.fillRect(x-22,300,12,345)});tag(c,x,440,x<700?'!':'?',58,'#5af0dc','#d6263c',.1)}

CARTES.port={nom:'Port aux conteneurs',g:.32,v:19.5,eau:['#1f6f9a','#0b2f52'],ecume:'#d8f4ff',sol:['#d6503c','#7a2a30'],herbe:'#ffd21f',clair:'#fff',
  deco:[['cone',150],['mouette',330],['lampadaire',560],['mouette',990],['cone',1160],['mouette',1560],['cables',800,1]],
  solide(c,r){const K=['#e0533c','#2f86c9','#f0a52a','#2fa87a','#8a5ad0','#d9dde6'],T=[['ROX','#5af0dc','#1464a0'],['GAZ','#ffd21f','#c0301c'],['PIK','#fff0a0','#d6263c'],['ZEF','#ff9ae0','#5a1fb0']];let i=0;
    for(const[x,n,w]of[[-30,3,205],[178,2,205],[455,2,190],[648,1,190],[900,1,200],[1072,2,205],[1290,3,200],[1493,4,205]])for(let j=0;j<n+1;j++){const y=652-j*82,d=(j*37+x)%5-2,q=(i*3+j)%6,tg=i%2===0&&j>0?T[(i/2|0)%4]:null;conteneur(c,x+d*3,y,w,80,K[q],...(tg||[]));i++}
    conteneur(c,690,232,230,84,'#2fa87a','RELOUS','#ffe14a','#d6263c')},
  fond(c,v,r){deg(c,v,['#123a6b','#2f7fae','#7fc4c9','#ffd9a0','#ffb27a'],-150,690);lampes(c,1180,560,520,'#fff0c0cc');c.fillStyle='#fffbe6';c.beginPath();c.arc(1180,560,66,0,7);c.fill();
    const grue=(x,h,s,col)=>{c.save();c.translate(x,690);c.scale(s,1);c.strokeStyle=col;c.lineCap='butt';c.lineWidth=13;c.beginPath();c.moveTo(-60,60);c.lineTo(-44,-h);c.moveTo(60,60);c.lineTo(44,-h);c.moveTo(-52,-h*.45);c.lineTo(52,-h*.45);c.stroke();c.lineWidth=17;c.beginPath();c.moveTo(-120,-h);c.lineTo(230,-h);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(0,-h-90);c.lineTo(-115,-h);c.moveTo(0,-h-90);c.lineTo(225,-h);c.moveTo(-44,-h*.45);c.lineTo(44,-h);c.moveTo(44,-h*.45);c.lineTo(-44,-h);c.moveTo(0,-h);c.lineTo(0,-h-90);c.stroke();c.restore()};
    grue(170,300,1,'#4f8fa8');grue(1500,330,-1,'#4f8fa8');grue(480,390,1,'#2f6480');grue(1040,420,-1,'#2f6480');
    c.fillStyle='#24506b';c.beginPath();c.moveTo(-200,640);c.lineTo(520,640);c.lineTo(480,760);c.lineTo(-160,760);c.fill();r();for(let x=-170;x<430;x+=58)for(let j=0;j<1+r()*3;j++){c.fillStyle=['#8a4a55','#3f7a94','#a8804a','#46806f'][r()*4|0];c.fillRect(x,612-j*28,55,26)}
    for(let y=640;y<800;y+=12){c.fillStyle='#ffffff18';for(let x=v.x0;x<v.x1;x+=90)c.fillRect(x+r()*60,y,30+r()*40,3)}
    c.strokeStyle='#12364f';c.lineWidth=10;c.beginPath();c.moveTo(805,v.y0-10);c.lineTo(805,40);c.stroke()}};

for(const k of['iles','foret','lune'])delete CARTES[k]; // ces décors remplacent les trois premiers
const vieux=dessineDeco;dessineDeco=function(c,d,t){
  if(!/antenne|clim|parabole|cables|banc|panneau|tiges|neon|palmier|lampadaire|cone|plot|panier|mouette/.test(d.k))return vieux(c,d,t);
  c.save();c.translate(d.x,d.y);const v=Math.sin(t*1.4+d.p);
  if(d.k==='cables'||d.k==='tiges'){const w=d.k==='cables'?95:180;c.strokeStyle=enc;c.lineWidth=4;c.beginPath();if(d.k==='cables'){c.moveTo(-w,2);c.lineTo(0,-150);c.lineTo(w,2);c.moveTo(0,-150);c.lineTo(0,-900)}else for(const x of[-w,w]){c.moveTo(x,2);c.lineTo(x,-900)}c.stroke();if(d.k==='cables')bloc(c,-10,-172,20,26,'#e8a020',4)}
  if(d.k==='antenne'){trait(c,'M0 0V-62M-20-54H20M-15-44H15M-10-34H10',enc,4);c.globalAlpha=.5+v*.5;rond(c,0,-64,4,'#ff3b57')}
  if(d.k==='clim'){bloc(c,-24,-32,48,32,'#a9b0c4',4);rond(c,0,-16,12,'#5a6178',3);c.save();c.translate(0,-16);c.rotate(t*5);trait(c,'M-9 0H9M0-9V9','#dfe4ef',3);c.restore()}
  if(d.k==='parabole'){trait(c,'M0 0V-22',enc,6);c.beginPath();c.ellipse(3,-34,21,15,-.7,0,7);forme(c,'#dfe4ef',4);trait(c,'M3-34L18-50',enc,3);rond(c,18,-50,3.5,'#ff3b57')}
  if(d.k==='banc'){bloc(c,-40,-22,80,8,'#d6503c',4);bloc(c,-40,-44,80,8,'#d6503c',4);trait(c,'M-30 0V-44M30 0V-44',enc,5)}
  if(d.k==='panneau'){trait(c,'M-18 0V-40M18 0V-40',enc,5);bloc(c,-30,-104,60,68,'#1f4fb0',4);trait(c,'M-14-70H10M2-80L14-70L2-60','#fff',5)}
  if(d.k==='neon'){c.restore();return}
  if(d.k==='palmier'){c.save();c.rotate(v*.02);forme2(c,'M-7 2C-4-40-2-80 6-118L16-116C10-80 8-40 9 2Z','#a8683f');for(const a of[-2.9,-2.4,-1.8,-1.2,-.6,-.1,.3]){c.save();c.translate(11,-118);c.rotate(a+v*.03);forme2(c,'M0-4C20-20 48-16 66 6C46 0 22 2 0 5Z','#2f9a5a',{plat:1});c.restore()}rond(c,6,-114,5,'#7a4630',2);rond(c,16,-113,5,'#7a4630',2);c.restore()}
  if(d.k==='lampadaire'){trait(c,'M0 0V-104C0-118 10-120 26-118',enc,8);trait(c,'M0 0V-104C0-118 10-120 26-118','#5a6178',3);bloc(c,20,-124,26,10,'#ffe9a8',3);c.fillStyle='#fff0b030';c.beginPath();c.moveTo(22,-114);c.lineTo(44,-114);c.lineTo(84,0);c.lineTo(-14,0);c.fill()}
  if(d.k==='cone'){forme2(c,'M-5-34H5L13-4H-13Z','#ff7a1f');plat(c,'M-7.5-24H7.5L9.6-15H-9.6Z','#fff');bloc(c,-18,-6,36,7,'#ff7a1f',3)}
  if(d.k==='plot'){bloc(c,-34,-12,68,7,'#ffb52e',3);trait(c,'M-34-9L-42-15M34-9L42-15',enc,5);rond(c,-22,-3,5,'#fff',3);rond(c,22,-3,5,'#fff',3)}
  if(d.k==='panier'){trait(c,'M0 0V-70',enc,8);bloc(c,-34,-122,68,52,'#fff',4);c.strokeStyle='#e0483f';c.lineWidth=4;c.strokeRect(-15,-104,30,24);trait(c,'M-18-76H18','#ff7a1f',5);trait(c,'M-15-74L-8-54L0-74L8-54L15-74M-8-54H8','#cfd3e0',2)}
  if(d.k==='mouette'){c.translate(0,-2+Math.max(0,v)*-2);forme2(c,'M-22-14C-14-26 4-26 10-24C12-34 24-34 25-25L34-23L25-20C22-6-6-2-14-8Z','#f4f6fb');plat(c,'M-22-14C-12-20 0-18 4-12C-4-8-14-10-22-14Z','#9aa3b8');plat(c,'M25-25L35-22.6L25-20.4Z','#ffb52e');rond(c,19,-27,1.6,enc);trait(c,'M-2-6V2M6-7V2','#ff9a2e',2.4)}
  c.restore()};
const vt=construitTerrain;construitTerrain=function(id){const M=CARTES[id];if(!M.solide)return vt(id);const S=2,tc=document.createElement('canvas');tc.width=W*S;tc.height=H*S;const c=tc.getContext('2d');c.scale(S,S);c.lineCap='butt';M.solide(c,graine(id.length*31+7));c.setTransform(S,0,0,S,0,0);
  const mc=document.createElement('canvas');mc.width=W;mc.height=H;const q=mc.getContext('2d',{willReadFrequently:true});q.drawImage(tc,0,0,W,H);const d=q.getImageData(0,0,W,H).data,m=new Uint8Array(W*H);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>120?1:0;
  const deco=[];for(const[k,x,haut]of M.deco){let y=haut?0:390;while(y<H-1&&!(m[y*W+x]&&!m[(y-1)*W+x]))y++;if(y<MER-10)deco.push({k,x,y,s:1,p:x%6})}return{tc,c,m,deco,id}};
const vf=dessineFond;dessineFond=function(c,id,v){const M=CARTES[id];if(!M.fond)return vf(c,id,v);c.lineCap='butt';M.fond(c,v,graine(77));c.lineCap='round';c.textBaseline='alphabetic'};
}
