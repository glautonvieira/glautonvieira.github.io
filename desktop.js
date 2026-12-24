const desktop = $('#desktop'), desktopBtn = $('#desktopBtn')
const shade = $('#shade'), panel = $('#window')
const folderIcon = '<path fill="#f7ac39" d="M2 6h2V4h7v2h10v2h1v12H2Z"/><path fill="#fff5c6" d="M5 8h14v6H5Z"/><path fill="#ffda61" d="M2 20v-9h10V9h10v11Z"/>'
const shortcuts = [
 ['projects',"Glauton's projects",folderIcon+'<path d="m10 13-2 2 2 2m4-4 2 2-2 2"/>'],
 ['process','How I work',folderIcon+'<path d="M7 14h10M7 17h7"/>'],
 ['pdf','Download résumé','<path fill="white" d="M5 2h10l4 4v16H5Z"/><path fill="#ff7651" d="M2 9h20v10H2Z"/><path stroke="white" d="M12 11v6m-3-3 3 3 3-3"/>'],
 ['mail','Email Glauton','<path fill="#fff5db" d="M2 5h20v15H2Z"/><path d="m2 20 8-9m12 9-8-9"/><path fill="#ffb663" d="m2 5 10 9L22 5Z"/>'],
 ['paint','Paint','<path fill="#fff4c8" d="M2 9h2V5h4V3h9v2h4v4h1v6h-3v2h-6v5H7v-2H4v-4H2Z"/><path fill="#ff6949" d="M6 8h4v4H6Z"/><path fill="#60c368" d="M13 6h4v4h-4Z"/><path fill="#659cfe" d="M6 14h4v4H6Z"/><path fill="#e58a4e" d="m12 21 8-10 2 2-8 9Z"/>'],
 ['chat','MSN','<path fill="#78aaff" d="M12 20v-7h2v-2h6v2h2v7Z"/><path fill="#78aaff" d="M14 4h6v6h-6Z"/><path fill="#84e586" d="M2 21v-7h2v-2h8v2h2v7Z"/><path fill="#84e586" d="M5 4h6v7H5Z"/>'],
 ['game','Freedoom','<path fill="#ed603f" d="M6 3h12v3h3v12h-3v3H6v-3H3V6h3Z"/><path fill="#fff5cb" d="M8 7h8v2h2v6h-2v2H8v-2H6V9h2Z"/><path stroke-width="2" d="M12 0v9m0 6v9M0 12h9m6 0h9m-13 0h2"/>'],
 ['estimate','Potential revenue','<path fill="#87dcca" d="M4 2h16v20H4Z"/><path fill="#fffada" d="M7 5h10v4H7Z"/><path stroke-width="2" d="M7 13h2m2 0h2m2 0h2M7 17h2m2 0h2m2 0h2"/>']
]
function setDesktop(on){
 toggle(false)
 desktop.hidden=!on
 $('.pages').hidden=on
 screenBox.classList.toggle('inner',!on&&index!==0)
 desktopBtn.ariaExpanded=String(on)
 desktopBtn.lastChild.textContent=on?'Back to site':'Desktop'
 if(on)desktop.firstChild.focus()
}
desktopBtn.onclick=()=>setDesktop(desktop.hidden)

let returnFocus
const backgroundUI = [$('.desk'),rotate,$('header'),list,$('.pages'),desktop,$('footer')]
function openApp(id,title,origin,draft=false){
 toggle(false)
 returnFocus=origin
 const isFolder=id==='projects'||id==='process'
 const target=isFolder?'folder':id
 for(const child of $('#contents').children)child.hidden=child.id!==target
 if(isFolder){
  const section=pages[pageNamed(id==='projects'?'Projects':'How I work')].cloneNode(true)
  section.hidden=false
  $('#folder').replaceChildren(section)
  watchFilms(section)
 }
 $('#draft').hidden=!draft
 $('#compose').hidden=draft
 $('#mailIntro').textContent=draft?'Your request is ready. Send it from your email app, or copy the text.':'Answer four quick questions and I will have what I need to reply with next steps.'
 $('#copy').textContent='Copy request'
 $('#caption').textContent=title
 panel.dataset.app=target
 backgroundUI.forEach(el=>el.inert=true)
 shade.hidden=false
 $('#closeWindow').focus({preventScroll:true})
 $('#contents').scrollTop=0
 if(id==='chat')nudge()
 if(id==='game'){
  const frame=document.createElement('iframe')
  frame.title='Freedoom Phase 1 • Esc to close'
  frame.src='game/play.html'
  $('#game').replaceChildren(frame)
  frame.focus()
 }
}
function closeApp(){
 if(panel.dataset.app==='game'){
  const frame=$('#game iframe')
  if(frame && frame.contentDocument && frame.contentDocument.exitPointerLock)frame.contentDocument.exitPointerLock()
  $('#game').replaceChildren()
 }
 shade.hidden=true
 backgroundUI.forEach(el=>el.inert=false)
 returnFocus.focus({preventScroll:true})
}
$('#closeWindow').onclick=closeApp
shade.onclick=e=>{if(e.target===shade)closeApp()}
document.addEventListener('keydown',e=>{
 if(shade.hidden){
  if(!e.defaultPrevented&&e.key==="Escape"&&!desktop.hidden&&list.hidden&&!angle){
   setDesktop(false)
   desktopBtn.focus()
  }
  return
 }
 if(e.key==='Escape'){e.preventDefault();closeApp()}
 if(e.key==='Tab'){
  const focusable=[...panel.querySelectorAll('button,a,textarea,canvas,iframe')].filter(el=>el.getClientRects().length)
  const next=focusable.indexOf(document.activeElement)+(e.shiftKey?-1:1)
  e.preventDefault()
  focusable[(next+focusable.length)%focusable.length].focus()
 }
})
$('#compose').onclick=()=>{
 closeApp()
 show(pageNamed('Contact'))
 $('#brief select').focus()
}
$('#copy').onclick=async()=>{
 const text=$('#draft textarea')
 try{await navigator.clipboard.writeText(text.value);$('#copy').textContent='Copied'}
 catch{text.select();$('#copy').textContent='Select and copy the text'}
}
function nudge(){
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  panel.animate([{translate:'0'},{translate:'-6px 2px'},{translate:'6px -2px'},{translate:'0'}],{duration:120,iterations:3})
 beep()
}
$('#nudge').onclick=nudge

for(const [id,label,svg] of shortcuts){
 const icon=document.createElement(id==='pdf'?'a':'button')
 icon.className='shortcut'
 icon.dataset.id=id
 icon.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3">'+svg+'</svg><span>'+label+'</span>'
 if(id==='pdf'){
  icon.href='resume-glauton-vieira-en.pdf'
  icon.download='resume-glauton-vieira-en.pdf'
  icon.title="Glauton's résumé and projects as a PDF"
 }
 icon.draggable=false
 desktop.append(icon)
 let action, moved=false, x=0,y=0
 icon.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  moved=false
  action={width:icon.offsetWidth,height:icon.offsetHeight,x:e.clientX,y:e.clientY,ox:x,oy:y,id:e.pointerId}
  icon.setPointerCapture(e.pointerId)
 }
 icon.onpointermove=e=>{
  if(!action||action.id!==e.pointerId)return
  const dx=e.clientX-action.x,dy=e.clientY-action.y
  if(!moved&&Math.hypot(dx,dy)<6)return
  moved=true
  icon.classList.add('moving')
  x=clamp(action.ox+dx/action.width*100,-22,22)
  y=clamp(action.oy+dy/action.height*100,-16,16)
  icon.style.translate=x+'% '+y+'%'
 }
 icon.onlostpointercapture=()=>{action=null;icon.classList.remove('moving')}
 icon.onclick=e=>{
  if(moved&&e.detail){e.preventDefault();return}
  if(id==='estimate'){show(pageNamed('Potential revenue'));$('#leads').focus()}
  else if(id!=='pdf')openApp(id,label,icon)
 }
}

const paper=$('#paper'), ink=paper.getContext('2d')
let color='#122945',stroke=null
const colors={Blue:'#122945',Red:'#df4233',Yellow:'#f7be23',Green:'#239660','Sky blue':'#248aec',Purple:'#9c42ba'}
function choose(button,value){
 color=value
 for(const item of $('#tools').querySelectorAll('[aria-pressed]'))item.ariaPressed=String(item===button)
}
for(const [name,value] of Object.entries(colors)){
 const swatch=document.createElement('button')
 swatch.className='swatch'
 swatch.style.background=value
 swatch.title=name
 swatch.setAttribute('aria-label',name)
 swatch.ariaPressed=String(color===value)
 swatch.onclick=()=>choose(swatch,value)
 $('#tools').insertBefore(swatch,$('#erase'))
}
$('#erase').onclick=()=>choose($('#erase'),'#ffffff')
$('#clear').onclick=()=>ink.clearRect(0,0,paper.width,paper.height)
function draw(e){
 const bounds=paper.getBoundingClientRect()
 const x=(e.clientX-bounds.left)*paper.width/bounds.width
 const y=(e.clientY-bounds.top)*paper.height/bounds.height
 line(stroke?stroke.x:x,stroke?stroke.y:y,x,y)
 stroke={id:e.pointerId,x,y}
}
function line(fromX,fromY,x,y){
 ink.strokeStyle=color
 ink.lineWidth=color==='#ffffff'?34:7
 ink.lineCap='round'
 ink.beginPath()
 ink.moveTo(fromX,fromY)
 ink.lineTo(x,y)
 ink.stroke()
}
paper.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 paper.setPointerCapture(e.pointerId)
 draw(e)
}
paper.onpointermove=e=>{if(stroke&&stroke.id===e.pointerId)draw(e)}
paper.onlostpointercapture=()=>stroke=null

// Virtual cursor for drawing without a mouse.
const marker=$('#easel i')
let penDown=false, penX=480, penY=180
paper.onblur=()=>{penDown=false;marker.style.background='transparent'}
paper.onkeydown=e=>{
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(!delta&&e.key!==' ')return
 e.preventDefault()
 if(stroke)return
 if(!delta){
  if(e.repeat)return
  penDown=!penDown
  marker.style.background=penDown?'#ff925a':'transparent'
 }
 const oldX=penX,oldY=penY
 if(delta){
  penX=clamp(penX+delta[0]*8,0,paper.width)
  penY=clamp(penY+delta[1]*8,0,paper.height)
 }
 marker.style.left=100*penX/paper.width+'%'
 marker.style.top=100*penY/paper.height+'%'
 if(penDown)line(oldX,oldY,penX,penY)
}
