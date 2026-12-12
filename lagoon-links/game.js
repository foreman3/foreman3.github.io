import {holes,ballAt,clamp,step,distance,direction,strike,speed,advance} from './golf.js'
import {createView} from './view.js'

const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const help=$('instruction-modal'), start=$('instruction-close'), result=$('result')
const seen='lagoon-links-instructions'
const scores=[], keys=new Set()
let game, view, drag, audio, muted=false, cameraTarget=0, last=0, accumulator=0
let dirty=true, lastFrame=0
const paused=()=>help.open||result.open
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function clear() {
  keys.clear()
  if(drag) {
    game.power=drag.power
    game.angle=drag.angle
    drag=null
  }
  dirty=true
}
function openGuide() {
  if(paused()) return
  clear()
  document.body.classList.add('paused')
  help.classList.add('is-visible')
  help.showModal()
  start.focus()
  if(audio) audio.suspend()
}
function enableAudio() {
  if(!muted && window.AudioContext) {
    audio??=new AudioContext()
    if(audio.state==='suspended') audio.resume()
  }
}
function tone(freq,duration=.16,volume=.075,delay=0,fall=1.1) {
  if(!audio || muted) return
  const t=audio.currentTime+delay, osc=audio.createOscillator(), gain=audio.createGain()
  osc.type='sine'
  osc.frequency.setValueAtTime(freq,t)
  osc.frequency.exponentialRampToValueAtTime(freq*fall,t+duration)
  gain.gain.setValueAtTime(volume,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(gain).connect(audio.destination)
  osc.start(t)
  osc.stop(t+duration)
}
function sound() {
  muted=!muted
  $('sound').setAttribute('aria-pressed',String(!muted))
  $('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')
  if(muted) audio?.suspend()
  else { enableAudio(); tone(620) }
}
function text(id,value) {
  if($(id).textContent!==String(value)) $(id).textContent=value
}
function hud() {
  const {index,hole,shots,collected,power,mode}=game
  text('hole',`Hole 0${index+1} / 05`)
  text('course',hole.name)
  text('par',hole.par)
  text('shots',shots)
  const val=Math.round(power*100)+'%'
  text('power',val)
  $('range').value=Math.round(power*100)
  $('putt').disabled=$('range').disabled=mode!=='aim'||!!drag
  const count=collected.filter(Boolean).length
  Array.from($('stars').children).forEach((node,i)=>node.classList.toggle('got',i<count))
  $('stars').setAttribute('aria-label',count+' of 3 stars')
  text('hint',mode==='sink'?'In the cup!':mode==='roll'?'On the green…':drag?'Release to putt':hole.rotors.length?'Time your shot past the arms':'Drag back and release to putt')
}
function reset(index=0) {
  clear()
  scores.length=index
  result.close()
  if(!help.open) document.body.classList.remove('paused')
  const hole=holes[index], b=ballAt(hole.tee)
  game={hole,index,b,shots:0,collected:[false,false,false],time:0,angleCam:0,
    angle:direction(b,hole.stars[0]),power:.34,mode:'aim',sink:0}
  cameraTarget=0
  view.load(hole,index)
  hud()
  if(!help.open) canvas.focus()
  last=0
}
function finish() {
  const countShots=n=>n+(n===1?' shot':' shots')
  const {hole,index,shots,collected}=game
  scores[index]={shots,stars:collected.filter(Boolean).length}
  const done=index===holes.length-1
  const sum=key=>scores.reduce((n,r)=>n+r[key],0)
  const total=sum('shots'), stars=sum('stars')
  const par=holes.slice(0,index+1).reduce((n,h)=>n+h.par,0)
  const delta=total-par
  text('summary',done?'Lagoon Links · Final score':hole.name+' · Par '+hole.par)
  text('result-title',done?'Round complete':shots===1?'Hole in one!':shots<hole.par?'Under par!':shots===hole.par?'Par!':'Holed out!')
  $('scorecard').replaceChildren()
  scores.forEach((row,i)=>{
    const div=document.createElement('div')
    div.textContent=holes[i].name
    const rating=document.createElement('span')
    rating.textContent='★'.repeat(row.stars)+'☆'.repeat(3-row.stars)+'  ·  '+countShots(row.shots)
    div.append(rating)
    $('scorecard').append(div)
  })
  let record=''
  if(done) {
    const points=Math.max(0,1000+(par-total)*100+stars*50)
    let best=points
    try {
      best=Math.max(points,Number(localStorage.getItem('lagoon-links-best'))||0)
      localStorage.setItem('lagoon-links-best',best)
    } catch {}
    record=`\n${points} pts · Best ${best}`
  }
  text('record',`${countShots(total)} (${delta>0?'+':''}${delta===0?'even':delta}) · ${stars}/${scores.length*3} ★${record}`)
  text('next',done?'Play again':'Next hole  →')
  clear()
  document.body.classList.add('paused')
  result.showModal()
  $('next').focus()
}
function putt() {
  if(paused()||game.mode!=='aim'||drag) return
  enableAudio()
  strike(game.b,game.angle,game.power)
  game.shots++
  game.mode='roll'
  tone(730,.087,.16,0,.32)
  hud()
}
function tick() {
  const g=game, {b,hole}=g
  g.time+=step
  g.angleCam+=(cameraTarget-g.angleCam)*(reduced?1:.105)
  if(Math.abs(g.angleCam-cameraTarget)<.001) g.angleCam=cameraTarget
  if(g.mode==='sink') {
    g.sink+=step
    b.x+=(hole.cup[0]-b.x)*.22
    b.z+=(hole.cup[1]-b.z)*.22
    if(g.sink>1.32) finish()
    return
  }
  if(g.mode==='aim') {
    if(keys.size&&!drag) {
      const down=(a,b)=>Number(keys.has(a)||keys.has(b))
      g.angle+=(down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'))*step*(keys.has('ShiftLeft')?.27:1.5)
      g.power=clamp(g.power+(down('ArrowUp','KeyW')-down('ArrowDown','KeyS'))*step*.53,.015,1)
      hud()
    }
    return
  }
  const impact=advance(b,hole,g.time)
  if(impact>1.2) tone(245,.11,.07,0,.45)
  hole.stars.forEach((pos,i)=>{
    if(!g.collected[i] && distance(b,pos)<.57) {
      g.collected[i]=true
      view.celebrate(...pos,g.time)
      tone(885,.32)
      tone(1327,.24,.05,.085)
      hud()
    }
  })
  if(b.sunk) {
    g.mode='sink'
    view.celebrate(...hole.cup,g.time,true)
    ;[523,659,784,1047].forEach((note,i)=>tone(note,.37,.09,i*.086))
    hud()
  } else if(!speed(b)) {
    g.mode='aim'
    g.angle=direction(b,hole.cup)
    g.power=clamp(g.power*.65,.085,.34)
    hud()
  }
}
function animate(now) {
  requestAnimationFrame(animate)
  if(!paused()) {
    accumulator+=last?Math.min(.1,(now-last)/1000):0
    while(accumulator>=step&&!paused()) {
      tick()
      accumulator-=step
    }
  }
  last=now
  if(!dirty && (paused() || (game.mode==='aim'&&!drag&&!keys.size&&game.angleCam===cameraTarget&&now-lastFrame<32))) return
  view.draw(game)
  dirty=false
  lastFrame=now
}

function rotate(n) {
  if(!paused()&&!drag) cameraTarget+=n*Math.PI/4
}
function move(e) {
  if(!drag || drag.id!==e.pointerId) return
  const a=view.groundAt(drag.x,drag.y), b=view.groundAt(e.clientX,e.clientY)
  const dx=drag.x-e.clientX, dy=drag.y-e.clientY
  const d=Math.hypot(dx,dy)
  drag.moved ||= d>7
  if(drag.moved) {
    game.angle=Math.atan2(a.z-b.z,a.x-b.x)
    game.power=clamp((d-6)/Math.min(245,Math.min(innerWidth,innerHeight)*.385),0,1)
    hud()
  }
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
  if(paused()||drag||game.mode!=='aim'||e.button!==0) return
  e.preventDefault()
  canvas.focus()
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:game.angle,power:game.power}
  hud()
}
canvas.onpointermove=move
canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId) return
  move(e)
  const {moved}=drag
  if(!moved) {
    const v=view.groundAt(e.clientX,e.clientY)
    game.angle=direction(game.b,[v.x,v.z])
  } else if(game.power<.012) clear()
  const shoot=moved&&drag
  drag=null
  if(shoot) putt()
  hud()
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId) { clear(); hud() }
}
window.addEventListener('keydown',e=>{
  if(paused()||e.ctrlKey||e.metaKey||e.altKey) return
  if(e.target.closest('input')&&e.code.startsWith('Arrow')) return
  if(e.code==='Space' && e.target.closest('button,a')) return
  if(!/^(Arrow(Up|Down|Left|Right)|Key[WASDRMEQP]|Space|Escape|ShiftLeft)$/.test(e.code)) return
  e.preventDefault()
  if(e.repeat) return
  switch(e.code) {
    case 'KeyQ': rotate(-1); break
    case 'KeyE': rotate(1); break
    case 'KeyP': case 'Escape': openGuide(); break
    case 'KeyR': reset(); break
    case 'KeyM': sound(); break
    case 'Space': putt(); break
    default: keys.add(e.code)
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{ clear(); if(game) hud() })
window.addEventListener('resize',()=>{ clear(); if(game) hud() })
window.addEventListener('vibecade:reset-input',clear)
window.addEventListener('vibecade:restart',e=>{ e.preventDefault(); if(view&&!help.open) reset() })
// A quick tap following a drag can end without a compatibility click on Chrome.
// Keep the shared restart action, and activate it only on a release inside it.
document.addEventListener('touchend',e=>{
  const button=e.target.closest('.vibecade-mobile-restart')
  if(!button || e.touches.length || !e.cancelable) return
  const touch=e.changedTouches[0]
  e.preventDefault()
  if(document.elementFromPoint(touch.clientX,touch.clientY)===button) button.click()
},{passive:false})
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&game) openGuide() })
$('left').onclick=()=>{ rotate(-1); canvas.focus() }
$('right').onclick=()=>{ rotate(1); canvas.focus() }
$('sound').onclick=()=>{ sound(); canvas.focus() }
$('range').oninput=e=>{ game.power=Number(e.target.value)/100; hud() }
$('putt').onclick=()=>{ putt(); canvas.focus() }
$('restart-button').onclick=()=>reset()
$('help-button').onclick=openGuide
$('next').onclick=()=>reset((game.index+1)%holes.length)
$('retry').onclick=()=>reset(game.index)
result.oncancel=e=>e.preventDefault()
help.oncancel=e=>{ e.preventDefault(); if(start.textContent==='Resume') start.click() }
start.onclick=()=>{
  try { sessionStorage.setItem(seen,'1') } catch {}
  help.close()
  help.classList.remove('is-visible')
  document.body.classList.remove('paused')
  start.textContent='Resume'
  enableAudio()
  canvas.focus()
  last=0
  dirty=true
}
let returning=false
try { returning=!!sessionStorage.getItem(seen) } catch {}
if(!returning) openGuide()
try {
  view=createView(canvas)
  reset()
  start.textContent=returning?'Resume':'Tee off  →'
  start.disabled=false
  if(help.open) start.focus()
  requestAnimationFrame(animate)
} catch(error) {
  openGuide()
  start.textContent='3D unavailable'
  help.querySelector('p').textContent='Try opening this course in a browser with WebGL 2 and hardware acceleration enabled.'
  throw error
}
