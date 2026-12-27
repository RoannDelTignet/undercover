// Solveur ligne par ligne. Une case = masque de bits (bit 0 : vide, bit k : encre k).
function lineClues(v){const c=[];for(let i=0;i<v.length;){const k=v[i];let j=i;while(j<v.length&&v[j]===k)j++;if(k)c.push([j-i,k]);i=j}return c}
function solveLine(m,c){const n=m.length,K=c.length;
 const fit=(M,s,b)=>{for(let i=s;i<s+b[0];i++)if(!(M[i]>>b[1]&1))return false;return true};
 const run=(M,C)=>{const A=Array.from({length:n+1},()=>new Uint8Array(K+1));A[0][0]=1;for(let i=1;i<=n;i++)for(let j=0;j<=K;j++){let v=(M[i-1]&1)&&A[i-1][j];if(!v&&j){const b=C[j-1],s=i-b[0];if(s>=0&&fit(M,s,b))v=j>1&&C[j-2][1]===b[1]?s>0&&(M[s-1]&1)&&A[s-1][j-1]:A[s][j-1]}A[i][j]=v?1:0}return A};
 const A=run(m,c),R=run([...m].reverse(),[...c].reverse());if(!A[n][K])return null;const o=new Array(n).fill(0);
 for(let i=0;i<n;i++)if(m[i]&1)for(let j=0;j<=K;j++)if(A[i][j]&&R[n-1-i][K-j]){o[i]|=1;break}
 for(let j=0;j<K;j++){const b=c[j];for(let s=0;s+b[0]<=n;s++){if(!fit(m,s,b))continue;const e=s+b[0];
  const l=j&&c[j-1][1]===b[1]?s>0&&(m[s-1]&1)&&A[s-1][j]:A[s][j];if(!l)continue;
  const r=j<K-1&&c[j+1][1]===b[1]?e<n&&(m[e]&1)&&R[n-e-1][K-j-1]:R[n-e][K-j-1];if(!r)continue;for(let i=s;i<e;i++)o[i]|=1<<b[1]}}
 return o}
function solveGrid(g,w,h,inks){const all=(2<<inks)-1,M=new Array(w*h).fill(all),rc=[],cc=[];for(let y=0;y<h;y++)rc.push(lineClues(g.slice(y*w,y*w+w)));for(let x=0;x<w;x++){const v=[];for(let y=0;y<h;y++)v.push(g[y*w+x]);cc.push(lineClues(v))}
 let pass=0,ch=true;while(ch){ch=false;pass++;for(let q=0;q<w+h;q++){const row=q<h,ix=row?Array.from({length:w},(_,i)=>q*w+i):Array.from({length:h},(_,i)=>i*w+q-h),o=solveLine(ix.map(i=>M[i]),row?rc[q]:cc[q-h]);ix.forEach((i,k)=>{if(o[k]!==M[i]){M[i]=o[k];ch=true}})}}
 return{left:M.map((m,i)=>m&(m-1)?i:-1).filter(i=>i>=0),pass,M}}
