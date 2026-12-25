import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const url=process.argv[2]||pathToFileURL('public/bridge.html').href
const b=await chromium.launch({channel:'chrome'})
try{
 for(const touch of [false,true]){
 const p=await b.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:720},hasTouch:touch,isMobile:touch})
 let errs=[];p.on('pageerror',e=>errs.push(e.message))
 p.setDefaultTimeout(5000)
 await p.addInitScript(()=>{let now=0;let frames=[];window.requestAnimationFrame=f=>frames.push(f);window.advance=n=>{for(let i=0;i<n;i++){now+=1000/60;const a=frames;frames=[];a.forEach(f=>f(now))}}})
 await p.goto(url,{waitUntil:'load',timeout:30000})
 await p.waitForSelector("#go:enabled",{timeout:25000})
 const tick=async n=>p.evaluate(n=>window.advance(n),n)
 const hud=async()=>p.evaluate(()=>[...document.querySelectorAll('progress')].map(e=>e.value).concat([document.querySelector('#notice').textContent,document.querySelector('#title').textContent,document.querySelector('#veil').hidden]))
 const click=async sel=>p.evaluate(s=>document.querySelector(s).click(),sel)
 const key=async(k,down)=>{if(!touch){await p.keyboard[down?'down':'up'](k);return}
 const isJoy='wasd'.includes(k),id=isJoy?555:666
 const {x,y}=await p.evaluate(k=>{
 const isJoy='wasd'.includes(k),el=document.querySelector(isJoy?'#stick':'[data-key='+k+']')
 const r=el.getBoundingClientRect()
 return {x:r.left+r.width*(k==='a'?.13:k==='d'?.87:.5),y:r.top+r.height*(k==='w'?.13:k==='s'?.87:.5)}
 },k)
 if(down)fingers[id]={x,y,id};else delete fingers[id]
 await cd.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[fingers[id]]:[]})
 }
 const cd=await p.context().newCDPSession(p),fingers={}
 const hold=async(k,n)=>{await key(k,true);await tick(n);await key(k,false);await tick(1)}
 const batter=async()=>{
  await key('j',true)
  let seen=false
  for(let n=0;n<45;n++){
   await tick(10)
   const h=await hud()
   if(h[3].includes('回抽'))seen=true
   if(h[2]===0)break
   if(n===26&&h[0]<=66){await key('j',false);await hold('d',17);await key('j',true)}
  }
  await key('j',false);await tick(1)
  assert(seen,'second chain was never telegraphed')
 }
 await tick(1)
 await click('#go');await tick(2)
 if(!touch){
 await tick(163);await p.screenshot({path:'test-results/strike.jpg',timeout:1500}).catch(()=>{})
 await tick(900);console.log('idle',await hud());assert.equal((await hud())[4],'桥上失手')
 await click('#go');await tick(157);await hold('l',32);console.log('parry',await hud());assert((await hud())[2]<100)
 await click('#pause');const h=await hud();await tick(100);assert.deepEqual(h,await hud());await click('#restart')
 }
 if(touch){await hold('a',39);await hold('e',3);console.log('tie',await hud());assert.match((await hud())[3],/渡船已稳|架势/);await hold('d',90)}
 else await hold('d',58)
 await hold('e',2);await batter();console.log('fight',await hud())
 assert.equal((await hud())[2],0)
 await hold('d',128);await hold('e',3)
 console.log('end',touch,await hud(),errs)
 assert.equal((await hud())[4],touch?'人龙俱安':'钉落船搁')
 assert.deepEqual(errs,[])
 if(!touch){
 await click('#go');await tick(2);await hold('d',58);await hold('e',2);await batter()
 assert.equal((await hud())[2],0)
 await hold('d',128);await tick(236)
 assert.equal((await hud())[2],100)
 await hold('e',3)
 assert.equal((await hud())[5],true)
 console.log('失衡超时后不能拔钉',await hud())
 await click('#pause');await click('#restart');await tick(138);await hold('l',38)
 assert.equal((await hud())[2],100)
 assert.equal((await hud())[1],80)
 await tick(1500);assert.equal((await hud())[4],'桥上失手');await click('[data-gear=pawl]');await click('#go');await tick(153);await hold('l',22)
 console.log('棘轮提前架杖',await hud());assert.equal((await hud())[2],70)
}
await p.close()
 }
}finally{await b.close()}
