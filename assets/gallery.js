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
    '<button type="button" class="btn sm">Browse the maker tools \u2192</button>';
  d.querySelector('button').addEventListener('click',()=>setSection('tools'));
  return d;
}

let board, section='gallery', cat='all', renderToken=0;

function renderGallery(){
  const my=++renderToken;
  const list = (cat==='all') ? shuffle(ITEMS).slice(0,GALLERY_N)
                             : shuffle(ITEMS.filter(i=>i.cat===cat));
  board.innerHTML='';
  if(!list.length){ board.appendChild(emptyEl()); return; }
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

function setSection(sec){
  section=sec;
  document.querySelectorAll('.secbtn').forEach(b=>b.setAttribute('aria-pressed', b.dataset.section===sec?'true':'false'));
  const gal=document.getElementById('gallery'),
        tools=document.getElementById('tools'),
        dl=document.getElementById('downloads'),
        sub=document.getElementById('subfilters'),
        resh=document.getElementById('reshuffle');
  gal.hidden   = sec!=='gallery';
  tools.hidden = sec!=='tools';
  if(dl) dl.hidden = sec!=='downloads';
  if(sub) sub.hidden = (sec==='downloads');
  if(resh) resh.style.display = (sec==='gallery') ? '' : 'none';
  applyCat();
}

function floatCols(){
  const cols=[document.getElementById('floatL'),document.getElementById('floatR')].filter(Boolean);
  if(!cols.length) return;
  const srcs=shuffle(ITEMS.map(i=>i.src));
  let k=0, N=6;
  cols.forEach(col=>{
    col.innerHTML='';
    for(let i=0;i<N;i++){
      const d=36+Math.random()*22;              // 36–58s fall
      const delay=-((i/N)*d + Math.random()*4);  // staggered across the cycle
      const rot=(Math.random()*10-5).toFixed(1);
      const left=(38+Math.random()*24).toFixed(1);
      const fp=document.createElement('div'); fp.className='floatpoly';
      fp.style.cssText='--d:'+d.toFixed(1)+'s;--delay:'+delay.toFixed(1)+'s;--rot:'+rot+'deg;left:'+left+'%';
      const img=document.createElement('img');
      img.src=G+srcs[k++ % srcs.length]; img.alt=''; img.loading='lazy'; img.decoding='async';
      fp.appendChild(img); col.appendChild(fp);
    }
  });
}

function init(){
  board=document.getElementById('pinboard');
  if(!board) return;
  floatCols();
  document.querySelectorAll('.secbtn').forEach(b=>b.addEventListener('click',()=>setSection(b.dataset.section)));
  document.querySelectorAll('.catbtn').forEach(b=>b.addEventListener('click',()=>setCat(b.dataset.cat)));
  const resh=document.getElementById('reshuffle');
  if(resh) resh.addEventListener('click',()=>{ if(section!=='gallery') setSection('gallery'); else renderGallery(); });
  setSection('gallery');
}
window.setSection=window.setSection||setSection;
if(document.readyState!=='loading') init(); else document.addEventListener('DOMContentLoaded',init);
})();
