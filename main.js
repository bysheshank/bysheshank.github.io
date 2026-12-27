'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const icon = name => '<svg class="ico" aria-hidden="true"><use href="#' + name + '"/></svg>';
const email = 'sheshankop@gmail.com';

// Turn the flat eight-arm mark into the paper sculpture beside the portrait.
function buildMark() {
  const facets = [], spine = [];
  const radii = 124, h = 25.5, corner = h / Math.tan(Math.PI / 8);
  const point = (x, y, angle) => [
    x * Math.cos(angle) - y * Math.sin(angle) - 9,
    (x * Math.sin(angle) + y * Math.cos(angle)) * .92 - 9
  ];
  for(let i = 0; i < 8; i++) {
    const theta = (i * 45 - 15) * Math.PI / 180;
    spine.push(point(corner,-h,theta), point(radii,-h,theta), point(radii,h,theta));
  }
  const offset = (p, t=1) => [p[0]+19*t,p[1]+21*t];
  const pts = points => points.map(pair=>pair.map(p=>p.toFixed(2)).join(',')).join(' ');
  const polygon = (ps, fill, opacity=1) => '<polygon fill="'+fill+'" opacity="'+opacity+'" points="'+pts(ps)+'"/>';
  const base = polygon(spine.map(p=>offset(p)), '#a42a0b');
  spine.forEach((p,i) => {
    const q = spine[(i+1)%spine.length];
    const dx = q[0]-p[0], dy = q[1]-p[1];
    if(19*dy-21*dx<=0)return;
    const side=[p,q,offset(q),offset(p)];
    const k = dy/Math.hypot(dx,dy);
    const tone = k > .65 ? '#d7330b' : k>0 ? '#b82c0a' : '#922303';
    let s = polygon(side,tone);
    for(let j=1;j<9;j++) s += polygon([offset(p,j/9),offset(q,j/9),offset(q,j/9+.025),offset(p,j/9+.025)],'#381309',.4);
    facets.push({distance:p[0]+q[0]+p[1]+q[1],s});
  });
  $('#star-build').innerHTML = base+facets.sort((a,b)=>a.distance-b.distance).map(f=>f.s).join('') + polygon(spine, '#ff501b') + polygon(spine,'url(#print-dots)',.24);
}
buildMark();
const studio=$('.studio');
const collage=$('.collage');
function twist(v){
  collage.style.setProperty('--twist', v*12+'deg');
  collage.style.setProperty('--loop', -v*7+'px');
}
studio.addEventListener('pointermove',e=>{
  if(!motion.matches || e.pointerType==='touch') return;
  const {x,width}=studio.getBoundingClientRect();
  twist((e.clientX-x)/width*2-1);
});
studio.addEventListener('pointerleave',()=>twist(0));

const menuButton=$('.hamburger');
function toggleMenu(open){
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label', open?'Close navigation':'Open navigation');
  $('.head').classList.toggle('menu-open',open);
}
menuButton.addEventListener('click',()=>toggleMenu(menuButton.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{if(!e.target.closest('.hamburger'))toggleMenu(false)});
const viewer=$('#viewer');
const pad=n=>String(n).padStart(2,'0');
const clamp=(v,min,max)=>Math.min(Math.max(v,min),max);
const reduced=()=>!motion.matches;
const media=(name,small=false)=>(small?'./thumbs/':'./art/')+name+'.webp';
let toastTime;
function announce(message){
  const node=$(viewer.open?'#gallery-status':'#status');
  $$('.toast').forEach(t=>t.classList.remove('show'));
  node.textContent=message;node.classList.add('show');
  clearTimeout(toastTime);toastTime=setTimeout(()=>node.classList.remove('show'),2200);
}
async function copyValue(value,done){
  try{
    await navigator.clipboard.writeText(value);
  }catch{
    const target=document.createElement('textarea');
    target.value=value;target.style.cssText='position:fixed;top:0;left:0;opacity:0';
    (viewer.open?viewer:document.body).append(target);
    target.select();const ok=document.execCommand('copy');target.remove();
    if(!ok){window.prompt('Copy this text',value);return;}
  }
  announce(done);
}
$('#copy').onclick=()=>copyValue(email,'Email copied');
$('#share').onclick=()=>copyValue(location.href,'Page link copied');
function localTime(){
  const date=new Date();
  $('#clock').textContent=date.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'});
  $('#year').textContent=date.toLocaleDateString('en-IN',{year:'numeric',timeZone:'Asia/Kolkata'});
}
localTime();setInterval(localTime,30000);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!viewer.open)toggleMenu(false)});
window.addEventListener('resize',()=>{if(innerWidth>760)toggleMenu(false)});

// Short recorded effects load only on request. Never autoplay sound.
const effects={};
let audible=false;
function play(key){
 if(!audible)return;
 const clip=effects[key];
 if(!clip)return;
 try{clip.currentTime=0;clip.play().catch(()=>{});}catch{}
}
$('#sound').onclick=()=>{
  audible=!audible;
  if(audible&&!effects.tick){
    ['snap','tap','press','turn','pop','tick'].forEach(k=>{
      const sound=new Audio('./sound/'+k+'.mp3');sound.preload='auto';sound.volume=.47;effects[k]=sound;
    });
  }
  if(!audible)Object.values(effects).forEach(a=>a.pause());
  $('#sound').setAttribute('aria-pressed',audible);
  play('pop');announce(audible?'Sound on':'Sound off');
};
document.addEventListener('click',event=>{
 const ctl=event.target.closest('button,a');
 if(!ctl||ctl.disabled||ctl.id==='sound')return;
 if(ctl.closest('#thumbnails')||ctl.matches('.step,[data-side]'))play('turn');
 else if(ctl.matches('.project,[href^="#project/"]'))play('snap');
 else if(ctl.matches('[download],#exit,.talk'))play('press');
 else if(ctl.matches('[data-filter],#guides'))play('pop');
 else if(ctl.matches('.feature,.scale button'))play('tick');
 else play('tap');
},true);

if(!reduced()){
 const started=performance.now();
 const counters=$$('[data-count]');
 function count(t){
   const progress=1-(1-clamp((t-started)/760,0,1))**4;
   for(const item of counters){
     const total=Number(item.dataset.count);
     item.textContent=(total*progress).toFixed(total%1?1:0);
   }
   if(progress<1)requestAnimationFrame(count);
 }
 requestAnimationFrame(count);
}
$$('.button').forEach(b=>{
  b.onpointermove=event=>{
    if(reduced()||event.pointerType!=='mouse')return;
    const rect=b.getBoundingClientRect();
    const rel=(event.clientX-rect.left)/rect.width;
    b.style.setProperty('--spot',rel*100+'%');
    b.style.setProperty('--mx',(rel-.5)*9+'px');b.style.setProperty('--my',((event.clientY-rect.top)/rect.height-.5)*7+'px');
  };
  b.onpointerleave=()=>{b.style.removeProperty('--mx');b.style.removeProperty('--my')};
});
const business=$('.business');
business.onpointermove=e=>{
 if(reduced()||e.pointerType!=='mouse')return;
 const b=business.getBoundingClientRect();
 business.style.setProperty('--rx',(.5-(e.clientY-b.top)/b.height)*21+'deg');
 business.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*25+'deg');
};
business.onpointerleave=()=>business.removeAttribute('style');

$$('.proof-content').forEach(host=>{
 const layer=document.createElement('div');layer.className='collage';
 const src=$('.hero-portrait').cloneNode();
 src.alt='';src.removeAttribute('fetchpriority');
 layer.append(src);host.append(layer);
});
$('#split').oninput=e=>$('.proof').style.setProperty('--split',e.target.value+'%');
$('#split').onchange=()=>play('turn');
$$('.switch button').forEach(b=>b.onclick=()=>{
 const print=b.dataset.side==='print';
 $('.swapper').dataset.side=b.dataset.side;
 $$('.switch button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $('.sheet').hidden=!print;$('.laptop').hidden=print;
 $('.sheet-code').textContent=print?'A4  /  CMYK':'WEB  /  RGB';
});

// The guides adapt to the current viewport, zoom level and selected layout.
let guides=false,guideFrame;
const guideHost=$('#rulers');
function alignGuides(){
 if(!guides)return;
 cancelAnimationFrame(guideFrame);
 guideFrame=requestAnimationFrame(()=>{
   guideHost.replaceChildren();
   if(!guides)return;
   const bounds=$('.head').getBoundingClientRect(),cols=innerWidth<=760?4:12;
   const grid=document.createElement('div');grid.className='guide-grid';
   grid.style.cssText='left:'+bounds.left+'px;width:'+bounds.width+'px;--col:'+bounds.width/cols+'px';
   guideHost.append(grid);
   guideHost.style.height=document.body.offsetHeight+'px';
   const rows=['.wordmark','h1','.hero-portrait','.numbers','#work-title','.project .frame','.ai-text h2','.press','.story h2','#exp-title','.business','.hello h2'];
   $$(rows.join(',')).forEach(el=>{
     const rect=el.getBoundingClientRect();
     if(rect.width===0)return;
     const box=document.createElement('div');box.className='measure';
     box.style.cssText='width:'+rect.width+'px;--wide:'+rect.width+'px;height:'+rect.height+'px;left:'+rect.left+'px;top:'+(scrollY+rect.top)+'px';
     const tag=document.createElement('span');
     const font=getComputedStyle(el);
     tag.textContent=el.matches('h1,h2,.wordmark')?(el.matches('.wordmark')?'Poppins':'Inter')+' · '+Math.round(parseFloat(font.fontSize))+' px':Math.round(rect.width)+' × '+Math.round(rect.height);
     box.append(tag);
     if(el.matches('.hero-portrait')){
       const palette=document.createElement('div');palette.className='mode-palette';
       palette.innerHTML='<i style="background:#171715"></i><i style="background:#f45122"></i><i style="background:#f8f7f3"></i>#F45122';
       box.append(palette);
     }
     guideHost.append(box);
   });
 });
}
$('#guides').onclick=()=>{
 guides=!guides;document.body.classList.toggle('design-mode',guides);
 $('#guides').setAttribute('aria-pressed',guides);
 if(guides)alignGuides();else{guideHost.replaceChildren();guideHost.style.height='0px';}
 announce(guides?'Designer mode · grid and type sizes':'Designer mode off');
};
new ResizeObserver(alignGuides).observe(document.body);
window.addEventListener('resize',alignGuides);
document.fonts.ready.then(alignGuides);

// A single project catalogue drives the index, filtered lists and viewer.
const filters=$('#filters'),index=$('#projects'),category=$('#category');
let filter='all',visibleProjects=projects;
for(const [key,[label,long]] of Object.entries({all:['All work','All work'],...disciplines})){
 const b=document.createElement('button');b.dataset.filter=key;b.title=long;b.setAttribute('aria-label',long);
 if(key==='ai')b.innerHTML=icon('spark');
 b.append(label);b.onclick=()=>showIndex(key);filters.append(b);
}
function showIndex(selected){
 filter=selected;
 visibleProjects=filter==='all'?projects:projects.filter(p=>p.type===filter);
 $$('#filters button').forEach(t=>t.setAttribute('aria-pressed',t.dataset.filter===filter));
 category.classList.toggle('sr-only',filter==='all');
 category.textContent=filter==='all'?'All projects':disciplines[filter][1];
 $('#reset').hidden=filter==='all';
 $('.project-note span').hidden=!visibleProjects.some(p=>p.private);
 const list=document.createDocumentFragment();
 visibleProjects.forEach((p,i)=>{
   const link=document.createElement('a');
   link.className='project '+p.layout;link.href='#project/'+p.id;
   link.style.setProperty('--delay',Math.min(i*35,200)+'ms');
   link.innerHTML='<div class="frame"><div class="print"><img alt="" draggable="false"></div></div><div class="project-info"><div><h3></h3><p></p></div><span class="pager"></span><span class="jump">'+icon('ne')+'</span></div>';
   const cover=$('img',link);
   if(i>1)cover.loading='lazy';
   const key=p.cover||p.pages[0][0];cover.onerror=()=>{cover.onerror=null;cover.src=media(key)};cover.src=p.layout==='inkproof'?media(key):'./covers/'+key+'.webp';cover.decoding='async';cover.alt=p.pages[0][1];
   $('h3',link).textContent=p.name;
   $('p',link).textContent=p.kind;
   $('.pager',link).textContent=p.pages.length>1?p.pages.length+(p.type==='web'?' screens':' pages'):'';
   list.append(link);
 });
 index.replaceChildren(list);
 alignGuides();
}
$('#reset').onclick=()=>{showIndex('all');$('#work').scrollIntoView()};
$$('[data-view]').forEach(b=>b.onclick=()=>{
 $$('[data-view]').forEach(mode=>mode.setAttribute('aria-pressed',mode===b));
 index.classList.toggle('list',b.dataset.view==='list');
 alignGuides();
});
showIndex('all');

const stage=$('#stage'),art=$('#page'),strip=$('#thumbnails');
const prev=$('.prev'),next=$('.next'),fit=$('#fit'),nextCase=$('#next-case');
let current=null,position=0,opener=null,scale=1,dx=0,dy=0,timeout,enteredHere=false;
let pointers=new Map(),start=null,pinch=null;
function measurePan(){
 return [Math.max(0, (art.clientWidth*scale-stage.clientWidth)/2+12),Math.max(0,(art.clientHeight*scale-stage.clientHeight)/2+12)];
}
function redraw(animate){
 const [maxX,maxY]=measurePan();
 dx=scale===1?0:clamp(dx,-maxX,maxX);
 dy=scale===1?0:clamp(dy,-maxY,maxY);
 art.style.transition=animate&&!reduced()?'transform .25s cubic-bezier(.18,.72,.22,1)':'none';
 art.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')';
 stage.classList.toggle('grab',scale>1);
 fit.textContent=scale>1?Math.round(scale*100)+'%':'Fit';
 $('#shrink').disabled=scale===1;
 $('#grow').disabled=scale>=8;
}
function zoom(value,px=0,py=0,animate=true){
 const newScale=clamp(value,1,8),ratio=newScale/scale;
 dx=px-(px-dx)*ratio;dy=py-(py-dy)*ratio;scale=newScale;redraw(animate);
}
$('#grow').onclick=()=>zoom(scale*1.55);
$('#shrink').onclick=()=>zoom(scale/1.55);
fit.onclick=()=>zoom(1);
function setArt(at){
 position=clamp(at,0,current.pages.length-1);
 const [image,label]=current.pages[position];
 const multi=current.pages.length>1;
 prev.hidden=next.hidden=!multi;
 $('.canvas').classList.toggle('multi',multi);
 prev.disabled=position===0;next.disabled=position===current.pages.length-1;
 $('#count').textContent=pad(position+1)+' / '+pad(current.pages.length);
 $('#caption').textContent=label;
 pointers.clear();pinch=start=null;scale=1;dx=dy=0;redraw(false);
 clearTimeout(timeout);
 const loadNote=$('#load-note');
 loadNote.hidden=true;art.style.visibility='hidden';
 timeout=setTimeout(()=>{loadNote.textContent='Loading page…';loadNote.hidden=false},320);
 art.onload=()=>{
   clearTimeout(timeout);loadNote.hidden=true;art.style.visibility='';
   if(!reduced())art.animate([{opacity:.35,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:230,easing:'ease-out'});
   redraw(false);
 };
 art.onerror=()=>{clearTimeout(timeout);loadNote.hidden=false;loadNote.textContent='Page unavailable. Please reload.'};
 art.alt=current.name+' — '+label;art.src=media(image);
 if(multi){
  Array.from(strip.children).forEach((t,i)=>t.setAttribute('aria-current',String(i===position)));
  const b=strip.children[position];
  strip.scrollTo({left:b.offsetLeft-strip.offsetLeft+b.offsetWidth/2-strip.clientWidth/2,behavior:reduced()?'instant':'smooth'});
 }
 if(current.pages[position+1]){const neighbor=new Image();neighbor.src=media(current.pages[position+1][0]);}
}
function showProject(project,at){
 const first=!viewer.open;
 const changed=first||current!==project;
 current=project;
 if(first){
  viewer.showModal();
  $('#exit').focus({preventScroll:true});
 }
 if(changed){
   $('#case-type').textContent=current.kind;
   $('#case-title').textContent=current.name;
   $('#case-note').textContent=current.note;
   $('#privacy').hidden=!current.private;
   const candidates=visibleProjects.includes(current)&&visibleProjects.length>1?visibleProjects:projects;
   const target=candidates[(candidates.indexOf(current)+1)%candidates.length];
   nextCase.href='#project/'+target.id;nextCase.title=target.name;
   strip.hidden=current.pages.length<2;
   strip.replaceChildren();
   if(!strip.hidden)current.pages.forEach(([image,label],i)=>{
     const tab=document.createElement('button');
     tab.title=pad(i+1)+' · '+label;
     tab.setAttribute('aria-label','Page '+(i+1)+', '+label);
     const thumb=new Image();thumb.alt='';thumb.onerror=()=>{thumb.onerror=null;thumb.src=media(image)};thumb.src=media(image,true);
     tab.append(thumb);tab.onclick=()=>changePage(i);
     strip.append(tab);
   });
 }
 setArt(at);
}
function changePage(n){
 if(!current||n<0||n>=current.pages.length||n===position)return;
 history.replaceState(history.state,'','#project/'+current.id+'/'+(n+1));
 setArt(n);
}
prev.onclick=()=>changePage(position-1);
next.onclick=()=>changePage(position+1);
function closeProject(){
 if(!viewer.open)return;
 if(enteredHere&&history.state?.portfolioProject){history.back();return;}
 history.replaceState(null,'','#work');route();
 $('#work').scrollIntoView({behavior:'instant'});
}
$('#exit').onclick=closeProject;
viewer.addEventListener('cancel',event=>{event.preventDefault();closeProject()});
function route(){
 const [,id,page]=/^#project\/([a-z0-9-]+)(?:\/(\d+))?$/.exec(location.hash)||[];
 const target=projects.find(p=>p.id===id);
 if(target){showProject(target,Number(page||1)-1);return;}
 if(viewer.open){
  if(document.fullscreenElement===viewer)document.exitFullscreen().catch(()=>{});
  clearTimeout(timeout);viewer.close();
  current=null;
  if(opener?.isConnected)opener.focus({preventScroll:true});
  opener=null;enteredHere=false;
 }
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#project/"]');
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
 e.preventDefault();
 if(!viewer.open){opener=link;enteredHere=true;history.pushState({portfolioProject:true},'',link.hash)}
 else history.replaceState(history.state,'',link.hash);
 route();
});
window.addEventListener('popstate',route);
window.addEventListener('hashchange',()=>{if(!viewer.open&&location.hash.startsWith('#project/'))route();});
if(!document.fullscreenEnabled||!viewer.requestFullscreen)$('#theatre').hidden=true;
$('#theatre').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await viewer.requestFullscreen();}
 catch{announce('Fullscreen unavailable in this browser')}
};
document.addEventListener('fullscreenchange',()=>{
 $('#theatre').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen');
 redraw(false);
});
new ResizeObserver(()=>{if(viewer.open)redraw(false)}).observe(stage);
viewer.addEventListener('keydown',e=>{
 const actions={ArrowLeft:()=>changePage(position-1),ArrowRight:()=>changePage(position+1),Home:()=>changePage(0),End:()=>changePage(current.pages.length-1),'+':()=>zoom(scale*1.55),'=':()=>zoom(scale*1.55),'-':()=>zoom(scale/1.55),'0':()=>zoom(1)};
 if(e.ctrlKey||e.metaKey||e.altKey||!Object.hasOwn(actions,e.key))return;
 e.preventDefault();actions[e.key]();play(e.key.startsWith('Arrow')?'turn':'tick');
});
function centre(e){
 const r=stage.getBoundingClientRect();
 return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2];
}
function gesture(){
 const [[x,y],[a,b]]=[...pointers.values()];
 return {x:(x+a)/2,y:(y+b)/2,d:Math.max(1,Math.hypot(a-x,b-y))};
}
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||pointers.size>=2)return;
 stage.setPointerCapture(e.pointerId);
 const [x,y]=centre(e);pointers.set(e.pointerId,[x,y]);
 if(pointers.size===1)start={x,y,dx,dy,time:performance.now()};
 else {pinch={...gesture(),dx,dy,scale};start=null;}
});
stage.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;
 const [x,y]=centre(e);pointers.set(e.pointerId,[x,y]);
 if(pinch&&pointers.size===2){
   const g=gesture();scale=clamp(pinch.scale*g.d/pinch.d,1,8);
   dx=g.x-(pinch.x-pinch.dx)*scale/pinch.scale;
   dy=g.y-(pinch.y-pinch.dy)*scale/pinch.scale;redraw(false);
 }else if(start&&scale>1){
   dx=start.dx+x-start.x;dy=start.dy+y-start.y;redraw(false);
 }
});
function release(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);
 if(pinch||e.type==='pointercancel'){pinch=start=null;return;}
 if(!start)return;
 const [x,y]=centre(e),a=x-start.x,b=y-start.y,duration=performance.now()-start.time;
 start=null;
 if(Math.hypot(a,b)<7&&duration<480){zoom(scale===1?2.3:1,x,y);play('tick');}
 else if(scale===1&&Math.abs(a)>45&&Math.abs(a)>Math.abs(b)*1.35){
   changePage(position+(a>0?-1:1));play('turn');
 }
}
stage.addEventListener('pointerup',release);
stage.addEventListener('pointercancel',release);
stage.addEventListener('wheel',e=>{
 e.preventDefault();
 if(scale>1&&!e.ctrlKey&&art.clientHeight*scale>stage.clientHeight){
  dx-=e.deltaX;dy-=e.deltaY;redraw(false);
 }else zoom(scale*Math.exp(-e.deltaY*.002),...centre(e),false);
},{passive:false});
route();

function checkScroll(){
  const back=$('#back-top');
  const hide=scrollY<innerHeight*.9||scrollY+innerHeight>=document.body.offsetHeight-180;
  if(hide!==back.hidden)back.hidden=hide;
}
document.addEventListener('scroll',checkScroll,{passive:true});checkScroll();
if('IntersectionObserver' in window && motion.matches){
 const observer=new IntersectionObserver(entries=>{
  for(const item of entries){
   if(!item.isIntersecting)continue;
   const section=item.target;
   [...section.children].forEach((el,i)=>el.style.setProperty('--n',i));
   section.classList.add('reveal');
   observer.unobserve(section);
  }
 },{rootMargin:'0px 0px 32px'});
 $$('.project,.timeline,.ai-text,.story,.hello').forEach(el=>observer.observe(el));
}
if(matchMedia('(any-hover:hover) and (pointer:fine)').matches){
 index.addEventListener('pointermove',e=>{
  if(!motion.matches||index.classList.contains('list'))return;
  const frame=e.target.closest('.frame');if(!frame)return;
  const r=frame.getBoundingClientRect();
  frame.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*12+'px');
  frame.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*10+'px');
 });
 index.addEventListener('pointerout',e=>{
  const frame=e.target.closest('.frame');if(frame&&!frame.contains(e.relatedTarget)){frame.style.removeProperty('--px');frame.style.removeProperty('--py');}
 });
}
