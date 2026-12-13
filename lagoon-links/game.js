import {holes,ballAt,clamp,step,distance,direction,strike,moving,advance,inSand,maxPower} from './golf.js'
import {createView} from './view.js'

const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const help=$('instruction-modal'), start=$('instruction-close'), result=$('result')
const seen='lagoon-links-power-instructions'
$('range').max=maxPower*100
const scores=[], keys=new Set()
let game, view, drag, audio, muted=false, cameraTarget=0, last=0, accumulator=0
let dirty=true, lastFrame=0
const paused=()=>help.open||result.open
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function clear() {
  keys.clear()
  if(drag&&!drag.pan) {
    game.power=drag.power
    game.angle=drag.angle
  }
  drag=null
  dirty=true
}
function openGuide() {
  if(paused()) return
  clear()
  if(game) hud()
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
  text('hole',`Hole 0${index+1} / 09`)
  text('course',hole.name)
  text('par',hole.par)
  text('shots',shots)
  const percent=Math.round(power*100)
  const val=percent+'%'
  text('power',val)
  $('power').classList.toggle('hot',percent>100)
  $('range').setAttribute('aria-valuetext',val+(percent>100?' reduced accuracy':''))
  $('range').value=percent
  $('putt').disabled=$('range').disabled=mode!=='aim'||!!drag||!!game.fly||!!game.pan
  $('survey').hidden=!hole.tour
  $('survey').disabled=mode!=='aim'
  text('survey',game.fly?'Skip tour':game.pan?'To ball':'Explore')
  $('map').hidden=!game.pan||game.pan.overview
  $('mini').toggleAttribute('hidden',!hole.tour||!!game.fly||!!game.pan)
  if(hole.tour) Array.from($('pins').children).forEach((pin,i)=>pin.style.display=collected[i]?'none':'')
  document.body.classList.toggle('exploring',!!game.pan||!!game.fly)
  const count=collected.filter(Boolean).length
  Array.from($('stars').children).forEach((node,i)=>node.classList.toggle('got',i<count))
  $('stars').setAttribute('aria-label',count+' of 3 stars')
  const {b}=game
  $('award').hidden=game.trickUntil<=game.time
  if(!$('award').hidden) text('award',game.trick+'  +100')
  text('hint',game.fly?'Island flyby':game.pan?(game.pan.overview?'Tap to zoom in':'Drag to explore'):
    mode==='sink'?'In the cup!':b.missed?'Missed! Back to the tee':
    b.plunge==='over'?'Over the rim! Ease off':b.plunge?'Shark pool! Hit harder':b.wet?'Splash! Retrying from shore':
    b.ride?(hole.volcano?'Volcano vault!':'Hang on tight!'):
    b.flying?'Airborne!':mode==='roll'?'On the green…':percent>100?'Power shot · Less accurate':drag?'Release to putt':
    inSand(hole,b.x,b.z)?'Sand slows the ball':hole.hint)
}
function reset(index=0) {
  clear()
  scores.length=index
  result.close()
  if(!help.open) document.body.classList.remove('paused')
  const hole=holes[index], b=ballAt(hole.tee)
  game={hole,index,b,shots:0,collected:[false,false,false],time:0,angleCam:0,
    fly:hole.tour&&!reduced?4.6:0,pan:null,previous:{...b},splash:0,trick:'',trickUntil:0,
    angle:direction(b,index===0?hole.cup:hole.stars[0]),power:hole.bank?.65:.34,mode:'aim',sink:0}
  if(hole.tour) {
    $('coast').setAttribute('d',hole.greens.map(p=>'M'+p.join('L')+'Z').join(''))
    $('flag').setAttribute('transform','translate('+hole.cup.join(' ')+')')
    $('pins').replaceChildren(...hole.stars.map(([x,z])=>{
      const pin=document.createElementNS('http://www.w3.org/2000/svg','circle')
      pin.setAttribute('cx',x)
      pin.setAttribute('cy',z)
      pin.setAttribute('r','.68')
      return pin
    }))
  }
  cameraTarget=0
  view.load(hole,index)
  hud()
  if(!help.open) canvas.focus()
  last=0
}
function finish() {
  const countShots=n=>n+(n===1?' shot':' shots')
  const {hole,index,shots,collected}=game
  scores[index]={shots,stars:collected.filter(Boolean).length,bonus:game.trick?100:0}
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
    if(row.bonus) {
      const bonus=document.createElement('small')
      bonus.textContent='+100'
      div.append(bonus)
    }
    const rating=document.createElement('span')
    rating.textContent='★'.repeat(row.stars)+'☆'.repeat(3-row.stars)+'  ·  '+countShots(row.shots)
    div.append(rating)
    $('scorecard').append(div)
  })
  let record=''
  if(done) {
    const points=Math.max(0,1000+(par-total)*100+stars*50+sum('bonus'))
    let best=points
    try {
      best=Math.max(points,Number(localStorage.getItem('lagoon-links-stunts-best'))||0)
      localStorage.setItem('lagoon-links-stunts-best',best)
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
  if(paused()||game.mode!=='aim'||drag||game.pan||game.fly) return
  enableAudio()
  game.previous={...game.b}
  strike(game.b,game.angle,game.power)
  game.shots++
  game.mode='roll'
  tone(730,.087,.16,0,.32)
  if(game.power>1) tone(160,.26,.15,0,.22)
  hud()
}
function tick() {
  const g=game, {b,hole}=g
  if(g.fly) {
    g.fly=Math.max(0,g.fly-step)
    if(!g.fly) hud()
    return
  }
  g.time+=step
  if(g.trickUntil&&g.time>=g.trickUntil) { g.trickUntil=0;hud() }
  g.angleCam+=(cameraTarget-g.angleCam)*(reduced?1:.105)
  if(Math.abs(g.angleCam-cameraTarget)<.001) g.angleCam=cameraTarget
  if(g.mode==='sink') {
    g.sink+=step
    b.x+=(hole.cup[0]-b.x)*.22
    b.z+=(hole.cup[1]-b.z)*.22
    if(g.sink>1.32) finish()
    return
  }
  if(b.wet) {
    if((g.splash+=step)>(b.missed?1.25:.86)) {
      if(b.missed) {
        // Restart only this hole. Keep every stroke charged, including the miss.
        g.b=ballAt(hole.tee)
        g.collected.fill(false)
        g.trick=''
        g.trickUntil=0
        g.angle=direction(g.b,g.index===0?hole.cup:hole.stars[0])
        g.power=.34
      } else Object.assign(b,g.previous)
      g.splash=0
      g.mode='aim'
      hud()
    }
    return
  }
  if(g.mode==='aim' && keys.size&&!drag) {
      const down=(a,b)=>Number(keys.has(a)||keys.has(b))
      const dx=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA')
      const dz=down('ArrowDown','KeyS')-down('ArrowUp','KeyW')
      if(g.pan) {
        if(g.pan.overview) Object.assign(g.pan,{x:0,z:0,overview:false})
        panTo(g.pan.x+dx*step*9,g.pan.z+dz*step*9)
      } else {
        g.angle+=dx*step*(keys.has('ShiftLeft')?.27:1.5)
        g.power=clamp(g.power-dz*step*(g.power>1?1.1:.53),.015,maxPower)
      }
      hud()
  }
  if(g.mode==='aim'&&!g.shots) return
  const impact=advance(b,hole,g.time)
  if(b.trick&&!g.trick) {
    g.trick=b.trick
    g.trickUntil=g.time+1.45
    view.celebrate(b.x,b.z,g.time,false,b.y)
    tone(784,.18,.075)
    tone(1175,.31,.074,.115)
    hud()
  }
  if(g.mode==='aim') {
    if(!moving(b)&&!b.sunk) return
    clear()
    g.pan=null
    g.mode='roll'
    hud()
  }
  if(b.wet) {
    tone(455,.39,.12,0,.12)
    view.celebrate(b.x,b.z,g.time,false,b.plunge?-.95:0,true)
    hud()
    return
  }
  if(b.event) {
    if(b.event==='erupt') {
      view.celebrate(0,3,g.time,true,3.5)
      tone(92,.66,.16,0,3.54)
    } else if(b.event==='lift'||b.event==='spout') {
      tone(172,.53,.13,0,4.2)
    } else if(b.event==='ring') {
      view.celebrate(b.x,b.z,g.time,false,b.y)
      tone(988,.24)
    } else if(b.event==='warp') {
      view.celebrate(b.x,b.z,g.time)
      tone(470,.33,.12,0,3)
    } else if(b.event==='jump') tone(295,.26,.064,0,2)
    else if(b.event==='fall') tone(590,.4,.081,0,.21)
    else tone(178,.13,.08,0,.5)
    hud()
  }
  if(impact>1.2) tone(245,.11,.07,0,.45)
  hole.stars.forEach((pos,i)=>{
    if(!b.ride&&!b.plunge&&!g.collected[i] && distance(b,pos)<.57) {
      g.collected[i]=true
      view.celebrate(...pos,g.time,false,b.y)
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
  } else if(!moving(b)) {
    g.mode='aim'
    g.angle=direction(b,hole.bank&&b.x<0?hole.stars[0]:hole.cup)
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
  if(game.hole.tour&&!game.pan&&!game.fly)
    $('here').setAttribute('transform',`translate(${game.b.x} ${game.b.z})`)
  dirty=false
  lastFrame=now
}

function rotate(n) {
  if(!paused()&&!drag&&!game.fly) cameraTarget+=n*Math.PI/4
}
function survey() {
  if(!game.hole.tour||game.mode!=='aim'||paused()) return
  clear()
  if(game.fly) game.fly=0
  else game.pan=game.pan?null:{x:0,z:0,overview:true}
  hud()
  canvas.focus()
}
function panTo(x,z) {
  Object.assign(game.pan,{x:clamp(x,-16,16),z:clamp(z,-8,8),overview:false})
}
function move(e) {
  if(!drag || drag.id!==e.pointerId) return
  const a=view.groundAt(drag.x,drag.y,false), b=view.groundAt(e.clientX,e.clientY,false)
  const dx=drag.x-e.clientX, dy=drag.y-e.clientY
  const d=Math.hypot(dx,dy)
  drag.moved ||= d>7
  if(drag.pan) {
    if(drag.moved&&!game.pan.overview) panTo(drag.pan.x+a.x-b.x,drag.pan.z+a.z-b.z)
    return
  }
  if(drag.moved) {
    game.angle=Math.atan2(a.z-b.z,a.x-b.x)
    const pull=(d-6)/Math.min(245,Math.min(innerWidth,innerHeight)*.385)
    game.power=clamp(pull>1?1+(pull-1)*2.5:pull,0,maxPower)
    hud()
  }
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
  if(paused()||drag||game.mode!=='aim'||e.button!==0) return
  e.preventDefault()
  canvas.focus()
  if(game.fly) { survey();return }
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:game.angle,power:game.power,pan:game.pan&&{...game.pan}}
  hud()
}
canvas.onpointermove=move
canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId) return
  move(e)
  if(drag.pan) {
    if(game.pan.overview) {
      const v=view.groundAt(e.clientX,e.clientY,false)
      panTo(v.x,v.z)
    }
    clear()
    hud()
    return
  }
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
  if(!/^(Arrow(Up|Down|Left|Right)|Key[WASDRMEQPF]|Space|Escape|ShiftLeft)$/.test(e.code)) return
  e.preventDefault()
  if(e.repeat) return
  switch(e.code) {
    case 'KeyF': survey(); break
    case 'KeyQ': rotate(-1); break
    case 'KeyE': rotate(1); break
    case 'KeyP': case 'Escape': openGuide(); break
    case 'KeyR': reset(); break
    case 'KeyM': sound(); break
    case 'Space': if(game.fly||game.pan) survey(); else putt(); break
    default: keys.add(e.code)
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{ clear(); if(game) hud() })
window.addEventListener('resize',()=>{ clear(); if(game) hud() })
window.addEventListener('vibecade:reset-input',clear)
window.addEventListener('vibecade:restart',e=>{ e.preventDefault(); if(view&&!help.open) reset() })
// A quick tap following a drag can end without a compatibility click on Chrome.
// Keep native button actions and activate only on a release inside the button.
document.addEventListener('touchend',e=>{
  const button=e.target.closest('.vibecade-mobile-restart, main button')
  if(!button || e.touches.length || !e.cancelable) return
  const touch=e.changedTouches[0]
  e.preventDefault()
  if(button.contains(document.elementFromPoint(touch.clientX,touch.clientY))) button.click()
},{passive:false})
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&game) openGuide() })
$('left').onclick=()=>{ rotate(-1); canvas.focus() }
$('right').onclick=()=>{ rotate(1); canvas.focus() }
$('survey').onclick=survey
$('map').onclick=()=>{ clear();game.pan={overview:true,x:0,z:0};hud();canvas.focus() }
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
