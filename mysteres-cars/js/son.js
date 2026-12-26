// Sons fabriqués à la volée : moteur, pneus, vent, déclics du garage
let C,M,eng,on=true;
// iPhone et iPad : la musique s'entend même quand le bouton silencieux est mis
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
export const setSound=v=>{on=v;if(M)M.gain.value=v?.55:0};
export function wake(){if(C){if(C.state!=='running')C.resume()?.catch?.(()=>{});return}const A=self.AudioContext||self.webkitAudioContext;if(!A)return;try{C=new A();M=C.createGain();M.gain.value=on?.55:0;M.connect(C.destination)}catch(e){C=null}}
let nb;const noise=()=>{if(!nb){nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=C.createBufferSource();s.buffer=nb;s.loop=true;return s};
export function clank(k=1){if(!C)return;const t=C.currentTime;for(const[f,d,g]of[[190*k,.09,.5],[740*k,.16,.16],[1730*k,.22,.09]]){const o=C.createOscillator(),a=C.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.8,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(M);o.start(t);o.stop(t+d)}const n=noise(),f=C.createBiquadFilter(),a=C.createGain();f.type='bandpass';f.frequency.value=2600;a.gain.setValueAtTime(.25,t);a.gain.exponentialRampToValueAtTime(.001,t+.07);n.connect(f).connect(a).connect(M);n.start(t);n.stop(t+.08)}
// changement de carrosserie : harpe qui monte, clochettes et poussière d'étoiles
let fk=0;export function fee(){if(!C)return;const t0=C.currentTime+.01,k=[0,3,5,-2][fk++%4],o=C.createGain(),d=C.createDelay(1),r=C.createGain(),h=C.createBiquadFilter();o.gain.value=.95;d.delayTime.value=.17;r.gain.value=.38;h.type='highpass';h.frequency.value=500;o.connect(M);o.connect(h).connect(d).connect(r).connect(M);r.connect(d);
  const note=(t,m,g,l,bell)=>{const f=440*2**((m+k-69)/12);for(const[x,v,q]of bell?[[1,1,1],[2.76,.32,.45],[5.4,.14,.22]]:[[1,1,1],[2,.42,.6],[3,.14,.35]]){if(f*x>15000)continue;const s=C.createOscillator(),a=C.createGain();s.type='sine';s.frequency.value=f*x;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g*v,t+.004);a.gain.exponentialRampToValueAtTime(.0004,t+l*q);s.connect(a).connect(o);s.start(t);s.stop(t+l*q+.02)}};
  [60,64,67,69,72,76,79,81,84,88,91].forEach((m,i)=>note(t0+i*.042-i*i*.0008,m,.17+.008*i,.75));
  for(const[m,x]of[[84,0],[88,.012],[91,.024],[96,.04]])note(t0+.46+x,m,.15,1.5,1);
  for(let i=0;i<12;i++)note(t0+.52+i*.062+Math.random()*.03,[96,100,103,105,108][Math.floor(Math.random()*5)],.05*(1-i/15),.5,1);
  const n=noise(),f=C.createBiquadFilter(),a=C.createGain();f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(3000,t0);f.frequency.exponentialRampToValueAtTime(11000,t0+.6);a.gain.setValueAtTime(0,t0);a.gain.linearRampToValueAtTime(.05,t0+.42);a.gain.exponentialRampToValueAtTime(.0004,t0+1.1);n.connect(f).connect(a).connect(o);n.start(t0);n.stop(t0+1.15);setTimeout(()=>{try{o.disconnect();r.disconnect()}catch(e){}},4500)}
export function spray(){if(!C)return;const t=C.currentTime,n=noise(),f=C.createBiquadFilter(),a=C.createGain();f.type='highpass';f.frequency.value=3500;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.12,t+.04);a.gain.exponentialRampToValueAtTime(.001,t+.32);n.connect(f).connect(a).connect(M);n.start(t);n.stop(t+.34)}
export function thunder(){if(!C)return;const t=C.currentTime,n=noise(),f=C.createBiquadFilter(),a=C.createGain();f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(70,t+2.6);a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(.8,t+.06);a.gain.setTargetAtTime(.35,t+.15,.2);a.gain.setTargetAtTime(.55,t+.6,.12);a.gain.setTargetAtTime(.0001,t+1,.6);n.connect(f).connect(a).connect(M);n.start(t);n.stop(t+4)}
let pl=null;export function rain(k){if(!C)return;if(!pl){if(k<=0)return;const n=noise(),f=C.createBiquadFilter(),a=C.createGain();f.type='highpass';f.frequency.value=1400;a.gain.value=0;n.connect(f).connect(a).connect(M);n.start();pl={n,a}}pl.a.gain.setTargetAtTime(k*.055,C.currentTime,.2)}
export function rainStop(){if(pl){pl.n.stop();pl.a.disconnect();pl=null}}
export function beep(f=520,d=.18){if(!C)return;const t=C.currentTime,o=C.createOscillator(),a=C.createGain();o.type='square';o.frequency.value=f;a.gain.setValueAtTime(.16,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(M);o.start(t);o.stop(t+d)}
export function engineStart(kind){engineStop();if(!C)return;const g=C.createGain(),f=C.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=900;f.connect(g).connect(M);const el=kind==='moteur1',v8=kind==='moteur3',L=(el?[['sine',4,.4],['triangle',8.02,.16],['sine',13,.07]]:v8?[['sawtooth',.5,.34],['sawtooth',1,.26],['square',.25,.2]]:[['sawtooth',1,.32],['sawtooth',1.5,.16],['square',.5,.18]]).map(([t,m,v])=>{const o=C.createOscillator(),a=C.createGain();o.type=t;a.gain.value=v;o.connect(a).connect(f);o.start();return{o,m}});
  const mk=(type,fr,q)=>{const n=noise(),b=C.createBiquadFilter(),a=C.createGain();b.type=type;b.frequency.value=fr;b.Q.value=q;a.gain.value=0;n.connect(b).connect(a).connect(M);n.start();return{n,a,b}};eng={g,f,L,el,v8,sk:mk('bandpass',1150,3),wi:mk('lowpass',500,.5)}}
export function engine(v,load,slip,off){if(!eng||!C)return;const t=C.currentTime,gears=[0,11,20,30,41,53,90];let i=1;while(i<5&&v>gears[i])i++;const r=eng.el?v/60:.28+.72*Math.min(1,(v-gears[i-1]*.72)/(gears[i]-gears[i-1]*.72)),b=eng.el?40+r*170:(eng.v8?52:70)+r*(eng.v8?105:150);for(const{o,m}of eng.L)o.frequency.setTargetAtTime(b*m,t,.05);eng.f.frequency.setTargetAtTime(400+r*1500+load*900,t,.06);eng.g.gain.setTargetAtTime(.1+.1*load,t,.08);eng.sk.a.gain.setTargetAtTime(slip*.22,t,.06);eng.wi.a.gain.setTargetAtTime(Math.min(.22,v*v/16000)+(off?.16:0),t,.1)}
export function engineStop(){if(!eng)return;const e=eng;eng=null;try{e.g.gain.setTargetAtTime(0,C.currentTime,.05);setTimeout(()=>{e.L.forEach(x=>x.o.stop());e.sk.n.stop();e.wi.n.stop();e.g.disconnect()},300)}catch(x){}}

// Musique : une boucle décodée une fois. Le garage l'entend en sourdine, la course en entier ; le départ lance le refrain.
let mus=null,mb=null,mode='garage',ms=true,ducked=false,fetching=null;
export const setMusic=v=>{ms=v;level();if(v)play()};
export const musicMode=(m,cue)=>{mode=m;ducked=false;if(cue&&mus)start(cue);level()};
export const musicDuck=v=>{ducked=v;level()};
const level=()=>{if(!mus)return;const t=C.currentTime;mus.g.gain.setTargetAtTime(ms?(ducked?.1:mode==='course'?.34:mode==='depart'?.2:.26):0,t,.15);mus.f.frequency.setTargetAtTime(ducked?500:mode==='course'?18000:mode==='depart'?700:5200,t,mode==='course'?.03:.25)};
function start(at){const t=C.currentTime;if(mus?.s){const o=mus.s,k=mus.k;k.gain.setTargetAtTime(0,t,.02);o.stop(t+.15)}
  if(!mus){const g=C.createGain(),f=C.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=5200;f.connect(g).connect(C.destination);mus={g,f}}
  const s=C.createBufferSource(),k=C.createGain();s.buffer=mb.b;s.loop=true;s.loopStart=.25;s.loopEnd=.25+mb.loop;s.connect(k).connect(mus.f);s.start(t,.5+at);mus.s=s;mus.k=k}
let voulu='kpop',charge=null;
// un seul morceau décodé à la fois, pour ménager la mémoire du téléphone
export function play(cue){if(!C||!ms||charge===voulu||fetching===voulu)return;const k=voulu;fetching=k;fetch(`data/musique-${k}.json`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(d=>{if(k!==voulu)return;const q=atob(d.b64),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return new Promise((ok,no)=>C.decodeAudioData(u.buffer,ok,no)).then(b=>{if(k!==voulu)return;mb={b,loop:d.loop,chorus:d.chorus};charge=k;start(cue||mode==='course'?d.chorus:0);level()})}).catch(e=>console.warn('musique',e)).finally(()=>{if(fetching===k)fetching=null})}
export const choisir=(k,cue)=>{voulu=k;if(cue&&charge===k&&mus){start(mb.chorus);level()}else play(cue)};
export const chorus=()=>musicMode('course',mb?.chorus);
export const musicState=()=>({ctx:C?.state,ready:!!mb,dur:mb?.b.duration,gain:mus?.g.gain.value,mode,ms,voulu,charge});
for(const e of['touchend','click','keydown'])document.addEventListener(e,()=>{wake();play()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(C)document.hidden?C.suspend():C.resume()});
