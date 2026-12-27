'use strict';
(function(){
const mark=$('.wordmark'),vid=$('video',mark);
if(!reduced()){
  vid.src=vid.dataset.src;
  vid.onplaying=()=>mark.classList.add('playing');
  vid.onended=vid.onerror=()=>mark.classList.remove('playing');
  vid.play().catch(()=>mark.classList.remove('playing'));
  motion.addEventListener('change',()=>{if(reduced()){vid.pause();mark.classList.remove('playing')}});
  let roll=$('[data-count="500"]');
  roll.className='reel';
  roll.innerHTML=[5,0,0].map((d,i)=>'<b style="--pos:'+i+'">'+Array.from({length:11},(_,j)=>'<i>'+((d+10-j)%10)+'</i>').join('')+'</b>').join('');
}
const facts=$('#facts'),fc=$('#fact-content');
const mapRows=["0000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000","0000000000000000001110000000000000000000000000000000000000000","0000000000001111111111000000000000000000000000000000000000000","0000000000000111111111000000000000000000000000000000000000000","0000000000000111111111000000000000000000000000000000000000000","0000000000000111111111100000000000000000000000000000000000000","0000000000000011111110100000000000000000000000000000000000000","0000000000000011111111000000000000000000000000000000000000000","0000000000000011111111000000000000000000000000000000000000000","0000000000000011111111110000000000000000000000000000000000000","0000000000001111111111111000000000000000000000000000000000000","0000000000001111111111111100000000000000000000000000000000000","0000000000011111111111111000000000000000000000000000000000000","0000000000111111111111111000000000000000000000000000011110000","0000000001111111111111111100000000000000000000000001111110000","0000010011111111111111111111000000000000010000000011111111100","0000111111111111111111111111110000000000010000001111111111000","0000111111111111111111111111111111000000010000000111111100000","0000011111111111111111111111111111111110001111111111111000000","0000011111111111111111111111111111111111100111111111111000000","0000001111111111111111111111111111111111110011111111110000000","0000001111111111111111111111111111111111100000000111110000000","0000000111111111111111111111111111111111100000000111100000000","0011111111111111111111111111111111111111110000011110100000000","0111111111111111111111111111111111111111110000010110000000000","0011111111111111111111111111111111111111110000000110000000000","0000011111111111111111111111111111111111110000000110000000000","0001111110111111111111111111111111111111111000000000000000000","0000111110111111111111111111111111111110000000000000000000000","0000011100111111111111111111111111111100000000000000000000000","0000000000111111111111111111111111111100000000000000000000000","0000000000111111111111111111111111111000000000000000000000000","0000000000111111111111111111111111100000000000000000000000000","0000000000011111111111111111111111000000000000000000000000000","0000000000111111111111111111111110000000000000000000000000000","0000000000011111111111111111111100000000000000000000000000000","0000000000011111111111111111111000000000000000000000000000000","0000000000011111111111111111100000000000000000000000000000000","0000000000011111111111111111100000000000000000000000000000000","0000000000011111111111111110000000000000000000000000000000000","0000000000001111111111111000000000000000000000000000000000000","0000000000001111111111111000000000000000000000000000000000000","0000000000000111111111111000000000000000000000000000000000000","0000000000000011111111111000000000000000000000000000000000000","0000000000000011111111111000000000000000000000000010000000000","0000000000000011111111111000000000000000000000000000000000000","0000000000000011111111111000000000000000000000000000000000000","0000000000000001111111110000000000000000000000000010000000000","0000000000000000111111110000000000000000000000000000000000000","0000000000000000111111110000000000000000000000000000000000000","0000000000000000011111110000000000000000000000000000000000000","0000000000000000011111100000000000000000000000000000000000000","0000000000000000011111000000000000000000000000000000000000000","0000000000000000001110000000000000000000000000000000000000000","0000000000000000001110000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000"];
function detail(id){
 const head=(l,t)=>'<p class="eyebrow">'+l+'</p><h2 id="fact-title">'+t+'</h2>';
 if(id===0)fc.innerHTML=head('Annual workload','500+ clients')+'<p>I work with over 500 clients each year. Before a job goes to print, I check colour, alignment, margins and bleed.</p>';
 if(id===1){
  let dots='';
  mapRows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='1')dots+='M'+(i*5)+' '+(j*5)+'h.01'});
  fc.innerHTML=head('Based in Bengaluru','8+ states served')+'<svg class="india" viewBox="-5 -5 310 310" role="img" aria-label="India. Studio based in Bengaluru."><defs><clipPath id="dots-map"><path d="M0 0h300v300H0z"/></clipPath></defs><path d="'+dots+'" stroke="#aaa99e" stroke-width="3.25" stroke-linecap="round"/><g transform="translate(95,240)"><circle class="pulse" r="52" fill="none" stroke="#ec5125" stroke-width="1.8"/><circle cx="0" r="6" fill="#f45122" stroke="white" stroke-width="2"/><path d="M6 0l21 -12h34" fill="none" stroke="currentColor"/><text x="65" y="-7" font-family="Mono, monospace" font-size="13">Bengaluru</text></g></svg><p>Drag to explore the map.</p><input id="coverage" aria-label="Rotate India map" type="range" min="-45" max="45" value="0">';
  let m=$('.india');$('#coverage').oninput=e=>m.style.transform='perspective(520px) rotateY('+e.target.value+'deg)';
  m.onpointermove=e=>{if(!e.buttons)return;let r=m.getBoundingClientRect();$('#coverage').value=90*((e.clientX-r.left)/r.width-.5);$('#coverage').dispatchEvent(new Event('input'))};m.style.touchAction='pan-y'
 }
 if(id===2)fc.innerHTML=head('Career timeline','3.5 years in design')+[['2022','Graphic design training at IMAGE Creative Education, Jayanagar'],['2025','Certificate of Excellence for Karnataka PU Board book design'],['Today','Senior Graphic Designer working across publishing and digital education']].map(([d,t],i)=>'<p class="milestone" style="--delay:'+i*120+'ms"><b>'+d+'</b>'+t+'</p>').join('');
 $$('.fact-tabs button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fact===id));
 if(!facts.open)facts.showModal();
}
$$('[data-fact]').forEach(b=>b.onclick=()=>detail(+b.dataset.fact));
$('.dismiss',facts).onclick=()=>facts.close();
facts.onclick=e=>{if(e.target===facts&&!facts.matches(':hover'))facts.close()};

// Relief model. A gridded surface follows the forehead, brow, cheekbones, nose, lips and shirt.
const studio=$('.studio'),face=$('.studio .hero-portrait'),hit=$('.lens-target');
let canvas=$('#sculpt');const plate=new Image();
const names=['Photo','Pencil','Vector','Halftone','Wireframe','AI clay'];
let x=.52,y=.43,amount=0,look=0,yaw=0,pitch=0,rotX=0,rotY=0,render,anim,active=false,temporary;
function mesh(){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
 if(!gl)return;
 const prog=gl.createProgram();
 function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)}
 shader(gl.VERTEX_SHADER,`attribute vec3 pt;uniform vec2 rot;varying vec2 uv;varying float z;
 void main(){
 uv=pt.xy;z=pt.z;vec2 p=(uv-.5)*2.;
 float a=rot.x,b=rot.y;
 vec3 v=vec3(p.x*cos(a)+(z-.08)*sin(a),p.y,z*cos(a)-p.x*sin(a));
 v.y=v.y*cos(b)+.8*(v.z-.08)*sin(b);
 gl_Position=vec4(v.x,-v.y,-v.z*.4,1.-.042*(v.z-z));}`);
 shader(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D ink,atlas;uniform vec2 mouse;uniform float reveal,style;varying vec2 uv;varying float z;
 void main(){
 vec3 c=texture2D(ink,uv).rgb;
 float r=distance(vec2(1.,1.25)*uv,vec2(1.,1.25)*mouse),size=.236*reveal;
 if(reveal>.001&&r<size+.009){
 vec2 tile=vec2(mod(style,2.),floor(style/2.));if(style>4.5)tile=vec2(1.);
 vec2 p=(uv-vec2(.525,.4))*vec2(1.022,1.02)+vec2(.534,.406);
 vec3 l=texture2D(atlas,(clamp(p,.006,.994)+tile)*.5).rgb;
 if(style>2.5&&style<3.5){
 vec2 q=mat2(.88,-.47,.47,.88)*(uv*vec2(87.,108.));
 float dotMask=1.-smoothstep(.49-.46*c.g,.56-.46*c.g,length(fract(q)-.5));
 l=mix(vec3(1.,.53,.19),vec3(.12,.035,.01),dotMask);}
 if(style>3.5&&style<4.5){
 vec2 g=abs(fract(vec2(uv.x*32.+.24*sin(z*10.),uv.y*42.-z*5.))-.5);
 float grid=smoothstep(.425,.49,max(g.x,g.y));
 l=mix(vec3(.04,.06,.09)+c*.11,vec3(.97,.90,.74),grid*(.25+.75*c.r));}
 c=mix(c,l,1.-smoothstep(size-.005,size,r));
 c=mix(c,vec3(.99,.29,.06),1.-smoothstep(.001,.004,abs(r-size)));}
 gl_FragColor=vec4(c,1.);}`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('WebGL program');
 gl.useProgram(prog);
 const loc=k=>gl.getUniformLocation(prog,k);
 const vertices=[],ids=[];const n=100,m=124;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,h=u-.526,k=v-.42;
  const gauss=(x,y,w,t)=>Math.exp(-(((h-x)/w)**2+((k-y)/t)**2));
  let z=.32*gauss(0,-.01,.228,.273)+.17*gauss(-.03,-.215,.24,.099)+.14*gauss(0,.092,.046,.035)+.082*gauss(0,.033,.032,.1)+.07*gauss(0,.15,.11,.04)+.11*gauss(0,.222,.14,.074)+.11*gauss(0,.49,.46,.17);
  for(let s of [-1,1])z+=.051*gauss(s*.11,.068,.08,.065)-.055*gauss(s*.092,-.01,.068,.03)+.042*gauss(s*.102,-.043,.085,.025);
  vertices.push(u,v,z);
  let a=j*(n+1)+i;if(i<n&&j<m)ids.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);
 }
 let attr=gl.getAttribLocation(prog,'pt');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ids),gl.STATIC_DRAW);
 [face,plate].forEach((image,i)=>{
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 gl.uniform1i(loc(i?'atlas':'ink'),i)
 });
 gl.clearColor(.98,.97,.96,1);
 const a=loc('rot'),b=loc('mouse'),c=loc('reveal'),d=loc('style');
 return ()=>{gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(a,rotX,rotY);gl.uniform2f(b,x,y);gl.uniform1f(c,amount);gl.uniform1f(d,look);gl.drawElements(gl.TRIANGLES,ids.length,gl.UNSIGNED_SHORT,0)};
}
function flat(){
 const ctx=canvas.getContext('2d');const w=canvas.width,h=canvas.height;
 return ()=>{ctx.drawImage(face,0,0,w,h);if(!amount)return;
 ctx.save();ctx.beginPath();ctx.arc(x*w,y*h,w*.236*amount,0,2*Math.PI);ctx.clip();
 if([0,1,2,5].includes(look)){let i=Math.min(3,look);ctx.drawImage(plate,i%2*561,Math.floor(i/2)*701,561,701,0,0,w,h)}
 else{let data=ctx.getImageData(0,0,w,h).data;ctx.fillStyle=look===3?'#ff712b':'#101016';ctx.fillRect(0,0,w,h);ctx.fillStyle='#231010';ctx.strokeStyle='#f8f7f3';
 for(let j=0;j<h;j+=10){ctx.beginPath();for(let i=0;i<w;i+=10){const k=data[(j*w+i)*4]/255;if(look===3){ctx.moveTo(i+5*(1-k),j);ctx.arc(i,j,5*(1-k),0,2*Math.PI)}else ctx.lineTo(i,j-10*k)}
 look===3?ctx.fill():ctx.stroke()}}
 ctx.restore();ctx.lineWidth=3;ctx.strokeStyle='#f45122';ctx.beginPath();ctx.arc(x*w,y*h,w*.236*amount,0,2*Math.PI);ctx.stroke()}
}
function draw(){
 cancelAnimationFrame(anim);
 const delta=reduced()?1:.22;
 let tx=reduced()?0:yaw,ty=reduced()?0:pitch;
 rotX+=(tx-rotX)*delta;rotY+=(ty-rotY)*delta;amount+=(Number(active)-amount)*delta;
 const more=Math.abs(tx-rotX)+Math.abs(ty-rotY)+Math.abs(amount-Number(active))>.001;
 if(!more){amount=Number(active);rotX=tx;rotY=ty}
 if(render)render();if(more)anim=requestAnimationFrame(draw);
}
function select(i,on=true){
 clearTimeout(temporary);look=i;active=on;
 $$('#plates button').forEach((b,n)=>b.setAttribute('aria-pressed',on&&i===n));
 $('#lens-cycle span').textContent=on?names[i]:'Creative X-Ray';draw()
}
['#955737','#aaa6a1','#f45122','#ffb331','#191918','#bc5d32'].forEach((sw,i)=>{
 const b=document.createElement('button');b.style.setProperty('--sw',sw);b.setAttribute('aria-label',names[i]+' lens');b.title=names[i];b.setAttribute('aria-pressed','false');
 b.onclick=()=>{x=.525;y=.42;select(i,!active||look!==i)};$('#plates').append(b)
});
function cycle(){x=.52;y=.42;select(active?(look+1)%6:0)}
$('#lens-cycle').onclick=cycle;
let sx=0,sy=0,moved=false;
function tilt(a,b){
 if(reduced())return;
 yaw=clamp(a,-1,1)*.14;pitch=clamp(b,-1,1)*.11;
 studio.style.setProperty('--yaw',yaw*95+'deg');studio.style.setProperty('--pitch',pitch*100+'deg');draw()
}
function point(e){
 let r=face.getBoundingClientRect();x=clamp((e.clientX-r.left)/r.width,.09,.91);y=clamp((e.clientY-r.top)/r.height,.08,.91);
 tilt((x-.5)*3,(y-.45)*2);
 if(!active)select(look);else draw();
}
hit.onpointerdown=e=>{sx=e.clientX;sy=e.clientY;moved=false;hit.setPointerCapture(e.pointerId)};
hit.onpointermove=e=>{if(e.pointerType==='touch'&&!e.buttons)return;if(Math.hypot(sx-e.clientX,sy-e.clientY)>6)moved=true;point(e)};
hit.onpointerleave=e=>{tilt(0,0);if(e.pointerType==='mouse')select(look,false)};
hit.onclick=e=>{if(!moved||!e.detail)cycle();moved=false};
document.addEventListener('pointerdown',e=>{if(!studio.contains(e.target)&&active)select(look,false)});
if(window.DeviceOrientationEvent&&matchMedia('(pointer:coarse)').matches&&!reduced()){
 const btn=$('#tilt');btn.hidden=false;let enabled=false,base;
 function orient(e){if(!studio.getClientRects().length||studio.getBoundingClientRect().bottom<0||e.beta==null)return;base??=e.beta;tilt(e.gamma/25,(e.beta-base)/25)}
 btn.onclick=async()=>{try{
 if(!enabled&&DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();
 enabled=!enabled;btn.setAttribute('aria-pressed',enabled);btn.textContent=enabled?'Tilt on':'Tilt';
 if(enabled)window.addEventListener('deviceorientation',orient);else{window.removeEventListener('deviceorientation',orient);tilt(0,0);base=null}
 }catch{announce('Use touch to explore the portrait')}}
}
function particles(){
 const dust=$('#inkdust'),ctx=dust.getContext('2d'),w=720,h=900;
 ctx.drawImage(face,0,0,w,h);const data=ctx.getImageData(0,0,w,h).data;
 ctx.clearRect(0,0,w,h);let points=[];
 for(let j=0;j<h;j+=6)for(let i=0;i<w;i+=6){
  let idx=(j*w+i)*4;
  if(data[idx+1]<190&&Math.random()>.42)points.push([i,j,Math.random()*220-110,Math.random()*300-100,data[idx]-data[idx+1]>50,Math.random()*3+1])
 }
 const t0=performance.now();canvas.style.opacity='0';studio.classList.add('ready');
 function frame(t){let p=clamp((t-t0)/1180,0,1);
 ctx.clearRect(0,0,w,h);ctx.globalAlpha=Math.min(1,2.3*(1-p));canvas.style.opacity=clamp((p-.13)*1.8,0,1);
 for(let [i,j,dx,dy,hot,k] of points){ctx.fillStyle=hot?'#f45122':'#201912';ctx.fillRect(i+dx*(1-p)**3,j+dy*(1-p)**3,k,k)}
 if(p<1)requestAnimationFrame(frame);else dust.remove()}
 requestAnimationFrame(frame)
}
plate.src='./portrait-plates.webp';
Promise.all([face.decode(),plate.decode()]).then(()=>{
 try{render=mesh()}catch{canvas.replaceWith(canvas.cloneNode());canvas=$('#sculpt')}
 if(!render)render=flat();draw();
 if(!reduced()&&performance.now()<3900&&!active)particles();else studio.classList.add('ready');
 canvas.addEventListener('webglcontextlost',()=>studio.classList.remove('ready'));
}).catch(()=>{studio.classList.remove('ready');$('.lens-ui').hidden=true});
})();
