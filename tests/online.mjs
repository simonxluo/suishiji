import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const base='https://simonxluo.github.io/suishiji/'
try{
const p=await browser.newPage({viewport:{width:390,height:855},reducedMotion:'reduce',isMobile:true,hasTouch:true})
p.setDefaultTimeout(42000)
let err=[]
p.on('pageerror',e=>err.push(String(e)))
await p.goto(base+'gameplay.html',{waitUntil:'commit'})
await p.waitForURL(base+'#battle',{waitUntil:'domcontentloaded'})
await p.locator('.duel img').evaluate(img=>img.decode())
await p.evaluate(()=>document.getElementById('battle').scrollIntoView())
await p.screenshot({path:'test-results/battle-390.jpg'})
await p.locator('.duel').click()
await p.locator('.stage img').evaluate(el=>el.decode())
assert.equal(await p.locator('.stage img').getAttribute('src'),'art/42.webp')
await p.locator('#close').click()
await p.goto(base+'story.html',{waitUntil:'commit'})
await p.waitForURL(base+'#road',{waitUntil:'domcontentloaded'})
assert.equal(await p.locator('.act').count(),3)
assert.equal(await p.locator('.bio h3').innerText(),'刘时砚')
assert.equal(await p.locator('.people button').count(),15)
assert.equal(await p.locator('.plates button').count(),31)
assert(await p.evaluate(()=>document.body.scrollWidth===innerWidth))
for(const [slug,name] of Object.entries({dream:'玄夷',rain:'温九',chain:'韩铁衣',shell:'补岁龙',hatch:'补岁龙',water:'邵平川',reed:'陆行舟',file:'徐砺'})){
 await p.evaluate(x=>location.hash=x==='hatch'?'shell':x,slug)
 await p.waitForFunction(n=>document.querySelector('.bio h3').textContent===n,name)
 await p.locator(slug==='hatch'?'.studies button:first-child':'.poster').click()
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>0.1)
 const stat=await p.locator('video').evaluate(v=>[v.currentSrc.split('/').pop(),v.videoWidth,v.videoHeight,v.duration])
 console.log(name,stat)
 assert.equal(stat[0],slug+'.mp4')
 assert.equal(stat[1],1920)
 await p.locator('#close').click();await p.waitForFunction(()=>!document.querySelector('video'))
}
assert.deepEqual(err,[])
}finally{await browser.close()}
