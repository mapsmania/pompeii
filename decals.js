// Painted notices, graffiti and shop signs: small textured quads on street-facing walls, placed beside and above doors.
// One atlas texture (drawn here on a canvas) and one mesh. Positions come from the door layout the core already computes.
// Atlas 2048x1024:  notices 8 x (256x512) | shop signs 8 x (256x256) | graffiti 16 x (256x128)
const NOTICES=[['M·HOLCONIVM','PRISCVM','IIVIR·I·D','O·V·F'],['C·CVSPIVM','PANSAM','AED·O·V·F'],['CN·HELVIVM','SABINVM','AED·O·V·F'],['L·CEIVM','SECVNDVM','IIVIR·O·V·F'],['A·VETTIVM','FIRMVM','AED·O·V·F'],['M·CASELLIVM','MARCELLVM','AED·O·V·F'],
 ['CN·ALLEIVM','NIGIDIVM','MAIVM','IIVIR·I·D'],['T·SVEDIVM','CLEMENTEM','AED·O·V·F']];                       // 0-5 painted red, 6-7 black
const GRAFFITI=['QVISQVIS AMAT VALEAT','SALVE LVCRVM','HIC HABITAT FELICITAS','FVLLONES VLVLAMQVE CANO','SABINA TE AMAT','VIBIVS RESTITVTVS HIC','CVRA VT VALEAS','MARCVS HIC FVIT','OPPI EMBOLARI FVR','AVE VALE'];
const tally=g=>{for(let k=0;k<4;k++){g.beginPath();g.moveTo(40+k*22,30);g.lineTo(44+k*22,96);g.stroke()}g.beginPath();g.moveTo(26,80);g.lineTo(130,38);g.stroke()};
const ship=g=>{g.beginPath();g.moveTo(40,84);g.quadraticCurveTo(128,118,214,76);g.lineTo(190,84);g.moveTo(128,96);g.lineTo(128,20);g.moveTo(128,24);g.lineTo(176,64);g.lineTo(128,66);g.stroke()};
const face=g=>{g.beginPath();g.arc(128,64,30,0,6.28);g.moveTo(118,56);g.lineTo(118,58);g.moveTo(140,56);g.lineTo(140,58);g.moveTo(116,76);g.quadraticCurveTo(128,86,142,74);g.stroke()};
const ICONS=[ // shop signs
 g=>{g.fillStyle='#8a3f24';g.beginPath();g.moveTo(108,60);g.quadraticCurveTo(70,120,112,190);g.lineTo(118,222);g.lineTo(138,222);g.lineTo(144,190);g.quadraticCurveTo(186,120,148,60);g.closePath();g.fill();g.fillRect(112,40,32,26);g.strokeStyle='#2a1a10';g.lineWidth=5;g.beginPath();g.moveTo(108,70);g.bezierCurveTo(70,60,66,110,100,116);g.moveTo(148,70);g.bezierCurveTo(186,60,190,110,156,116);g.stroke()},
 g=>{g.fillStyle='#b9772f';g.beginPath();g.ellipse(128,130,86,58,0,0,6.28);g.fill();g.strokeStyle='#5a3416';g.lineWidth=6;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(128+k*26-12,84);g.quadraticCurveTo(128+k*26,130,128+k*26-12,176);g.stroke()}},
 g=>{g.fillStyle='#7a2a22';g.beginPath();g.moveTo(52,100);g.lineTo(204,100);g.quadraticCurveTo(190,170,128,176);g.quadraticCurveTo(66,170,52,100);g.fill();g.fillRect(122,170,12,40);g.fillRect(86,206,84,10);g.strokeStyle='#2a1a10';g.lineWidth=7;g.beginPath();g.moveTo(52,100);g.quadraticCurveTo(26,100,34,140);g.moveTo(204,100);g.quadraticCurveTo(230,100,222,140);g.stroke()},
 g=>{g.strokeStyle='#8c6a1c';g.lineWidth=8;g.beginPath();g.moveTo(128,226);g.lineTo(128,60);g.stroke();g.fillStyle='#c9a037';for(let k=0;k<5;k++)for(const s of[-1,1]){g.beginPath();g.ellipse(128+s*16,70+k*26,9,17,s*.5,0,6.28);g.fill()}},
 g=>{g.fillStyle='#4a6a7a';g.beginPath();g.ellipse(128,128,84,42,0,0,6.28);g.fill();g.beginPath();g.moveTo(206,128);g.lineTo(240,98);g.lineTo(240,158);g.fill();g.fillStyle='#e8e0cc';g.beginPath();g.arc(70,118,8,0,6.28);g.fill()},
 g=>{g.fillStyle='#2a2623';g.fillRect(60,150,136,24);g.fillRect(104,174,48,48);g.save();g.translate(150,100);g.rotate(-.5);g.fillRect(-12,-70,24,100);g.fillStyle='#6a4a2a';g.fillRect(-10,28,20,70);g.restore()}];
function atlas(T,R){let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
 const ragged=(x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();const j=()=>(rnd()-.5)*10;g.moveTo(x+6+j(),y+6+j());for(let t=0;t<=1;t+=.1)g.lineTo(x+6+t*(w-12),y+6+j());for(let t=0;t<=1;t+=.1)g.lineTo(x+w-6+j(),y+6+t*(h-12));for(let t=1;t>=0;t-=.1)g.lineTo(x+6+t*(w-12),y+h-6+j());for(let t=1;t>=0;t-=.1)g.lineTo(x+6+j(),y+6+t*(h-12));g.closePath();g.fill()};
 NOTICES.forEach((lines,i)=>{const x=i*256,red=i<6;ragged(x,0,256,512,'#e6dfcb');g.fillStyle=red?'#9c2a20':'#1d1a18';
  const step=Math.min(112,400/lines.length);lines.forEach((ln,k)=>{let size=Math.min(56,Math.floor(188/(ln.length*.62)));g.font=`700 ${size}px Georgia,'Times New Roman',serif`;
   let cx=x+128-(g.measureText?g.measureText(ln).width/2:0);if(!isFinite(cx))cx=x+128-ln.length*size*.3;
   [...ln].forEach(ch=>{const w=g.measureText(ch).width||size*.6;g.save();g.translate(cx+w/2,256+(k-(lines.length-1)/2)*step+(rnd()-.5)*4);g.rotate((rnd()-.5)*.06);g.globalAlpha=.85+rnd()*.15;g.fillText(ch,0,0);g.restore();cx+=w*.96})})});
 ICONS.forEach((icon,i)=>{const x=i*256,y=512;g.fillStyle='#d9c9a0';g.fillRect(x+8,y+8,240,240);g.strokeStyle='#8a2f22';g.lineWidth=8;g.strokeRect(x+14,y+14,228,228);g.save();g.translate(x,y);g.scale(.8,.8);g.translate(32,28);icon(g);g.restore()});
 const gx=i=>[(i%8)*256,768+Math.floor(i/8)*128];
 for(let i=0;i<16;i++){const [x,y]=gx(i);g.save();g.translate(x,y);g.strokeStyle='rgba(48,44,40,.9)';g.fillStyle='rgba(48,44,40,.9)';g.lineWidth=3;g.lineCap='round';
  if(i<10){const t=GRAFFITI[i],size=Math.min(30,Math.floor(236/(t.length*.6)));g.font=`italic 600 ${size}px Georgia,serif`;g.translate(128,64);g.rotate((rnd()-.5)*.08);g.fillText(t,0,0)}else if(i<13)tally(g);else if(i===13)ship(g);else if(i===14)face(g);else{g.font='italic 600 26px Georgia,serif';g.translate(128,64);g.fillText('VIII',0,0)}
  g.restore()}
 const tex=new T.CanvasTexture(c);tex.anisotropy=R?R.capabilities.getMaxAnisotropy():1;return tex}
const hash=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rngOf=seed=>{let s=seed||1;return()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296};
// B: buildings from the core; layout(d) returns {doors:[{p,u,o,room,width}]}; uses index 5 shops, 6 workshops, 7 entertainment
export function addDecals({T,scene,renderer,B,layout}){
 const pos=[],uv=[],nor=[],idx=[],stats={notices:0,graffiti:0,signs:0},AW=2048,AH=1024;
 const quad=(p,r,o,y0,y1,w,cell)=>{const [px,py,pw,ph]=cell,n=pos.length/3,base=p.clone().addScaledVector(o,.035),a=base.clone().addScaledVector(r,-w/2),b=base.clone().addScaledVector(r,w/2);
  pos.push(a.x,y0,a.y,b.x,y0,b.y,b.x,y1,b.y,a.x,y1,a.y);for(let k=0;k<4;k++)nor.push(o.x,0,o.y);
  uv.push(px/AW,1-(py+ph)/AH,(px+pw)/AW,1-(py+ph)/AH,(px+pw)/AW,1-py/AH,px/AW,1-py/AH);idx.push(n,n+1,n+2,n,n+2,n+3)};
 const notice=i=>[i*256,0,256,512],sign=i=>[i*256,512,256,256],graf=i=>[(i%8)*256,768+Math.floor(i/8)*128,256,128];
 for(const d of B){if(d.lm||d.k===0||d.k===1||d.k===8||!d.H||d.H<3.6)continue;const doors=(d.open||(d.open=layout(d))).doors,rng=rngOf(hash(d.props.GIS_ID));
  const shopLike=d.uses.some(u=>u===5||u===6||u===7);
  doors.forEach(door=>{const p=door.p,o=door.o,r=new T.Vector2(o.y,-o.x),half=(door.width||(shopLike?2.8:1.7))/2,room=door.room/2-.3; // r runs left to right for someone facing the wall
   if(shopLike&&d.H>=4.3&&rng()<.5){const ic=d.uses.includes(6)?[5,1,3][Math.floor(rng()*3)]:d.uses.includes(7)?[0,2,4][Math.floor(rng()*3)]:[1,3,4,0][Math.floor(rng()*4)];quad(p,r,o,3.05,4.15,1.1,sign(ic));stats.signs++}
   for(const s of[-1,1]){const off=half+.95;
    if(rng()<.55&&off+.5<room){const c=p.clone().addScaledVector(r,s*off),y0=1.1+rng()*.5;quad(c,r,o,y0,Math.min(y0+1.8,d.H-.3),.9,notice(Math.floor(rng()*8)));stats.notices++}
    if(rng()<.35){const off2=half+2.2+rng()*2;if(off2+.7<room){const c=p.clone().addScaledVector(r,s*off2),y0=1.2+rng()*.6;quad(c,r,o,y0,y0+.6,1.2,graf(Math.floor(rng()*16)));stats.graffiti++}}}})}
 if(!idx.length)return stats;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const m=new T.Mesh(g,new T.MeshLambertMaterial({map:atlas(T,renderer),alphaTest:.4,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;m.name='decals';scene.add(m);return stats}
