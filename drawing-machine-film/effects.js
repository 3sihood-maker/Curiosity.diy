/* ---------- screen effects ---------- */
var tri=new THREE.BufferGeometry(); tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
var pCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), pScene=new THREE.Scene(), pMesh=new THREE.Mesh(tri,null); pMesh.frustumCulled=false; pScene.add(pMesh);
var VS='varying vec2 vUv; void main(){ vUv=position.xy*0.5+0.5; gl_Position=vec4(position.xy,0.0,1.0); }';
function pass(fs,u){ return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'precision highp float; varying vec2 vUv;\n'+fs,uniforms:u,depthTest:false,depthWrite:false}); }
function run(mat,target){ pMesh.material=mat; renderer.setRenderTarget(target||null); renderer.render(pScene,pCam); }
var RT={}, PW=0, PH=0;
function mkRT(w,h,hdr,depth){ var t=new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:hdr?THREE.HalfFloatType:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:!!depth,stencilBuffer:false});
  if(depth){ t.depthTexture=new THREE.DepthTexture(w|0,h|0); t.depthTexture.type=THREE.UnsignedIntType; } return t; }
function sizePost(w,h){ if(w===PW&&h===PH)return; Object.keys(RT).forEach(function(k){ if(RT[k].dispose)RT[k].dispose(); else RT[k].forEach(function(t){t.dispose();}); }); PW=w; PH=h;
  RT.scene=mkRT(w,h,true,true); RT.ao=mkRT(w/2,h/2,false); RT.ao2=mkRT(w/2,h/2,false); RT.a=mkRT(w,h,true); RT.h1=mkRT(w/2,h/2,true); RT.h2=mkRT(w/2,h/2,true); RT.b=mkRT(w,h,true); RT.ldr=mkRT(w,h,false);
  RT.bl=[]; RT.bu=[]; var bw=w/2,bh=h/2; for(var i=0;i<6;i++){ RT.bl.push(mkRT(bw,bh,true)); RT.bu.push(mkRT(bw,bh,true)); bw/=2; bh/=2; } }
var DEPTH='uniform sampler2D tDepth; uniform vec2 uNF; float dist(vec2 uv){ float d=texture2D(tDepth,uv).x; return (uNF.x*uNF.y)/(uNF.y-d*(uNF.y-uNF.x)); }\n';
var uNF={value:new THREE.Vector2(0.3,6000)}, uTan={value:new THREE.Vector2(1,1)}, uRes={value:new THREE.Vector2(1,1)};
var mAO=pass(DEPTH+'uniform vec2 uTan; uniform vec2 uRes; vec3 vp(vec2 uv){ float d=dist(uv); return vec3((uv*2.0-1.0)*uTan*d,-d); }\n'
  +'void main(){ vec3 p=vp(vUv); if(-p.z>3000.0){ gl_FragColor=vec4(1.0); return; } vec3 n=normalize(cross(dFdx(p),dFdy(p))); float R=0.045*(-p.z); float rn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2831853; float occ=0.0;'
  +'for(int i=0;i<11;i++){ float fi=float(i)+0.5; float r=sqrt(fi/11.0); float a=fi*2.39996323+rn; vec2 o=vec2(cos(a),sin(a))*r*0.045/uTan; vec3 s=vp(vUv+o*0.5); vec3 v=s-p; float l=length(v); occ+=max(dot(n,v/max(l,1e-4))-0.14,0.0)/(1.0+l*l/(R*R))*1.4; }'
  +'gl_FragColor=vec4(vec3(clamp(1.0-occ/11.0*2.2,0.0,1.0)),1.0); }',{tDepth:{value:null},uNF:uNF,uTan:uTan,uRes:uRes});
mAO.extensions={derivatives:true};
var mAOB=pass(DEPTH+'uniform sampler2D tAO; uniform vec2 uPx; void main(){ float dc=dist(vUv), s=0.0, w=0.0; for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){ vec2 o=vec2(float(x),float(y))*uPx; float d=dist(vUv+o); float k=1.0/(1.0+abs(d-dc)/(0.02*dc)*6.0); s+=texture2D(tAO,vUv+o).r*k; w+=k; } gl_FragColor=vec4(vec3(s/w),1.0); }',{tDepth:{value:null},uNF:uNF,tAO:{value:null},uPx:{value:new THREE.Vector2()}});
var mPre=pass(DEPTH+'uniform sampler2D tC,tAO; uniform float uAO,uFocus,uAper,uMaxR; void main(){ vec3 c=texture2D(tC,vUv).rgb; /* a single overflowing highlight would otherwise spread through the blur passes as a black block */ if(!(c.r==c.r)||!(c.g==c.g)||!(c.b==c.b))c=vec3(0.0); c=clamp(c,vec3(0.0),vec3(48.0)); float ao=texture2D(tAO,vUv).r; c*=mix(1.0,ao,uAO); float d=dist(vUv); float coc=clamp(uAper*(d-uFocus)/max(d,1e-3)/uMaxR,-1.0,1.0); gl_FragColor=vec4(c,coc); }',
  {tDepth:{value:null},uNF:uNF,tC:{value:null},tAO:{value:null},uAO:{value:1},uFocus:uni.uFocus,uAper:uni.uAper,uMaxR:{value:0.028}});
var mDown=pass('uniform sampler2D tC; uniform vec2 uPx; void main(){ vec4 a=texture2D(tC,vUv+uPx*vec2(-0.5,-0.5)),b=texture2D(tC,vUv+uPx*vec2(0.5,-0.5)),c=texture2D(tC,vUv+uPx*vec2(-0.5,0.5)),d=texture2D(tC,vUv+uPx*vec2(0.5,0.5)); gl_FragColor=(a+b+c+d)*0.25; }',{tC:{value:null},uPx:{value:new THREE.Vector2()}});
var mDof=pass('uniform sampler2D tC; uniform vec2 uAsp; uniform float uMaxR; void main(){ vec4 c0=texture2D(tC,vUv); float r0=abs(c0.a); float g0=max(r0,0.35); vec3 acc=c0.rgb; float w=1.0, nf=0.0; float rn=fract(sin(dot(gl_FragCoord.xy,vec2(41.3,289.1)))*45758.5453)*6.2831853;'
  +'for(int i=1;i<40;i++){ float fi=float(i); float rr=sqrt(fi/40.0); float a=fi*2.39996323+rn; float tr=rr*g0; vec2 o=vec2(cos(a),sin(a))*tr*uMaxR*uAsp; vec4 s=texture2D(tC,vUv+o); float rs=abs(s.a);'
  +'float k=smoothstep(tr-0.06,tr+0.02,rs); bool front=s.a<c0.a-0.15; if(!front)k*=1.0-smoothstep(r0-0.02,r0+0.05,tr); else nf+=k*rs; k*=1.0+2.0*smoothstep(1.0,4.0,max(s.r,max(s.g,s.b))); acc+=s.rgb*k; w+=k; }'
  +'gl_FragColor=vec4(acc/w,clamp(max(r0,nf/40.0*3.0),0.0,1.0)); }',{tC:{value:null},uAsp:{value:new THREE.Vector2(1,1)},uMaxR:{value:0.028}});
var mComp=pass(DEPTH+'uniform sampler2D tS,tB; uniform mat4 uRe; uniform float uMB,uDof; vec3 comp(vec2 uv){ vec4 s=texture2D(tS,uv); vec4 b=texture2D(tB,uv); return mix(s.rgb,b.rgb,uDof*smoothstep(0.05,0.30,max(abs(s.a),b.a))); }\n'
  +'void main(){ float z=texture2D(tDepth,vUv).x; vec4 ndc=vec4(vUv*2.0-1.0,z*2.0-1.0,1.0); vec4 pv=uRe*ndc; vec2 puv=pv.xy/pv.w*0.5+0.5; vec2 vel=(vUv-puv)*uMB; float l=length(vel); if(l>0.035)vel*=0.035/l;'
  +'vec3 c=comp(vUv); if(l>0.0007){ float rn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5; for(int i=1;i<8;i++){ c+=comp(vUv-vel*((float(i)+rn)/8.0)); } c/=8.0; } if(!(c.r==c.r)||!(c.g==c.g)||!(c.b==c.b))c=vec3(0.0); gl_FragColor=vec4(clamp(c,vec3(0.0),vec3(48.0)),1.0); }',
  {tDepth:{value:null},uNF:uNF,tS:{value:null},tB:{value:null},uRe:{value:new THREE.Matrix4()},uMB:{value:0.6},uDof:{value:1}});
var mBright=pass('uniform sampler2D tC; uniform vec2 uPx; void main(){ vec3 c=(texture2D(tC,vUv+uPx*vec2(-0.5,-0.5)).rgb+texture2D(tC,vUv+uPx*vec2(0.5,-0.5)).rgb+texture2D(tC,vUv+uPx*vec2(-0.5,0.5)).rgb+texture2D(tC,vUv+uPx*vec2(0.5,0.5)).rgb)*0.25; if(!(c.r==c.r)||!(c.g==c.g)||!(c.b==c.b))c=vec3(0.0); c=clamp(c,vec3(0.0),vec3(48.0)); float m=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*max(m-1.0,0.0)/max(m,1e-3),1.0); }',{tC:{value:null},uPx:{value:new THREE.Vector2()}});
var mUp=pass('uniform sampler2D tC,tAdd; uniform vec2 uPx; void main(){ vec3 c=vec3(0.0); c+=texture2D(tC,vUv+uPx*vec2(-1.0,-1.0)).rgb+texture2D(tC,vUv+uPx*vec2(1.0,-1.0)).rgb+texture2D(tC,vUv+uPx*vec2(-1.0,1.0)).rgb+texture2D(tC,vUv+uPx*vec2(1.0,1.0)).rgb; gl_FragColor=vec4(c*0.25+texture2D(tAdd,vUv).rgb,1.0); }',{tC:{value:null},tAdd:{value:null},uPx:{value:new THREE.Vector2()}});
var mFinal=pass('uniform sampler2D tC,tBloom; uniform float uBloom,uGrade,uT,uExp,uFade; vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }\n'
  +'void main(){ vec2 q=vUv-0.5; float r2=dot(q,q); vec2 ca=q*r2*0.012*uGrade; vec3 c=vec3(texture2D(tC,vUv+ca).r,texture2D(tC,vUv).g,texture2D(tC,vUv-ca).b); c+=texture2D(tBloom,vUv).rgb*uBloom; c*=uExp;'
  +'c*=mix(1.0,smoothstep(0.78,0.18,r2*1.25),0.55*uGrade); c=aces(c); float l=dot(c,vec3(0.2126,0.7152,0.0722));'
  +'vec3 g=c; g=mix(g,g*vec3(0.93,0.99,1.10),(1.0-smoothstep(0.0,0.45,l))*0.55); g=mix(g,g*vec3(1.07,1.01,0.90),smoothstep(0.45,1.0,l)*0.6); g=mix(vec3(l),g,1.08); g=pow(g,vec3(1.04)); c=mix(c,g,uGrade);'
  +'c=pow(c,vec3(1.0/2.2)); float n=fract(sin(dot(gl_FragCoord.xy+uT*61.0,vec2(12.9898,78.233)))*43758.5453)-0.5; c+=n*0.022*uGrade; c*=uFade; gl_FragColor=vec4(c,dot(c,vec3(0.299,0.587,0.114))); }',
  {tC:{value:null},tBloom:{value:null},uBloom:{value:0.55},uGrade:{value:1},uT:{value:0},uExp:{value:0.78},uFade:{value:1}});
var mFxaa=pass('uniform sampler2D tC; uniform vec2 uPx; void main(){ vec4 m=texture2D(tC,vUv); float lM=m.a,lN=texture2D(tC,vUv+vec2(0.0,uPx.y)).a,lS=texture2D(tC,vUv-vec2(0.0,uPx.y)).a,lE=texture2D(tC,vUv+vec2(uPx.x,0.0)).a,lW=texture2D(tC,vUv-vec2(uPx.x,0.0)).a;'
  +'float mn=min(lM,min(min(lN,lS),min(lE,lW))),mx=max(lM,max(max(lN,lS),max(lE,lW))),rg=mx-mn; if(rg<max(0.035,mx*0.11)){ gl_FragColor=vec4(m.rgb,1.0); return; }'
  +'vec2 dir=vec2(-(lN-lS),(lE-lW)); float dl=max(length(dir),1e-4); dir=dir/dl*uPx*clamp(rg*6.0,0.0,1.0);'
  +'vec3 a=0.5*(texture2D(tC,vUv+dir*0.5).rgb+texture2D(tC,vUv-dir*0.5).rgb); vec3 b=a*0.5+0.25*(texture2D(tC,vUv+dir*1.5).rgb+texture2D(tC,vUv-dir*1.5).rgb); gl_FragColor=vec4(b,1.0); }',{tC:{value:null},uPx:{value:new THREE.Vector2()}});
var prevVP=new THREE.Matrix4(), curVP=new THREE.Matrix4(), tmpM=new THREE.Matrix4(), firstFrame=true;
function renderFrame(tSec,fade){ var w=PW,h=PH; uNF.value.set(camera.near,camera.far); var th=Math.tan(camera.fov*Math.PI/360); uTan.value.set(th*camera.aspect,th); uRes.value.set(w,h);
  renderer.setRenderTarget(RT.scene); renderer.clear(); renderer.render(scene,camera);
  var D=RT.scene.depthTexture;
  if(FX.ao){ mAO.uniforms.tDepth.value=D; run(mAO,RT.ao); mAOB.uniforms.tDepth.value=D; mAOB.uniforms.tAO.value=RT.ao.texture; mAOB.uniforms.uPx.value.set(2/w,2/h); run(mAOB,RT.ao2); }
  mPre.uniforms.tDepth.value=D; mPre.uniforms.tC.value=RT.scene.texture; mPre.uniforms.tAO.value=RT.ao2.texture; mPre.uniforms.uAO.value=FX.ao?0.85:0; run(mPre,RT.a);
  if(FX.dof){ mDown.uniforms.tC.value=RT.a.texture; mDown.uniforms.uPx.value.set(1/w,1/h); run(mDown,RT.h1); mDof.uniforms.tC.value=RT.h1.texture; mDof.uniforms.uAsp.value.set(h/w,1); run(mDof,RT.h2); }
  curVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); if(firstFrame){ prevVP.copy(curVP); firstFrame=false; }
  tmpM.copy(curVP).invert(); mComp.uniforms.uRe.value.multiplyMatrices(prevVP,tmpM); prevVP.copy(curVP);
  mComp.uniforms.tDepth.value=D; mComp.uniforms.tS.value=RT.a.texture; mComp.uniforms.tB.value=RT.h2.texture; mComp.uniforms.uDof.value=FX.dof?1:0; mComp.uniforms.uMB.value=FX.mblur?0.55:0; run(mComp,RT.b);
  if(FX.bloom){ mBright.uniforms.tC.value=RT.b.texture; mBright.uniforms.uPx.value.set(1/w,1/h); run(mBright,RT.bl[0]);
    for(var i=1;i<6;i++){ mDown.uniforms.tC.value=RT.bl[i-1].texture; mDown.uniforms.uPx.value.set(1/RT.bl[i-1].width,1/RT.bl[i-1].height); run(mDown,RT.bl[i]); }
    var src=RT.bl[5]; for(i=4;i>=0;i--){ mUp.uniforms.tC.value=src.texture; mUp.uniforms.tAdd.value=RT.bl[i].texture; mUp.uniforms.uPx.value.set(1/src.width,1/src.height); run(mUp,RT.bu[i]); src=RT.bu[i]; } }
  mFinal.uniforms.tC.value=RT.b.texture; mFinal.uniforms.tBloom.value=RT.bu[0].texture; mFinal.uniforms.uBloom.value=FX.bloom?0.11:0; mFinal.uniforms.uGrade.value=FX.grade?1:0; mFinal.uniforms.uT.value=tSec%10; mFinal.uniforms.uFade.value=fade; run(mFinal,RT.ldr);
  mFxaa.uniforms.tC.value=RT.ldr.texture; mFxaa.uniforms.uPx.value.set(1/w,1/h); run(mFxaa,null); }
