import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(50000)
 await p.route('**/*.webp',r=>r.abort())
 await p.goto('https://simonxluo.github.io/suishiji/#ink',{waitUntil:'domcontentloaded'})
 for(const slug of ['ink','willow','forge','calendar','ledger','pearl','abacus','lantern']){
 const src=await p.evaluate(s=>{
 const i=[...document.querySelectorAll('.people button img')].findIndex(e=>e.src.endsWith('/'+s+'-s.webp'))
 document.querySelectorAll('.people button')[i].click()
 return document.querySelector('.bio h3').textContent
 },slug)
 await p.tap('.poster')
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.05)
 const r=await p.locator('video').evaluate(v=>[v.currentSrc.split('/').pop(),v.videoWidth,v.videoHeight,v.duration])
 console.log(src,r);assert.equal(r[0],slug+'.mp4');assert(r[1]>=960&&r[3]>=5.8)
 await p.tap('#close')
 }
}finally{await b.close()}
