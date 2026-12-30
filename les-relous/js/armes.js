// Armes street : dessins et réglages. Leur comportement est dans jeu.js (lance, avance, impact, objets).
Object.assign(ARMES,{
  vinyle:{nom:'Vinyle tranchant',txt:'File droit et ricoche cinq fois',R:34,deg:100},
  boombox:{nom:'Ghetto-blaster',txt:'Quatre coups de basse qui repoussent tout le monde',R:170,deg:34},
  peinture:{nom:'Bombe de peinture',txt:'Repeint le décor et aveugle au tour suivant',R:92,deg:60},
  basket:{nom:'Basket puante',txt:'Laisse un nuage toxique pendant quatre tours',R:95,deg:40},
  dentier:{nom:'Dentier en or',txt:'Court vers le plus proche et le mord',R:50,deg:115},
  punchline:{nom:'Punchline',txt:'Une réplique qui envoie très loin',R:72,deg:65},
  coupole:{nom:'Coupole',txt:'Tu te lances en toupie et tu fauches les autres',R:40,deg:105},
  pigeons:{nom:'Pigeons du quartier',txt:'Jette du pain, ils bombardent la zone',R:44,deg:50},
  lowrider:{nom:'Lowrider',txt:'La voiture fonce en sautillant et explose',R:125,deg:150}
});
LISTE.splice(0,LISTE.length,'roquette','grenade','vinyle','boombox','peinture','basket','dentier','punchline','coupole','pigeons','lowrider','bulle','ruche','pasteque','foreuse','glu','canard');
// quantités de départ, -1 = à l'infini
const ARSENAUX={
  street:{nom:'Street',q:{roquette:-1,grenade:-1,vinyle:3,boombox:2,peinture:2,basket:2,dentier:2,punchline:3,coupole:2,pigeons:1,lowrider:1,bulle:2}},
  tout:{nom:'Toutes les armes',q:{roquette:-1,grenade:-1,vinyle:2,boombox:2,peinture:2,basket:2,dentier:2,punchline:2,coupole:2,pigeons:1,lowrider:1,bulle:2,ruche:2,pasteque:2,foreuse:2,glu:2,canard:1}},
  infini:{nom:'Tout à l\'infini',q:Object.fromEntries(LISTE.map(a=>[a,-1]))}
};
const REPLIQUES=['T\'ES RELOU','WESH','CHEH','EN PLS','DU BALAI','TROP LENT','AU LIT'];
const PEINTURES=['#ff2f8f','#38e0c8','#ffd21f','#8a4bff','#7bea3a','#ff7a1f'];
{const vieille=dessineArme;
dessineArme=function(c,k,t=0,o={}){
  if(k==='vinyle'){rond(c,0,0,15,'#1d1826',2.6);c.strokeStyle='#4c4460';c.lineWidth=1.2;for(const r of[12,9.6,7.6]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.fillStyle='#ffffff30';for(const a of[.5,3.64]){c.beginPath();c.moveTo(0,0);c.arc(0,0,14,a,a+.5);c.fill()}rond(c,0,0,5.4,'#ff2f8f',1.4);plat(c,'M-3-1.5H3V.2H-3Z','#fff');rond(c,0,0,1.2,NOIR);return}
  if(k==='boombox'){const b=o.bat||0;trait(c,'M-10-9V-15H10V-9',NOIR,5);trait(c,'M-10-9V-15H10V-9','#c9cfde',2);c.beginPath();c.roundRect(-17,-10,34,21,3);forme(c,'#d6263c',2.6);c.beginPath();c.roundRect(-5,-8,10,7,1);forme(c,'#8ff0ff',1.4);plat(c,'M-3-2H-1V-5H-3ZM0-2H2V-6.5H0Z','#1d5a7a');for(const x of[-10,10]){rond(c,x,2,6.4+b*1.6,'#2b2733',1.8);rond(c,x,2,3.4+b,'#8d93a8');rond(c,x,2,1.4,NOIR)}clous(c,[[-3,4],[0,4],[3,4]],'#ffd21f');return}
  if(k==='peinture'){c.beginPath();c.roundRect(-7,-7,14,22,2.5);forme(c,o.col||'#38e0c8',2.6);plat(c,'M-6 0L6-4V4L-6 8Z','#fff');trait(c,'M-3 3L0 0L3 3','#ff2f8f',1.8);c.beginPath();c.roundRect(-5,-12,10,5,2);forme(c,'#c9cfde',2);c.beginPath();c.roundRect(-2.6,-16,5.2,4,1);forme(c,'#ff2f8f',1.8);plat(c,'M-5-5H-3V13H-5Z','#ffffff66');for(const[x,y,q]of[[7,-17,1.6],[11,-19,2],[11,-14,1.4],[15,-17,1.6]])rond(c,x,y,q,o.col||'#38e0c8');return}
  if(k==='basket'){forme2(c,'M-14-8L-4-9L1-3L10 1C16 3 17 6 16 9H-15Z','#f4f6fb',{plat:1});plat(c,'M-13-1L-4-2L2 5H-14Z','#d6263c');forme2(c,'M-16 8H17V13H-16Z','#38e0c8',{plat:1,lw:2.2});trait(c,'M-1-3L-5 0M3 0L-1 3',NOIR,1.7);trait(c,'M-13-7V7',NOIR,1.6);const v=Math.sin(t*5)*1.5;for(const x of[-9,-2,5])trait(c,`M${x} -11C${x-3+v} -14 ${x+3+v} -15 ${x+v} -19`,'#8fd13f',2.2);return}
  if(k==='dentier'){const m=o.ouvre==null?.35:o.ouvre;for(const s of[-1,1]){c.save();c.rotate(s*m*.5);c.scale(1,s);forme2(c,'M-13 1C-14 8-8 13 0 13C9 13 15 8 14 1Z','#e0548a',{plat:1});forme2(c,'M-12 0H14V5C10 8-8 8-12 5Z','#ffd21f',{plat:1,lw:2.2});trait(c,'M-7 1V6M-2 1V7M3 1V7M8 1V6',NOIR,1.5);plat(c,'M-10 1.4H-8V4H-10ZM0 1.4H2V4H0Z','#fff');c.restore()}plat(c,'M5 1L7 4L5 7L3 4Z','#8ff0ff');return}
  if(k==='punchline'){if(o.mot){c.font='22px Titre,sans-serif';const w=c.measureText(o.mot).width/2+13;c.beginPath();c.roundRect(-w,-20,w*2,36,12);forme(c,'#fff',4);c.beginPath();c.moveTo(-w*.5,15);c.lineTo(-w*.5-6,29);c.lineTo(-w*.5+16,15);forme(c,'#fff',4);plat(c,`M${-w*.5-3} 9H${-w*.5+18}V15H${-w*.5-3}Z`,'#fff');c.fillStyle='#d6263c';c.textAlign='center';c.textBaseline='middle';c.fillText(o.mot,0,-1);c.textBaseline='alphabetic';return}
    c.beginPath();c.roundRect(-16,-13,32,21,7);forme(c,'#fff',2.6);forme2(c,'M-8 7L-11 16L1 8Z','#fff',{plat:1});plat(c,'M-8 5H1V8.4H-8Z','#fff');c.save();c.rotate(-.06);trait(c,'M-9-7L-8-1M-2-7L-1-1M5-7L5-1','#d6263c',3.4);for(const x of[-7.5,-.6,5.2])rond(c,x,3.6,1.8,'#d6263c');c.restore();return}
  if(k==='coupole'){c.save();c.rotate(.15);trait(c,'M-15 12C-6 16 8 16 15 11','#38e0c8',2.4);trait(c,'M-12 15.5C-4 18 5 18 11 15.4','#ff2f8f',2);trait(c,'M-1 2L-11-9M1 2L12-8',NOIR,7);trait(c,'M-1 2L-11-9M1 2L12-8','#2f86c9',3.6);trait(c,'M-13-9L-8-13M10-12L15-8',NOIR,6);trait(c,'M-13-9L-8-13M10-12L15-8','#fff',2.8);trait(c,'M-9 11L-5 3M9 11L5 3',NOIR,6);trait(c,'M-9 11L-5 3M9 11L5 3','#ffb52e',3);rond(c,0,9,5.4,'#e8601c',2.4);c.restore();return}
  if(k==='pain'){forme2(c,'M-14 5C-17-1-9-9-1-9C8-9 16-4 14 2C13 8-10 10-14 5Z','#e0a04a',{plat:1});trait(c,'M-7-5L-4 1M0-7L3-1M7-6L9 0','#fff0c8',2.4);return}
  if(k==='pigeons'){const v=o.aile==null?-.5:o.aile;forme2(c,'M-17-1L-9-5L4-6C6-13 16-13 16-6L20-4L16-2C15 6 4 9-6 6Z','#8b95ad',{plat:1});plat(c,'M5-6C7-1 12-1 15-3C14 3 8 5 4 3Z','#4fb58f');plat(c,'M16-6L21-4L16-2Z','#ffb52e');rond(c,12,-7,1.8,'#ff7a1f',1);c.save();c.translate(-1,-3);c.rotate(v);forme2(c,'M5 0L-13-4C-11-13-2-14 6-4Z','#c3cbdd',{plat:1,lw:2.2});trait(c,'M-9-5L1-3','#5a6178',2.2);c.restore();return}
  if(k==='crotte'){forme2(c,'M0-9C2-3 7 0 6 5C5 10-5 10-6 5C-7 0-2-3 0-9Z','#fff',{plat:1,lw:2});rond(c,1,4,2,'#9aa3b8');return}
  if(k==='lowrider'){const r=o.roue||0;c.save();c.translate(0,2);forme2(c,'M-17 3L-17-3L-9-4L-5-11H4L9-4L17-2V4Z','#8a2fd6',{plat:1,lw:2.4});plat(c,'M-7-4L-4-9H-1V-4ZM1-4V-9H3.4L7-4Z','#8ff0ff');plat(c,'M-15-1L-6-2L-10 2ZM-4-2H5L0 2ZM7-2L15 0L10 2Z','#ffd21f');for(const x of[-10,10]){rond(c,x,5,4.6,NOIR);c.save();c.translate(x,5);c.rotate(r);trait(c,'M-2.6 0H2.6M0-2.6V2.6','#ffd21f',1.6);c.restore()}rond(c,16,0,1.4,'#fff6b0');c.restore();return}
  vieille(c,k,t)}}
