// Large Theatre (VIII.7-2): Semicircular cavea, orchestra, raised stage, backstage yard
// Helpers come from the core through init(ctx); everything else is local to this file.
let T,tri,quad,column,cap,walls,at,part,nearSeg,LM=null;
export const id='VIII.7-2',name='Large Theatre';
export function init(ctx){({T,tri,quad,column,cap,walls,at,part,nearSeg}=ctx)}
export function build(d){LM=d;theatre(d)}
export const blocked=theatreBlocked,height=theatreHeight;
// Large Theatre (VIII.7-2): semicircular cavea facing south, marble orchestra, raised stage with a columned scaenae frons, backstage yard
const TH={O:[118.15,248.89],ang:52.3*Math.PI/180,r0:10,R:28,SW:27,SD:7,SH:1.4,FL:.35,Wg:2.4,gates:[Math.PI/4,3*Math.PI/4]};
function theatre(d){
const {O,ang,r0,R,SW,SD,SH,FL,Wg,gates}=TH,wx=Math.cos(ang),wz=Math.sin(ang),ux=wz,uz=-wx;
const L=(x,y,h)=>[O[0]+ux*x+wx*y,h,O[1]+uz*x+wz*y],Wv=(x,y)=>new T.Vector2(O[0]+ux*x+wx*y,O[1]+uz*x+wz*y);
const loc=p=>({x:(p.x-O[0])*ux+(p.y-O[1])*uz,y:(p.x-O[0])*wx+(p.y-O[1])*wz});
const rects=[],pieces=[];d.theatre=true;d.cols=[];d.th={rects,pieces,L,Wv};
const bx=(x0,x1,y0,y1,h0,h1,col,surf)=>{quad(L(x0,y0,h0),L(x1,y0,h0),L(x1,y0,h1),L(x0,y0,h1),col,surf);quad(L(x0,y1,h0),L(x1,y1,h0),L(x1,y1,h1),L(x0,y1,h1),col,surf);
 quad(L(x0,y0,h0),L(x0,y1,h0),L(x0,y1,h1),L(x0,y0,h1),col,surf);quad(L(x1,y0,h0),L(x1,y1,h0),L(x1,y1,h1),L(x1,y0,h1),col,surf);quad(L(x0,y0,h1),L(x1,y0,h1),L(x1,y1,h1),L(x0,y1,h1),col,surf)};
const solid=(x0,x1,y0,y1,h0,h1,col,surf)=>{bx(x0,x1,y0,y1,h0,h1,col,surf);rects.push([x0,x1,y0,y1])};
const WC='#caa575',E='#e4d9c3';
cap(d.r,[],.3,'#b9a98a',6);
// cavea profile: [s,height], s=0 at the orchestra, s=1 at the outer wall
const TOP=11,CEIL=3,SG=.26,EPS=1e-9,pts=[[0,0],[0,1.3]],go=(s,y)=>pts.push([s,y]);
const flight=(s0,s1,total,n)=>{let y=pts[pts.length-1][1];if(pts[pts.length-1][0]!==s0)go(s0,y);const ds=(s1-s0)/n,dy=total/n;for(let i=0;i<n;i++){go(s0+ds*(i+1),y);y+=dy;go(s0+ds*(i+1),y)}};
flight(0,.22,1.6,4);go(.26,2.9);go(.26,3.9);flight(.26,.58,2.4,8);go(.62,6.3);go(.62,7.2);flight(.62,.86,1.8,5);go(.9,9);go(.9,TOP);go(1,TOP);go(1,0);
const last=pts.length-2,rr=s=>r0+(R-r0)*s,dl=s=>Math.asin(Math.min(.95,Wg/rr(s)));
const PP=(s,phi,y)=>L(rr(s)*Math.cos(phi),-rr(s)*Math.sin(phi),y);
// angular blocks between the two vaulted entrances
const blocks=[[0,gates[0],6],[gates[0],gates[1],12],[gates[1],Math.PI,6]];
const colour=(i,vert,wedge)=>i==0?['#e3dccb',8]:i==last?['#bfae8f',2]:vert?[wedge?'#b3a68c':'#cdbf9f',2]:[wedge?'#c4b99f':'#e3dccb',8];
for(let i=0;i<=last;i++){const p=pts[i],r=pts[i+1],vert=p[0]===r[0],gate=Math.min(p[0],r[0])>=SG-EPS;
 blocks.forEach(([A,Bb,n],bi)=>{for(let j=0;j<n;j++){
  const f=(s,y,jj)=>{const a=A+(bi?dl(s):0),b=Bb-(bi<2?dl(s):0);return PP(s,a+(b-a)*jj/n,y)},[col,surf]=colour(i,vert,j%4==2);
  if(vert)quad(f(p[0],p[1],j),f(p[0],p[1],j+1),f(p[0],r[1],j+1),f(p[0],r[1],j),col,surf);
  else quad(f(p[0],p[1],j),f(p[0],p[1],j+1),f(r[0],p[1],j+1),f(r[0],p[1],j),col,surf);
  if(i==last){const a=f(1,0,j),b=f(1,0,j+1),ex=b[0]-a[0],ez=b[2]-a[2],l=Math.hypot(ex,ez),w=.55*l;if(w<1)continue;
   let nx=ez/l,nz=-ex/l;const mx=(a[0]+b[0])/2-O[0],mz=(a[2]+b[2])/2-O[1];if(nx*mx+nz*mz<0){nx=-nx;nz=-nz}
   const mid=[(a[0]+b[0])/2+nx*.06,(a[2]+b[2])/2+nz*.06],ax=ex/l,az=ez/l,at2=(x,y)=>[mid[0]+ax*x,y,mid[1]+az*x],poly=[at2(-w/2,.4),at2(w/2,.4)];
   for(let k=0;k<=6;k++)poly.push(at2(w/2*Math.cos(Math.PI*k/6),5+w/2*Math.sin(Math.PI*k/6)));
   for(let k=1;k<poly.length-1;k++)tri(poly[0],poly[k],poly[k+1],'#2a2016',7)}}});
 // seating continues above each entrance; the passage runs underneath
 if(gate)for(const g of gates){const e=(s,y,sg)=>PP2(s,g,sg,y),[col,surf]=colour(i,vert,false);
  if(i==last)quad(e(1,CEIL,1),e(1,CEIL,-1),e(1,TOP,-1),e(1,TOP,1),col,surf);
  else if(vert)quad(e(p[0],p[1],1),e(p[0],p[1],-1),e(p[0],r[1],-1),e(p[0],r[1],1),col,surf);
  else quad(e(p[0],p[1],1),e(p[0],p[1],-1),e(r[0],p[1],-1),e(r[0],p[1],1),col,surf)}
 if(!vert&&i!=0)for(const g of gates)for(const sg of[1,-1])quad(PP2(p[0],g,sg,0),PP2(r[0],g,sg,0),PP2(r[0],g,sg,p[1]),PP2(p[0],g,sg,p[1]),'#c9bc9f',2)}
// point on an entrance edge: radius s along the gate direction, offset sg*Wg sideways
function PP2(s,g,sg,y){const r=Math.sqrt(rr(s)**2-Wg**2);return L(r*Math.cos(g)+sg*Wg*Math.sin(g),-r*Math.sin(g)+sg*Wg*Math.cos(g),y)}
for(const g of gates){quad(PP2(0,g,1,.06),PP2(0,g,-1,.06),PP2(1,g,-1,.06),PP2(1,g,1,.06),'#b9a98a',6);quad(PP2(SG,g,1,CEIL),PP2(SG,g,-1,CEIL),PP2(1,g,-1,CEIL),PP2(1,g,1,CEIL),'#a99a80',0)}
// orchestra (marble) and stage
for(let i=0;i<24;i++){const a=Math.PI*i/24,b=Math.PI*(i+1)/24,P0=(t)=>L(r0*Math.cos(t),-r0*Math.sin(t),FL);tri(L(0,0,FL),P0(a),P0(b),'#d8d2c4',8)}
quad(L(-SW,0,SH),L(SW,0,SH),L(SW,SD,SH),L(-SW,SD,SH),'#9b7b52',7);
solid(-SW,-3,-.6,0,FL,SH,'#a8442f',0);solid(3,SW,-.6,0,FL,SH,'#a8442f',0);
for(let i=0;i<4;i++)bx(-3,3,-2.4+.6*i,0,FL,FL+(SH-FL)*(i+1)/4,'#d6cbb2',2);
for(const s of[-1,1])solid(s>0?SW:-SW-1.2,s>0?SW+1.2:-SW,0,SD+1.2,FL,11,WC,1);
const xs=[-SW,-13.2,-10.8,-1.2,1.2,10.8,13.2,SW];
for(let i=0;i<8;i+=2){solid(xs[i],xs[i+1],SD,SD+1.2,FL,SH+6,'#b5452f',0);bx(xs[i],xs[i+1],SD,SD+1.2,SH+6,11,'#d9b98c',0)}
for(const x of[-12,0,12])bx(x-1.2,x+1.2,SD,SD+1.2,SH+3.4,11,'#b5452f',0);
for(let x=-SW+2;x<=SW-2;x+=4.5){const p=Wv(x,SD-.9);d.cols.push(p);column(p,SH,4,'#eee6d5',8);column(p,SH+4.4,3.2,'#eee6d5',8)}
bx(-SW,SW,SD-1.3,SD-.5,SH+4,SH+4.4,E,8);bx(-SW,SW,SD-1.3,SD-.5,SH+7.6,SH+8,E,8);quad(L(-SW,SD-.9,SH+8),L(SW,SD-.9,SH+8),L(SW,SD+1.2,11),L(-SW,SD+1.2,11),'#b96443',3);
// backstage yard: walls around the stage-side edges of the footprint, with two gates
const edges=d.r.map((a,i)=>[a,d.r[(i+1)%d.r.length]]).filter(([a,b])=>Math.min(loc(a).y,loc(b).y)>3).sort((e,f)=>f[0].distanceTo(f[1])-e[0].distanceTo(e[1]));
const gap=new Set(edges.slice(0,2));
for(const ed of edges){const [a,b]=ed,u=b.clone().sub(a).normalize();
 if(gap.has(ed)){const m=a.clone().lerp(b,.5),g0=m.clone().addScaledVector(u,-2.2),g1=m.clone().addScaledVector(u,2.2);
  for(const [s,t] of[[a,g0],[g1,b]]){quad(at(s,.3),at(t,.3),at(t,5),at(s,5),WC,1);pieces.push([s,t])}quad(at(g0,3.4),at(g1,3.4),at(g1,5),at(g0,5),WC,1)}
 else{quad(at(a,.3),at(b,.3),at(b,5),at(a,5),WC,1);pieces.push([a,b])}}
// colonnade along the straight south-east wall of the footprint, parallel to the stage building
const EDGE=32,CY=EDGE-3;for(let x=-24;x<=24;x+=4){const p=Wv(x,CY);d.cols.push(p);column(p,.3,4.6,'#eee6d5',8)}
bx(-24.5,24.5,CY-.5,CY+.5,4.9,5.5,E,8);quad(L(-24.5,CY,5.5),L(24.5,CY,5.5),L(24.5,EDGE,6.5),L(-24.5,EDGE,6.5),'#b96443',3)}
function theatreLocal(x,z){const t=TH,wx=Math.cos(t.ang),wz=Math.sin(t.ang),dx=x-t.O[0],dz=z-t.O[1];return{X:dx*wz+dz*-wx,Y:dx*wx+dz*wz}}
function theatreBlocked(x,z,Rd){const d=LM;if(!d)return false;const t=TH,{X,Y}=theatreLocal(x,z);if(Math.abs(X)>90||Math.abs(Y)>90)return false;
if(d.th.rects.some(r=>X>r[0]-Rd&&X<r[1]+Rd&&Y>r[2]-Rd&&Y<r[3]+Rd))return true;
if(d.th.pieces.some(([a,b])=>nearSeg(new T.Vector2(x,z),a,b)))return true;
const r=Math.hypot(X,Y);if(Y<Rd&&r>t.r0-Rd&&r<t.R+Rd){
 for(const g of t.gates){const gx=Math.cos(g),gy=-Math.sin(g);if(X*gx+Y*gy>0&&Math.abs(X*gy-Y*gx)<t.Wg-Rd)return false}return true}
return false}
function theatreHeight(x,z){const d=LM;if(!d)return 0;const t=TH,{X,Y}=theatreLocal(x,z),top=t.SH-.3;
if(Math.abs(X)<t.SW&&Y>=0&&Y<t.SD)return top;if(Math.abs(X)<3&&Y>-2.4&&Y<0)return top*(Y+2.4)/2.4;return 0}
