// SPDX-License-Identifier: GPL-2.0-only
// Adapted in 2026: English messages; loads only the compressed IWAD.
const canvas=document.querySelector('canvas')
const message=document.querySelector('#status')
function fail(reason){
 console.error(reason)
 message.hidden=false
 message.textContent='Freedoom could not start. Close this window and try again.'
}
window.addEventListener('error',e=>fail(e.message))
window.addEventListener('unhandledrejection',e=>fail(e.reason))
const inputs=new Map()
const releases=new Map()
function key(code,down){
 code=({ArrowUp:'KeyW',ArrowDown:'KeyS'})[code]||code
 const keys={ArrowLeft:37,ArrowRight:39,KeyW:87,KeyS:83,Space:32,ControlLeft:17}
 canvas.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{
  key:code.startsWith('Key')?code.slice(-1).toLowerCase():code==='Space'?' ':code==='ControlLeft'?'Control':code,code,
  keyCode:keys[code],which:keys[code],bubbles:true,cancelable:true
 }))
}
for(const type of ['keydown','keyup']){
 window.addEventListener(type,e=>{
  if(e.code!=='ArrowUp'&&e.code!=='ArrowDown')return
  e.stopImmediatePropagation()
  e.preventDefault()
  key(e.code,type==='keydown')
 },true)
}
canvas.dataset.key='ControlLeft'
for(const button of document.querySelectorAll('button,canvas')){
 button.onpointerdown=e=>{
  e.preventDefault()
  canvas.focus()
  if(e.pointerType==='mouse'&&!document.pointerLockElement)button.setPointerCapture(e.pointerId)
  clearTimeout(releases.get(button.dataset.key))
  inputs.set(e.pointerId,button.dataset.key)
  key(button.dataset.key,true)
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
  const code=inputs.get(e.pointerId)
  if(!code)return
  inputs.delete(e.pointerId)
  // The engine reads input once per tick, so even a quick tap must last one tick.
  if(code==='ControlLeft'||code==='Space'){
   releases.set(code,setTimeout(()=>key(code,false),85))
  }else key(code,false)
 }
}
window.addEventListener('blur',()=>{
 for(const code of inputs.values())key(code,false)
 inputs.clear()
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'||e.key==='Tab'){
  e.stopImmediatePropagation()
  e.preventDefault()
  if(e.key==='Escape')parent.closeApp()
  else parent.document.getElementById('closeWindow').focus()
 }
},true)
var Module={
 canvas,elementPointerLock:false,
 arguments:['-iwad','freedoom1.wad','-warp','1','1','-skill','2','-width','800','-height','450','-nomusic','-nomouse'],
 onAbort:fail,
 hideConsole(){message.hidden=true;canvas.focus()},
 softExit(){parent.closeApp()},
 printErr:console.warn
}
async function boot(){
 if(!('DecompressionStream' in window))throw Error('This browser cannot unpack the game')
 const packed=await fetch('freedoom1.wad.gz')
 if(!packed.ok)throw Error('IWAD '+packed.status)
 const stream=packed.headers.get('Content-Encoding')==='gzip'
  ?packed.body:packed.body.pipeThrough(new DecompressionStream('gzip'))
 const response=new Response(stream)
 const wad=new Uint8Array(await response.arrayBuffer())
 if(wad.length!==28795076)throw Error('Incomplete IWAD')
 Module.onRuntimeInitialized=()=>{
  Module.FS_createDataFile('/','freedoom1.wad',wad,true,false,true)
 }
 const script=document.createElement('script')
 script.src='index.js'
 script.onerror=()=>fail('Dwasm')
 document.body.append(script)
}
boot().catch(fail)
