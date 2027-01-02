/* Kinematics and dynamics of the drawing machine — pure functions, column-major 4x4 arrays (engine coordinates, mm). */
var KIN=(function(){
  function mul(a,b){var o=new Array(16);for(var c=0;c<4;c++)for(var r=0;r<4;r++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;}
  function ap(m,p){return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];}
  function rotAbout(ax,c,a){var x=ax[0],y=ax[1],z=ax[2],co=Math.cos(a),s=Math.sin(a),t=1-co;
    var r=[t*x*x+co,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+co,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+co,0,0,0,0,1];
    var rc=ap(r,c); r[12]=c[0]-rc[0]; r[13]=c[1]-rc[1]; r[14]=c[2]-rc[2]; return r;}
  function planar(a,tx,tz){var c=Math.cos(a),s=Math.sin(a);return [c,0,s,0, 0,1,0,0, -s,0,c,0, tx,0,tz,1];}   /* x'=xc-zs, z'=xs+zc */
  function setup(MJ){ var K={gear:{},order:[]}; MJ.parts.forEach(function(p){ if(p.cls==='gear')K.gear[p.gid]={ax:p.mo.ax,c:p.mo.c,rate:p.mo.rate,N:0}; });
    MJ.gears.forEach(function(g){ K.gear[g.id].N=g.N; K.gear[g.id].parent=g.parent; });
    var A=MJ.bodies[0],B=MJ.bodies[1]; K.A={g:A.pins[0].gear,p:A.pins[0].p}; K.B={g:B.pins[0].gear,p:B.pins[0].p}; K.J0=A.joint.p; K.pen0=MJ.pen0;
    K.la=Math.hypot(K.J0[0]-K.A.p[0],K.J0[1]-K.A.p[1]); K.lb=Math.hypot(K.J0[0]-K.B.p[0],K.J0[1]-K.B.p[1]);
    var u=[K.B.p[0]-K.A.p[0],K.B.p[1]-K.A.p[1]],v=[K.J0[0]-K.A.p[0],K.J0[1]-K.A.p[1]]; K.branch=(u[0]*v[1]-u[1]*v[0])>=0?1:-1;
    K.aA0=Math.atan2(K.J0[1]-K.A.p[1],K.J0[0]-K.A.p[0]); K.aB0=Math.atan2(K.J0[1]-K.B.p[1],K.J0[0]-K.B.p[0]); return K; }
  function gearM(K,g,s){var G=K.gear[g];return rotAbout(G.ax,G.c,G.rate*s);}
  /* sg: effective drive angle of every gear (gid → s). Returns the rigid transforms (world from pose-at-zero) of each body. */
  function solve(K,sg){ var pa=ap(gearM(K,K.A.g,sg[K.A.g]),[K.A.p[0],0,K.A.p[1]]), pb=ap(gearM(K,K.B.g,sg[K.B.g]),[K.B.p[0],0,K.B.p[1]]);
    var P0=[pa[0],pa[2]],P1=[pb[0],pb[2]],dx=P1[0]-P0[0],dz=P1[1]-P0[1],d=Math.hypot(dx,dz);
    var a=(K.la*K.la-K.lb*K.lb+d*d)/(2*d),h2=K.la*K.la-a*a,hh=h2>0?Math.sqrt(h2):0;
    var J=[P0[0]+a*dx/d-K.branch*hh*dz/d, P0[1]+a*dz/d+K.branch*hh*dx/d];
    var rA=Math.atan2(J[1]-P0[1],J[0]-P0[0])-K.aA0, rB=Math.atan2(J[1]-P1[1],J[0]-P1[0])-K.aB0;
    var cA=Math.cos(rA),sA=Math.sin(rA),cB=Math.cos(rB),sB=Math.sin(rB);
    var MA=planar(rA,P0[0]-(K.A.p[0]*cA-K.A.p[1]*sA),P0[1]-(K.A.p[0]*sA+K.A.p[1]*cA));
    var MB=planar(rB,P1[0]-(K.B.p[0]*cB-K.B.p[1]*sB),P1[1]-(K.B.p[0]*sB+K.B.p[1]*cB));
    var pen=ap(MA,[K.pen0[0],0,K.pen0[1]]);
    return {P0:P0,P1:P1,J:J,rA:rA,rB:rB,pen:[pen[0],pen[2]],M:[MA,MB,planar(0,pen[0]-K.pen0[0],pen[2]-K.pen0[1]),planar(0,J[0]-K.J0[0],J[1]-K.J0[1])]}; }
  /* Dynamics. One torque-driven root gear (the one the hand reel turns); every other gear is pushed round through
     tooth contact with backlash: a stiff damped spring once the flanks touch, free (but for friction) inside the gap. */
  function Sim(K,root,opt){ opt=opt||{}; var ids=Object.keys(K.gear).map(Number), par={}, kids={};
    /* re-root the mesh tree at the wound gear */
    var adj={}; ids.forEach(function(i){adj[i]=[];}); ids.forEach(function(i){var p=K.gear[i].parent; if(p!=null){adj[i].push(p);adj[p].push(i);} });
    var q=[root],seen={}; seen[root]=1; par[root]=null; var order=[]; while(q.length){var n=q.shift(); order.push(n); adj[n].forEach(function(m){ if(!seen[m]){seen[m]=1;par[m]=n;q.push(m);} });}
    var S={K:K,root:root,order:order,par:par,s:{},v:{},t:0,tc:0,vf:0,beta:{}};
    ids.forEach(function(i){ S.s[i]=0; S.v[i]=0; var rp=0.5*1.8*K.gear[i].N; S.beta[i]=(opt.backlash||0.14)/rp/Math.abs(K.gear[i].rate); });
    S.reset=function(s0){ ids.forEach(function(i){ S.s[i]=s0-(i===root?0:S.beta[i]*0.5*depth(i)); S.v[i]=0; }); S.t=0; S.tc=0.9; S.vf=0; };
    function depth(i){var d=0; while(par[i]!=null){d++; i=par[i];} return d;}
    var Kc=opt.K||9000, Cc=opt.C||70, Fr=opt.F||0.9, Dr=opt.D||0.35, I=1, L0=0.9, L1=0.55, Ki=2.6, Kp=1.6;
    /* advance by dt seconds with the hand aiming for vTarget (rad/s of the reference gear) */
    S.step=function(dt,vTarget){ var n=Math.max(1,Math.ceil(dt/(1/720))),h=dt/n;
      for(var k=0;k<n;k++){ var r=S.root, psi=2.0806*S.s[r], hand=0.72+0.28*Math.cos(2*psi-0.5);   /* a hand pushes hardest twice a turn */
        S.vf+=(S.v[r]-S.vf)*Math.min(1,h/0.18); S.tc+=Ki*(vTarget-S.vf)*h; if(S.tc<0)S.tc=0; if(S.tc>6)S.tc=6;
        var tq=(S.tc+Kp*(vTarget-S.vf))*hand, react=0, acc={};
        for(var j=1;j<order.length;j++){ var g=order[j],p=par[g],x=S.s[g]-S.s[p],b=S.beta[g]/2,f=0;
          if(x<-b)f=Kc*(-b-x)-Cc*(S.v[g]-S.v[p]); else if(x>b)f=-Kc*(x-b)-Cc*(S.v[g]-S.v[p]);
          acc[g]=(acc[g]||0)+f-Fr*Math.tanh(S.v[g]*40)-Dr*S.v[g]; var w=0.22; if(p===r)react+=f*w; else acc[p]=(acc[p]||0)-f*w; }
        S.v[r]+=((tq-L0*Math.tanh(S.v[r]*40)-L1*S.v[r]-react)/I)*h; S.s[r]+=S.v[r]*h;
        for(j=1;j<order.length;j++){ g=order[j]; S.v[g]+=acc[g]*h; S.s[g]+=S.v[g]*h; } S.t+=h; } };
    return S; }
  return {mul:mul,ap:ap,rotAbout:rotAbout,planar:planar,setup:setup,gearM:gearM,solve:solve,Sim:Sim};
})();
if(typeof module!=='undefined')module.exports=KIN;
