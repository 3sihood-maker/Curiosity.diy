/* Curiosity.diy gallery — procedural models + bake engine (three r128 UMD global THREE) */
(function(glob){
'use strict';
const RS=512;

/* ---------- textures ---------- */
function woodTex(base, streak){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle=base;x.fillRect(0,0,256,256);
  for(let i=0;i<120;i++){x.globalAlpha=0.04+Math.random()*0.10;x.strokeStyle=streak;x.lineWidth=0.6+Math.random()*1.6;
    const y=Math.random()*256;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(85,y+(Math.random()*8-4),170,y+(Math.random()*8-4),256,y+(Math.random()*6-3));x.stroke();}
  x.globalAlpha=1;
  for(let k=0;k<3;k++){const kx=30+Math.random()*196,ky=30+Math.random()*196;const r=4+Math.random()*7;
    for(let rr=r;rr>0;rr-=1.4){x.globalAlpha=0.10;x.strokeStyle=streak;x.beginPath();x.ellipse(kx,ky,rr,rr*0.7,0,0,7);x.stroke();}}
  x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
function patternTex(){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle='#faf1dd';x.fillRect(0,0,256,256);
  const cols=['#1e6076','#e9a227','#c8502e','#4f9d6c'];
  for(let gy=0;gy<4;gy++)for(let gx=0;gx<4;gx++){const cx=gx*64+32,cy=gy*64+32;const col=cols[(gx+gy)%cols.length];
    x.fillStyle=col;x.save();x.translate(cx,cy);x.rotate((gx+gy)*0.6);
    if((gx+gy)%2===0){x.beginPath();for(let a=0;a<6;a++){const an=a/6*Math.PI*2;const r=a%2?8:18;x.lineTo(Math.cos(an)*r,Math.sin(an)*r);}x.closePath();x.fill();}
    else{x.beginPath();x.arc(0,0,15,0,7);x.fill();x.fillStyle='#f3ead6';x.beginPath();x.arc(0,0,7,0,7);x.fill();}
    x.restore();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}

/* ---------- materials ---------- */
const WOOD=woodTex('#b07d40','#6b4a21');
function ply(col){const m=new THREE.MeshStandardMaterial({color:col||0xc08a4a,roughness:0.72,metalness:0,map:WOOD.clone()});m.color.convertSRGBToLinear();m.map.encoding=THREE.sRGBEncoding;m.map.repeat.set(1,1);return m;}
function paint(col){const m=new THREE.MeshStandardMaterial({color:col,roughness:0.58,metalness:0,map:WOOD.clone()});m.color.convertSRGBToLinear();m.map.encoding=THREE.sRGBEncoding;m.map.repeat.set(1,1);return m;}
function brass(){const m=new THREE.MeshStandardMaterial({color:0xc9972e,roughness:0.3,metalness:1});m.color.convertSRGBToLinear();return m;}
function steel(){const m=new THREE.MeshStandardMaterial({color:0xb8bfc7,roughness:0.22,metalness:1});m.color.convertSRGBToLinear();return m;}
function pla(col){const m=new THREE.MeshStandardMaterial({color:col,roughness:0.45,metalness:0.02});m.color.convertSRGBToLinear();return m;}
function acryl(col){const m=new THREE.MeshPhysicalMaterial({color:col,roughness:0.12,metalness:0,transparent:true,opacity:0.78,clearcoat:1,clearcoatRoughness:0.08});m.color.convertSRGBToLinear();return m;}
function paper(map){return new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.9,metalness:0,map:map});}

function mesh(geo,mat){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;return m;}
function gear(r,teeth,th,mat){
  const g=new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r,r,th,36),mat));
  const tooth=new THREE.BoxGeometry(r*0.26,th,r*0.3);
  for(let i=0;i<teeth;i++){const a=i/teeth*Math.PI*2;const t=mesh(tooth,mat);t.position.set(Math.cos(a)*r,0,Math.sin(a)*r);t.rotation.y=-a;g.add(t);}
  g.add(mesh(new THREE.CylinderGeometry(r*0.18,r*0.18,th*1.2,20),mat.clone?mat:mat)); // hub
  return g;
}

/* ---------- models ---------- */
function buildBox(){
  const g=new THREE.Group();const t=0.26,W=3.0,D=2.1,H=1.5;const m=ply(0xc08a4a);
  const P=(w,h,d)=>mesh(new THREE.BoxGeometry(w,h,d),m);
  let e=P(W,t,D);e.position.y=t/2;g.add(e);
  e=P(W,H,t);e.position.set(0,H/2,-D/2+t/2);g.add(e);
  e=P(W,H*0.6,t);e.position.set(0,H*0.3,D/2-t/2);g.add(e);
  e=P(t,H,D-2*t);e.position.set(-W/2+t/2,H/2,0);g.add(e);
  e=P(t,H,D-2*t);e.position.set(W/2-t/2,H/2,0);g.add(e);
  const tb=0.26;for(const sx of[-1,1])for(let z=-D/2+tb;z<D/2-tb+0.01;z+=tb*2){e=P(t,tb,tb);e.position.set(sx*(W/2-t/2),H+tb/2,z);g.add(e);}
  const lid=P(W,t,D);lid.position.set(0,H*0.52,-D/2-0.22);lid.rotation.x=-0.34;g.add(lid);
  return g;
}
function buildMandala(){
  const g=new THREE.Group();const cols=[0x1e6076,0xe9a227,0xc8502e,0x4f9d6c];const t=0.12;
  const radii=[1.9,1.5,1.1,0.6];
  radii.forEach((r,i)=>{
    const ring=new THREE.Group();
    ring.add(mesh(new THREE.CylinderGeometry(r,r,t,48),paint(cols[i%cols.length])));
    const n=8+i*2;const hole=new THREE.CylinderGeometry(r*0.12,r*0.12,t*1.4,16);
    for(let k=0;k<n;k++){const a=k/n*Math.PI*2;const h=mesh(hole,paint(0x3a2a18));h.position.set(Math.cos(a)*r*0.72,0,Math.sin(a)*r*0.72);ring.add(h);}
    ring.position.y=t/2+i*t*1.05;ring.rotation.y=i*0.3;g.add(ring);
  });
  g.rotation.x=0; return g;
}
function buildJigsaw(){
  const g=new THREE.Group();const t=0.3,s=1.1;const cols=[0xc8502e,0xe9a227,0x1e6076,0x4f9d6c];
  function piece(col){const grp=new THREE.Group();grp.add(mesh(new THREE.BoxGeometry(s,t,s),paint(col)));
    const kn=new THREE.CylinderGeometry(s*0.22,s*0.22,t,16);
    const k1=mesh(kn,paint(col));k1.rotation.z=Math.PI/2;k1.position.set(s*0.5,0,0);grp.add(k1);
    return grp;}
  const pos=[[-s*0.55,0],[s*0.55,0.1],[-s*0.05,-s*0.9],[s*0.5,-s*0.95]];
  pos.forEach((p,i)=>{const pc=piece(cols[i]);pc.position.set(p[0],t/2,p[1]);pc.rotation.y=(Math.random()-0.5)*0.25;g.add(pc);});
  return g;
}
function buildFlower(){
  const g=new THREE.Group();const layers=[{r:1.9,n:10,c:0xc8502e,p:0},{r:1.45,n:9,c:0xe9a227,p:0.3},{r:1.0,n:8,c:0xf0c04a,p:0.6}];
  const t=0.12;
  layers.forEach((L,li)=>{
    const ring=new THREE.Group();
    for(let k=0;k<L.n;k++){const a=k/L.n*Math.PI*2+L.p;const petal=mesh(new THREE.SphereGeometry(L.r*0.42,14,10),paint(L.c));
      petal.scale.set(1,0.28,0.62);petal.position.set(Math.cos(a)*L.r*0.6,0,Math.sin(a)*L.r*0.6);petal.rotation.y=-a;ring.add(petal);}
    ring.position.y=t/2+li*0.17;g.add(ring);
  });
  const c=mesh(new THREE.CylinderGeometry(0.5,0.5,0.16,24),paint(0x5a3b1c));c.position.y=0.17*3;g.add(c);
  return g;
}
function buildGearSculpture(){
  const g=new THREE.Group();const board=mesh(new THREE.BoxGeometry(3.6,0.24,2.4),ply(0xad7a38));board.position.y=0.12;g.add(board);
  const specs=[[0.95,22,'ply',-1.0,-0.1],[0.66,16,'brass',0.12,0.25],[0.46,11,'steel',1.18,-0.25]];
  const yg=0.24+0.12;
  specs.forEach((s,i)=>{const mat=s[2]==='ply'?ply(0xc9953f):(s[2]==='brass'?brass():steel());
    const gr=gear(s[0],s[1],0.24,mat);gr.position.set(s[3],yg,s[4]);gr.rotation.y=i*0.4;g.add(gr);
    const peg=mesh(new THREE.CylinderGeometry(0.09,0.09,0.62,14),steel());peg.position.set(s[3],yg,s[4]);g.add(peg);
  });
  return g;
}
function buildMovement(){
  const g=new THREE.Group();const board=mesh(new THREE.BoxGeometry(2.4,0.22,1.8),ply(0xb9833f));board.position.y=0.11;g.add(board);
  const disc=gear(0.8,18,0.2,ply(0xc9953f));disc.position.set(-0.5,0.32,0);g.add(disc);
  const crankPeg=mesh(new THREE.CylinderGeometry(0.07,0.07,0.5,12),brass());crankPeg.position.set(-0.5+0.5,0.45,0);g.add(crankPeg);
  const arm=mesh(new THREE.BoxGeometry(1.8,0.12,0.26),ply(0xd8b26a));arm.position.set(0.35,0.5,0);arm.rotation.y=0.2;g.add(arm);
  const pin=mesh(new THREE.CylinderGeometry(0.06,0.06,0.5,12),steel());pin.position.set(1.15,0.45,0.2);g.add(pin);
  return g;
}
function buildShadowBox(){
  const g=new THREE.Group();const fr=1.9,t=0.14;
  const frame=mesh(new THREE.BoxGeometry(fr*2+0.3,fr*1.5+0.3,0.2),ply(0x8a5a28));frame.position.z=-0.5;frame.position.y=fr*0.75;g.add(frame);
  const layerCols=[0x2b5a6e,0x3f7d5c,0x6ba06a,0xe9c06a];
  layerCols.forEach((c,i)=>{
    const z=-0.35+i*0.22;const w=fr*2-i*0.1;
    const base=mesh(new THREE.BoxGeometry(w,0.5+i*0.25,t),paint(c));base.position.set(0,0.3+i*0.1,z);g.add(base);
    // hills/trees silhouette as bumps
    for(let k=0;k<3;k++){const tree=mesh(new THREE.ConeGeometry(0.22,0.6,8),paint(c));tree.position.set(-w*0.3+k*w*0.3,0.7+i*0.1,z);g.add(tree);}
  });
  return g;
}
function buildEarrings(){
  const g=new THREE.Group();
  [-0.7,0.7].forEach((xx,idx)=>{
    const col=idx?0x1e6076:0xc8502e;
    const shp=mesh(new THREE.CylinderGeometry(0.6,0.6,0.08,6),acryl(col));shp.rotation.x=Math.PI/2;shp.position.set(xx,0.6,0);g.add(shp);
    const hook=mesh(new THREE.TorusGeometry(0.16,0.03,10,20,Math.PI*1.4),brass());hook.position.set(xx,1.25,0);g.add(hook);
    const link=mesh(new THREE.TorusGeometry(0.06,0.02,8,16),brass());link.position.set(xx,1.02,0);g.add(link);
  });
  g.rotation.x=-0.1;return g;
}
function buildPattern(){
  const g=new THREE.Group();
  function sheet(rep){const map=patternTex();map.repeat.set(rep,rep);map.encoding=THREE.sRGBEncoding;
    const top=paper(map);const side=new THREE.MeshStandardMaterial({color:0xf3ead6,roughness:0.9});side.color.convertSRGBToLinear();
    const geo=new THREE.BoxGeometry(2.4,0.05,1.9);const m=new THREE.Mesh(geo,[side,side,top,side,side,side]);m.castShadow=true;m.receiveShadow=true;return m;}
  const c1=sheet(2);c1.position.y=0.025;c1.rotation.y=-0.12;g.add(c1);
  const c2=sheet(2);c2.position.set(0.7,0.09,0.55);c2.rotation.y=0.35;g.add(c2);
  return g;
}
function buildTraced(){
  const g=new THREE.Group();const board=mesh(new THREE.BoxGeometry(2.2,2.6,0.18),ply(0xd8b876));board.rotation.x=-Math.PI/2;board.position.y=0.09;g.add(board);
  // botanical silhouette: a stem with leaves raised
  const dark=paint(0x294a39);
  const stem=mesh(new THREE.BoxGeometry(0.1,0.1,1.9),dark);stem.position.set(0,0.22,0);g.add(stem);
  for(let i=0;i<5;i++){const z=-0.8+i*0.4;const side=i%2?1:-1;const leaf=mesh(new THREE.SphereGeometry(0.34,12,8),dark);
    leaf.scale.set(0.5,0.18,0.28);leaf.position.set(side*0.35,0.22,z);leaf.rotation.y=side*0.7;g.add(leaf);}
  return g;
}
function buildVase(){
  const pts=[];for(let i=0;i<=24;i++){const tt=i/24;const y=tt*3.0;
    const base=0.55+0.5*Math.sin(tt*Math.PI); // belly
    const r=Math.max(0.12,base*(0.8+0.12*Math.cos(tt*22)));pts.push(new THREE.Vector2(r,y));}
  const geo=new THREE.LatheGeometry(pts,64);geo.computeVertexNormals();
  const m=mesh(geo,pla(0xcf6a4a));return wrap(m);
}
function buildFidget(){
  const g=new THREE.Group();const body=new THREE.Group();
  body.add(mesh(new THREE.CylinderGeometry(0.55,0.55,0.4,28),pla(0x1e6076)));
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const arm=mesh(new THREE.CylinderGeometry(0.5,0.5,0.4,24),pla(0xe9a227));
    arm.position.set(Math.cos(a)*1.1,0,Math.sin(a)*1.1);body.add(arm);
    const link=mesh(new THREE.BoxGeometry(1.1,0.3,0.5),pla(0x1e6076));link.position.set(Math.cos(a)*0.55,0,Math.sin(a)*0.55);link.rotation.y=-a;body.add(link);}
  body.add(mesh(new THREE.CylinderGeometry(0.22,0.22,0.5,20),steel()));
  body.rotation.x=Math.PI/2;g.add(body);return g;
}
function buildPuzzle3D(){
  const g=new THREE.Group();const cols=[0xc8502e,0xe9a227,0x1e6076,0x4f9d6c,0xf0c04a];
  const s=0.8;let i=0;
  for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(let z=0;z<2;z++){
    const b=mesh(new THREE.BoxGeometry(s*0.96,s*0.96,s*0.96),pla(cols[(x+y+z+i)%cols.length]));
    const ex=(x?1:-1)*0.06,ez=(z?1:-1)*0.06;
    b.position.set(x*s-s/2+ex,y*s+s/2,z*s-s/2+ez);
    // knob
    const kn=mesh(new THREE.CylinderGeometry(s*0.16,s*0.16,s*0.3,12),pla(cols[(x+y+z+i)%cols.length]));
    kn.rotation.z=Math.PI/2;kn.position.set(x*s-s/2+ex+s*0.5,y*s+s/2,z*s-s/2+ez);b.add(kn);
    g.add(b);i++;}
  return g;
}
function buildBoomerang(){
  const g=new THREE.Group();const arm=()=>{const a=mesh(new THREE.BoxGeometry(2.2,0.18,0.6),pla(0xc8502e));
    // airfoil-ish taper via scale
    return a;};
  for(let i=0;i<3;i++){const a=arm();a.position.set(1.0,0,0);const wrap=new THREE.Group();wrap.add(a);a.position.x=0.9;
    wrap.rotation.y=i/3*Math.PI*2;g.add(wrap);}
  // center
  g.add(mesh(new THREE.CylinderGeometry(0.5,0.5,0.2,20),pla(0xe9a227)));
  g.rotation.x=-Math.PI/2.6; // lean so it reads
  return wrap2(g);
}
function wrap(m){const g=new THREE.Group();g.add(m);return g;}
function wrap2(x){return x;}

const CATALOG={
  box:buildBox, mandala:buildMandala, jigsaw:buildJigsaw, flower:buildFlower,
  gears:buildGearSculpture, movement:buildMovement, shadowbox:buildShadowBox,
  earrings:buildEarrings, pattern:buildPattern, traced:buildTraced,
  vase:buildVase, fidget:buildFidget, puzzle3d:buildPuzzle3D, boomerang:buildBoomerang
};

/* ---------- engine ---------- */
let renderer=null, ENV=null;
function initRenderer(){
  if(renderer) return;
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.setSize(RS,RS);renderer.setPixelRatio(1);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.92;
  const c=document.createElement('canvas');c.width=64;c.height=32;const x=c.getContext('2d');
  const grd=x.createLinearGradient(0,0,0,32);grd.addColorStop(0,'#ffe9c8');grd.addColorStop(0.5,'#d8c6a4');grd.addColorStop(1,'#5a4a34');
  x.fillStyle=grd;x.fillRect(0,0,64,32);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;
  const pm=new THREE.PMREMGenerator(renderer);ENV=pm.fromEquirectangular(t).texture;t.dispose();pm.dispose();
}
function newScene(){
  const s=new THREE.Scene();s.environment=ENV;
  const hemi=new THREE.HemisphereLight(0xfff2dc,0x4a3c28,0.42);hemi.color.convertSRGBToLinear();s.add(hemi);
  const key=new THREE.DirectionalLight(0xfff0d6,2.0);key.position.set(3.4,5.8,2.6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  const d=7;Object.assign(key.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:0.5,far:34});key.shadow.bias=-0.0015;s.add(key);
  const rim=new THREE.DirectionalLight(0xbfe0ff,0.4);rim.position.set(-4,2.6,-3.2);s.add(rim);
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:0.3}));
  plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;s.add(plane);
  return s;
}
function bake(key){
  initRenderer();
  const group=CATALOG[key]();
  const scene=newScene();scene.add(group);
  const bb=new THREE.Box3().setFromObject(group);const c=bb.getCenter(new THREE.Vector3());const sz=bb.getSize(new THREE.Vector3());
  group.position.x-=c.x;group.position.z-=c.z;group.position.y-=bb.min.y;
  const radius=Math.max(sz.x,sz.y,sz.z);
  const cam=new THREE.PerspectiveCamera(32,1,0.1,120);
  const el=27*Math.PI/180,az=-24*Math.PI/180,dist=radius*2.6;
  cam.position.set(Math.sin(az)*Math.cos(el)*dist,Math.sin(el)*dist+sz.y*0.12,Math.cos(az)*Math.cos(el)*dist);
  cam.lookAt(0,sz.y*0.42,0);
  renderer.render(scene,cam);
  const p=new THREE.Vector3(0,0,0).project(cam);
  const baseX=(p.x*0.5+0.5)*RS,baseY=(-p.y*0.5+0.5)*RS;
  const out=document.createElement('canvas');out.width=RS;out.height=RS;out.getContext('2d').drawImage(renderer.domElement,0,0);
  // dispose
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose();});
  return {canvas:out,baseX,baseY};
}
glob.CDGallery={RS,bake,CATALOG,keys:Object.keys(CATALOG)};
})(window);
