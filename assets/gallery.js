/* Curiosity.diy — pinboard gallery controller */
(function(){
'use strict';
const BD='assets/backdrops/';
const PLACE={
  oak_workbench:[0.5,0.62,0.6], birch_bench:[0.5,0.62,0.6], beech_bench:[0.46,0.62,0.56],
  oak_desk:[0.5,0.6,0.56], dressing_table:[0.5,0.6,0.52], coffee_table:[0.5,0.62,0.58],
  bedside:[0.5,0.6,0.5], kids_desk:[0.46,0.6,0.54], kitchen_counter:[0.5,0.6,0.54],
  dining_table:[0.5,0.62,0.58], console:[0.5,0.6,0.54], wall_shelf:[0.5,0.52,0.44],
  windowsill:[0.5,0.56,0.46], sideboard:[0.5,0.6,0.56], palm:[0.52,0.58,0.3],
  park_lawn:[0.5,0.64,0.56], backyard_lawn:[0.5,0.64,0.58], picnic:[0.5,0.56,0.56]
};
const ITEMS=[
 {key:'box',title:'Finger-joint keepsake box',tool:'Box Maker',href:'/box-maker.html',cat:'laser',bd:['oak_workbench','birch_bench','beech_bench']},
 {key:'mandala',title:'Layered mandala wall piece',tool:'Astounding Shape Creator',href:'/shape-designer.html',cat:'laser',bd:['wall_shelf','sideboard','oak_desk']},
 {key:'jigsaw',title:'Personalised name puzzle',tool:'The Curious Puzzle Maker',href:'/puzzle-maker.html',cat:'laser',bd:['kids_desk','coffee_table','dining_table']},
 {key:'flower',title:'Layered flower coaster',tool:'Infinite Flower Creator',href:'/infinite-flower-creator.html',cat:'laser',bd:['dressing_table','bedside','sideboard']},
 {key:'gears',title:'Kinetic gear sculpture',tool:'Clever Contraptions Corner',href:'/clever-contraptions.html?tool=contraptions',cat:'laser',bd:['beech_bench','oak_workbench']},
 {key:'movement',title:'A mechanical movement',tool:'Making Mechanical Movements',href:'/clever-contraptions.html?tool=movements',cat:'laser',bd:['oak_workbench','birch_bench']},
 {key:'shadowbox',title:'Layered shadow box',tool:'Laser Cut-Out Designer',href:'/laser-cut-out-designer.html',cat:'laser',bd:['wall_shelf','console','sideboard']},
 {key:'earrings',title:'Statement acrylic earrings',tool:'Astounding Shape Creator',href:'/shape-designer.html',cat:'laser',bd:['dressing_table','sideboard']},
 {key:'vase',title:'A fluted vessel',tool:'Astounding Solid Maker',href:'/solid-maker.html',cat:'threed',bd:['sideboard','wall_shelf','windowsill','console']},
 {key:'fidget',title:'Gear fidget spinner',tool:'Crazy Fidget Maker',href:'/crazy-fidget-maker.html',cat:'threed',bd:['oak_desk','coffee_table','palm','kids_desk']},
 {key:'puzzle3d',title:'Interlocking 3D puzzle',tool:'The Curious 3D Puzzle Maker',href:'/puzzle-3d.html',cat:'threed',bd:['coffee_table','kids_desk','dining_table']},
 {key:'boomerang',title:'A returning boomerang',tool:'Boomerang Designer',href:'/boomerang-designer.html',cat:'threed',bd:['backyard_lawn','park_lawn','picnic']},
 {key:'pattern',title:'Seamless gift wrap',tool:'Repeating Pattern Studio',href:'/Repeating-Pattern-studio.html',cat:'design',bd:['dining_table','coffee_table']},
 {key:'pattern',title:'A printed tea towel',tool:'Repeating Pattern Studio',href:'/Repeating-Pattern-studio.html',cat:'design',bd:['kitchen_counter','dining_table']},
 {key:'traced',title:'Botanical wall plaque',tool:'The SVG Image Tracer',href:'/the-svg-image-tracer.html',cat:'design',bd:['wall_shelf','sideboard']},
 {key:'traced',title:'Traced pet portrait',tool:'The SVG Image Tracer',href:'/the-svg-image-tracer.html',cat:'design',bd:['console','sideboard']}
];
const GALLERY_N=12;

const bakeCache={}, bdCache={};
function getBake(key){ if(!bakeCache[key]) bakeCache[key]=CDGallery.bake(key); return bakeCache[key]; }
function loadBD(name){ return bdCache[name]||(bdCache[name]=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=BD+name+'.webp';})); }
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(a){return a[Math.floor(Math.random()*a.length)];}

async function compose(item){
  const S=720, out=document.createElement('canvas'); out.width=out.height=S; const x=out.getContext('2d');
  const bdName=pick(item.bd); const img=await loadBD(bdName);
  if(img) x.drawImage(img,0,0,S,S); else {x.fillStyle='#e7ddc6';x.fillRect(0,0,S,S);}
  const b=getBake(item.key); const pl=PLACE[bdName]||[0.5,0.6,0.56];
  const w=pl[2]*S, s=w/CDGallery.RS;
  x.drawImage(b.canvas, pl[0]*S-b.baseX*s, pl[1]*S-b.baseY*s, w, CDGallery.RS*s);
  return out;
}

function polaroidEl(item,canvas,rot){
  const a=document.createElement('a'); a.className='poly'; a.href=item.href;
  a.style.setProperty('--rot',rot+'deg');
  const pin=document.createElement('span'); pin.className='pin'; a.appendChild(pin);
  const ph=document.createElement('span'); ph.className='photo'; canvas.className='pcanvas'; ph.appendChild(canvas); a.appendChild(ph);
  const cap=document.createElement('span'); cap.className='cap';
  cap.innerHTML='<b>'+item.title+'</b><em>Make this in '+item.tool+' \u2192</em>';
  a.appendChild(cap);
  return a;
}

let board, currentMode='gallery', renderToken=0;
async function render(mode){
  const my=++renderToken;
  currentMode=mode;
  let list;
  if(mode==='gallery') list=shuffle(ITEMS).slice(0,GALLERY_N);
  else list=shuffle(ITEMS.filter(i=>i.cat===mode));
  board.innerHTML='';
  board.classList.add('loading');
  for(let idx=0; idx<list.length; idx++){
    const item=list[idx];
    const rot=(Math.random()*5-2.5).toFixed(2);
    const cv=await compose(item);
    if(my!==renderToken) return;            // superseded by a newer render
    const el=polaroidEl(item,cv,rot);
    board.appendChild(el);
    el.classList.add('in');
    await new Promise(r=>setTimeout(r,8));
    if(my!==renderToken) return;
  }
  board.classList.remove('loading');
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
  document.querySelectorAll('.filterbtn').forEach(b=>{
    b.addEventListener('click',()=>setMode(b.dataset.mode));
  });
  const reshuffle=document.getElementById('reshuffle');
  if(reshuffle) reshuffle.addEventListener('click',()=>{ if(currentMode==='tools') setMode('gallery'); else render(currentMode); });
  // warm up: bake a couple up front then render default
  try{ getBake('box'); }catch(e){}
  render('gallery');
}
if(document.readyState!=='loading') init(); else document.addEventListener('DOMContentLoaded',init);
})();
