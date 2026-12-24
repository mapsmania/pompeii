// amphitheatre (II.6-1): Oval cavea, sunken-look arena, blind-arcade wall, two gate passages
// Helpers come from the core through init(ctx); everything else is local to this file.
let T,tri,quad,column,cap,walls,at,part,nearSeg,LM=null;
export const id='II.6-1',name='amphitheatre';
export function init(ctx){({T,tri,quad,column,cap,walls,at,part,nearSeg}=ctx)}
export function build(d){LM=d;amphitheatre(d)}
export function blocked(x,z,R){return amphitheatreBlocked(x,z,R)}
function amphitheatre(d){
const q=d.q,AO=q.a*.97,BO=q.b*.97,AA=AO*.5,BA=BO*.34,W=2.6,M=24,TOP=11,CEIL=4.2,EPS=1e-9;
const c=q.pt(0,0),uv=q.pt(1,0).clone().sub(c).normalize(),vv=q.pt(0,1).clone().sub(c).normalize();
d.amph=true;d.ell={c,u:uv,v:vv,AO,BO,AA,BA,W};
const A=s=>AA+(AO-AA)*s,Bf=s=>BA+(BO-BA)*s;
const P2=(s,t,su,sv,y)=>{const x=su*A(s)*Math.cos(t),z=sv*Bf(s)*Math.sin(t);return[c.x+uv.x*x+vv.x*z,y,c.y+uv.y*x+vv.y*z]};
const tg=s=>Math.asin(Math.min(.95,W/Bf(s))),tj=(s,j)=>{const g=tg(s);return g+(Math.PI/2-g)*j/M};
const pts=[[0,0],[0,2.4]],go=(s,y)=>pts.push([s,y]);
const flight=(s0,s1,total,n)=>{let y=pts[pts.length-1][1];if(pts[pts.length-1][0]!==s0)go(s0,y);const ds=(s1-s0)/n,dy=total/n;for(let i=0;i<n;i++){go(s0+ds*(i+1),y);y+=dy;go(s0+ds*(i+1),y)}};
flight(0,.2,2,5);go(.24,4.4);go(.24,5.4);flight(.24,.52,2,8);go(.56,7.4);go(.56,8.4);flight(.56,.88,1.6,6);go(.93,10);go(.93,TOP);go(1,TOP);go(1,0);
const last=pts.length-2,Q=[[1,1],[-1,1],[-1,-1],[1,-1]];
const colour=(i,vert,wedge)=>i==0?['#a8442f',0]:i==last?['#bfae8f',2]:vert?[wedge?'#b3a68c':'#cdbf9f',2]:[wedge?'#b3a68c':'#d9cfb8',0];
part('amphitheatre: cavea (stepped seating)');
for(let i=0;i<=last;i++){const [p,r]=[pts[i],pts[i+1]],vert=p[0]===r[0],gate=Math.max(p[0],r[0])>.2+EPS;
 for(const [su,sv] of Q)for(let j=0;j<M;j++){const f=(s,y,jj)=>P2(s,tj(s,jj),su,sv,y),[col,surf]=colour(i,vert,j%6==0);
  if(vert)quad(f(p[0],p[1],j),f(p[0],p[1],j+1),f(p[0],r[1],j+1),f(p[0],r[1],j),col,surf);
  else quad(f(p[0],p[1],j),f(p[0],p[1],j+1),f(r[0],p[1],j+1),f(r[0],p[1],j),col,surf);
  if(i==last&&j<M){
   const prev=part('amphitheatre: outer wall blind arcade');
   const a=f(1,0,j),b=f(1,0,j+1),ex=b[0]-a[0],ez=b[2]-a[2],l=Math.hypot(ex,ez),w=.55*l;
   if(w>=1){
    let nx=ez/l,nz=-ex/l;const mx=(a[0]+b[0])/2-c.x,mz=(a[2]+b[2])/2-c.y;if(nx*mx+nz*mz<0){nx=-nx;nz=-nz}
    const ux=ex/l,uz=ez/l,mid=[(a[0]+b[0])/2+nx*.06,(a[2]+b[2])/2+nz*.06];
    const at2=(x,y)=>[mid[0]+ux*x,y,mid[1]+uz*x],poly=[at2(-w/2,.4),at2(w/2,.4)];
    for(let k=0;k<=6;k++)poly.push(at2(w/2*Math.cos(Math.PI*k/6),5+w/2*Math.sin(Math.PI*k/6)));
    for(let k=1;k<poly.length-1;k++)tri(poly[0],poly[k],poly[k+1],'#2a2016',7)
   }
   part(prev)}}
 for(const su of[1,-1])if(gate){const prev=part('amphitheatre: gate passage ceiling / upper seating');
  const g=(s,y,sv)=>P2(s,tg(s),su,sv,y),[col,surf]=colour(i,vert,false);
  if(i==last)quad(g(1,CEIL,1),g(1,CEIL,-1),g(1,TOP,-1),g(1,TOP,1),col,surf);
  else if(vert)quad(g(p[0],p[1],1),g(p[0],p[1],-1),g(p[0],r[1],-1),g(p[0],r[1],1),col,surf);
  else quad(g(p[0],p[1],1),g(p[0],p[1],-1),g(r[0],p[1],-1),g(r[0],p[1],1),col,surf);
  part(prev)}
 if(!vert&&i!=0)for(const [su,sv] of Q){const prev=part('amphitheatre: gate passage side wall');
  const e=(s,y)=>P2(s,tg(s),su,sv,y);quad(e(p[0],0),e(r[0],0),e(r[0],p[1]),e(p[0],p[1]),'#c9bc9f',2);part(prev)}}
part('amphitheatre: gate passage floor / ceiling');
for(const su of[1,-1]){const g=(s,y,sv)=>P2(s,tg(s),su,sv,y);
 quad(g(0,.06,1),g(0,.06,-1),g(1,.06,-1),g(1,.06,1),'#cdb585',6);quad(g(.2,CEIL,1),g(.2,CEIL,-1),g(1,CEIL,-1),g(1,CEIL,1),'#a99a80',0)}
part('amphitheatre: arena floor');
const N=96;for(let i=0;i<N;i++){const t0=6.2832*i/N,t1=6.2832*(i+1)/N;tri([c.x,.06,c.y],P2(0,t0,1,1,.06),P2(0,t1,1,1,.06),'#cdb585',6)}}
function amphitheatreBlocked(x,z,R){const d=LM;if(!d)return false;const e=d.ell,dx=x-e.c.x,dz=z-e.c.y,u=dx*e.u.x+dz*e.u.y,v=dx*e.v.x+dz*e.v.y,sq=(a,b,A,Bb)=>(a/A)**2+(b/Bb)**2<1;
return sq(u,v,e.AO,e.BO)&&!sq(u,v,e.AA-R,e.BA-R)&&Math.abs(v)>e.W-R}
