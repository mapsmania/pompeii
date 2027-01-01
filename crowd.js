// People, dogs and mules: a few dozen walkers drawn with instancing.
// Improved rounded procedural geometry for Roman citizens and dogs.
// Original street network, routing, animation and recycling retained.

export const CROWD={
 men:34,women:16,dogs:12,mules:0,
 grid:1.6,recycle:230,spawnMin:60,spawnMax:170
};

const rngOf=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+1013904223>>>0)/4294967296;


// =====================================================
// GEOMETRY KIT
// =====================================================

function kit(T){
 const mk=()=>({p:[],n:[],c:[]});
 const col=new T.Color();

 const tri=(g,a,b,c,n,hex)=>{
  col.set(hex);
  for(const v of[a,b,c]){
   g.p.push(...v);
   g.n.push(...n);
   g.c.push(col.r,col.g,col.b);
  }
 };

 const quad=(g,a,b,c,d,n,hex)=>{
  tri(g,a,b,c,n,hex);
  tri(g,a,c,d,n,hex);
 };

 // Ellipsoid: rounded heads, bodies, shoulders, hands and muzzles.
 const ball=(g,rx,ry,rz,x,y,z,hex,segments=12,rings=8)=>{
  const q=new T.SphereGeometry(1,segments,rings).toNonIndexed();
  const p=q.attributes.position;
  const n=q.attributes.normal;
  col.set(hex);

  for(let i=0;i<p.count;i++){
   const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);

   g.p.push(
    x+p.getX(i)*rx,
    y+p.getY(i)*ry,
    z+p.getZ(i)*rz
   );

   const vx=nx/rx,vy=ny/ry,vz=nz/rz;
   const len=Math.hypot(vx,vy,vz)||1;

   g.n.push(vx/len,vy/len,vz/len);
   g.c.push(col.r,col.g,col.b);
  }

  q.dispose();
 };

 // Tapered cylinder with closed ends.
 const cylinder=(g,rb,rt,h,x,y,z,hex,sides=12)=>{
  for(let i=0;i<sides;i++){
   const a=i/sides*Math.PI*2;
   const b=(i+1)/sides*Math.PI*2;

   const p0=[x+Math.sin(a)*rb,y,z+Math.cos(a)*rb];
   const p1=[x+Math.sin(b)*rb,y,z+Math.cos(b)*rb];
   const p2=[x+Math.sin(b)*rt,y+h,z+Math.cos(b)*rt];
   const p3=[x+Math.sin(a)*rt,y+h,z+Math.cos(a)*rt];

   const m=(a+b)/2;
   const normal=[Math.sin(m),(rb-rt)/h,Math.cos(m)];
   const nl=Math.hypot(...normal);
   const nn=normal.map(v=>v/nl);

   quad(g,p0,p1,p2,p3,nn,hex);

   // Bottom and top caps.
   tri(g,[x,y,z],p1,p0,[0,-1,0],hex);
   tri(g,[x,y+h,z],p3,p2,[0,1,0],hex);
  }
 };

 // Original box helper retained.
 const box=(g,w,h,d,x,y,z,hex)=>{
  const X=w/2,Z=d/2;
  const v=(sx,yy,sz)=>[x+sx*X,y+yy,z+sz*Z];

  quad(g,v(-1,0,1),v(1,0,1),v(1,h,1),v(-1,h,1),[0,0,1],hex);
  quad(g,v(1,0,-1),v(-1,0,-1),v(-1,h,-1),v(1,h,-1),[0,0,-1],hex);
  quad(g,v(1,0,1),v(1,0,-1),v(1,h,-1),v(1,h,1),[1,0,0],hex);
  quad(g,v(-1,0,-1),v(-1,0,1),v(-1,h,1),v(-1,h,-1),[-1,0,0],hex);
  quad(g,v(-1,h,1),v(1,h,1),v(1,h,-1),v(-1,h,-1),[0,1,0],hex);
 };

 // Original tapered polygon helper.
 const prism=(g,sides,rb,rt,h,x,y,z,hex)=>{
  for(let i=0;i<sides;i++){
   const a=i/sides*6.2832;
   const b=(i+1)/sides*6.2832;
   const m=(a+b)/2;

   const P=(r,t,yy)=>[
    x+Math.sin(t)*r,
    y+yy,
    z+Math.cos(t)*r
   ];

   quad(
    g,P(rb,a,0),P(rb,b,0),
    P(rt,b,h),P(rt,a,h),
    [Math.sin(m),.3,Math.cos(m)],hex
   );

   tri(g,P(rt,a,h),P(rt,b,h),[x,y+h,z],[0,1,0],hex);
  }
 };

 const geo=g=>{
  const o=new T.BufferGeometry();
  o.setAttribute('position',new T.Float32BufferAttribute(g.p,3));
  o.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));
  o.setAttribute('color',new T.Float32BufferAttribute(g.c,3));
  return o;
 };

 return{mk,box,prism,ball,cylinder,geo};
}


// =====================================================
// CHARACTER MODELS
// =====================================================

function species(T){
 const {mk,box,prism,ball,cylinder,geo}=kit(T);
 const SKIN='#ffffff';
 const HAIR='#ffffff';
 const LEG='#a97958';
 const defs={};


 // -----------------------------------------------------
 // MEN: Roman tunics, belts, hair and sandals
 // -----------------------------------------------------

 {
  const t=mk(),s=mk(),h=mk();

  // Tunic with a flared hem.
  prism(t,16,.265,.205,.76,0,.78,0,'#ffffff');

  // Shoulders and upper torso.
  ball(t,.235,.17,.20,0,1.48,0,'#ffffff',12,8);
  ball(t,.145,.13,.15,-.235,1.45,0,'#ffffff');
  ball(t,.145,.13,.15,.235,1.45,0,'#ffffff');

  // Belt.
  cylinder(t,.268,.215,.065,0,.96,0,'#6c4930',16);
  box(t,.075,.075,.035,0,1.0,.24,'#d3ae65');

  // Neck and head.
  cylinder(s,.085,.085,.12,0,1.48,0,SKIN,12);
  ball(s,.145,.185,.135,0,1.68,0,SKIN,16,12);

  // Nose and ears.
  ball(s,.035,.055,.055,0,1.66,.137,SKIN,8,6);
  ball(s,.035,.055,.035,-.15,1.68,0,SKIN,8,6);
  ball(s,.035,.055,.035,.15,1.68,0,SKIN,8,6);

  // Hair cap and back of head.
  ball(h,.15,.105,.14,0,1.78,-.015,HAIR,14,8);
  ball(h,.145,.10,.14,0,1.71,-.105,HAIR,12,8);

  // Arms and hands.
  cylinder(s,.065,.052,.40,-.30,1.0,0,SKIN,10);
  cylinder(s,.065,.052,.40,.30,1.0,0,SKIN,10);
  ball(s,.065,.07,.065,-.30,.98,0,SKIN,8,6);
  ball(s,.065,.07,.065,.30,.98,0,SKIN,8,6);

  // Articulated legs: thighs pivot at the hips and calves at the knees.
  const upper=mk(),lower=mk();

  // Thigh, tapering towards the knee.
  cylinder(upper,.071,.095,.40,0,-.40,0,LEG,10);
  ball(upper,.078,.075,.078,0,-.40,0,LEG,10,8);

  // Calf and sandal; the rounded knee joint is on the thigh mesh.
  cylinder(lower,.055,.071,.36,0,-.36,0,LEG,10);
  ball(lower,.085,.045,.13,0,-.36,.045,'#59402e',10,6);

  defs.man={
   scale:[.94,1.06],
   speed:1.25,
   parts:[
    {geo:geo(t),tint:true,color:'tint'},
    {geo:geo(s),tint:true,color:'skin'},
    {geo:geo(h),tint:true,color:'hair'}
   ],
   leg:{
    upperGeo:geo(upper),
    lowerGeo:geo(lower),
    at:[[-.09,.8,0,0],[.09,.8,0,Math.PI]],
    amp:.55,
    kneeAmp:.82
   },
   bob:.025,
   tints:[
    '#b9a078','#a65b49','#d2c4a5','#75604c','#8b9a9a',
    '#71816b','#c19a68','#9a8170','#b7aa91','#8e5546'
   ],
   skins:[
    '#e0b995','#c99570','#b98260','#a96f50','#925f46','#794d3c','#d0a17d'
   ],
   hairs:[
    '#211c19','#38271f','#59402e','#75452e','#493126'
   ]
  };
 }


 // -----------------------------------------------------
 // WOMEN: flowing stolas, shoulder draping and hairstyles
 // -----------------------------------------------------

 {
  const t=mk(),s=mk(),h=mk();

  // Long dress with flared hem.
  prism(t,20,.40,.19,1.04,0,.31,0,'#ffffff');

  // Upper torso and shoulders.
  ball(t,.215,.16,.19,0,1.35,0,'#ffffff',14,8);
  ball(t,.245,.105,.205,0,1.40,-.015,'#ffffff',14,8);

  // Waist belt and decorative hem.
  cylinder(t,.215,.205,.055,0,1.03,0,'#ffffff',16);
  cylinder(t,.405,.40,.045,0,.32,0,'#ffffff',20);

  // Draped shoulder cloth.
  ball(t,.245,.10,.23,0,1.37,-.035,'#ffffff',12,8);

  // Neck and face.
  cylinder(s,.075,.075,.11,0,1.34,0,SKIN,12);
  ball(s,.13,.17,.125,0,1.55,0,SKIN,16,12);

  // Nose and ears.
  ball(s,.03,.045,.045,0,1.54,.12,SKIN,8,6);
  ball(s,.03,.05,.03,-.13,1.55,0,SKIN,8,6);
  ball(s,.03,.05,.03,.13,1.55,0,SKIN,8,6);

  // Hair, including gathered hair at the back.
  ball(h,.14,.12,.14,0,1.65,-.025,HAIR,14,8);
  ball(h,.135,.10,.12,0,1.57,-.105,HAIR,12,8);
  ball(h,.075,.075,.08,0,1.69,-.10,HAIR,10,6);

  // Arms and hands.
  cylinder(s,.052,.045,.39,-.25,.91,0,SKIN,10);
  cylinder(s,.052,.045,.39,.25,.91,0,SKIN,10);
  ball(s,.055,.06,.055,-.25,.89,0,SKIN,8,6);
  ball(s,.055,.06,.055,.25,.89,0,SKIN,8,6);

  // Legs and sandals.
  const l=mk();
  cylinder(l,.052,.06,.34,0,-.34,0,LEG,10);
  ball(l,.065,.045,.12,0,-.34,.04,'#49372a',10,6);

  defs.woman={
   scale:[.92,1.04],
   speed:1.08,
   parts:[
    {geo:geo(t),tint:true,color:'tint'},
    {geo:geo(s),tint:true,color:'skin'},
    {geo:geo(h),tint:true,color:'hair'}
   ],
   leg:{
    geo:geo(l),
    at:[[-.08,.34,0,0],[.08,.34,0,Math.PI]],
    amp:.36
   },
   bob:.018,
   tints:[
    '#cbbd9d','#a65b49','#b99b70','#88728d','#ded2b8',
    '#71816b','#a77c59','#9a6656','#89999a','#b4a184'
   ],
   skins:[
    '#e0b995','#c99570','#b98260','#a96f50','#925f46','#794d3c','#d0a17d'
   ],
   hairs:[
    '#211c19','#38271f','#59402e','#75452e','#493126'
   ]
  };
 }


 // -----------------------------------------------------
 // DOGS: rounded bodies, muzzles, ears and tails
 // -----------------------------------------------------

 {
  const b=mk();

  // Main body and chest.
  ball(b,.20,.20,.36,0,.55,0,'#ffffff',14,10);
  ball(b,.17,.19,.20,0,.56,.27,'#ffffff',12,8);

  // Neck and head.
  ball(b,.14,.15,.16,0,.68,.34,'#ffffff',12,8);
  ball(b,.145,.145,.15,0,.76,.48,'#ffffff',14,10);

  // Muzzle and nose.
  ball(b,.095,.075,.11,0,.70,.59,'#ffffff',12,8);
  ball(b,.045,.035,.035,0,.72,.69,'#ffffff',8,6);

  // Ears.
  ball(b,.065,.105,.07,-.12,.86,.45,'#ffffff',10,8);
  ball(b,.065,.105,.07,.12,.86,.45,'#ffffff',10,8);

  // Tail.
  ball(b,.055,.15,.065,0,.75,-.35,'#ffffff',10,8);

  // Four animated legs.
  const l=mk();
  cylinder(l,.045,.055,.30,0,-.30,0,'#9a8a78',10);
  ball(l,.06,.045,.085,0,-.30,.025,'#9a8a78',8,6);

  defs.dog={
   scale:[.85,1.15],
   speed:1.8,
   parts:[{geo:geo(b),tint:true}],
   leg:{
    geo:geo(l),
    at:[
     [-.13,.34,.23,0],
     [.13,.34,.23,Math.PI],
     [-.13,.34,-.23,Math.PI],
     [.13,.34,-.23,0]
    ],
    amp:.7
   },
   bob:.02,
   tints:[
    '#d9b27c','#8a5a34','#3a3430',
    '#c9c1b4','#a8763e'
   ]
  };
 }

 return defs;
}


// =====================================================
// WALKABLE STREET NETWORK
// =====================================================

async function network(T,streets,buildings,inside,G,rnd){
 let tick=performance.now();

 const breathe=async()=>{
  if(performance.now()-tick>10){
   await new Promise(r=>setTimeout(r));
   tick=performance.now();
  }
 };

 const CELL=40;
 const P=new T.Vector2();
 const cellKey=(i,j)=>i*100003+j;

 const index=(items,pad)=>{
  const m=new Map();

  items.forEach((q,n)=>{
   const lo=q.bb.min,hi=q.bb.max;

   for(let a=Math.floor((lo.x-pad)/CELL);a<=Math.floor((hi.x+pad)/CELL);a++)
    for(let b=Math.floor((lo.y-pad)/CELL);b<=Math.floor((hi.y+pad)/CELL);b++){
     const k=cellKey(a,b);
     (m.get(k)||m.set(k,[]).get(k)).push(n);
    }
  });

  return(x,z)=>m.get(cellKey(Math.floor(x/CELL),Math.floor(z/CELL)))||[];
 };

 const S=streets.map(r=>({
  r:r[0],
  holes:r.slice(1),
  bb:new T.Box2().setFromPoints(r[0])
 }));

 const Bd=buildings.map(r=>({
  r,
  bb:new T.Box2().setFromPoints(r)
 }));

 const nearS=index(S,5);
 const nearB=index(Bd,2);

 const segDist=(px,pz,a,b)=>{
  const dx=b.x-a.x,dz=b.y-a.y;
  const t=Math.max(0,Math.min(1,
   ((px-a.x)*dx+(pz-a.y)*dz)/(dx*dx+dz*dz||1)
  ));
  return Math.hypot(px-a.x-t*dx,pz-a.y-t*dz);
 };

 const inBld=(x,z)=>{
  P.set(x,z);
  for(const n of nearB(x,z)){
   const q=Bd[n];
   if(q.bb.containsPoint(P)&&inside(P,q.r))return true;
  }
  return false;
 };

 const ring=(x,z,r)=>{
  for(let k=0;k<8;k++){
   const a=k*.7854;
   if(inBld(x+Math.cos(a)*r,z+Math.sin(a)*r))return true;
  }
  return false;
 };

 const streetInfo=(x,z)=>{
  P.set(x,z);
  let best=null;

  for(const n of nearS(x,z)){
   const q=S[n];
   let inn=q.bb.containsPoint(P)&&inside(P,q.r)&&
    !q.holes.some(h=>inside(P,h));

   let d=1e9;

   if(inn||q.bb.distanceToPoint(P)<5){
    for(let k=0;k<q.r.length;k++){
     d=Math.min(d,segDist(x,z,q.r[k],q.r[(k+1)%q.r.length]));
    }
   }

   if(inn)return{inn:true,d,q};

   if(d<4.5&&(!best||d<best.d)){
    best={inn:false,d,q};
   }
  }

  return best;
 };

 const all=new T.Box2();

 S.forEach(q=>{
  all.expandByPoint(q.bb.min);
  all.expandByPoint(q.bb.max);
 });

 const nx=Math.ceil((all.max.x-all.min.x)/G)+1;
 const nz=Math.ceil((all.max.y-all.min.y)/G)+1;

 const id=new Int32Array(nx*nz).fill(-1);
 const X=[],Z=[],Y=[];

 for(let j=0;j<nz;j++){
  await breathe();

  for(let i=0;i<nx;i++){
   const x=all.min.x+i*G;
   const z=all.min.y+j*G;

   if(inBld(x,z))continue;

   const si=streetInfo(x,z);
   if(!si)continue;

   const big=
    si.q.bb.max.x-si.q.bb.min.x>25&&
    si.q.bb.max.y-si.q.bb.min.y>25;

   if(si.inn&&big&&si.d>7.5)continue;

   if(ring(x,z,.9))continue;

   id[j*nx+i]=X.length;
   X.push(x);
   Z.push(z);
   Y.push(ring(x,z,1.6)?.5:.3);
  }
 }

 const N=X.length;
 const adj=Array.from({length:N},()=>[]);
 const dirs=[[1,0],[0,1],[1,1],[1,-1]];

 for(let j=0;j<nz;j++){
  await breathe();

  for(let i=0;i<nx;i++){
   const a=id[j*nx+i];
   if(a<0)continue;

   for(const[di,dj]of dirs){
    const ii=i+di,jj=j+dj;

    if(ii<0||ii>=nx||jj<0||jj>=nz)continue;

    const b=id[jj*nx+ii];
    if(b<0)continue;

    const w=Math.hypot(X[a]-X[b],Z[a]-Z[b]);
    adj[a].push([b,w]);
    adj[b].push([a,w]);
   }
  }
 }

 const comp=new Int32Array(N).fill(-1);
 const size=[];

 for(let s=0;s<N;s++){
  if(comp[s]>=0)continue;

  const c=size.length,st=[s];
  comp[s]=c;
  let n=0;

  while(st.length){
   const u=st.pop();
   n++;

   for(const[v]of adj[u]){
    if(comp[v]<0){
     comp[v]=c;
     st.push(v);
    }
   }
  }

  size.push(n);
 }

 const keep=new Uint8Array(N).map((_,i)=>size[comp[i]]>=150?1:0);

 return{
  X,Z,Y,
  adj:adj.map((l,i)=>keep[i]?l.filter(([v])=>keep[v]):[]),
  keep,N
 };
}


// =====================================================
// CROWD SYSTEM
// =====================================================

export async function createCrowd({
 T,scene,streets,buildings,doors=[],
 inside,focus={x:0,z:0},opts=CROWD
}){

 const rnd=rngOf(20261231);
 const net=await network(T,streets,buildings,inside,opts.grid,rnd);
 const{X,Z,Y,adj,keep}=net;
 const defs=species(T);

 const nodes=[];

 for(let i=0;i<net.N;i++){
  if(keep[i]&&adj[i].length)nodes.push(i);
 }

 if(nodes.length<50){
  return{update(){},stats:{nodes:nodes.length}};
 }

 // Spatial buckets.
 const BK=40;
 const bk=new Map();
 const key=(x,z)=>Math.floor(x/BK)*100003+Math.floor(z/BK);

 for(const i of nodes){
  const k=key(X[i],Z[i]);
  (bk.get(k)||bk.set(k,[]).get(k)).push(i);
 }

 const nearNodes=(x,z,r0,r1)=>{
  const out=[];
  const R=Math.ceil(r1/BK);

  for(let a=-R;a<=R;a++)
   for(let b=-R;b<=R;b++){
    const l=bk.get(
     (Math.floor(x/BK)+a)*100003+
     Math.floor(z/BK)+b
    );

    if(l){
     for(const i of l){
      const d=Math.hypot(X[i]-x,Z[i]-z);
      if(d>=r0&&d<=r1)out.push(i);
     }
    }
   }

  return out;
 };

 // Shop fronts.
 const shops=[];

 for(const d of doors){
  const fx=d.p.x+d.o.x*1.3;
  const fz=d.p.y+d.o.y*1.3;
  const c=nearNodes(fx,fz,0,4.5);

  if(!c.length)continue;

  let b=c[0],bd=1e9;

  for(const i of c){
   const dd=Math.hypot(X[i]-fx,Z[i]-fz);

   if(dd<bd){
    bd=dd;
    b=i;
   }
  }

  shops.push({
   node:b,
   face:Math.atan2(d.p.x-X[b],d.p.y-Z[b])
  });
 }

 const shopAt=new Map(shops.map(s=>[s.node,s]));

 // Dijkstra route planning.
 const dist=new Float32Array(net.N);
 const par=new Int32Array(net.N);
 const stamp=new Int32Array(net.N);
 let st=0;

 const plan=(from,min,max,wantShop)=>{
  st++;

  const heap=[[0,from]];
  const cand=[];

  const push=h=>{
   heap.push(h);
   let i=heap.length-1;

   while(i>0){
    const p=(i-1)>>1;
    if(heap[p][0]<=heap[i][0])break;

    [heap[p],heap[i]]=[heap[i],heap[p]];
    i=p;
   }
  };

  const pop=()=>{
   const top=heap[0];
   const last=heap.pop();

   if(heap.length){
    heap[0]=last;
    let i=0;

    for(;;){
     let l=i*2+1,r=l+1,m=i;

     if(l<heap.length&&heap[l][0]<heap[m][0])m=l;
     if(r<heap.length&&heap[r][0]<heap[m][0])m=r;
     if(m===i)break;

     [heap[m],heap[i]]=[heap[i],heap[m]];
     i=m;
    }
   }

   return top;
  };

  stamp[from]=st;
  dist[from]=0;
  par[from]=-1;

  while(heap.length){
   const[d0,u]=pop();

   if(d0>dist[u]+1e-4)continue;
   if(d0>=min)cand.push(u);

   for(const[v,w]of adj[u]){
    const nd=d0+w;
    if(nd>max)continue;

    if(stamp[v]!==st||nd<dist[v]){
     stamp[v]=st;
     dist[v]=nd;
     par[v]=u;
     push([nd,v]);
    }
   }
  }

  let pool=cand;

  if(wantShop){
   const s=cand.filter(i=>shopAt.has(i));
   if(s.length)pool=s;
  }

  if(!pool.length)return null;

  const to=pool[Math.floor(rnd()*pool.length)];
  const path=[];

  for(let v=to;v>=0&&path.length<400;v=par[v]){
   path.push(v);
  }

  return path.reverse();
 };


 // -----------------------------------------------------
 // Instanced meshes
 // -----------------------------------------------------

 const matTint=new T.MeshLambertMaterial({
  vertexColors:true,
  side:T.DoubleSide
 });

 const matPlain=new T.MeshLambertMaterial({
  vertexColors:true,
  side:T.DoubleSide
 });

 const tc=new T.Color();
 const dummy=new T.Object3D();
 const agents=[],meshes=[];

 const plan0={
  man:opts.men,
  woman:opts.women,
  dog:opts.dogs
 };

 for(const[name,count]of Object.entries(plan0)){
  if(!count)continue;

  const df=defs[name];

  const parts=df.parts.map(p=>{
   const m=new T.InstancedMesh(
    p.geo,
    p.tint?matTint:matPlain,
    count
   );

   m.frustumCulled=false;

   if(p.tint){
    m.instanceColor=new T.InstancedBufferAttribute(
     new Float32Array(count*3),3
    );
   }

   scene.add(m);
   return{m,tint:p.tint,color:p.color};
  });

  const nl=df.leg.at.length;
  let lm=null,upperLm=null,lowerLm=null;

  if(df.leg.upperGeo){
   // Two instanced batches for men: thighs and articulated lower legs.
   upperLm=new T.InstancedMesh(df.leg.upperGeo,matPlain,count*nl);
   lowerLm=new T.InstancedMesh(df.leg.lowerGeo,matPlain,count*nl);
   upperLm.frustumCulled=false;
   lowerLm.frustumCulled=false;
   scene.add(upperLm,lowerLm);
  }else{
   lm=new T.InstancedMesh(df.leg.geo,matPlain,count*nl);
   lm.frustumCulled=false;
   scene.add(lm);
  }

  const sp={
   name,df,parts,lm,upperLm,lowerLm,nl,agents:[]
  };

  for(let i=0;i<count;i++){
   const a={
    sp,i,
    x:0,z:0,
    yaw:rnd()*6.28,
    path:null,
    pi:0,
    state:'idle',
    t:rnd()*3,
    face:null,
    lane:0,
    sc:df.scale[0]+rnd()*(df.scale[1]-df.scale[0]),
    ph:rnd()*6.28,
    mv:0,
    tint:df.tints[Math.floor(rnd()*df.tints.length)],
    skin:df.skins?df.skins[Math.floor(rnd()*df.skins.length)]:null,
    hair:df.hairs?df.hairs[Math.floor(rnd()*df.hairs.length)]:null
   };

   sp.agents.push(a);
   agents.push(a);

   for(const p of parts){
 if(!p.tint)continue;

 let colour=a.tint;

 if(p.color==='skin') colour=a.skin;
 if(p.color==='hair') colour=a.hair;

 tc.set(colour);
 tc.offsetHSL(0,0,(rnd()-.5)*.035);

 p.m.setColorAt(i,tc);
}
  }

  parts.forEach(p=>{
   if(p.tint)p.m.instanceColor.needsUpdate=true;
  });

  meshes.push(sp);
 }


 // -----------------------------------------------------
 // Spawn and destination selection
 // -----------------------------------------------------

 const spawn=(a,fx,fz,r0,r1)=>{
  let c=nearNodes(fx,fz,r0,r1);

  if(!c.length)c=nearNodes(fx,fz,0,r1);
  if(!c.length)c=nodes;

  const n=c[Math.floor(rnd()*c.length)];

  a.x=X[n];
  a.z=Z[n];
  a.y=Y[n];
  a.node=n;
  a.path=null;
  a.state='idle';
  a.t=rnd()*4;
  a.face=null;
 };

 const retarget=a=>{
  const isShopper=
   a.sp.name==='man'||a.sp.name==='woman';

  const wantShop=isShopper&&rnd()<.6;

  const path=plan(
   a.node,
   wantShop?25:15,
   wantShop?170:110,
   wantShop
  );

  if(!path||path.length<2){
   a.state='idle';
   a.t=2+rnd()*4;
   return;
  }

  a.path=path;
  a.pi=1;
  a.state='walk';
  a.lane=(rnd()-.5)*.7;

  const sh=shopAt.get(path[path.length-1]);
  a.dest=sh||null;
 };

 agents.forEach(a=>{
  spawn(a,focus.x,focus.z,15,Math.min(opts.spawnMax,130));
 });


 // -----------------------------------------------------
 // Animation update
 // -----------------------------------------------------

 let frame=0;

 function update(dt,fx,fz){
  dt=Math.min(dt,.1);
  frame++;

  for(const a of agents){

   if(
    (frame+a.i)%30===0&&
    Math.hypot(a.x-fx,a.z-fz)>opts.recycle
   ){
    spawn(a,fx,fz,opts.spawnMin,opts.spawnMax);
   }

   const df=a.sp.df;
   a.mv=0;

   if(a.state==='idle'){
    a.t-=dt;

    if(a.dest){
     let d=a.dest.face-a.yaw;
     d=Math.atan2(Math.sin(d),Math.cos(d));
     a.yaw+=d*Math.min(1,dt*3);
    }

    if(a.t<=0)retarget(a);

   }else if(a.state==='walk'){

    const n=a.path[a.pi];
    const pv=a.path[a.pi-1];

    const ex=X[n]-X[pv];
    const ez=Z[n]-Z[pv];
    const el=Math.hypot(ex,ez)||1;

    const tx=X[n]-ez/el*a.lane;
    const tz=Z[n]+ex/el*a.lane;

    const dx=tx-a.x;
    const dz=tz-a.z;
    const d=Math.hypot(dx,dz);
    const step=df.speed*dt;

    if(d<=step+.25){
     a.x=tx;
     a.z=tz;
     a.node=n;
     a.pi++;

     if(a.pi>=a.path.length){
      a.state='idle';
      a.t=a.dest?8+rnd()*22:1+rnd()*4;
      a.path=null;
     }

    }else{
     a.x+=dx/d*step;
     a.z+=dz/d*step;

     let h=Math.atan2(dx,dz)-a.yaw;
     h=Math.atan2(Math.sin(h),Math.cos(h));

     a.yaw+=h*Math.min(1,dt*6);
     a.mv=1;
     a.ph+=dt*df.speed*5.5;
    }
   }

   const sp=a.sp;

   const bob=a.mv?Math.abs(Math.sin(a.ph))*df.bob:0;
   const gy=Y[a.node];

   const y=(a.y+=(gy-a.y)*Math.min(1,dt*4))+bob;

   const c=Math.cos(a.yaw);
   const s=Math.sin(a.yaw);

   // Main body and upper body parts.
   dummy.position.set(a.x,y,a.z);
   dummy.rotation.set(0,a.yaw,0);
   dummy.scale.setScalar(a.sc);
   dummy.updateMatrix();

   for(const p of sp.parts){
    p.m.setMatrixAt(a.i,dummy.matrix);
   }

   // Animated legs. Men have separate hip and knee pivots;
   // women and dogs retain their original single-piece leg animation.
   df.leg.at.forEach(([ox,oy,oz,ph],k)=>{
    const idx=a.i*sp.nl+k;
    const hipAngle=a.mv?Math.sin(a.ph+ph)*df.leg.amp:0;

    if(sp.upperLm){
     // Upper leg pivots at the hip.
     dummy.position.set(
      a.x+(ox*c+oz*s)*a.sc,
      y+oy*a.sc,
      a.z+(-ox*s+oz*c)*a.sc
     );
     dummy.rotation.set(hipAngle,a.yaw,0,'YXZ');
     dummy.scale.setScalar(a.sc);
     dummy.updateMatrix();
     sp.upperLm.setMatrixAt(idx,dummy.matrix);

     // Flex the knee during the forward part of the stride.
     const kneeBend=a.mv
      ?Math.max(0,-Math.sin(a.ph+ph))*df.leg.kneeAmp
      :0;
     const kneeAngle=hipAngle+kneeBend;

     // Locate the knee at the end of the rotated thigh.
     const kneeY=-.40*Math.cos(hipAngle);
     const kneeZ=-.40*Math.sin(hipAngle);
     const localZ=oz+kneeZ;

     dummy.position.set(
      a.x+(ox*c+localZ*s)*a.sc,
      y+(oy+kneeY)*a.sc,
      a.z+(-ox*s+localZ*c)*a.sc
     );
     dummy.rotation.set(kneeAngle,a.yaw,0,'YXZ');
     dummy.scale.setScalar(a.sc);
     dummy.updateMatrix();
     sp.lowerLm.setMatrixAt(idx,dummy.matrix);
    }else{
     dummy.position.set(
      a.x+(ox*c+oz*s)*a.sc,
      y+oy*a.sc,
      a.z+(-ox*s+oz*c)*a.sc
     );
     dummy.rotation.set(hipAngle,a.yaw,0,'YXZ');
     dummy.scale.setScalar(a.sc);
     dummy.updateMatrix();
     sp.lm.setMatrixAt(idx,dummy.matrix);
    }
   });
  }

  for(const sp of meshes){
   for(const p of sp.parts){
    p.m.instanceMatrix.needsUpdate=true;
   }

   if(sp.lm)sp.lm.instanceMatrix.needsUpdate=true;
   if(sp.upperLm){
    sp.upperLm.instanceMatrix.needsUpdate=true;
    sp.lowerLm.instanceMatrix.needsUpdate=true;
   }
  }
 }

 return{
  update,
  stats:{
   nodes:nodes.length,
   shopFronts:shops.length,
   agents:agents.length
  },
  agents,
  debug:{X,Z,nodes}
 };
}
