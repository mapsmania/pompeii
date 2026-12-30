// Street furniture: raised pavements with kerbs, and basalt stepping stones across the mouths of side streets.
// Both are found from the building footprints and the street layer:
//  - a building edge that faces a street gets a raised pavement strip in front of it (edges are joined at corners);
//  - two building corners that line up across a short gap are the two sides of a side-street mouth: stones go between them.
export const STREET={ROAD:.3,PAVE:.5,PAVE_W:1.5,STONE_W:.95,STONE_D:.85};
export function streetFurniture({T,tri,quad,at,inside},streets,buildings,o=STREET){
 const {ROAD,PAVE,PAVE_W:W,STONE_W,STONE_D}=o,V2=(x,z)=>new T.Vector2(x,z),stats={pavementEdges:0,stones:0,crossings:0};
 const S=streets.map(r=>({r:r[0],holes:r.slice(1),bb:new T.Box2().setFromPoints(r[0])}));
 const Bd=buildings.map(r=>({r,bb:new T.Box2().setFromPoints(r).expandByScalar(.1),ccw:T.ShapeUtils.area(r)>0}));
 const inStreet=p=>S.some(q=>q.bb.containsPoint(p)&&inside(p,q.r)&&!q.holes.some(h=>inside(p,h)));
 const inBld=p=>Bd.some(q=>q.bb.containsPoint(p)&&inside(p,q.r));
 // 1. frontage edges
 const fronts=Bd.map(q=>{const r=q.r,n=r.length;return r.map((a,i)=>{const b=r[(i+1)%n],e=b.clone().sub(a),l=e.length();e.divideScalar(l||1);const out=q.ccw?V2(e.y,-e.x):V2(-e.y,e.x),mid=a.clone().lerp(b,.5);
   const face=l>=1.2&&[.8,2,3.5].some(m=>inStreet(mid.clone().addScaledVector(out,m)))&&!inBld(mid.clone().addScaledVector(out,.5));
   let w=0;if(face)for(const t of[W,1,.7]){if(![a,mid,b].every(p=>!inBld(p.clone().addScaledVector(out,t))&&!inBld(p.clone().addScaledVector(out,t*.5)))) continue;w=t;break}
   return{a,b,e,l,out,mid,w}})});
 fronts.forEach((edges,bi)=>{const q=Bd[bi],n=edges.length;
  edges.forEach((c,i)=>{if(!c.w)return;const a2=c.a.clone().addScaledVector(c.out,c.w),b2=c.b.clone().addScaledVector(c.out,c.w),low=inStreet(c.mid.clone().addScaledVector(c.out,c.w+.05))?ROAD:0;
   quad(at(c.a,PAVE),at(c.b,PAVE),at(b2,PAVE),at(a2,PAVE),'#b3aa96',2);quad(at(a2,low),at(b2,low),at(b2,PAVE),at(a2,PAVE),'#cbc1aa',2);stats.pavementEdges++;
   // outside corner between this edge and the next frontage edge: fill the wedge
   const d=edges[(i+1)%n];if(d.w){const turn=c.e.x*d.e.y-c.e.y*d.e.x;if((turn>0)!==q.ccw){const p=c.b;tri(at(p,PAVE),at(p.clone().addScaledVector(c.out,c.w),PAVE),at(p.clone().addScaledVector(d.out,d.w),PAVE),'#b3aa96',2)}}})});
 // 2. corners: both edges at the vertex face a street, and the corner is roughly square
 const corners=[];
 fronts.forEach((edges,bi)=>{const n=edges.length;edges.forEach((d,i)=>{const c=edges[(i+n-1)%n];if(!c.w||!d.w)return;const dot=-c.e.dot(d.e);if(Math.abs(dot)>.5)return;corners.push({p:c.b,e1:c.e.clone().multiplyScalar(-1),e2:d.e.clone(),bi})})});
 // 3. pairs of corners facing each other across a short gap along a shared frontage line
 const used=new Set();
 for(const c1 of corners){let best=null;
  for(const c2 of corners){if(c2===c1||c2.bi===c1.bi)continue;const v=c2.p.clone().sub(c1.p),L=v.length();if(L<2.6||L>9.5)continue;if(best&&L>=best.L)continue;v.divideScalar(L);
   const par1=[c1.e1,c1.e2].find(e=>Math.abs(e.dot(v))>.87),par2=[c2.e1,c2.e2].find(e=>Math.abs(e.dot(v))>.87);if(!par1||!par2)continue;
   const side1=c1.e1===par1?c1.e2:c1.e1,side2=c2.e1===par2?c2.e2:c2.e1;if(side1.dot(side2)<.5)continue;           // both side-street frontages run the same way
   if(![.2,.4,.5,.6,.8].every(t=>{const p=c1.p.clone().lerp(c2.p,t);return !inBld(p)&&inStreet(p)}))continue;best={c2,L,v,side:side1}}
  if(!best)continue;const key=[c1.p.x.toFixed(1),c1.p.y.toFixed(1),best.c2.p.x.toFixed(1),best.c2.p.y.toFixed(1)],rk=[key[2],key[3],key[0],key[1]].join();if(used.has(key.join())||used.has(rk))continue;used.add(key.join());
  stats.crossings++;crossing(c1.p,best.c2.p,best.v,best.L,best.side.clone().multiplyScalar(-1))}
 // basalt blocks along the pavement line, flush with the pavement so people cross dry-footed and cart wheels run between them
 function crossing(p,q,e,L,towardMain){const shift=W/2,P=p.clone().addScaledVector(towardMain,shift),ni=towardMain;
  let k=Math.max(2,Math.min(5,Math.round(L/2.4)));while(k>2&&(L-STONE_W*k)/(k+1)<.7)k--;const gap=(L-STONE_W*k)/(k+1);if(gap<.5)return;
  for(let i=0;i<k;i++){const t=gap*(i+1)+STONE_W*i+STONE_W/2,m=P.clone().addScaledVector(e,t),u=e.clone().multiplyScalar(STONE_W/2),v=ni.clone().multiplyScalar(STONE_D/2),ch=.06;
   const C=(su,sv,s=0)=>m.clone().addScaledVector(u,su*(1-s*2/STONE_W)).addScaledVector(v,sv*(1-s*2/STONE_D)),ring=[[1,1],[1,-1],[-1,-1],[-1,1]];
   ring.forEach(([a,b],j)=>{const [c2,d2]=ring[(j+1)%4];quad(at(C(a,b),ROAD),at(C(c2,d2),ROAD),at(C(c2,d2),PAVE-ch),at(C(a,b),PAVE-ch),'#3f3d3b',5);quad(at(C(a,b),PAVE-ch),at(C(c2,d2),PAVE-ch),at(C(c2,d2,ch),PAVE),at(C(a,b,ch),PAVE),'#4a4846',5)});
   quad(at(C(1,1,ch),PAVE),at(C(1,-1,ch),PAVE),at(C(-1,-1,ch),PAVE),at(C(-1,1,ch),PAVE),'#4f4d4a',5);stats.stones++}}
 return stats}
