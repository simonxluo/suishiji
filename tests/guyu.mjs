import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:true});try{
let p=await b.newPage({reducedMotion:'reduce'});p.setDefaultTimeout(2600)
let errors=[];p.on('pageerror',e=>{console.log(e);errors.push(e)})
const snap=async name=>p.screenshot({path:'test-results/'+name+'.jpg',quality:80,fullPage:true});
const btn=(text)=>p.getByRole('button',{name:text}).first().click()
await p.goto(new URL('../archive/岁时纪·谷雨.html',import.meta.url).href)
assert.equal(await p.evaluate(()=>Array.from(document.images).filter(i=>i.naturalWidth>1400).length),3)
for (let [width,height] of [[1440,850],[390,844],[320,640]]) {
await p.setViewportSize({width,height});await snap('title'+width)}
await btn('声音');await btn('入村');await snap('mill');await btn('翻账');await btn('合上');await btn('解下');await btn('沿着今天');await btn('对准');await snap('crew');await p.setViewportSize({width:1280,height:740});await snap('friends');await p.setViewportSize({width:320,height:640});await btn('阿荠');await btn('自己开');await snap('gate');await btn('上游闸');await btn('中游闸');await btn('放水');await snap('dragon');await btn('贴在');await btn('写在');await btn('清明');await btn('惊蛰');await btn('收药');await btn('第二单');await snap('end');
await p.reload();await btn('查看结账');assert.ok((await p.locator('body').innerText()).includes('4,129'));
for (let ally of ['阿荠','阿石'])for(let cost of ['寿命','技艺','记忆','手动'])for(let extra of [false,true]){
await btn('重走');await btn('解下');await btn('对准');await btn(ally);
if(cost==='手动'){await btn('自己开');for(let n of (ally==='阿荠'?['上','中']:['上','上','中','中','下']))await btn(n+'游闸');await btn('放水')}
else {await btn('翻开村契');await btn('抵'+cost)}
await btn('催债官');await btn('惊蛰');
if(!extra)await btn('陪玄夷');else{
await btn('去帮');if(cost==='记忆')await btn(ally==='阿荠'?'沿红布':'循着');if(cost==='技艺')await btn('第 4 格')
}await btn(extra?'把第二单':'留一行');assert.ok((await p.locator('body').innerText()).includes(extra?'4,129':'4,309'));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320)
}
await p.setViewportSize({width:1280,height:760});await snap('final');assert.equal(errors.length,0);console.log('PASS 16 paths + retry + save + audio + ledger')
}finally{await b.close()}
