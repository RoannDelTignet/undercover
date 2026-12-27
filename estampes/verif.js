// Travail en arrière-plan : corrige quelques cases pour que chaque grille se résolve sans deviner.
// n × m : cases par grille ; w : largeur totale en cases ; tot : nombre de grilles.
self.onmessage=e=>{const{g,n,m,I,w,tot}=e.data,cols=w/n,N=n*m,P=[];let fl=0,ko=0,dur=[];const ess=N>900?5:14,T0=Date.now();for(let q=0;q<tot;q++){const ox=q%cols*n,oy=(q/cols|0)*m,p=[];for(let y=0;y<m;y++)for(let x=0;x<n;x++)p.push(g[(oy+y)*w+ox+x]);let r=solveGrid(p,n,m,I),k=0;self.postMessage({q,tot});
 while(r.left.length&&k++<260){
  // blocage, ou trop long : on uniformise d'un coup les cases restantes
  if(k>45&&k%6==0||Date.now()-T0>25000){const c={};r.left.forEach(i=>c[p[i]]=(c[p[i]]||0)+1);const K=Object.keys(c).sort((a,b)=>c[b]-c[a]),v=+K[k%12>5&&K.length>1?1:0];r.left.forEach(i=>{if(p[i]!=v){p[i]=v;fl++}});r=solveGrid(p,n,m,I);continue}
  let b=null;const L=r.left,st=Math.max(1,L.length/ess);for(let a=0;a<L.length;a+=st){const i=L[Math.floor(a)];for(const v of new Set([i%n?p[i-1]:0,i%n<n-1?p[i+1]:0,i>=n?p[i-n]:0,i<N-n?p[i+n]:0]))if(v!==p[i]){const o=p[i];p[i]=v;const s=solveGrid(p,n,m,I).left.length;p[i]=o;if(!b||s<b[0])b=[s,i,v]}}
  if(!b||b[0]>=L.length&&k%3==0){const i=L[k*7%L.length];p[i]=p[i%n?i-1:i+1]}else p[b[1]]=b[2];fl++;r=solveGrid(p,n,m,I)}
 if(r.left.length)ko++;dur.push(r.pass);P.push(p.join(''))}self.postMessage({fin:1,P,fl,ko,dur})}
