const $ = selector => document.querySelector(selector)
const pages = [...document.querySelectorAll('section')]
const screenBox = $('.screen')
const menu = $('#menu'), list = $('#list')

// Lettering drawn on a nine-row pixel grid.
const glyphs = {
 G:[30,51,48,48,55,51,51,51,30],V:[51,51,51,51,51,30,30,12,12],
 l:[3,3,3,3,3,3,3,3,3],i:[3,0,3,3,3,3,3,3,3],
 a:[0,0,30,3,31,51,51,55,29],u:[0,0,51,51,51,51,51,55,29],
 t:[12,12,63,12,12,12,12,12,7],o:[0,0,30,51,51,51,51,51,30],
 n:[0,0,46,51,51,51,51,51,51],e:[0,0,30,51,51,63,48,51,30],
 r:[0,0,55,59,48,48,48,48,48]
}
let offset=0, path=''
for(const char of $('h1').textContent){
 if(char===' '){offset+=4;continue}
 const size='il'.includes(char)?2:6
 glyphs[char].forEach((row,y)=>{
  for(let x=0;x<size;x++)if(row & (1<<(size-1-x)))path+='M'+(offset+x)+' '+y+'h1v1h-1Z'
 })
 offset+=size+1
}
$('h1').setAttribute('aria-label','Glauton Vieira')
$('h1').innerHTML='<svg aria-hidden="true" viewBox="0 0 '+(offset-1)+' 9" shape-rendering="crispEdges"><path fill="currentColor" d="'+path+'"/></svg>'

const rows=['esc 1 2 3 4 5 6 7 8 9 0 - + ⌫','tab Q W E R T Y U I O P [ ] \\','caps A S D F G H J K L ; : enter','shift Z X C V B N M , . / ↑ shift','ctrl alt ◆ _ alt fn ← ↓ →']
rows.forEach(line=>{
 const row=document.createElement('div')
 row.className='row'
 line.split(' ').forEach(k=>{
  const key=document.createElement(k==='enter'?'button':'div')
  if(k==='enter'){
   key.title='Go to the next screen'
   key.setAttribute('aria-label','Enter • next screen')
   key.onclick=()=>$('#forward').click()
  }else key.setAttribute('aria-hidden','true')
  key.className='key '+(['esc','enter'].includes(k)?'orange':k.length>1||'⌫◆'.includes(k)?'grey':'')
  const cap=document.createElement('span')
  cap.textContent=k==='_'?'':k
  key.append(cap,document.createElement('i'))
  key.style.flex=k==='_'?7:k==='enter'||k==='shift'?2:k.length>1||k==='⌫'?1.48:1
  row.append(key)
 })
 $('.keybed').append(row)
})

// Horizontal slices of the keyboard case and mouse shell, in desk units.
function layer(parent,height,width,depth,offset,color){
 const face=document.createElement('div')
 face.className='shell'
 face.style.cssText='width:'+width+'%;height:'+depth+'%;transform:translate3d(-50%,calc(-50% + '+offset+'cqw),'+height+'cqw);background-color:'+color
 parent.append(face)
}
// On small screens the in-between slices are thinner than a pixel.
const stride=matchMedia('(max-width: 900px), (max-height: 520px)').matches?2:1
const boardShell=$('.board'), mouseShell=$('.mouse')
for(let i=0;i<=16;i+=stride){
 const bevel=Math.max(0,3-i,i-13)
 layer(boardShell,i*.12,100-bevel*.31,100-bevel*.85,0,
  i===4?'#736352':i<4?'#a28c72':'hsl(38 32% '+(59+i*1.45)+'%)')
}
for(let i=0;i<=48;i+=stride){
 const t=i/48
 const contour=Math.sqrt(1-Math.pow(t,4.4))
 const base=Math.min(1,.92+i*.015)
 const width=base*(.23+.77*contour)
 const depth=base*(.18+.82*contour)
 const color=i===9||i===10?'#70604e':'hsl(39 '+(27+32*t)+'% '+(56+37*t)+'%)'
 layer(mouseShell,i*.1,100*width,100*depth,0.55*t*t,color)
}

function landscape(){
 const canvas=$('.screen>canvas'), w=360,h=Math.round(w*screenBox.clientHeight/screenBox.clientWidth)
 if(canvas.width===w&&canvas.height===h)return
 canvas.width=w
 canvas.height=h
 const ctx=canvas.getContext('2d')
 function box(x,y,width,height,color){
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),width,height)
 }
 let seed=17
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function cloud(x,y,s){
  for(let i=0;i<52;i++){
   const top=Math.round(Math.max(0,...[ [7,5],[18,10],[27,15],[39,8],[46,4] ].map(([a,r])=>Math.sqrt(Math.max(0,r*r-(i-a)**2))))/2)*2
   box(x+i*s,y-top*s,s,top*s+2,'#e2f6ff')
   box(x+i*s,y-top*s,s,Math.max(0,top*s-2),'#fffdf2')
  }
 }
 cloud(-21,50,1);cloud(202,48,1);cloud(330,69,2);cloud(184,h-44,1);cloud(-40,h-54,2)
 // Snow-capped Rockies, matching the portrait.
 const peaks=[[28,58,52],[96,64,48],[192,82,62],[246,66,50],[304,78,56],[352,62,46]]
 for(let x=0;x<w;x+=2){
  const [top,peak]=peaks.map(p=>[p[1]*(1-Math.abs(x-p[0])/p[2]),p]).sort((a,b)=>b[0]-a[0])[0]
  if(top<=0)continue
  const y=h-Math.round((top+rand()*3)/2)*2
  const light=x<peak[0]
  box(x,y,2,70,light?'#86aed0':'#6590b8')
  const snow=Math.round((top-peak[1]*.62+(x/2%3)*3)/2)*2
  if(snow>0)box(x,y,2,snow,light?'#ffffff':'#d8ecfa')
 }
 for(let j=0;j<3;j++){
  for(let x=0;x<w;x++){
   const y=h-[40,29,17][j]+Math.round((Math.sin(x*.043+j*4)*6+Math.sin(x*.092+j)*3+Math.sin(x*.019)*6)/2)*2
   const c=['#78b9dc','#49999c','#519c56'][j]
   box(x,y,1,70,c)
   if(j===1&&rand()<.17){
    for(let l=0;l<5;l++)box(x-l/2,y-9+l*2,l+1,3,c)
   }
   if(j===2){
    box(x,y,1,4+Math.floor(rand()*3),'#a6d853')
    box(x,y+5,1,4+Math.floor(rand()*3),'#77bf4c')
    if(rand()<.1)box(x,y+7,2,2,rand()<.5?'#ffdd63':'#ffffef')
   }
  }
 }
 for(const [x,s] of [[4,2],[15,1],[344,1],[356,2],[238,1]]){
  box(x-1,h-24,3,22,'#285968')
  for(let i=0;i<15;i++){
   const r=Math.floor(i/3)+i%4
   box(x-r*s,h-(24-i)*s,(r*2+1)*s,s,'#236472')
   box(x-r*s,h-(24-i)*s,r*s,s,'#34846e')
  }
 }
}
new ResizeObserver(landscape).observe(screenBox)

let index=0, audioContext
const sound=$('#sound')
function beep(){
 if(sound.ariaPressed!=='true')return
 const osc=audioContext.createOscillator(), gain=audioContext.createGain()
 osc.type='square'
 osc.frequency.value=330+index*40
 gain.gain.value=.035
 gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+.14)
 osc.connect(gain).connect(audioContext.destination)
 osc.start();osc.stop(audioContext.currentTime+.15)
}
sound.onclick=()=>{
 if(!audioContext)audioContext=new AudioContext()
 sound.ariaPressed=String(sound.ariaPressed!=='true')
 sound.querySelector('path+path').setAttribute('d',sound.ariaPressed==='true'?'M14 6q4 4 0 8M17 3q7 7 0 14':'M14 7l6 6m0-6-6 6')
 beep()
}
function toggle(open){
 list.hidden=!open
 menu.ariaExpanded=String(open)
 if(open)list.children[index].focus()
}
menu.onclick=()=>toggle(list.hidden)
pages.forEach((page,i)=>{
 const item=document.createElement('button')
 item.textContent='0'+(i+1)+'  '+page.dataset.name
 item.onclick=()=>{show(i);menu.focus()}
 list.append(item)
})
document.addEventListener('click',e=>{
 if(!menu.contains(e.target)&&!list.contains(e.target))toggle(false)
})
function show(i){
 if(!$('#shade').hidden)return
 if(!$('#desktop').hidden)setDesktop(false)
 toggle(false)
 if(i<0||i>=pages.length)return
 if(index!==i)beep()
 index=i
 pages.forEach((p,j)=>{
  p.hidden=j!==index
  list.children[j].toggleAttribute('aria-current',j===index)
 })
 list.children[i].setAttribute('aria-current','page')
 pages[i].scrollTop=0
 screenBox.classList.toggle('inner',i!==0)
 $('.pager b').textContent='0'+(i+1)+' / 0'+pages.length
 $('.pager b').setAttribute('aria-label',pages[i].dataset.name)
 labelNext()
}
// A page with data-more keeps the button on "scroll" until its end is in view.
function labelNext(){
 const page=pages[index]
 $('#next').innerHTML=page.dataset.more&&canScroll(1)?'↓ '+page.dataset.more:
  index===pages.length-1?'↑ Home':index?pages[index+1].dataset.name+' →':'<span>↓</span> Scroll to explore'
}
function scrollPage(amount){
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 pages[index].scrollBy({top:pages[index].clientHeight*amount,behavior:calm?'auto':'smooth'})
}
for(const page of pages){
 if(!page.dataset.more)continue
 page.addEventListener('scroll',labelNext,{passive:true})
 new ResizeObserver(labelNext).observe(page)
}
const pageNamed=name=>pages.findIndex(page=>page.dataset.name===name)
show(0)
$('#home').onclick=()=>show(0)
$('#prev').onclick=()=>show((index+pages.length-1)%pages.length)
$('#forward').onclick=()=>show((index+1)%pages.length)
$('#next').onclick=()=>{
 if(pages[index].dataset.more&&canScroll(1))scrollPage(.85)
 else $('#forward').click()
}
document.addEventListener('keydown',e=>{
 if(!$('#shade').hidden)return
 if(angle && e.key==='Escape'){rotateTo(0);return}
 if(Math.abs(angle)>=90||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select'))return
 if(!list.hidden){
  if(e.key==="Escape"){e.preventDefault();toggle(false);menu.focus()}
  else if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault()
   const j=[...list.children].indexOf(document.activeElement)
   list.children[(j+(e.key==='ArrowDown'?1:pages.length-1))%pages.length].focus()
  }else if(e.key==="Tab"){toggle(false);menu.focus()}
  return
 }
 const dir={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key]
 if(dir&&canScroll(dir)){
  e.preventDefault()
  scrollPage(dir*(e.key.startsWith('Page')?.85:.45))
  return
 }
 const target={ArrowDown:index+1,ArrowRight:index+1,PageDown:index+1,ArrowUp:index-1,ArrowLeft:index-1,PageUp:index-1,Home:0,End:pages.length-1}[e.key]
 if(target!==undefined){e.preventDefault();show(target)}
})
function canScroll(dir){
 if(index===0)return false
 const p=pages[index]
 return dir>0?p.scrollTop+p.clientHeight<p.scrollHeight-1:p.scrollTop>1
}
// One wheel gesture either scrolls the page or changes screen, never both.
let last=0,total=0,gesture=''
window.addEventListener('wheel',e=>{
 if(!$('#shade').hidden||Math.abs(angle)>=90||e.ctrlKey||!list.hidden||!e.deltaY)return
 const now=performance.now()
 if(now-last>160){total=0;gesture=''}
 last=now
 if(gesture!=='turn'&&canScroll(e.deltaY)&&pages[index].contains(e.target)){gesture='scroll';return}
 e.preventDefault()
 if(gesture)return
 total+=e.deltaY*(e.deltaMode?30:1)
 if(Math.abs(total)>=35){gesture='turn';show(index+Math.sign(total))}
},{passive:false})
let start,scrollable
window.addEventListener('touchstart',e=>{
 start=list.hidden&&$('#shade').hidden&&e.target.closest('.screen')&&!e.target.closest('input,select,.shortcut')&&e.touches.length===1?e.touches[0]:null
 if(start)scrollable=[canScroll(-1),canScroll(1)]
})
window.addEventListener('touchend',e=>{
 if(!start||!$('#shade').hidden||!list.hidden||e.changedTouches.length!==1)return
 const end=e.changedTouches[0],x=start.clientX-end.clientX,y=start.clientY-end.clientY
 if(Math.abs(x)>Math.abs(y)&&Math.abs(x)>50)show(index+Math.sign(x))
 else if(Math.abs(y)>45&&!scrollable[+(y>0)])show(index+Math.sign(y))
})
const mailto=$('#emailLink').href
const calc=$('#calc')
calc.onsubmit=e=>e.preventDefault()
const money = new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'})
const numbers = [...calc.querySelectorAll('[type=number]')]
const explain = $('output span'), revenue = $('output strong')
function calculate(){
 const [contacts,percent,price]=numbers.map(field=>field.valueAsNumber)
 if(!calc.checkValidity()){
  explain.textContent='Check the fields. Use zero or positive values, and a percentage up to 100%.'
  revenue.textContent=''
  return
 }
 const sales=contacts*percent/100
 const quantity=sales.toLocaleString('en-CA',{maximumFractionDigits:4})
 explain.textContent=percent+'% of '+contacts+(contacts===1?' inquiry':' inquiries')+' → '+quantity+(sales===1?' sale':' sales')+' × '+money.format(price)
 revenue.textContent=money.format(sales*price)+' / month'
}
numbers.forEach(field=>{
 const slider=field.nextElementSibling
 const limit=Number(slider.max)
 function sync(){
  if(field.validity.valid){
   slider.max=Math.max(limit,field.valueAsNumber)
   slider.value=field.value
  }
  calculate()
 }
 slider.oninput=()=>{field.value=slider.value;calculate()}
 field.oninput=sync
 sync()
})
$('#brief').onsubmit=e=>{
 e.preventDefault()
 const lines=['Hi Glauton! I would like a quote for a website.','']
 for(const [label,value] of new FormData(e.target)){
  if(value.trim())lines.push(label+': '+value.trim())
 }
 const text=lines.join('\n')
 $('#draft textarea').value=text
 $('#send').href=mailto+'?subject='+encodeURIComponent('Website quote request')+'&body='+encodeURIComponent(text)
 openApp('mail','Email Glauton',e.target.querySelector('button'),true)
}

const station=$('.station'), scene=$('.scene'), mouse=$('.mouse'), rotate=$('#rotate')
const mainFace=$('main'),enterKey=$('.board button'),cable=$('.cord path')
let angle=0, dx=0, dy=0, drag=null
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
function rotateTo(degrees){
 angle=clamp(degrees,-180,180)
 const tilt=Math.abs(Math.sin(angle*Math.PI/180))
 // Updating only the outer matrix avoids invalidating hundreds of child faces.
 scene.style.transform='translateY('+2.8*tilt+'cqw) scale('+(1-.28*tilt)+') matrix3d(1,0,0,0,0,1,0,0,0,.45,1,0,0,0,0,1) rotateY('+angle+'deg)'
 const rear=Math.abs(angle)>=90
 if(mainFace.inert!==rear){
  mainFace.inert=rear
  enterKey.disabled=rear
 }
 const label=angle?'↶ Back to front':'↔ Rotate scene'
 if(rotate.textContent!==label)rotate.textContent=label
}
rotate.onclick=()=>rotateTo(angle?0:180)
function moveMouse(x,y){
 dx=clamp(x,-3,5)
 dy=clamp(y,-2,2.5)
 mouse.style.transform='translate3d('+dx+'cqw,0,'+(20+dy*2)+'cqw) rotateX(90deg) rotateZ(-7deg)'
 cable.setAttribute('d','M540 34 C700 72 955 -13 '+(835+dx*10)+' '+(127+dy*10.53)+' M380 115 Q380 65 480 34')
}
document.addEventListener('pointerdown',e=>{
 if(!$('#shade').hidden||!e.isPrimary||e.button!==0||drag)return
 const moving=mouse.contains(e.target)
 if(!moving && e.target.closest('button,main,.board,input,select'))return
 const surface=moving?mouse:document.body
 surface.setPointerCapture(e.pointerId)
 drag={unit:station.clientWidth/100,id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,angle,moving}
 document.body.classList.add('dragging')
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 drag.latest=e
 if(!drag.frame)drag.frame=requestAnimationFrame(renderDrag)
})
function renderDrag(){
 const e=drag.latest
 drag.frame=0
 const x=e.clientX-drag.x,y=e.clientY-drag.y
 const unit=drag.unit
 if(drag.moving){
  // Project the gesture back onto the desk axes after a rotation.
  const radians=drag.angle*Math.PI/180
  const scale=unit*(1-.28*Math.abs(Math.sin(radians)))
  const along=x/scale, depth=y/(scale*.45)
  moveMouse(drag.dx+along*Math.cos(radians)-depth*Math.sin(radians),
   drag.dy+(along*Math.sin(radians)+depth*Math.cos(radians))/2)
 }
 else if(Math.abs(x)>3)rotateTo(drag.angle+x/unit*3.6)
}
document.addEventListener('lostpointercapture',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(drag.frame){
  cancelAnimationFrame(drag.frame)
  renderDrag()
 }
 document.body.classList.remove('dragging')
 if(!drag.moving){
  const a=Math.abs(angle)
  if(a<12)rotateTo(0)
  else if(a>169)rotateTo(Math.sign(angle)*180)
 }
 drag=null
})
