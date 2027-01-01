// People, dogs and mules: a few dozen low-poly walkers drawn with instancing (about 10 draw calls in total).
// They follow a walkable network built from the street polygons (points kept clear of building footprints), walk to
// destinations, and loiter at shop doors. Agents far from the viewer are recycled to somewhere near it, so the crowd
// always surrounds whoever is looking, whichever part of the city that is.
export const CROWD={men:34,women:16,dogs:12,mules:8,grid:1.6,recycle:230,spawnMin:60,spawnMax:170};
const rngOf=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+1013904223>>>0)/4294967296;
// ---------- little geometry kit: flat-shaded boxes and prisms with vertex colours ----------
function kit(T){const mk=()=>({p:[],n:[],c:[]}),col=new T.Color();
 const tri=(g,a,b,c,n,hex)=>{col.set(hex);for(const v of[a,b,c]){g.p.push(...v);g.n.push(...n);g.c.push(col.r,col.g,col.b)}};
 const quad=(g,a,b,c,d,n,hex)=>{tri(g,a,b,c,n,hex);tri(g,a,c,d,n,hex)};
 const box=(g,w,h,d,x,y,z,hex)=>{const X=w/2,Z=d/2,v=(sx,yy,sz)=>[x+sx*X,y+yy,z+sz*Z];
  quad(g,v(-1,0,1),v(1,0,1),v(1,h,1),v(-1,h,1),[0,0,1],hex);quad(g,v(1,0,-1),v(-1,0,-1),v(-1,h,-1),v(1,h,-1),[0,0,-1],hex);
  quad(g,v(1,0,1),v(1,0,-1),v(1,h,-1),v(1,h,1),[1,0,0],hex);quad(g,v(-1,0,-1),v(-1,0,1),v(-1,h,1),v(-1,h,-1),[-1,0,0],hex);quad(g,v(-1,h,1),v(1,h,1),v(1,h,-1),v(-1,h,-1),[0,1,0],hex)};
 const prism=(g,sides,rb,rt,h,x,y,z,hex)=>{for(let i=0;i<sides;i++){const a=i/sides*6.2832,b=(i+1)/sides*6.2832,m=(a+b)/2,P=(r,t,yy)=>[x+Math.sin(t)*r,y+yy,z+Math.cos(t)*r];
   quad(g,P(rb,a,0),P(rb,b,0),P(rt,b,h),P(rt,a,h),[Math.sin(m),.3,Math.cos(m)],hex);tri(g,P(rt,a,h),P(rt,b,h),[x,y+h,z],[0,1,0],hex)}};
 const geo=g=>{const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(g.p,3));o.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));o.setAttribute('color',new T.Float32BufferAttribute(g.c,3));return o};
 return{mk,box,prism,geo}}
// ---------- the four kinds of walker ----------
function species(T){const {mk,box,prism,geo}=kit(T),W='#ffffff',SKIN='#d1a07a',LEG='#c4936c',defs={};
 {const t=mk();prism(t,6,.27,.21,.72,0,.8,0,W);prism(t,6,.285,.275,.07,0,.95,0,'#8a8070');       // man: tunic, belt
  const s=mk();box(s,.2,.2,.22,0,1.52,.01,SKIN);box(s,.1,.08,.1,0,1.5,0,SKIN);box(s,.08,.5,.08,-.3,.98,.04,SKIN);box(s,.08,.5,.08,.3,.98,.04,SKIN);box(s,.22,.07,.24,0,1.7,0,'#4a3a2c');
  const l=mk();box(l,.11,.8,.11,0,-.8,0,LEG);defs.man={scale:[.94,1.06],speed:1.25,parts:[{geo:geo(t),tint:true},{geo:geo(s)}],leg:{geo:geo(l),at:[[-.09,.8,0,0],[.09,.8,0,Math.PI]],amp:.55},bob:.025,tints:['#c9a46a','#b8472f','#e8e0cc','#7d6a4f','#a35b3a','#d8c58a','#6b7a8a','#9a8f7e']}}
 {const t=mk(),sides=16,P=(r,a,y)=>[Math.sin(a)*r,y,Math.cos(a)*r],wc=new T.Color(W);
  const pushV=(v,n)=>{t.p.push(...v);t.n.push(...n);t.c.push(wc.r,wc.g,wc.b)};
  // Solid inner core so pleats can never show gaps or see-through seams
  prism(t,12,.33,.20,1.04,0,.31,0,W);
  for(let i=0;i<sides;i++){const a0=i/sides*6.2832,a1=(i+1)/sides*6.2832,am=(a0+a1)*.5,rB=i%2?.34:.39,rT=i%2?.19:.22,n=[Math.sin(am),.18,Math.cos(am)];
   const p0=P(rB,a0,.31),p1=P(rB,a1,.31),p2=P(rT,a1,1.34),p3=P(rT,a0,1.34);
   for(const v of[p0,p1,p2,p0,p2,p3])pushV(v,n)}
  prism(t,8,.21,.23,.26,0,1.27,0,W);prism(t,12,.24,.24,.07,0,1.26,0,'#6e5844');prism(t,16,.41,.39,.08,0,.30,0,'#5a3a2e');
  const s=mk();
  box(s,.46,.16,.28,.04,1.34,.02,'#8f6b4a');box(s,.16,.62,.24,.22,.76,-.02,'#7d5c3f');
  box(s,.1,.1,.1,0,1.44,0,SKIN);box(s,.18,.21,.2,0,1.56,.01,SKIN);
  box(s,.065,.44,.065,-.27,.92,.04,SKIN);box(s,.065,.44,.065,.27,.92,.04,SKIN);
  box(s,.21,.11,.22,0,1.65,-.01,'#2b211d');box(s,.17,.17,.11,0,1.52,-.14,'#2b211d');
  const l=mk();box(l,.085,.34,.085,0,-.34,0,LEG);box(l,.1,.05,.18,0,-.34,.04,'#3b2d22');
  defs.woman={scale:[.92,1.04],speed:1.08,parts:[{geo:geo(t),tint:true},{geo:geo(s)}],leg:{geo:geo(l),at:[[-.08,.34,0,0],[.08,.34,0,Math.PI]],amp:.36},bob:.018,tints:['#d8c8a8','#a8473a','#c9a46a','#8a6a9a','#e8e0cc','#5f7f6a','#b98a5a']}}
 {const b=mk();box(b,.22,.3,.62,0,.42,0,W);box(b,.17,.17,.2,0,.62,.4,W);box(b,.08,.08,.12,0,.6,.53,'#2a2420');box(b,.05,.1,.05,-.06,.77,.36,W);box(b,.05,.1,.05,.06,.77,.36,W);box(b,.05,.05,.25,0,.62,-.42,W);  // dog
  const l=mk();box(l,.06,.32,.06,0,-.32,0,'#9a8a78');defs.dog={scale:[.85,1.15],speed:1.8,parts:[{geo:geo(b),tint:true}],leg:{geo:geo(l),at:[[-.08,.34,.22,0],[.08,.34,.22,Math.PI],[-.08,.34,-.22,Math.PI],[.08,.34,-.22,0]],amp:.7},bob:.02,tints:['#d9b27c','#8a5a34','#3a3430','#c9c1b4','#a8763e']}}
 {const b=mk();box(b,.55,.62,1.35,0,.8,0,W);box(b,.22,.5,.24,0,1.05,.78,W);box(b,.26,.26,.52,0,1.42,1.05,W);box(b,.07,.2,.07,-.07,1.66,.88,W);box(b,.07,.2,.07,.07,1.66,.88,W);box(b,.08,.08,.5,0,.95,-.85,'#3a3028');  // mule + panniers
  box(b,.28,.45,.7,-.4,.88,-.02,'#8a6a3a');box(b,.28,.45,.7,.4,.88,-.02,'#8a6a3a');box(b,.5,.1,.9,0,1.44,-.05,'#6a4c2c');
  const l=mk();box(l,.11,.8,.11,0,-.8,0,'#9a8f80');defs.mule={scale:[.95,1.08],speed:1.05,parts:[{geo:geo(b),tint:true}],leg:{geo:geo(l),at:[[-.2,.8,.5,0],[.2,.8,.5,Math.PI],[-.2,.8,-.5,Math.PI],[.2,.8,-.5,0]],amp:.5},bob:.03,tints:['#c4b8a4','#a69888','#8c7e70','#d8cebc']}}
 return defs}
// ---------- walkable network ----------
// Walkable = outside the buildings (with a margin), and either on a street polygon or on the pavement within a few metres of one.
async function network(T,streets,buildings,inside,G,rnd){
 let tick=performance.now();const breathe=async()=>{if(performance.now()-tick>10){await new Promise(r=>setTimeout(r));tick=performance.now()}}; // time-slice: never hold the page for more than ~10 ms
 const CELL=40,P=new T.Vector2(),cellKey=(i,j)=>i*100003+j;
 const index=(items,pad)=>{const m=new Map();items.forEach((q,n)=>{const lo=q.bb.min,hi=q.bb.max;for(let a=Math.floor((lo.x-pad)/CELL);a<=Math.floor((hi.x+pad)/CELL);a++)for(let b=Math.floor((lo.y-pad)/CELL);b<=Math.floor((hi.y+pad)/CELL);b++){const k=cellKey(a,b);(m.get(k)||m.set(k,[]).get(k)).push(n)}});return(x,z)=>m.get(cellKey(Math.floor(x/CELL),Math.floor(z/CELL)))||[]};
 const S=streets.map(r=>({r:r[0],holes:r.slice(1),bb:new T.Box2().setFromPoints(r[0])})),Bd=buildings.map(r=>({r,bb:new T.Box2().setFromPoints(r)}));
 const nearS=index(S,5),nearB=index(Bd,2);
 const segDist=(px,pz,a,b)=>{const dx=b.x-a.x,dz=b.y-a.y,t=Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.y)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(px-a.x-t*dx,pz-a.y-t*dz)};
 const inBld=(x,z)=>{P.set(x,z);for(const n of nearB(x,z)){const q=Bd[n];if(q.bb.containsPoint(P)&&inside(P,q.r))return true}return false};
 const ring=(x,z,r)=>{for(let k=0;k<8;k++){const a=k*.7854;if(inBld(x+Math.cos(a)*r,z+Math.sin(a)*r))return true}return false};
 // 0 = not near a street, otherwise the polygon it is in (or near) and how far from its boundary
 const streetInfo=(x,z)=>{P.set(x,z);let best=null;for(const n of nearS(x,z)){const q=S[n];let inn=q.bb.containsPoint(P)&&inside(P,q.r)&&!q.holes.some(h=>inside(P,h)),d=1e9;
   if(inn||q.bb.distanceToPoint(P)<5){for(let k=0;k<q.r.length;k++)d=Math.min(d,segDist(x,z,q.r[k],q.r[(k+1)%q.r.length]))}
   if(inn)return{inn:true,d,q};if(d<4.5&&(!best||d<best.d))best={inn:false,d,q}}return best};
 const all=new T.Box2();S.forEach(q=>{all.expandByPoint(q.bb.min);all.expandByPoint(q.bb.max)});
 const nx=Math.ceil((all.max.x-all.min.x)/G)+1,nz=Math.ceil((all.max.y-all.min.y)/G)+1,id=new Int32Array(nx*nz).fill(-1),X=[],Z=[],Y=[];
 for(let j=0;j<nz;j++){await breathe();for(let i=0;i<nx;i++){const x=all.min.x+i*G,z=all.min.y+j*G;if(inBld(x,z))continue;const si=streetInfo(x,z);if(!si)continue;
  const big=si.q.bb.max.x-si.q.bb.min.x>25&&si.q.bb.max.y-si.q.bb.min.y>25;if(si.inn&&big&&si.d>7.5)continue;   // not the middle of the big unexcavated plates
  if(ring(x,z,.9))continue;id[j*nx+i]=X.length;X.push(x);Z.push(z);Y.push(ring(x,z,1.6)?.5:.3)}}                    // pavement height next to buildings, road height otherwise
 const N=X.length,adj=Array.from({length:N},()=>[]),dirs=[[1,0],[0,1],[1,1],[1,-1]];
 for(let j=0;j<nz;j++){await breathe();for(let i=0;i<nx;i++){const a=id[j*nx+i];if(a<0)continue;for(const [di,dj] of dirs){const ii=i+di,jj=j+dj;if(ii<0||ii>=nx||jj<0||jj>=nz)continue;const b=id[jj*nx+ii];if(b<0)continue;
  const w=Math.hypot(X[a]-X[b],Z[a]-Z[b]);adj[a].push([b,w]);adj[b].push([a,w])}}}
 const comp=new Int32Array(N).fill(-1),size=[];for(let s=0;s<N;s++){if(comp[s]>=0)continue;const c=size.length,st=[s];comp[s]=c;let n=0;while(st.length){const u=st.pop();n++;for(const [v] of adj[u])if(comp[v]<0){comp[v]=c;st.push(v)}}size.push(n)}
 const keep=new Uint8Array(N).map((_,i)=>size[comp[i]]>=150?1:0);
 return{X,Z,Y,adj:adj.map((l,i)=>keep[i]?l.filter(([v])=>keep[v]):[]),keep,N}}
// ---------- the crowd ----------
export async function createCrowd({T,scene,streets,buildings,doors=[],inside,focus={x:0,z:0},opts=CROWD}){
 const rnd=rngOf(20261231),net=await network(T,streets,buildings,inside,opts.grid,rnd),{X,Z,Y,adj,keep}=net,defs=species(T);
 const nodes=[];for(let i=0;i<net.N;i++)if(keep[i]&&adj[i].length)nodes.push(i);
 if(nodes.length<50)return{update(){},stats:{nodes:nodes.length}};
 // spatial buckets (40 m) for "a node near here"
 const BK=40,bk=new Map(),key=(x,z)=>Math.floor(x/BK)*100003+Math.floor(z/BK);for(const i of nodes){const k=key(X[i],Z[i]);(bk.get(k)||bk.set(k,[]).get(k)).push(i)}
 const nearNodes=(x,z,r0,r1)=>{const out=[],R=Math.ceil(r1/BK);for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const l=bk.get((Math.floor(x/BK)+a)*100003+Math.floor(z/BK)+b);if(l)for(const i of l){const d=Math.hypot(X[i]-x,Z[i]-z);if(d>=r0&&d<=r1)out.push(i)}}return out};
 // shop fronts: the node nearest to a point just outside each shop door, and the direction to face
 const shops=[];for(const d of doors){const fx=d.p.x+d.o.x*1.3,fz=d.p.y+d.o.y*1.3,c=nearNodes(fx,fz,0,4.5);if(!c.length)continue;let b=c[0],bd=1e9;for(const i of c){const dd=Math.hypot(X[i]-fx,Z[i]-fz);if(dd<bd){bd=dd;b=i}}shops.push({node:b,face:Math.atan2(d.p.x-X[b],d.p.y-Z[b])})}
 const shopAt=new Map(shops.map(s=>[s.node,s]));
 // Dijkstra limited to a distance, returning candidate destinations and a parent map
 const dist=new Float32Array(net.N),par=new Int32Array(net.N),stamp=new Int32Array(net.N);let st=0;
 const plan=(from,min,max,wantShop)=>{st++;const heap=[[0,from]],cand=[],push=h=>{heap.push(h);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},
   pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let l=i*2+1,r=l+1,m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  stamp[from]=st;dist[from]=0;par[from]=-1;
  while(heap.length){const [d0,u]=pop();if(d0>dist[u]+1e-4)continue;if(d0>=min)cand.push(u);for(const [v,w] of adj[u]){const nd=d0+w;if(nd>max)continue;if(stamp[v]!==st||nd<dist[v]){stamp[v]=st;dist[v]=nd;par[v]=u;push([nd,v])}}}
  let pool=cand;if(wantShop){const s=cand.filter(i=>shopAt.has(i));if(s.length)pool=s}
  if(!pool.length)return null;const to=pool[Math.floor(rnd()*pool.length)],path=[];for(let v=to;v>=0&&path.length<400;v=par[v])path.push(v);return path.reverse()};
 // meshes
 // three.js r128 cannot share one material between instanced meshes with and without per-instance colour (it asks the plain ones for an instanceColor they don't have), so each kind gets its own
 const matTint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),matPlain=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),tc=new T.Color(),dummy=new T.Object3D(),agents=[],meshes=[];
 const plan0={man:opts.men,woman:opts.women,dog:opts.dogs,mule:opts.mules};
 for(const [name,count] of Object.entries(plan0)){const df=defs[name];
  const parts=df.parts.map(p=>{const m=new T.InstancedMesh(p.geo,p.tint?matTint:matPlain,count);m.frustumCulled=false;if(p.tint)m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3);scene.add(m);return{m,tint:p.tint}});
  const nl=df.leg.at.length,lm=new T.InstancedMesh(df.leg.geo,matPlain,count*nl);lm.frustumCulled=false;scene.add(lm);
  const sp={name,df,parts,lm,nl,agents:[]};
  for(let i=0;i<count;i++){const a={sp,i,x:0,z:0,yaw:rnd()*6.28,path:null,pi:0,state:'idle',t:rnd()*3,face:null,lane:0,sc:df.scale[0]+rnd()*(df.scale[1]-df.scale[0]),ph:rnd()*6.28,mv:0,tint:df.tints[Math.floor(rnd()*df.tints.length)]};
   sp.agents.push(a);agents.push(a);tc.set(a.tint).offsetHSL(0,0,(rnd()-.5)*.08);for(const p of parts)if(p.tint)p.m.setColorAt(i,tc)}
  parts.forEach(p=>{if(p.tint)p.m.instanceColor.needsUpdate=true});meshes.push(sp)}
 const spawn=(a,fx,fz,r0,r1)=>{let c=nearNodes(fx,fz,r0,r1);if(!c.length)c=nearNodes(fx,fz,0,r1);if(!c.length)c=nodes;const n=c[Math.floor(rnd()*c.length)];a.x=X[n];a.z=Z[n];a.y=Y[n];a.node=n;a.path=null;a.state='idle';a.t=rnd()*4;a.face=null};
 const retarget=a=>{const isShopper=a.sp.name==='man'||a.sp.name==='woman'||a.sp.name==='mule',wantShop=isShopper&&rnd()<(a.sp.name==='mule'?.35:.6),path=plan(a.node,wantShop?25:15,wantShop?170:110,wantShop);
  if(!path||path.length<2){a.state='idle';a.t=2+rnd()*4;return}a.path=path;a.pi=1;a.state='walk';a.lane=(rnd()-.5)*.7;const sh=shopAt.get(path[path.length-1]);a.dest=sh||null};
 agents.forEach(a=>spawn(a,focus.x,focus.z,15,Math.min(opts.spawnMax,130)));
 let frame=0;
 function update(dt,fx,fz){dt=Math.min(dt,.1);frame++;
  for(const a of agents){
   if((frame+a.i)%30===0&&Math.hypot(a.x-fx,a.z-fz)>opts.recycle)spawn(a,fx,fz,opts.spawnMin,opts.spawnMax);
   const df=a.sp.df;a.mv=0;
   if(a.state==='idle'){a.t-=dt;if(a.dest){let d=a.dest.face-a.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));a.yaw+=d*Math.min(1,dt*3)}if(a.t<=0)retarget(a)}
   else if(a.state==='walk'){const n=a.path[a.pi],pv=a.path[a.pi-1],ex=X[n]-X[pv],ez=Z[n]-Z[pv],el=Math.hypot(ex,ez)||1,tx=X[n]-ez/el*a.lane,tz=Z[n]+ex/el*a.lane,dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz),step=df.speed*dt;
    if(d<=step+.25){a.x=tx;a.z=tz;a.node=n;a.pi++;if(a.pi>=a.path.length){a.state='idle';a.t=a.dest?8+rnd()*22:1+rnd()*4;a.path=null}}
    else{a.x+=dx/d*step;a.z+=dz/d*step;let h=Math.atan2(dx,dz)-a.yaw;h=Math.atan2(Math.sin(h),Math.cos(h));a.yaw+=h*Math.min(1,dt*6);a.mv=1;a.ph+=dt*df.speed*5.5}}
   const sp=a.sp,bob=a.mv?Math.abs(Math.sin(a.ph))*df.bob:0,gy=Y[a.node],y=(a.y+=(gy-a.y)*Math.min(1,dt*4))+bob,c=Math.cos(a.yaw),s=Math.sin(a.yaw);
   dummy.position.set(a.x,y,a.z);dummy.rotation.set(0,a.yaw,0);dummy.scale.setScalar(a.sc);dummy.updateMatrix();for(const p of sp.parts)p.m.setMatrixAt(a.i,dummy.matrix);
   df.leg.at.forEach(([ox,oy,oz,ph],k)=>{dummy.position.set(a.x+(ox*c+oz*s)*a.sc,y-bob+oy*a.sc+bob,a.z+(-ox*s+oz*c)*a.sc);dummy.rotation.set(a.mv?Math.sin(a.ph+ph)*df.leg.amp:0,a.yaw,0,'YXZ');dummy.updateMatrix();sp.lm.setMatrixAt(a.i*sp.nl+k,dummy.matrix)})}
  for(const sp of meshes){for(const p of sp.parts)p.m.instanceMatrix.needsUpdate=true;sp.lm.instanceMatrix.needsUpdate=true}}
 return{update,stats:{nodes:nodes.length,shopFronts:shops.length,agents:agents.length},agents,debug:{X,Z,nodes}}}
