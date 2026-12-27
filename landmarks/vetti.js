// House of the Vettii (VI.15-1): outer walls with a door at the vestibule, interior walls from vetti.geojson,
// roofed rooms, an open peristyle garden ringed by columns, and the bath.
// Helpers come from the core through init(ctx); the detailed plan arrives in ctx.data.vetti.
let T,tri,quad,column,cap,walls,at,part,nearSeg,ctx,LM=null;
export const id='VI.15-1',name='House of the Vettii';
export function init(c){({T,tri,quad,column,cap,walls,at,part,nearSeg}=c);ctx=c}
export function build(d){LM=d;vettii(d)}
export function blocked(x,z,R){const v=LM&&LM.vt;if(!v||x<v.bb[0]-R||x>v.bb[2]+R||z<v.bb[1]-R||z>v.bb[3]+R)return false;const p=new T.Vector2(x,z);return v.pieces.some(([a,b])=>nearSeg(p,a,b))}
function vettii(d){
const WH=5.2,EXT='#e3c58f',DADO='#b5452f',IN_='#e8d8b8',E='#e4d9c3';
const V=ctx.data&&ctx.data.vetti,pj=c=>new T.Vector2(...ctx.project(c)),pieces=[];
const of=k=>V?V.features.filter(f=>f.properties.OBJECTID===k):[],ring=f=>f.geometry.coordinates[0].slice(0,-1).map(pj),line=f=>f.geometry.coordinates.map(pj);
const garden=of('garden')[0]&&ring(of('garden')[0]),bath=of('bath')[0]&&ring(of('bath')[0]);
d.vt={pieces,bb:[1e9,1e9,-1e9,-1e9]};d.cols=[];
for(const p of d.r){const b=d.vt.bb;b[0]=Math.min(b[0],p.x);b[1]=Math.min(b[1],p.y);b[2]=Math.max(b[2],p.x);b[3]=Math.max(b[3],p.y)}
// a wall with thickness: two faces, top and both ends
const wallBox=(a,b,t,h0,h1,col,surf)=>{const e=b.clone().sub(a),l=e.length();if(l<.01)return;const nx=-e.y/l*t/2,nz=e.x/l*t/2,p=(v,s,h)=>[v.x+s*nx,h,v.y+s*nz];
 quad(p(a,1,h0),p(b,1,h0),p(b,1,h1),p(a,1,h1),col,surf);quad(p(a,-1,h0),p(b,-1,h0),p(b,-1,h1),p(a,-1,h1),col,surf);quad(p(a,1,h1),p(b,1,h1),p(b,-1,h1),p(a,-1,h1),col,surf);
 quad(p(a,1,h0),p(a,-1,h0),p(a,-1,h1),p(a,1,h1),col,surf);quad(p(b,1,h0),p(b,-1,h0),p(b,-1,h1),p(b,1,h1),col,surf)};
const solid=(a,b,t,hi)=>{wallBox(a,b,t,.3,1.5,DADO,0);wallBox(a,b,t,1.5,hi,EXT,1);pieces.push([a,b])};
const dist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)};
// floors
part('House of the Vettii: floors');
cap(d.r,garden?[garden]:[],.31,'#c9b79a',6);if(garden)cap(garden,[],.32,'#6f8a3a',6);
// door: the vestibule mouth on the east wall, just east of the bath
const vest=of('vestibule').map(line);let gap=null;
if(vest.length>=2){const A=vest[0][0],B=vest[1][0],M=A.clone().lerp(B,.5);let bi=0,bd=1e9;d.r.forEach((a,i)=>{const dd=dist(M,a,d.r[(i+1)%d.r.length]);if(dd<bd){bd=dd;bi=i}});
 const a=d.r[bi],b=d.r[(bi+1)%d.r.length],u=b.clone().sub(a).normalize(),sa=A.clone().sub(a).dot(u),sb=B.clone().sub(a).dot(u),lo=Math.min(sa,sb),hi=Math.max(sa,sb);
 gap={bi,p0:a.clone().addScaledVector(u,lo),p1:a.clone().addScaledVector(u,hi)}}
part('House of the Vettii: outer walls');
d.r.forEach((a,i)=>{const b=d.r[(i+1)%d.r.length];
 if(gap&&gap.bi===i){solid(a,gap.p0,.5,WH);solid(gap.p1,b,.5,WH);wallBox(gap.p0,gap.p1,.5,3.4,WH,EXT,1)}else solid(a,b,.5,WH)});
part('House of the Vettii: interior walls');
for(const f of of('wall')){const l=line(f);for(let i=0;i+1<l.length;i++)solid(l[i],l[i+1],.45,WH)}
part('House of the Vettii: vestibule');
for(const l of vest)for(let i=0;i+1<l.length;i++)solid(l[i],l[i+1],.45,WH);
// peristyle garden: open to the sky, columns instead of walls, carrying a beam under the surrounding roof
if(garden){part('House of the Vettii: peristyle garden');
 garden.forEach((a,i)=>{const b=garden[(i+1)%garden.length],n=Math.max(1,Math.round(a.distanceTo(b)/2.6));
  for(let k=0;k<n;k++){const p=a.clone().lerp(b,k/n);d.cols.push(p);column(p,.32,WH-.5-.32,'#eee6d5',0)}
  wallBox(a,b,.6,WH-.5,WH,E,8)})}
if(bath){part('House of the Vettii: bath');bath.forEach((a,i)=>wallBox(a,bath[(i+1)%bath.length],.4,.3,.7,'#e6e0d2',8));cap(bath,[],.55,'#3f8ea8',7)}
part('House of the Vettii: roof');
cap(d.r,garden?[garden]:[],WH,'#b96443',3)}
