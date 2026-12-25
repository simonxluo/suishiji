import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
for(const width of [360,1440]){
 const p=await b.newPage({viewport:{width,height:800},reducedMotion:'reduce'})
 await p.route(/\.(webp|mp4)$/,r=>r.abort())
 await p.goto(process.argv[2]||pathToFileURL('public/index.html').href,{waitUntil:'domcontentloaded'})
 const txt=fs.readFileSync('docs/岁时纪·人物小传.txt','utf8').trim().split('\n')
 await p.waitForSelector('.people button')
 const results=await p.evaluate(()=>Array.from(document.querySelectorAll('.people button'),b=>{b.click();return document.querySelector('.bio h3').textContent+'　'+document.querySelector('.bio p').textContent}))
 if(JSON.stringify(txt)!==JSON.stringify(results))throw Error('incorrect text')
 console.log(width,results.length,'角色介绍已核对')
}
}finally{await b.close()}
