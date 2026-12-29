// forum (VII.8-1): Paved piazza, two-storey porticoes, gated outer wall, Temple of Jupiter
// Helpers come from the core through init(ctx); everything else is local to this file.
let T,tri,quad,column,cap,walls,at,part,nearSeg,inside,FP,EN=[],LM=null;
export const id='VII.8-1',name='forum';
export function init(ctx){({T,tri,quad,column,cap,walls,at,part,nearSeg,inside}=ctx);EN=ctx.entrances||[];FP=ctx.footprints}
export function build(d){LM=d;forum(d)}
export const blocked=forumBlocked,height=forumHeight,start=forumStart;
function forum(d){
const q=d.q,a=q.a,b=q.b,c=q.pt(0,0),uu=q.pt(1,0).clone().sub(c).normalize(),vv=q.pt(0,1).clone().sub(c).normalize(),su=uu.y<0?1:-1;
const L=(x,y,h)=>[c.x+su*uu.x*x+vv.x*y,h,c.y+su*uu.y*x+vv.y*y],Wv=(x,y)=>new T.Vector2(c.x+su*uu.x*x+vv.x*y,c.y+su*uu.y*x+vv.y*y);
const TL=Math.min(34,a*.42),xp0=a-TL,pw=11,PH=3.2,ST=7,sw=5.4,FL=.35,D=7.5,ys=b-D,xe=xp0-3,gates=[-30,25],GW=2.2,WALL=12.2;
const NG=[-(pw+b)/2,(pw+b)/2],GA=1.9,BW=5.2;
// gates in the two long walls: fixed ones plus a gap wherever a neighbour's entrance (entrances.js) meets this wall
// stretches of the two long walls that lie inside a neighbour with a doorway into the forum (the Macellum): its own wall stands there instead
const ex=[[],[]];
{const withDoor=EN.filter(e=>e.to===d.props.GIS_ID).map(e=>e.from),others=(FP?FP():[]).filter(o=>withDoor.includes(o.props.GIS_ID)); // only neighbours that have a doorway into the forum
 [0,1].forEach(s=>{const y=(s?1:-1)*(b-1.2);let run=null;for(let x=-a;x<=a;x+=.5){const hit=others.some(o=>inside(Wv(x,y),o.r));if(hit&&!run)run=[x-.25,x];if(hit&&run)run[1]=x+.25;if(!hit&&run){ex[s].push(run);run=null}}if(run)ex[s].push(run)})}
const free=(x0,x1,s)=>ex[s].reduce((iv,[e0,e1])=>iv.flatMap(([p,q])=>e1<=p||e0>=q?[[p,q]]:[[p,Math.max(p,e0)],[Math.min(q,e1),q]].filter(([u,v])=>v-u>.05)),[[x0,x1]]);
const keepX=(x,s)=>!ex[s].some(([e0,e1])=>x>e0-.6&&x<e1+.6);
const runs=(r,s)=>{const out=[];let cur=[];for(const p of r){if(keepX(p[0],s))cur.push(p);else{if(cur.length>1)out.push(cur);cur=[]}}if(cur.length>1)out.push(cur);return out};
const sg=[[],[]];for(const g of gates)for(const s of sg)s.push({g,w:GW});
for(const e of EN.filter(e=>e.to===id)){const X=su*((e.p.x-c.x)*uu.x+(e.p.y-c.y)*uu.y),Y=(e.p.x-c.x)*vv.x+(e.p.y-c.y)*vv.y;if(Math.abs(Y)>b-4)sg[Y<0?0:1].push({g:X,w:e.width/2})}
sg.forEach(s=>s.sort((p,q)=>p.g-q.g));
for(const i of[0,1])sg[i]=sg[i].filter(s=>keepX(s.g,i)); // no gate (or lintel) where the wall is omitted
const rects=[],FM='#cfc7b4';d.forum=true;d.cols=[];d.fm={c,uu,vv,su,a,b,xp0,pw,PH,ST,sw,gates,sg,GW,rects,L,Wv,xe,ys,NG,GA,ex};
const bx=(x0,x1,y0,y1,h0,h1,col,surf)=>{quad(L(x0,y0,h0),L(x1,y0,h0),L(x1,y0,h1),L(x0,y0,h1),col,surf);quad(L(x0,y1,h0),L(x1,y1,h0),L(x1,y1,h1),L(x0,y1,h1),col,surf);
 quad(L(x0,y0,h0),L(x0,y1,h0),L(x0,y1,h1),L(x0,y0,h1),col,surf);quad(L(x1,y0,h0),L(x1,y1,h0),L(x1,y1,h1),L(x1,y0,h1),col,surf);quad(L(x0,y0,h1),L(x1,y0,h1),L(x1,y1,h1),L(x0,y1,h1),col,surf)};
const solid=(x0,x1,y0,y1,h0,h1,col,surf)=>{bx(x0,x1,y0,y1,h0,h1,col,surf);rects.push([x0,x1,y0,y1])};
const col_=(x,y,y0,h)=>{const p=Wv(x,y);if(y0<6)d.cols.push(p);column(p,y0,h)};
part('forum: piazza floor');
quad(L(-a,-b,FL),L(a,-b,FL),L(a,b,FL),L(-a,b,FL),FM,2);
const MC='#f4efe6';
const p0=-a+D+10,p1=Math.max(p0+12,xp0-ST-10);
const px=[0,1,2].map(i=>p0+(p1-p0)*(i+.5)/3);
[-9,9].forEach((y,ri)=>{
 const row=ri===0?'south':'north';
 px.forEach((x,i)=>{
  part(`forum: marble equestrian statue plinth (${row} row, ${i+1})`);
  rects.push([x-1.7,x+1.7,y-1.25,y+1.25]);
  bx(x-1.6,x+1.6,y-1.15,y+1.15,FL,FL+.28,MC,8);
  bx(x-1.35,x+1.35,y-.95,y+.95,FL+.28,FL+.65,MC,8);
  bx(x-1.05,x+1.05,y-.75,y+.75,FL+.65,FL+2.65,MC,8);
  bx(x-1.25,x+1.25,y-.90,y+.90,FL+2.65,FL+2.95,MC,8);
  bx(x-.65,x+.65,y-.45,y+.45,FL+2.95,FL+3.08,MC,8);
  const h0=FL+.95,h1=FL+2.35,pc='#d9d2c2';
  quad(L(x-1.06,y-.55,h0),L(x-1.06,y+.55,h0),L(x-1.06,y+.55,h1),L(x-1.06,y-.55,h1),pc,8);
  quad(L(x+1.06,y-.55,h0),L(x+1.06,y+.55,h0),L(x+1.06,y+.55,h1),L(x+1.06,y-.55,h1),pc,8);
  quad(L(x-.85,y-.76,h0),L(x+.85,y-.76,h0),L(x+.85,y-.76,h1),L(x-.85,y-.76,h1),pc,8);
  quad(L(x-.85,y+.76,h0),L(x+.85,y+.76,h0),L(x+.85,y+.76,h1),L(x-.85,y+.76,h1),pc,8);
 });
});
const row=(x0,y0,x1,y1)=>{const l=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(l/4.4));return Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n])};
const rows=[row(-a+D,-ys,xe,-ys).filter(p=>keepX(p[0],0)),row(-a+D,ys,xe,ys).filter(p=>keepX(p[0],1)),row(-a+D,-ys,-a+D,ys).slice(1,-1)];
const E='#e4d9c3',beam=(r,h0,h1)=>{for(let i=0;i+1<r.length;i++){const[p,s]=[r[i],r[i+1]];bx(Math.min(p[0],s[0])-(p[0]==s[0]?.45:0),Math.max(p[0],s[0])+(p[0]==s[0]?.45:0),Math.min(p[1],s[1])-(p[1]==s[1]?.45:0),Math.max(p[1],s[1])+(p[1]==s[1]?.45:0),h0,h1,E,2)}};
const full=[...runs(row(-a+D,-ys,xe,-ys),0),...runs(row(-a+D,ys,xe,ys),1),row(-a+D,-ys,-a+D,ys)];
part('forum: portico ground-floor columns');
rows.forEach(r=>r.forEach(([x,y])=>{col_(x,y,FL,4.9);col_(x,y,6.2,3.6)}));
part('forum: portico entablature beams');
full.forEach(r=>{beam(r,5.25,6.2);beam(r,9.8,10.6)});
const roof='#b96443',lt=.4;
part('forum: south portico upper-floor slab (y=-ys)');
for(const [s0,s1] of free(-a+lt,xe,0))bx(s0,s1,-b+lt,-ys,5.6,6.0,E,2);
part('forum: north portico upper-floor slab (y=+ys)');
for(const [s0,s1] of free(-a+lt,xe,1))bx(s0,s1,ys,b-lt,5.6,6.0,E,2);
part('forum: west portico upper-floor slab (x=-a+D)');
bx(-a+lt,-a+D,-ys,ys,5.6,6.0,E,2);
part('forum: portico roofs');
for(const [s0,s1] of free(-a+lt,xe,0))quad(L(s0,-ys,10.6),L(s1,-ys,10.6),L(s1,-b+lt,WALL),L(s0,-b+lt,WALL),roof,3);
for(const [s0,s1] of free(-a+lt,xe,1))quad(L(s0,ys,10.6),L(s1,ys,10.6),L(s1,b-lt,WALL),L(s0,b-lt,WALL),roof,3);
quad(L(-a+D,-ys,10.6),L(-a+D,ys,10.6),L(-a+lt,ys,WALL),L(-a+lt,-ys,WALL),roof,3);
const WC='#caa575',wall=(x0,x1,y0,y1)=>bx(x0,x1,y0,y1,0,WALL,WC,1);
for(const [y0,y1] of[[-b,-b+.8],[b-.8,b]]){
 const side=y0<0?'south (y=-b)':'north (y=+b)';
 let x=-a;
 for(const {g,w:GW} of sg[y0<0?0:1]){
  part('forum: outer wall '+side+' segment');
  for(const [s0,s1] of free(x,g-GW,y0<0?0:1))wall(s0,s1,y0,y1);
  part('forum: outer wall '+side+' lintel over gate at x='+g);
  bx(g-GW,g+GW,y0,y1,4.2,WALL,WC,1);
  x=g+GW
 }
 part('forum: outer wall '+side+' end segment');
 for(const [s0,s1] of free(x,a,y0<0?0:1))wall(s0,s1,y0,y1)
}
part('forum: outer wall east (x=+a)');
// two brick arches let the streets north of the forum through the back wall (one each side of the temple)
{const BR='#b0623f',IN='#8f4b30',seg=(y0,y1,col,surf)=>{if(y1>y0)bx(a-.8,a,y0,y1,0,WALL,col,surf)},SP=3,N=12;let y=-b;
 for(const yc of NG){seg(y,yc-BW,WC,1);seg(yc-BW,yc-GA,BR,2);seg(yc+GA,yc+BW,BR,2);y=yc+BW;
  const top=v=>SP+Math.sqrt(Math.max(0,GA*GA-(v-yc)**2));
  for(let i=0;i<N;i++){const y1=yc-GA+2*GA*i/N,y2=yc-GA+2*GA*(i+1)/N,h1=top(y1),h2=top(y2);
   quad(L(a-.8,y1,h1),L(a-.8,y2,h2),L(a-.8,y2,WALL),L(a-.8,y1,WALL),BR,2);quad(L(a,y1,h1),L(a,y2,h2),L(a,y2,WALL),L(a,y1,WALL),BR,2);
   quad(L(a-.8,y1,h1),L(a,y1,h1),L(a,y2,h2),L(a-.8,y2,h2),IN,2)}
  for(const s of[-1,1])for(const x of[a-.83,a+.03]){const m=yc+s*(GA+1.6);quad(L(x,m-.6,1),L(x,m+.6,1),L(x,m+.6,4.2),L(x,m-.6,4.2),'#3a2a20',7)}}
 seg(y,b,WC,1)}
part('forum: outer wall west (x=-a) segment from y=-b to -GW');
wall(-a,-a+.8,-b,-GW);
part('forum: outer wall west (x=-a) segment from y=+GW to +b');
wall(-a,-a+.8,GW,b);
part('forum: outer wall west (x=-a) lintel over gate at y=0');
bx(-a,-a+.8,-GW,GW,4.2,WALL,WC,1);
const xc0=xp0+15,ce=PH+10.6,TC='#d6cbb2';
const mcol_=(x,y,y0,h)=>{const p=Wv(x,y);if(y0<6)d.cols.push(p);column(p,y0,h,MC,8)};
part('forum: Temple of Jupiter podium');
bx(xp0,a-1,-pw,pw,0,PH,TC,2);
part('forum: Temple of Jupiter stair');
for(let i=0;i<10;i++)bx(xp0-ST+ST*i/10,xp0,-sw,sw,0,PH*(i+1)/10,MC,8);
part('forum: Temple of Jupiter stair side walls');
rects.push([xp0-ST,xp0,sw,sw+.5],[xp0-ST,xp0,-sw-.5,-sw]);bx(xp0-ST,xp0,sw,sw+.5,0,PH,MC,8);bx(xp0-ST,xp0,-sw-.5,-sw,0,PH,MC,8);
part('forum: Temple of Jupiter front columns');
for(let i=0;i<6;i++)mcol_(xp0+3.5,-9+3.6*i,PH,9.4);
part('forum: Temple of Jupiter side columns');
for(const y of[-9,9])for(const x of[xp0+8,xp0+12.5])mcol_(x,y,PH,9.4);
part('forum: Temple of Jupiter cella entablature');
bx(xp0+2.5,xc0,-10,10,PH+9.4,ce,E,2);
const cw=(x0,x1,y0,y1)=>{bx(x0,x1,y0,y1,PH,ce,'#e8d8b8',0);rects.push([x0,x1,y0,y1])};
part('forum: Temple of Jupiter cella walls');
cw(xc0,xc0+.9,-7.5,-1.6);cw(xc0,xc0+.9,1.6,7.5);
part('forum: Temple of Jupiter cella lintel');
bx(xc0,xc0+.9,-1.6,1.6,PH+3.6,ce,'#e8d8b8',0);
part('forum: Temple of Jupiter cella walls');
cw(xc0,a-1,-7.5,-6.6);cw(xc0,a-1,6.6,7.5);cw(a-1.9,a-1,-7.5,7.5);
part('forum: Temple of Jupiter roof');
const rh=ce+4.2,x0=xp0+1.5;
quad(L(x0,-10.4,ce),L(a-1,-10.4,ce),L(a-1,0,rh),L(x0,0,rh),roof,3);quad(L(x0,10.4,ce),L(a-1,10.4,ce),L(a-1,0,rh),L(x0,0,rh),roof,3);
part('forum: Temple of Jupiter pediment');
tri(L(x0,-10.4,ce),L(x0,10.4,ce),L(x0,0,rh),'#b1442e',0);tri(L(a-1,-10.4,ce),L(a-1,10.4,ce),L(a-1,0,rh),'#eadfc6',0);
part('forum: triumphal arches');
for(const yc of[-(pw+b)/2,(pw+b)/2]){const xa=xp0+2;solid(xa,xa+4,yc-3.7,yc-2.2,FL,6.2,E,2);solid(xa,xa+4,yc+2.2,yc+3.7,FL,6.2,E,2);bx(xa,xa+4,yc-3.7,yc+3.7,6.2,7.6,E,2);bx(xa+.4,xa+3.6,yc-3.2,yc+3.2,7.6,9.2,E,2)}}
function forumBlocked(x,z,R){const d=LM;if(!d)return false;const f=d.fm,dx=x-f.c.x,dz=z-f.c.y,X=f.su*(dx*f.uu.x+dz*f.uu.y),Y=dx*f.vv.x+dz*f.vv.y,{a,b}=f;
if(Math.abs(X)>a+R||Math.abs(Y)>b+R)return false;
if(Math.abs(X)>a-R||(Math.abs(Y)>b-R&&!f.ex[Y<0?0:1].some(([e0,e1])=>X>e0&&X<e1))){const side=Math.abs(Y)>b-R&&Math.abs(X)<a-R&&f.sg[Y<0?0:1].some(({g,w})=>Math.abs(X-g)<w-R),south=X<0&&Math.abs(Y)<f.GW-R&&X<-a+R,north=X>a-R&&f.NG.some(g=>Math.abs(Y-g)<f.GA-R);return !(side||south||north)}
if(d.fm.rects.some(r=>X>r[0]-R&&X<r[1]+R&&Y>r[2]-R&&Y<r[3]+R))return true;
if(X>f.xp0-R&&Math.abs(Y)<f.pw+R&&!(X>f.xp0+R&&Math.abs(Y)<f.pw-R)&&!(X<f.xp0+R&&Math.abs(Y)<f.sw-R))return true;
return false}
function forumHeight(x,z){const d=LM;if(!d)return 0;const f=d.fm,dx=x-f.c.x,dz=z-f.c.y,X=f.su*(dx*f.uu.x+dz*f.uu.y),Y=dx*f.vv.x+dz*f.vv.y;
if(Math.abs(Y)<f.sw&&X>f.xp0-f.ST&&X<f.xp0)return f.PH*(X-f.xp0+f.ST)/f.ST;return X>=f.xp0&&X<f.a&&Math.abs(Y)<f.pw?f.PH:0}
function forumStart(d){const f=d.fm;return{p:f.Wv(-40,0),c:f.Wv(f.xp0,0)}}
