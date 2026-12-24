import '../mobile-fullscreen.js?v=15'
import {fresh,pulse,record,rivalTime,hook,reset,drive,zones,cue} from './sim.js'
import {engine} from './audio.js'
import {world} from './view.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),guide=$('instruction-modal'),book=$('journal')
const draw=world(canvas),keys=new Set(),buttons=[...document.querySelectorAll('[data-key]')]
const sound=engine()
let data,unavailable=false,revision=0
try{data=JSON.parse(localStorage.getItem('brass1'))}catch{}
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
  try{localStorage.setItem('brass1',JSON.stringify(record(s)))}catch{unavailable=true}
}

function orders(){
  pause(book)
  book.innerHTML='<small>MINNOW   /   DIVE CHART</small><h2>'+(s.awake?(s.pearls.length===6?'A duet in the deep':'The whale wakes'):s.done.length===6?'Follow the song':'Six silent bells')+'</h2>'
  const line=t=>{const p=document.createElement('p');p.textContent=t;book.append(p)}
  function btn(id,label,fn,parent=book){
    const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=fn;parent.append(b);return b
  }
  line(s.done.length+'/6 bells   ·   '+s.pearls.length+'/6 pearls   ·   '+(s.pearls.length<3?'Three pearls speed up tows':'Twin screws fitted'))
  btn('resume','Resume',()=>pause()).focus()
  if(s.awake)btn('regatta','Race again',()=>{reset(s,6);s.x=-77;pause()})
  btn('controls','Controls',()=>pause(guide))
  btn('mute',$('sound').textContent,()=>{mute();orders()})
  line('Dive through the gap at the centre of each reef. Select a visited site to return. Reset returns its loose bell.')
  const grid=document.createElement('section');book.append(grid)
  for(const i of [1,0,2,4,3,5,6]){
    const [name,,,,,hint]=zones[i]
    let b=btn('site'+i,(s.done.includes(i)?'✓ ':'')+name+(s.pearls.includes(i)?' ◆':'')+'\n'+hint,()=>{reset(s,i);pause()},grid)
    b.disabled=!s.visited.includes(i)
    b.classList.toggle('here',i===s.region)
  }
  if(s.awake)line('Pulse at the west hoop to race. Each gate gives a brief chance to pulse for speed. Beat 13.60 s for a permanent gold wake.'+(s.best&&s.best<=rivalTime?' Gold wake earned!':''))
  line('Pulse to locate a pink shell in each reef. Pulse again beside it. Six voices call a calf. The western end of the trench hides a race.'+(s.best?' Best time '+s.best.toFixed(2)+' s.':''))
  if(unavailable)line('Storage unavailable • progress lasts until you leave.')
  btn('new','Start over',()=>{
    book.innerHTML='<h2>Erase every dive?</h2>'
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
$('instruction-close').onclick=()=>{try{sessionStorage.brass=1}catch{}pause()}
$('help-button').onclick=()=>pause(guide)
let first=true
try{first=!sessionStorage.brass}catch{}
if(first)pause(guide)
else if(document.body.classList.contains('touch-device'))paused=true
else document.body.classList.remove('paused')
addEventListener('blur',()=>{if(!paused)pause(guide)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(guide)})
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{mode:'analog',profile:'precision',onChange:(a,b)=>{x=a;y=b}})

function action(code){
  if(code==='Space')hook(s)
  if(code==='KeyE')pulse(s)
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
    $('town').textContent=zones[s.region][0]
    $('line').textContent='BELLS   '+s.done.length+' / 6    ◆ '+s.pearls.length
    $('depth').textContent=Math.round(12-s.y)+' m'
    $('cue').textContent=cue(s)
    $('note').textContent=s.ttl>0?s.note:''
    for(const b of buttons)if(b.dataset.key==='Space')b.textContent=s.hook<0?'Hook':'Drop'
    else {b.classList.toggle('charging',s.pulse>0);b.textContent=s.grace?'Boost':s.stun?'Stun '+Math.ceil(s.stun):s.quiet?'Calm '+Math.ceil(s.quiet):'Pulse'}
    draw(s)
  }
  requestAnimationFrame(frame)
}
new ResizeObserver(()=>draw(s)).observe(canvas)
$('load').hidden=true
requestAnimationFrame(frame)
