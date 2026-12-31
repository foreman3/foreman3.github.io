import '../mobile-fullscreen.js?v=15'
import {fresh,reset,tick,clamp,fire,ready,courts,record,open} from './sim.js'
import {engine} from './audio.js'
import {world} from './view.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),guide=$('instruction-modal'),book=$('journal')
const draw=world(canvas),keys=new Set(),buttons=[...document.querySelectorAll('[data-key]')]
const sound=engine()
let data,unavailable=false,revision=0
try{data=JSON.parse(localStorage.getItem('mooncoil1'))}catch{}
let s=fresh(data),paused=false,x=0,last=0,drag=null

function clear(){
  drag=null;x=0;keys.clear()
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


addEventListener('pointerdown',()=>{if(!paused)sound.play()})

$('restart-button').onclick=retry
addEventListener('vibecade:restart',e=>{e.preventDefault();if(!paused)retry()})
addEventListener('vibecade:reset-input',clear)
guide.oncancel=e=>e.preventDefault()
$('instruction-close').onclick=()=>{try{sessionStorage.mooncoil=1}catch{}pause()}
$('help-button').onclick=()=>pause(guide)
let first=true
try{first=!sessionStorage.mooncoil}catch{}
if(first)pause(guide)
else if(document.body.classList.contains('touch-device'))paused=true
else document.body.classList.remove('paused')
addEventListener('blur',()=>{if(!paused)pause(guide)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(guide)})
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{mode:'horizontal',profile:'precision',onChange:a=>{x=a}})

function action(code){
  if(code==='Space')fire(s)
  if(code==='KeyE')swap()
}
for(let b of buttons){
  b.onpointerdown=e=>{
    if(paused)return
    e.preventDefault();b.setPointerCapture(e.pointerId);action(b.dataset.key);b.classList.add('on')
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>b.classList.remove('on')
  b.onclick=e=>{if(!paused&&!e.detail)action(b.dataset.key)}
}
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



function swap(){
  if(s.rest||s.travel||s.returning)return
  if(!s.side){s.returning=.001;s.events.push('catch');return}
  s.x*=-1;s.side*=-1;s.aim*=-1
}
function point(e){
  let [tx,ty]=draw.point(e),a=tx-s.x,b=ty-s.y
  let t=0
  for(let i=0;i<5;i++)t=Math.hypot(a,b+8*t*t)/26
  s.aim=clamp(Math.atan2(a,Math.max(.01,b+8*t*t)))
}
canvas.onpointerdown=e=>{
  if(paused||drag!==null||!s.side||e.button!==0)return
  canvas.setPointerCapture(e.pointerId);drag=e.pointerId;point(e)
}
canvas.onpointermove=e=>{if(drag===e.pointerId)point(e)}
canvas.onpointerup=e=>{
  if(drag===e.pointerId){drag=null;point(e);fire(s)}
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag===e.pointerId)drag=null}
function label(id,value){
  const el=$(id)
  if(el.textContent!==value)el.textContent=value
}
function frame(now){
  let dt=Math.min(.065,(now-last)/1000);last=now
  if(!paused){
    let axis=hit('KeyD','ArrowRight')-hit('KeyA','ArrowLeft')+x
    while(dt>0){let step=Math.min(dt,1/180);tick(s,axis,step);dt-=step}
    if(s.rev!==revision)save()
    sound.update(s)
    const title=courts[s.region][0]
    if($('town').textContent!==title)$('town').textContent=title
    label('line','MOONCOIL   /   '+s.points+' pts')
    label('depth',s.shots+'  /  ★ '+courts[s.region][4])
    label('cue',s.ttl>0?s.note:s.travel?'Gate cleared!':ready(s)?'Through the gate!':courts[s.region][1])
    $('cue').classList.toggle('notice',s.ttl>0)
    for(let b of buttons){
      const launch=b.dataset.key==='Space'
      const label=launch?s.side?'Fire':s.power?'Blazing':s.flares?'Flare ×'+s.flares:'Flying':s.side?'Swap':'Recall'
      if(b.textContent!==label)b.textContent=label
      const disabled=!!(s.travel||s.returning||launch&&!s.side&&(!s.flares||s.power))
      if(b.disabled!==disabled)b.disabled=disabled
    }
    if(s.rest)orders()
    draw(s)
  }
  requestAnimationFrame(frame)
}
new ResizeObserver(()=>draw(s)).observe(canvas)
canvas.addEventListener('paint',()=>draw(s))
$('load').hidden=true
requestAnimationFrame(frame)



function save(){
  revision=s.rev
  try{localStorage.setItem('mooncoil1',JSON.stringify(record(s)))}catch{unavailable=true}
}
function orders(){
  pause(book)
  const r=s.region
  book.innerHTML='<h2>'+(s.rest?r===7?'Ryu flies free!':courts[r][0]+' cleared':'The nine courts')+'</h2>'
  function line(label){let p=document.createElement('p');p.textContent=label;book.append(p)}
  function btn(id,label,fn,parent=book){
    let b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=fn;parent.append(b);return b
  }
  if(s.rest){
    line(s.shots+' shots   •   '+s.points+' points   •   '+(s.shots<=courts[r][4]?'Gold crest earned':'Gold in '+courts[r][4]+' or fewer shots'))
    line(['Two paths open. Finish either to unlock Flare.','Fire again in flight to flare through shells and ice.','Fire again in flight to flare through shells and ice.','The forge lights one of three stars.','A star glints under the ice.','The bell lights a star over the mountain.','The last gate opens. Break the chains of Ryu.','The dragon will travel with you. Find the scales and win a gold crest on every court.','The garden grants a second flare per shot.'][r])
  }else btn('resume','Resume',()=>pause()).focus()
  btn('controls','Controls',()=>pause(guide))
  btn('mute',$('sound').textContent,()=>{mute();orders()})
  const gold=s.best.filter((n,i)=>n&&n<=courts[i][4]).length
  line(s.done.length+' / 9 gates    •    '+s.scales.length+(s.scales.length===1?' scale':' scales')+'    •    '+gold+(gold===1?' gold crest':' gold crests'))
  const grid=document.createElement('section');book.append(grid)
  let first
  for(let i=0;i<courts.length;i++){
    let [name,,,,par]=courts[i],n=s.best[i]
    let caption=(n?n<=par?'★ ':'✓ ':'')+name+(s.scales.includes(i)?' ◆':'')
    let detail=n?n+' shots  ·  '+s.scores[i]+' pts':open(s,i)?'Play  ·  Gold '+par:['','Cloud Steps','Cloud Steps','Maple Wind','River Song','Maple + River','Ember + Frost + Bell','Star Wheel','Find 4 scales'][i]
    let b=btn('site'+i,caption+'\n'+detail,()=>{reset(s,i);save();pause()},grid)
    b.disabled=!open(s,i);b.classList.toggle('here',r===i)
    if(!first&&!b.disabled&&!n)first=b
  }
  if(s.rest)(first||$('site0')).focus({preventScroll:true})
  line(courts[r][5]+' Bank off a side rail into a blue diamond to recover a scale. Four reveal the Moon Garden.')
  line('Curve a shot with left or right. Recall brings it home. Chain hits and bank for extra points. Earn ★ by finishing at or below the shot goal. Bank into a gold diamond for another 750 points on replays. With all nine scales, each rail bounce gives your golden pearl a short flare.')
  line('Choose a court to start it fresh. Records, scales and unlocked gates stay with you.')
  if(unavailable)line('Storage unavailable. Progress lasts until you leave.')
  btn('new','Start over',()=>{
    book.innerHTML='<h2>Erase all progress?</h2>'
    btn('back','Keep progress',orders).focus()
    btn('erase','Erase and start',()=>{s=fresh();save();pause()})
  })
}
book.oncancel=e=>{e.preventDefault();if(!s.rest)pause()}
$('book').onclick=$('orders').onclick=orders
