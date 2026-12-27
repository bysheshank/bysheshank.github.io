'use strict';
(()=>{
// The room is a regular polygon. A turn moves the camera by exactly one wall.
const world=$('#world'),room=$('#room'),gallery=$('.gallery'),N=projects.length,step=360/N;
let spin=0,radius=0,startX,from,returnRoom=false;
const wrap=n=>(n%N+N)%N;
function look(at,smooth=true){
 spin=at;const active=wrap(Math.round(at)),p=projects[active];
 gallery.style.transition=smooth&&!reduced()?'transform .72s cubic-bezier(.15,.7,.19,1)':'none';
 gallery.style.transform='translateZ('+radius+'px) rotateY('+at*step+'deg)';
 $('.room-caption small').textContent=pad(active+1)+' / '+N+'   ·   '+p.kind;
 $('.room-caption h2').textContent=p.name;
 $$('#room-progress button').forEach((el,i)=>el.setAttribute('aria-current',active===i));
 $$('.wall img').forEach((img,i)=>{if(!img.getAttribute('src')&&Math.abs(wrap(i-active+N/2)-N/2)<=2)img.src=img.dataset.src});
}
function resizeRoom(){
 if(!world.open)return;
 const width=Math.min(innerWidth*.79,Math.max(innerWidth*.56,room.clientHeight*1.28));
 radius=width*.5/Math.tan(Math.PI/N);
 room.style.setProperty('--w',width+1+'px');room.style.setProperty('--pers',radius+'px');
 $$('.wall').forEach((el,i)=>el.style.transform='rotateY('+(-i*step)+'deg) translateZ('+(-radius)+'px)');
 look(Math.round(spin),false)
}
function enter(){
 if(!gallery.children.length)projects.forEach((p,i)=>{
   let wall=document.createElement('div');wall.className='wall';
   let a=p.cover||p.pages[0][0];wall.innerHTML='<img alt="" draggable="false" data-src="'+(p.layout==='inkproof'?media(a):'./covers/'+a+'.webp')+'"><small>'+pad(i+1)+'  /  '+N+'</small>';gallery.append(wall);
   let b=document.createElement('button');b.setAttribute('aria-label',p.name);b.onclick=()=>look(spin+wrap(i-spin+N/2)-N/2);$('#room-progress').append(b);
 });
 world.showModal();resizeRoom();$('#room-open').focus({preventScroll:true})
}
$('.world-link').onclick=enter;
$('.dismiss',world).onclick=()=>world.close();
window.addEventListener('resize',resizeRoom);
function turn(k){look(Math.round(spin)+k);play('turn')}
$('#room-next').onclick=()=>turn(1);$('#room-prev').onclick=()=>turn(-1);
world.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}};
room.onpointerdown=e=>{if(!e.isPrimary)return;startX=e.clientX;from=spin;room.setPointerCapture(e.pointerId)};
room.onpointermove=e=>{if(startX!=null&&e.isPrimary)look(from+(startX-e.clientX)/(.64*room.offsetWidth),false)};
room.onpointerup=e=>{
 if(startX==null||!e.isPrimary)return;
 const dx=e.clientX-startX;startX=null;
 if(Math.abs(dx)>20){look(Math.round(from)-Math.sign(dx)*Math.max(1,Math.round(Math.abs(from-spin))));play('turn')}
 else{look(Math.round(spin));if(e.clientX<room.clientWidth*.18)turn(-1);else if(e.clientX>room.clientWidth*.82)turn(1);else $('#room-open').click()}
};
room.onpointercancel=()=>{startX=null;look(Math.round(spin))};
let lastWheel=-1000;
room.onwheel=e=>{e.preventDefault();if(performance.now()-lastWheel>520){lastWheel=performance.now();turn(Math.sign(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY))}};
$('#room-open').onclick=()=>{
 world.close();returnRoom=true;
 const p=projects[wrap(Math.round(spin))];enteredHere=true;
 history.pushState({portfolioProject:true},'','#project/'+p.id);route();startExhibit()
};
viewer.addEventListener('close',()=>{if(returnRoom){returnRoom=false;let n=projects.findIndex(p=>location.hash==='#project/'+p.id);if(n>=0)spin=n;if(!viewer.open&&!world.open)enter()}});

// Label wraps once round a cylindrical body. Sample equal screen-width strips by angle.
const tau=Math.PI*2;
function gradient(ctx,a,b,colors){
 let g=ctx.createLinearGradient(a,0,b,0);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
function bottle(c,tex,angle){
 const grad=(a,b,...colors)=>gradient(c,a,b,colors);
 const shine=grad(-75,75,'#10327588','#efffff90','#fff3','#002c5b18','#002c5b11','#ffffff88','#00357166');
 c.save();
 c.beginPath();c.moveTo(-28,-195);c.lineTo(28,-195);c.bezierCurveTo(29,-145,75,-155,75,-91);c.lineTo(75,193);c.quadraticCurveTo(74,220,50,216);c.lineTo(-50,216);c.quadraticCurveTo(-75,218,-75,193);c.lineTo(-75,-91);c.bezierCurveTo(-75,-155,-29,-145,-28,-195);
 c.clip();c.fillStyle=grad(-75,75,'#75aed1','#ecfbfe','#afddfa','#f9fbff','#d6ecfc','#e5f7ff','#6da6d4');c.fillRect(-76,-204,152,426);
 for(let y=-173;y<=220;y+=13){
 c.beginPath();c.moveTo(-80,y);c.quadraticCurveTo(0,y+13,80,y);
 c.strokeStyle='#32709877';c.lineWidth=3;c.stroke();c.translate(0,3);c.strokeStyle='#fffe';c.lineWidth=3;c.stroke();c.translate(0,-3)
 }
 c.fillStyle='#154991';c.fillRect(-75,-55,150,109);
 for(let i=-75;i<75;i++){
  let a=Math.asin((i+.5)/75);let u=((.814+a/tau+angle)%1+1)%1;
  c.drawImage(tex,Math.min(tex.naturalWidth-3,u*tex.naturalWidth),0,3,tex.naturalHeight,i,-55+Math.cos(a)*3,1.1,109)
 }
 c.fillStyle=shine;c.fillRect(-75,-210,150,430);c.restore();
 c.fillStyle=grad(-33,33,'#021d5e','#126ed8','#0e4cba','#102f7d','#155dbb','#01184a');c.beginPath();c.roundRect(-33,-222,66,39,7);c.fill();
 for(let x=-30;x<33;x+=3){c.fillStyle='#fff5';c.fillRect(x,-217,1,24)}
 c.fillStyle='#093071';c.fillRect(-35,-191,70,5);
 c.fillStyle='#ffffffa1';c.fillRect(-31,-182,62,3)
}
const mini=$('#mini-bottle').getContext('2d');
const loadImage=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src});
loadImage(media('aquamine-2',true)).then(img=>{mini.translate(100,260);mini.scale(1.14,1.14);bottle(mini,img,.5)}).catch(()=>{});
let token=0,off=()=>{};
const toggle=$('#live'),host=$('#exhibit');
window.stopExhibit=()=>{
 token++;off();off=()=>{};host.replaceChildren();host.hidden=true;viewer.classList.remove('showing');toggle.textContent='Live view';toggle.setAttribute('aria-pressed','false')
};
toggle.onclick=()=>host.hidden?startExhibit():window.stopExhibit();
const modes={
 water:['Rotate bottle','Original label','#c3ebfa',.5],
 reef:['Reach','Move tentacle','#122e44',.15],
 jewels:['Open box','Lift lid','#e0cbdc',0],
 screen:['Browse screens','Next screen','#d3e6fc',0],
 poster:['Paper to pixels','Transform','#f5ca5e',0],
 hampi:['Orbit','Rotate','#dfc7a7',.42],
 flash:['Build logo','Strike','#e8eff8',0],
 ads:['Separate layers','Explode','#d8d6ee',.15],
 double:['Reveal forest','Develop','#e5e9e2',.15],
 scanner:['Scan sheet','Run scan','#d8ecfa',0],
 social:['Scroll feed','Next post','#abc9e0',0],
 inkproof:['Portrait style','Next style','#ffc598',0]
};
async function startExhibit(){
 window.stopExhibit();
 const generation=token,p=current,kind=p.layout,[label,action,tint,initial]=modes[kind];
 let v=initial,tilt=0,anim=0,frame=0,drag,origin,live=true,original=false;
 let draw=()=>{};host.dataset.kind=kind;host.hidden=false;host.style.setProperty('--tint',tint);viewer.classList.add('showing');
 toggle.textContent='Artwork';toggle.setAttribute('aria-pressed','true');
 host.innerHTML='<div class="showpiece"><span>Loading…</span></div><div class="playbar"><label for="dial">'+label+'</label><input type="range" min="0" max="1000" id="dial"><button id="demo">'+action+'</button></div>';
 const box=$('.showpiece',host),dial=$('#dial'),btn=$('#demo');
 let resize=new ResizeObserver(()=>update(v));resize.observe(box);
 off=()=>{live=false;resize.disconnect();cancelAnimationFrame(anim);cancelAnimationFrame(frame)};
 function update(f){
   if(!live)return;v=clamp(f,0,1);dial.value=Math.round(1000*v);
   box.style.setProperty('--rx',tilt*14+'deg');box.style.setProperty('--ry',(v-.5)*38+'deg');draw(v)
 }
 function go(target,ms=950){
  cancelAnimationFrame(anim);
  const start=performance.now(),from=v;
  function tick(t){if(!live)return;let k=clamp((t-start)/ms,0,1);update(from+(target-from)*(k*k*(3-2*k)));if(k<1)anim=requestAnimationFrame(tick)}
  if(reduced())update(target);else anim=requestAnimationFrame(tick)
 }
 const stepMode=(total)=>{btn.onclick=()=>go((Math.round(v*(total-1))+1)%total/(total-1),400)};
 function run(){go(v>.54?0:1,1250)}
 btn.onclick=run;
 dial.oninput=()=>{cancelAnimationFrame(anim);update(+dial.value/1000)};
 box.onpointerdown=e=>{if(!e.isPrimary)return;cancelAnimationFrame(anim);drag=[e.clientX,e.clientY];origin=v;box.setPointerCapture(e.pointerId)};
 box.onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 const dx=(e.clientX-drag[0])/Math.min(620,box.clientWidth*.76),dy=(e.clientY-drag[1])/Math.min(480,box.clientHeight*.73);
 tilt=clamp(dy*2,-1,1);let n=origin+(['social','scanner','jewels'].includes(kind)&&Math.abs(dy)>Math.abs(dx)?(kind==='scanner'?dy:-dy):dx);
 update(kind==='water'||kind==='hampi'?(n+10)%1:n)
 };
 box.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6)btn.click();drag=null};box.onpointercancel=()=>drag=null;
 try{
 const sources=kind==='water'?[media('aquamine-2'),media('aquamine-1')]:kind==='inkproof'?[media('sheshank-gourshetty'),'./portrait-plates.webp']:kind==='jewels'?[media('gk-01',true)]:kind==='social'?[media('gk-11'),media('gk-17'),media('gk-18')]:kind==='screen'?p.pages.map(([key])=>media(key,true)):p.pages.map(([key])=>media(key));
 let imgs=await Promise.all(sources.map(loadImage));if(!live||generation!==token)return;
 box.replaceChildren();
 let img=imgs[0];
 if(kind==='jewels'){
  box.innerHTML='<div class="lux"><div class="ring"></div><div class="lid"></div></div>';
  $('.lid',box).append(img);
  draw=f=>{box.style.setProperty('--lid',(f*105)+'deg');box.style.setProperty('--lift',Math.min(1,f*1.6));box.style.setProperty('--flip',f>.31?'180deg':'0deg');btn.textContent=f>.54?'Close box':'Lift lid'};
 }else if(kind==='social'){
  box.innerHTML='<div class="phone-shell"><div class="phone-feed"></div></div>';
  let feed=$('.phone-feed',box);
  imgs.forEach((m,i)=>{feed.insertAdjacentHTML('beforeend','<b>GK Jewellers</b>');feed.append(m);feed.insertAdjacentHTML('beforeend','<div>♡　◯　↗</div>')});
  draw=f=>feed.style.translate='0 '+(-f*(feed.scrollHeight-feed.parentElement.clientHeight))+'px';stepMode(3)
 }else if(kind==='screen'||kind==='ads'){
  box.innerHTML='<div class="screen-stage"></div>';const rack=$('.screen-stage',box);rack.append(...imgs);
  let last=-1;
  draw=f=>{
   let j=Math.round(f*(imgs.length-1));if(kind==='screen'&&j!==last){last=j;imgs[j].src=media(p.pages[j][0]);$('label',host).textContent=pad(j+1)+' / '+imgs.length}
   imgs.forEach((m,i)=>{
    let d=kind==='ads'?(i-1)*f:i-j;
    m.style.opacity=Math.abs(d)>1.5?0:1;
    m.style.transform=kind==='ads'?'translate3d('+d*12+'%,'+d*83+'%,'+(1-i)*55+'px) scale('+(1-f*.43)+') rotateX(12deg)':'translate3d('+d*28+'%,'+Math.abs(d)*-8+'%,'+Math.abs(d)*-200+'px) rotateY('+d*-22+'deg)'
   })
  };if(kind==='screen')stepMode(imgs.length)
 }else{
 const el=document.createElement('canvas');box.append(el);
 const ctx=el.getContext('2d');
 function paint(f,t){
  const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
  const ratio=Math.min(2,window.devicePixelRatio,1700/Math.max(w,h));
  if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)}
  const c=ctx;c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
  c.save();c.translate(w/2,h/2);
  if(kind==='water'){
   let k=Math.min(w/320,h/550);
   c.scale(k,k);c.translate(0,-10);
   for(let i=0;i<11;i++){
    let u=(i/11+t*.00012+f*.14)%1;c.beginPath();c.ellipse(0,216,75+u*420,12+u*60,0,0,tau);c.strokeStyle='rgba(255,255,255,'+(1-u)*.92+')';c.lineWidth=2.2;c.stroke();
   }
   c.fillStyle='#1473ae44';c.beginPath();c.ellipse(0,216,81,12,0,0,tau);c.fill();
   bottle(c,imgs[original?1:0],f)
  }else if(kind==='hampi'){chariot(c,w,h,f,tilt)}
  else if(kind==='inkproof'){
   const unit=Math.min(w/561,h/701)*.91;c.scale(unit,unit);
   let j=Math.round(f*4);if(!j)c.drawImage(img,-280,-350,561,701);
   else c.drawImage(imgs[1],(j-1)%2*561,Math.floor((j-1)/2)*701,561,701,-280,-350,561,701);
  }else{paper(c,img,kind,f,w,h)}
  c.restore()
 }
 draw=f=>paint(f,performance.now());
 if(kind==='water'){
   btn.onclick=()=>{original=!original;btn.textContent=original?'Anniversary label':'Original label';go(original ? .5 : 0,680)};
   let last=-100;
   const ripple=t=>{if(!live||reduced())return;if(t-last>42){paint(v,t);last=t}frame=requestAnimationFrame(ripple)};ripple(0)
 }
 if(kind==='inkproof')stepMode(5)
 }
 update(v);
 if(!reduced()&&!drag&&!['water','social','screen','inkproof','hampi'].includes(kind))go(1,1650)
 }catch(err){if(live){window.stopExhibit();announce('Showing original artwork')}}
}


// Print demonstrations are separate from the source artwork and its zoom controls.
function paper(c,img,kind,f,w,h){
 let iw=img.naturalWidth,ih=img.naturalHeight,s=Math.min(w/iw*.89,h/ih*.89);
 c.save();c.scale(s,s);c.translate(-iw/2,-ih/2);
 if(kind==='reef'){
   c.translate(iw*.022*f,ih*.04*f);c.scale(1-.044*f,1-.08*f);
   c.drawImage(img,0,0);c.scale(iw/1086,ih/1536);
   // A tapered chain of connected, shaded tentacle segments follows a moving centre line.
   function arm(x,y,theta,side){
    let chain=[];
    for(let i=0;i<=90;i++){
     let t=i/90,angle=theta+side*(t*.75+Math.pow(t,4)*5.6+Math.sin(t*7+f*5)*.68*f);
     let r=3+43*(1-t)**1.6;
     chain.push([x,y,angle,r,i]);x+=Math.cos(angle)*5.25*f;y+=Math.sin(angle)*5.25*f
    }
    for(let [x,y,a,r,i] of chain.reverse()){
     c.save();c.translate(x,y);c.rotate(a);
     const g=c.createLinearGradient(0,-r,0,r);
     ['#702014','#bb3a1e','#fa8154','#be381b','#903019'].forEach((col,n)=>g.addColorStop(n/4,col));
     c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,tau);c.fill();
     if(i%3===0){c.fillStyle='#ffcca7aa';c.beginPath();c.arc(0,-r*.35,r*.07,0,tau);c.fill()}
     c.restore()
    }
    for(let [x,y,a,r,i] of chain)if(i%(r>30?6:r>15?4:2)===0){
     c.save();c.translate(x,y);c.rotate(a);c.translate(0,.68*r);c.fillStyle='#f7b28a';c.beginPath();c.ellipse(0,0,r*.4,r*.28,0,0,tau);c.fill();c.fillStyle='#8e462e';c.beginPath();c.ellipse(0,0,r*.25,r*.16,0,0,tau);c.fill();c.restore()
    }
   }
   if(f>.02){c.globalAlpha=Math.min(1,f*3);arm(930,809,.09,1);arm(671,886,1.75,-1)}
 }else if(kind==='flash'){
  c.fillStyle='white';c.fillRect(0,0,iw,ih);
  let edges=[0,.285,.43,.59,.74,1];
  for(let i=0;i<5;i++){
   let p=clamp(f*1.6-i*.15,0,1),a=edges[i]*iw,b=(edges[i+1]-edges[i])*iw;
   c.globalAlpha=p;c.drawImage(img,a,0,b,ih,a+(1-p)*(i-2)*iw*.1,(1-p)*(i%2?1:-1)*ih*.3,b,ih)
  }
  c.globalAlpha=Math.sin(f*Math.PI);c.strokeStyle='#157ef8';c.shadowColor='#0ddbf6';c.shadowBlur=35;c.lineWidth=iw*.012;c.beginPath();
  c.moveTo(iw*.43,-.04*ih);c.lineTo(.335*iw,.4*ih);c.lineTo(.405*iw,.4*ih);c.lineTo(.28*iw,ih);c.stroke()
 }else if(kind==='double'){
  c.drawImage(img,0,0);
  c.save();c.globalCompositeOperation='source-atop';
  let g=c.createLinearGradient(0,ih*(.08+f*.92),0,ih*(.22+f*.92));
  g.addColorStop(0,'#fff0');g.addColorStop(1,'#fffffffb');
  c.fillStyle=g;c.fillRect(0,0,iw,ih);
  c.beginPath();c.rect(iw*.55,0,iw*.45,ih);c.clip();c.globalAlpha=.76;c.drawImage(img,0,0);c.restore()
 }else if(kind==='poster'){
   c.fillStyle='#ecbe26';c.fillRect(0,0,iw,ih);
   for(let i=0;i<48;i++)for(let j=0;j<64;j++){
    const x=i*iw/48,y=j*ih/64,dx=iw/48,dy=ih/64;
    let a=clamp((f-i/72-(Math.sin(i*37+j*79)+1)*.08)*5.8,0,1);
    c.globalAlpha=.14+.86*a;
    c.drawImage(img,x,y,dx,dy,x+(1-a)*Math.sin(i+j*8)*100,y-(1-a)*ih*.26,dx+.6,dy+.6)
   }
 }else{
   c.fillStyle='#0a335e';c.fillRect(-iw*.045,-8,iw*1.09,ih+16);
   c.drawImage(img,0,0);let y=f*ih;
   c.fillStyle='rgba(13,31,59,.6)';c.fillRect(0,y,iw,ih-y);
   c.shadowColor='#38f7ff';c.shadowBlur=23;c.fillStyle='#75faff';c.fillRect(-.05*iw,y-3,1.1*iw,7);
   c.shadowBlur=0;c.fillStyle='#10375a';c.fillRect(iw*.61,y-65,iw*.39,62);c.fillStyle='white';c.font='bold '+iw*.036+'px monospace';c.fillText('SCAN '+Math.round(100*f)+'%',iw*.67,y-20)
 }
 c.restore()
}
// Hampi study. Project carved tiers, wheels and columns from a rotatable model.
function chariot(c,w,h,f,tilt){
 const a=f*tau,co=Math.cos(a),si=Math.sin(a),p=.38+tilt*.23,cp=Math.cos(p),sp=Math.sin(p),faces=[];
 c.scale(Math.min(w,h)/355,Math.min(w,h)/355);c.translate(0,28);
 const project=([x,y,z])=>{let d=x*si+z*co;return [x*co-z*si,-y*cp+d*sp,y*sp+d*cp]};
 function add(points,colour){let pts=points.map(project);faces.push([pts.reduce((t,q)=>t+q[2],0)/pts.length,pts,colour])}
 function block(x,y,z,b,t,d,hue=32){
   let bottom=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*b/2,y,z+v*d/2]),top=bottom.map(([X,Y,Z])=>[X,Y+t,Z]);
   for(let i=0;i<4;i++){
    let k=(i+1)%4,l=39+Math.sin(a+Math.PI*i/2)*9;
    add([bottom[i],bottom[k],top[k],top[i]],'hsl('+hue+',36%,'+l+'%)')
   }
   add(top,'hsl('+hue+',46%,65%)')
 }
 c.fillStyle='#7c482d47';c.beginPath();c.ellipse(10,54,137,48,0,0,tau);c.fill();
 block(0,-84,0,208,14,176);block(0,-70,0,202,5,171);
 for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)block(i*22,-65,j*23,21.8,3,22.6,25+(i+j+9)%8);
 block(0,-59,0,116,39,78);
 for(let k=0;k<4;k++)block(0,-36+k*7,0,133-k*3,5,94-k*3);
 for(let z of [-52,52])for(let x of [-38,38]){
  for(let k=0;k<20;k++){
   let pair=(t,r,b)=>[x+r*Math.cos(t*tau/20),-39+r*Math.sin(t*tau/20),z+b*Math.sign(z)];
   add([pair(k,25,0),pair(k+1,25,0),pair(k+1,25,9),pair(k,25,9)],'#6d482f');
   add([pair(k,25,9),pair(k+1,25,9),pair(k+1,18,9),pair(k,18,9)],'#96633c');
   if(!(k%2))add([pair(k,19,10),pair(k+1,19,10),pair(k,1,10)],'#be884a')
  }
  block(x,-45,z*1.21,12,12,6)
 }
 for(let x of [-47,-23,23,47])for(let z of [-31,31]){
  block(x,-9,z,10,55,10);for(let dy of [-10,-3,28,35])block(x,dy,z,16,6,15)
 }
 block(0,-9,0,39,52,38);
 for(let i=0;i<4;i++)block(0,41+i*5,0,123-i*7,5,89-i*5);
 for(let i=0;i<4;i++){
  let b=85-i*12;
  block(0,61+i*10,0,b,8,b*.72);block(0,69+i*10,0,b+4,2,b*.72+4);
  for(let x=-2;x<=2;x++)for(let z of [-1,1])block(x*b/5,61+i*10,z*b*.36,5,7,5)
 }
 block(0,101,0,27,9,22);block(0,110,0,9,12,9);
 c.lineWidth=.49;c.strokeStyle='#532e2460';
 for(let [,pts,color] of faces.sort((a,b)=>a[0]-b[0])){c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=color;c.fill();c.stroke()}
}
})();
