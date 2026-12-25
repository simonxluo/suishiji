import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import assert from 'node:assert/strict'
const base='https://simonxluo.github.io/suishiji/'
const entries=fs.readFileSync('release.sha256','utf8').trim().split('\n').map(x=>x.split('  ')[1])
const requests=entries.slice()
const failed=[]
await Promise.all(Array.from({length:5},async()=>{
 while(requests.length){
 const f=requests.shift()
 try{
 const {stdout}=await promisify(execFile)('curl',['-sS','--max-time','20','--retry','1','-L','--range','0-15','-o','/dev/null','-w','%{http_code} %{content_type} %{size_download}',base+f])
 const [code,type,bytes]=stdout.split(' ')
 if(!['200','206'].includes(code)||f.endsWith('.mp4')&&!(code==='206'&&type==='video/mp4'&&bytes==='16')||f.endsWith('.webp')&&type!=='image/webp')failed.push([f,stdout])
 }catch(e){failed.push([f,e.status])}
 }
}))
console.log('HTTP checked',entries.length,failed)
assert.deepEqual(failed,[])
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:390,height:844}})
await p.goto(base+'#lantern',{waitUntil:'networkidle'})
console.log(await p.evaluate(()=>[document.querySelector('.bio h3').textContent,document.querySelector('.actor').getBoundingClientRect().top,document.querySelector('h1').innerText]))
assert.equal(await p.locator('.bio h3').textContent(),'白霜')
await p.getByRole('button',{name:'渡口初见 ↗',exact:true}).click()
await p.locator('.stage img').evaluate(im=>im.decode())
console.log('11 opened',await p.locator('.stage img').getAttribute('src'))
}finally{await b.close()}
