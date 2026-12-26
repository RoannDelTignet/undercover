// Garages : une image calculée d'avance (outils/garages.py), des reflets réels et un plateau tournant
import * as T from './three.js';
// caméra fixe du garage : même position que dans outils/garage_sakura.py et garages.py, qui ont calculé les images
export const CAM={x:5.4,y:1.9,z:6.9,tx:.66,ty:.54,pitch:-6.5*Math.PI/180};
// un garage par circuit, dans le même ordre ; sol : couleur, lignes, rugosité, métal
export const DECORS={
 plage:{name:'Garage plage',bg:'#e9d9c4',env:1.0,exp:1.0,sun:['#fff0d8',2.4],hemi:['#fff6ea','#d9b79a',.7],sol:['#e9e2d6','#c9b8a2',.5,.1]},
 chateau:{name:'Royal Garage',bg:'#cdb7a8',env:1.15,exp:1.0,sun:['#ffeede',2.2],hemi:['#fff2ec','#c99aa0',.7],sol:['#e9dcd8','#c8a46a',.38,.2]},
 grotte:{name:'Garage aux pépites',bg:'#3a1a10',env:1.5,exp:1.08,sun:['#ffd9a8',2.4],hemi:['#ffc890','#6a2f3a',.8],sol:['#35281f','#0f0a07',.4,.6]},
 ciel:{name:'Garage des nuages',bg:'#e9d3dc',env:.95,exp:1.0,sun:['#fff0f2',2.0],hemi:['#fff3f8','#e3bccb',.7],sol:['#f1e2e8','#e3b3a4',.34,.15]},
 ocean:{name:'Garage sous la mer',bg:'#0f5a70',env:.95,exp:1.08,sun:['#fff0ee',3.3],hemi:['#f3ecff','#6f86a0',1.1],sol:['#123d4c','#062028',.34,.6]},
 jungle:{name:'Garage enchanté',bg:'#1f0d1e',env:1.9,exp:1.12,sun:['#f3dcff',2.8],hemi:['#e6bfff','#5a2348',.9],sol:['#2c1d28','#0c070b',.4,.5]},
 sakura:{name:'Garage sakura',bg:'#1a0f26',env:2.1,exp:1.12,sun:['#ffe9f6',3.0],hemi:['#f3d9ff','#7a3f86',.9],sol:['#2b2636','#0c0a12',.34,.75]}};
for(const k in DECORS)DECORS[k].id=k;
const PI=Math.PI;
const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const TL=new T.TextureLoader();
function buildPlate(d,R){const G=new T.Group(),spin=new T.Group(),D=60,own=[];
  const bg=new T.Mesh(new T.PlaneGeometry(2*D*CAM.tx,2*D*CAM.ty),new T.MeshBasicMaterial({color:d.bg,toneMapped:false,depthWrite:false,fog:false})),A=Math.atan2(CAM.x,CAM.z);bg.renderOrder=-5;bg.rotation.set(CAM.pitch,A,0,'YXZ');bg.position.set(0,0,-D).applyEuler(bg.rotation).add(new T.Vector3(CAM.x,CAM.y,CAM.z));G.add(bg);
  TL.load(`tex/garage-${d.id}.jpg`,t=>{own.push(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;bg.material.map=t;bg.material.color.set('#fff');bg.material.needsUpdate=true});
  // tôle larmée du plateau
  const S=256,c=cnv(S,S,x=>{x.fillStyle='#808080';x.fillRect(0,0,S,S);for(let j=0;j<8;j++)for(let i=0;i<8;i++){x.save();x.translate(i*32+16,j*32+16);x.rotate((i+j)%2?PI/4:-PI/4);const g=x.createLinearGradient(0,-5,0,5);g.addColorStop(0,'#808080');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'#808080');x.fillStyle=g;x.beginPath();x.ellipse(0,0,13,4.5,0,0,7);x.fill();x.restore()}});c.colorSpace=T.NoColorSpace;c.wrapS=c.wrapT=T.RepeatWrapping;c.repeat.set(13,13);own.push(c);
  const top=new T.Mesh(new T.CircleGeometry(3.1,128).rotateX(-PI/2),new T.MeshStandardMaterial({color:d.sol[0],roughness:d.sol[2],metalness:d.sol[3],bumpMap:c,bumpScale:1.6}));top.position.y=.001;top.receiveShadow=true;spin.add(top);
  for(let i=0;i<8;i++){const l=new T.Mesh(new T.PlaneGeometry(.012,2.9).rotateX(-PI/2).translate(0,.004,1.6),new T.MeshBasicMaterial({color:d.sol[1]}));l.rotation.y=i*PI/4;spin.add(l)}
  const r={def:d,group:G,spin,env:null,update(){},dispose(){this.dead=1;own.forEach(t=>t.dispose());this.rt?.dispose();for(const g of[G,spin])g.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()})}};
  // reflets : panorama compressé (racine 2,2 ; plage 0 à 16)
  r.ready=new Promise(ok=>TL.load(`tex/reflets-${d.id}.jpg`,t=>{if(r.dead)return ok();const w=t.image.width,h=t.image.height,q=document.createElement('canvas');q.width=w;q.height=h;const x=q.getContext('2d');x.drawImage(t.image,0,0);const p=x.getImageData(0,0,w,h).data,f=new Float32Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((h-1-j)*w+i)*4,b=(j*w+i)*4;for(let k=0;k<3;k++)f[b+k]=16*(p[a+k]/255)**2.2;f[b+3]=1}
    const e=new T.DataTexture(f,w,h,T.RGBAFormat,T.FloatType);e.mapping=T.EquirectangularReflectionMapping;e.minFilter=e.magFilter=T.LinearFilter;e.needsUpdate=true;const g=new T.PMREMGenerator(R);r.rt=g.fromEquirectangular(e);r.env=r.rt.texture;g.dispose();e.dispose();t.dispose();ok(r)},undefined,()=>ok()));return r}
export const buildDecor=(id,R)=>buildPlate(DECORS[id],R);
