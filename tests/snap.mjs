import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
for(const [width,height] of [[1280,720],[844,390],[390,844]]){
const p=await b.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000})
p.on('pageerror',e=>console.log(e.message))
await p.goto(pathToFileURL('public/bridge.html').href)
 await p.waitForSelector("#go:enabled",{timeout:25000})
await p.screenshot({path:'test-results/start'+width+'.jpg'})
await p.locator('#go').click()
await p.waitForTimeout(440)
await p.screenshot({path:'test-results/play'+width+'.jpg',quality:90})
await p.close()
}
}finally{await b.close()}
