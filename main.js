import {landmarks,byId,decorators} from './landmarks/index.js';
import {initCard,showCard} from './card.js';
import {WIKI_OVERRIDES} from './wiki-overrides.js';
import {addScenery} from './scenery.js';
import {ENTRANCES} from './entrances.js';
import {streetFurniture} from './street-furniture.js';
import {addDecals} from './decals.js';
import {createCrowd} from './crowd.js';
(async()=>{
const info=document.getElementById('info');
const T=THREE,$=i=>document.getElementById(i);
let geo=window.GEO;
const BASE='https://mapsmania.github.io/pompeii/',get=async n=>{const r=await fetch(BASE+n);if(!r.ok)throw Error(n+' '+r.status);return r.json()};
try{geo=geo||await Promise.all([get('pompeii_buildings_enriched.geojson'),get('pompeii_streets.geojson'),get('vetti.geojson').catch(()=>null)])}
catch(e){info.hidden=false;info.textContent='Could not load the GeoJSON files. Serve this folder over HTTP with both files beside index.html.';return}
const RAD=Math.PI/180,pr=([x,y])=>[(x-14.487)*111320*Math.cos(40.751*RAD),-(y-40.751)*111320];
function dp(p){if(p.length<3)return p;const a=p[0],b=p[p.length-1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let m=0,k=0;p.forEach((q,i)=>{const d=L?Math.abs((b[0]-a[0])*(a[1]-q[1])-(a[0]-q[0])*(b[1]-a[1]))/L:Math.hypot(q[0]-a[0],q[1]-a[1]);if(d>m){m=d;k=i}});return m>.4?dp(p.slice(0,k+1)).slice(0,-1).concat(dp(p.slice(k))):[a,b]}
const load=fc=>fc.features.flatMap(f=>(f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates]).map(p=>{const [o,...h]=p.map(r=>dp(r.map(pr)).slice(0,-1));return{props:f.properties,rings:[o,...h.filter(x=>x.length>2)]}}).filter(x=>x.rings[0].length>2));
// the detailed House of the Vettii plan replaces its simple footprint and uses the Wikipedia article for the whole house (the enriched file's Q-code there is only the secondary entrance)
if(geo[2]){const vf=geo[2].features[0],oldF=geo[0].features.find(f=>f.properties.GIS_ID==='VI.15-1');
 geo[0].features=geo[0].features.filter(f=>f.properties.GIS_ID!=='VI.15-1');
 geo[0].features.push({...vf,properties:{...(oldF&&oldF.properties),...vf.properties,WIKIDATA_ID:null,WIKIPEDIA_TITLE:'House of the Vettii',ENRICHED_NAME:'House of the Vettii (VI.15.1)'}})}
for(const f of geo[0].features){const t=WIKI_OVERRIDES[f.properties.GIS_ID];if(t){f.properties.WIKIPEDIA_TITLE=t;f.properties.WIKIDATA_ID=null}}
const BD=load(geo[0]),SD=load(geo[1]).map(x=>x.rings);
// where two footprints share a wall, find the middle of the shared stretch for each listed doorway
const segDist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)};
const entrances=ENTRANCES.map(sp=>{const A=BD.find(b=>b.props.GIS_ID===sp.from),Z=BD.find(b=>b.props.GIS_ID===sp.to);if(!A||!Z)return null;
 const ra=A.rings[0].map(p=>new T.Vector2(p[0],p[1])),rb=Z.rings[0].map(p=>new T.Vector2(p[0],p[1])),near=p=>Math.min(...rb.map((c,i)=>segDist(p,c,rb[(i+1)%rb.length]))),byEdge=new Map();
 ra.forEach((a,i)=>{const b=ra[(i+1)%ra.length],l=a.distanceTo(b);for(let t=.5;t<l;t+=.5){const p=a.clone().lerp(b,t/l);if(near(p)<1.2)byEdge.set(i,(byEdge.get(i)||[]).concat({p,i}))}});
 const best=[...byEdge.values()].sort((x,y)=>y.length-x.length)[0];if(!best)return null;const mid=best[Math.floor(best.length/2)],a=ra[mid.i],b=ra[(mid.i+1)%ra.length],u=b.clone().sub(a).normalize(),cen=ra.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/ra.length),o=new T.Vector2(u.y,-u.x);
 if(o.dot(mid.p.clone().sub(cen))<0)o.multiplyScalar(-1);return{...sp,p:mid.p,u,o}}).filter(Boolean);
// key, label, colour, wall height; order = priority for mixed use
const K=[['Temple','Temples','#f4efe4',9],['Public','Public buildings','#d8c8a4',7],['Guild','Guilds','#8a5a83',7],['Urban Supply','Water supply','#3f8ea8',4],['Private','Houses','#d9a35b',6],['Shops','Shops','#b8442f',4.5],['Workshops','Workshops','#77664f',4],['Entertainment','Entertainment','#2f6b5a',5],['Market Garden','Market gardens','#7d8f3e',1.5]];
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;document.body.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color('#b9cbd3');
const C=new T.PerspectiveCamera(45,1,2,40000),O=new T.OrbitControls(C,R.domElement);O.maxPolarAngle=1.45;O.minDistance=30;O.maxDistance=2600;O.screenSpacePanning=false;
S.add(new T.HemisphereLight('#fff6e6','#6b5a48',.7));
const L=new T.DirectionalLight('#ffe8c4',.85);L.position.set(-500,700,350);L.castShadow=true;L.shadow.mapSize.set(4096,4096);Object.assign(L.shadow.camera,{left:-900,right:900,top:900,bottom:-900,far:2000});L.shadow.bias=-.0005;L.shadow.normalBias=.6;S.add(L);
const ground=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.MeshLambertMaterial({color:'#b8a884'}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;S.add(ground);
addScenery(T,S,pr);
const V=a=>a.map(p=>new T.Vector2(...p));
// Geometry buffers: P (positions), Col (vertex colors), Surf (explicit surface slot per triangle), Part (label per triangle)
let P=[],Col=[],Surf=[],Part=[],curPart='';
const col=new T.Color();
// Surface slot IDs:
// 0 plaster, 1 plaster weathered, 2 masonry (ashlar/tuff), 3 tiles, 4 tiles mossy, 5 basalt, 6 earth, 7 plain, 8 marble
function tri(a,b,c,h,s=0){col.set(h);for(const v of[a,b,c]){P.push(...v);Col.push(col.r,col.g,col.b)}Surf.push(s);Part.push(curPart)}
const quad=(a,b,c,d,h,s=0)=>{tri(a,b,c,h,s);tri(a,c,d,h,s)};
const at=(v,y)=>[v.x,y,v.y];
function cap(r,holes,y,h,s=0){const all=r.concat(...holes);for(const f of T.ShapeUtils.triangulateShape(r,holes))tri(...f.map(i=>at(all[i],y)),h,s)}
function walls(r,y0,y1,h,s=0){r.forEach((a,i)=>{const b=r[(i+1)%r.length];quad(at(a,y0),at(b,y0),at(b,y1),at(a,y1),h,s)})}
// Procedural textures with paired bump maps (100% client-side, zero external requests)
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function makeTex(draw,noise=20){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');draw(g);
const im=g.getImageData(0,0,512,512),d=im.data;for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*noise;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(im,0,0);
const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=R.capabilities.getMaxAnisotropy();return t}
// soft blotches that wrap around the edges, so the tiles join without seams
function blotch(g,n,r,colour,alpha=.22){for(let i=0;i<n;i++){const x=rnd()*512,y=rnd()*512,s=r*(.3+rnd());for(const dx of[-512,0,512])for(const dy of[-512,0,512]){const G=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,s);G.addColorStop(0,`rgba(${colour},${alpha})`);G.addColorStop(1,`rgba(${colour},0)`);g.fillStyle=G;g.fillRect(x+dx-s,y+dy-s,s*2,s*2)}}}
const fill=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,512,512)};
const cracks=(g,n,alpha=.35)=>{g.strokeStyle=`rgba(75,58,40,${alpha})`;for(let i=0;i<n;i++){let x=rnd()*420+46,y=rnd()*420+46;g.lineWidth=.8+rnd()*1.2;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=(rnd()-.5)*26;y+=rnd()*14;g.lineTo(x,y)}g.stroke()}};

// 0: Fine limewash plaster + bump
const plaster=makeTex(g=>{fill(g,'#ebe8e2');blotch(g,85,68,'120,100,75',.2);blotch(g,55,38,'255,255,255',.22);cracks(g,7,.28)});
const plasterBump=makeTex(g=>{fill(g,'#9a9a9a');blotch(g,100,50,'60,60,60',.25);cracks(g,7,.7)},32);

// 1: Weathered plaster (cocciopesto / damp streaking) + bump
const plasterW=makeTex(g=>{fill(g,'#e2dad0');blotch(g,120,76,'105,78,56',.28);blotch(g,70,44,'238,225,205',.2);blotch(g,35,65,'88,92,62',.14);cracks(g,14,.42)});
const plasterWBump=makeTex(g=>{fill(g,'#909090');blotch(g,130,60,'45,45,45',.35);cracks(g,14,.85)},38);

// 2: Ashlar / Opus vittatum masonry (for temples, public buildings, plinths) + bump
const drawMasonry=(g,isBump)=>{
  fill(g,isBump?'#555':'#c8bfb0');
  const rows=8,rh=512/rows;
  for(let r=0;r<rows;r++){
    const brickRow=r%4===3,cols=brickRow?8:4,cw=512/cols,off=(r%2)*(cw*.5);
    for(let c=-1;c<=cols;c++){
      const x=c*cw+off,y=r*rh,v=(isBump?185:205)+(rnd()-.5)*35|0;
      g.fillStyle=isBump?`rgb(${v},${v},${v})`:(brickRow?`rgb(${v-10},${v-26},${v-38})`:`rgb(${v},${v-4},${v-10})`);
      g.fillRect(x+3,y+3,cw-6,rh-6);
    }
  }
  if(!isBump){blotch(g,60,55,'90,78,60',.18);blotch(g,35,35,'255,255,255',.14)}
};
const masonry=makeTex(g=>drawMasonry(g,false),18);
const masonryBump=makeTex(g=>drawMasonry(g,true),26);

// 3: Roman roof tiles (tegulae + imbrices) + bump
const drawTiles=(g,isBump,mossy)=>{
  for(let x=0;x<512;x+=128)for(let y=0;y<512;y+=128){
    const v=(isBump?180:215)+rnd()*40|0;
    g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,128,128);
    const G=g.createLinearGradient(x,0,x+44,0);
    G.addColorStop(0,isBump?'#555':'#777');G.addColorStop(.5,'#fff');G.addColorStop(1,isBump?'#444':'#666');
    g.fillStyle=G;g.fillRect(x,y,44,128);
    g.fillStyle='rgba(0,0,0,.48)';g.fillRect(x,y+120,128,8);
  }
  if(!isBump){blotch(g,55,48,'60,48,30',.22);if(mossy)blotch(g,65,52,'78,94,46',.28)}
};
const tiles=makeTex(g=>drawTiles(g,false,false),18);
const tilesMossy=makeTex(g=>drawTiles(g,false,true),20);
const tilesBump=makeTex(g=>drawTiles(g,true,false),26);

// 5: Polygonal basalt blocks + bump
const basalt=makeTex(g=>{const N=6,SZ=512/N,pts=[];for(let i=0;i<N*N;i++)pts.push([(i%N+.15+rnd()*.7)*SZ,((i/N|0)+.15+rnd()*.7)*SZ,188+rnd()*65]);
const im=g.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){let a=1e9,b=1e9,v=0;const cx=x/SZ|0,cy=y/SZ|0;
for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){const q=pts[(j+N)%N*N+(i+N)%N],d=Math.hypot(x-q[0]-(i<0?-512:i>=N?512:0),y-q[1]-(j<0?-512:j>=N?512:0));if(d<a){b=a;a=d;v=q[2]}else if(d<b)b=d}
const e=b-a,s=e<5?72:v*Math.min(1,.74+e/56),o=(y*512+x)*4;im.data[o]=im.data[o+1]=im.data[o+2]=s;im.data[o+3]=255}g.putImageData(im,0,0)},16);

// 6: Earth / volcanic grit
const earth=makeTex(g=>{fill(g,'#dedad0');blotch(g,120,60,'90,70,45',.22);for(let i=0;i<2500;i++){const v=110+rnd()*130|0;g.fillStyle=`rgb(${v},${v-8},${v-20})`;g.beginPath();g.arc(rnd()*512,rnd()*512,.5+rnd()*2.5,0,7);g.fill()}},22);

// 8: Polished marble (Carrara-like) + bump
const marble=makeTex(g=>{
  fill(g,'#eee9df');
  blotch(g,90,70,'176,170,158',.16);
  blotch(g,60,45,'255,255,255',.24);
  g.strokeStyle='rgba(120,116,108,.20)';
  for(let i=0;i<20;i++){
    let x=rnd()*512,y=rnd()*512;
    g.lineWidth=.5+rnd()*1.4;
    g.beginPath();g.moveTo(x,y);
    for(let k=0;k<8;k++){x+=(rnd()-.5)*70;y+=(rnd()-.5)*45;g.lineTo(x,y)}
    g.stroke();
  }
},9);
const marbleBump=makeTex(g=>{fill(g,'#909090');blotch(g,50,40,'120,120,120',.12);},8);

// floor textures: 9 black-and-white mosaic, 10 opus signinum (cement with white chips), 11 opus sectile (coloured marble tiles)
const mosaic=makeTex(g=>{const W='#f1ead9',Bk='#1d1a18';fill(g,W);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=i*64,y=j*64,inv=(i+j)%2,f=inv?W:Bk,b=inv?Bk:W;
 g.fillStyle=b;g.fillRect(x,y,64,64);g.fillStyle=f;g.fillRect(x+6,y+6,52,52);g.fillStyle=b;g.fillRect(x+13,y+13,38,38);g.fillStyle=f;g.fillRect(x+22,y+22,20,20)}
 g.strokeStyle='rgba(110,100,85,.4)';g.lineWidth=1;for(let k=0;k<=512;k+=8){g.beginPath();g.moveTo(k,0);g.lineTo(k,512);g.moveTo(0,k);g.lineTo(512,k);g.stroke()}},14);
const signinum=makeTex(g=>{fill(g,'#c07a62');blotch(g,70,60,'110,50,40',.25);blotch(g,40,40,'230,190,170',.2);for(let i=0;i<2200;i++){const v=205+rnd()*50|0;g.fillStyle=rnd()<.8?`rgb(${v},${v-8},${v-24})`:'#8d8a84';const s=1.2+rnd()*2.6;g.fillRect(rnd()*512,rnd()*512,s,s)}},16);
const sectile=makeTex(g=>{const P=['#efe9dc','#7b2d26','#5f7a55','#cfa74e','#8b8b86'];fill(g,'#3e352c');for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=i*64,y=j*64,a=(i*3+j*5)%5,b=(a+1+(i+j)%3)%5;
 g.fillStyle=P[a];g.fillRect(x+3,y+3,58,58);g.fillStyle=P[b];g.beginPath();g.moveTo(x+32,y+9);g.lineTo(x+55,y+32);g.lineTo(x+32,y+55);g.lineTo(x+9,y+32);g.fill()}},12);
const stdMat=(map,bumpMap,bumpScale=.08,rough=.92)=>new T.MeshStandardMaterial({map,bumpMap:bumpMap||null,bumpScale,roughness:rough,metalness:0,vertexColors:true,side:T.DoubleSide});
const MATS=[
  stdMat(plaster,plasterBump,.07,.95),   // 0 plaster
  stdMat(plasterW,plasterWBump,.11,.96), // 1 plaster weathered
  stdMat(masonry,masonryBump,.18,.9),    // 2 masonry
  stdMat(tiles,tilesBump,.16,.88),       // 3 tiles
  stdMat(tilesMossy,tilesBump,.18,.92),  // 4 tiles mossy
  stdMat(basalt,basalt,.2,.84),          // 5 basalt
  stdMat(earth,earth,.08,.97),           // 6 earth
  stdMat(null,null,0,.85),               // 7 plain (water, awnings, doors)
  stdMat(marble,marbleBump,.03,.38),     // 8 polished marble
  stdMat(mosaic,null,0,.55),             // 9 mosaic floor
  stdMat(signinum,null,0,.9),            // 10 opus signinum floor
  stdMat(sectile,null,0,.45)             // 11 opus sectile floor
];
const SIZE=[4.2,4.5,3.8,2.2,2.4,5,6,1,3.5,4,2.5,4];

// sort triangles by explicit surface slot (Surf[t]) and add deterministic per-building UV jitter
let partOf=[];
function mesh(own){const by=MATS.map(()=>({p:[],c:[],u:[],o:[],i:[]}));
for(let t=0;t<P.length/9;t++){
  const q=P.slice(t*9,t*9+9),c=Col.slice(t*9,t*9+9),k=Surf[t]||0,g=by[k];
  const bid=own?own[t]:0,uOff=((bid*1.6180339)%1),vOff=((bid*2.7182818)%1);
  const ax=q[3]-q[0],ay=q[4]-q[1],az=q[5]-q[2],bx=q[6]-q[0],by_=q[7]-q[1],bz=q[8]-q[2],nx=ay*bz-az*by_,ny=az*bx-ax*bz,nz=ax*by_-ay*bx,len=Math.hypot(nx,ny,nz)||1,hz=Math.hypot(nx,nz);
  for(let i=0;i<9;i+=3){const x=q[i],y=q[i+1],z=q[i+2],flat=hz/len<.1;g.u.push((flat?x:(x*nz-z*nx)/hz)/SIZE[k]+uOff,(flat?z:y*len/hz)/SIZE[k]+vOff)}
  g.p.push(...q);g.c.push(...c);if(own)g.o.push(bid);g.i.push(t)
}
const geo=new T.BufferGeometry(),all=key=>[].concat(...by.map(g=>g[key]));
geo.setAttribute('position',new T.Float32BufferAttribute(all('p'),3));geo.setAttribute('color',new T.Float32BufferAttribute(all('c'),3));geo.setAttribute('uv',new T.Float32BufferAttribute(all('u'),2));geo.computeVertexNormals();
let at_=0;by.forEach((g,k)=>{geo.addGroup(at_,g.p.length/3,k);at_+=g.p.length/3});
if(own){all('o').forEach((v,i)=>own[i]=v);partOf=all('i').map(t=>Part[t]||'')}
const m=new T.Mesh(geo,MATS);m.receiveShadow=true;S.add(m);return m}

// streets
const inside=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if(a.y>p.y!=b.y>p.y&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)c=!c}return c};
earth.repeat.set(1,1);ground.material.map=earth;ground.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*1000);
curPart='street';
for(const rings of SD){const [o,...h]=rings.map(V);cap(o,h,.3,'#5d5a57',5);for(const r of[o,...h])walls(r,0,.3,'#c4b9a2',2)}
curPart='street pavement and kerbs';
try{console.info('[pompeii] street furniture',streetFurniture({T,tri,quad,at,inside},SD.map(rs=>rs.map(V)),BD.map(b=>V(b.rings[0]))));}catch(e){console.warn('[pompeii] street furniture skipped',e)} // decoration must never stop the city loading
mesh();

const streets=SD.map(s=>V(s[0]));
// smallest rectangle around a footprint, long side first
function box(r){let best;r.forEach((a,i)=>{const u=r[(i+1)%r.length].clone().sub(a).normalize(),v=new T.Vector2(-u.y,u.x);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of r){const x=p.dot(u),y=p.dot(v);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const A=(x1-x0)*(y1-y0);if(!best||A<best.A)best={A,u,v,x0,x1,y0,y1}});
let {u,v,x0,x1,y0,y1,A}=best;const c=u.clone().multiplyScalar((x0+x1)/2).addScaledVector(v,(y0+y1)/2);let a=(x1-x0)/2,b=(y1-y0)/2;if(b>a){[a,b]=[b,a];[u,v]=[v,u]}
return{A,a,b,pt:(x,y)=>c.clone().addScaledVector(u,x*a).addScaledVector(v,y*b)}}
function column(p,y,h,colr='#eee6d5',surf=0){const n=6,r=Array.from({length:n},(_,i)=>new T.Vector2(p.x+.55*Math.cos(i*6.283/n),p.y+.55*Math.sin(i*6.283/n)));walls(r,y,y+h,colr,surf);cap(r,[],y+h,colr,surf)}
function treeTrunk(p,y0,y1,r0=.22,col='#6b4a2f'){const n=6,r=Array.from({length:n},(_,i)=>new T.Vector2(p.x+r0*Math.cos(i*6.283/n),p.y+r0*Math.sin(i*6.283/n)));walls(r,y0,y1,col,7);cap(r,[],y1,col,7)}
function wbox(c,u,hw,hd,y0,y1,h,s){
  const v=new T.Vector2(-u.y,u.x);
  const pts=[
    c.clone().addScaledVector(u,-hw).addScaledVector(v,-hd),
    c.clone().addScaledVector(u, hw).addScaledVector(v,-hd),
    c.clone().addScaledVector(u, hw).addScaledVector(v, hd),
    c.clone().addScaledVector(u,-hw).addScaledVector(v, hd)];
  for(let i=0;i<4;i++){const a=pts[i],b=pts[(i+1)%4];quad(at(a,y0),at(b,y0),at(b,y1),at(a,y1),h,s)}
  quad(at(pts[0],y1),at(pts[1],y1),at(pts[2],y1),at(pts[3],y1),h,s);
}
function frustum(p,y0,y1,r0,r1,col,surf,capTop,topCol){
  const n=6;
  const b=Array.from({length:n},(_,i)=>new T.Vector2(p.x+r0*Math.cos(i*6.283/n),p.y+r0*Math.sin(i*6.283/n)));
  const t=Array.from({length:n},(_,i)=>new T.Vector2(p.x+r1*Math.cos(i*6.283/n),p.y+r1*Math.sin(i*6.283/n)));
  for(let i=0;i<n;i++){const j=(i+1)%n;quad(at(b[i],y0),at(b[j],y0),at(t[j],y1),at(t[i],y1),col,surf)}
  if(capTop)cap(t,[],y1,topCol||col,surf);
}
let B,body,owner;
const furn=[];
const PODIUM=.7;
function doorList(p){return[p.PRIMARY_DOOR,p.SECONDARY_DOOR].flatMap(v=>String(v||'').split(/[;,]/)).map(s=>s.trim()).filter(s=>/\d/.test(s))}
const doorCount=p=>doorList(p).reduce((n,s)=>{const m=s.match(/(\d+)\s*-\s*(\d+)$/);return n+(m&&+m[2]>+m[1]&&m[2]-m[1]<20?m[2]-m[1]+1:1)},0);
let boxes;
const onStreet=p=>(boxes=boxes||streets.map(s=>new T.Box2().setFromPoints(s))).some((b,i)=>b.containsPoint(p)&&inside(p,streets[i]));
function layout(d){const spots=[],ccw=T.ShapeUtils.area(d.r)>0;
d.r.forEach((a,i)=>{const e=d.r[(i+1)%d.r.length].clone().sub(a),l=e.length();if(l<1.6)return;const u=e.divideScalar(l),o=new T.Vector2(u.y,-u.x).multiplyScalar(ccw?1:-1);
for(let t=.8;t<=l-.8;t+=1){const p=a.clone().addScaledVector(u,t);if([1,2.5,4].some(m=>onStreet(p.clone().addScaledVector(o,m))))spots.push({p,u,o,room:2*Math.min(t,l-t)})}});
const doors=[],n=Math.min(doorCount(d.props),Math.ceil(spots.length/2));
for(let i=0;i<n;i++){const s=spots[Math.floor((i+.5)*spots.length/n)];if(!doors.some(q=>q.p.distanceTo(s.p)<1.8))doors.push(s)}
for(const e of entrances)if(e.from===d.props.GIS_ID&&!doors.some(q=>q.p.distanceTo(e.p)<1.8))doors.push({p:e.p,u:e.u,o:e.o,room:40,width:e.width,top:e.top});
return{doors,windows:spots.filter((s,i)=>i%4==1&&doors.every(q=>q.p.distanceTo(s.p)>2.2))}}
function edgeDoorGaps(d,r){
const doors=(d.open||(d.open=layout(d))).doors;
return r.map((a,i)=>{
 const b=r[(i+1)%r.length],e=b.clone().sub(a),len=e.length();
 if(!len)return[];
 const gaps=[];
 doors.forEach((door,j)=>{
  const t=door.p.clone().sub(a).dot(e)/(len*len);
  if(t<0||t>1||a.clone().addScaledVector(e,t).distanceTo(door.p)>.12)return;
  const shop=d.uses.includes(5)&&(j>0||!d.uses.includes(4));
  const w=Math.min(door.width||(shop?2.8:1.7),door.room-.2);
  const half=w/(2*len);
  gaps.push([Math.max(0,t-half),Math.min(1,t+half)]);
 });
 return gaps;
});
}
function wallsWithDoors(d,r,y0,y1,colour,surf,ringIndex,skipEdge,capTop){
// Walls have thickness: the outer face stays on the footprint line (windows, notices and pavements rely on that) and the wall grows inward.
const doors=ringIndex===0?(d.open||(d.open=layout(d))).doors:[],n=r.length,TH=.45;
const solid=p=>inside(p,d.r)&&!d.holes.some(h=>inside(p,h));
const nm=r.map((a,i)=>{const b=r[(i+1)%n],e=b.clone().sub(a).normalize(),c=new T.Vector2(-e.y,e.x);return solid(a.clone().lerp(b,.5).addScaledVector(c,.25))?c:c.multiplyScalar(-1)});
const inner=i=>{const n0=nm[(i+n-1)%n],n1=nm[i],k=Math.min(2.2,1/(1+n0.dot(n1)));return r[i].clone().addScaledVector(n0.clone().add(n1),TH*k)};
r.forEach((a,i)=>{
 const b=r[(i+1)%n];
 if(skipEdge){const mid=a.clone().add(b).multiplyScalar(.5);if(skipEdge(a)||skipEdge(b)||skipEdge(mid))return;}
 const e=b.clone().sub(a),len=e.length(),cuts=[],A=inner(i),Bi=inner((i+1)%n),ie=Bi.clone().sub(A);
 const P=t=>a.clone().addScaledVector(e,t),Q=t=>t<=0?A:t>=1?Bi:P(t).addScaledVector(nm[i],TH); // square to the wall, except at the mitred corners
 doors.forEach((door,j)=>{
  const t=door.p.clone().sub(a).dot(e)/(len*len);
  if(t<0||t>1)return;
  const nearest=a.clone().addScaledVector(e,t);
  if(nearest.distanceTo(door.p)>.12)return;
  const shop=d.uses.includes(5)&&(j>0||!d.uses.includes(4));
  const w=Math.min(door.width||(shop?2.8:1.7),door.room-.2);
  const top=door.top||(shop?2.9:3.1);
  const half=w/(2*len);
  cuts.push({lo:Math.max(0,t-half),hi:Math.min(1,t+half),top});
 });
 cuts.sort((x,y)=>x.lo-y.lo);
 let t=0;
 const face=(lo,hi,low,high)=>{
  if(hi-lo<1e-5||high<=low)return;
  quad(at(P(lo),low),at(P(hi),low),at(P(hi),high),at(P(lo),high),colour,surf);   // outside
  if(capTop){const lowIn=low===y0?0:low;quad(at(Q(lo),lowIn),at(Q(hi),lowIn),at(Q(hi),high),at(Q(lo),high),colour,surf)}   // inside: one face for the whole height, drawn on the upper pass
  if(capTop&&high===y1)quad(at(P(lo),y1),at(P(hi),y1),at(Q(hi),y1),at(Q(lo),y1),colour,surf); // top of the wall
 };
 for(const cut of cuts){
  if(cut.lo>t)face(t,cut.lo,y0,y1);
  if(y1>cut.top+.05)face(cut.lo,cut.hi,Math.max(y0,cut.top),y1);
  // the thickness of the wall is visible in the doorway: both jambs, and the underside of the lintel
  const jt=Math.min(y1,cut.top);
  if(jt>y0)for(const s of[cut.lo,cut.hi])quad(at(P(s),y0),at(Q(s),y0),at(Q(s),jt),at(P(s),jt),colour,surf);
  if(cut.top>y0&&cut.top<y1)quad(at(P(cut.lo),cut.top),at(P(cut.hi),cut.top),at(Q(cut.hi),cut.top),at(Q(cut.lo),cut.top),colour,surf);
  t=Math.max(t,cut.hi);
 }
 if(t<1)face(t,1,y0,y1);
});
}
function openings(d,h){const L_=d.open||(d.open=layout(d));
const panel=(s,w,y0,y1,out,c,shift=0,surf=7)=>{const q=(x,y)=>at(s.p.clone().addScaledVector(s.u,shift+x*w/2).addScaledVector(s.o,out),y);quad(q(-1,y0),q(1,y0),q(1,y1),q(-1,y1),c,surf)};
if(h>=4.4)L_.windows.forEach(s=>{panel(s,.8,3.35,4.15,.04,'#cbbfa6',0,2);panel(s,.55,3.45,4.05,.07,'#241a12',0,7)})}

function hash01(n){let x=(n*2654435761)>>>0;x^=x>>>16;x=(x*2246822507)>>>0;x^=x>>>13;return (x>>>0)/4294967296;}

function buildCounters(){
  B.forEach((d,n)=>{
    if(!d.uses.includes(5)||!d.front)return;
    const {a,b,o}=d.front;
    const e=b.clone().sub(a),L=e.length();
    if(L<2.0)return;
    const u=e.clone().divideScalar(L);
    const v=new T.Vector2(-u.y,u.x);
    const doors=(d.open||(d.open=layout(d))).doors;
    const cuts=[];
    doors.forEach(dr=>{
      const t=dr.p.clone().sub(a).dot(e)/(L*L);
      if(t<0||t>1)return;
      if(a.clone().addScaledVector(e,t).distanceTo(dr.p)>.12)return;
      const w=Math.min(2.8,dr.room-.2);
      cuts.push([Math.max(0,t-w/(2*L)),Math.min(1,t+w/(2*L))]);
    });
    cuts.sort((x,y)=>x[0]-y[0]);
    const free=[];let pos=0;
    for(const c of cuts){if(c[0]>pos)free.push([pos,c[0]]);pos=Math.max(pos,c[1])}
    if(pos<1)free.push([pos,1]);
    let best=null;
    for(const f of free){const len=(f[1]-f[0])*L;if(!best||len>best.len)best={f,len}}
    if(!best||best.len<1.6)return;
    const cl=Math.min(2.6,best.len-.5);
    if(cl<1.2)return;
    const midT=(best.f[0]+best.f[1])/2;
    const mid=a.clone().addScaledVector(u,midT*L).addScaledVector(o,.38);
    const hw=cl/2;
    const start=P.length/9;
    const label=d.props.GIS_ID||('building #'+n);
    curPart=label+': shop counter';
    wbox(mid,u,hw,.28,0,1.04,'#c9ba98',2);
    wbox(mid,u,hw+.04,.34,1.04,1.10,'#e9e0cc',8);
    const count=3+Math.floor(hash01(n*13+7)*3);
    curPart=label+': shop counter pottery';
    for(let k=0;k<count;k++){
      const hx=hash01(n*97+k*31+3),hz=hash01(n*57+k*17+11),ht=hash01(n*23+k*7+5);
      const du=(k+.5)/count*2-1;
      const px=mid.clone().addScaledVector(u,du*hw*.78).addScaledVector(v,(hz-.5)*.28);
      const kind=Math.floor(ht*3);
      if(kind===0){
        const r=.14+hx*.05;
        const colr=hz<.5?'#b86b4b':'#c89a6b';
        frustum(px,1.10,1.44,r*.55,r,colr,7,false);
        frustum(px,1.44,1.60,r,r*.45,colr,7,true,'#2f241c');
      }else if(kind===1){
        const r=.17+hx*.06;
        const colr=hz<.5?'#a95a3f':'#c08a5a';
        frustum(px,1.10,1.40,r*.65,r,colr,7,false);
        frustum(px,1.40,1.50,r,r*.72,colr,7,true,'#2f241c');
      }else{
        const r=.18+hx*.06;
        const colr=hz<.5?'#d0b089':'#8f7a66';
        frustum(px,1.10,1.22,r*.55,r,colr,7,true,'#3a2a20');
      }
    }
    for(let i=start;i<P.length/9;i++)owner[i]=n;
    for(const du of[-hw*.6,0,hw*.6]){
      const p=mid.clone().addScaledVector(u,du);
      furn.push({x:p.x,z:p.y,r:.28});
    }
  });
}

function build(){
P=[];Col=[];Surf=[];owner=[];Part=[];curPart='';
B.forEach((d,n)=>{const {r,holes,k,q}=d,base=K[k][2];
const H=K[k][3]+(n%4)*.4;d.H=H;
const wallPalette=['#e6d3ac','#d8b98c','#eadfc6','#cf9f78','#dcc8ae','#cfa88a'];
const wall=wallPalette[n%wallPalette.length];
const wallSurf=(k==0||k==1)?2:(n%3==0?1:0);
const roofPalette=['#a9533a','#b96443','#9c4b34','#b05a3e'];
const roof=roofPalette[n%roofPalette.length];
const roofSurf=(n%3==0)?4:3;
const label=(d.props.GIS_ID||('building #'+n));
const band=base,open=k==8||k==1,start=P.length/9;
const lm=byId.get(d.props.GIS_ID);
if(lm){curPart=label+': '+lm.name;d.lm=lm;lm.build(d)}
else if(k==0){
 curPart=label+': temple podium';
 d.cols=[];const col_=p=>{d.cols.push(p);column(p,PODIUM,9-PODIUM)};
 walls(r,0,PODIUM,band,2);cap(r,holes,PODIUM,band,2);
 curPart=label+': temple colonnade';
 const nx=Math.max(3,Math.round(q.a/2)),ny=Math.max(2,Math.round(q.b/2));
 for(let i=0;i<=nx;i++)for(const s of[-.85,.85])col_(q.pt(-.85+1.7*i/nx,s));
 for(let i=1;i<ny;i++)for(const s of[-.85,.85])col_(q.pt(s,-.85+1.7*i/ny));
 curPart=label+': temple roof / pediment';
 const c=[[-.92,-.92],[.92,-.92],[.92,.92],[-.92,.92]].map(p=>q.pt(...p)),e=c.map(p=>at(p,9)),g=[at(q.pt(-.92,0),9+q.b*.45),at(q.pt(.92,0),9+q.b*.45)];
 quad(e[0],e[1],g[1],g[0],roof,roofSurf);quad(e[3],e[2],g[1],g[0],roof,roofSurf);tri(e[0],e[3],g[0],wall,wallSurf);tri(e[1],e[2],g[1],wall,wallSurf);cap(c,[],9,wall,wallSurf);
}else{
 const h=open?(k==8?1.5:2.5):H;
 const doorLayout=(d.open||(d.open=layout(d)));
 if(!open){
  for(let ri=0;ri<([r,...holes]).length;ri++){
   const ring=[r,...holes][ri];
   curPart=label+': walls lower band (ring '+ri+')';
   wallsWithDoors(d,ring,0,Math.min(1,h),band,2,ri);
   curPart=label+': walls upper (ring '+ri+')';
   wallsWithDoors(d,ring,Math.min(1,h),h,wall,wallSurf,ri,undefined,true)
  }
 }
 const fit=q.A&&d.area/q.A>.82&&!holes.length&&q.b>3;
 if(open){curPart=label+': open ground / garden';cap(r,holes,.05,k==8?'#6f8a3a':'#b7a284',6)}
 else if(k==3){curPart=label+': water basin';cap(r,holes,h-.6,'#3f8ea8',7)}
 else if(fit){
  curPart=label+': roof slopes';
  const ring=(s,y)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>at(q.pt(x*(s?1-q.b*(1-s)/q.a:1),z*s),y));
  const bath=k==4&&q.b>5,e=ring(1,h),t=ring(bath?.35:.02,h+(bath?-1:1)*Math.min(q.b*.35,2.5)+(bath?2.4:0));
  e.forEach((p,i)=>quad(p,e[(i+1)%4],t[(i+1)%4],t[i],roof,roofSurf));
  if(bath){
   const water=ring(.35,.16),rim=ring(.35,.72);
   curPart=label+': sunken bath rim';
   water.forEach((p,i)=>quad(p,water[(i+1)%4],rim[(i+1)%4],rim[i],'#d9cfb8',8));
   curPart=label+': sunken bath water';
   quad(...water,'#4e838b',7);
   curPart=label+': sunken bath coping';
   const co=ring(.40,.72),ci=ring(.30,.72);
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(ci[i],ci[j],co[j],co[i],'#e8e0ce',8)}
  }else{curPart=label+': roof ridge';quad(...t,roof,roofSurf)}}
 else{curPart=label+': roof cap';cap(r,holes,h-.3,roof,roofSurf)}
 if(k==1){curPart=label+': public colonnade';d.cols=d.cols||[];const dd=(d.open||(d.open=layout(d))).doors;r.forEach((a,i)=>{const b=r[(i+1)%r.length],l=a.distanceTo(b),m=Math.floor(l/4);for(let j=0;j<m;j++){const p=a.clone().lerp(b,(j+.5)/m);if(dd.some(q=>q.p.distanceTo(p)<(q.width||1.7)/2+.7))continue;d.cols.push(p);column(p,0,6);}if(m)quad(at(a,6),at(b,6),at(b,7),at(a,7),wall,wallSurf)})}
 if(k==8){for(let i=-2;i<=2;i++)for(const s of[-.4,.4]){const p=q.pt(i*.35,s);if(!inside(p,r))continue;
  curPart=label+': tree trunk';treeTrunk(p,.05,1.75,.22,'#6b4a2f');
  curPart=label+': garden trees';const t=at(p,5),c=[[-2,0],[0,-2],[2,0],[0,2]].map(([x,z])=>[p.x+x,1.5,p.y+z]);c.forEach((v,j)=>tri(v,c[(j+1)%4],t,'#47682f',7))}}
 if(d.front&&(d.uses.includes(5)||d.uses.includes(7))){curPart=label+': street awning';const{a,b,o}=d.front,z=o.clone().multiplyScalar(1.6);quad(at(a,3.2),at(b,3.2),at(b.clone().add(z),2.5),at(a.clone().add(z),2.5),d.uses.includes(5)?'#b8442f':'#2f6b5a',7)}
}
const dec=decorators.get(d.props.GIS_ID);if(dec){curPart=label+': '+dec.name;dec.decorate(d)}
if(k!==0&&!d.lm){curPart=label+': windows';openings(d,k==8?1.5:k==1?2.5:H)}
for(let i=start;i<P.length/9;i++)owner[i]=n});
buildCounters();
body=mesh(owner);body.castShadow=true}
const bounds=new T.Box2();
B=BD.map(({props,rings})=>{const u=props.FUNCTION_ESCHEBACH||'';const [r,...holes]=rings.map(V);r.forEach(p=>bounds.expandByPoint(p));
const uses=K.map((k,i)=>u.includes(k[0])?i:-1).filter(i=>i>=0);
let front=null,len=2;const ccw=T.ShapeUtils.area(r)>0;
r.forEach((a,i)=>{const b=r[(i+1)%r.length],d=b.clone().sub(a),l=d.length();if(l<=len)return;const o=new T.Vector2(d.y,-d.x).divideScalar(ccw?l:-l),m=a.clone().add(b).multiplyScalar(.5).addScaledVector(o,2);if(streets.some(s=>inside(m,s))){len=l;front={a,b,o}}});
return{props,u,r,holes,uses,k:uses.length?uses[0]:4,q:box(r),area:Math.abs(T.ShapeUtils.area(r)),front}});
initCard();
const ctx={footprints:()=>B,inside:(...a)=>inside(...a),entrances,data:{vetti:geo[2]},project:pr,T,tri,quad,column,cap,walls,at,nearSeg:(...a)=>nearSeg(...a),part:s=>{const p=curPart;if(s!==undefined)curPart=s;return p}};landmarks.forEach(l=>l.init(ctx));
const t0=performance.now();build();console.info('[pompeii] initial build',Math.round(performance.now()-t0),'ms,',P.length/9,'triangles');
try{console.info('[pompeii] decals',JSON.stringify(addDecals({T,scene:S,renderer:R,B,layout})))}catch(e){console.warn('[pompeii] decals skipped',e)}
// people, dogs and mules: built a moment after the city appears (the walkable network takes a fraction of a second)
let crowd=null;
setTimeout(()=>{try{const doors=[];for(const d of B){if(d.lm||d.k===0||d.k===1||d.k===8||!d.uses.some(u=>u===5||u===6||u===7))continue;for(const dr of(d.open||(d.open=layout(d))).doors)doors.push({p:dr.p,o:dr.o})}
 const t1=performance.now();createCrowd({T,scene:S,streets:SD.map(rs=>rs.map(V)),buildings:BD.map(b=>V(b.rings[0])),doors,inside,focus:{x:me.x,z:me.z}}).then(c=>{crowd=c;console.info('[pompeii] crowd',JSON.stringify(c.stats),Math.round(performance.now()-t1),'ms')}).catch(e=>console.warn('[pompeii] crowd skipped',e))}catch(e){console.warn('[pompeii] crowd skipped',e)}},50);;
const mid=bounds.getCenter(new T.Vector2());
function home(){const s=innerWidth<700?1.5:1;O.target.set(mid.x,0,mid.y);C.position.set(mid.x-150*s,620*s,mid.y+760*s);O.update()}
home();// walking
const EYE=.3+1.83,RADIUS=.45,me={h:0,x:0,z:0,yaw:0,pitch:0},keys=new Set();let walking=true;
B.forEach(d=>{d.bb=new T.Box2().setFromPoints(d.r).expandByScalar(RADIUS);d.edgeGaps=edgeDoorGaps(d,d.r)});
const nearSeg=(p,a,b,gaps=[])=>{const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy||1,rawT=((p.x-a.x)*dx+(p.y-a.y)*dy)/len2,t=Math.max(0,Math.min(1,rawT));if(rawT>=0&&rawT<=1&&gaps.some(([lo,hi])=>t>=lo&&t<=hi))return false;return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)<RADIUS};
const isOpen=d=>d.k===1||d.k===8;
function blocked(x,z){const p=new T.Vector2(x,z);return landmarks.some(l=>l.blocked&&l.blocked(x,z,RADIUS))||furn.some(f=>Math.hypot(f.x-x,f.z-z)<f.r+RADIUS)||B.some(d=>d.cols&&d.cols.some(c=>Math.hypot(c.x-x,c.y-z)<.55+RADIUS))||B.some(d=>d.k!==0&&!isOpen(d)&&!d.lm&&d.bb.containsPoint(p)&&(d.r.some((a,i)=>nearSeg(p,a,d.r[(i+1)%d.r.length],d.edgeGaps[i]))||d.holes.some(h=>h.some((a,i)=>nearSeg(p,a,h[(i+1)%h.length])))))}
function start(){let fallback;for(const d of B.filter(d=>d.k===0).sort((a,b)=>b.area-a.area)){const c=d.q.pt(0,0);
for(let n=0;n<32;n++){const u=new T.Vector2(Math.cos(n*Math.PI/16),Math.sin(n*Math.PI/16)),p=c.clone();let t=0;
while(t<150&&inside(p,d.r))p.copy(c).addScaledVector(u,++t);
let clear=true;for(let s=1;s<=12;s++){p.copy(c).addScaledVector(u,t+s);if(blocked(p.x,p.y))clear=false}
if(!clear)continue;const spot={p:p.clone(),c};if(streets.some(s=>inside(p,s)))return spot;fallback=fallback||spot}}
return fallback||{p:mid,c:mid.clone().add(new T.Vector2(0,-1))}}
function spotFor(d){
  const c=d.q.pt(0,0);let fallback;
  if(d.front){
    const m=d.front.a.clone().add(d.front.b).multiplyScalar(.5);
    for(const dist of [4,6,8,3,10]){
      const p=m.clone().addScaledVector(d.front.o,dist);
      if(!blocked(p.x,p.y))return {p,c:m};
    }
  }
  for(let n=0;n<32;n++){
    const u=new T.Vector2(Math.cos(n*Math.PI/16),Math.sin(n*Math.PI/16)),p=c.clone();let t=0;
    while(t<150&&inside(p,d.r))p.copy(c).addScaledVector(u,++t);
    let clear=true;for(let s=1;s<=6;s++){p.copy(c).addScaledVector(u,t+s);if(blocked(p.x,p.y))clear=false}
    if(!clear)continue;const spot={p:p.clone(),c};
    if(streets.some(s=>inside(p,s)))return spot;
    fallback=fallback||spot;
  }
  return fallback||{p:c,c};
}
const sl=landmarks.find(l=>l.start&&B.some(b=>b.lm===l)),s0=sl?sl.start(B.find(b=>b.lm===sl)):start();me.x=s0.p.x;me.z=s0.p.y;me.yaw=Math.atan2(-(s0.c.x-me.x),-(s0.c.y-me.z));me.pitch=.12;
function shadows(x,z,s){Object.assign(L.shadow.camera,{left:-s,right:s,top:s,bottom:-s});L.shadow.camera.updateProjectionMatrix();L.position.set(x-500,700,z+350);L.target.position.set(x,0,z);L.target.updateMatrixWorld()}
function setMode(w){walking=w;keys.clear();O.enabled=!w;C.near=w?.3:2;C.fov=w?70:45;C.updateProjectionMatrix();
$('mode').textContent=w?'Map view':'Walk';
document.querySelectorAll('.pad').forEach(b=>{b.style.visibility='visible';b.setAttribute('aria-label',w?b.dataset.walkLabel||b.getAttribute('aria-label'):b.dataset.mapLabel||b.getAttribute('aria-label'))});
if(!w){home();shadows(mid.x,mid.y,900)}
$('info').hidden=false;$('info').textContent=w?'W A S D or arrow keys to walk, Shift to run, drag to look. Click the view first if keys do nothing.':'Arrow keys or pad to move the map, drag to turn, scroll or pinch to zoom. Walk returns you to where you were.'}
$('mode').onclick=e=>{e.target.blur();setMode(!walking)};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey)return;if(e.code.startsWith('Arrow'))e.preventDefault();keys.add(e.code)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
const pads=document.querySelectorAll('.pad');
pads.forEach(b=>{
  b.dataset.walkLabel=b.getAttribute('aria-label');
  b.dataset.mapLabel=b.dataset.k==='ArrowLeft'?'Pan left':b.dataset.k==='ArrowRight'?'Pan right':b.dataset.k==='KeyW'?'Pan up':'Pan down';
  const press=e=>{e.preventDefault();keys.add(b.dataset.k)};
  const release=e=>{e.preventDefault();keys.delete(b.dataset.k)};
  b.addEventListener('pointerdown',press,{passive:false});
  b.addEventListener('pointerup',release,{passive:false});
  b.addEventListener('pointercancel',release,{passive:false});
  b.addEventListener('pointerleave',release,{passive:false});
  b.addEventListener('touchstart',press,{passive:false});
  b.addEventListener('touchend',release,{passive:false});
  b.addEventListener('touchcancel',release,{passive:false});
});
const ray=new T.Raycaster(),el=R.domElement;let down,last;
el.onpointerdown=e=>{down=last=[e.clientX,e.clientY];if(walking)el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{if(!walking||!last)return;me.yaw+=(e.clientX-last[0])*.004;me.pitch=Math.max(-1.2,Math.min(1.2,me.pitch+(e.clientY-last[1])*.004));last=[e.clientX,e.clientY]};
el.onpointercancel=()=>down=last=null;
el.onpointerup=e=>{last=null;if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},C);const h=ray.intersectObject(body)[0];if(!h)return;const d=B[owner[h.faceIndex]];const panel=$('info'),doors=doorList(d.props),part=partOf[h.faceIndex]||'(unlabelled part)';panel.hidden=false;
console.log('clicked',d.props.GIS_ID,part,h.point);
panel.textContent=`${d.props.GIS_ID||''} ${d.u||'Use not recorded'}. Part: ${part}. Hit at x=${h.point.x.toFixed(1)}, y=${h.point.y.toFixed(1)}, z=${h.point.z.toFixed(1)}. ${doors.length?'Doors '+doors.join(', ')+'. ':''}Footprint about ${Math.round(d.area)} m². `;
const link=d.props.IMG_Link1;if(/^https?:/.test(link)){const a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener';a.textContent='See photos';a.style.color='inherit';panel.append(a)}
showCard({props:d.props,area:d.area,doors});
if(!walking){if(/^https?:/.test(link))panel.append(' · ');const tp=document.createElement('a');tp.href='#';tp.textContent='Teleport';tp.style.color='inherit';tp.onclick=ev=>{ev.preventDefault();const s=spotFor(d);me.x=s.p.x;me.z=s.p.y;me.yaw=Math.atan2(-(s.c.x-me.x),-(s.c.y-me.z));me.pitch=.1;setMode(true)};panel.append(tp)}};
const key=(...c)=>c.some(k=>keys.has(k))?1:0,clock=new T.Clock();
const mapRight=new T.Vector3(),mapFwd=new T.Vector3();
function panMap(dt){
  const rx=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA');
  const fy=key('ArrowUp','KeyW')-key('ArrowDown','KeyS');
  if(!rx&&!fy)return;
  C.getWorldDirection(mapFwd);
  mapFwd.y=0;
  if(mapFwd.lengthSq()<1e-6)mapFwd.set(0,0,-1);
  else mapFwd.normalize();
  mapRight.crossVectors(mapFwd,C.up).normalize();
  const dist=C.position.distanceTo(O.target);
  const speed=(key('ShiftLeft','ShiftRight')?1.4:.65)*Math.max(120,dist*.7)*dt;
  const dx=(mapRight.x*rx+mapFwd.x*fy)*speed;
  const dz=(mapRight.z*rx+mapFwd.z*fy)*speed;
  O.target.x+=dx;O.target.z+=dz;
  C.position.x+=dx;C.position.z+=dz;
  O.update();
}
function walk(dt){me.yaw+=(key('ArrowLeft')-key('ArrowRight'))*1.8*dt;
let f=key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),r=key('KeyD')-key('KeyA');
if(f||r){const v=(key('ShiftLeft','ShiftRight')?9:3.5)*dt/Math.hypot(f,r),sin=Math.sin(me.yaw),cos=Math.cos(me.yaw),dx=(r*cos-f*sin)*v,dz=(-r*sin-f*cos)*v,n=Math.ceil(Math.hypot(dx,dz)/.2);
for(let i=0;i<n;i++){if(!blocked(me.x+dx/n,me.z))me.x+=dx/n;if(!blocked(me.x,me.z+dz/n))me.z+=dz/n}}
const tp=new T.Vector2(me.x,me.z),up=B.some(d=>d.k===0&&d.bb.containsPoint(tp)&&inside(tp,d.r));me.h+=(Math.max(up?PODIUM:0,...landmarks.map(l=>l.height?l.height(me.x,me.z):0))-me.h)*Math.min(1,dt*8);
C.position.set(me.x,EYE+me.h,me.z);C.rotation.set(me.pitch,me.yaw,0,'YXZ');shadows(me.x,me.z,90)}
S.add(L.target);setMode(true);
function size(){R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}
addEventListener('resize',size);size();

//errorcheck
S.traverse(obj => {
  if (!obj.isMesh) return;
  const g = obj.geometry;
  const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
  const needsUV = mats.some(m => m && (m.map || m.bumpMap || m.normalMap));
  const needsCol = mats.some(m => m && m.vertexColors);
  if (!g?.attributes?.position || (needsUV && !g.attributes.uv) || (needsCol && !g.attributes.color)) {
    console.warn('[bad mesh]', obj.name || obj.type, {
      needsUV, hasUV: !!g?.attributes?.uv,
      needsCol, hasCol: !!g?.attributes?.color,
      isInstanced: !!obj.isInstancedMesh,
      hasInstanceColor: !!obj.instanceColor,
    });
  }
}); 
 
R.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);if(walking)walk(dt);else panMap(dt);if(crowd)crowd.update(dt,walking?me.x:O.target.x,walking?me.z:O.target.z);R.render(S,C)});
})();
