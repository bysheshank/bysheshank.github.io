'use strict';
(()=>{
// A faceted exhibition wall. Links from the regular portfolio keep the full catalogue.
const world=$('#world'),room=$('#room'),gallery=$('.gallery',room),rail=$('#room-progress');
const collection=projects.filter(p=>p.gallery!==false),N=collection.length;
const wrap=n=>((n%N)+N)%N;
const distance=(to,from)=>wrap(to-from+N/2)-N/2;
let spin=0,destination=0,returnRoom=false,drag=null,tween=0,radius=0;
const walls=[],tabs=[],prints=[],step=2*Math.PI/Math.max(10,N);
window.activeExhibition=()=>returnRoom?collection:null;

function build(){
 collection.forEach((p,i)=>{
  const key=p.cover||p.pages[0][0];
  const wall=document.createElement('div'),print=new Image(),tab=document.createElement('button');
  wall.className='wall';
  wall.innerHTML='<div class="track"></div><div class="gallery-frame"></div><span class="plaque">'+pad(i+1)+'</span>';
  print.alt='';print.draggable=false;print.decoding='async';
  print.onload=()=>wall.style.setProperty('--aspect',print.naturalWidth/print.naturalHeight);
  print.onerror=()=>{print.onerror=null;print.src=media(key)};
  prints.push({print,key,loaded:false});
  $('.gallery-frame',wall).append(print);
  walls.push(wall);gallery.append(wall);
  tab.setAttribute('aria-label',p.name);tab.title=p.name;
  const thumb=new Image();thumb.alt='';thumb.draggable=false;thumb.decoding='async';thumb.fetchPriority='low';thumb.src=media(key,true);
  tab.append(thumb);tab.onclick=()=>select(i);tabs.push(tab);rail.append(tab)
 })
}
function loadWall(index,focus=false){
 const item=prints[wrap(index)];
 if(item.loaded)return;
 item.loaded=true;
 item.print.fetchPriority=focus?'high':'auto';
 item.print.src='./covers/'+item.key+'.webp'
}
function prepareWalls(index){
 loadWall(index,true);loadWall(index-1);loadWall(index+1)
}
function caption(){
 const i=wrap(destination),p=collection[i];
 $('#room-count').textContent=pad(i+1)+' / '+pad(N);
 $('.room-caption small').textContent=p.kind;
 $('.room-caption h2').textContent=p.name;
 tabs.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
 const t=tabs[i];
 rail.scrollTo({left:rail.scrollLeft+t.getBoundingClientRect().left-rail.getBoundingClientRect().left+(t.offsetWidth-rail.clientWidth)/2,behavior:reduced()?'instant':'smooth'})
}
function paint(at){
 spin=at;
 walls.forEach((wall,i)=>{
  const d=distance(i,at),a=step*d,abs=Math.abs(d);
  wall.hidden=abs>2.45;
  if(wall.hidden)return;
  if(abs<1.6)loadWall(i);
  // Composite walls independently so the browser never cuts intersecting edges.
  wall.style.zIndex=String(1000-Math.round(abs*100));
  wall.style.transform='perspective(var(--pers)) translate3d('+radius*Math.sin(a)+'px,0,'+radius*(Math.cos(a)-1)+'px) rotateY('+a+'rad)';
  wall.style.setProperty('--shade',Math.min(.53,abs*.31));
 });
}
function resizeRoom(){
 if(!world.open)return;
 const w=room.clientWidth,h=room.clientHeight;
 const width=Math.round(w*clamp(.46+.21*(h/w),.54,.82));
 radius=.5*width/Math.tan(step*.5);
 room.style.setProperty('--w',width+'px');
 room.style.setProperty('--pers',Math.round(Math.max(700,w*1.24))+'px');
 paint(spin)
}
function stop(){cancelAnimationFrame(tween);tween=0}
function select(i,instant=false){
 stop();drag=null;
 const start=spin;
 destination=Math.round(start+distance(i,start));
 prepareWalls(destination);
 caption();
 if(instant||reduced()||Math.abs(destination-start)<.001){paint(destination);return}
 const began=performance.now(),duration=clamp(315+Math.abs(destination-start)*260,340,990);
 function move(t){
  const f=clamp((t-began)/duration,0,1);
  paint(start+(destination-start)*(1-(1-f)**3*(1+1.8*f)));
  if(f<1)tween=requestAnimationFrame(move);
  else{tween=0;paint(destination)}
 }
 tween=requestAnimationFrame(move)
}
function enter(){
 if(!walls.length)build();
 spin=destination;prepareWalls(destination);
 world.showModal();resizeRoom();select(destination,true);
 $('#room-open').focus({preventScroll:true})
}
function turn(k){select(destination+k)}
$('.world-link').onclick=enter;
$('.dismiss',world).onclick=()=>world.close();
world.addEventListener('close',()=>{stop();drag=null});
window.addEventListener('resize',resizeRoom);
$('#room-next').onclick=()=>turn(1);
$('#room-prev').onclick=()=>turn(-1);
world.onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();turn(e.key==='ArrowRight'?1:-1);
  if(rail.contains(e.target))tabs[wrap(destination)].focus({preventScroll:true})
 }
};
room.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 stop();drag={x:e.clientX,y:e.clientY,id:e.pointerId,at:spin,t:e.timeStamp};
 room.setPointerCapture(e.pointerId)
};
room.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||reduced())return;
 const dx=drag.x-e.clientX;
 if(Math.abs(dx)>5)paint(drag.at+clamp(dx/(room.clientWidth*.63),-1.2,1.2))
};
room.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const {x,y,at,t}=drag,dx=x-e.clientX,dy=y-e.clientY;
 drag=null;
 const threshold=clamp(room.clientWidth*.065,20,48);
 if(Math.abs(dx)>Math.abs(dy)&&
   (Math.abs(dx)>threshold||(Math.abs(dx)>12&&Math.abs(dx)/(e.timeStamp-t+.1)>.32))){
   select(Math.round(at)+Math.sign(dx));return
 }
 if(Math.hypot(dx,dy)>9){select(destination);return}
 // Test against the projected wall edges, including in portrait orientation.
 const r=walls[wrap(destination)].getBoundingClientRect();
 if(e.clientX<r.left)turn(-1);
 else if(e.clientX>r.right)turn(1);
 else $('#room-open').click()
};
room.onlostpointercapture=room.onpointercancel=()=>{if(drag)select(destination)};
let lastWheel=-1000;
room.onwheel=e=>{
 if(e.ctrlKey)return;
 e.preventDefault();
 const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
 if(Math.abs(delta)>2&&performance.now()-lastWheel>530){lastWheel=performance.now();turn(Math.sign(delta))}
};
$('#room-open').onclick=()=>{
 const p=collection[wrap(destination)];
 stop();world.close();returnRoom=true;enteredHere=true;
 history.pushState({portfolioProject:true},'','#project/'+p.id);route();startExhibit()
};
viewer.addEventListener('close',()=>{
 if(!returnRoom)return;
 returnRoom=false;
 if(!viewer.open&&!world.open)enter()
});
// Remember the last selected piece when moving between live views and flat artwork.
window.exhibitionSelection=p=>{if(returnRoom&&collection.includes(p))destination=collection.indexOf(p)};


// A measured cylindrical wrap over a studio plate. The printed panels keep
// their original aspect ratio. Angles are in turns, texture positions in px.
const tau=Math.PI*2;
function waterScene(c,plate,label,rotation,w,h,ink){
 const k=Math.min(h/1536,w/620),wide=w/k,offset=(wide-1024)/2;
 c.save();c.translate(offset*k,0);c.scale(k,k);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(plate,0,0,1024,1536);
 if(offset>0){
   // Stretch the negative space outside the bottle, preserving the waterline.
   for(const side of [0,1]){
    c.save();c.translate(side*1024,0);if(side)c.scale(-1,1);
    const span=offset+279;
    const g=c.createLinearGradient(-offset,0,279,0);
    g.addColorStop(0,'#4385bb38');g.addColorStop(1,'#4385bb00');
    if(side){c.translate(279,0);c.scale(-1,1)}
    c.drawImage(plate,side?745:0,0,279,1536,side?0:-offset,0,span,1536);
    if(side){c.scale(-1,1);c.translate(-279,0)}
    c.fillStyle=g;c.fillRect(-offset,0,span,1536);c.restore()
   }
 }
 const L=322,R=699,C=(L+R)/2,r=(R-L)/2,Y=642,H=Math.round((R-L)*Math.PI*label.naturalHeight/label.naturalWidth);
 c.translate(C,Y);
 function contour(){
   c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r,-5,r,-5,r,0);c.lineTo(r,H);
   c.bezierCurveTo(r,H+11,-r,H+11,-r,H);c.closePath();
 }
 contour();c.fillStyle='#112958';c.shadowOffsetY=3*k;c.shadowColor='#072957bc';c.shadowBlur=5*k;c.fill();c.shadowColor='transparent';c.shadowOffsetY=0;c.shadowBlur=0;c.clip();
 const tw=label.naturalWidth,th=label.naturalHeight;
 const print=ink.getContext('2d');print.clearRect(0,0,754,600);
 for(let x=-r;x<r;x+=.5){
   const a=Math.asin(x/r),b=Math.asin(Math.min(1,(x+.5)/r));
   const u=((rotation+a/tau)%1+1)%1*tw,sw=(b-a)/tau*tw;
   const edge=Math.cos((a+b)*.5),top=-4*edge,high=H+13*edge;
   // Draw the full visible arc, including a wrap across the print seam.
   const first=Math.min(sw,tw-u),cut=first/sw;
   print.drawImage(label,u,0,first,th,2*(x+r),2*(top+6),1,high*2);
   if(cut<.5)print.drawImage(label,0,0,sw-first,th,2*(x+r),2*(top+6),1,high*2)
 }
 c.drawImage(ink,-r,-6,377,300);
 function coat(stops){
   let g=c.createLinearGradient(-r,0,r,0);
   for(const [p,col] of stops)g.addColorStop(p,col);
   c.fillStyle=g;c.fillRect(-r,-8,r*2,H+21)
 }
 coat([[0,'#061531bf'],[.026,'#001541a1'],[.115,'#01144364'],[.34,'#0618380d'],[.57,'#00000000'],[.75,'#021e391c'],[.94,'#061c418b'],[1,'#011638cb']]);
 coat([[0,'#efffff10'],[.01,'#d8f5ff70'],[.023,'#fff0'],[.1,'#fff0'],[.136,'#ffffff1a'],[.143,'#ffffff49'],[.207,'#ffffff25'],[.216,'#ffffff04'],[.6,'#fff0'],[.812,'#ffffff09'],[.826,'#fff4'],[.852,'#fff2'],[.858,'#fff0'],[.945,'#ffffff04'],[.959,'#efeeff51'],[.974,'#fff0'],[1,'#fff0']]);
 // Tiny stable beads catch the same side light as the PET shoulder.
 for(let i=1;i<=260;i++){
   const a=tau*(i*.61803399-rotation);
   if(Math.cos(a)<.06)continue;
   const x=Math.sin(a)*r,y=(Math.sin(i*124.92)*4387%1+1)%1*H;
   const size=.55+3.9*Math.pow((i*0.318798)%1,5);
   c.save();c.translate(x,y);c.scale(size*Math.cos(a),size*1.15);
   c.fillStyle='#02235450';c.beginPath();c.arc(0,.16,1,0,tau);c.fill();
   c.fillStyle='#e4f8ff50';c.beginPath();c.arc(.15,.38,.56,0,tau);c.fill();
   c.fillStyle='#faffffed';c.beginPath();c.arc(-.32,-.51,.23,0,tau);c.fill();c.restore()
 }
 contour();c.lineWidth=2;c.strokeStyle='#e6faff90';c.stroke();c.restore()
}

// Viewer modes share keyboard, touch, pointer and reduced motion controls.
const modes={
 water:['Rotate label','Original label',.5],
 jewels:['Open box','Lift lid',0],
 screen:['Screen','Next screen',0],
 ads:['Banner','Next banner',0],
 social:['Scroll post','Scroll down',0],
 flash:['Viewing angle','Turn sign',.32],
 reef:['Paper angle','Turn print',.42],
 poster:['Paper angle','Turn print',.46],
 scanner:['Paper angle','Turn print',.42],
 hampi:['Frame angle','Turn frame',.38],
 double:['Frame angle','Turn frame',.40],
 inkproof:['Print angle','Turn print',.5]
};
const toggle=$('#live'),host=$('#exhibit');
let dispose=()=>{};
window.stopExhibit=()=>{
 dispose();dispose=()=>{};host.replaceChildren();host.hidden=true;viewer.classList.remove('showing');
 toggle.textContent='Live view';toggle.setAttribute('aria-pressed','false');
};
toggle.onclick=()=>host.hidden?startExhibit():window.stopExhibit();
window.openLiveView=startExhibit;
function loadImage(src){
 return new Promise((resolve,reject)=>{
   const img=new Image();img.alt='';img.draggable=false;
   img.onload=()=>resolve(img);img.onerror=reject;img.src=src
 });
}
async function startExhibit(){
 window.stopExhibit();
 const p=current,kind=p.layout,[label,action,initial]=modes[kind];
 
 const sequence=kind==='screen'||kind==='ads';
 let v=sequence?position/(p.pages.length-1):initial;
 let live=true,anim=0,redraw=0,drag,draw=()=>{},tilt=0;
 host.dataset.kind=kind;host.hidden=false;viewer.classList.add('showing');
 toggle.textContent='Artwork';toggle.setAttribute('aria-pressed','true');
 host.innerHTML='<div class="showpiece"><span role="status">Loading preview…</span></div><div class="playbar"><label for="dial">'+label+'</label><input id="dial" type="range" min="0" max="1000"><button id="demo">'+action+'</button></div>';
 const box=$('.showpiece',host),dial=$('#dial'),btn=$('#demo'),caption=$('label',host);
 const levels=sequence?p.pages.length-1:1000;
 dial.max=levels;dial.value=Math.round(v*levels);dial.disabled=btn.disabled=true;
 const resize=new ResizeObserver(()=>update(v));resize.observe(box);
 dispose=()=>{live=false;resize.disconnect();cancelAnimationFrame(anim);cancelAnimationFrame(redraw)};
 function update(f){
   if(!live)return;
   v=clamp(f,0,1);dial.value=Math.round(v*levels);
   box.style.setProperty('--rx',tilt*11+'deg');box.style.setProperty('--ry',(v-.5)*32+'deg');
   box.style.setProperty('--light',(v*110-5)+'%');box.style.setProperty('--turn',v);
   draw(v)
 }
 function go(target,ms=840){
   cancelAnimationFrame(anim);
   if(reduced()||sequence){update(target);return}
   const start=performance.now(),from=v;
   function tick(t){
    if(!live)return;
    const k=clamp((t-start)/ms,0,1);update(from+(target-from)*k*k*(3-2*k));
    if(k<1)anim=requestAnimationFrame(tick)
   }
   anim=requestAnimationFrame(tick)
 }
 btn.onclick=()=>go(v>.51?0:1);
 dial.oninput=()=>{cancelAnimationFrame(anim);update(+dial.value/levels)};
 box.onpointerdown=e=>{
   if(!e.isPrimary||dial.disabled||e.button!==0)return;
   cancelAnimationFrame(anim);drag=[e.clientX,e.clientY,v];box.setPointerCapture(e.pointerId)
 };
 box.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   const dx=(e.clientX-drag[0])/Math.min(620,box.clientWidth*.76);
   const dy=(e.clientY-drag[1])/Math.min(480,box.clientHeight*.73);
   if(sequence)return;
   tilt=clamp(-dy*2,-1,1);
   const n=drag[2]+(kind==='water'?-dx:((kind==='social'||kind==='jewels')&&Math.abs(dy)>Math.abs(dx)?-dy:dx));
   cancelAnimationFrame(redraw);
   redraw=requestAnimationFrame(()=>update(kind==='water'?((n%1)+1)%1:n))
 };
 box.onpointerup=e=>{
   if(!drag||!e.isPrimary)return;
   const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=null;
   if(Math.hypot(dx,dy)<6)btn.click();
   else if(sequence&&Math.abs(dx)>22)go(((Math.round(v*levels)+(dx<0?1:-1)+levels+1)%(levels+1))/levels);
 };
 box.onpointercancel=()=>{drag=null};
 function fail(){if(live){window.stopExhibit();announce('Showing the original artwork')}}
 try{
   const files=kind==='water'?['./mockups/water.webp',media('aquamine-2'),media('aquamine-1')]:
     kind==='jewels'?[media('gk-08'),'./mockups/textures.webp']:
     kind==='ads'?['./mockups/street.webp',...p.pages.map(([name])=>media(name))]:
     [media(p.pages[sequence?position:0][0])];
   const imgs=await Promise.all(files.map(loadImage));
   if(!live)return;
   box.replaceChildren();
   const img=imgs[0];
   if(kind==='water'){
     const el=document.createElement('canvas'),ink=document.createElement('canvas');
     ink.width=754;ink.height=600;box.append(el);
     const c=el.getContext('2d',{alpha:false});
     let original=position===1;
     function switchLabel(){
       btn.textContent=original?'Anniversary label':'Original label';
       el.setAttribute('aria-label','Aquamine 1 L bottle, '+(original?'original':'anniversary')+' label')
     }
     el.setAttribute('role','img');switchLabel();
     btn.onclick=()=>{original=!original;switchLabel();go(.5,480);update(v)};
     draw=f=>{
       const w=box.clientWidth,h=box.clientHeight;
       if(!w||!h)return;
       const ratio=Math.min(2.5,Math.max(1.5,window.devicePixelRatio),2600/w,1900/h);
       const W=Math.round(w*ratio),H=Math.round(h*ratio);
       if(el.width!==W||el.height!==H){el.width=W;el.height=H}
       dial.setAttribute('aria-valuetext',Math.round((f-.5)*360)+' degrees');
       waterScene(c,img,imgs[original?2:1],(original ? .318 : .818)+f-.5,W,H,ink)
     }
   }else if(kind==='jewels'){
     box.innerHTML='<div class="lux"><div class="case-edge"></div><div class="case-side"></div><div class="cushion"></div><div class="lid"><div class="outer"><span></span></div><div class="lining"><span></span></div></div></div>';
     $$('.lid span',box).forEach(mark=>mark.style.backgroundImage='url("'+img.src+'")');
     draw=f=>{
       box.style.setProperty('--lid',f*104+'deg');box.style.setProperty('--lift',Math.min(1,f*1.35));
       btn.textContent=f>.51?'Close box':'Lift lid';
       dial.setAttribute('aria-valuetext',Math.round(f*100)+'% open')
     };
   }else if(sequence){
     const screen=kind==='screen';
     box.innerHTML=screen?'<div class="device"><div class="display"></div><div class="base"></div></div>':'<div class="street"><div class="display"></div></div>';
     const slot=$('.display',box);
     if(!screen)$('.street',box).style.backgroundImage='url("'+img.src+'")';
     let last=-1;
     btn.onclick=()=>go((Math.round(v*levels)+1)%(levels+1)/levels);
     draw=f=>{
       const j=Math.round(f*levels);
       if(j===last)return;
       last=j;caption.textContent=pad(j+1)+' / '+pad(levels+1);
       dial.setAttribute('aria-label',label);dial.setAttribute('aria-valuetext',p.pages[j][1]);
       function show(m){
        if(!live||j!==last)return;
        m.alt=p.pages[j][1];slot.replaceChildren(m);slot.scrollTop=0;
        if(!reduced())m.animate([{opacity:.35},{opacity:1}],{duration:220});
       }
       if(!screen)show(imgs[j+1]);
       else if(j===position)show(img);
       else loadImage(media(p.pages[j][0])).then(show).catch(()=>{if(last===j)fail()})
     };
     if(screen){
       slot.tabIndex=0;slot.setAttribute('aria-label','Scroll the website preview');
       slot.onpointerdown=e=>{if(slot.scrollHeight>slot.clientHeight+3)e.stopPropagation()}
     }
   }else if(kind==='social'){
     box.innerHTML='<div class="phone-shell"><div class="phone-glass"><div class="feed"><div class="post-title">GK Jewellers</div><div class="campaign"></div><div class="post-copy"><b>GK Jewellers</b><br>Share your story, express your style.</div><div class="campaign detail"></div></div></div></div>';
     $$('.campaign',box).forEach(card=>card.style.backgroundImage='url("'+img.src+'")');
     const feed=$('.feed',box);
     draw=f=>{feed.style.translate='0 '+(-f*Math.max(0,feed.scrollHeight-feed.parentElement.clientHeight))+'px';btn.textContent=f>.51?'Back to top':'Scroll down'}
   }else if(kind==='flash'){
     // Isolate the client's existing secondary mark for dimensional lettering.
     const mark=document.createElement('canvas');mark.width=610;mark.height=148;
     const c=mark.getContext('2d');c.drawImage(img,152,494,610,148,0,0,610,148);
     const pixels=c.getImageData(0,0,610,148);
     for(let i=0,d=pixels.data;i<d.length;i+=4){
       const opacity=1-Math.min(d[i],d[i+1],d[i+2])/255;
       if(opacity>.05)for(let j=0;j<3;j++)d[i+j]=clamp(255+(d[i+j]-255)/opacity,0,255);
       d[i+3]=opacity>.05?255*opacity:0
     }
     c.putImageData(pixels,0,0);
     box.innerHTML='<div class="sign"></div>';$('.sign',box).append(mark)
   }else{
     const framed=['double','hampi','inkproof'].includes(kind);
     box.innerHTML='<div class="mount '+(framed?'framed':'sheet-stack')+'"><div class="surface"></div></div>';
     const mount=$('.mount',box),surface=$('.surface',box);
     mount.style.setProperty('--ratio',img.naturalWidth/img.naturalHeight);
     surface.append(img);
     img.alt=p.pages[0][1]
   }
   dial.disabled=btn.disabled=false;update(v);
   if(!reduced()&&kind==='jewels')go(1,1550)
 }catch(error){fail()}
}
})();
