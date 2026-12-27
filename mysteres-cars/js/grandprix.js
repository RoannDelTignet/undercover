// Grand Prix : les sept circuits à la suite, des points à chaque arrivée, un classement final
import {TRACKS} from './circuit.js';import {AMB} from './ambiances.js';import {PILOTES} from './pilotes.js';
export const ORDRE=Object.keys(TRACKS),POINTS=[10,8,6,4,3,2,1];
/** g.res : une ligne par course terminée, { rang:[pilotes dans l'ordre d'arrivée], temps } */
export const nouveau=(pilote,level,laps)=>({pilote,level,laps,amb:ORDRE.map(k=>Math.floor(Math.random()*AMB[k].length)),res:[],fini:false});
export const valide=g=>!!g&&!!PILOTES[g.pilote]&&Array.isArray(g.res)&&g.res.length<=ORDRE.length&&g.amb?.length===ORDRE.length&&g.res.every(r=>r.rang?.length===7&&r.rang.every(k=>PILOTES[k]));
export function noter(g,rang,temps){g.res.push({rang,temps});g.fini=g.res.length>=ORDRE.length}
/** classement général : points, puis nombre de victoires, puis dernière arrivée */
export function classement(g,n=g.res.length){const L=Object.keys(PILOTES).map(k=>{const p=g.res.slice(0,n).map(r=>r.rang.indexOf(k));return{k,pts:p.reduce((s,i)=>s+POINTS[i],0),vic:p.filter(i=>!i).length,der:p.at(-1)??0,plus:p.length?POINTS[p.at(-1)]:0}});return L.sort((a,b)=>b.pts-a.pts||b.vic-a.vic||a.der-b.der)}
export const rangDe=(g,k=g.pilote)=>1+classement(g).findIndex(x=>x.k===k);
export const ord=n=>n+(n>1?'e':'re'),pts=n=>n+(n>1?' points':' point');
