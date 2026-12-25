import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const root=process.argv[2]||pathToFileURL('public/index.html').href
const b=await chromium.launch({channel:'chrome'})
try{
for(const width of [320,390,1280]){
 const p=await b.newPage({viewport:{width,height:width===320?620:850},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(process.argv[2]?25000:4000)
 await p.goto(root+'#chapter-7')
 assert.equal(await p.innerText('#storyname'),'留一根索')
 const shot=async name=>{await p.screenshot({path:'test-results/'+name+'-'+width+'.jpg'})}
 const check=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await check()
 await p.locator('#storypic img').evaluate(e=>e.decode())
 await shot('chapter')
 await p.locator('#routepick').selectOption('0')
 const names=new Set()
 for(let i=0;i<12;i++){
  names.add(await p.textContent('#storyname'))
  await check()
  await p.locator('#storypic img').evaluate(e=>e.decode())
  await p.click('#later')
 }
 assert.equal(names.size,12)
 assert(await p.locator('#fates').evaluate(e=>e.open))
 const endings=new Set()
 for(const el of await p.locator('#endChoices button').all()){await el.click();endings.add(await p.innerText('#endText'))}
 assert.equal(endings.size,3)
 await p.locator('#workshop').evaluate(e=>e.scrollIntoView())
 await shot('kit')
 const styles=new Set()
 for(const shaft of ['axle','pawl'])for(const tip of ['hook','stone'])for(const method of ['staff','rush','thread']){
  await p.click('[data-piece='+shaft+']')
  await p.click('[data-piece='+tip+']')
  await p.click('[data-method='+method+']')
  await check()
  styles.add(await p.innerText('#styleName'))
  const url='bridge.html?shaft='+shaft+'&tip='+tip+'&method='+method
  for(const link of ['#take','.hero-links a.enter','.play-link','#trybridge'])assert.equal(await p.getAttribute(link,'href'),url)
 }
 assert.equal(styles.size,12)
 await p.click('#take')
 await p.waitForSelector('#go:enabled')
 assert.equal(await p.getAttribute('[data-tip=stone]','aria-pressed'),'true')
 assert.equal(await p.getAttribute('[data-gear=pawl]','aria-pressed'),'true')
 assert.match(await p.innerText('#pair'),/守闸/)
 await check()
 assert.equal(await p.inputValue('#method'),'thread')
 await p.selectOption('#method','rush')
 await p.click('#back')
 await p.waitForSelector('#workshop [data-method][aria-pressed=true]')
 assert.equal(await p.innerText('#styleName'),'守闸 · 短打')
 assert.deepEqual(errors,[])
 console.log(width,names.size,styles.size,endings.size,'verified')
 await p.close()
}
}finally{await b.close()}
