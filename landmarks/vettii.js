// House of the Vettii (VI.15-1): outer walls with a door at the vestibule, interior walls from vetti.geojson,
// roofed rooms, an open peristyle garden ringed by columns, and the bath.
// Helpers come from the core through init(ctx); the detailed plan arrives in ctx.data.vetti.
let T,tri,quad,column,cap,walls,at,part,nearSeg,ctx,LM=null;
export const id='VI.15-1',name='House of the Vettii';
export function init(c){({T,tri,quad,column,cap,walls,at,part,nearSeg}=c);ctx=c}
export function build(d){LM=d;vettii(d)}
export function blocked(x,z,R){const v=LM&&LM.vt;if(!v||x<v.bb[0]-R||x>v.bb[2]+R||z<v.bb[1]-R||z>v.bb[3]+R)return false;const p=new T.Vector2(x,z);return v.pieces.some(([a,b])=>nearSeg(p,a,b))}

// Procedural Pompeian Fourth-Style fresco texture (figure, columns, pediment, weathering)
function createFrescoTexture({ width = 1024, height = 1024 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const X = (u) => u * width;
  const Y = (v) => v * height;

  // 1. Base lime plaster & ochre background
  ctx.fillStyle = '#cf9e4c';
  ctx.fillRect(0, 0, width, height);

  const wallGrad = ctx.createLinearGradient(0, 0, 0, height);
  wallGrad.addColorStop(0, 'rgba(255, 240, 200, 0.14)');
  wallGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0)');
  wallGrad.addColorStop(1, 'rgba(55, 28, 12, 0.28)');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, width, height);

  // Lime plaster speckle grain
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random() * 2.1;
    ctx.fillStyle =
      Math.random() > 0.5
        ? 'rgba(255, 246, 222, 0.065)'
        : 'rgba(42, 18, 10, 0.075)';
    ctx.fillRect(x, y, r, r);
  }

  // 2. Outer cinnabar border & upper/lower decorative bands
  ctx.strokeStyle = '#8b2d24';
  ctx.lineWidth = X(0.055);
  ctx.strokeRect(X(0.0275), Y(0.0275), X(0.945), Y(0.945));

  ctx.strokeStyle = '#4e1914';
  ctx.lineWidth = X(0.008);
  ctx.strokeRect(X(0.058), Y(0.058), X(0.884), Y(0.884));

  const drawBand = (y, h) => {
    ctx.fillStyle = '#e2bf77';
    ctx.fillRect(X(0.062), Y(y), X(0.876), Y(h));
    ctx.strokeStyle = '#7b2a20';
    ctx.lineWidth = 3;
    ctx.strokeRect(X(0.062), Y(y), X(0.876), Y(h));

    ctx.fillStyle = '#9c3629';
    const count = 18;
    const step = 0.876 / count;
    for (let i = 0; i < count; i++) {
      const cx = X(0.062 + (i + 0.5) * step);
      const cy = Y(y + h * 0.5);
      const s = X(0.012);
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx + s, cy);
      ctx.lineTo(cx, cy + s);
      ctx.lineTo(cx - s, cy);
      ctx.closePath();
      ctx.fill();
    }
  };
  drawBand(0.075, 0.048);
  drawBand(0.877, 0.048);

  // 3. Side decorative panels & slender Roman candelabra
  const drawSidePanel = (x0, w) => {
    ctx.fillStyle = '#a94531';
    ctx.fillRect(X(x0), Y(0.14), X(w), Y(0.72));
    ctx.strokeStyle = '#e2c179';
    ctx.lineWidth = 4;
    ctx.strokeRect(X(x0 + 0.01), Y(0.155), X(w - 0.02), Y(0.69));

    const cx = X(x0 + w * 0.5);
    ctx.strokeStyle = '#ecd088';
    ctx.lineWidth = X(0.01);
    ctx.beginPath();
    ctx.moveTo(cx, Y(0.79));
    ctx.lineTo(cx, Y(0.26));
    ctx.stroke();

    ctx.strokeStyle = '#6c2419';
    ctx.lineWidth = X(0.008);
    ctx.beginPath();
    ctx.moveTo(cx - X(0.032), Y(0.82));
    ctx.lineTo(cx, Y(0.76));
    ctx.lineTo(cx + X(0.032), Y(0.82));
    ctx.stroke();

    ctx.fillStyle = '#edd189';
    for (const v of [0.68, 0.56, 0.44, 0.34, 0.255]) {
      ctx.beginPath();
      ctx.ellipse(cx, Y(v), X(0.026), Y(0.011), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#75291e';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };
  drawSidePanel(0.08, 0.115);
  drawSidePanel(0.805, 0.115);

  // 4. Central cinnabar painting (Pinax)
  const px = X(0.22), py = Y(0.14), pw = X(0.56), ph = Y(0.72);
  const pinaxGrad = ctx.createRadialGradient(
    px + pw * 0.5, py + ph * 0.42, pw * 0.08,
    px + pw * 0.5, py + ph * 0.5, pw * 0.72
  );
  pinaxGrad.addColorStop(0, '#b93f31');
  pinaxGrad.addColorStop(0.65, '#922d23');
  pinaxGrad.addColorStop(1, '#681c16');
  ctx.fillStyle = pinaxGrad;
  ctx.fillRect(px, py, pw, ph);

  ctx.fillStyle = 'rgba(35, 10, 8, 0.35)';
  ctx.fillRect(X(0.27), Y(0.265), X(0.46), Y(0.545));

  ctx.fillStyle = '#6f221b';
  ctx.fillRect(X(0.32), Y(0.31), X(0.36), Y(0.46));

  // 5. Architectural Columns
  const drawColumn = (cxNorm) => {
    const cx = X(cxNorm), colW = X(0.044), topY = Y(0.305), botY = Y(0.765);
    const colGrad = ctx.createLinearGradient(cx - colW * 0.5, 0, cx + colW * 0.5, 0);
    colGrad.addColorStop(0, '#8d6630');
    colGrad.addColorStop(0.3, '#e5c681');
    colGrad.addColorStop(0.55, '#c99f54');
    colGrad.addColorStop(1, '#755122');

    ctx.fillStyle = colGrad;
    ctx.fillRect(cx - colW * 0.5, topY, colW, botY - topY);

    ctx.strokeStyle = 'rgba(72, 42, 16, 0.45)';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      const fx = cx + i * (colW * 0.17);
      ctx.beginPath();
      ctx.moveTo(fx, topY + 6);
      ctx.lineTo(fx, botY - 6);
      ctx.stroke();
    }

    ctx.fillStyle = '#e5c47c';
    ctx.fillRect(cx - colW * 0.72, topY - Y(0.028), colW * 1.44, Y(0.026));
    ctx.strokeStyle = '#5c3b16';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx - colW * 0.72, topY - Y(0.028), colW * 1.44, Y(0.026));

    ctx.fillStyle = '#d7b269';
    ctx.fillRect(cx - colW * 0.68, botY, colW * 1.36, Y(0.022));
    ctx.strokeRect(cx - colW * 0.68, botY, colW * 1.36, Y(0.022));
  };
  drawColumn(0.31);
  drawColumn(0.69);

  // Architrave & stylobate
  ctx.fillStyle = '#d2aa5e';
  ctx.fillRect(X(0.255), Y(0.268), X(0.49), Y(0.032));
  ctx.fillRect(X(0.26), Y(0.787), X(0.48), Y(0.028));
  ctx.strokeStyle = '#5d3917';
  ctx.lineWidth = 3;
  ctx.strokeRect(X(0.255), Y(0.268), X(0.49), Y(0.032));
  ctx.strokeRect(X(0.26), Y(0.787), X(0.48), Y(0.028));

  // 6. Triangular Pediment & dentils
  const pedLeft = X(0.245), pedRight = X(0.755), pedBaseY = Y(0.268), pedPeakY = Y(0.168);
  ctx.fillStyle = '#d8b367';
  ctx.beginPath();
  ctx.moveTo(pedLeft, pedBaseY);
  ctx.lineTo(X(0.5), pedPeakY);
  ctx.lineTo(pedRight, pedBaseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5e3918';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#7e2920';
  ctx.beginPath();
  ctx.moveTo(X(0.305), pedBaseY - Y(0.012));
  ctx.lineTo(X(0.5), pedPeakY + Y(0.026));
  ctx.lineTo(X(0.695), pedBaseY - Y(0.012));
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e5c67d';
  ctx.beginPath();
  ctx.arc(X(0.5), Y(0.232), X(0.022), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b3e16';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f0d797';
  const dentils = 20, dSpan = 0.45 / dentils;
  for (let i = 0; i < dentils; i++) {
    ctx.fillRect(X(0.275 + i * dSpan), Y(0.299), X(dSpan * 0.55), Y(0.01));
  }

  // 7. Central Mythological Figure
  ctx.save();
  const figHalo = ctx.createRadialGradient(X(0.5), Y(0.45), X(0.02), X(0.5), Y(0.45), X(0.16));
  figHalo.addColorStop(0, 'rgba(242, 208, 138, 0.25)');
  figHalo.addColorStop(1, 'rgba(242, 208, 138, 0)');
  ctx.fillStyle = figHalo;
  ctx.fillRect(X(0.33), Y(0.32), X(0.34), Y(0.44));

  ctx.fillStyle = 'rgba(28, 8, 6, 0.45)';
  ctx.beginPath();
  ctx.ellipse(X(0.5), Y(0.758), X(0.085), Y(0.018), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e5cfa0';
  ctx.beginPath();
  ctx.moveTo(X(0.46), Y(0.44));
  ctx.bezierCurveTo(X(0.40), Y(0.46), X(0.39), Y(0.62), X(0.43), Y(0.74));
  ctx.lineTo(X(0.57), Y(0.74));
  ctx.bezierCurveTo(X(0.60), Y(0.60), X(0.59), Y(0.47), X(0.54), Y(0.43));
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(116, 76, 42, 0.55)';
  ctx.lineWidth = 3;
  for (const [x1, y1, x2, y2] of [
    [0.45, 0.48, 0.44, 0.72],
    [0.49, 0.50, 0.48, 0.73],
    [0.53, 0.49, 0.54, 0.72],
    [0.43, 0.56, 0.56, 0.62],
  ]) {
    ctx.beginPath();
    ctx.moveTo(X(x1), Y(y1));
    ctx.quadraticCurveTo(X((x1 + x2) * 0.5 + 0.01), Y((y1 + y2) * 0.5), X(x2), Y(y2));
    ctx.stroke();
  }

  ctx.fillStyle = '#d9a476';
  ctx.beginPath();
  ctx.moveTo(X(0.455), Y(0.445));
  ctx.quadraticCurveTo(X(0.5), Y(0.425), X(0.545), Y(0.445));
  ctx.lineTo(X(0.525), Y(0.52));
  ctx.lineTo(X(0.475), Y(0.52));
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#d9a476';
  ctx.lineWidth = X(0.02);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(X(0.54), Y(0.455));
  ctx.lineTo(X(0.59), Y(0.49));
  ctx.lineTo(X(0.61), Y(0.435));
  ctx.stroke();

  ctx.strokeStyle = '#e7c677';
  ctx.lineWidth = X(0.007);
  ctx.beginPath();
  ctx.moveTo(X(0.615), Y(0.365));
  ctx.lineTo(X(0.595), Y(0.755));
  ctx.stroke();

  ctx.fillStyle = '#c89b49';
  ctx.beginPath();
  ctx.ellipse(X(0.616), Y(0.36), X(0.014), Y(0.022), 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dfb086';
  ctx.beginPath();
  ctx.ellipse(X(0.5), Y(0.395), X(0.028), Y(0.036), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4f2c1c';
  ctx.beginPath();
  ctx.arc(X(0.5), Y(0.382), X(0.031), Math.PI * 1.05, Math.PI * 1.98);
  ctx.fill();

  ctx.strokeStyle = '#e8c978';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(X(0.5), Y(0.376), X(0.03), Y(0.01), -0.05, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 8. Archaeological weathering
  ctx.strokeStyle = 'rgba(242, 232, 210, 0.32)';
  ctx.lineWidth = 1.4;
  for (let c = 0; c < 18; c++) {
    let x = Math.random() * width, y = Math.random() * height;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 9; s++) {
      x += (Math.random() - 0.5) * 44;
      y += Math.random() * 32;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 65; i++) {
    const cx = Math.random() * width;
    const cy = height * (0.78 + Math.random() * 0.21);
    ctx.fillStyle = 'rgba(218, 202, 174, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 2 + Math.random() * 9, 1.5 + Math.random() * 5, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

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
const wr=d.r.filter((p,i)=>{const a=d.r[(i+d.r.length-1)%d.r.length],b=d.r[(i+1)%d.r.length],e0=p.clone().sub(a).normalize(),e1=b.clone().sub(p).normalize();return Math.abs(e0.x*e1.y-e0.y*e1.x)>.1});
const edgeOf=P=>{let bi=0,bd=1e9;wr.forEach((a,i)=>{const dd=dist(P,a,wr[(i+1)%wr.length]);if(dd<bd){bd=dd;bi=i}});return bi};
const gaps=[],addGap=(P0,P1,kind)=>{const bi=edgeOf(P0.clone().lerp(P1,.5)),a=wr[bi],u=wr[(bi+1)%wr.length].clone().sub(a).normalize(),s0=P0.clone().sub(a).dot(u),s1=P1.clone().sub(a).dot(u);gaps.push({bi,lo:Math.min(s0,s1),hi:Math.max(s0,s1),kind})};
if(vest.length>=2)addGap(vest[0][0],vest[1][0],'door');
{let P0=null;for(const f of of('wall')){const l=line(f);for(const p of[l[0],l[l.length-1]])if(wr.some((a,i)=>dist(p,a,wr[(i+1)%wr.length])<.3)&&(!P0||p.y>P0.y))P0=p}
 if(P0){const bi=edgeOf(P0),a=wr[bi],b=wr[(bi+1)%wr.length];let u=b.clone().sub(a).normalize();if(u.x<0)u.multiplyScalar(-1);
  const c=P0.clone().addScaledVector(u,5.8),L=a.distanceTo(b),t=c.clone().sub(a).dot(b.clone().sub(a).normalize());if(t+1.7<L-.3&&t-1.7>.3)addGap(c.clone().addScaledVector(u,-1.7),c.clone().addScaledVector(u,1.7),'gate')}}
// the taberna gate
const gate=(p0,p1,u)=>{part('House of the Vettii: south entrance, taberna gate');
 const mid=p0.clone().lerp(p1,.5),cen=d.r.reduce((s,p)=>s.add(p),new T.Vector2()).multiplyScalar(1/d.r.length);let n=new T.Vector2(-u.y,u.x);if(n.dot(cen.clone().sub(mid))<0)n.multiplyScalar(-1);
 wallBox(p0,p1,.5,3.9,WH,'#b0623f',2);wallBox(p0,p1,.7,.31,.37,'#d0c6b0',2);
 wallBox(p0,p0.clone().addScaledVector(u,.55),.7,.3,3.9,'#b0623f',2);wallBox(p1.clone().addScaledVector(u,-.55),p1,.7,.3,3.9,'#b0623f',2);
 const L=p0.distanceTo(p1)/2-.05,c=Math.cos(75*Math.PI/180),s=Math.sin(75*Math.PI/180);
 for(const [h,dir] of[[p0,u.clone().multiplyScalar(c).addScaledVector(n,s)],[p1,u.clone().multiplyScalar(-c).addScaledVector(n,s)]]){const e=h.clone().addScaledVector(dir,L);
  wallBox(h,e,.14,.37,3.6,'#5a3a22',7);for(const y of[.9,2.6])wallBox(h,e,.17,y,y+.14,'#26262a',7);pieces.push([h,e])}};
// atrium mosaic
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
// peristyle garden
if(garden){part('House of the Vettii: peristyle garden');
 garden.forEach((a,i)=>{const b=garden[(i+1)%garden.length],n=Math.max(1,Math.round(a.distanceTo(b)/2.6));
  for(let k=0;k<n;k++){const p=a.clone().lerp(b,k/n);d.cols.push(p);column(p,.32,WH-.5-.32,'#eee6d5',0)}
  wallBox(a,b,.6,WH-.5,WH,E,8)})}
if(bath){part('House of the Vettii: bath');bath.forEach((a,i)=>wallBox(a,bath[(i+1)%bath.length],.4,.3,.7,'#e6e0d2',8));cap(bath,[],.55,'#3f8ea8',7)}
// strongboxes (arcae)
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

// Roman bedroom furnishings
part('House of the Vettii: Roman bedroom furniture');
const wood='#69432b',woodLight='#89603c',mattress='#c9b49a',blanket='#a64d3b',pillow='#e4d5bd',bronze='#a58a52';
const furnitureBox=(c,u,L,W,h0,h1,col,surf=7)=>{u=u.clone().normalize();const v=new T.Vector2(-u.y,u.x);
 const P=(a,b,h)=>[c.x+u.x*a*L/2+v.x*b*W/2,h,c.y+u.y*a*L/2+v.y*b*W/2];
 const A=P(-1,-1,h0),B=P(1,-1,h0),C=P(1,1,h0),D=P(-1,1,h0),E=P(-1,-1,h1),F=P(1,-1,h1),G=P(1,1,h1),H=P(-1,1,h1);
 quad(A,B,F,E,col,surf);quad(B,C,G,F,col,surf);quad(C,D,H,G,col,surf);quad(D,A,E,H,col,surf);quad(E,F,G,H,col,surf)};
const romanBed=(c,u)=>{const v=new T.Vector2(-u.y,u.x);
 for(const a of[-1,1])for(const b of[-1,1])furnitureBox(c.clone().addScaledVector(u,a*.73).addScaledVector(v,b*.34),u,.13,.13,.32,.57,wood);
 furnitureBox(c,u,1.65,.85,.49,.66,wood);furnitureBox(c,u,1.55,.76,.65,.79,mattress);
 furnitureBox(c.clone().addScaledVector(u,.43),u,.67,.75,.79,.83,blanket);
 furnitureBox(c.clone().addScaledVector(u,-.56),u,.34,.66,.79,.88,pillow);
 furnitureBox(c.clone().addScaledVector(u,-.79),u,.10,.88,.56,.98,woodLight)};
const bedsideTable=(c,u)=>{furnitureBox(c,u,.65,.55,.34,.79,wood);furnitureBox(c,u,.72,.62,.76,.84,woodLight);furnitureBox(c.clone().addScaledVector(u,.08),u,.15,.15,.84,.91,bronze)};
const storageChest=(c,u)=>{furnitureBox(c,u,.85,.52,.32,.75,wood);furnitureBox(c,u,.88,.55,.75,.86,woodLight);
 for(const s of[-1,1])furnitureBox(c.clone().addScaledVector(u,s*.23),u,.045,.56,.34,.77,bronze)};

const bed1=pj([14.484360,40.752180]);
const axis1=pj([14.484377,40.752108]).sub(pj([14.484346,40.752156])).normalize();
romanBed(bed1,axis1);
const side1=new T.Vector2(-axis1.y,axis1.x);
bedsideTable(bed1.clone().addScaledVector(side1,1.05),axis1);
storageChest(bed1.clone().addScaledVector(side1,-1.05),axis1);

const bed2=pj([14.484435,40.752175]);
const axis2=pj([14.484394,40.752173]).sub(pj([14.484428,40.752124])).normalize();
romanBed(bed2,axis2);
const side2=new T.Vector2(-axis2.y,axis2.x);
bedsideTable(bed2.clone().addScaledVector(side2,1.05),axis2);
storageChest(bed2.clone().addScaledVector(side2,-1.05),axis2);

// Pompeian fresco on the north wall of the atrium (zero main.js changes)
part('House of the Vettii: atrium fresco');
{
  const fa = pj([14.484719, 40.752167]);
  const fb = pj([14.484680, 40.752154]);
  const bathCentre = bath.reduce((s, p) => s.add(p), new T.Vector2())
    .multiplyScalar(1 / bath.length);

  const fu = fb.clone().sub(fa).normalize();
  const fn = new T.Vector2(-fu.y, fu.x);
  const fm = fa.clone().lerp(fb, 0.5);
  if (fn.dot(bathCentre.clone().sub(fm)) < 0) fn.negate();

  const BASE_D = 0.238; // tune if the fresco sits inside or too far off the wall
  const P = (s, y, dz = 0) => {
    const p = fm.clone().addScaledVector(fu, s).addScaledVector(fn, BASE_D + dz);
    return [p.x, y, p.y];
  };
  const rect = (s0, s1, y0, y1, col, surf = 7, dz = 0) =>
    quad(P(s0, y0, dz), P(s1, y0, dz), P(s1, y1, dz), P(s0, y1, dz), col, surf);

  // Outer cinnabar frame + ochre ground
  rect(-1.25, 1.25, 1.05, 3.15, '#8b2d24', 1, 0.0);
  rect(-1.16, 1.16, 1.14, 3.06, '#cfa052', 1, 0.002);

  // Upper & lower frieze bands + rhythmic diamonds
  rect(-1.15, 1.15, 2.94, 3.04, '#e2bf77', 7, 0.004);
  rect(-1.15, 1.15, 1.18, 1.28, '#e2bf77', 7, 0.004);
  for (let i = -9; i <= 9; i++) {
    const sx = i * 0.115;
    quad(
      P(sx - 0.03, 2.99, 0.006), P(sx, 3.025, 0.006),
      P(sx + 0.03, 2.99, 0.006), P(sx, 2.955, 0.006),
      '#8b2d24', 7
    );
  }

  // Side panels + candelabra shafts/disks
  for (const s of [-0.98, 0.98]) {
    rect(s - 0.11, s + 0.11, 1.32, 2.88, '#a94531', 1, 0.004);
    rect(s - 0.012, s + 0.012, 1.45, 2.72, '#ecd088', 7, 0.007);
    for (const y of [1.58, 1.92, 2.26, 2.58]) {
      rect(s - 0.055, s + 0.055, y - 0.02, y + 0.02, '#e2c179', 7, 0.009);
    }
  }

  // Central pinax & recessed niche
  rect(-0.77, 0.77, 1.32, 2.87, '#9a3126', 1, 0.004);
  rect(-0.48, 0.48, 1.48, 2.72, '#c59b54', 7, 0.006);
  rect(-0.39, 0.39, 1.57, 2.63, '#6f221b', 1, 0.008);

  // Columns + bases/capitals + architrave
  for (const cx of [-0.33, 0.33]) {
    rect(cx - 0.045, cx + 0.045, 1.62, 2.52, '#d5b067', 7, 0.010);
    rect(cx - 0.065, cx + 0.065, 1.57, 1.62, '#b88d43', 7, 0.012);
    rect(cx - 0.07, cx + 0.07, 2.52, 2.58, '#e6c782', 7, 0.012);
  }
  rect(-0.46, 0.46, 2.58, 2.65, '#d2aa5e', 7, 0.012);

  // Pediment + inner tympanum
  tri(P(-0.49, 2.65, 0.013), P(0.49, 2.65, 0.013), P(0, 2.84, 0.013), '#d8b367', 7);
  tri(P(-0.36, 2.67, 0.015), P(0.36, 2.67, 0.015), P(0, 2.79, 0.015), '#7e2920', 7);

  // Stylized mythological figure (cloak, torso, head, thyrsus)
  rect(-0.14, 0.14, 1.63, 2.18, '#e5cfa0', 7, 0.011);
  rect(-0.09, 0.09, 2.16, 2.34, '#d9a476', 7, 0.013);
  rect(-0.06, 0.06, 2.35, 2.50, '#dfb086', 7, 0.015);
  rect(0.14, 0.156, 1.63, 2.46, '#e7c677', 7, 0.014);
}

part('House of the Vettii: roof');
cap(d.r,garden?[garden]:[],WH,'#b96443',3)}
