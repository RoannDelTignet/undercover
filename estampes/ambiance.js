// Charte graphique : quatre ambiances. Chaque couleur a un rôle, repris partout dans l'application.
const AMBIANCES={
 rivage:{nom:'Rivage calme',fond:'#e9f1f2',carte:'#fafdfd',encre:'#24414b',doux:'#506a73',acc:'#3b7280',suracc:'#ffffff',voile:'#cadfe2',alerte:'#a8493f',case:'#fcfefe',trait:'#c8d9dc',trait5:'#729099',croix:'#93adb4',decor:'#e0b48f'},
 lavande:{nom:'Brume de lavande',fond:'#f1edf6',carte:'#fdfbff',encre:'#3a3350',doux:'#665f7d',acc:'#75639f',suracc:'#ffffff',voile:'#ddd4ea',alerte:'#a8475f',case:'#fffdff',trait:'#d8d0e4',trait5:'#8d82a6',croix:'#a99fbf',decor:'#c99bb5'},
 the:{nom:'Jardin de thé',fond:'#eef1e8',carte:'#fbfcf7',encre:'#2f3d34',doux:'#5b6b5f',acc:'#547459',suracc:'#ffffff',voile:'#d3dfcf',alerte:'#a14b3c',case:'#fdfefa',trait:'#cfd8c8',trait5:'#7c907f',croix:'#9dae9d',decor:'#d3a184'},
 nuit:{nom:'Nuit douce',fond:'#262c3f',carte:'#333b52',encre:'#efe9de',doux:'#bcbfcd',acc:'#d9b896',suracc:'#2a2636',voile:'#465069',alerte:'#f0a59a',case:'#f3efe6',trait:'#d5cfc3',trait5:'#7d7a86',croix:'#a8a196',decor:'#d9b896',sombre:1}};
const range=(k,v)=>{try{if(v===undefined)return localStorage.getItem('estampes-'+k);localStorage.setItem('estampes-'+k,v)}catch{return null}};
let COUL=AMBIANCES.rivage;const surAmbiance=[];
function ambiance(k){COUL=AMBIANCES[k]||AMBIANCES.rivage;ambiance.choix=AMBIANCES[k]?k:'rivage';const r=document.documentElement;for(const c in COUL)if(c!='nom'&&c!='sombre')r.style.setProperty('--'+c,COUL[c]);r.style.colorScheme=COUL.sombre?'dark':'light';surAmbiance.forEach(f=>f())}
ambiance(range('ambiance'));
