import '../mobile-fullscreen.js?v=15'
import {fresh,reset,record,jobs,cargo,to,ready,full,whistle,drive,index,towns,cue} from './sim.js'
import {engine} from './audio.js'
import {world} from './view.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),guide=$('instruction-modal'),book=$('journal')
const draw=world(canvas),keys=new Set(),buttons=[...document.querySelectorAll('[data-key]')]
const sound=engine()
let data,unavailable=false,revision=0
try{data=JSON.parse(localStorage.getItem('sundog1'))}catch{}
let s=fresh(data),paused=false,x=0,y=0,last=0
function clear(){
 x=y=0;keys.clear()
 buttons.forEach(b=>b.classList.remove('on'))
}
function pause(dialog){
 clear();paused=!!dialog
 document.body.classList.toggle('paused',paused)
 for(let d of [guide,book])if(d.open)d.close()
 guide.classList.toggle('is-visible',dialog===guide)
 if(dialog){sound.pause();dialog.showModal();dialog.scrollTop=0}
 else {canvas.focus();sound.play()}
}
function retry(){clear();reset(s);canvas.focus()}
function save(){
 revision=s.rev
 try{localStorage.setItem('sundog1',JSON.stringify(record(s)))}catch{unavailable=true}
}
function mute(){$('sound').textContent=sound.toggle()?'Sound off':'Sound on'}
$('sound').onclick=mute
function orders(){
 pause(book)
 book.innerHTML='<small>CANYON RAILWAY  /  DISPATCH</small><h2>'+ (full(s)&&s.visits.includes(8)?'Grand conductor':s.visits.includes(8)?'The mail fleet flies again':ready(s)?'Sun Crown is open':'Restore the sky line')+'</h2>'
 const p=str=>{let el=document.createElement('p');el.textContent=str;book.append(el)}
 const btn=(label,fn,id)=>{
 let el=document.createElement('button');el.textContent=label;el.onclick=fn
 if(id)el.id=id
 book.append(el);return el
 }
 p(s.sent.length+'/8 deliveries · '+s.stamps.length+'/9 stamps · '+(s.stamps.length>=2?'Fast boiler fitted':'2 stamps upgrade the boiler'))
 btn('Resume',()=>pause(),'resume').focus()
 btn('Controls',()=>pause(guide))
 btn($('sound').textContent,()=>{mute();orders()})
 if(ready(s))btn('Ride to Sun Crown',()=>{reset(s,0,0);pause()},'crown')
 else p('Deliver 4 loads and earn 3 different stamps to reach Sun Crown. Stop on gold to trade. Do the bridge challenge to stamp a ticket.')
 if(s.starKey){
 btn(s.night?'Day run':'Night mail',()=>{s.night=!s.night;s.rev++;save();orders()},'night')
 p(s.lights.length+'/9 falling stars. Whistle just beyond each depot at night. Three light the comet lanterns.')
 }else p('Rumor • a whistle at the fourth fork’s observatory wakes the night mail.')
 p('Freight aboard · '+(s.loads.map(n=>cargo[n]+' → '+towns[to[n]]).join(' / ')||'empty'))
 p('Select a visited station to replay its approach. Each line leads to the next numbered fork.')
 const grid=document.createElement('section');book.append(grid)
 for(let i=0;i<8;i++){
 const b=btn('',()=>{reset(s,Math.floor(i/2),i%2?1:-1);pause()},'leg'+i)
 b.innerHTML='<b>'+(1+Math.floor(i/2))+(i%2?' → ':' ← ')+towns[i]+(s.stamps.includes(i)?' ★':'')+'</b><br>'+cargo[i]+' → '+towns[to[i]]+(s.sent.includes(i)?' ✓':'')+'<br>'+jobs[i]
 b.disabled=!s.visits.includes(i)
 if(i===index(s))b.classList.add('here')
 grid.append(b)
 }
 if(ready(s))p('Whistle at all three gold bells on the upper track for the ninth stamp. Earn every stamp and complete all freight for the grand conductor title.')
 p(s.best?'Fastest loop · '+s.best.toFixed(2)+' s':'Complete a full loop without Retry to set a time.')
 if(unavailable)p('Storage unavailable • this trip lasts until you close the page.')
 btn('Start over',()=>{
 book.innerHTML='<h2>Erase all rail progress?</h2>'
 btn('Keep progress',orders).focus()
 btn('Erase and start',()=>{s=fresh();save();pause()},'erase')
 },'new')
}
book.oncancel=e=>{e.preventDefault();pause()}
$('book').onclick=$('orders').onclick=orders
addEventListener('pointerdown',()=>{if(!paused)sound.play()})

$('restart-button').onclick=retry
addEventListener('vibecade:restart',e=>{e.preventDefault();if(!paused)retry()})
addEventListener('vibecade:reset-input',clear)
guide.oncancel=e=>e.preventDefault()
$('instruction-close').onclick=()=>{try{sessionStorage.sundog=1}catch{}pause()}
$('help-button').onclick=()=>pause(guide)
let first=true
try{first=!sessionStorage.sundog}catch{}
if(first)pause(guide)
else if(document.body.classList.contains('touch-device'))paused=true
else document.body.classList.remove('paused')
addEventListener('blur',()=>{if(!paused)pause(guide)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(guide)})
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{mode:'analog',profile:'precision',onChange:(a,b)=>{x=a;y=b}})
for(let b of buttons){
 b.onpointerdown=e=>{
 if(paused)return
 e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);if(b.dataset.key==='Space')whistle(s);b.classList.add('on')
 }
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys.delete(b.dataset.key);b.classList.remove('on')}
}
addEventListener('keydown',e=>{
 if(paused||e.target.closest('button')&&['Space','Enter'].includes(e.code))return
 sound.play()
 if(!e.repeat){
 if(e.code==='KeyO'){orders();return}
 if(e.code==='KeyM')mute()
 if(e.code==='Space')whistle(s)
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
 let gas=hit('KeyW','ArrowUp')-hit('KeyS','ArrowDown')-y,side=hit('KeyD','ArrowRight')-hit('KeyA','ArrowLeft')+(Math.abs(x)>.28?x:0)
 while(dt>0){let step=Math.min(dt,1/90);drive(s,gas,side,step);dt-=step}
 if(revision!==s.rev)save()
 sound.update(s)
 $('town').textContent=towns[index(s)]+(s.stamps.includes(index(s))?' ★':'')
 $('line').textContent='LINE '+(s.sector+1)+'   /   '+s.sent.length+' SENT  '+s.stamps.length+' ★'
 $('mph').textContent=Math.round(s.v*3.6)+' km/h'
 $('cue').textContent=cue(s)
 $('note').textContent=s.ttl>0?s.note:''
 draw(s)
 }
 requestAnimationFrame(frame)
}
new ResizeObserver(()=>draw(s)).observe(canvas)
$('load').hidden=true
requestAnimationFrame(frame)
