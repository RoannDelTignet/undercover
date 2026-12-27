// Traitements d'image, tous faits sur l'appareil. W×H = cadre de travail.
const W=600,H=800;
const flou=(s,w,h,r)=>{const t=new Float32Array(w*h),o=new Float32Array(w*h);for(let y=0;y<h;y++){let a=0,n=0;for(let x=-r;x<w;x++){if(x+r<w){a+=s[y*w+x+r];n++}if(x-r-1>=0){a-=s[y*w+x-r-1];n--}if(x>=0)t[y*w+x]=a/n}}
 for(let x=0;x<w;x++){let a=0,n=0;for(let y=-r;y<h;y++){if(y+r<h){a+=t[(y+r)*w+x];n++}if(y-r-1>=0){a-=t[(y-r-1)*w+x];n--}if(y>=0)o[y*w+x]=a/n}}return o};
const flou3=(s,w,h,r)=>flou(flou(flou(s,w,h,r),w,h,r),w,h,r);
const lum=(d,i)=>(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;
// contour du détourage affiné sur les bords de la photo (filtre guidé)
function affine(m,d,w,h,r=10,e=4e-4){const n=w*h,I=new Float32Array(n),Ip=new Float32Array(n),II=new Float32Array(n);for(let i=0;i<n;i++){I[i]=lum(d,i*4);Ip[i]=I[i]*m[i];II[i]=I[i]*I[i]}
 const mI=flou(I,w,h,r),mp=flou(m,w,h,r),mIp=flou(Ip,w,h,r),mII=flou(II,w,h,r),a=new Float32Array(n),b=new Float32Array(n);for(let i=0;i<n;i++){a[i]=(mIp[i]-mI[i]*mp[i])/(mII[i]-mI[i]*mI[i]+e);b[i]=mp[i]-a[i]*mI[i]}
 const A=flou(a,w,h,r),B=flou(b,w,h,r),o=new Float32Array(n);for(let i=0;i<n;i++){let v=A[i]*I[i]+B[i];v=Math.max(0,Math.min(1,(v-.3)/.4));o[i]=v*v*(3-2*v)}return o}
const elargit=(b,w,h,r)=>{const f=flou(b,w,h,r),k=.5/(2*r+1)**2,o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=f[i]>k?1:0;return o};
// Réunit les deux modèles. « brut » sait qui est la personne, « fin » suit bien le contour mais garde parfois un meuble collé.
function fusion(brut,fin,d,w,h){const n=w*h,r=Math.max(4,Math.round(w/96)),o=new Float32Array(n),b=new Float32Array(n);
 for(let i=0;i<n;i++)b[i]=brut[i]>.35?1:0;const large=elargit(b,w,h,r),f=new Float32Array(n);
 for(let i=0;i<n;i++)f[i]=fin[i]>.5&&!large[i]?1:0;const fg=flou(f,w,h,2);for(let i=0;i<n;i++)f[i]=fg[i]>.6?1:0;const fuite=flou(elargit(f,w,h,r*2),w,h,3);
 for(let i=0;i<n;i++)b[i]=brut[i]<.75?1:0;const bord=elargit(b,w,h,r),dou=flou(large,w,h,2),sec=affine(brut,d,w,h,6,1e-4),lis=flou(brut,w,h,2);
 for(let i=0;i<n;i++){const s=Math.max(0,Math.min(1,(lis[i]-.35)/.3)),q=Math.max(0,Math.min(1,(fin[i]-.08)/.84));o[i]=!bord[i]?1:(q*dou[i])*(1-fuite[i])+Math.min(1,.5*s+.5*sec[i])*fuite[i]}
 return morceau(o,w,h)}
// ne garde que les grands morceaux et bouche les petits trous
function morceau(o,w,h){const n=w*h,v=new Int32Array(n).fill(-1),T=[],P=new Int32Array(n);for(let s=0;s<n;s++){if(v[s]>=0)continue;const k=T.length,p=o[s]>.3;let a=0,b=0;P[b++]=s;v[s]=k;while(a<b){const i=P[a++],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&v[j]<0&&o[j]>.3===p){v[j]=k;P[b++]=j}}T.push([p,b])}
 const M=Math.max(0,...T.filter(t=>t[0]).map(t=>t[1]));for(let i=0;i<n;i++){const[p,c]=T[v[i]];if(p&&c<M*.03)o[i]=0;if(!p&&c<n*.0006)o[i]=1}return o}
// remplace la couleur du fond qui bave sur les bords par celle de la personne juste à côté
function decolore(c,m){const w=c.width,h=c.height,n=w*h,x=c.getContext('2d'),D=x.getImageData(0,0,w,h),d=D.data,p=new Float32Array(n);for(let i=0;i<n;i++)p[i]=m[i]>.97?1:0;const N=flou(flou(p,w,h,4),w,h,3);for(let k=0;k<3;k++){const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=d[i*4+k]*p[i];const A=flou(flou(a,w,h,4),w,h,3);for(let i=0;i<n;i++)if(m[i]>.02&&m[i]<.97&&N[i]>.01){const t=1-m[i]*.6;d[i*4+k]=d[i*4+k]*(1-t)+A[i]/N[i]*t}}x.putImageData(D,0,0)}
// réglages : lumiere, contraste, ombres, chaleur, couleurs, chacun de -100 à 100
function regler(d,R){const f=2**(R.lumiere/70),c=1+R.contraste/110,s=1+R.couleurs/100,o=R.ombres/100,t=R.chaleur/100*.14;
 for(let i=0;i<d.length;i+=4){let v=[d[i]/255*(1+t),d[i+1]/255,d[i+2]/255*(1-t)].map(x=>{x*=f;x=x>1?1:x;x+=o*x*(1-x)**2*1.9;return(x-.5)*c+.5});const l=v[0]*.299+v[1]*.587+v[2]*.114;for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,(l+(v[k]-l)*s)*255))}}
// réglage automatique : regarde seulement la personne détourée
function auto(d,m){const h=new Uint32Array(256);let n=0,sa=0,r=0,b=0;for(let i=0;i<m.length;i++)if(m[i]>.6){h[Math.round(lum(d,i*4)*255)]++;n++;const M=Math.max(d[i*4],d[i*4+1],d[i*4+2]),k=Math.min(d[i*4],d[i*4+1],d[i*4+2]);sa+=(M-k)/(M||1);r+=d[i*4];b+=d[i*4+2]}
 if(!n)return{lumiere:0,contraste:0,ombres:0,chaleur:0,couleurs:0};const q=p=>{let a=0;for(let i=0;i<256;i++){a+=h[i];if(a>=n*p)return i/255}return 1},lo=q(.03),md=q(.5),hi=q(.97),C=(v,a,z)=>Math.round(Math.max(a,Math.min(z,v)));
 const ev=Math.log2(.93/Math.max(.2,hi));return{lumiere:C(ev*70,-30,60),contraste:C((.86/Math.max(.25,hi-lo)-1)*70,-15,45),ombres:C((.55-md*2**ev)*130,0,55),chaleur:C((r/b-1.22)*-40,-25,25),couleurs:C((.38-sa/n)*90,-10,35)}}
// aplats : filtre de Kuwahara, garde les bords nets
function aplats(d,r,passes){const w=W,h=H;for(let p=0;p<passes;p++){const S=[0,1,2,3].map(()=>new Float64Array((w+1)*(h+1)));for(let y=0;y<h;y++){const a=[0,0,0,0];for(let x=0;x<w;x++){const i=(y*w+x)*4,l=lum(d,i)*255;a[0]+=d[i];a[1]+=d[i+1];a[2]+=d[i+2];a[3]+=l*l;for(let k=0;k<4;k++)S[k][(y+1)*(w+1)+x+1]=S[k][y*(w+1)+x+1]+a[k]}}
 const o=new Uint8ClampedArray(d.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let bv=1e12,B=null;for(let q=0;q<4;q++){const x0=Math.max(0,q&1?x:x-r),x1=Math.min(w,q&1?x+r+1:x+1),y0=Math.max(0,q&2?y:y-r),y1=Math.min(h,q&2?y+r+1:y+1),n=(x1-x0)*(y1-y0),g=k=>(S[k][y1*(w+1)+x1]-S[k][y0*(w+1)+x1]-S[k][y1*(w+1)+x0]+S[k][y0*(w+1)+x0])/n,R=g(0),G=g(1),L=g(2),l=R*.299+G*.587+L*.114,v=g(3)-l*l;if(v<bv){bv=v;B=[R,G,L]}}const i=(y*w+x)*4;o[i]=B[0];o[i+1]=B[1];o[i+2]=B[2];o[i+3]=255}d=o}return d}
const lin=v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92},fl=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
const lab=(r,g,b)=>{r=lin(r);g=lin(g);b=lin(b);const x=fl((r*.4124+g*.3576+b*.1805)/.9505),y=fl(r*.2126+g*.7152+b*.0722),z=fl((r*.0193+g*.1192+b*.9505)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join(''),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// regroupe les couleurs ; la teinte compte plus que la lumière, pour séparer vêtements et peau
const LK=.95;function groupes(px,K){let C=[px[0]];while(C.length<K){let b=-1,B=0;for(let i=0;i<px.length;i+=3){let m=1e9;for(const c of C)m=Math.min(m,(px[i][0]-c[0])**2+(px[i][1]-c[1])**2+(px[i][2]-c[2])**2);if(m>b){b=m;B=i}}C.push(px[B])}
 for(let t=0;t<14;t++){const s=C.map(()=>[0,0,0,0]);for(const p of px){let b=1e9,B=0;C.forEach((c,k)=>{const e=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;if(e<b){b=e;B=k}});s[B][0]+=p[0];s[B][1]+=p[1];s[B][2]+=p[2];s[B][3]++}C=s.map((v,k)=>v[3]?[v[0]/v[3],v[1]/v[3],v[2]/v[3]]:C[k])}return C}
const versLab=(d,i)=>{const l=lab(d[i],d[i+1],d[i+2]);return[l[0]*LK,l[1],l[2]]};
// version apaisée d'une couleur : moins vive, un peu plus claire
const adoucit=h=>{const c=rgb(h),l=c[0]*.299+c[1]*.587+c[2]*.114;return hex(c.map(v=>{const q=l+(v-l)*.62;return q+(238-q)*.14}))};
const RAMPES={indigo:['#1b2748','#3d5c8f','#86aecb','#d9e4e0','#f6eedd'],nuit:['#2a1746','#6a4699','#b08ad6','#e6cfec','#faf3ea'],sepia:['#33201d','#80452f','#c98a55','#ebcf9f','#f8efdc']};
// fond décoratif, dessiné sur un canevas ; renvoie aussi son encre
function fond(x,nom,c){x.fillStyle='#f4ead3';x.fillRect(0,0,W,H);x.fillStyle=c;if(nom=='soleil'){x.beginPath();x.arc(W*.5,H*.36,W*.44,0,7);x.fill()}
 if(nom=='nuages')[[.12,.09,.5],[.86,.2,.46],[.08,.36,.4],[.95,.47,.4],[.1,.62,.44],[.92,.76,.5],[.16,.9,.5]].forEach(([a,b,w])=>[[0,0,1],[.16,-1,.6],[-.12,1,.62]].forEach(([d,r,k])=>{const l=w*k*W;x.beginPath();x.roundRect((a+d*w)*W-l/2,b*H+r*30-15,l,31,15);x.fill()}))}
// adoucit les grandes ombres de la photo, sans toucher aux petits détails
function eclaire(d,m){const n=W*H,a=new Float32Array(n),b=new Float32Array(n);let s=0,k=0;for(let i=0;i<n;i++){a[i]=lum(d,i*4)*m[i];b[i]=m[i];s+=a[i];k+=m[i]}const A=flou3(a,W,H,26),B=flou3(b,W,H,26),M=s/(k||1),o=new Uint8ClampedArray(d);for(let i=0;i<n;i++)if(m[i]>.1){const g=Math.min(1.55,Math.max(.85,(M/Math.max(.08,A[i]/Math.max(.05,B[i])))**.45));for(let c=0;c<3;c++){const v=d[i*4+c];o[i*4+c]=g>1?255-(255-v)*(1-(g-1)*v/255)**1:v*g}}return o}
// bords des aplats lissés : chaque point suit la majorité autour de lui
function lisse(et,K){const n=W*H,b=new Float32Array(n).fill(-1),o=new Uint8Array(n);for(let k=0;k<K;k++){const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=et[i]==k?1:0;const f=flou(flou(a,W,H,2),W,H,2);for(let i=0;i<n;i++)if(f[i]>b[i]){b[i]=f[i];o[i]=k}}return o}
// couleur du fond la plus différente de celles de la personne
function accentPour(r){const P=r.src.map(p=>lab(...p));return['#d8482f','#2f5f9e','#dba136','#2a8f86'].map(h=>{const a=lab(...rgb(h));return[Math.min(...P.map(p=>Math.hypot((p[0]-a[0])*.7,p[1]-a[1],p[2]-a[2]))),h]}).sort((a,b)=>b[0]-a[0])[0][1]}
// photo réglée + détourage → dessin (canevas) et étiquettes de couleur
function dessiner(d,m,o){const n=W*H,q=aplats(eclaire(d,m),o.detail>66?3:o.detail>33?4:6,2),ech=[];for(let i=0;i<n;i+=11)if(m[i]>.6)ech.push(versLab(q,i*4));if(!ech.length)return null;
 let pal,src,et=new Uint8Array(n);const R=RAMPES[o.palette];
 if(R){pal=R.map(rgb);const L=ech.map(p=>p[0]/LK).sort((a,b)=>a-b),s=[.12,.34,.6,.85].map(p=>L[Math.floor(p*L.length)]);for(let i=0;i<n;i++){const l=versLab(q,i*4)[0]/LK;et[i]=s.filter(v=>l>v).length}}
 else{const C=groupes(ech,o.couleurs),S=C.map(()=>[0,0,0,0]);for(let i=0;i<n;i++){const p=versLab(q,i*4);let b=1e9;C.forEach((c,k)=>{const e=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;if(e<b){b=e;et[i]=k}});if(m[i]>.6){const s=S[et[i]];for(let k=0;k<3;k++)s[k]+=q[i*4+k];s[3]++}}
  pal=S.map(s=>{const c=s.slice(0,3).map(v=>v/(s[3]||1)),l=c[0]*.299+c[1]*.587+c[2]*.114;return c.map(v=>l+(v-l)*1.05)});src=pal;if(o.palette=='douce')pal=pal.map(c=>rgb(adoucit(hex(c))))}
 // traits : différence de flous sur la photo réglée
 const L=new Float32Array(n);for(let i=0;i<n;i++)L[i]=lum(d,i*4)*m[i]+.9*(1-m[i]);const a=flou3(L,W,H,1),b=flou3(L,W,H,3),t=new Float32Array(n),f=.02+.032*(1-o.traits/100);for(let i=0;i<n;i++)t[i]=o.traits?Math.max(0,Math.min(1,((b[i]-a[i])-f)/.02)):0;
 const mm=flou(m,W,H,2);for(let i=0;i<n;i++){const e=1-Math.min(1,Math.abs(mm[i]-.5)/.42);t[i]=Math.max(t[i],e)}
 et=lisse(et,pal.length);return{pal,src:src||pal,et,t}}
const TRAIT=[42,28,58];
function peindre(ctx,r,m,o,accent){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');fond(x,o.fond,accent);const D=x.getImageData(0,0,W,H),d=D.data;for(let i=0;i<W*H;i++){const p=r.pal[r.et[i]],a=m[i],t=r.t[i];for(let k=0;k<3;k++){let v=d[i*4+k]*(1-a)+p[k]*a;d[i*4+k]=v*(1-t)+TRAIT[k]*t}}x.putImageData(D,0,0);ctx.drawImage(c,0,0,ctx.canvas.width,ctx.canvas.height)}
// dessin → cases : o.encres encres au plus, la teinte du visage devient le papier
function cases(r,m,o,gw,accent){const gh=Math.round(gw*4/3),P=r.pal.map((p,i)=>{const l=lab(...r.src[i]);return{c:p,l,k:0,v:0}});for(let i=0;i<W*H;i+=5)if(m[i]>.6){const p=P[r.et[i]],x=i%W,y=i/W;p.k++;if(x>W*.3&&x<W*.7&&y>H*.2&&y<H*.58)p.v++}
 let G=P.map((p,i)=>({m:[i],l:p.l,k:p.k+1,c:p.c}));const T=lab(...TRAIT),A=lab(...rgb(accent)),dist=(a,b)=>((a[0]-b[0])*1.15)**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
 // le papier (cases vides) est la teinte claire la plus présente dans le visage : sinon des lignes entières se rempliraient d'un trait
 const clair=G.reduce((a,b)=>P[b.m[0]].v*(b.l[0]>52?1:.05)>P[a.m[0]].v*(a.l[0]>52?1:.05)?b:a);clair.pap=1;
 G.unshift({m:[],l:T,k:9e5,c:TRAIT,fix:1});if(o.fond!='papier')G.push({m:[],l:A,k:9e5,c:rgb(accent),fix:1});
 while(G.length>o.encres+1){let b=1e12,B;for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){if(G[i].fix&&G[j].fix)continue;const e=dist(G[i].l,G[j].l)*Math.sqrt(Math.min(G[i].k,G[j].k));if(e<b){b=e;B=[i,j]}}const[i,j]=B,a=G[i],z=G[j],g=a.fix||a.pap?a:z.fix||z.pap?z:a.k>z.k?a:z,q=g==a?z:a;g.m.push(...q.m);if(q.pap)g.pap=1;if(!g.fix){g.k+=q.k}G=G.filter(v=>v!=q)}
 const pap=G.find(g=>g.pap),enc=G.filter(g=>g!=pap),num=g=>g==pap?0:enc.indexOf(g)+1,de=r.pal.map((_,i)=>num(G.find(g=>g.m.includes(i)))),nT=num(G.find(g=>g.fix)),fx=document.createElement('canvas');fx.width=W;fx.height=H;const x=fx.getContext('2d');fond(x,o.fond,accent);const F=x.getImageData(0,0,W,H).data,ac=rgb(accent),nA=o.fond=='papier'?0:num(G.filter(g=>g.fix).pop());
 const tot=P.reduce((a,p)=>a+p.k,0),pd=P.map(p=>1+1.1*(1-Math.min(1,p.k/tot/.05)));const s=W/gw,out=new Array(gw*gh);for(let Y=0;Y<gh;Y++)for(let X=0;X<gw;X++){const v=new Float32Array(8);for(let y=0;y<s;y+=1)for(let q=0;q<s;q+=1){const i=(Math.floor(Y*s+y))*W+Math.floor(X*s+q);if(r.t[i]>.5)v[nT]+=2;else if(m[i]>.5)v[de[r.et[i]]]+=pd[r.et[i]];else v[Math.abs(F[i*4]-ac[0])+Math.abs(F[i*4+1]-ac[1])+Math.abs(F[i*4+2]-ac[2])<60?nA:0]++}out[Y*gw+X]=v.indexOf(Math.max(...v))}
 // cases isolées : prennent la couleur voisine, sauf les traits
 for(let Y=0;Y<gh;Y++)for(let X=0;X<gw;X++){const i=Y*gw+X,V=[X&&out[i-1],X<gw-1&&out[i+1],Y&&out[i-gw],Y<gh-1&&out[i+gw]].filter(v=>v!==false);if(out[i]!==nT&&!V.includes(out[i])){const k={};V.forEach(v=>k[v]=(k[v]||0)+1);out[i]=+Object.keys(k).sort((a,b)=>k[b]-k[a])[0]}}
 return{gw,g:out,papier:hex(pap.c.map((v,i)=>v*.38+[250,240,222][i]*.62)),encres:enc.map(g=>hex(g.c))}}
