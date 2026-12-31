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
const polyCen=d.r.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/d.r.length);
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
// openings in the outer wall: the main door at the vestibule mouth (east wall) and the taberna gate on the south facade
const vest=of('vestibule').map(line);
const wr=d.r.filter((p,i)=>{const a=d.r[(i+d.r.length-1)%d.r.length],b=d.r[(i+1)%d.r.length],e0=p.clone().sub(a).normalize(),e1=b.clone().sub(p).normalize();return Math.abs(e0.x*e1.y-e0.y*e1.x)>.1});
const edgeOf=P=>{let bi=0,bd=1e9;wr.forEach((a,i)=>{const dd=dist(P,a,wr[(i+1)%wr.length]);if(dd<bd){bd=dd;bi=i}});return bi};
const gaps=[],addGap=(P0,P1,kind)=>{const bi=edgeOf(P0.clone().lerp(P1,.5)),a=wr[bi],u=wr[(bi+1)%wr.length].clone().sub(a).normalize(),s0=P0.clone().sub(a).dot(u),s1=P1.clone().sub(a).dot(u);gaps.push({bi,lo:Math.min(s0,s1),hi:Math.max(s0,s1),kind})};
if(vest.length>=2)addGap(vest[0][0],vest[1][0],'door');
{let P0=null;for(const f of of('wall')){const l=line(f);for(const p of[l[0],l[l.length-1]])if(wr.some((a,i)=>dist(p,a,wr[(i+1)%wr.length])<.3)&&(!P0||p.y>P0.y))P0=p}
 if(P0){const bi=edgeOf(P0),a=wr[bi],b=wr[(bi+1)%wr.length];let u=b.clone().sub(a).normalize();if(u.x<0)u.multiplyScalar(-1);
  const c=P0.clone().addScaledVector(u,5.8),L=a.distanceTo(b),t=c.clone().sub(a).dot(b.clone().sub(a).normalize());if(t+1.7<L-.3&&t-1.7>.3)addGap(c.clone().addScaledVector(u,-1.7),c.clone().addScaledVector(u,1.7),'gate')}}
// the taberna gate: brick piers and lintel, stone threshold, two timber leaves standing open inward
const gate=(p0,p1,u)=>{part('House of the Vettii: south entrance, taberna gate');
 const mid=p0.clone().lerp(p1,.5),cen=d.r.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/d.r.length);let n=new T.Vector2(-u.y,u.x);if(n.dot(cen.clone().sub(mid))<0)n.multiplyScalar(-1);
 wallBox(p0,p1,.5,3.9,WH,'#b0623f',2);wallBox(p0,p1,.7,.31,.37,'#d0c6b0',2);
 wallBox(p0,p0.clone().addScaledVector(u,.55),.7,.3,3.9,'#b0623f',2);wallBox(p1.clone().addScaledVector(u,-.55),p1,.7,.3,3.9,'#b0623f',2);
 const L=p0.distanceTo(p1)/2-.05,c=Math.cos(75*Math.PI/180),s=Math.sin(75*Math.PI/180);
 for(const [h,dir] of[[p0,u.clone().multiplyScalar(c).addScaledVector(n,s)],[p1,u.clone().multiplyScalar(-c).addScaledVector(n,s)]]){const e=h.clone().addScaledVector(dir,L);
  wallBox(h,e,.14,.37,3.6,'#5a3a22',7);for(const y of[.9,2.6])wallBox(h,e,.17,y,y+.14,'#26262a',7);pieces.push([h,e])}};
// atrium: a mosaic floor around the bath (impluvium), laid out along the line from the front door to the bath
let M=null,ax=null,pp=null;
if(vest.length>=2&&bath){M=vest[0][0].clone().lerp(vest[1][0],.5);const bc=bath.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/bath.length);ax=bc.clone().sub(M).normalize();pp=new T.Vector2(-ax.y,ax.x);
 const cA=bc.clone().addScaledVector(ax,.6),R=(sa,sb)=>cA.clone().addScaledVector(ax,sa*4.8).addScaledVector(pp,sb*5.6);cap([R(1,1),R(1,-1),R(-1,-1),R(-1,1)],[],.316,'#ffffff',9)}
part('House of the Vettii: outer walls');
wr.forEach((a,i)=>{const b=wr[(i+1)%wr.length],L=a.distanceTo(b),u=b.clone().sub(a).normalize();let cur=0;
 for(const g of gaps.filter(g=>g.bi===i).sort((x,y)=>x.lo-y.lo)){const p0=a.clone().addScaledVector(u,g.lo),p1=a.clone().addScaledVector(u,g.hi);
  if(g.lo>cur)solid(a.clone().addScaledVector(u,cur),p0,.5,WH);
  if(g.kind==='gate')gate(p0,p1,u);else wallBox(p0,p1,.5,3.4,WH,EXT,1);cur=g.hi}
 if(cur<L)solid(a.clone().addScaledVector(u,cur),b,.5,WH)});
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

// Roman bedroom furnishings: two northwest cubicula
part('House of the Vettii: Roman bedroom furniture');

const wood='#69432b',woodLight='#89603c',mattress='#c9b49a',blanket='#a64d3b',pillow='#e4d5bd',bronze='#a58a52';

const furnitureBox=(c,u,L,W,h0,h1,col,surf=7)=>{
  u=u.clone().normalize();
  const v=new T.Vector2(-u.y,u.x);
  const P=(a,b,h)=>[c.x+u.x*a*L/2+v.x*b*W/2,h,c.y+u.y*a*L/2+v.y*b*W/2];
  const A=P(-1,-1,h0),B=P(1,-1,h0),C=P(1,1,h0),D=P(-1,1,h0);
  const E=P(-1,-1,h1),F=P(1,-1,h1),G=P(1,1,h1),H=P(-1,1,h1);
  quad(A,B,F,E,col,surf);quad(B,C,G,F,col,surf);quad(C,D,H,G,col,surf);quad(D,A,E,H,col,surf);quad(E,F,G,H,col,surf);
};

const romanBed=(c,u)=>{
  const v=new T.Vector2(-u.y,u.x);
  for(const a of[-1,1])for(const b of[-1,1])furnitureBox(c.clone().addScaledVector(u,a*.73).addScaledVector(v,b*.34),u,.13,.13,.32,.57,wood);
  furnitureBox(c,u,1.65,.85,.49,.66,wood);
  furnitureBox(c,u,1.55,.76,.65,.79,mattress);
  furnitureBox(c.clone().addScaledVector(u,.43),u,.67,.75,.79,.83,blanket);
  furnitureBox(c.clone().addScaledVector(u,-.56),u,.34,.66,.79,.88,pillow);
  furnitureBox(c.clone().addScaledVector(u,-.79),u,.10,.88,.56,.98,woodLight);
};

const bedsideTable=(c,u)=>{
  furnitureBox(c,u,.65,.55,.34,.79,wood);
  furnitureBox(c,u,.72,.62,.76,.84,woodLight);
  furnitureBox(c.clone().addScaledVector(u,.08),u,.15,.15,.84,.91,bronze);
};

const storageChest=(c,u)=>{
  furnitureBox(c,u,.85,.52,.32,.75,wood);
  furnitureBox(c,u,.88,.55,.75,.86,woodLight);
  for(const s of[-1,1])furnitureBox(c.clone().addScaledVector(u,s*.23),u,.045,.56,.34,.77,bronze);
};

// Derive interior bay centers from the actual wall segments in vetti.geojson
const bayCenter=(a,b,inward=1.45)=>{
  const A=pj(a),B=pj(b);
  const u=B.clone().sub(A).normalize();
  const n=new T.Vector2(-u.y,u.x);
  const mid=A.clone().add(B).multiplyScalar(.5);
  if(n.dot(polyCen.clone().sub(mid))<0)n.negate();
  return mid.addScaledVector(n,inward);
};

const seg1A=[14.484346,40.752156],seg1B=[14.484377,40.752108];
const seg2A=[14.484428,40.752124],seg2B=[14.484394,40.752173];

const c1=bayCenter(seg1A,seg1B,1.45);
const axis1=pj(seg1B).sub(pj(seg1A)).normalize();
romanBed(c1,axis1);
const side1=new T.Vector2(-axis1.y,axis1.x);
bedsideTable(c1.clone().addScaledVector(side1,.95),axis1);
storageChest(c1.clone().addScaledVector(side1,-.95),axis1);

const c2=bayCenter(seg2A,seg2B,1.45);
const axis2=pj(seg2A).sub(pj(seg2B)).normalize();
romanBed(c2,axis2);
const side2=new T.Vector2(-axis2.y,axis2.x);
bedsideTable(c2.clone().addScaledVector(side2,.95),axis2);
storageChest(c2.clone().addScaledVector(side2,-.95),axis2);

// Pompeian fresco on the north wall of the atrium (zero main.js changes)
part('House of the Vettii: atrium fresco');
{
  const fa=pj([14.484719,40.752167]);
  const fb=pj([14.484680,40.752154]);
  const bathCentre=bath.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/bath.length);
  const fu=fb.clone().sub(fa).normalize();
  const fn=new T.Vector2(-fu.y,fu.x);
  const fm=fa.clone().lerp(fb,.5);
  if(fn.dot(bathCentre.clone().sub(fm))<0)fn.negate();

  const BASE_D=.238;
  const P=(s,y,dz=0)=>{
    const p=fm.clone().addScaledVector(fu,s).addScaledVector(fn,BASE_D+dz);
    return [p.x,y,p.y];
  };
  const rect=(s0,s1,y0,y1,col,dz=0)=>quad(P(s0,y0,dz),P(s1,y0,dz),P(s1,y1,dz),P(s0,y1,dz),col,7);

  rect(-1.25,1.25,1.05,3.15,'#8b2d24',0);
  rect(-1.16,1.16,1.14,3.06,'#cfa052',.002);
  rect(-1.15,1.15,2.94,3.04,'#e2bf77',.004);
  rect(-1.15,1.15,1.18,1.28,'#e2bf77',.004);
  for(let i=-9;i<=9;i++){
    const sx=i*.115;
    quad(P(sx-.03,2.99,.006),P(sx,3.025,.006),P(sx+.03,2.99,.006),P(sx,2.955,.006),'#8b2d24',7);
  }
  for(const s of[-.98,.98]){
    rect(s-.11,s+.11,1.32,2.88,'#a94531',.004);
    rect(s-.012,s+.012,1.45,2.72,'#ecd088',.007);
    for(const y of[1.58,1.92,2.26,2.58])rect(s-.055,s+.055,y-.02,y+.02,'#e2c179',.009);
  }
  rect(-.77,.77,1.32,2.87,'#9a3126',.004);
  rect(-.48,.48,1.48,2.72,'#c59b54',.006);
  rect(-.39,.39,1.57,2.63,'#6f221b',.008);
  for(const cx of[-.33,.33]){
    rect(cx-.045,cx+.045,1.62,2.52,'#d5b067',.010);
    rect(cx-.065,cx+.065,1.57,1.62,'#b88d43',.012);
    rect(cx-.07,cx+.07,2.52,2.58,'#e6c782',.012);
  }
  rect(-.46,.46,2.58,2.65,'#d2aa5e',.012);
  tri(P(-.49,2.65,.013),P(.49,2.65,.013),P(0,2.84,.013),'#d8b367',7);
  tri(P(-.36,2.67,.015),P(.36,2.67,.015),P(0,2.79,.015),'#7e2920',7);
  rect(-.14,.14,1.63,2.18,'#e5cfa0',.011);
  rect(-.09,.09,2.16,2.34,'#d9a476',.013);
  rect(-.06,.06,2.35,2.50,'#dfb086',.015);
  rect(.14,.156,1.63,2.46,'#e7c677',.014);
}

// Bedroom frescoes
part('House of the Vettii: bedroom frescoes');

function bedroomFresco(a,b,roomCentreVec,palette){
  const A=pj(a),B=pj(b),C=roomCentreVec;
  const u=B.clone().sub(A).normalize();
  const mid=A.clone().add(B).multiplyScalar(.5);
  const n=new T.Vector2(-u.y,u.x);
  if(n.dot(C.clone().sub(mid))<0)n.negate();

  const BASE_D=.236;
  const P=(s,y,dz=0)=>[mid.x+u.x*s+n.x*(BASE_D+dz),y,mid.y+u.y*s+n.y*(BASE_D+dz)];
  const rect=(s0,y0,s1,y1,col,dz=0)=>quad(P(s0,y0,dz),P(s1,y0,dz),P(s1,y1,dz),P(s0,y1,dz),col,7);

  const {red,black,ochre,cream,gold='#dcb86c'}=palette;
  const bottom=1.35,top=2.95;

  rect(-.91,bottom,.91,top,ochre,0);
  rect(-.84,bottom+.07,.84,top-.07,black,.002);
  rect(-.78,bottom+.13,.78,top-.13,red,.004);
  rect(-.80,bottom+.11,-.78,top-.11,gold,.005);
  rect(.78,bottom+.11,.80,top-.11,gold,.005);

  rect(-.78,2.79,.78,2.85,ochre,.006);
  rect(-.78,1.43,.78,1.49,ochre,.006);
  for(let i=-6;i<=6;i++){
    const sx=i*.115;
    quad(P(sx-.022,2.82,.008),P(sx,2.845,.008),P(sx+.022,2.82,.008),P(sx,2.795,.008),red,7);
  }

  rect(-.49,1.62,.49,2.72,ochre,.006);
  rect(-.43,1.68,.43,2.66,black,.008);
  rect(-.37,1.74,.37,2.60,red,.010);
  tri(P(-.44,2.66,.011),P(.44,2.66,.011),P(0,2.76,.011),gold,7);

  rect(-.25,1.87,.25,2.43,ochre,.012);
  rect(-.20,1.92,.20,2.38,cream,.014);
  tri(P(-.13,1.94,.016),P(.13,1.94,.016),P(0,2.12,.016),red,7);
  rect(-.09,2.04,.09,2.22,black,.017);
  rect(-.055,2.23,.055,2.32,red,.018);
  rect(-.07,2.325,.07,2.345,gold,.019);

  for(const s of[-.66,.66]){
    rect(s-.075,1.72,s+.075,2.55,ochre,.006);
    rect(s-.035,1.79,s+.035,2.48,cream,.008);
    rect(s-.008,1.84,s+.008,2.43,gold,.010);
    for(const y of[1.96,2.14,2.32])rect(s-.024,y-.015,s+.024,y+.015,red,.011);
    rect(s-.10,2.65,s+.10,2.72,ochre,.009);
    rect(s-.10,1.48,s+.10,1.55,ochre,.009);
  }
}

bedroomFresco(seg1A,seg1B,c1,{red:'#9d3026',black:'#342321',ochre:'#c18a43',cream:'#e5c99a',gold:'#dcb86c'});
bedroomFresco(seg2A,seg2B,c2,{red:'#8b2925',black:'#242326',ochre:'#b88745',cream:'#d9c49b',gold:'#cfa85f'});

// Shared prop helpers for peristyle & triclinium (zero main.js changes)
const propBox=(c,u,L,W,y0,y1,col,surf=7)=>{
  u=u.clone().normalize();
  const v=new T.Vector2(-u.y,u.x);
  const P=(a,b,y)=>[c.x+u.x*a*L/2+v.x*b*W/2,y,c.y+u.y*a*L/2+v.y*b*W/2];
  const A=P(-1,-1,y0),B=P(1,-1,y0),C=P(1,1,y0),D=P(-1,1,y0);
  const E=P(-1,-1,y1),F=P(1,-1,y1),G=P(1,1,y1),H=P(-1,1,y1);
  quad(A,B,F,E,col,surf);quad(B,C,G,F,col,surf);quad(C,D,H,G,col,surf);quad(D,A,E,H,col,surf);quad(E,F,G,H,col,surf);
};
const vessel=(c,y0,h,rBot,rMid,rTop,col,surf=7,segs=8)=>{
  const ring=(r,y)=>Array.from({length:segs},(_,i)=>{
    const a=i*Math.PI*2/segs;
    return [c.x+Math.cos(a)*r,y,c.y+Math.sin(a)*r];
  });
  const b0=ring(rBot,y0),m0=ring(rMid,y0+h*.55),t0=ring(rTop,y0+h);
  for(let i=0;i<segs;i++){
    const j=(i+1)%segs;
    quad(b0[i],b0[j],m0[j],m0[i],col,surf);
    quad(m0[i],m0[j],t0[j],t0[i],col,surf);
  }
  cap(t0.map(([x,,z])=>new T.Vector2(x,z)),[],y0+h,col,surf);
};

// 1. Peristyle garden: low kerb, terracotta planters/amphorae, and marble herma / oscillum
if(garden){
  part('House of the Vettii: peristyle kerb, amphorae & hermae');
  const gCen=garden.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/garden.length);
  const kerbCol='#dfd6c3',terra='#b86342',terraDark='#8d472e',marbleCol='#ece6d8';

  garden.forEach((a,i)=>{
    const b=garden[(i+1)%garden.length];
    const seg=b.clone().sub(a),len=seg.length();
    if(len<.2)return;
    const u=seg.clone().normalize(),mid=a.clone().lerp(b,.5);
    // Low garden kerb just inside the colonnade
    propBox(mid,u,len*.96,.24,.32,.52,kerbCol,8);

    // Terracotta planters & amphorae tucked near the bays
    for(const t of[.22,.78]){
      const p=a.clone().lerp(b,t);
      vessel(p,.52,.58,.16,.25,.14,terra,7);
      vessel(p,.52,.36,.22,.26,.24,terraDark,6); // low planter rim
    }
  });

  // Marble herma (square shaft + sculpted head) + hanging oscillum ring on garden axis
  const gAxis=(ax&&ax.lengthSq()>1e-6)?ax.clone().normalize():new T.Vector2(1,0);
  const gSide=new T.Vector2(-gAxis.y,gAxis.x);
  const hermaPos=gCen.clone().addScaledVector(gAxis,1.6);
  propBox(hermaPos,gSide,.36,.36,.32,1.62,marbleCol,8);
  vessel(hermaPos,1.62,.34,.15,.18,.14,marbleCol,8);

  // Oscillum (framed circular/octagonal medallion suspended between two posts)
  const oscPos=gCen.clone().addScaledVector(gAxis,-1.6);
  for(const s of[-.55,.55]){
    const post=oscPos.clone().addScaledVector(gSide,s);
    propBox(post,gSide,.12,.12,.32,2.15,marbleCol,8);
  }
  propBox(oscPos.clone().addScaledVector(gSide,0),gSide,1.22,.12,2.05,2.18,marbleCol,8);
  const rOut=.34,rIn=.16,oy=1.62,segs=10;
  for(let i=0;i<segs;i++){
    const a0=i*Math.PI*2/segs,a1=(i+1)*Math.PI*2/segs;
    const p0=oscPos.clone().addScaledVector(gSide,Math.cos(a0)*rIn),p1=oscPos.clone().addScaledVector(gSide,Math.cos(a1)*rIn);
    const q0=oscPos.clone().addScaledVector(gSide,Math.cos(a0)*rOut),q1=oscPos.clone().addScaledVector(gSide,Math.cos(a1)*rOut);
    quad([p0.x,oy+Math.sin(a0)*rIn,p0.y],[q0.x,oy+Math.sin(a0)*rOut,q0.y],[q1.x,oy+Math.sin(a1)*rOut,q1.y],[p1.x,oy+Math.sin(a1)*rIn,p1.y],'#d8c8a8',8);
  }
}

// 2. Triclinium: U-shaped klinai around a central mensa with bronze & terracotta vessels
{
  part('House of the Vettii: triclinium klinai & mensa');
  const bathCen = bath
    ? bath.reduce((s, p) => s.add(p), new T.Vector2()).multiplyScalar(1 / bath.length)
    : polyCen;
  const south = new T.Vector2(0, 1); // +y in projected coords = south in world -z

  const triCen = (M && ax && pp)
    ? M.clone().addScaledVector(ax, 8.4).addScaledVector(pp, -3.6).addScaledVector(south, 2.2)
    : bathCen.clone().add(new T.Vector2(2.2, 3.8));

  const couchCol='#6d442b',cushionCol='#a84836',bolsterCol='#e5d6bc',tableCol='#8c5d37',bronzeCol='#9d824b',clayCol='#b86342';

  // Central mensa (serving table)
  propBox(triCen,u,1.25,.95,.32,.86,tableCol,7);
  propBox(triCen,u,1.34,1.04,.86,.93,couchCol,7);

  // Vessels on the mensa
  vessel(triCen.clone().addScaledVector(u,-.28).addScaledVector(v,-.16),.93,.30,.08,.13,.07,bronzeCol,7);
  vessel(triCen.clone().addScaledVector(u,.24).addScaledVector(v,.18),.93,.34,.10,.16,.09,clayCol,7);
  vessel(triCen.clone().addScaledVector(u,.05).addScaledVector(v,-.24),.93,.16,.11,.14,.13,bronzeCol,7);

  // U-shaped klinai (back couch + two side couches)
  const kline=(c,dir,len=2.1)=>{
    const d=dir.clone().normalize(),n=new T.Vector2(-d.y,d.x);
    propBox(c,d,len,.72,.32,.66,couchCol,7);
    propBox(c,d,len-.12,.62,.66,.78,cushionCol,7);
    propBox(c.clone().addScaledVector(n,.28),d,len-.16,.18,.78,.94,couchCol,7); // backrest/fulcrum rail
    for(const s of[-.34,.34])propBox(c.clone().addScaledVector(d,s*len),d,.36,.44,.78,.88,bolsterCol,7);
  };
  kline(triCen.clone().addScaledVector(u,-1.18),u,2.35);               // lectum medius (back)
  kline(triCen.clone().addScaledVector(v,-1.28),v,1.85);               // lectum summus (left)
  kline(triCen.clone().addScaledVector(v, 1.28),v.clone().negate(),1.85); // lectum imus (right)
} 

part('House of the Vettii: roof');
cap(d.r,garden?[garden]:[],WH,'#b96443',3)}
