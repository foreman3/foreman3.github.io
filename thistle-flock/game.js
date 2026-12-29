import '../mobile-fullscreen.js?v=15'
import {fresh,bark,call,record,reset,drive,zones,cue,replay,paths,target} from './sim.js'
import {engine} from './audio.js'
import {world} from './view.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),guide=$('instruction-modal'),book=$('journal')
const draw=world(canvas),keys=new Set(),buttons=[...document.querySelectorAll('[data-key]')]
const sound=engine()
let data,unavailable=false,revision=0
try{data=JSON.parse(localStorage.getItem('croft1'))}catch{}
let s=fresh(data),paused=false,x=0,y=0,last=0,drag=null

function clear(){
  drag=null;x=y=0;keys.clear()
  buttons.forEach(b=>b.classList.remove('on'))
}

function pause(dialog){
  window.dispatchEvent(new Event('vibecade:reset-input'));clear();paused=!!dialog
  document.body.classList.toggle('paused',paused)
  for(let d of [guide,book])if(d.open)d.close()
  guide.classList.toggle('is-visible',dialog===guide)
  if(dialog){sound.pause();dialog.showModal();dialog.scrollTop=0}
  else {canvas.focus();sound.play()}
}

function retry(){window.dispatchEvent(new Event('vibecade:reset-input'));clear();reset(s);canvas.focus()}

function mute(){$('sound').textContent=sound.toggle()?'Sound off':'Sound on';if(!paused)canvas.focus()}
$('sound').onclick=mute

function save(){
  revision=s.rev
  try{localStorage.setItem('croft1',JSON.stringify(record(s)))}catch{unavailable=true}
}

function orders(){
  pause(book)
  book.innerHTML='<h2>The Isles</h2>'
  const line=t=>{const p=document.createElement('p');p.textContent=t;book.append(p)}
  function btn(id,label,fn,parent=book){
    const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=fn;parent.append(b);return b
  }
  btn('resume','Resume',()=>pause()).focus()
  btn('controls','Controls',()=>pause(guide))
  btn('mute',$('sound').textContent,()=>{mute();orders()})
  line(s.done.length+' of 9 lanterns   •   '+s.found.length+' of 6 lost voices   •   '+(s.done.includes(8)?'The stars are home!':'Light eight lanterns to open Star Keep.'))
  if(s.done.includes(8))btn('light',s.day?'See the aurora':'Return to day',()=>{s.day=!s.day;s.rev++;pause()})
  if(s.done.includes(s.region)&&s.flock.length)btn('again','Timed roundup',()=>{replay(s);pause()})
  line('North is up. Visit on foot, then tap a field to return. Reset gathers loose sheep. Banked sheep stay home.')
  const grid=document.createElement('section');book.append(grid)
  for(let i of [6,8,7,3,4,5,1,0,2]){
    let [name,,,hint,n]=zones[i]
    let caption=(s.done.includes(i)?'✓ ':'')+name+(s.found.includes(i)?' ◆':'')
    let detail=n?(s.banked[i]+'/'+n+'   '+(s.times[i]?'Best '+s.times[i].toFixed(2)+' s':s.done.includes(i)?'Home':hint)):s.best[i-6]?('Best '+s.best[i-6].toFixed(2)+' s'):hint
    let b=btn('site'+i,caption+'\n'+detail,()=>{reset(s,i);pause()},grid)
    b.disabled=!s.visited.includes(i);b.classList.toggle('here',s.region===i)
  }
  line('Call by the little blue cairns. Three voices carry your call farther. Six bring a friend. Call by a full pen for its chorus. Use Dash after a hoop. Race again or time a finished field.')
  if(unavailable)line('Storage unavailable • progress lasts until you leave.')
  btn('new','Start over',()=>{
    book.innerHTML='<h2>Erase all progress?</h2>'
    btn('back','Keep progress',orders).focus()
    btn('erase','Erase and start',()=>{s=fresh();save();pause()})
  })
}
book.oncancel=e=>{e.preventDefault();pause()}
$('book').onclick=$('orders').onclick=orders
addEventListener('pointerdown',()=>{if(!paused)sound.play()})

$('restart-button').onclick=retry
addEventListener('vibecade:restart',e=>{e.preventDefault();if(!paused)retry()})
addEventListener('vibecade:reset-input',clear)
guide.oncancel=e=>e.preventDefault()
$('instruction-close').onclick=()=>{try{sessionStorage.croft=1}catch{}pause()}
$('help-button').onclick=()=>pause(guide)
let first=true
try{first=!sessionStorage.croft}catch{}
if(first)pause(guide)
else if(document.body.classList.contains('touch-device'))paused=true
else document.body.classList.remove('paused')
addEventListener('blur',()=>{if(!paused)pause(guide)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(guide)})
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{mode:'analog',profile:'precision',onChange:(a,b)=>{x=a;y=b}})

function action(code){
  if(code==='Space')bark(s)
  if(code==='KeyE')call(s)
}
for(let b of buttons){
  b.onpointerdown=e=>{
    if(paused)return
    e.preventDefault();b.setPointerCapture(e.pointerId);action(b.dataset.key);b.classList.add('on')
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>b.classList.remove('on')
  b.onclick=e=>{if(!paused&&!e.detail)action(b.dataset.key)}
}
canvas.onpointerdown=e=>{if(!paused){canvas.setPointerCapture(e.pointerId);drag=e}}
canvas.onpointermove=e=>{if(drag?.pointerId===e.pointerId)drag=e}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null
addEventListener('keydown',e=>{
  if(paused||e.target.closest('button')&&['Space','Enter'].includes(e.code))return
  sound.play()
  if(!e.repeat){
    if(e.code==='KeyC'){orders();return}
    if(e.code==='KeyM')mute()
    action(e.code)
    if(['KeyP','Slash','Escape'].includes(e.code)){pause(guide);return}
    if(e.code==='KeyR')retry()
  }
  if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
  keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
const hit=(a,b)=>+(keys.has(a)||keys.has(b))

const dots=Array.from({length:11},(_,i)=>{
  const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
  dot.setAttribute('r',i===10?2.45:i===9?2:1.25)
  dot.setAttribute('fill',i===10?'#ff6843':i===9?'#ffe256':i===8?'#8afaf4':'#fff')
  $('compass').append(dot);return dot
})
function radar(){
  const [x,y]=target(s),[,u,v]=zones[s.region]
  for(let i=0;i<11;i++){
    const a=i<8?s.flock[i]:i===8?{x:u,y:v+15}:i===9?{x,y}:s
    const norm=a&&Math.max(1,Math.hypot(a.x-s.x,a.y-s.y)/23)
    dots[i].style.display=!a||a.safe||i===8&&(!s.flock.length||s.home===s.flock.length)?'none':''
    if(a){
      dots[i].setAttribute('cx',(a.x-s.x)/norm)
      dots[i].setAttribute('cy',(s.y-a.y)/norm)
    }
  }
}
function frame(now){
  let dt=Math.min(.065,(now-last)/1000);last=now
  if(!paused){
    let gas=hit('KeyW','ArrowUp')-hit('KeyS','ArrowDown')-y,side=hit('KeyD','ArrowRight')-hit('KeyA','ArrowLeft')+x
    if(drag){
      const r=canvas.getBoundingClientRect()
      side=(drag.clientX-r.x-r.width/2)/90;gas=(r.y+r.height/2-drag.clientY)/90
    }
    while(dt>0){let step=Math.min(dt,1/90);drive(s,side,gas,step);dt-=step}
    if(revision!==s.rev)save()
    sound.update(s)
    radar()
    $('town').textContent=zones[s.region][0]
    $('line').textContent=s.flock.length?'FLOCK   '+s.home+' / '+s.flock.length:!s.chase&&s.done.includes(s.region)?'BEACON LIT':'BEACON   '+s.chase+' / '+(paths[s.region-6].length-1)
    $('depth').textContent=s.chase?((s.region===6?13:18)-s.elapsed).toFixed(1)+' s':s.replay?s.elapsed.toFixed(1)+' s':s.done.length+' / 9'
    for(const b of buttons)b.textContent=b.dataset.key==='Space'?s.chase&&s.boost?'Dash':'Bark':s.call&&s.flock.length?'Call '+Math.ceil(s.call):'Call'
    $('cue').textContent=cue(s)
    $('note').textContent=s.ttl>0?s.note:''
    draw(s)
  }
  requestAnimationFrame(frame)
}
new ResizeObserver(()=>draw(s)).observe(canvas)
$('load').hidden=true
requestAnimationFrame(frame)
