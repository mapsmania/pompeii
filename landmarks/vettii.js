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
cap(d.r,garden?[garden]:[],.31,'#f4ece2',10);
if(garden){const c=garden.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/garden.length),k=3,nrm=(a,b)=>{const e=b.clone().sub(a).normalize(),n=new T.Vector2(-e.y,e.x),m=a.clone().lerp(b,.5);return n.dot(m.clone().sub(c))<0?n.multiplyScalar(-1):n};
 const ring=garden.map((p,i)=>{const n0=nrm(garden[(i+garden.length-1)%garden.length],p),n1=nrm(p,garden[(i+1)%garden.length]);return p.clone().addScaledVector(n0.clone().add(n1),k/(1+n0.dot(n1)))});
 cap(ring,[garden],.313,'#ffffff',11);cap(garden,[],.32,'#6f8a3a',6)}
// door: the vestibule mouth on the east wall, just east of the bath
const vest=of('vestibule').map(line);let gap=null;
if(vest.length>=2){const A=vest[0][0],B=vest[1][0],M=A.clone().lerp(B,.5);let bi=0,bd=1e9;d.r.forEach((a,i)=>{const dd=dist(M,a,d.r[(i+1)%d.r.length]);if(dd<bd){bd=dd;bi=i}});
 const a=d.r[bi],b=d.r[(bi+1)%d.r.length],u=b.clone().sub(a).normalize(),sa=A.clone().sub(a).dot(u),sb=B.clone().sub(a).dot(u),lo=Math.min(sa,sb),hi=Math.max(sa,sb);
 gap={bi,p0:a.clone().addScaledVector(u,lo),p1:a.clone().addScaledVector(u,hi)}}
// atrium: a mosaic floor around the bath (impluvium), laid out along the line from the front door to the bath
let M=null,ax=null,pp=null;
if(vest.length>=2&&bath){M=vest[0][0].clone().lerp(vest[1][0],.5);const bc=bath.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/bath.length);ax=bc.clone().sub(M).normalize();pp=new T.Vector2(-ax.y,ax.x);
 const cA=bc.clone().addScaledVector(ax,.6),R=(sa,sb)=>cA.clone().addScaledVector(ax,sa*4.8).addScaledVector(pp,sb*5.6);cap([R(1,1),R(1,-1),R(-1,-1),R(-1,1)],[],.316,'#ffffff',9)}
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
// the two iron-bound strongboxes (arcae) that flank the way into the atrium
if(M){const obox=(cx,cz,ux,uz,hw,hd,h0,h1,col,surf)=>{const vx=-uz,vz=ux,P=(sa,sb,h)=>[cx+ux*hw*sa+vx*hd*sb,h,cz+uz*hw*sa+vz*hd*sb];
  for(const [a,b,c2,d2] of[[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1],[-1,1,1,1]])quad(P(a,b,h0),P(c2,d2,h0),P(c2,d2,h1),P(a,b,h1),col,surf);quad(P(1,1,h1),P(1,-1,h1),P(-1,-1,h1),P(-1,1,h1),col,surf)};
 for(const s of[1,-1]){part('House of the Vettii: strongbox (arca)');const c=M.clone().addScaledVector(ax,5.5).addScaledVector(pp,3.5*s),ux=pp.x,uz=pp.y,vx=-uz,vz=ux;
  obox(c.x,c.y,ux,uz,.85,.6,.31,.8,'#cdbf9f',2);obox(c.x,c.y,ux,uz,.7,.45,.8,1.55,'#4a3220',7);
  for(const k of[-1,0,1])obox(c.x+ux*k*.45,c.y+uz*k*.45,ux,uz,.05,.48,.8,1.57,'#26262a',7);
  const P=(sa,sb,h)=>[c.x+ux*.7*sa+vx*.45*sb,h,c.y+uz*.7*sa+vz*.45*sb];
  quad(P(1,-1,1.55),P(-1,-1,1.55),P(-1,0,1.78),P(1,0,1.78),'#3a2818',7);quad(P(1,1,1.55),P(-1,1,1.55),P(-1,0,1.78),P(1,0,1.78),'#3a2818',7);
  tri(P(1,-1,1.55),P(1,1,1.55),P(1,0,1.78),'#3a2818',7);tri(P(-1,-1,1.55),P(-1,1,1.55),P(-1,0,1.78),'#3a2818',7);
  obox(c.x-vx*.46*(-1),c.y-vz*.46*(-1),ux,uz,.1,.02,1.1,1.4,'#9c8452',7);
  const q4=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sa,sb])=>new T.Vector2(c.x+ux*.85*sa+vx*.6*sb,c.y+uz*.85*sa+vz*.6*sb));q4.forEach((p,i)=>pieces.push([p,q4[(i+1)%4]]))}}
part('House of the Vettii: roof');
cap(d.r,garden?[garden]:[],WH,'#b96443',3)}
