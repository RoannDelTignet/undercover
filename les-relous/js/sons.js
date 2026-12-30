// Bruitages et musique, fabriqués par le code.
const Sons={ctx:null,on:true,mus:true,
  init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
    try{const A=this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.fx=A.createGain();this.fx.gain.value=.5;this.mu=A.createGain();this.mu.gain.value=.16;const k=A.createDynamicsCompressor();this.fx.connect(k);this.mu.connect(k);k.connect(A.destination);
      const b=this.br=A.createBuffer(1,A.sampleRate,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.prochain=A.currentTime+.1;this.pas=0;setInterval(()=>this.musique(),90)}catch{this.ctx=null}},
  ton(f0,f1,d,v=.3,type='sine',q=0,dest){const A=this.ctx;if(!A||(!dest&&!this.on))return;const t=dest?q:A.currentTime+q,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(dest||this.fx);o.start(t);o.stop(t+d+.02)},
  bruit(f0,f1,d,v=.4,dest,q){const A=this.ctx;if(!A||(!dest&&!this.on))return;const t=q||A.currentTime,s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain();s.buffer=this.br;s.loop=true;l.type=dest?'highpass':'lowpass';l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l).connect(g).connect(dest||this.fx);s.start(t);s.stop(t+d)},
  tir(){this.bruit(2500,300,.25,.35);this.ton(320,90,.18,.3,'square')},
  boum(R=80){const k=clamp(R/80,.4,1.7);this.bruit(1800,60,.55*k,.9*Math.min(1,k));this.ton(130,28,.5*k,.8)},
  saut(){this.ton(260,620,.16,.22,'triangle')},rebond(){this.ton(210,130,.08,.25,'triangle')},
  plouf(){this.bruit(900,200,.4,.45);this.ton(420,120,.2,.2)},aie(){this.ton(720,330,.16,.2,'square');this.ton(560,250,.14,.14,'square',.1)},
  bzz(){this.ton(210,250,.09,.1,'sawtooth')},pouf(){this.ton(300,900,.28,.25);this.ton(900,1500,.15,.14,'sine',.14)},
  coin(){this.ton(190,150,.12,.4,'sawtooth');this.ton(240,170,.2,.4,'sawtooth',.13)},prix(){[523,659,784,1046].forEach((f,i)=>this.ton(f,f,.16,.22,'triangle',i*.07))},
  scratch(){this.ton(300,1400,.07,.16,'sawtooth');this.ton(1400,260,.11,.16,'sawtooth',.07);this.ton(300,1100,.06,.14,'sawtooth',.18)},
  basse(){this.ton(120,36,.42,.95);this.ton(240,60,.2,.3,'triangle');this.bruit(5000,2000,.05,.2)},
  clac(){this.ton(1500,700,.035,.16,'square');this.ton(1100,500,.03,.12,'square',.05)},
  klaxon(){[330,392,494,392,330].forEach((f,i)=>{this.ton(f,f,.13,.14,'sawtooth',i*.13);this.ton(f*1.25,f*1.25,.13,.1,'sawtooth',i*.13)})},
  roucoule(){for(const q of[0,.35,.7])this.ton(420,300,.26,.2,'triangle',q)},
  clic(){this.ton(520,700,.06,.14,'triangle')},tic(){this.ton(900,900,.05,.16,'square')},perdu(){this.ton(500,110,.7,.25,'triangle')},
  gagne(){[523,523,523,659,784,659,784,1046].forEach((f,i)=>this.ton(f,f,.24,.25,'triangle',[0,.13,.26,.4,.55,.75,.87,1][i]))},
  musique(){const A=this.ctx;if(!A||!this.mus||document.hidden){if(A)this.prochain=Math.max(this.prochain,A.currentTime+.05);return}
    if(this.prochain<A.currentTime)this.prochain=A.currentTime+.05;
    const n=m=>440*2**((m-69)/12),D=.145,acc=[[48,64,67,72],[45,60,64,69],[41,60,65,69],[43,62,65,71]],mel=[76,0,79,76,0,74,72,0,76,0,79,81,0,79,0,0, 72,0,76,72,0,71,69,0,72,0,76,79,0,76,0,0, 77,0,81,77,0,76,74,0,72,0,74,76,0,77,0,0, 74,0,79,77,0,76,74,0,71,0,74,79,0,83,0,0];
    while(this.prochain<A.currentTime+.3){const p=this.pas%128,q=p%64,t=this.prochain+(p%2?.022:0),a=acc[q>>4],s=q%16;
      if(s%8===0||s===6)this.ton(n(a[0]),n(a[0]),.24,.75,'triangle',t,this.mu);if(s%4===2)for(const k of[1,2,3])this.ton(n(a[k]),n(a[k]),.1,.16,'triangle',t,this.mu);
      const m=mel[q];if(m&&(p<64||s%3)){const f=n(m+(p<64?0:s>8?12:0));this.ton(f,f,.26,.36,'sine',t,this.mu);this.ton(f*4,f*4,.05,.1,'sine',t,this.mu)}
      if(s%2===0)this.bruit(7000,8000,.03,s%4?.16:.08,this.mu,t);this.prochain+=D;this.pas++}}
};
