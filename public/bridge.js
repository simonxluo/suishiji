'use strict';
(()=>{
const $=s=>document.querySelector(s), ctx=$('canvas').getContext('2d'),pi=Math.PI,{sin,cos,min,max,abs,hypot}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x)), held=new Set(),pressed=new Set(),move={x:0,y:0}
let p,b,t,mode='start',safe,line,info,infoTime,pulses,shock,parries,sound,muted=false,stickId,smoke,freeze
const mobile=matchMedia('(pointer:coarse),(max-width:820px),(max-aspect-ratio:1/1)').matches
const hint=mobile?'左手走位，按住「击」连打。红色将满时按「挡」卸力，或按「闪」避开。「线」缠索，再按收线。靠近桩按「缆」转缆，打空金条后到右侧按「拔」。':'WASD 走位，按住 J 连击。红色将满时按 L 卸力，或按 K 闪步。E 缠索，再按收线。在桩旁按 E 转缆或拔钉。'
$('#help').textContent=hint
const quiet=matchMedia('(prefers-reduced-motion:reduce)')
const music=new Audio()
music.preload='none';music.loop=true;music.volume=.23;music.src='river.mp3'
function audio(){
 $('#audio').textContent=muted?'静音':'有声'
 $('#audio').setAttribute('aria-pressed',String(!muted))
 if(muted||mode!=='play')music.pause()
 else music.play().catch(()=>{})
}
try{muted=localStorage.getItem('river-muted')==='1'}catch{}
audio()
const pics=[43,45,46,47].map(n=>{const im=new Image();im.src='art/'+n+'.webp';return im})
const request=new URLSearchParams(location.search)
let gear=request.get('shaft')==='pawl'?'pawl':'axle',tip=request.get('tip')==='stone'?'stone':'hook',ready=false
const forms={staff:[9,11,18],rush:[11,10],thread:[6,8,13]}
const method=$('#method')
method.value=Object.hasOwn(forms,request.get('method'))?request.get('method'):'staff'
method.onchange=equipment
function equipment(){
 const build=new URLSearchParams({shaft:gear,tip,method:method.value})
 $('#back').href='index.html?'+build+'#workshop'
 if(location.protocol!=='file:')history.replaceState(null,'','?'+build)
 for(const el of document.querySelectorAll('[data-gear],[data-tip]')){
  el.setAttribute('aria-pressed',String(el.dataset.gear===gear||el.dataset.tip===tip))
 }
 $('#pair').textContent={
  axlehook:'赶潮 · 钩近后立即能闪步',
  pawlstone:'守闸 · 卸力成功，墨线立即可用',
  axlestone:'走滩 · 石坠压住对手，连闪脱身',
  pawlhook:'叩门 · 收线贴身，架杖接回抽'
 }[gear+tip]
}
for(const el of document.querySelectorAll('[data-gear],[data-tip]'))el.onclick=()=>{
 gear=el.dataset.gear||gear;tip=el.dataset.tip||tip;equipment()
}
equipment()
function load(){
 $('#go').disabled=true;$('#go').textContent='候渡…'
 Promise.all(pics.map(im=>{if(im.complete&&!im.naturalWidth)im.src=im.src;return im.decode()})).then(()=>{
  ready=true;$('#go').textContent='上桥'
 }).catch(()=>{$('#go').textContent='重新载入'}).finally(()=>{$('#go').disabled=false})
}
const E=mobile?'线':'E',J=mobile?'击':'J'
const left={x:125,y:489},right={x:1150,y:489}
const distance=(a,d)=>hypot(a.x-d.x,(a.y-d.y)*1.35)
const unit=(x,dir)=>({x,y:548,dir,hp:100,step:0,speed:0,reel:0,flash:0})
function reset(){
 p={...unit(385,1),glint:0,follow:0,pullTime:0,qi:100,chain:0,combo:0,dash:0,cd:0,j:0,guard:false,raise:0,block:0,cool:0,immune:0,wind:0}
 b={...unit(900,-1),short:false,back:false,pin:0,phase:'seek',clock:1.45,turn:0,cast:0,snare:0}
 t=0;safe=false;line=0;info='';infoTime=shock=parries=freeze=0;pulses=[];smoke=[]
}
function tickAudio(f=220,d=.14,v=.07,wave='sine',end=f*.5,delay=0){
 if(muted||!sound)return
 let a=sound.currentTime+delay,o=sound.createOscillator(),g=sound.createGain()
 o.type=wave;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(end,a+d)
 g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g).connect(sound.destination);o.start(a);o.stop(a+d)
}
function chime(){[392,523,784].forEach((n,i)=>tickAudio(n,.65,.08,'sine',n,i*.12))}
function notice(str,d=1){info=str;infoTime=d}
function spark(x,y,kind='#ffd586',n=13){
 for(let i=0;i<n;i++){let a=Math.random()*pi*2,r=50+Math.random()*370;smoke.push({x,y,vx:cos(a)*r,vy:sin(a)*r-28,life:.12+Math.random()*.29,kind})}
}
function toast(who,text,color='#ffe6a7'){
 pulses.push({x:who.x,y:who.y-222,text,color,life:.87})
}
function finish(win){
 draw();mode=win?'won':'lost';clear();audio();panel(true)
 $('#title').textContent=win?(safe?'人龙俱安':'钉落船搁'):'桥上失手'
 $('#story').textContent=!win?'韩铁衣收回铁链。再试一次，等他起手后再闪，趁收索的空当近身。':safe?'渡船绕过副桩，稳稳进了侧汊。韩铁衣松开手，玄夷顺着你的袖子钻进竹篓。':'玄夷挣开了铁索。桥下传来一阵刮擦声，船搁浅了。今夜，你得赶在涨潮前把人背回岸上。'
 $('#help').textContent='交锋 '+Math.ceil(t)+' 秒　·　招架 '+parries+' 次　·　'+(safe?'已转缆':'未转缆')
 $('#go').textContent='再来一场';$('#restart').hidden=true
 if(win)chime();else tickAudio(190,.65,.13,'triangle',52)
}
function clear(){cancelAnimationFrame(frame);held.clear();pressed.clear();stickId=null;move.x=move.y=0;$('#thumb').style.transform='';document.querySelectorAll('.down').forEach(x=>x.classList.remove('down'))}
function panel(show){
 $('#field').inert=$('#touch').inert=show
 $('#touch').hidden=show
 $('#veil').hidden=!show
 $('#gear').hidden=method.hidden=mode==='paused'
 if(show)$('#go').focus({preventScroll:true})
}
function pause(){
 if(mode==='paused')return start()
 if(mode!=='play')return
 mode='paused';clear();audio();panel(true);$('#title').textContent='暂歇';$('#story').textContent=goal()
 $('#go').textContent='继续';$('#help').textContent=hint;$('#restart').hidden=false
}
function start(){
 if(!ready){if(!$('#go').disabled)load();return}
 if(mode!=='paused'){reset();music.currentTime=0}
 try{sound??=new AudioContext();sound.resume()}catch{}
 mode='play';clear();panel(false);audio();run();tickAudio(520,.28,.04,'sine',520)
}
$('#pause').onclick=pause;$('#go').onclick=start;$('#restart').onclick=()=>{mode='start';start()}
$('#audio').onclick=()=>{muted=!muted;audio();try{localStorage.setItem('river-muted',muted?'1':'0')}catch{};tickAudio()}
window.addEventListener('blur',()=>{if(mode==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()})
const code=k=>({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d',' ':'k'})[k]||k
onkeydown=e=>{
 const k=code(e.key.toLowerCase())
 if(k==='escape'&&!e.repeat){pause();return}
 if(mode!=='play'){if(e.key==='Enter'&&!e.repeat&&e.target===document.body)start();return}
 if(k.length!==1||!'wasdjkle'.includes(k)||e.altKey||e.ctrlKey||e.metaKey)return
 e.preventDefault();if(!held.has(k))pressed.add(k);held.add(k)
}
onkeyup=e=>held.delete(code(e.key.toLowerCase()))
for(const el of document.querySelectorAll('[data-key]')){
 const k=el.dataset.key
 el.onpointerdown=e=>{if(mode!=='play')return;e.preventDefault();el.setPointerCapture(e.pointerId);held.add(k);pressed.add(k);el.classList.add('down')}
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>{held.delete(k);el.classList.remove('down')}
}
$('#touch').addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
const joy=$('#stick')
joy.onpointerdown=e=>{if(stickId!==null||mode!=='play')return;stickId=e.pointerId;joy.setPointerCapture(stickId);joy.onpointermove(e)}
joy.onpointermove=e=>{
 if(e.pointerId!==stickId)return
 const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,m=max(r.width*.32,hypot(dx,dy))
 move.x=dx/m;move.y=dy/m;$('#thumb').style.transform='translate('+move.x*r.width*.31+'px,'+move.y*r.height*.31+'px)'
}
joy.onlostpointercapture=joy.onpointercancel=joy.onpointerup=e=>{if(e.pointerId===stickId){stickId=null;move.x=move.y=0;$('#thumb').style.transform=''}}
function spend(q){
 if(p.qi<q){notice('气力不足，松手回气',.55);return false}
 p.qi-=q;p.wind=.44;return true
}
function breakGuard(n){
 if(b.phase==='stun')return
 b.hp=max(0,b.hp-n);b.flash=.1;shock=4;spark(b.x,b.y-119)
 if(b.hp>0&&b.hp<=50&&!b.short){
  b.short=true
  if(b.phase==='seek'&&b.snare>0){
   b.snare=0;b.clock=0;b.turn=0
   toast(b,'脱索')
  }
  notice('短链绕腕　·　横扫后还有回抽',.68)
  tickAudio(330,.25,.09,'triangle',110)
 }
 if(!b.hp){
  b.phase='stun';b.clock=5.5;b.back=false;b.pin=0;b.snare=0;b.cast=0;infoTime=0
  toast(b,'破势');chime()
 }
}
function useLine(){
 if(distance(p,left)<150&&!safe){
  safe=true;line=t;b.snare=0;notice('渡船已稳　·　打空韩铁衣的架势',1.2);spark(left.x,left.y-60);chime();toast(p,'渡缆已稳')
 }else if(distance(p,right)<150&&b.phase==='stun'){
  finish(true);return
 }else if(b.phase==='stun')return
 else if(b.snare>0){
  b.snare=0
  if(tip==='hook'){
   const gap=hypot(b.x-p.x,b.y-p.y),f=clamp(1-115/max(gap,1))
   p.pullTime=.19;p.vx=(b.x-p.x)*f/.19;p.vy=(b.y-p.y)*f/.19
   p.dir=b.x>=p.x?1:-1;p.follow=1.05;p.j=0
   if(gear==='axle')p.cd=0
   breakGuard(10);toast(p,'借步')
  }else{
   b.pin=.85;breakGuard(18);toast(b,'压线')
  }
  tickAudio(420,.28)
 }else if(p.cool>0)notice('墨斗回线中',.6)
 else if(distance(p,b)>505)notice('靠近些，墨线够不到',.8)
 else if(spend(20)){
  b.snare=2.6;b.back=false;p.cool=5;b.phase='seek';b.clock=.45;b.cast=0;toast(b,'缠住');tickAudio(185,.2,.08,'triangle',465)
 }
}
function goal(){
 if(distance(p,right)<150&&(b.phase==='stun'))return (mobile?'按「拔」':E)+' 拔钉　·　'+(safe?'渡船已稳':'渡船将搁浅')
 if(!safe&&distance(p,left)<150)return (mobile?'按「缆」':E)+' 转缆　·　稳住渡船'
 if(b.phase==='stun')return '余 '+b.clock.toFixed(1)+' 秒　'+(safe?'到右锁按 '+(mobile?'「拔」':E)+' 拔钉':'左桩转缆　或　右锁拔钉'+(mobile?'':' E'))
 if(b.snare>0)return (mobile?'按「收」':'E')+(tip==='hook'?' 借步近身':' 压线留人')+'　·　'+J+' 连击'
 if(b.back&&(b.phase==='wind'||b.phase==='swing'))return mobile?'回抽　·　走出窄带或抬杖':'回抽　·　上下移开或按 L'
 if(p.follow>0&&b.phase!=='wind')return mobile?'借步　·　按「击」追打':'借步　·　按 J 追打'
 if(b.short&&!b.chop&&b.phase==='wind')return mobile?'护腕挡杖　·　闪过横扫或卸力':'护腕挡杖　·　K 闪过横扫或 L 卸力'
 if(b.phase==='wind'||b.phase==='swing')return (b.chop?'直劈 · 上下移开':'横扫 · 迎索闪步')+(mobile?'　·　闪或挡':'　K 闪　L 挡')
 if(held.has('j')&&distance(p,b)>=196)return mobile?'再走近些　·　靠近后按「击」':'向前一步再挥杖　·　E 缠索'
 if(!safe&&t<5&&!p.cool)return mobile?'左桩转缆　·　靠近后长按「击」':'左侧副桩按 E 转缆　·　近身按住 J 连击'
 return (mobile?'按住「击」破势':'按住 J 破势')+'　·　'+(p.cool>0?'回线 '+Math.ceil(p.cool)+' 秒':mobile?'按「线」缠索':'E 缠索')
}
function clampBody(a){a.x=clamp(a.x,66,1214);a.y=clamp(a.y,470,620)}
function pace(a,vx,vy,dt){
 a.x+=vx*dt;a.y+=vy*dt;clampBody(a)
 let v=hypot(vx,vy);a.speed+=(min(1,v/160)-a.speed)*min(1,dt*16)
 a.step+=dt*min(17,v*.055)*(vx*a.dir<0?-1:1)
}
function attack(){
 p.chain=p.combo>0?p.chain%forms[method.value].length+1:1;p.combo=.78;p.j=p.chain===3?.49:.35;p.hit=false
 tickAudio(233,.18,.055,'triangle',69)
}
function strike(){
 if(p.immune>0)return
 const hit=b.chop?abs(p.y-b.aimY)<46&&abs(p.x-b.aimX)<136:(p.x-b.x)*b.dir>=-45&&(p.x-b.x)*b.dir<405&&abs(p.y-b.y)<117
 if(!hit)return
 if(p.guard&&p.raise<(gear==='pawl'?.34:.23)){
  parries++;p.glint=.36;if(gear==='pawl'&&tip==='stone'){p.cool=0;toast(p,'守闸')}else toast(p,'卸力');breakGuard(30);freeze=.085;tickAudio(880,.4,.12,'sine',780);if(b.hp){b.phase='recover';b.clock=1.35}return true
 }else if(p.guard&&p.qi>=(gear==='pawl'?10:20)){spend(gear==='pawl'?10:20);spark(p.x,p.y-115);toast(p,'格挡');tickAudio(440,.2)}
 else{
  p.hp=max(0,p.hp-(b.back?15:b.chop?26:19));p.follow=p.pullTime=0;p.flash=.22;p.reel=.26;p.j=0;p.immune=.45;p.x+=b.dir*43;clampBody(p)
  shock=10;spark(p.x,p.y-105,'#c24621');tickAudio(140,.32,.16,'triangle',45)
  if(p.hp===0)finish(false)
 }
}
function step(dt){
 if(freeze>0){freeze-=dt;return}
 t+=dt;infoTime-=dt;shock*=Math.exp(-15*dt)
 if(p.pullTime>0){
  const interval=min(dt,p.pullTime);p.pullTime=max(0,p.pullTime-dt)
  pace(p,p.vx,p.vy,interval)
 }
 for(const k of ['glint','follow','dash','j','cd','combo','block','wind','immune','cool','reel','flash'])p[k]=max(0,p[k]-dt)
 for(const k of ['clock','flash','snare','cast','pin'])b[k]=max(0,b[k]-dt)
 for(const x of smoke){x.life-=dt;x.x+=x.vx*dt;x.y+=x.vy*dt;x.vy+=690*dt}
 for(const x of pulses){x.life-=dt;x.y-=dt*43}
 smoke=smoke.filter(a=>a.life>0);pulses=pulses.filter(a=>a.life>0)
 let dx=move.x+(held.has('d')?1:0)-(held.has('a')?1:0),dy=move.y+(held.has('s')?1:0)-(held.has('w')?1:0)
 const m=max(1,hypot(dx,dy));dx/=m;dy/=m
 if(!p.dash&&!p.reel&&!p.pullTime){
  if(!p.j)p.dir=b.x>=p.x?1:-1
  if(pressed.has('k')&&!p.cd&&spend(24)){
   p.dash=.245;p.cd=gear==='axle'?.34:.59;p.immune=.32;p.vx=dx||(!dy?p.dir:0);p.vy=dy;p.j=0;tickAudio(180,.19,.04,'triangle',460)
  }else if(pressed.has('l')){p.block=.2;p.j=0}
  else if(pressed.has('e'))useLine()
  else if((held.has('j')||pressed.has('j'))&&!p.j&&!held.has('l')&&!p.block)attack()
 }
 if(mode!=='play')return
 p.guard=(held.has('l')||p.block>0)&&!p.pullTime&&!p.dash&&!p.reel&&!p.j
 p.raise=p.guard?p.raise+dt:0
 if(!p.wind&&!p.guard)p.qi=min(100,p.qi+dt*29)
 if(p.j&&p.j<=(p.chain===3?.3:.23)&&!p.hit){
  p.hit=true
  if(distance(p,b)<196&&p.dir*(b.x-p.x)>-16){
   if(b.short&&!b.chop&&b.phase==='wind'){
    spark(b.x,b.y-114,'#ac865a',5);tickAudio(530,.1,.055,'triangle',350)
   }else{
    if(b.phase!=='stun'){
     if(method.value==='rush'&&p.chain===2)p.qi=min(100,p.qi+12)
     if(method.value==='thread')p.cool=max(0,p.cool-.65)
    }
    breakGuard(forms[method.value][p.chain-1]+(p.follow?8:0))
    if(p.follow){p.follow=0;toast(p,'追击')}
    tickAudio(160,.11,.12,'triangle',55);freeze=.045
    if(p.chain===3&&b.phase==='seek'&&!b.short)b.clock=.5
   }
  }
 }
 let sp=p.reel?0:p.j?113:p.guard?98:307
 if(p.dash)pace(p,p.vx*865,p.vy*570,dt);else if(!p.pullTime)pace(p,dx*sp,dy*sp*.76,dt)
 const d=distance(p,b)
 if(b.phase==='seek'&&!b.snare&&!b.pin){
  b.dir=p.x>b.x?1:-1
  const walk=d>205?1:0
  pace(b,(p.x-b.x)/max(1,d)*144*walk,(p.y-b.y)/max(1,d)*135*walk,dt)
  if(!b.clock&&d<350){
   b.phase='wind';b.back=false;b.chop=b.turn++%2===1;b.span=b.chop?.97:1.12;b.clock=b.span;b.aimY=p.y;b.aimX=p.x
   tickAudio(120,.34,.09,'triangle',255)
  }
 }else{
  pace(b,0,0,dt)
  if(b.phase==='wind'&&!b.clock){b.phase='swing';b.clock=.38;b.cast=.38;tickAudio(390,.25,.08,'triangle',43)}
  else if(b.phase==='swing'&&b.clock<=.23){
   b.phase='recover';b.clock=1.05
   const deflected=strike()
   if(mode!=='play')return
   if(!deflected&&b.short&&!b.chop){
    b.phase='coil';b.clock=.24
   }
  }else if(b.phase==='coil'&&!b.clock){
   b.back=true;b.chop=true;b.phase='wind';b.clock=b.span=.57
   b.dir=p.x>b.x?1:-1;b.aimX=p.x;b.aimY=p.y
   infoTime=0;tickAudio(490,.18,.08,'triangle',235)
  }
  else if((b.phase==='recover'||b.phase==='stun')&&!b.clock){
   if(b.phase==='stun'){b.hp=100;b.short=false;notice('韩铁衣重新收紧了索',1.2)}
   b.phase='seek';b.clock=.32
  }
 }
 if(!p.dash&&b.phase!=='stun'&&distance(p,b)<68){
  const sign=p.x>=b.x?1:-1,z=(68-distance(p,b))*.55;p.x+=sign*z;b.x-=sign*z;clampBody(p);clampBody(b)
 }
 pressed.clear()
}
const c=ctx,ink='#352922',gold='#eac17c',bone='#f6e8c9'
function path(d,fill,stroke=ink,w=1.6){
 const q=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(q)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(q)}
}
function oval(x,y,rx,ry,col,edge=null,w=1.5){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,pi*2)
 if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function lineTo(x,y,u,v,col=ink,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function grad(x,y,u,v,a,b,d){
 let g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,a);if(d)g.addColorStop(.46,d);g.addColorStop(1,b);return g
}
function part(x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
const end=()=>c.restore()
function label(s,x,y,size=21,col=bone,plate=false){
 c.font='600 '+size+'px "Songti SC",serif';c.textAlign='center';c.textBaseline='middle'
 if(plate){let w=c.measureText(s).width+26;c.fillStyle='#162921e3';c.fillRect(x-w/2,y-size*.8,w,size*1.6);c.fillStyle='#e4b874';c.fillRect(x-w/2,y-size*.8,3,size*1.6)}
 else {c.strokeStyle='#281a13bd';c.lineWidth=4;c.strokeText(s,x,y)}
 c.fillStyle=col;c.fillText(s,x,y)
}
function chain(x,y,u,v,bend,weight=1){
 const n=clamp(Math.floor((hypot(u-x,v-y)+abs(bend)*.52)/(11*weight)),4,62)
 let a=x,z=y
 for(let i=1;i<=n;i++){
  const l=i/n,b=x+(u-x)*l,d=y+(v-y)*l+4*bend*l*(1-l)
  part((a+b)/2,(z+d)/2,Math.atan2(d-z,b-a))
  const h=hypot(b-a,d-z)/2
  oval(0,0,h+1,i%2?3.8*weight:1,null,'#302820',3.6*weight)
  lineTo(-h*.66,-2*weight,h*.66,-2*weight,'#b29d7c',weight)
  end();a=b;z=d
 }
}
function prop(sy,h,x,y,w){
 const im=pics[3],r=im.width/700
 c.drawImage(im,0,sy*r,im.width,h*r,x-w/2,y-w*h/700,w,w*h/700)
}
function boat(x){
 part(x,350+sin(t*2)*1.7)
 prop(232,161,0,0,340)
 for(let i=0;i<8;i++)lineTo(-78+sin(t+i)*49,5+i*2,58+cos(i+t)*49,5+i*2,'#79583952',1.5)
 end()
}
function stake(node,isLock){
 const {x,y}=node
 part(x,y)
 oval(0,0,62,12,'#3921103a')
 path('M-24 0L-27 -99L27 -99L24 0Q0 8 -24 0',grad(-28,0,28,0,'#513526','#573825','#a97843'))
 for(let i=-18;i<25;i+=9)lineTo(i,-86,i-3,-8,'#422e269c',1)
 for(let i=0;i<3;i++)lineTo(-25,-78+i*7,25,-78+i*7,isLock?'#595250':'#e8c990',6)
 oval(0,-99,27,8,'#cda371',ink);oval(0,-99,17,5,null,'#936443')
 if(isLock){
  oval(0,-64,21,21,'#353638',gold,2)
  path('M-11 -67L0 -80L11 -67L4 -60L6 -51L-6 -51L-4 -60Z',(b.phase==='stun')?'#b3ffdb':gold)
  lineTo(-17,-43,-13,-14,'#912b1f',6)
 }else{
  oval(0,-62,16,19,'#4b3d2e',gold,3);oval(0,-62,8,10,'#906746')
  if(safe)path('M-21 -98L35 -112L26 -93L46 -91L-18 -83Z','#236658')
 }
 let near=distance(p,node)<150
 if(near)oval(0,0,96+sin(t*6)*6,27,null,'#fff2bf',3)
 label(isLock?((b.phase==='stun')?'龙锁 · 拔钉':'龙锁 · 未开'):(safe?'渡缆已稳':'副桩 · 转缆'),0,isLock?-187:-139,19,near?gold:bone,true)
 end()
}
// Foot pivots and grip positions in the two 860-unit pose atlases.
const feet=[
 [[106,207],[319,207],[533,207],[751,207],[107,420],[316,417],[528,414],[740,415],[104,638],[315,638],[534,634],[764,638]],
 [[110,205],[318,205],[533,205],[751,205],[113,417],[323,415],[525,416],[743,417],[112,638],[325,637],[538,637],[754,635]]
]
const grips=[[107,111],[310,119],[570,94],[798,90],[48,282],[284,298],[627,267],[815,343],[109,534],[305,440],[529,520],[752,610]]
function pose(a){
 if(a===b){
  if(b.phase==='stun')return 11
  if(b.cast)return b.cast>.29?5:b.cast>.13?6:7
  if(b.phase==='wind')return b.back?5:b.chop?9:b.clock>b.span*.62?5:4
  if(b.flash)return 10
 }else{
  if(p.reel)return 11
  if(p.dash||p.pullTime)return 10
  if(p.guard)return 9
  if(p.j){
   const f=1-p.j/(p.chain===3?.49:.35)
   return f<.19?(p.chain===2?5:4):f<.34?5:f<.71?6:7
  }
 }
 return a.speed>.25?Math.floor(a.step*.65)&3:8
}
function person(a){
 const h=Number(a===b),i=pose(a),im=pics[1+h],r=im.width/860
 const col=i%4,top=215*Math.floor(i/4),[x,y]=feet[h][i]
 const lo=col*215+(i===7?16:0),w=215+(i===6?16:i===7?-16:0)
 const scale=(h?1.13:1)*(.93+(a.y-470)*.0008)
 part(a.x,a.y);c.scale(a.dir*scale,scale)
 oval(-6,0,81,14,'#43271130');oval(0,0,55,7,'#38281640')
 const paint=dx=>c.drawImage(im,lo*r,top*r,w*r,215*r,lo-x+dx,top-y,w,215)
 if(h){
  const [gx,gy]=grips[i]
  b.hand={x:a.x+(gx-x)*a.dir*scale,y:a.y+(gy-y)*scale}
 }else if(p.dash&&!quiet.matches){
  c.globalAlpha=.15;paint(-86*p.vx*p.dir);c.globalAlpha=.34;paint(-45*p.vx*p.dir);c.globalAlpha=1
 }
 paint(0)
 end()
}
function zones(){
 if(b.phase!=='wind'&&b.phase!=='swing')return
 let f=1-(b.phase==='wind'?b.clock+.15:b.clock-.23)/(b.span+.15)
 let x=b.chop?b.aimX:b.x+b.dir*180,y=b.chop?b.aimY:b.y,w=b.chop?136:225,h=b.chop?46:117
 c.save();c.beginPath();c.rect(0,448,1280,212);c.clip()
 c.fillStyle=b.back?'#3d1b275e':'#b1381e39';c.fillRect(x-w,y-h,w*2,h*2)
 c.strokeStyle='#a62e19';c.lineWidth=3;c.strokeRect(x-w,y-h,w*2,h*2)
 c.fillStyle='#db391e55';c.fillRect(x-w,y+h-h*f*2,w*2,2*h*f)
 lineTo(x-w,y+h-h*f*2,x+w,y+h-h*f*2,'#ffdf95',4)
 if(b.back)for(let k=-90;k<=90;k+=45){
  const tx=x+k+20*(1-f)*b.dir
  lineTo(tx,y,tx+b.dir*12,y-10,bone,3);lineTo(tx,y,tx+b.dir*12,y+10,bone,3)
 }
 c.restore()
}
function trail(){
 if(!p.j)return
 let f=clamp(1-p.j/(p.chain===3?.49:.35))
 part(p.x,p.y-93);c.scale(p.dir,1)
 c.globalAlpha=sin(f*pi)*.85
 c.rotate(-.65+f*1.29)
 path('M46 -155Q218 -15 123 76Q180 -15 46 -155Z','#fff4ce',null)
 path('M35 -169Q242 -4 99 108',null,'#ffe4a7',3)
 end()
}
function iron(){
 if(p.pullTime>0)lineTo(p.x,p.y-105,b.x,b.y-110,'#153d39',4)
 if(b.short&&b.phase==='wind'&&!b.chop){
  c.save()
  part(b.x,b.y-118)
  c.scale(b.dir,1)
  c.strokeStyle='#ffda93';c.lineWidth=5
  c.beginPath();c.arc(0,0,66,-1.02,.91);c.stroke();end()
  c.restore()
 }
 if(b.pin>0)oval(b.x,b.y-5,61,14,null,'#f6d18b',5)
 const {x,y}=b.hand,span=b.cast/.38,k=sin(pi*.5*min((.38-b.cast)/.15,b.cast/.23))
 let tx=x+b.dir*60,ty=b.y-10
 if(b.cast>0){
  if(b.back){
   const f=clamp((.38-b.cast)/.15),g=clamp(b.cast/.23)
   tx=x+(b.aimX-x+b.dir*92*(1-f*f))*g;ty=y+(b.aimY-32-y)*g
  }
  else if(b.chop){tx=x+(b.aimX-x)*k;ty=y+(b.aimY-y)*k}
  else{tx=x+(b.x+b.dir*399-x)*k;ty=b.y-36+sin((span-.52)*pi)*99}
 }else if(b.back&&b.phase==='wind'){const f=1-b.clock/b.span;tx=tx+(b.aimX+b.dir*92-tx)*f;ty=ty+(b.aimY-32-ty)*f}
 else if(b.phase==='wind'){tx=x-b.dir*(1-b.clock/b.span)*85;ty=y+86}
 chain(x,y,tx,ty,b.cast>0?(b.chop?-66:14):17)
 oval(tx,ty,9,9,'#37322e',ink,3);oval(tx-2,ty-3,4,2,gold)
 if(b.snare>0||b.pin>0){
  const knot=b.x<640?288:1000
  path('M'+knot+' 409 Q'+b.x+' '+(b.y-133)+' '+b.x+' '+(b.y-68),null,'#143933',4)
  for(let i=0;i<3;i++)oval(b.x,b.y-114+i*22,52,9,null,'#143933',4)
 }
}
function counter(){
 if(!p.glint)return
 const f=1-p.glint/.36
 part(p.x+p.dir*31,p.y-132)
 c.scale(p.dir,1);c.globalAlpha=1-f
 const r=quiet.matches?34:24+f*69
 c.beginPath();c.arc(0,0,r,-1.2,1.34)
 c.strokeStyle='#17453f';c.lineWidth=9-6*f;c.stroke()
 c.strokeStyle='#fff1b8';c.lineWidth=4-3*f;c.stroke()
 if(!quiet.matches){
  for(let i=-3;i<=3;i++){
   const a=i*.43,h=r+10+23*abs(sin(i*8))
   lineTo(r*cos(a),r*sin(a),h*cos(a),h*sin(a),'#fff1b8',2)
  }
 }
 end()
}
function dragon(){
 prop(0,193,1149,393+sin(t*2.4)*1.2,300)
}
function setText(sel,v){const el=$(sel);if(el.textContent!==v)el.textContent=v}
function draw(){
 c.clearRect(0,0,1280,720)
 c.save();if(!quiet.matches)c.translate((Math.random()-.5)*shock,(Math.random()-.5)*shock)
 c.lineJoin='round';c.lineCap='round'
 const bx=338+sin(t*.6)*6+(safe?min(1100,(t-line)*120):0)
 boat(bx)
 if(!safe||t-line<1.7)path('M'+(bx-100)+' 343 Q'+(safe?60:860)+' 375 '+(safe?125:1150)+' 423',null,'#4e4033',3.5)
 if(safe)path('M125 423Q170 486 221 446',null,'#9b6f41',6)
 stake(left,false);stake(right,true);dragon()
 zones()
 if(b.y>p.y){person(p);person(b)}else{person(b);person(p)}
 iron();trail();counter()
 if(b.phase==='stun')label('失衡 '+b.clock.toFixed(1),clamp(b.x,68,1212),b.y-203,20,gold,true)
 for(const s of smoke){c.globalAlpha=clamp(s.life*6);lineTo(s.x,s.y,s.x+s.vx*.042,s.y+s.vy*.042,s.kind,3)}
 for(const s of pulses){c.globalAlpha=clamp(s.life*3);label(s.text,clamp(s.x,84,1196),s.y,26,s.color)}
 c.globalAlpha=1
 for(let i=1;!quiet.matches&&i<=23;i++){
  let f=t*(.7+(i%7)/10),x=((i*139+f*49+cos(f*.9+i)*26)%1420)-50,y=(i*187+f*50)%760-40
  part(x,y,i+f);c.scale(.8,cos(f+i));path('M0 9L-2 3L-10 1L-6 -1L-9 -6L-2 -4L0 -12L4 -4L9 -6L6 -1L10 3L2 3Z',i%2?'#ad4323':'#cb6e31',null);end()
 }
 c.restore()
 for(const [sel,v] of [['#hp',p.hp],['#qi',Math.round(p.qi)],['#armor',b.hp]]){const el=$(sel);if(el.value!==v)el.value=v}
 setText('#heart',p.hp+' / 100')
 setText('#stance',b.phase==='stun'?'失衡':b.snare?'缠索':b.pin?'压线':b.phase==='wind'?(b.back?'回抽':b.chop?'直劈':'横扫'):b.short?'短链':'架势')
 const n=infoTime>0&&b.phase!=='wind'&&b.phase!=='swing'?info:goal()
 setText('#notice',n)
 const eBtn=$('[data-key=e]')
 const caption=!safe&&distance(p,left)<150?'缆':(b.phase==='stun')&&distance(p,right)<150?'拔':b.snare?'收':'线'
 if(eBtn.textContent!==caption)eBtn.textContent=caption
 $('[data-key=k]').classList.toggle('cool',p.cd>0||p.qi<24)
 eBtn.classList.toggle('cool',caption==='线'&&(p.cool>0||p.qi<20))
}
reset();panel(true);load()
let last=0,frame
function run(){
 cancelAnimationFrame(frame)
 last=0;draw();frame=requestAnimationFrame(animate)
}
function animate(time){
 let dt=last?min(.08,(time-last)/1000):0;last=time
 while(mode==='play'&&dt>0){let h=min(dt,1/90);step(h);dt-=h}
 if(mode==='play'){draw();frame=requestAnimationFrame(animate)}
}
})()
