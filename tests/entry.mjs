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
  ['/motion/ink.mp4','motion/ink.mp4'],['/gallery.css?v=1','gallery.css?v=1'],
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
 await p.waitForSelector('video')
 assert.equal(await p.getAttribute('video','src'),'motion/lantern.mp4')
 await p.tap('#close')
 await p.tap('#lantern')
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.05)
 await p.tap('#close')
 await p.waitForURL(pages+'#cg')
 await p.goto(entry+'/bridge.html'+kit,{waitUntil:'commit'})
 await p.waitForURL(pages+'index.html#art-42')
 await p.locator('.stage img').evaluate(i=>i.decode())
 for(const f of ['lantern.mp4','gallery.js','gallery.css','42.webp'])assert(loaded.has(f),f)
 assert.deepEqual(outside,[])
 assert.deepEqual(errors,[])
 console.log('旧站入口、角色 CG 与石梁渡原画通过，所有资源来自 GitHub Pages')
}finally{await browser.close()}
