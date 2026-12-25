import {strict as assert} from 'node:assert'
import {chromium} from 'playwright-core'

const entry='https://simonluo.site/suishiji'
const pages='https://simonxluo.github.io/suishiji/'
const kit='?shaft=pawl&tip=stone&method=rush'
const browser=await chromium.launch({channel:'chrome'})
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 for(const [path,destination] of [
  ['',''],['/',''],['/story.html','story.html'],['/art/11.webp','art/11.webp'],
  ['/motion/ink.mp4','motion/ink.mp4'],['/scroll.css?v=gates1','scroll.css?v=gates1'],
  ['/river.mp3','river.mp3'],['/bridge.html'+kit,'bridge.html'+kit],
  ['/index.html?unrelated=1','index.html']
 ]){
  const res=await context.request.get(entry+path,{maxRedirects:0})
  assert.equal(res.status(),302,path)
  assert.equal(res.headers().location,pages+destination)
  assert.equal(res.headers()['referrer-policy'],'no-referrer')
  assert.match(res.headers()['cache-control'],/max-age=/)
  await res.dispose()
 }
 const p=await context.newPage()
 p.setDefaultTimeout(45000)
 const outside=[],loaded=new Set(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{
  if(!r.url().startsWith('https:')&&!r.url().startsWith('http:'))return
  if(r.url().startsWith(pages))return
  if(r.isNavigationRequest() && r.url().startsWith(entry))return
  outside.push(r.url())
 })
 p.on('response',r=>{if(r.ok()&&r.url().startsWith(pages))loaded.add(new URL(r.url()).pathname.split('/').pop())})
 await p.goto(entry+'/#lantern',{waitUntil:'domcontentloaded'})
 assert.equal(p.url(),pages+'#lantern')
 assert.equal(await p.innerText('.bio h3'),'白霜')
 await p.tap('.poster')
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.05)
 await p.tap('#close')
 await p.goto(entry+'/#chapter-7',{waitUntil:'domcontentloaded'})
 assert.equal(await p.innerText('#storyname'),'留一根索')
 await p.goto(entry+'/bridge.html'+kit,{waitUntil:'domcontentloaded'})
 await p.waitForSelector('#go:enabled')
 assert.equal(await p.inputValue('#method'),'rush')
 assert.equal(await p.getAttribute('[data-gear=pawl]','aria-pressed'),'true')
 assert.equal(await p.getAttribute('[data-tip=stone]','aria-pressed'),'true')
 await Promise.all([p.waitForResponse(r=>r.url()===pages+'river.mp3'&&r.ok()),p.tap('#go')])
 for(const f of ['lantern.mp4','scroll.js','scroll.css','bridge.js','43.webp','river.mp3'])assert(loaded.has(f),f)
 assert.deepEqual(outside,[])
 assert.deepEqual(errors,[])
 console.log('入口跳转、人物、章节、配装、音乐与 CG 通过，跨站子资源请求为零')
}finally{await browser.close()}
