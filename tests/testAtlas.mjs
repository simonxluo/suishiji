import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:375,height:810}});const e=[];p.on('pageerror',err=>e.push(err));await p.goto(new URL('../archive/岁时纪·设定集.html',import.meta.url).href)
assert.equal(await p.locator('#terms button').count(),24);assert.equal(await p.locator('button.faded').count(),4);await p.getByRole('button',{name:/惊蛰/}).click();assert.match(await p.locator('#rule').innerText(),/雷衡/);assert.equal(await p.locator('#cast h3').count(),13);
for(let width of [320,390,1200]){await p.setViewportSize({width,height:805});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);assert.equal(await p.evaluate(()=>[...document.images].filter(i=>i.naturalWidth>1400).length),6)}
assert.match(await p.locator('#sum').innerText(),/雨水还清了/);await p.locator('[data-path=rest]').click();assert.match(await p.locator('#sum').innerText(),/3,063/);await p.locator('[data-path=work]').click();assert.match(await p.locator('#sum').innerText(),/还清了/);await p.locator('#roads').click();assert.equal(await p.locator('dialog:visible img').count(),1);await p.keyboard.press('Escape');assert.equal(e.length,0);console.log('24 terms, 4 missing, 12 characters, 6 art plates, 3 viewport widths OK')
}finally{await b.close()}
