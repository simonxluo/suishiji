'use strict'
const $ = selector => document.querySelector(selector)
const art = [
  [18,'阿荠 · 谷雨','人物'], [27,'玄夷 · 谷仓','岁龙'], [19,'白霜 · 处暑','人物'],
  [24,'云泽村 · 水路','场景'], [25,'谷雨 · 石桥','场景'], [42,'秋分 · 石梁渡','动作'],
  [31,'阿荠 · 山路','人物',.563], [20,'阿荠 · 出山前夜','人物',.563],
  [12,'阿荠 · 转面','人物',1.5], [14,'阿荠 · 表情','人物',2.2],
  [16,'阿荠 · 药篓与衣装','器物',1.5], [17,'白霜 · 无火灯与佩剑','器物',1.5],
  [11,'白霜 · 渡口','人物',.563], [32,'白霜 · 侧面','人物',.563], [21,'白霜 · 船头','人物',.563],
  [13,'白霜 · 正背面','人物',1.5], [15,'白霜 · 表情','人物',2],
  [22,'记岁人 · 弹墨','人物',.558], [44,'记岁人与玄夷','人物',.563],
  [26,'同行','人物'], [28,'账簿','人物'], [29,'异途','人物'],
  [23,'玄夷 · 竹筛','岁龙',1.5], [33,'玄夷 · 三龄','岁龙',2],
  [38,'补岁龙 · 初醒','岁龙'], [30,'补岁龙 · 破壳','岁龙',1.5], [34,'补岁龙 · 五阶段','岁龙',3],
  [35,'温九 · 竹简','人物'], [36,'韩铁衣 · 铁索','人物'], [39,'邵平川 · 水尺','人物'],
  [40,'陆行舟 · 撑篙','人物'], [41,'徐砺 · 锉铁','人物'], [43,'石梁渡 · 桥面','场景'],
  [45,'记岁人 · 动作分解','动作',4/3], [46,'韩铁衣 · 动作分解','动作',4/3], [47,'玄夷与渡船','器物']
].map(([id,name,group,ratio=16/9])=>({id:'art-'+id,name,group,ratio,src:'art/'+id+'.webp'}))
const films = [
  ['ink','记岁人 · 弹墨'], ['willow','阿荠 · 系柳'], ['lantern','白霜 · 提灯'],
  ['dream','玄夷 · 听梦'], ['hatch','补岁龙 · 破壳'], ['shell','补岁龙 · 初鸣'],
  ['rain','温九 · 展简'], ['chain','韩铁衣 · 收索'], ['reed','陆行舟 · 撑篙'],
  ['water','邵平川 · 量水'], ['file','徐砺 · 锉铁'], ['forge','阿石 · 试锤'],
  ['ledger','阿婆 · 记账'], ['calendar','顾青简 · 读历'], ['pearl','裴无咎 · 裂珠'], ['abacus','金算盘 · 拨珠']
].map(([key,name])=>({id:key==='calendar'?'master':key,name,src:'portrait/'+key+'.webp',clip:'motion/'+key+'.mp4'}))
const picks = ids => ids.map(n=>art.find(a=>a.id==='art-'+n))
const wide=picks([25,19,27,42,18,24]), tall=picks([44,11,31,22,20,21])
const cover = $('.cover'), dialog = $('dialog'), stage = $('.stage'), zoom = $('#zoom')
const audio = $('audio'), music = $('#music'), mobile = matchMedia('(max-width:650px) and (orientation:portrait)')
const pad = n => String(n).padStart(2,'0')
const wrap = (index,list) => (index+list.length)%list.length
let selection=art, slide=0, list=[], pos=0, autoplay=false, noticeTimer

function notify(msg){
  $('#notice').textContent=msg
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('#notice').textContent='',3500)
}
music.onclick=()=>audio.paused ? audio.play().catch(()=>notify('配乐暂时无法播放')) : audio.pause()
for(const event of ['play','pause','error']) audio.addEventListener(event,()=>music.setAttribute('aria-pressed',String(!audio.paused)))

let featured=mobile.matches?tall:wide
mobile.addEventListener('change',()=>{
  featured=mobile.matches?tall:wide
  feature(0)
})
function feature(delta){
  slide=wrap(slide+delta,featured)
  const item=featured[slide]
  const picture=document.createElement('picture')
  const img=new Image()
  img.alt=item.name
  if(slide)img.style.objectPosition=mobile.matches?"50% 0%":"50% 35%"
  picture.append(img)
  img.src=item.src
  img.onerror=()=>notify('原画加载失败，请重新选择')
  cover.replaceChildren(picture)
  $('.num').textContent=pad(slide+1)
  $('.track').style.setProperty('--progress',(slide+1)/featured.length)
  $('#enlarge span').textContent=item.id==='art-20'?'出山前夜':item.name
}
$('.total').textContent=pad(featured.length)
$('#featured .prev').onclick=()=>feature(-1)
$('#featured .next').onclick=()=>feature(1)
cover.onclick=$('#enlarge').onclick=()=>openWork(featured,slide)
if(mobile.matches)$('#enlarge span').textContent=featured[0].name

function card(item,index,collection){
  const b=document.createElement('button')
  b.id=item.id
  b.className='tile'
  const frame=document.createElement('span'), img=new Image()
  frame.className='frame'
  frame.style.aspectRatio=item.ratio||16/9
  img.alt=''
  img.loading='lazy'
  img.decoding='async'
  const thumbnail=item.clip ? (item.id!=='hatch' && item.src.replace('.webp','-s.webp')) :
    (Number(item.id.slice(4))<43 && item.src.replace('.webp','s.webp'))
  img.src=thumbnail || item.src
  if(thumbnail && item.clip)img.srcset=thumbnail+' 336w, '+item.src+' 1300w'
  if(thumbnail && item.clip)img.sizes='(max-width:760px) 44vw, (max-width:1000px) 30vw, 22vw'
  frame.append(img)
  const label=document.createElement('span')
  label.className='label'
  label.textContent=item.name
  b.append(frame,label)
  if(item.clip){
    const play=document.createElement('i')
    play.setAttribute('aria-hidden','true')
    frame.append(play)
  }else b.style.setProperty('--ratio',item.ratio)
  b.onclick=()=>openWork(collection,index,true)
  return b
}
function filter(group){
  selection=group==='全部'?art:art.filter(a=>a.group===group)
  for(const btn of $('#filters').children) btn.setAttribute('aria-pressed',String(group===btn.textContent))
  $('#arthead small').textContent=selection.length+' 幅'
  $('.plates').replaceChildren(...selection.map(card))
}
for(const group of ['全部','人物','岁龙','场景','器物','动作']){
  const btn=document.createElement('button')
  btn.textContent=group
  btn.onclick=()=>filter(group)
  $('#filters').append(btn)
}
filter('全部')
$('.films').append(...films.map(card))
$('#cghead small').textContent=films.length+' 支'

function setZoom(on){
  stage.classList.toggle('zoomed',on)
  zoom.setAttribute('aria-pressed',String(on))
  zoom.setAttribute('aria-label',on?'还原尺寸':'放大原画')
  const img=stage.querySelector('img')
  if(img && !on)img.removeAttribute('style')
  if(img && on && img.naturalWidth){
    const scale=2.5*Math.min(stage.clientWidth/img.naturalWidth,stage.clientHeight/img.naturalHeight)
    img.style.width=Math.round(img.naturalWidth*scale)+'px'
    img.style.height=Math.round(img.naturalHeight*scale)+'px'
    stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2
    stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2
  }
}
function clearMedia(){
  const v=stage.querySelector('video')
  if(v){
    v.pause()
    v.removeAttribute('src')
    v.load()
  }
  stage.replaceChildren()
  setZoom(false)
}
function openWork(collection,index,play=false){
  list=collection
  pos=index
  autoplay=play
  if(!dialog.open){
    if(location.protocol!=='file:' && ![...films,...art].some(a=>a.id===location.hash.slice(1))){
      history.pushState({viewer:true},'','#'+collection[index].id)
    }
    dialog.showModal()
  }
  if(location.protocol!=='file:' && location.hash!=='#'+collection[index].id)history.replaceState(history.state,'','#'+collection[index].id)
  clearMedia()
  const item=list[pos]
  $('#caption').textContent=item.name
  $('#count').textContent=pad(pos+1)+' / '+pad(list.length)
  zoom.hidden=!!item.clip
  const media=document.createElement(item.clip?'video':'img')
  media.onerror=()=>{if(stage.contains(media))notify('加载失败，请稍后重试')}
  if(item.clip){
    audio.pause()
    media.controls=true
    media.playsInline=true
    media.loop=true
    media.poster=item.src
    media.preload='none'
    media.src=item.clip
    media.setAttribute('aria-label',item.name)
    media.onplay=()=>{autoplay=true}
  }else{
    media.onload=()=>{if(stage.contains(media) && stage.classList.contains('zoomed'))setZoom(true)}
    media.alt=item.name
    media.src=item.src
    media.onclick=()=>setZoom(!stage.classList.contains('zoomed'))
  }
  stage.append(media)
  if(item.clip && play) media.play().catch(()=>{})
}
function step(delta){openWork(list,wrap(pos+delta,list),autoplay)}
$('dialog .prev').onclick=()=>step(-1)
$('dialog .next').onclick=()=>step(1)
let returning=false
function closeWork(){
  if(returning)return
  if(history.state?.viewer){
    returning=true
    history.back()
    return
  }
  if(location.protocol!=='file:')history.replaceState(null,'',list===films?'#cg':'#art')
  dialog.close()
  clearMedia()
}
$('#close').onclick=closeWork
dialog.oncancel=e=>{e.preventDefault();closeWork()}
zoom.onclick=()=>setZoom(!stage.classList.contains('zoomed'))
stage.onclick=e=>{if(e.target===stage)closeWork()}
dialog.onkeydown=e=>{
  if(e.target.tagName==='VIDEO' || stage.classList.contains('zoomed'))return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    step(e.key==='ArrowLeft'?-1:1)
  }
}
function swipe(el,move){
  let start
  el.addEventListener('touchstart',e=>{
    start=e.touches.length===1 && !stage.classList.contains('zoomed') && e.target.tagName!=='VIDEO'?e.touches[0]:null
  },{passive:true})
  el.addEventListener('touchend',e=>{
    if(!start || window.visualViewport?.scale>1)return
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1)
    start=null
  },{passive:true})
}
swipe(cover,feature)
swipe(stage,step)
stage.addEventListener('wheel',e=>{
  if(stage.classList.contains('zoomed') && stage.scrollHeight===stage.clientHeight && !e.deltaX && !e.ctrlKey){
    stage.scrollLeft+=e.deltaY
  }
},{passive:true})
const anchors=[...document.querySelectorAll('nav a')]
function highlight(){
  const active=anchors.findLast(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.35)||anchors[0]
  for(const link of anchors){
    if(link===active)link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
}
function route(){
  const id=location.hash.slice(1)
  const target=({battle:'art-42',workshop:'art-45',cast:'cg',road:'art',world:'art-24',calendar:'art-33',start:'featured'})[id]||id
  returning=false
  if(dialog.open && !history.state?.viewer){
    dialog.close()
    clearMedia()
    return
  }
  const collection=films.some(f=>f.id===target)?films:art
  const index=collection.findIndex(item=>item.id===target)
  if(index>=0){
    if(!document.getElementById(target))filter('全部')
    if(!history.state?.viewer)document.getElementById(target).scrollIntoView({block:'center'})
    openWork(collection,index)
  }else if(target!==id)document.getElementById(target)?.scrollIntoView()
  highlight()
}
addEventListener('hashchange',route)
addEventListener('scroll',highlight,{passive:true})
addEventListener('resize',highlight)
route()
