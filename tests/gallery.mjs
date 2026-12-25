import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const base=process.argv[2] || new URL('../public/',import.meta.url).href
const local=base.startsWith('file:')
const browser=await chromium.launch({channel:'chrome'})
mkdirSync('test-results',{recursive:true})
try{
 for(const [width,height] of (local?[[1100,800]]:[[390,844],[1440,960],[320,640],[820,1024]])){
  const mobile=width<660
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile})
  page.setDefaultTimeout(base.startsWith('https')?45000:5500)
  const errors=[],media=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
  page.on('request',r=>{
    if(!r.url().startsWith(base)) errors.push('external '+r.url())
    if(/\.(mp4|mp3)$/.test(r.url()))media.push(r.url())
  })
  await page.goto(base+'index.html')
  const click=s=>mobile?page.tap(s):page.click(s)
  const count=s=>page.locator(s).count()
  const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const close=async()=>{await click('#close');await page.waitForSelector('dialog',{state:'hidden'})}
  const decode=sel=>page.locator(sel).evaluate(img=>img.decode())
  await decode('.cover img')
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await count('.plates button'),36)
  assert.equal(await count('.films button'),16)
  assert(!/试玩|配装|故事|章节|提示词|模型/.test(await page.innerText('body')))
  assert.deepEqual(media,[])
  await fit()
  await page.screenshot({path:'test-results/gallery-'+width+'.jpg',quality:91})
  await click('#featured .next')
  await click('.cover')
  await decode('.stage img')
  assert.equal(await page.getAttribute('.stage img','src'),mobile?'art/11.webp':'art/19.webp')
  await page.keyboard.press('ArrowLeft')
  await decode('.stage img')
  assert.equal(await page.getAttribute('.stage img','src'),mobile?'art/44.webp':'art/25.webp')
  await click('#zoom')
  assert(await page.locator('.stage').evaluate(s=>s.scrollWidth>s.clientWidth||s.scrollHeight>s.clientHeight))
  await click('#zoom')
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog',{state:'hidden'})
  await click('nav a[href="#art"]')
  let total=0
  for(const btn of (await page.locator('#filters button').all()).slice(1)){
    await btn.click()
    const n=await count('.plates button')
    assert(n>0)
    total+=n
    await fit()
  }
  assert.equal(total,36)
  await click('#art-42')
  await decode('.stage img')
  assert.equal(await page.innerText('#count'),'01 / 03')
  await click('dialog .prev')
  assert.equal(await page.getAttribute('.stage img','src'),'art/46.webp')
  await close()
  await click('#filters button')
  if(width===1440 || local){
    await page.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
    await page.evaluate(async()=>{
      document.querySelector('.plates button').click()
      for(const b of document.querySelectorAll('.plates button')){
        const img=document.querySelector('.stage img')
        await img.decode()
        if(!img.src.endsWith('/art/'+b.id.slice(4)+'.webp'))throw Error(b.id)
        document.querySelector('dialog .next').click()
      }
    })
    if(local)await close()
    else {
      await page.goBack()
      await page.waitForSelector('dialog',{state:'hidden'})
      assert(page.url().endsWith('#art'))
    }
  }
  assert.deepEqual(media,[])
  await click('#music')
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>0)
  await click('nav a[href="#cg"]')
  const reels=width===390?await page.locator('.films button').evaluateAll(bs=>bs.map(b=>b.id)):['lantern']
  for(const slug of reels){
    await click('#'+slug)
    await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.04)
    const [src,w,t,quiet]=await page.locator('video').evaluate(v=>[v.currentSrc,v.videoWidth,v.duration,document.querySelector('audio').paused])
    assert(src.endsWith('/motion/'+(slug==='master'?'calendar':slug)+'.mp4'),src)
    assert(w>=960 && t>=5.8 && quiet,JSON.stringify([src,w,t,quiet]))
    await close()
    await page.waitForSelector('video',{state:'detached'})
  }
  await page.goto(base+'bridge.html?method=rush')
  await page.waitForURL(base+'index.html#art-42')
  await decode('.stage img')
  assert.equal(await page.getAttribute('.stage img','src'),'art/42.webp')
  await close()
  await page.goto(base+'index.html#lantern')
  await page.waitForSelector('video')
  assert.equal(await page.getAttribute('video','src'),'motion/lantern.mp4')
  await close()
  assert.deepEqual(errors,[])
  console.log(width,'OK, played',reels.length)
  await page.close()
 }
}finally{await browser.close()}
