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

// Doorways for VII.9-21: VII.9.8 (garden/side), VII.9.7 (wide), VII.9.19 (east/south)
const doorways = [
  { name: 'VII.9.8', pos: new T.Vector2(-169.3, 91.8), halfW: 0.95, clearR: 1.8, wide: false },
  { name: 'VII.9.7', pos: new T.Vector2(-186.8, 115.7), halfW: 1.65, clearR: 2.5, wide: true },
  { name: 'VII.9.19', pos: new T.Vector2(-149.4, 120.8), halfW: 1.05, clearR: 1.9, wide: false },
];

const polyCen = d.r.reduce((s, p) => s.add(p), new T.Vector2()).multiplyScalar(1 / d.r.length);

// Project a doorway hit onto the closest perimeter edge of d.r
const projectToEdge = (pt) => {
  let best = { dist: 1e9, edgeIdx: 0, proj: pt.clone(), u: new T.Vector2(1, 0), n: new T.Vector2(0, 1) };
  for (let i = 0; i < d.r.length; i++) {
    const a = d.r[i], b = d.r[(i + 1) % d.r.length];
    const seg = b.clone().sub(a), lenSq = seg.lengthSq();
    if (lenSq < 1e-6) continue;
    const t = Math.max(0, Math.min(1, pt.clone().sub(a).dot(seg) / lenSq));
    const proj = a.clone().addScaledVector(seg, t);
    const dist = pt.distanceTo(proj);
    if (dist < best.dist) {
      const u = seg.clone().normalize();
      let n = new T.Vector2(-u.y, u.x);
      const mid = a.clone().lerp(b, 0.5);
      if (n.dot(polyCen.clone().sub(mid)) < 0) n.negate();
      best = { dist, edgeIdx: i, proj, u, n };
    }
  }
  return best;
};

part('Macellum: doorways (VII.9.8, VII.9.7, VII.9.19)');
for (const door of doorways) {
  const hit = projectToEdge(door.pos);
  const p0 = hit.proj.clone().addScaledVector(hit.u, -door.halfW);
  const p1 = hit.proj.clone().addScaledVector(hit.u, door.halfW);
  const lintelH = door.wide ? 3.85 : 3.35;

  // Threshold & jamb piers (helps break up the core wall even if the core didn't cut an opening)
  wallBox(p0, p1, 0.72, FL, FL + 0.08, MARBLE, 8);
  wallBox(p0, p0.clone().addScaledVector(hit.u, 0.42), 0.76, FL + 0.08, lintelH, TUFF, 2);
  wallBox(p1.clone().addScaledVector(hit.u, -0.42), p1, 0.76, FL + 0.08, lintelH, TUFF, 2);
  wallBox(p0, p1, 0.56, lintelH, 5.2, '#b0623f', 2);

  // Open timber leaves swung inward so sightlines stay readable
  const leafLen = door.halfW - 0.12;
  const ang = 72 * Math.PI / 180;
  const cA = Math.cos(ang), sA = Math.sin(ang);
  for (const [hinge, sign] of [[p0, 1], [p1, -1]]) {
    const dir = hit.u.clone().multiplyScalar(sign * cA).addScaledVector(hit.n, sA).normalize();
    const tip = hinge.clone().addScaledVector(dir, leafLen);
    wallBox(hinge, tip, 0.12, FL + 0.08, lintelH - 0.25, WOOD2, 7);
  }
} 

// Perimeter market stalls along the colonnade bays (zero main.js changes)
part('Macellum: market stalls');
{
  const stallVessel = (p, y0, h, rBot, rMid, rTop, col, segs = 7) => {
    const ring = (r, y) => Array.from({ length: segs }, (_, i) => {
      const a = (i * Math.PI * 2) / segs;
      return new T.Vector2(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
    });
    const b0 = ring(rBot, y0), m0 = ring(rMid, y0 + h * 0.55), t0 = ring(rTop, y0 + h);
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      const q0 = b0[i], q1 = b0[j], q2 = m0[j], q3 = m0[i];
      quad([q0.x, y0, q0.y], [q1.x, y0, q1.y], [q2.x, y0 + h * 0.55, q2.y], [q3.x, y0 + h * 0.55, q3.y], col, 7);
      const r0 = m0[i], r1 = m0[j], r2 = t0[j], r3 = t0[i];
      quad([r0.x, y0 + h * 0.55, r0.y], [r1.x, y0 + h * 0.55, r1.y], [r2.x, y0 + h, r2.y], [r3.x, y0 + h, r3.y], col, 7);
    }
    cap(t0, [], y0 + h, col, 7);
  };

  const terra = '#b86342', bronze = '#9a7f49', awning = '#c79b52', signBg = '#a93b2d';
  let bayIdx = 0;

  for (let i = 0; i < d.r.length; i++) {
    const a = d.r[i], b = d.r[(i + 1) % d.r.length];
    const seg = b.clone().sub(a), len = seg.length();
    if (len < 3.6) continue;

    const u = seg.clone().normalize();
    let n = new T.Vector2(-u.y, u.x);
    const edgeMid = a.clone().lerp(b, 0.5);
    if (!inside(edgeMid.clone().addScaledVector(n, 0.8), d.r)) n.negate();

    const bays = Math.max(1, Math.floor((len - 1.4) / 3.4));
    const step = (len - 1.2) / bays;

    for (let k = 0; k < bays; k++) {
      const s0 = 0.6 + k * step + 0.22;
      const s1 = 0.6 + (k + 1) * step - 0.22;
      if (s1 - s0 < 1.3) continue;

      const p0 = a.clone().addScaledVector(u, s0).addScaledVector(n, 0.65);
      const p1 = a.clone().addScaledVector(u, s1).addScaledVector(n, 0.65);
      const mid = p0.clone().lerp(p1, 0.5);

      // Leave clear aisles around the central tholos
      if (mid.distanceTo(c) < R + 1.55) continue;

      const kind = bayIdx++ % 3;
      const front0 = p0.clone().addScaledVector(n, 0.72);
      const front1 = p1.clone().addScaledVector(n, 0.72);

      // Counter / slab
      wallBox(p0, p1, 0.78, FL + 0.02, FL + 0.84, kind === 0 ? MARBLE : WOOD, kind === 0 ? 8 : 7);
      wallBox(front0, front1, 0.14, FL + 0.84, FL + 0.92, kind === 0 ? MARBLE : WOOD2, 7);

      // Sunshade / awning frame pitched slightly inward
      const shade0 = p0.clone().addScaledVector(n, 1.05);
      const shade1 = p1.clone().addScaledVector(n, 1.05);
      quad(
        at(p0, 3.05), at(p1, 3.05),
        at(shade1, 2.78), at(shade0, 2.78),
        awning, 7
      );

      // Wall-mounted signboard / price plaque
      const signA = a.clone().addScaledVector(u, s0 + 0.25).addScaledVector(n, 0.14);
      const signB = a.clone().addScaledVector(u, s1 - 0.25).addScaledVector(n, 0.14);
      quad(at(signA, 2.15), at(signB, 2.15), at(signB, 2.62), at(signA, 2.62), signBg, 7);

      // Goods on top of the stall
      const count = 3;
      for (let m = 0; m < count; m++) {
        const t = (m + 0.5) / count;
        const gp = p0.clone().lerp(p1, t).addScaledVector(n, 0.12);
        if (kind === 0) {
          stallVessel(gp, FL + 0.84, 0.24, 0.14, 0.18, 0.16, bronze, 6);
        } else if (kind === 1) {
          stallVessel(gp, FL + 0.84, 0.52, 0.14, 0.24, 0.12, terra, 7);
        } else {
          stallVessel(gp, FL + 0.84, 0.28, 0.18, 0.22, 0.20, WOOD2, 6);
        }
      }
    }
  }
}
 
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
