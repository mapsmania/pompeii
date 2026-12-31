// Macellum (VII.9-21): adds the central rotunda (tholos), where fish was sold, to the generic walled colonnade.
// This module only decorates: the core still builds the walls, colonnade and doorway. See landmarks/index.js.
// From the Wikipedia article: twelve tuff column bases around a dodecagonal space; wooden poles carrying a wooden roof;
// a low marble lip round the inner area; a floor of crushed travertine, marble and mortar; a well (no pool) and a drainage trough.
let T,tri,quad,cap,walls,at,part,inside;
export const id='VII.9-21',name='Macellum';
export function init(c){({T,tri,quad,cap,walls,at,part,inside}=c)}
export function decorate(d){
const segDist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)};
// the middle of the courtyard: the point furthest from every wall
const bb=new T.Box2().setFromPoints(d.r);let best=null;
for(let x=bb.min.x;x<=bb.max.x;x+=1)for(let z=bb.min.y;z<=bb.max.y;z+=1){const p=new T.Vector2(x,z);if(!inside(p,d.r))continue;const m=Math.min(...d.r.map((a,i)=>segDist(p,a,d.r[(i+1)%d.r.length])));if(!best||m>best.m)best={p,m}}
if(!best)return;const c=best.p,R=Math.min(4.2,best.m-1.8);if(R<2.5){console.warn('[pompeii] courtyard too small for the Macellum rotunda');return}
const rot=d.q?Math.atan2(d.q.pt(1,0).y-d.q.pt(0,0).y,d.q.pt(1,0).x-d.q.pt(0,0).x):0,N=12,ang=k=>rot+k*Math.PI*2/N,V=(r,a,o=c)=>new T.Vector2(o.x+r*Math.cos(a),o.y+r*Math.sin(a));
const Ri=R-1.2,FL=.31,MARBLE='#e6e0d2',TUFF='#a89f8c',WOOD='#7a5a3a',WOOD2='#6b4d31';
const wallBox=(a,b,t,h0,h1,col,surf)=>{const e=b.clone().sub(a),l=e.length();if(l<.01)return;const nx=-e.y/l*t/2,nz=e.x/l*t/2,p=(v,s,h)=>[v.x+s*nx,h,v.y+s*nz];
 quad(p(a,1,h0),p(b,1,h0),p(b,1,h1),p(a,1,h1),col,surf);quad(p(a,-1,h0),p(b,-1,h0),p(b,-1,h1),p(a,-1,h1),col,surf);quad(p(a,1,h1),p(b,1,h1),p(b,-1,h1),p(a,-1,h1),col,surf);
 quad(p(a,1,h0),p(a,-1,h0),p(a,-1,h1),p(a,1,h1),col,surf);quad(p(b,1,h0),p(b,-1,h0),p(b,-1,h1),p(b,1,h1),col,surf)};
const ring=(r,n=N,o=0)=>Array.from({length:n},(_,k)=>V(r,rot+o+k*Math.PI*2/n)),poly=r=>ring(r);
d.cols=d.cols||[];
part('Macellum: rotunda floor (crushed stone and mortar)');
cap(poly(Ri),[],FL+.02,'#eadfcf',10);
part('Macellum: rotunda marble lip');
const trough=ang(0)+Math.PI/N; // the drainage trough crosses the lip in the middle of the first side
for(let k=0;k<N;k++){const a=V(Ri,ang(k)),b=V(Ri,ang(k+1));
 if(k===0){const m=a.clone().lerp(b,.5),u=b.clone().sub(a).normalize();wallBox(a,m.clone().addScaledVector(u,-.3),.26,FL,.65,MARBLE,8);wallBox(m.clone().addScaledVector(u,.3),b,.26,FL,.65,MARBLE,8)}else wallBox(a,b,.26,FL,.65,MARBLE,8)}
part('Macellum: rotunda column bases, poles and wooden roof');
for(let k=0;k<N;k++){const p=V(R,ang(k)),sq=(h,hh,w,col)=>{const s=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>new T.Vector2(p.x+Math.cos(ang(k))*w*a-Math.sin(ang(k))*w*b,p.y+Math.sin(ang(k))*w*a+Math.cos(ang(k))*w*b));walls(s,h,hh,col,2);cap(s,[],hh,col,2)};
 sq(FL,.8,.5,TUFF);sq(.8,.95,.4,'#b3aa97');
 const pole=ring(.17,8).map(v=>new T.Vector2(v.x-c.x+p.x,v.y-c.y+p.y));walls(pole,.95,5.4,WOOD,7);cap(pole,[],5.4,WOOD,7);d.cols.push(p)}
for(let k=0;k<N;k++)wallBox(V(R,ang(k)),V(R,ang(k+1)),.28,5.0,5.45,WOOD2,7);
const apex=[c.x,7.6,c.y];for(let k=0;k<N;k++)tri(at(V(R+.7,ang(k)),5.0),at(V(R+.7,ang(k+1)),5.0),apex,k%2?WOOD:WOOD2,7);
part('Macellum: rotunda well and drainage trough');
const well=ring(.75,8);walls(well,FL,1.0,'#b9ad96',2);cap(well,[],1.0,'#b9ad96',2);cap(ring(.5,8),[],1.02,'#14120f',7);d.cols.push(c.clone());
const dir=new T.Vector2(Math.cos(trough),Math.sin(trough)),side=new T.Vector2(-dir.y,dir.x),s0=c.clone().addScaledVector(dir,.8),s1=c.clone().addScaledVector(dir,Ri+1.6);
quad(at(s0.clone().addScaledVector(side,.2),FL+.03),at(s1.clone().addScaledVector(side,.2),FL+.03),at(s1.clone().addScaledVector(side,-.2),FL+.03),at(s0.clone().addScaledVector(side,-.2),FL+.03),'#6e665a',2);

// Recessed trough curbs + darker wet channel
wallBox(
  s0.clone().addScaledVector(side,0.24),
  s1.clone().addScaledVector(side,0.24),
  0.08,FL+0.02,FL+0.14,MARBLE,8
);
wallBox(
  s0.clone().addScaledVector(side,-0.24),
  s1.clone().addScaledVector(side,-0.24),
  0.08,FL+0.02,FL+0.14,MARBLE,8
);
quad(
  at(s0.clone().addScaledVector(side,0.19),FL+0.035),
  at(s1.clone().addScaledVector(side,0.19),FL+0.035),
  at(s1.clone().addScaledVector(side,-0.19),FL+0.035),
  at(s0.clone().addScaledVector(side,-0.19),FL+0.035),
  '#4d4942',2
);

// Fishmonger marble slabs along alternating inner bays (skipping trough bay k === 0)
part('Macellum: fishmonger slabs and roof trim');
for(let k=1;k<N;k+=2){
  const a=V(Ri-0.35,ang(k)),b=V(Ri-0.35,ang(k+1));
  wallBox(a,b,0.42,FL+0.02,FL+0.78,MARBLE,8);
}

// Radial rafters + apex cap under the wooden roof
for(let k=0;k<N;k++){
  const p=V(R+0.55,ang(k));
  const q=V(0.35,ang(k));
  wallBox(q,p,0.10,5.35,5.52,WOOD2,7);
}
cap(ring(0.45,8),[],7.62,TUFF,2);

// Simple timber frame over the well
for(const s of[-0.62,0.62]){
  const post=c.clone().addScaledVector(side,s);
  wallBox(
    post.clone().addScaledVector(dir,-0.06),
    post.clone().addScaledVector(dir,0.06),
    0.12,FL+0.7,2.25,WOOD,7
  );
}
wallBox(
  c.clone().addScaledVector(side,-0.72),
  c.clone().addScaledVector(side,0.72),
  0.12,2.15,2.29,WOOD2,7
);
}
