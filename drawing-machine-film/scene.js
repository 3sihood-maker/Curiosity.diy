/* ---------- boot ---------- */
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var MOBILE=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||Math.min(screen.width,screen.height)<700;
var FX={env:1,pbr:1,normal:1,shadow:1,ao:1,bounce:1,volume:1,dust:1,dof:1,bloom:1,mblur:RM?0:1,grade:1,physics:1};
var cv=document.getElementById('c'), renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
renderer.outputEncoding=THREE.LinearEncoding; renderer.toneMapping=THREE.NoToneMapping; renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate=false;
var scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(35,16/9,0.3,6000);
var K=KIN.setup(MJ), OFFY=6.1, SHEET_H=11.1;
function P(x,z,h){ return new THREE.Vector3(x,h+OFFY,-z); }          /* engine plan (x,z) + real height above the board top → world */
var uni={uAmp:{value:1},uNow:{value:0},uFocus:{value:100},uAper:{value:0}};
var patchN=0; function patch(mat,fn){ var key='p'+(++patchN); mat.customProgramCacheKey=function(){return key;}; mat.onBeforeCompile=fn; return mat; }

/* ---------- procedural textures ---------- */
function rnd(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function canvasTex(w,h,draw,srgb){ var c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; if(srgb)t.encoding=THREE.sRGBEncoding; return t; }
function heightToNormal(hc,strength){ var w=hc.width,h=hc.height,src=hc.getContext('2d').getImageData(0,0,w,h).data,c=document.createElement('canvas'); c.width=w; c.height=h; var g=c.getContext('2d'),o=g.createImageData(w,h);
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){ var i=(y*w+x)*4, l=src[(y*w+(x+w-1)%w)*4], r=src[(y*w+(x+1)%w)*4], u=src[(((y+h-1)%h)*w+x)*4], d=src[(((y+1)%h)*w+x)*4];
    var nx=(l-r)/255*strength, ny=(u-d)/255*strength, n=1/Math.hypot(nx,ny,1); o.data[i]=(nx*n*0.5+0.5)*255; o.data[i+1]=(ny*n*0.5+0.5)*255; o.data[i+2]=(n*0.5+0.5)*255; o.data[i+3]=255; }
  g.putImageData(o,0,0); var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t; }
var woodH=document.createElement('canvas'); woodH.width=woodH.height=1024;
var woodTex=canvasTex(1024,1024,function(g,w,h){ var r=rnd(7), hg=woodH.getContext('2d'); g.fillStyle='#6b4226'; g.fillRect(0,0,w,h); hg.fillStyle='#808080'; hg.fillRect(0,0,w,h);
  var planks=5, ph=h/planks; for(var p=0;p<planks;p++){ var y0=p*ph, tone=0.82+r()*0.36; g.fillStyle='rgba('+Math.round(120*tone)+','+Math.round(74*tone)+','+Math.round(40*tone)+',1)'; g.fillRect(0,y0,w,ph);
    for(var i=0;i<260;i++){ var yy=y0+r()*ph, a=0.05+r()*0.16, dark=r()<0.6; g.strokeStyle=dark?'rgba(40,20,8,'+a+')':'rgba(190,140,90,'+a*0.7+')'; g.lineWidth=0.6+r()*2.2; g.beginPath(); var ph0=r()*6.28, am=1+r()*5, fr=0.004+r()*0.01; g.moveTo(0,yy);
      for(var x=0;x<=w;x+=16)g.lineTo(x,yy+Math.sin(x*fr+ph0)*am+Math.sin(x*fr*3.1+ph0)*am*0.25); g.stroke();
      if(i%3===0){ hg.strokeStyle=dark?'rgba(0,0,0,'+a*1.6+')':'rgba(255,255,255,'+a+')'; hg.lineWidth=g.lineWidth; hg.beginPath(); hg.moveTo(0,yy); for(x=0;x<=w;x+=16)hg.lineTo(x,yy+Math.sin(x*fr+ph0)*am+Math.sin(x*fr*3.1+ph0)*am*0.25); hg.stroke(); } }
    g.fillStyle='rgba(20,10,4,0.75)'; g.fillRect(0,y0,w,2.2); hg.fillStyle='rgba(0,0,0,0.9)'; hg.fillRect(0,y0,w,3); }
  for(i=0;i<9000;i++){ g.fillStyle='rgba(30,14,5,'+(r()*0.12)+')'; g.fillRect(r()*w,r()*h,1+r()*7,1); }
},true);
var woodNrm=heightToNormal(woodH,2.2);
var paperH=document.createElement('canvas'); paperH.width=paperH.height=512; (function(){ var g=paperH.getContext('2d'),r=rnd(3),d=g.createImageData(512,512); for(var i=0;i<512*512;i++){ var v=120+r()*40+r()*r()*60; d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v; d.data[i*4+3]=255; } g.putImageData(d,0,0);
  for(i=0;i<2600;i++){ g.strokeStyle='rgba(255,255,255,'+(0.08+r()*0.2)+')'; g.lineWidth=0.7; g.beginPath(); var x=r()*512,y=r()*512,a=r()*6.28,l=4+r()*14; g.moveTo(x,y); g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); g.stroke(); } })();
var paperNrm=heightToNormal(paperH,1.1);

/* ---------- room: sky/window light that also lights the scene ---------- */
var LDIR=new THREE.Vector3(-0.50,0.50,-0.70).normalize();
var envRoom,envBounce,pmrem=new THREE.PMREMGenerator(renderer);
(function(){ var room=new THREE.Scene(), g=new THREE.SphereGeometry(50,48,24);
  var m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{L:{value:LDIR}},vertexShader:'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:'varying vec3 d; uniform vec3 L; void main(){ vec3 n=normalize(d); float up=n.y*0.5+0.5; vec3 c=mix(vec3(0.050,0.036,0.026),vec3(0.16,0.13,0.11),smoothstep(0.1,0.95,up));'
      +'vec3 r=normalize(cross(vec3(0.,1.,0.),L)), u=cross(L,r); float x=dot(n,r), y=dot(n,u), f=dot(n,L);'
      +'float win=step(0.0,f)*smoothstep(0.56,0.50,abs(x))*smoothstep(0.50,0.44,abs(y-0.05)); float bars=smoothstep(0.018,0.03,abs(abs(x)-0.19))*smoothstep(0.018,0.03,abs(y-0.05));'
      +'c+=vec3(9.5,8.6,7.0)*win*bars; c+=vec3(1.5,1.1,0.7)*pow(max(f,0.0),6.0);'
      +'vec3 l2=normalize(vec3(0.75,0.45,0.5)); c+=vec3(1.2,0.75,0.42)*smoothstep(0.93,0.985,dot(n,l2));'     /* a warm lamp opposite */
      +'c+=vec3(0.30,0.19,0.10)*smoothstep(-0.05,-0.6,n.y); gl_FragColor=vec4(c,1.0); }'});
  room.add(new THREE.Mesh(g,m)); envRoom=pmrem.fromScene(room,0.03).texture; })();
scene.environment=envRoom; scene.background=envRoom; scene.backgroundBlurriness=0.55; scene.backgroundIntensity=0.5;
var sun=new THREE.DirectionalLight(0xfff0dc,2.0); sun.position.copy(LDIR).multiplyScalar(700); sun.target.position.set(0,0,0); sun.castShadow=true;
sun.shadow.mapSize.set(MOBILE?2048:4096,MOBILE?2048:4096); var sc=sun.shadow.camera; sc.left=-230; sc.right=230; sc.top=230; sc.bottom=-230; sc.near=200; sc.far=1300; sun.shadow.bias=-0.0006; sun.shadow.normalBias=0.12; sun.shadow.radius=2.2;
scene.add(sun,sun.target); var fill=new THREE.DirectionalLight(0xffb070,0.32); fill.position.set(500,300,400); scene.add(fill);

/* ---------- printed plastic ---------- */
function pla(hex,ax,rough){ var m=new THREE.MeshStandardMaterial({color:new THREE.Color(hex).convertSRGBToLinear(),roughness:rough||0.46,metalness:0,envMapIntensity:0.62});
  return patch(m,function(sh){ sh.uniforms.uAx={value:new THREE.Vector3(ax[0],ax[1],ax[2])}; sh.uniforms.uAmp=uni.uAmp;
    sh.vertexShader='varying vec3 vLP; varying vec3 vLN; varying vec3 vAxV; varying vec3 vT1V; uniform vec3 uAx;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLP=position; vLN=normal; vAxV=normalize(normalMatrix*uAx); vT1V=normalize(normalMatrix*normalize(cross(uAx,vec3(0.31,0.52,0.80))));');
    sh.fragmentShader='varying vec3 vLP; varying vec3 vLN; varying vec3 vAxV; varying vec3 vT1V; uniform vec3 uAx; uniform float uAmp; float lDW; float lDT;\n'+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n { vec3 nO=normalize(vLN); float side=1.0-smoothstep(0.55,0.95,abs(dot(nO,uAx))); float hh=dot(vLP,uAx); float fw=fwidth(hh)/0.2; float fa=1.0-smoothstep(0.22,0.55,fw);'
        +' float ph=hh/0.2*6.2831853; lDW=cos(ph)*fa*side; vec3 t1=normalize(cross(uAx,vec3(0.31,0.52,0.80))); float q=dot(vLP,t1); float fq=fwidth(q)/0.42; float fb=1.0-smoothstep(0.22,0.55,fq); lDT=cos(q/0.42*6.2831853)*fb*(1.0-side);'
        +' float groove=(0.5-0.5*sin(ph))*fa*side+(0.5-0.5*sin(q/0.42*6.2831853))*fb*(1.0-side)*0.7; diffuseColor.rgb*=1.0-0.13*groove*uAmp; }')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(normal-(vAxV*lDW*0.55+vT1V*lDT*0.38)*uAmp*(gl_FrontFacing?1.0:-1.0));')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+0.10*uAmp*(abs(lDW)+abs(lDT)),0.05,1.0);'); }); }
/* smooth normals across shallow edges only, so cylinders read round and teeth stay crisp */
function creaseGeo(pos,deg){ var n=pos.length/9, fn=new Float32Array(n*3), map=new Map(), cosT=Math.cos(deg*Math.PI/180), nor=new Float32Array(pos.length);
  for(var f=0;f<n;f++){ var a=f*9, ux=pos[a+3]-pos[a],uy=pos[a+4]-pos[a+1],uz=pos[a+5]-pos[a+2],vx=pos[a+6]-pos[a],vy=pos[a+7]-pos[a+1],vz=pos[a+8]-pos[a+2];
    fn[f*3]=uy*vz-uz*vy; fn[f*3+1]=uz*vx-ux*vz; fn[f*3+2]=ux*vy-uy*vx;
    for(var k=0;k<3;k++){ var key=Math.round(pos[a+k*3]*50)+','+Math.round(pos[a+k*3+1]*50)+','+Math.round(pos[a+k*3+2]*50), l=map.get(key); if(!l){ l=[]; map.set(key,l); } l.push(f); } }
  for(f=0;f<n;f++){ var nx=fn[f*3],ny=fn[f*3+1],nz=fn[f*3+2],nl=Math.hypot(nx,ny,nz)||1;
    for(k=0;k<3;k++){ a=f*9+k*3; key=Math.round(pos[a]*50)+','+Math.round(pos[a+1]*50)+','+Math.round(pos[a+2]*50); l=map.get(key); var sx=0,sy=0,sz=0;
      for(var i=0;i<l.length;i++){ var g=l[i],gx=fn[g*3],gy=fn[g*3+1],gz=fn[g*3+2],gl=Math.hypot(gx,gy,gz)||1; if((gx*nx+gy*ny+gz*nz)/(gl*nl)>=cosT){ sx+=gx; sy+=gy; sz+=gz; } }
      var sl=Math.hypot(sx,sy,sz)||1; nor[a]=sx/sl; nor[a+1]=sy/sl; nor[a+2]=sz/sl; } }
  var geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('normal',new THREE.BufferAttribute(nor,3)); geo.computeBoundingSphere(); geo.computeBoundingBox(); return geo; }

/* ---------- the machine, from the real print meshes ---------- */
var COL={board:'#19191b',g0:'#f4761d',g1:'#2fae4b',g4:'#4fb4e8',g10:'#4fb4e8',g11:'#efe2c4',g12:'#f3c318',arm:'#1c3fd6',paper:'#1c3fd6',pin:'#141416',wind:'#2fae4b',bracket:'#19191b'};
var machine=new THREE.Group(); machine.rotation.x=Math.PI; machine.position.y=2.2+6.0+0.1; machine.updateMatrix(); machine.matrixAutoUpdate=false; scene.add(machine);
var parts=[], gearGeo={}, sheetMesh=null;
MJ.parts.forEach(function(p){ if(p.p3k==='pen'||(!p.cls&&!p.pk&&!p.paperSheet))return;
  var pos=new Float32Array(p.n); for(var i=0;i<p.n;i++)pos[i]=BIN[p.off+i]*0.01; var geo=creaseGeo(pos,p.paperSheet?5:38), bb=geo.boundingBox, ex=[bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z];
  var ax=(p.ax&&Math.hypot(p.ax[0],p.ax[1],p.ax[2])>0.5)?p.ax:((p.cls==='gear'||p.cls==='board'||p.cls==='arm'||(p.cls==='paper'&&!p.ax))?[0,1,0]:(ex[0]<=ex[1]&&ex[0]<=ex[2]?[1,0,0]:ex[1]<=ex[2]?[0,1,0]:[0,0,1]));
  var hex=p.cls==='gear'?COL['g'+p.gid]:p.cls==='board'?COL.board:p.cls==='arm'?COL.arm:p.cls==='paper'?COL.paper:p.cls==='pin'?COL.pin:/bracket/.test(p.pk)?COL.bracket:p.pk==='pen:screw'?COL.arm:COL.wind, mat;
  if(p.paperSheet){ mat=new THREE.MeshStandardMaterial({color:0xcfccc4,envMapIntensity:0.55,roughness:0.93,normalMap:paperNrm,normalScale:new THREE.Vector2(0.35,0.35)}); var uv=new Float32Array(pos.length/3*2); for(i=0;i<pos.length/3;i++){ uv[i*2]=pos[i*3]/36; uv[i*2+1]=pos[i*3+2]/36; } geo.setAttribute('uv',new THREE.BufferAttribute(uv,2)); }
  else mat=pla(hex,ax,p.cls==='board'?0.55:p.cls==='pin'?0.40:0.46);
  var m=new THREE.Mesh(geo,mat); m.castShadow=true; m.receiveShadow=true; m.matrixAutoUpdate=false; m.frustumCulled=false; machine.add(m);
  var ch=null; if(p.mo.t==='rot'){ Object.keys(K.gear).forEach(function(g){ var c=K.gear[g].c; if(Math.hypot(c[0]-p.mo.c[0],c[2]-p.mo.c[2])<0.05&&Math.abs(p.mo.ax[1])>0.9)ch=+g; }); if(ch==null)ch=1; }
  parts.push({p:p,mesh:m,ch:ch,m0:p.m0}); if(p.cls==='gear')gearGeo[p.gid]=geo; if(p.paperSheet)sheetMesh=m; });
var M4=new THREE.Matrix4();
function poseMachine(sg,so){ for(var i=0;i<parts.length;i++){ var q=parts[i],mo=q.p.mo,M=mo.t==='static'?q.m0:mo.t==='rot'?KIN.mul(KIN.rotAbout(mo.ax,mo.c,mo.rate*sg[q.ch]),q.m0):KIN.mul(so.M[mo.body],q.m0); q.mesh.matrix.fromArray(M); } }

/* ---------- the pen ---------- */
var pen=new THREE.Group(); scene.add(pen);
(function(){ function lathe(pts,mat,seg){ var m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(function(q){return new THREE.Vector2(q[0],q[1]);}),seg||40),mat); m.castShadow=true; m.receiveShadow=true; pen.add(m); return m; }
  var steel=new THREE.MeshStandardMaterial({color:0xc9ccd2,metalness:1,roughness:0.22}), body=new THREE.MeshStandardMaterial({color:new THREE.Color('#0d1430'),roughness:0.30,metalness:0.0,envMapIntensity:0.55}), band=new THREE.MeshStandardMaterial({color:0xd8b26a,metalness:1,roughness:0.28});
  lathe([[0.001,0],[0.17,0.02],[0.26,0.5],[0.30,2.6],[0.62,3.0],[0.62,3.4]],steel,28); lathe([[0.62,3.4],[0.9,3.5],[3.5,13.5],[3.9,14.2]],body); lathe([[3.9,14.2],[4.0,14.6],[4.0,96],[3.9,96.4]],body); lathe([[3.9,96.4],[4.12,96.6],[4.12,100.2],[3.9,100.4]],band); lathe([[3.9,100.4],[4.0,100.8],[4.0,127],[3.6,128.4],[0.001,128.6]],body); })();

/* ---------- the ink: a ribbon laid on the turning paper ---------- */
var INK_MAX=70000, inkPos=new Float32Array(INK_MAX*6), inkBorn=new Float32Array(INK_MAX*2), inkN=0, inkLast=null, inkGeo=new THREE.BufferGeometry();
(function(){ var idx=new Uint32Array((INK_MAX-1)*6); for(var i=0;i<INK_MAX-1;i++){ var a=i*2; idx[i*6]=a; idx[i*6+1]=a+1; idx[i*6+2]=a+2; idx[i*6+3]=a+1; idx[i*6+4]=a+3; idx[i*6+5]=a+2; }
  inkGeo.setIndex(new THREE.BufferAttribute(idx,1)); inkGeo.setAttribute('position',new THREE.BufferAttribute(inkPos,3)); inkGeo.setAttribute('aBorn',new THREE.BufferAttribute(inkBorn,1));
  var nr=new Float32Array(INK_MAX*6); for(i=0;i<INK_MAX*2;i++)nr[i*3+1]=-1; inkGeo.setAttribute('normal',new THREE.BufferAttribute(nr,3)); })();
var inkMat=patch(new THREE.MeshStandardMaterial({color:new THREE.Color('#1a2a7a').convertSRGBToLinear(),roughness:0.62,metalness:0,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),function(sh){ sh.uniforms.uNow=uni.uNow;
  sh.vertexShader='attribute float aBorn; varying float vBorn;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBorn=aBorn;');
  sh.fragmentShader='varying float vBorn; uniform float uNow;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n float wet=exp(-max(uNow-vBorn,0.0)/0.9); roughnessFactor=mix(roughnessFactor,0.06,wet); diffuseColor.rgb*=mix(1.0,0.45,wet);'); });
var inkMesh=new THREE.Mesh(inkGeo,inkMat); inkMesh.receiveShadow=true; inkMesh.matrixAutoUpdate=false; inkMesh.frustumCulled=false; machine.add(inkMesh); inkGeo.setDrawRange(0,0);
var PG=K.gear[11], INK_Y=2.2-SHEET_H-0.03, INK_W=0.21;
/* pen position in the paper's own turning frame */
function penOnPaper(sg,so){ var inv=KIN.rotAbout(PG.ax,PG.c,-PG.rate*sg[11]); var q=KIN.ap(inv,[so.pen[0],0,so.pen[1]]); return [q[0],q[2]]; }
function inkWrite(i,x,z,px,pz,born){ var dx=x-px,dz=z-pz,l=Math.hypot(dx,dz)||1,nx=-dz/l*INK_W,nz=dx/l*INK_W,a=i*6; inkPos[a]=x+nx; inkPos[a+1]=INK_Y; inkPos[a+2]=z+nz; inkPos[a+3]=x-nx; inkPos[a+4]=INK_Y; inkPos[a+5]=z-nz; inkBorn[i*2]=inkBorn[i*2+1]=born; }
function inkAdd(q,born,step){ if(inkN>=INK_MAX-2)return; if(!inkLast){ inkLast=q; inkWrite(0,q[0],q[1],q[0]-1,q[1],born); inkWrite(1,q[0],q[1],q[0]-1,q[1],born); inkN=2; return; }
  var d=Math.hypot(q[0]-inkLast[0],q[1]-inkLast[1]); if(d>=step){ inkWrite(inkN-1,q[0],q[1],inkLast[0],inkLast[1],born); inkLast=q; inkWrite(inkN,q[0],q[1],q[0]-1,q[1],born); inkN++; }
  else if(d>1e-4) inkWrite(inkN-1,q[0],q[1],inkLast[0],inkLast[1],born); }                /* the newest point always sits under the nib */
function inkFlush(){ inkGeo.attributes.position.needsUpdate=true; inkGeo.attributes.aBorn.needsUpdate=true; inkGeo.setDrawRange(0,Math.max(0,(inkN-1)*6)); }

/* ---------- desk and props ---------- */
var desk=new THREE.Mesh(new THREE.PlaneGeometry(2600,1700),new THREE.MeshStandardMaterial({map:woodTex,normalMap:woodNrm,normalScale:new THREE.Vector2(0.8,0.8),roughness:0.5,envMapIntensity:0.9}));
woodTex.repeat.set(3.2,2.1); woodNrm.repeat.set(3.2,2.1); desk.rotation.x=-Math.PI/2; desk.receiveShadow=true; scene.add(desk);
var a3=new THREE.Mesh(new THREE.BoxGeometry(420,0.1,297),new THREE.MeshStandardMaterial({color:0xc6c3bb,envMapIntensity:0.55,roughness:0.95,normalMap:paperNrm,normalScale:new THREE.Vector2(0.3,0.3)})); paperNrm.repeat.set(9,7);
a3.position.set(18,0.05,-8); a3.rotation.y=0.11; a3.receiveShadow=true; a3.castShadow=true; scene.add(a3);
function spare(gid,hex,x,z,rot,tilt){ var g=new THREE.Group(); g.rotation.set(Math.PI+(tilt||0),rot,0); g.position.set(x,2.2+0.02+(tilt?6:0),z); var m=new THREE.Mesh(gearGeo[gid],pla(hex,[0,1,0])); m.castShadow=m.receiveShadow=true; g.add(m); scene.add(g); }
spare(4,'#f4761d',232,96,0.4); spare(10,'#f3c318',268,52,1.3); spare(4,'#2fae4b',255,128,2.2); spare(12,'#4fb4e8',-236,118,0.7); spare(4,'#efe2c4',-262,150,1.1);
function pencil(x,z,rot,hex){ var g=new THREE.Group(), paint=new THREE.MeshStandardMaterial({color:new THREE.Color(hex).convertSRGBToLinear(),roughness:0.32}), wood=new THREE.MeshStandardMaterial({color:new THREE.Color('#d9b588').convertSRGBToLinear(),roughness:0.8}), lead=new THREE.MeshStandardMaterial({color:0x222226,roughness:0.35,metalness:0.4}), fer=new THREE.MeshStandardMaterial({color:0xc8c8cc,metalness:1,roughness:0.3}), rub=new THREE.MeshStandardMaterial({color:new THREE.Color('#d9707c').convertSRGBToLinear(),roughness:0.85});
  function add(geo,mat,y){ var m=new THREE.Mesh(geo,mat); m.position.y=y; m.castShadow=m.receiveShadow=true; g.add(m); }
  add(new THREE.CylinderGeometry(3.6,3.6,150,6),paint,0); add(new THREE.CylinderGeometry(3.3,0.9,16,24),wood,-83); add(new THREE.CylinderGeometry(0.9,0.12,4.4,16),lead,-93.2); add(new THREE.CylinderGeometry(3.75,3.75,11,24),fer,80.5); add(new THREE.CylinderGeometry(3.5,3.5,8,24),rub,90);
  g.rotation.set(0,rot,Math.PI/2); g.position.set(x,3.15,z); scene.add(g); }
pencil(-250,205,0.42,'#e7b416'); pencil(-226,236,0.31,'#c8332b');
(function(){ var g=new THREE.Group(), fl=new THREE.MeshStandardMaterial({color:0x1b1b1e,roughness:0.42}), fi=pla('#f4761d',[0,1,0],0.38);
  function add(geo,mat,y){ var m=new THREE.Mesh(geo,mat); m.position.y=y; m.castShadow=m.receiveShadow=true; g.add(m); }
  add(new THREE.CylinderGeometry(100,100,4,72),fl,2); add(new THREE.CylinderGeometry(100,100,4,72),fl,64); add(new THREE.CylinderGeometry(82,82,58,72),fi,33); add(new THREE.CylinderGeometry(27,27,70,40),fl,35);
  g.position.set(330,0,-215); scene.add(g); })();

/* ---------- light shafts and dust ---------- */
var shafts=new THREE.Group(); scene.add(shafts);
(function(){ var mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:{value:0},uK:{value:1}},
    vertexShader:'varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader:'varying vec2 vUv; varying vec3 vW; uniform float uT; uniform float uK; void main(){ float e=smoothstep(0.0,0.28,vUv.x)*smoothstep(1.0,0.72,vUv.x); float l=smoothstep(0.0,0.2,vUv.y)*smoothstep(1.0,0.45,vUv.y);'
      +'float n=0.6+0.4*sin(vUv.x*37.0+sin(vUv.y*5.0+uT*0.12)*2.0); float near=smoothstep(40.0,260.0,distance(vW,cameraPosition)); gl_FragColor=vec4(vec3(1.0,0.86,0.66)*0.032*e*l*n*near*uK,1.0); }'});
  shafts.userData.mat=mat; var r=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),LDIR).normalize();
  for(var i=0;i<5;i++){ var m=new THREE.Mesh(new THREE.PlaneGeometry(70+i*13,900),mat), base=new THREE.Vector3(-170+i*92,0,-40+(i%2)*70); m.position.copy(base).addScaledVector(LDIR,330);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),LDIR); m.rotateY(0.5+i*0.23); shafts.add(m); } })();
var dust=(function(){ var N=MOBILE?500:1100, pos=new Float32Array(N*3), sd=new Float32Array(N), r=rnd(11); for(var i=0;i<N;i++){ pos[i*3]=(r()-0.5)*700; pos[i*3+1]=4+r()*240; pos[i*3+2]=(r()-0.5)*560; sd[i]=r()*100; }
  var g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('aSeed',new THREE.BufferAttribute(sd,1));
  var m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uFocus:uni.uFocus,uAper:uni.uAper,uH:{value:720}},
    vertexShader:'attribute float aSeed; uniform float uT,uFocus,uAper,uH; varying float vA; void main(){ vec3 p=position; p.x+=sin(uT*0.11+aSeed)*14.0; p.y+=sin(uT*0.07+aSeed*1.7)*9.0; p.z+=cos(uT*0.09+aSeed*0.6)*12.0;'
      +'vec4 mv=viewMatrix*vec4(p,1.0); float d=-mv.z; float coc=min(uAper*abs(d-uFocus)/max(d,1.0),0.09)*uH; float base=max(1.4,0.55*uH/max(d,20.0)*0.5); float s=base+coc; gl_PointSize=min(s,uH*0.12);'
      +'vA=(0.5+0.5*sin(aSeed*7.0))*base*base/(s*s)*smoothstep(3.0,22.0,d); gl_Position=projectionMatrix*mv; }',
    fragmentShader:'varying float vA; void main(){ vec2 c=gl_PointCoord-0.5; float r=length(c); float a=smoothstep(0.5,0.38,r); gl_FragColor=vec4(vec3(1.0,0.9,0.74)*a*vA*0.9,1.0); }'});
  var pt=new THREE.Points(g,m); pt.frustumCulled=false; scene.add(pt); return pt; })();
