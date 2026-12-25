import fs from 'node:fs';
import {marked} from 'marked';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const get=n=>fs.readFileSync(n,'utf8');
const data=n=>'data:image/png;base64,'+fs.readFileSync(n+'.png','base64');
const files=fs.readdirSync('原稿').filter(f=>f.endsWith('.md')).sort()
const dragon=get('原稿/'+files[0]).split('### 3.1')[1].split('### 3.2')[0].split('\n').filter(x=>x.startsWith('| ')).slice(1).map(x=>x.split('|').slice(1,-1).map(s=>s.replaceAll('*','').trim()))
if(dragon.length!==24)throw Error(dragon.length)
const md=f=>marked.parse(get(f)).replaceAll('<table>','<div class="table"><table>').replaceAll('</table>','</table></div>').replace(/href="(.*?)"/g,(m,a)=>'href="'+({'账簿.png':'#village','补岁.png':'#hatch','异途.png':'#roads','谷雨.png':'#top','同行.png':'#group','玄夷.png':'#sleep','人物与技能.md':'#cast','原稿/01-story-framework.md':'#d0','balance.py':'#math'}[decodeURI(a)]||'#sources')+'"')
const blocks=[['cast','人物与技能','人物与技能.md'],['math','数值校核','数值校核.md'],...files.map((f,i)=>['d'+i,['故事原稿','玩法原稿','成长原稿'][i],'原稿/'+f])]
const figure=(n,id,caption)=>'<figure role="button" tabindex="0" aria-label="放大查看'+caption+'" id="'+id+'"><img src="'+data(n)+'" alt="'+caption+'"><figcaption>'+caption+'</figcaption></figure>'
let template=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>岁时纪｜云泽村记岁簿</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#faf6ea;color:#1f3834;font:18px/1.88 "Songti SC",SimSun,serif;--accent:#99472b}
header{height:clamp(380px,56vw,740px);position:relative;display:grid;align-content:end;color:#fff6de;background:#13322f;overflow:hidden}
header img,header:after{position:absolute;width:100%;height:100%;object-fit:cover;object-position:69% center;inset:0}header:after{content:"";background:linear-gradient(30deg,#082620d9,transparent 70%)}
header div{position:relative;z-index:1;padding:5vw 8vw}header b{font-size:clamp(58px,8.5vw,140px);letter-spacing:.1em;display:block;line-height:1.26}header span{letter-spacing:.34em;font-size:16px}
nav{background:#133c38;display:flex;justify-content:safe center;overflow:auto;position:sticky;top:0;z-index:3}nav a{flex:none;color:#ffefce;text-decoration:none;padding:17px 16px;font:15px/1.4 system-ui,sans-serif}nav a:hover{background:#295851}
article,section{max-width:910px;padding:40px 27px;margin:auto}article{border-top:1px solid #a580474a}section>p:first-of-type{font-size:22px}
a{color:var(--accent)}h1,h2,h3{line-height:1.5}h1{font-size:clamp(28px,4vw,40px);letter-spacing:.03em;margin:6px 0 24px}h2{margin:46px 0 14px;font-size:28px}h3{color:var(--accent);font-size:22px;margin:36px 0 12px}strong{color:#0b5450}
aside,figcaption{font:14px/1.7 system-ui,sans-serif;color:var(--accent);letter-spacing:.13em}
#terms{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin:26px 0 12px}button{font:inherit;padding:9px 2px;background:#f4ecda;border:1px solid #d9ceb3;color:#133c38;cursor:pointer}button.faded{border:1px dashed #b96648;color:#993924}button:hover,button[aria-pressed=true]{background:#174946;color:#fff4d4}#rule{background:#ebe4d1;padding:18px 20px}#rule b{font-size:21px}
figure{max-width:1100px;margin:10px auto 24px}figure img{width:100%;display:block;cursor:zoom-in}dialog{padding:0;border:0;background:#0b1c1d;max-width:98vw;max-height:96svh;overflow:auto}dialog::backdrop{background:#081a1bee}dialog img{display:block;max-height:88svh;max-width:none;cursor:zoom-out}dialog button{position:sticky;left:0;top:0;width:100%;font:15px/1.4 system-ui,sans-serif;background:#173a36;color:#fff1d1;min-height:44px}figure:focus-visible{outline:3px solid #aa6350}figcaption{text-align:center;margin:10px 16px}.table,pre{overflow:auto}table{font-size:16px;line-height:1.65;width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px 13px;border-bottom:1px solid #b3a98866;min-width:5.5em}th{color:#fff6df;background:#174440;white-space:nowrap}tr:nth-child(even),pre{background:#f1ebda}pre{padding:16px;font-size:14px}code{overflow-wrap:anywhere}ul,ol{padding-left:1.4em}
*[id]{scroll-margin-top:60px}footer{padding:38px;text-align:center;background:#183937;color:#f6e4ba}footer a{color:inherit}
@media(max-width:620px){body{font-size:17px}article,section{padding:32px 18px}#terms{grid-template-columns:repeat(4,1fr)}header span{font-size:13px}nav a{padding:15px 12px;font-size:14px}h2{font-size:24px}h3{font-size:20px}td{min-width:7em}td:first-child{min-width:4em}}
#jobs{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}#jobs button small{display:block;font:13px system-ui}#jobs button:disabled{opacity:.55;cursor:default}
#try label{display:block;margin:10px 0;font-size:16px}#price{display:block;width:100%;height:28px}#try input{accent-color:#184742}#mill{height:18px;width:18px;vertical-align:middle}
#sum{background:#174946;color:#ffedc5;padding:15px 20px}#sum b{font-size:24px;color:#fff6dd}
.plot{display:flex;height:105px;align-items:end;gap:4px;background:linear-gradient(#f4ebd5,#f7eddf);margin:0 0 12px;padding:0 10px}.plot div{background:#b65f3e;flex:1}
.presets{display:flex;gap:6px}.presets button{flex:1;font-size:16px}
@media(max-width:560px){#jobs{grid-template-columns:repeat(3,1fr)}}
</style>
<header id="top"><img src="${data('谷雨')}" alt="谷雨初晴，云泽村"><div><b>岁时纪</b><span>云泽村记岁簿　·　谷雨</span></div></header>
<nav><a href="#sky">二十四气</a><a href="#try">排村务</a><a href="#group">图卷</a>${blocks.map(([id,n])=>'<a href="#'+id+'">'+n+'</a>').join('')}</nav>
<section id="sky"><aside>壹　／　缺了四页的官历</aside><h1>雨水过完就春分了？</h1>
<p>云泽村的孩子没听过春雷。记岁学徒沈时砚在谷仓里，听见一条睡着的老龙问，惊蛰了，门闩摘了没有？</p>
<p>二十四条岁龙各驮一个节气。龙睡，日子就走得慢。龙陨，整页节气从历上消失。村里欠了 4,300 时，守着一颗没人敢拿去抵债的龙卵。选一页历，看看这一天谁醒着，谁还没回来。</p>
<div id="terms"></div><div id="rule" aria-live="polite"></div>
<h2>这一次能玩到哪里</h2><p>试玩到谷雨结账，包含识水痕、选同行、提闸或借时、听梦、补历和两种还债结果。记忆与技艺的代价会改变第二单的操作，抵寿暂时只显示气血变化。战斗、跨季成长和结局留在设计稿里。</p>
<p>遇到版本冲突时，序章采用人物稿的十九岁设定和数值校核表。三份原稿保留当时的数字与设想，供查阅。下文包含后续剧情。</p></section>
<section id="try">
<aside>贰　／　试算一年的村债</aside>
<h1>陪玄夷坐一会儿，来年还得清吗？</h1>
<p>第一天少接一单，欠账反倒多了九时。试着给往后的日子排一排工。每一气都能留出半天，也能把两单做完。</p>
<div class="presets"><button data-path="story">谷雨陪龙</button><button data-path="work">每气两单</button><button data-path="rest">每气一单</button></div>
<label><input id="mill" type="checkbox" checked> 夏至扩建水碓，花 50 珠建设金</label>
<label>每份物产或岁珠可抵 <b id="quote">12</b> 时<input type="range" min="10" max="14" step="1" value="12" id="price"></label>
<div id="sum" aria-live="polite"></div>
<div class="plot" aria-hidden="true"></div>
<div id="jobs"></div>
<p style="font:15px/1.75 system-ui">点击节气切换一单或两单。上面的柱子按顺序表示每次结账后剩下的债，首柱为谷雨。结清后不再派工。试算沿用下方的<a href="#math">数值校核</a>，不改动试玩存档。</p>
</section>
${figure('同行','group','阿荠、沈时砚和阿石　／　同行只选一人')}
${figure('玄夷','sleep','玄夷　／　第三响之前，尾尖先敲了一下梁')}
${figure('账簿','village','顾青简、阿婆和温九　／　谁来记，谁来还，谁来收')}
${figure('异途','roads','裴无咎、金算盘、白霜和韩铁衣　／　四种看待时债的方式')}
${figure('补岁','hatch','小寒 · 补岁龙破壳　／　它还没有名字')}
<dialog id="detail"><button>收起大图　×</button></dialog>
${blocks.map(([id,name,f],i)=>'<article id="'+id+'"><aside>'+(i<3?'谷雨试作':'框架原稿')+'　／　'+name+'</aside>'+md(f)+'</article>').join('')}
<footer id="sources"><a href="#top">回到卷首 ↑</a></footer>
<script>
const list=${JSON.stringify(dragon)};
const detail=document.querySelector('#detail');
for(const plate of document.querySelectorAll('figure')){
 plate.onclick=()=>{detail.querySelector('img')?.remove();detail.append(plate.querySelector('img').cloneNode());detail.showModal();detail.scrollLeft=0};
 plate.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();plate.click()}};
}
detail.onclick=()=>detail.close();detail.onclose=()=>detail.querySelector('img')?.remove();
const terms=document.querySelector('#terms'),rule=document.querySelector('#rule');
const notes={惊蛰:'春雷不响，西雷原的泥土结成硬板。玄夷只会在梦里念起旧事。',小满:'麦粒灌不满，东泽的船也渐渐少了。',白露:'夜里不结露，清晨的草叶依旧干着。',大雪:'北荒冷得透骨，却没有雪护住庄稼。',谷雨:'云泽村契可试借一次扶苗。借走一晚的长势，要拿什么去还？'};
function pick(i){let [term,dragon,ability,state]=list[i];[...terms.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));rule.innerHTML='<b>'+term+' · '+dragon+'</b>　'+state+'<br>'+(state.includes('缺')?'已失去的力量　':state==='睡'?'沉睡中的力量　':'当令可借　')+ability+(notes[term]?'<br>'+notes[term]:'')}
list.forEach(([n,d,a,t],i)=>{let b=document.createElement('button');b.textContent=n;if(t.includes('缺')){b.className='faded';b.setAttribute('aria-label',n+'，缺失')}b.onclick=()=>pick(i);terms.appendChild(b)});pick(5)
const seasons='谷雨 立夏 芒种 夏至 小暑 大暑 立秋 处暑 秋分 寒露 霜降 立冬 小雪 冬至 小寒 大寒 立春 雨水'.split(' ');
const mill=document.querySelector('#mill'),price=document.querySelector('#price'),plot=document.querySelector('.plot'),jobs=document.querySelector('#jobs');
let choices=[];
function tally(){
 let balance=4300,count=0,fee=0,clear='',bars='';
 document.querySelector('#quote').textContent=price.value;
 seasons.forEach((t,i)=>{
 let button=jobs.children[i],cost=choices[i]?1:2;
 button.disabled=!balance;
 let level=i?i+2:1,sense=7+Math.floor(14*(level-1)/10)+3*Math.floor(level/5);
 let added=Math.floor((balance*(500-2*sense)+5000)/10000);
 let payment=20+Number(price.value)*(15*cost+(mill.checked&&i>=4?5:0));
 if(balance){fee+=added;count+=cost;balance=Math.max(0,balance+added-payment);if(!balance)clear=t;}
 button.innerHTML=t+'<small>'+(button.disabled?'结清':cost+' 单')+'</small>';
 button.setAttribute('aria-pressed',!!choices[i]);button.title=t+'后余 '+balance+' 时';
 bars+='<div style="height:'+Math.max(1,balance/57)+'%" title="'+button.title+'"></div>'
 });
 plot.innerHTML=bars;
 document.querySelector('#sum').innerHTML='<b>'+(clear?clear+'还清了':'雨水还欠 '+balance.toLocaleString('en-US')+' 时')+'</b><br>共做 '+count+' 单　·　累计利息 '+fee.toLocaleString('en-US')+' 时'
}
function preset(which){choices=seasons.map((s,i)=>which==='rest'||(which==='story'&&[0,4,7,10,13,16].includes(i)));tally()}
seasons.forEach((s,i)=>{let b=document.createElement('button');b.onclick=()=>{choices[i]=!choices[i];tally()};jobs.appendChild(b)});
document.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>preset(b.dataset.path));mill.onchange=price.oninput=tally;preset('story')
</script></html>`
fs.writeFileSync('岁时纪·设定集.html',template)
