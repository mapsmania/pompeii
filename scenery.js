// Distant scenery: Vesuvius and a hazy plain that fades into the sky, so the city has a horizon.
// One mesh with baked lighting and haze (no lights, no shadows), so it costs almost nothing per frame.
// Shape: the 79 AD mountain, a single broad cone with a truncated, slightly hollow summit. Set HEIGHT to ~1281 for a modern-sized one.
export const VESUVIUS={lat:40.8214656,lon:14.4263493,HEIGHT:1900,FOOT:8500,RMAX:22000,HAZE:'#b9cbd3'};
export function addScenery(T,scene,project,o=VESUVIUS){
 const [sx,sz]=project([o.lon,o.lat]),{HEIGHT:H,FOOT,RMAX,HAZE}=o;
 const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},sm=t=>t*t*(3-2*t);
 const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);return hash(i,j)*(1-u)*(1-v)+hash(i+1,j)*u*(1-v)+hash(i,j+1)*(1-u)*v+hash(i+1,j+1)*u*v};
 const prof=r=>H*Math.pow(Math.max(0,1-r/FOOT),2.6),RIM=420;
 const height=(r,t,x,z)=>{let h=prof(r);if(r<FOOT){const fade=Math.min(1,r/700)*Math.min(1,(FOOT-r)/1500);
   h*=1+fade*(.05*Math.sin(t*29+noise(x*.0004,z*.0004)*6)+.1*(noise(x*.0012,z*.0012)-.5)); // gullies and ridges
   if(r<RIM)h=prof(RIM)*(1+.02*noise(x*.01,z*.01))-70*(1-(r/RIM)**2)}return h};
 const NR=110,NT=180,pos=[],rr=[];
 for(let i=0;i<=NR;i++){const r=RMAX*Math.pow(i/NR,1.7);for(let j=0;j<=NT;j++){const t=j/NT*Math.PI*2,x=sx+r*Math.cos(t),z=sz+r*Math.sin(t);pos.push(x,height(r,t,x-sx,z-sz)-.4,z);rr.push(r)}}
 const idx=[];for(let i=0;i<NR;i++)for(let j=0;j<NT;j++){const a=i*(NT+1)+j,b=a+1,c=a+NT+1,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const nrm=g.attributes.normal,flip=nrm.getY(Math.floor(nrm.count/2))<0?-1:1,col=[],c=new T.Color(),hz=new T.Color(HAZE),sun=new T.Vector3(-500,700,350).normalize();
 const pal=k=>new T.Color(k),vine=pal('#7d8f3e'),wood=pal('#46653a'),scree=pal('#8b7a66'),ash=pal('#a39d96'),near=pal('#a99f82'),farm=pal('#80955a');
 for(let v=0;v<pos.length/3;v++){const x=pos[v*3],y=pos[v*3+1]+.4,z=pos[v*3+2],f=y/H,d=Math.hypot(x,z),n=noise(x*.002,z*.002),
  base=f<.02?near.clone().lerp(farm,Math.min(1,Math.max(0,(d-3000)/3000))):f<.1?vine.clone().lerp(wood,f/.1):f<.5?wood.clone().lerp(scree,(f-.1)/.4):scree.clone().lerp(ash,Math.min(1,(f-.5)/.4));
  base.offsetHSL(0,0,(n-.5)*.08);
  const lit=.5+.5*Math.max(0,flip*(nrm.getX(v)*sun.x+nrm.getY(v)*sun.y+nrm.getZ(v)*sun.z));c.copy(base).multiplyScalar(.55+.6*lit);
  const haze=Math.max(1-Math.exp(-d/16000),sm(Math.min(1,Math.max(0,(rr[v]-.72*RMAX)/(.28*RMAX)))));c.lerp(hz,Math.min(1,haze));col.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:4}));
 m.frustumCulled=false;m.name='vesuvius';scene.add(m);return m}
