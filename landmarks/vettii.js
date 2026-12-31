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
// openings in the outer wall: the main door at the vestibule mouth (east wall) and the taberna gate on the south facade
const vest=of('vestibule').map(line);
const wr=d.r.filter((p,i)=>{const a=d.r[(i+d.r.length-1)%d.r.length],b=d.r[(i+1)%d.r.length],e0=p.clone().sub(a).normalize(),e1=b.clone().sub(p).normalize();return Math.abs(e0.x*e1.y-e0.y*e1.x)>.1}); // collinear vertices merged
const edgeOf=P=>{let bi=0,bd=1e9;wr.forEach((a,i)=>{const dd=dist(P,a,wr[(i+1)%wr.length]);if(dd<bd){bd=dd;bi=i}});return bi};
const gaps=[],addGap=(P0,P1,kind)=>{const bi=edgeOf(P0.clone().lerp(P1,.5)),a=wr[bi],u=wr[(bi+1)%wr.length].clone().sub(a).normalize(),s0=P0.clone().sub(a).dot(u),s1=P1.clone().sub(a).dot(u);gaps.push({bi,lo:Math.min(s0,s1),hi:Math.max(s0,s1),kind})};
if(vest.length>=2)addGap(vest[0][0],vest[1][0],'door');
{let P0=null;for(const f of of('wall')){const l=line(f);for(const p of[l[0],l[l.length-1]])if(wr.some((a,i)=>dist(p,a,wr[(i+1)%wr.length])<.3)&&(!P0||p.y>P0.y))P0=p} // southernmost interior wall meeting the outer wall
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

const wood='#69432b', woodLight='#89603c',
      mattress='#c9b49a', blanket='#a64d3b',
      pillow='#e4d5bd', bronze='#a58a52';

// An oriented rectangular piece of furniture
const furnitureBox=(c,u,L,W,h0,h1,col,surf=7)=>{
  u=u.clone().normalize();
  const v=new T.Vector2(-u.y,u.x);
  const P=(a,b,h)=>[
    c.x+u.x*a*L/2+v.x*b*W/2,
    h,
    c.y+u.y*a*L/2+v.y*b*W/2
  ];
  const A=P(-1,-1,h0),B=P(1,-1,h0),
        C=P(1,1,h0),D=P(-1,1,h0);
  const E=P(-1,-1,h1),F=P(1,-1,h1),
        G=P(1,1,h1),H=P(-1,1,h1);
  quad(A,B,F,E,col,surf);
  quad(B,C,G,F,col,surf);
  quad(C,D,H,G,col,surf);
  quad(D,A,E,H,col,surf);
  quad(E,F,G,H,col,surf);
};

// A Roman lectus with wooden frame, legs, mattress,
// folded blanket and two pillows.
const romanBed=(c,u)=>{
  const v=new T.Vector2(-u.y,u.x);
  
  // Four wooden legs
  for(const a of[-1,1])for(const b of[-1,1]){
    const p=c.clone()
      .addScaledVector(u,a*.73)
      .addScaledVector(v,b*.34);
    furnitureBox(p,u,.13,.13,.32,.57,wood);
  }

  // Bed frame and mattress
  furnitureBox(c,u,1.65,.85,.49,.66,wood);
  furnitureBox(c,u,1.55,.76,.65,.79,mattress);

  // Bedding at the foot of the bed
  const foot=c.clone().addScaledVector(u,.43);
  furnitureBox(foot,u,.67,.75,.79,.83,blanket);

  // Pillows at the head
  const head=c.clone().addScaledVector(u,-.56);
  furnitureBox(head,u,.34,.66,.79,.88,pillow);
  
  // Wooden headboard
  const hc=c.clone().addScaledVector(u,-.79);
  furnitureBox(hc,u,.10,.88,.56,.98,woodLight);
};

// Small wooden bedside table
const bedsideTable=(c,u)=>{
  furnitureBox(c,u,.65,.55,.34,.79,wood);
  furnitureBox(c,u,.72,.62,.76,.84,woodLight);
  // Small bronze oil lamp
  const lamp=c.clone().addScaledVector(u,.08);
  furnitureBox(lamp,u,.15,.15,.84,.91,bronze);
};

// Wooden storage chest
const storageChest=(c,u)=>{
  furnitureBox(c,u,.85,.52,.32,.75,wood);
  furnitureBox(c,u,.88,.55,.75,.86,woodLight);
  // Bronze decorative bands
  for(const s of[-1,1]){
    const p=c.clone().addScaledVector(u,s*.23);
    furnitureBox(p,u,.045,.56,.34,.77,bronze);
  }
};

// Bedroom 1: western northwest room
const bed1= pj([14.484360,40.752180]);
const axis1=pj([14.484377,40.752108])
  .sub(pj([14.484346,40.752156])).normalize();

romanBed(bed1,axis1);

const side1=new T.Vector2(-axis1.y,axis1.x);
bedsideTable(bed1.clone().addScaledVector(side1,1.05),axis1);
storageChest(bed1.clone().addScaledVector(side1,-1.05),axis1);

// Bedroom 2: eastern northwest room
const bed2=pj([14.484435,40.752175]);
const axis2=pj([14.484394,40.752173])
  .sub(pj([14.484428,40.752124])).normalize();

romanBed(bed2,axis2);

const side2=new T.Vector2(-axis2.y,axis2.x);
bedsideTable(bed2.clone().addScaledVector(side2,1.05),axis2);
storageChest(bed2.clone().addScaledVector(side2,-1.05),axis2);


 // Pompeian fresco on the north wall of the atrium
part('House of the Vettii: atrium fresco');

const fa=pj([14.484719,40.752167]);
const fb=pj([14.484680,40.752154]);
const bathCentre=bath.reduce((s,p)=>s.add(p),new T.Vector2())
  .multiplyScalar(1/bath.length);

const fu=fb.clone().sub(fa).normalize();
const fn=new T.Vector2(-fu.y,fu.x);
const fm=fa.clone().lerp(fb,.5);

// Make the fresco face towards the bath
if(fn.dot(bathCentre.clone().sub(fm))<0)fn.negate();

// Position just in front of the interior wall face
const frescoPoint=(s,y)=>{
  const p=fm.clone()
    .addScaledVector(fu,s)
    .addScaledVector(fn,.236);
  return [p.x,y,p.y];
};

// Rectangular painted sections
const frescoRect=(s0,s1,y0,y1,col)=>{
  quad(
    frescoPoint(s0,y0),
    frescoPoint(s1,y0),
    frescoPoint(s1,y1),
    frescoPoint(s0,y1),
    col,7
  );
};

// Outer decorative border
frescoRect(-1.25,1.25,1.05,3.15,'#8e3027');

// Ochre background
frescoRect(-1.16,1.16,1.14,3.06,'#d5a34e');

// Red central painting
frescoRect(-.77,.77,1.32,2.87,'#9d342b');

// Decorative side panels
frescoRect(-1.08,-.88,1.2,2.98,'#ad4934');
frescoRect(.88,1.08,1.2,2.98,'#ad4934');

// Upper and lower decorative bands
frescoRect(-1.15,1.15,2.94,3.04,'#e3c17a');
frescoRect(-1.15,1.15,1.18,1.28,'#e3c17a');

// Central mythological-style decorative motif
// Gold architectural framing
frescoRect(-.48,.48,1.48,2.72,'#c59b54');
frescoRect(-.39,.39,1.57,2.63,'#82332b');

// Central figure: stylised silhouette
frescoRect(-.13,.13,1.82,2.34,'#d7b77c');

// Head
frescoRect(-.105,.105,2.36,2.53,'#d7b77c');

// Decorative triangular pediment
{
 const P=s=>frescoPoint(s,2.65);
 tri(P(-.48),P(.48),frescoPoint(0,2.82),'#c59b54',7);
}

// Small decorative motifs on either side
for(const s of[-.98,.98]){
  frescoRect(s-.045,s+.045,1.75,2.45,'#e8c878');
  frescoRect(s-.09,s+.09,2.48,2.57,'#e8c878');
}
 

part('House of the Vettii: roof');
cap(d.r,garden?[garden]:[],WH,'#b96443',3)}
