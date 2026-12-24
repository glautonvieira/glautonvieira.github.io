// Project previews. One film plays at a time: the one under the pointer or focus,
// otherwise the ones in view take turns.
const films=new Map()
let playing=null, preferred=null
let filmsOff=matchMedia('(prefers-reduced-motion: reduce)').matches||!!navigator.connection?.saveData

const inView=()=>[...films.keys()].filter(film=>film.isConnected&&films.get(film)>=.6)
function play(film){
 if(playing!==film){
  if(playing){
   playing.pause()
   playing.closest('article').classList.remove('playing')
  }
  playing=film
 }
 if(!film)return
 film.closest('article').classList.add('playing')
 film.muted=true
 // Refused autoplay leaves the poster in place.
 film.play().catch(()=>{if(playing===film)film.closest('article').classList.remove('playing')})
}
function direct(){
 const visible=inView()
 if(filmsOff||document.hidden||!visible.length)return play(null)
 if(visible.includes(preferred))return play(preferred)
 play(visible.includes(playing)?playing:visible[0])
}
const filmObserver=new IntersectionObserver(entries=>{
 for(const entry of entries)films.set(entry.target,entry.intersectionRatio)
 direct()
},{threshold:[0,.6,1]})

function labelPlayback(){
 for(const button of document.querySelectorAll('.playback'))button.textContent=filmsOff?'▶ Play':'❚❚ Pause'
}
function watchFilms(root){
 for(const film of films.keys())if(!film.isConnected){filmObserver.unobserve(film);films.delete(film)}
 for(const film of root.querySelectorAll('.cards video')){
  const card=film.closest('article')
  card.classList.remove('playing')
  films.set(film,0)
  filmObserver.observe(film)
  const prefer=()=>{preferred=film;direct()}
  const release=()=>{if(preferred===film)preferred=null}
  card.addEventListener('pointerenter',prefer)
  card.addEventListener('focusin',prefer)
  card.addEventListener('pointerleave',release)
  card.addEventListener('focusout',release)
  film.onended=()=>{
   if(playing!==film)return
   const visible=inView()
   play(preferred===film||!visible.length?film:visible[(visible.indexOf(film)+1)%visible.length])
  }
 }
 for(const button of root.querySelectorAll('.playback'))button.onclick=()=>{
  filmsOff=!filmsOff
  labelPlayback()
  direct()
 }
 labelPlayback()
}
document.addEventListener('visibilitychange',direct)
watchFilms(document)
