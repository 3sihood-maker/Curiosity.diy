/* ---------- the flight ---------- */
var T_END=96, sg={}, so=null, sim=KIN.Sim(K,1), simT=0;
function anchors(){ var kd=[Math.cos(so.rA)*0.863-Math.sin(so.rA)*0.505, Math.sin(so.rA)*0.863+Math.cos(so.rA)*0.505];   /* from the pen toward the key that holds its arm, turning with the arm */
  return {pen:so.pen,J:so.J,kd:kd}; }
function rot2(v,a){ var c=Math.cos(a),s=Math.sin(a); return [v[0]*c-v[1]*s,v[0]*s+v[1]*c]; }
function penOff(A,ang,dist,h){ var d=rot2([-A.kd[0],-A.kd[1]],ang); return P(A.pen[0]+d[0]*dist,A.pen[1]+d[1]*dist,h); }
/* t, position, look-at, field of view, aperture (mm), time scale, cranking speed */
var KEYS=[
 {t:0,  p:function(){return P(-170,-440,330);}, l:function(){return P(8,0,8);}, fov:29, ap:2.2, ts:1, v:1.1},
 {t:7,  p:function(){return P(-70,-335,190);}, l:function(){return P(4,-12,10);}, fov:31, ap:2.4, ts:1, v:1.1},
 {t:13, p:function(){return P(-225,-50,74);}, l:function(){return P(-30,38,6);}, fov:35, ap:2.2, ts:1, v:1.1},
 {t:18, p:function(){return P(-128,96,27);}, l:function(){return P(-26.7,55.3,4);}, fov:39, ap:0.9, ts:0.6, v:1.1},
 {t:22, p:function(){return P(-60,95,11.5);}, l:function(){return P(-26.7,55.3,3.2);}, fov:42, ap:0.5, ts:0.16, v:1.1},
 {t:28, p:function(){return P(-38,80,10.2);}, l:function(){return P(-27,54,3.0);}, fov:43, ap:0.45, ts:0.14, v:1.1},
 {t:33, p:function(){return P(-32,57.5,12.8);}, l:function(){return P(-19,30,4);}, fov:44, ap:0.45, ts:0.2, v:1.1},
 {t:37, p:function(){return P(-22,32,10.2);}, l:function(){return P(7.4,35.6,3.2);}, fov:44, ap:0.45, ts:0.16, v:1.1},
 {t:41, p:function(){return P(-7,18,10.2);}, l:function(){return P(26.7,20.8,3.6);}, fov:44, ap:0.45, ts:0.16, v:1.1},
 {t:45, p:function(){return P(4,2,27);}, l:function(A){return P(A.J[0]*0.6+20,A.J[1]*0.6,20);}, fov:42, ap:0.7, ts:0.35, v:1.1},
 {t:49, p:function(A){return P(A.J[0]-30,A.J[1]+36,54);}, l:function(A){return P(A.J[0],A.J[1],24);}, fov:40, ap:0.8, ts:0.35, v:1.1},
 {t:53, p:function(A){return P(A.J[0]-27,A.J[1]-22,35);}, l:function(A){return P(A.J[0],A.J[1],25);}, fov:40, ap:0.7, ts:0.25, v:1.1},
 {t:57, p:function(A){return P(A.pen[0]-30,A.pen[1]-26,50);}, l:function(A){return P(A.pen[0],A.pen[1],30);}, fov:40, ap:0.8, ts:0.3, v:1.1},
 {t:61, p:function(A){return penOff(A,-0.25,21,14.6);}, l:function(A){return P(A.pen[0],A.pen[1],11.6);}, fov:40, ap:0.45, ts:0.12, v:1.1},
 {t:66, p:function(A){return penOff(A,-0.62,10.5,13.1);}, l:function(A){return P(A.pen[0],A.pen[1],11.3);}, fov:38, ap:0.26, ts:0.05, v:1.1},
 {t:72, p:function(A){return penOff(A,0.55,8.6,12.7);}, l:function(A){return P(A.pen[0],A.pen[1],11.25);}, fov:38, ap:0.22, ts:0.05, v:1.1},
 {t:76, p:function(A){return penOff(A,1.45,31,37);}, l:function(A){return P(A.pen[0],A.pen[1],12);}, fov:38, ap:0.8, ts:0.4, v:1.1},
 {t:81, p:function(){return P(-12,-92,300);}, l:function(){return P(-12.1,-56,11);}, fov:30, ap:2.2, ts:7, v:1.15},
 {t:89, p:function(){return P(-34,-112,335);}, l:function(){return P(-12.1,-52,11);}, fov:28, ap:2.2, ts:7, v:1.15},
 {t:96, p:function(){return P(-170,-440,330);}, l:function(){return P(8,0,8);}, fov:29, ap:2.2, ts:1, v:1.1}];
function seg(t){ var i=0; while(i<KEYS.length-2&&t>=KEYS[i+1].t)i++; return i; }
function sm(u){ return u*u*(3-2*u); }
function scal(t,k){ var i=seg(t),a=KEYS[i],b=KEYS[i+1],u=sm(Math.min(1,Math.max(0,(t-a.t)/(b.t-a.t)))); return a[k]+(b[k]-a[k])*u; }
function tscale(t){ var i=seg(t),a=KEYS[i],b=KEYS[i+1],u=sm(Math.min(1,Math.max(0,(t-a.t)/(b.t-a.t)))); return Math.exp(Math.log(a.ts)+(Math.log(b.ts)-Math.log(a.ts))*u); }
var vA=new THREE.Vector3(),vB=new THREE.Vector3();
function herm(t,f,out){ var n=KEYS.length,i=seg(t),A=anchors(); function pt(j){ return KEYS[Math.max(0,Math.min(n-1,j))][f](A); }
  var p0=pt(i-1),p1=pt(i),p2=pt(i+1),p3=pt(i+2),t0=KEYS[Math.max(0,i-1)].t,t1=KEYS[i].t,t2=KEYS[i+1].t,t3=KEYS[Math.min(n-1,i+2)].t,h=t2-t1,u=Math.min(1,Math.max(0,(t-t1)/h));
  var m1=vA.copy(p2).sub(p0).multiplyScalar(i>0?h/(t2-t0):0), m2=vB.copy(p3).sub(p1).multiplyScalar(i<n-2?h/(t3-t1):0), u2=u*u,u3=u2*u;
  return out.copy(p1).multiplyScalar(2*u3-3*u2+1).addScaledVector(m1,u3-2*u2+u).addScaledVector(p2,-2*u3+3*u2).addScaledVector(m2,u3-u2); }
var camP=new THREE.Vector3(),camL=new THREE.Vector3(),look={yaw:0,pitch:0,t:-9},free=null;
function placeCamera(t,wall){ herm(t,'p',camP); herm(t,'l',camL); var fov=scal(t,'fov'),ap=scal(t,'ap');
  if(!RM){ var k=0.012*camP.distanceTo(camL)*0.02+0.0; camP.x+=Math.sin(wall*0.9)*k*6+Math.sin(wall*2.3)*k*2; camP.y+=Math.sin(wall*1.3+1.0)*k*4; camP.z+=Math.cos(wall*0.7)*k*6; }
  if(camP.y<0.9)camP.y=0.9; if(Math.hypot(camP.x-PG.c[0],-camP.z-PG.c[2])<64&&camP.y<OFFY+SHEET_H+1.25)camP.y=OFFY+SHEET_H+1.25;     /* never dip into the paper */ camera.position.copy(camP); camera.up.set(0,1,0); camera.lookAt(camL);
  if(!RM)camera.rotateZ(Math.sin(wall*0.5)*0.012+Math.sin(wall*1.1)*0.005);
  var idle=wall-look.t; if(idle>2){ look.yaw*=0.94; look.pitch*=0.94; } camera.rotateY(look.yaw); camera.rotateX(look.pitch);
  var f=camP.distanceTo(camL); camera.fov=fov; camera.near=Math.max(0.12,Math.min(2,f*0.03)); camera.far=6000; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  uni.uFocus.value=f; uni.uAper.value=(ap/f)/(2*Math.tan(fov*Math.PI/360)); }

/* ---------- simulation ---------- */
var S_PRE=150;
function idealSG(s){ var o={}; Object.keys(K.gear).forEach(function(g){ o[g]=s; }); return o; }
function resetAll(){ inkN=0; inkLast=null; for(var s=-S_PRE;s<0;s+=0.006){ var g=idealSG(s),q=KIN.solve(K,g); inkAdd(penOnPaper(g,q),-1e4,0.3); }
  sim.reset(-3.6); for(var i=0;i<240;i++)sim.step(1/60,1.1); var off=sim.s[1]; Object.keys(sim.s).forEach(function(g){ sim.s[g]-=off; }); simT=0; film=0; advance(0); }
function state(){ var g={}; if(FX.physics)Object.keys(sim.s).forEach(function(k){ g[k]=sim.s[k]; }); else g=idealSG(sim.s[1]); return g; }
function advance(dtSim,v){ var n=Math.max(1,Math.min(48,Math.ceil(dtSim/0.004))); for(var i=0;i<n;i++){ if(dtSim>0){ sim.step(dtSim/n,v); simT+=dtSim/n; } sg=state(); so=KIN.solve(K,sg); inkAdd(penOnPaper(sg,so),simT,0.24); } }
var film=0, playing=true, lastNow=0, wall=0, fpsAcc=0, fpsN=0, scaleQ=1;
function seek(t){ t=Math.max(0,Math.min(T_END-0.001,t)); resetAll(); var dt=1/60; while(film+dt<=t){ advance(dt*tscale(film),scal(film,'v')); film+=dt; } inkFlush(); firstFrame=true; }
function pose(){ poseMachine(sg,so); inkMesh.matrix.fromArray(KIN.rotAbout(PG.ax,PG.c,PG.rate*sg[11])); var w=P(so.pen[0],so.pen[1],SHEET_H); pen.position.copy(w);
  var tv=sim.v[1]||0; pen.rotation.set(Math.sin(simT*3.1)*0.004*tv,0,Math.cos(simT*2.3)*0.004*tv); }
function drawFrame(){ pose(); placeCamera(film,wall); uni.uNow.value=simT; dust.material.uniforms.uT.value=wall; dust.material.uniforms.uH.value=PH; shafts.userData.mat.uniforms.uT.value=wall;
  var fade=Math.min(1,film/1.6,(T_END-film)/1.4); renderer.shadowMap.needsUpdate=!!FX.shadow; renderFrame(wall,Math.max(0,fade)); }
function tick(now){ requestAnimationFrame(tick); var dt=Math.min(0.05,(now-lastNow)/1000||0); lastNow=now; wall+=dt;
  if(playing){ advance(dt*tscale(film),scal(film,'v')); film+=dt; if(film>=T_END){ resetAll(); firstFrame=true; } inkFlush(); }
  drawFrame(); ui();
  if(playing){ fpsAcc+=dt; if(++fpsN>=45){ var ms=fpsAcc/fpsN*1000; fpsAcc=0; fpsN=0; if(ms>24&&scaleQ>0.5){ scaleQ=Math.max(0.5,scaleQ-0.15); fit(); } else if(ms>24&&FX.ao&&!window.__lock){ setFX('ao',0); } } } }

/* ---------- switches ---------- */
var LABEL={env:'Sky light',pbr:'Print texture',normal:'Surface bumps',shadow:'Soft shadows',ao:'Ambient occlusion',bounce:'Bounce light',volume:'Light shafts',dust:'Dust',dof:'Macro focus',bloom:'Bloom',mblur:'Motion blur',grade:'Colour grade',physics:'Backlash physics'};
function setFX(k,v){ FX[k]=v?1:0; 
  if(k==='env'||k==='bounce'){ scene.environment=FX.env?(FX.bounce&&envBounce?envBounce:envRoom):null; scene.background=FX.env?envRoom:new THREE.Color(0x0b0908); scene.traverse(function(o){ if(o.material)o.material.needsUpdate=true; }); }
  if(k==='pbr'||k==='normal'){ uni.uAmp.value=FX.pbr?1:0; var ns=FX.normal?1:0; desk.material.normalScale.set(0.8*ns,0.8*ns); a3.material.normalScale.set(0.3*ns,0.3*ns); if(sheetMesh)sheetMesh.material.normalScale.set(0.35*ns,0.35*ns); desk.material.map=FX.pbr?woodTex:null; desk.material.color.set(FX.pbr?0xffffff:0x6b4226); desk.material.needsUpdate=true; }
  if(k==='shadow'){ sun.castShadow=!!FX.shadow; renderer.shadowMap.needsUpdate=true; scene.traverse(function(o){ if(o.material)o.material.needsUpdate=true; }); }
  if(k==='volume')shafts.visible=!!FX.volume; if(k==='dust')dust.visible=!!FX.dust;
  var b=document.querySelector('[data-fx="'+k+'"]'); if(b)b.setAttribute('aria-pressed',FX[k]?'true':'false'); }
(function(){ var box=document.getElementById('fx'); Object.keys(LABEL).forEach(function(k){ var b=document.createElement('button'); b.type='button'; b.dataset.fx=k; b.textContent=LABEL[k]; b.setAttribute('aria-pressed',FX[k]?'true':'false'); b.onclick=function(){ setFX(k,!FX[k]); }; box.appendChild(b); }); })();
var elPlay=document.getElementById('play'), elBar=document.getElementById('bar'), elTime=document.getElementById('time'), elPanel=document.getElementById('panel'), elHud=document.getElementById('hud'), hudT=0;
function ui(){ if(document.activeElement!==elBar)elBar.value=film; elTime.textContent=Math.floor(film/60)+':'+('0'+Math.floor(film%60)).slice(-2); elPlay.textContent=playing?'Pause':'Play'; elPlay.setAttribute('aria-label',playing?'Pause':'Play');
  elHud.classList.toggle('hide',playing&&wall-hudT>3&&!elPanel.classList.contains('open')); }
function wake(){ hudT=wall; }
elPlay.onclick=function(){ playing=!playing; wake(); }; elBar.oninput=function(){ seek(+elBar.value); wake(); };
document.getElementById('more').onclick=function(){ elPanel.classList.toggle('open'); wake(); };
document.getElementById('full').onclick=function(){ var s=document.getElementById('stage'); if(document.fullscreenElement)document.exitFullscreen(); else if(s.requestFullscreen){ try{ var q=s.requestFullscreen(); if(q&&q.catch)q.catch(function(){}); }catch(e){} } };
window.addEventListener('keydown',function(e){ if(e.target&&e.target.tagName==='INPUT')return; if(e.code==='Space'){ playing=!playing; e.preventDefault(); } if(e.code==='ArrowRight')seek(film+3); if(e.code==='ArrowLeft')seek(film-3); wake(); });
var drag=null; cv.addEventListener('pointerdown',function(e){ drag={x:e.clientX,y:e.clientY,yaw:look.yaw,pitch:look.pitch,moved:false}; cv.setPointerCapture(e.pointerId); wake(); });
cv.addEventListener('pointermove',function(e){ wake(); if(!drag)return; var dx=e.clientX-drag.x,dy=e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true; look.yaw=Math.max(-0.9,Math.min(0.9,drag.yaw+dx*0.003)); look.pitch=Math.max(-0.6,Math.min(0.6,drag.pitch+dy*0.003)); look.t=wall; });
cv.addEventListener('pointerup',function(){ if(drag&&!drag.moved)playing=!playing; drag=null; look.t=wall; });

/* ---------- size ---------- */
function fit(){ var st=document.getElementById('stage'), W=window.innerWidth, H=window.innerHeight, w=Math.min(W,H*16/9), h=w*9/16; st.style.width=w+'px'; st.style.height=h+'px';
  var dpr=Math.min(window.devicePixelRatio||1,MOBILE?1.6:2)*scaleQ, pw=Math.round(w*dpr), ph=Math.round(h*dpr); if(window.__res){ pw=window.__res[0]; ph=window.__res[1]; }
  renderer.setPixelRatio(1); renderer.setSize(pw,ph,false); sizePost(pw,ph); camera.aspect=16/9; }
window.addEventListener('resize',fit);

/* ---------- start ---------- */
elBar.max=T_END; fit(); resetAll(); inkFlush(); pose(); scene.updateMatrixWorld(true);
(function(){ /* bounce light: one look round from the middle of the machine, used as what the plastic reflects */
  try{ var crt=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType}), cc=new THREE.CubeCamera(1,3000,crt); cc.position.copy(P(0,0,34)); var v=[machine.visible,pen.visible,dust.visible,shafts.visible]; machine.visible=false; pen.visible=false; dust.visible=false; shafts.visible=false;
    renderer.shadowMap.needsUpdate=true; cc.update(renderer,scene); machine.visible=v[0]; pen.visible=v[1]; dust.visible=v[2]; shafts.visible=v[3]; envBounce=pmrem.fromCubemap(crt.texture).texture; scene.environment=envBounce; }catch(e){ console.warn('bounce',e); } })();
window.__film={pause:function(){playing=false;},play:function(){playing=true;},seek:function(t){seek(t);},step:function(dt){ advance(dt*tscale(film),scal(film,'v')); film+=dt; inkFlush(); },draw:function(){ drawFrame(); },set:setFX,
  info:function(){ var A=anchors(); return {film:film,simT:simT,ink:inkN,cam:camera.position.toArray(),look:camL.toArray(),pen:so.pen,J:so.J,v:sim.v[1],size:[PW,PH],scale:scaleQ}; },
  clear:function(){ /* smallest gap between the camera and the moving arms, in plan, while it is at their height */ var c=camera.position, x=c.x, z=-c.z, h=c.y-OFFY, A=anchors(), key=[so.pen[0]+A.kd[0]*28.1,so.pen[1]+A.kd[1]*28.1];
    function ds(a,b){ var dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))); return Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz); }
    return {h:h,armA:ds(so.P0,so.J),armB:ds(so.P1,so.J),mount:ds(key,so.pen),pen:Math.hypot(x-so.pen[0],z-so.pen[1])}; }};
document.getElementById('load').classList.add('gone'); requestAnimationFrame(tick);
