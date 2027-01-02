/* Curiosity.diy — pinboard gallery controller (photo edition) */
(function(){
'use strict';
const G='assets/gallery/';
/* Each idea is a finished staged photo. cat drives the filter buttons. */
const ITEMS=[
 /* ---- LASER ---- */
 {src:'g11.webp',title:'15-compartment parts box',tool:'Box Maker',href:'/box-maker.html',cat:'laser'},
 {src:'g12.webp',title:'Six-section desk box',tool:'Box Maker',href:'/box-maker.html',cat:'laser'},
 {src:'g13.webp',title:'Eight-section jewellery tray',tool:'Box Maker',href:'/box-maker.html',cat:'laser'},
 {src:'g14.webp',title:'Craft storage box',tool:'Box Maker',href:'/box-maker.html',cat:'laser'},
 {src:'g15.webp',title:'Four-section desk caddy',tool:'Box Maker',href:'/box-maker.html',cat:'laser'},
 {src:'g16.webp',title:'Nine-section dresser tray',tool:'Box Maker',href:'/box-maker.html',cat:'laser'},
 {src:'g05.webp',title:'Wavy statement earrings',tool:'Astounding Shape Creator',href:'/shape-designer.html',cat:'laser'},
 {src:'g10.webp',title:'Layered plywood sculpture',tool:'Astounding Shape Creator',href:'/shape-designer.html',cat:'laser'},
 {src:'g23.webp',title:'Ribbed fruit bowl',tool:'Astounding Shape Creator',href:'/shape-designer.html',cat:'laser'},
 {src:'g24.webp',title:'Slotted desk globe',tool:'Astounding Shape Creator',href:'/shape-designer.html',cat:'laser'},
 {src:'g18.webp',title:'Fan-bloom flower',tool:'The Infinite Flower Creator',href:'/infinite-flower-creator.html',cat:'laser'},
 {src:'g22.webp',title:'Daisy wall flower',tool:'The Infinite Flower Creator',href:'/infinite-flower-creator.html',cat:'laser'},
 {src:'g19.webp',title:'Classic jigsaw puzzle',tool:'The Curious Puzzle Maker',href:'/puzzle-maker.html',cat:'laser'},
 {src:'g20.webp',title:'Aperiodic tile puzzle',tool:'The Curious Puzzle Maker',href:'/puzzle-maker.html',cat:'laser'},
 {src:'g21.webp',title:'Wacky-cut puzzle',tool:'The Curious Puzzle Maker',href:'/puzzle-maker.html',cat:'laser'},
 {src:'g01.webp',title:'Geared spirograph machine',tool:'The Clever Contraptions Corner',href:'/clever-contraptions.html?tool=contraptions',cat:'laser'},
 {src:'g17.webp',title:'Planetary gear train',tool:'The Clever Contraptions Corner',href:'/clever-contraptions.html?tool=contraptions',cat:'laser'},
 {src:'g02.webp',title:'Slotted-arm drawing machine',tool:'Making Mechanical Movements',href:'/clever-contraptions.html?tool=movements',cat:'laser'},
 {src:'g25.webp',title:'Kerf test comb',tool:'Kerf Comb Maker',href:'/kerf-comb-maker.html',cat:'laser'},
 {src:'g03.webp',title:'Laser-cut flying ring',tool:'Laser Cut-Out Designer',href:'/laser-cut-out-designer.html',cat:'laser'},
 /* ---- 3D PRINT ---- */
 {src:'g26.webp',title:'Fluted supershape vase',tool:'The Astounding Solid Maker',href:'/solid-maker.html',cat:'threed'},
 {src:'g27.webp',title:'Pleated planter',tool:'The Astounding Solid Maker',href:'/solid-maker.html',cat:'threed'},
 {src:'g28.webp',title:'Perforated lattice sphere',tool:'The Astounding Solid Maker',href:'/solid-maker.html',cat:'threed'},
 {src:'g29.webp',title:'Coral-pattern vase',tool:'The Astounding Solid Maker',href:'/solid-maker.html',cat:'threed'},
 {src:'g30.webp',title:'Nested teardrop earrings',tool:'The Beautiful Wearable Art Designer',href:'/wearable-art.html',cat:'threed'},
 {src:'g31.webp',title:'Brain-coral pendant',tool:'The Beautiful Wearable Art Designer',href:'/wearable-art.html',cat:'threed'},
 {src:'g32.webp',title:'Nautilus jewellery stand',tool:'The Beautiful Wearable Art Designer',href:'/wearable-art.html',cat:'threed'},
 {src:'g33.webp',title:'Twisted ribbon earring',tool:'The Beautiful Wearable Art Designer',href:'/wearable-art.html',cat:'threed'},
 {src:'g34.webp',title:'Planetary gear fidget',tool:'Crazy Fidget Maker',href:'/crazy-fidget-maker.html',cat:'threed'},
 {src:'g36.webp',title:'Three-gear drawing machine',tool:'3D Contraptions',href:'/3d-contraptions.html',cat:'threed'},
 {src:'g37.webp',title:'Six-gear drawing machine',tool:'3D Contraptions',href:'/3d-contraptions.html',cat:'threed'},
 {src:'g45.webp',title:'Macro flight through a drawing machine',tool:'3D Contraptions film',href:'/drawing-machine-film/',cat:'threed'},
 {src:'g35.webp',title:'Aperiodic tile puzzle',tool:'The Curious 3D Puzzle Maker',href:'/puzzle-3d.html',cat:'threed'},
 {src:'g38.webp',title:'Delta-wing glider',tool:'Fun Flying Objects',href:'/fun-flying-objects.html',cat:'threed'},
 {src:'g39.webp',title:'Balsa-style glider',tool:'Fun Flying Objects',href:'/fun-flying-objects.html',cat:'threed'},
 {src:'g40.webp',title:'Bird-wing glider',tool:'Fun Flying Objects',href:'/fun-flying-objects.html',cat:'threed'},
 {src:'g04.webp',title:'Rainbow returning boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 {src:'g06.webp',title:'Two-wing sky boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 {src:'g07.webp',title:'Four-blade sport boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 {src:'g08.webp',title:'Beach boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 {src:'g09.webp',title:'Cross-blade boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 /* ---- more ---- */
 {src:'g41.webp',title:'Gear drawing machine',tool:'Making Mechanical Movements',href:'/clever-contraptions.html?tool=movements',cat:'laser'},
 /* ---- DESIGN ---- */
 {src:'g42.webp',title:'Hand-printed tea towel',tool:'Repeating Pattern Studio',href:'/Repeating-Pattern-studio.html',cat:'design'},
 {src:'g43.webp',title:'Traced swallow motif',tool:'The SVG Image Tracer',href:'/the-svg-image-tracer.html',cat:'design'},
 {src:'g44.webp',title:'Striped delta glider',tool:'Fun Flying Objects',href:'/fun-flying-objects.html',cat:'threed'}
];
function galleryN(){ return window.matchMedia('(max-width:560px)').matches ? 8 : 9; }

function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

function polaroidEl(item,rot){
  const a=document.createElement('a'); a.className='poly'; a.href=item.href;
  a.style.setProperty('--rot',rot+'deg');
  const pin=document.createElement('span'); pin.className='pin'; a.appendChild(pin);
  const ph=document.createElement('span'); ph.className='photo';
  const img=document.createElement('img'); img.className='pcanvas'; img.loading='lazy'; img.decoding='async';
  img.alt=item.title; img.src=G+item.src;
  img.addEventListener('load',()=>img.classList.add('ok'));
  ph.appendChild(img); a.appendChild(ph);
  const cap=document.createElement('span'); cap.className='cap';
  cap.innerHTML='<b>'+item.title+'</b><em>Make this in '+item.tool+' \u2192</em>';
  a.appendChild(cap);
  return a;
}

function emptyEl(){
  const d=document.createElement('div'); d.className='galempty';
  d.innerHTML='<p>Fresh photos for these tools are on the way.</p>'+
    '<button type="button" class="btn sm">Browse the maker tools \u2192</button>';
  d.querySelector('button').addEventListener('click',()=>setSection('tools'));
  return d;
}
function stickyEl(){
  const a=document.createElement('a'); a.className='stickynote'; a.href='/kerf-comb-maker.html';
  a.textContent='New to lasers? Start with the Kerf Comb!';
  return a;
}

let board, section='gallery', cat='all', renderToken=0;

function renderGallery(){
  const my=++renderToken;
  const list = (cat==='all') ? shuffle(ITEMS).slice(0,galleryN())
                             : shuffle(ITEMS.filter(i=>i.cat===cat));
  board.innerHTML='';
  if(!list.length){ board.appendChild(emptyEl()); return; }
  board.appendChild(stickyEl());
  list.forEach((item,idx)=>{
    const rot=(Math.random()*5-2.5).toFixed(2);
    const el=polaroidEl(item,rot);
    board.appendChild(el);
    setTimeout(()=>{ if(my===renderToken) el.classList.add('in'); }, idx*45);
  });
}

function filterBenches(){
  document.querySelectorAll('#tools .bench').forEach(b=>{
    b.hidden = !(cat==='all' || b.dataset.cat===cat);
  });
}
function applyCat(){
  if(section==='gallery') renderGallery();
  else if(section==='tools') filterBenches();
}
function setCat(c){
  cat=c;
  document.querySelectorAll('.catbtn').forEach(b=>b.setAttribute('aria-pressed', b.dataset.cat===c?'true':'false'));
  applyCat();
}

/* folders: the chosen one expands, the others minimise to their lip */
function setSection(sec){
  section=sec;
  document.querySelectorAll('.secbtn').forEach(b=>b.setAttribute('aria-pressed', b.dataset.section===sec?'true':'false'));
  document.querySelectorAll('.folder').forEach(f=>f.classList.toggle('is-open', f.dataset.section===sec));
  const sub=document.getElementById('subfilters'), resh=document.getElementById('reshuffle');
  if(sub) sub.classList.toggle('off', sec==='downloads');
  if(resh) resh.style.visibility = (sec==='gallery') ? '' : 'hidden';
  applyCat();
}
function openAndScroll(sec){
  setSection(sec);
  const f=document.getElementById('folders');
  if(f) f.scrollIntoView({behavior:'smooth',block:'start'});
}

function init(){
  board=document.getElementById('pinboard');
  if(!board) return;
  document.querySelectorAll('.secbtn,.lip').forEach(b=>b.addEventListener('click',()=>setSection(b.dataset.section)));
  document.querySelectorAll('.catbtn').forEach(b=>b.addEventListener('click',()=>setCat(b.dataset.cat)));
  document.querySelectorAll('[data-open]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); openAndScroll(a.dataset.open); }));
  const resh=document.getElementById('reshuffle');
  if(resh) resh.addEventListener('click',()=>{ if(section!=='gallery') setSection('gallery'); else renderGallery(); });
  setSection('gallery');
}
window.setSection=window.setSection||setSection;
if(document.readyState!=='loading') init(); else document.addEventListener('DOMContentLoaded',init);
})();

/* ---------- desk props: real tools down the edges, drifting with parallax ---------- */
(function(){
'use strict';
const desk=document.getElementById('desk'); if(!desk) return;
const D='assets/desk/';
/* w = width at full scale; hang = fraction hanging off the screen edge (negative = sits in from the edge) */
const START=[
  {mat:1,   side:'l', w:330, hang:.36, y:0, v:.42, s:.30, rot:-7},
  {n:'pencil',  side:'l', w:34,  hang:-.9,y:0, v:.86, s:.50, rot:28},
  {n:'brasscal',side:'r', w:112, hang:.12, y:0, v:.40, s:.42, rot:-24},
  {n:'steelrule',side:'r',w:50,  hang:-.5, y:0, v:.62, s:.55, rot:-16},
  {n:'screwA',  side:'r', w:34,  hang:-2.6,y:0, v:.72, s:.62, rot:20},
  {n:'screwB',  side:'r', w:32,  hang:-1.2,y:0, v:.80, s:.62, rot:-40}
];
const POOL=[
  ['hammer',150,.10,14],['square',380,.48,-8],['wrench',84,-.25,-12],['pliers',92,-.2,16],['tape5m',128,.05,-10],
  ['chisel',250,.34,-32],['gclamp',132,.08,8],['gloves',210,.22,-10],['gear',86,-.5,12],['drill',240,.30,6],
  ['plane',205,.24,-14],['cutters',92,-.25,-18],['coping',112,.05,10],['shavings',96,-.4,0],['calipers',270,.40,22],
  ['bluepliers',84,-.3,14],['level',230,.36,-20],['driver',52,-.9,24],['tapem',124,.05,12],['file',240,.36,30],
  ['clip',70,-.6,-14],['glasses',200,.22,8],['knife',46,-1,-22],['redpencil',210,.30,-36],['comb',150,.12,10],['pencil2',26,-2,18]
];
const props=[];
function add(o){
  const el = o.mat ? document.createElement('div') : new Image();
  el.className='prop '+o.side+(o.mat?' mat':'');
  if(!o.mat){ el.src=D+o.n+'.webp'; el.alt=''; el.decoding='async'; }
  desk.appendChild(el); o.el=el; props.push(o);
}
START.forEach(add);
let y=1180, i=0, rnd=7;
function r(){ rnd=(rnd*9301+49297)%233280; return rnd/233280; }
while(y<15000){
  const p=POOL[i%POOL.length];
  add({n:p[0], side:(i%2?'l':'r'), w:p[1], hang:p[2], rot:p[3]*(i%2?1:-1), y:y, v:.5, s:.42+r()*.2});
  y+=330+r()*120; i++;
}
let vw=0, vh=0, on=false;
function layout(){
  vw=window.innerWidth; vh=window.innerHeight;
  on = vw>=1240;
  if(!on) return;
  const g=Math.max(60,(vw-1080)/2);
  props.forEach(o=>{
    const vis=o.w*(1-o.hang);
    const sc=Math.min(1.12, Math.max(.4,(g*.88)/vis));
    const w=o.w*sc;
    o.el.style.width=w+'px';
    if(o.mat) o.el.style.height=(w*1.55)+'px';
    o.el.style[o.side==='l'?'left':'right']=(-w*o.hang)+'px';
  });
  place();
}
const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
function place(){
  if(!on) return;
  const sy = still ? 0 : (window.scrollY||0);
  for(const o of props){
    const ty=vh*o.v+(o.y-sy)*o.s;
    if(ty<-420||ty>vh+420){ if(o.vis!==0){o.el.style.visibility='hidden';o.vis=0;} continue; }
    if(o.vis!==1){o.el.style.visibility='visible';o.vis=1;}
    o.el.style.transform='translate3d(0,'+ty.toFixed(1)+'px,0) translateY(-50%) rotate('+o.rot+'deg)';
  }
}
let tick=false;
window.addEventListener('scroll',()=>{ if(!tick){ tick=true; requestAnimationFrame(()=>{ tick=false; place(); }); } },{passive:true});
window.addEventListener('resize',layout);
layout();
})();
