import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errs=[]
 p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{
  let time=0,id=0,frames=new Map()
  window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id}
  window.cancelAnimationFrame=k=>frames.delete(k)
  window.advance=n=>{for(let i=0;i<n;i++){time+=1000/60;let old=frames;frames=new Map();for(let fn of old.values())fn(time)}}
 })
 const ticks=n=>p.evaluate(n=>advance(n),n)
 const press=async(k,n=2)=>{await p.keyboard.down(k);await ticks(n);await p.keyboard.up(k);await ticks(1)}
 const armor=()=>p.locator('#armor').evaluate(e=>e.value)
 const go=async(shaft,tip,method='staff')=>{
  const u=new URL(process.argv[2]||pathToFileURL('public/bridge.html'))
  u.search=new URLSearchParams({shaft,tip,method})
  await p.goto(u.href)
  await p.waitForSelector('#go:enabled')
  await p.evaluate(()=>document.querySelector('#go').click())
  await ticks(25)
 }
 for(const shaft of ['axle','pawl'])for(const tip of ['hook','stone'])for(const [method,first] of [['staff',9],['rush',11],['thread',6]]){
  await go(shaft,tip,method)
  await press('e');await press('e');await ticks(13)
  if(tip==='hook'){
   assert.equal(await armor(),90)
   await press('j',11)
   assert.equal(await armor(),82-first)
  }else{
   assert.equal(await armor(),82)
   assert.equal(await p.textContent('#stance'),'压线')
   await press('j',11)
   assert.equal(await armor(),82)
  }
  console.log(shaft,tip,method,'verified')
 }
 const meters={}
 for(const [method,remaining] of [['staff',44],['rush',50],['thread',55]]){
  await go('axle','hook',method)
  await press('e');await press('e');await ticks(13)
  await press('j',35)
  const qi=await p.locator('#qi').evaluate(e=>e.value)
  await press('j',27)
  assert.equal(await armor(),remaining,method)
  await ticks(130)
  const ready=await p.locator('[data-key=e]').evaluate(el=>el.textContent==='线'&&!el.classList.contains('cool'))
  meters[method]={qi,ready}
  console.log(method,'verified')
 }
 assert(meters.rush.qi>meters.staff.qi)
 assert.equal(meters.thread.qi,meters.staff.qi)
 for(const [name,m] of Object.entries(meters))assert.equal(m.ready,name==='thread')
 console.log('第二击回气、牵丝提前回线 verified')
 for(const parry of [true,false]){
  await go('axle','hook')
  await press('d',40)
  await press('e')
  await p.keyboard.down('j')
  for(let i=0;i<190;i++){
   await ticks(1)
   if(await p.textContent('#stance')==='横扫')break
  }
  await p.keyboard.up('j')
  assert.equal(await p.textContent('#stance'),'横扫')
  await ticks(71)
  if(parry)await press('l',15)
  else await ticks(18)
  await ticks(22)
  if(parry){
   assert.notEqual(await p.textContent('#stance'),'回抽')
   assert.equal(await p.locator('#hp').evaluate(e=>e.value),100)
  }else{
   assert.equal(await p.textContent('#stance'),'回抽')
   await p.screenshot({path:'test-results/return.jpg',timeout:1500}).catch(()=>{})
   await press('w',37)
   assert.equal(await p.locator('#hp').evaluate(e=>e.value),81)
  }
  console.log(parry?'卸力截断回抽':'横扫受击后纵移脱身','verified')
 }
 assert.deepEqual(errs,[])
}finally{await b.close()}
