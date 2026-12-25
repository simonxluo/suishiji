import {chromium} from 'playwright-core';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 await p.goto(new URL('../archive/岁时纪·设定集.html',import.meta.url).href)
 const cases=JSON.parse(execFileSync('python3',['-B','-c',`import sys,random,json
sys.path.insert(0,"archive")
from balance import ledger
random.seed(1291)
out=[]
for m in [True,False]:
 for p in range(10,15):
  for n in range(10):
   miss=random.sample(range(1,19),n*2)
   rows=list(ledger(miss,m,p))
   out.append([m,p,miss,rows[-1][-1],sum(r[4] for r in rows),sum(r[3] for r in rows)])
print(json.dumps(out))`]))
 const failures=await p.evaluate(cs=>{let wrong=[];for(const [m,p,miss,end,fee,count] of cs){
   mill.checked=m;price.value=p;choices=seasons.map((t,i)=>miss.includes(i+1));tally()
   let txt=document.querySelector('#sum').textContent.replaceAll(',','')
   if(!txt.includes(end?'还欠 '+end+' 时':'还清了')||!txt.includes('利息 '+fee+' 时')||!txt.includes('共做 '+count+' 单'))wrong.push([m,p,miss,end,txt]);
 } return wrong},cases);
 assert.equal(failures.length,0);
 await p.reload();await p.locator('[href="#try"]').click();await p.screenshot({path:'test-results/ledger.jpg',quality:85});console.log('PASS',cases.length,'economy scenarios')
}finally{await b.close()}
