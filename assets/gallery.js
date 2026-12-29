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
 {src:'g35.webp',title:'Aperiodic tile puzzle',tool:'The Curious 3D Puzzle Maker',href:'/puzzle-3d.html',cat:'threed'},
 {src:'g38.webp',title:'Delta-wing glider',tool:'Fun Flying Objects',href:'/fun-flying-objects.html',cat:'threed'},
 {src:'g39.webp',title:'Balsa-style glider',tool:'Fun Flying Objects',href:'/fun-flying-objects.html',cat:'threed'},
 {src:'g40.webp',title:'Bird-wing glider',tool:'Fun Flying Objects',href:'/fun-flying-objects.html',cat:'threed'},
 {src:'g04.webp',title:'Rainbow returning boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 {src:'g06.webp',title:'Two-wing sky boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 {src:'g07.webp',title:'Four-blade sport boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 {src:'g08.webp',title:'Beach boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'},
 {src:'g09.webp',title:'Cross-blade boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed'}
];
const GALLERY_N=12;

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
    '<button type="button" class="btn sm" data-jump="tools">Browse all the tools \u2192</button>';
  d.querySelector('button').addEventListener('click',()=>setMode('tools'));
  return d;
}

let board, currentMode='gallery', renderToken=0;
function render(mode){
  const my=++renderToken;
  currentMode=mode;
  let list = (mode==='gallery') ? shuffle(ITEMS).slice(0,GALLERY_N)
                                : shuffle(ITEMS.filter(i=>i.cat===mode));
  board.innerHTML='';
  if(!list.length){ board.appendChild(emptyEl()); return; }
  list.forEach((item,idx)=>{
    const rot=(Math.random()*5-2.5).toFixed(2);
    const el=polaroidEl(item,rot);
    board.appendChild(el);
    setTimeout(()=>{ if(my===renderToken) el.classList.add('in'); }, idx*45);
  });
}

function setMode(mode){
  const gal=document.getElementById('gallery'), tools=document.getElementById('tools');
  document.querySelectorAll('.filterbtn').forEach(b=>b.setAttribute('aria-pressed', b.dataset.mode===mode?'true':'false'));
  if(mode==='tools'){ gal.hidden=true; tools.hidden=false; tools.scrollIntoView({behavior:'smooth',block:'start'}); return; }
  tools.hidden=true; gal.hidden=false;
  render(mode);
}

function init(){
  board=document.getElementById('pinboard');
  if(!board) return;
  document.querySelectorAll('.filterbtn').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
  const reshuffle=document.getElementById('reshuffle');
  if(reshuffle) reshuffle.addEventListener('click',()=>{ if(currentMode==='tools') setMode('gallery'); else render(currentMode); });
  render('gallery');
}
window.setMode=window.setMode||setMode;
if(document.readyState!=='loading') init(); else document.addEventListener('DOMContentLoaded',init);
})();
