import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
const url=process.argv[2]||pathToFileURL(resolve('public/index.html')).href
try{
 for(const width of [390,1440]){
 const p=await browser.newPage({viewport:{width,height:875},reducedMotion:'reduce'})
 const errs=[]
 p.on('pageerror',e=>errs.push(String(e)))
 p.on('response',r=>{if(r.status()>=400)errs.push([r.status(),r.url()])})
 p.setDefaultTimeout(process.argv[2]?25000:3500)
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.waitForSelector('.people button')
 await p.waitForLoadState('load')
 await p.screenshot({path:'test-results/hero-'+width+'.jpg'})
 assert.equal(await p.locator('.people button').count(),15)
 assert.equal(await p.locator('.plates button').count(),31)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 const click=async s=>p.locator(s).click()
 await click('a[href="#cast"]')
 for(const i of [0,1,2,3,4,5,6,7,8,9,11,12,13,14,10]){
  await p.locator('.people button').nth(i).click()
  if(i===10){await p.evaluate(()=>document.querySelector('#cast').scrollIntoView());await p.locator('.poster img').evaluate(img=>img.decode());await p.screenshot({path:'test-results/bai-'+width+'.jpg'})}
  await click('.poster')
  await p.waitForFunction(()=>document.querySelector('video')?.readyState>1)
  assert(await p.evaluate(()=>{let v=document.querySelector('video');return v.duration>5.8&&v.duration<6.5&&v.videoWidth>=960}))
  await click('#close')
  await p.waitForFunction(()=>!document.querySelector('video'))
 }
 await click('.hatch')
 await p.waitForFunction(()=>document.querySelector('video')?.readyState>1)
 await click('#close');await p.waitForFunction(()=>!document.querySelector('video'))
 await click('.row .playall')
 await p.waitForFunction(()=>document.querySelector('video')?.readyState>1)
 await p.evaluate(()=>{const v=document.querySelector('video');v.muted=true;v.currentTime=6.05;v.play()})
 await p.waitForFunction(()=>document.querySelector('#title').textContent.includes('玄夷'))
 await click('#close')
 for(const t of await p.locator('.seasons button').all()){await t.click();assert.equal(await p.locator('#terms div').count(),6)}
 for(const t of await p.locator('.filters button').all())await t.click()
 await p.locator('.filters button').first().click()
 await p.locator('.plates button').first().click()
 for(let i=0;i<31;i++){
 await p.locator('.stage img').evaluate(el=>el.decode())
 await click('#mode');await click('#next')
 }
 await p.keyboard.press('Escape')
 await p.evaluate(async()=>{await Promise.all([...document.images].map(el=>{el.loading='eager';return el.decode()}))})
 console.log(width,errs,await p.locator('.bio h3').textContent())
 assert.equal(errs.length,0)
 await p.close()
 }
}finally{await browser.close()}
