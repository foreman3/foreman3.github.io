import '../mobile-fullscreen.js?v=15'
import {music} from './audio.js'
import {start,goal,fly,dist,gardens,nearest,record,unlocked,travel,tell,lights} from './sim.js'
import {world} from './view.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),guide=$('instruction-modal'),atlas=$('atlas')
const view=world(canvas),sound=music(),keys=new Set()
let saved,rev=0,muted=false,noSave=false
try{saved=JSON.parse(localStorage.getItem('bloomwake1'))}catch{}
let s=start(saved)
function save(){
 if(rev===s.revision)return
 rev=s.revision
 try{localStorage.setItem('bloomwake1',record(s))}catch{noSave=true}
}
function mute(){
 muted=sound.toggle()
 $('sound').textContent=muted?'Sound off':'Sound on'
}
function home(){clear();travel(s,0)}
$('restart-button').onclick=home
$('sound').onclick=mute
addEventListener('vibecade:restart',e=>{e.preventDefault();if(!paused)home()})
function map(){
 pause(atlas)
 const spot=s.track===8?{name:'Lantern hive',guide:'Find the moving lights under the moon. Each firefly you touch flies home to light the hive.'}:gardens[s.track]
 atlas.innerHTML='<section><small>FLIGHT LOG</small><h2>'+ (spot?.name||'Pearl hunt')+'</h2><p>'+(spot?.guide||'Look beside the snails at the edges of the garden.')+'</p><p>Rush along gold leaves for a tailwind.</p><svg viewBox="-150 -150 300 300" aria-label="Map, north up">'+gardens.map(g=>'<circle cx="'+g.x+'" cy="'+g.z+'" r="30" fill="'+(s.clear.includes(g.id)?'#5acba6':s.track===g.id?'#ffcc55':'#ecedb5')+'"/><text x="'+g.x+'" y="'+(g.z+7)+'" text-anchor="middle" font-size="22">'+(g.id+1)+'</text>').join('')+'<circle cx="'+s.x+'" cy="'+s.z+'" r="10" fill="#ff4848" stroke="white" stroke-width="3"/></svg></section><section id="paths"></section>'
 const add=(name,fn)=>{
 let b=document.createElement('button');b.textContent=name;b.onclick=fn;$('paths').appendChild(b);return b
 }
 add('Resume',()=>pause()).focus()
 add('Controls',()=>pause(guide))
 add($('sound').textContent,()=>{mute();sound.pause();map()})
 for(let g of gardens){
 let cleared=s.clear.includes(g.id)
 let b=add((g.id+1)+'  '+g.name+(cleared?' ✓ Visit':''),()=>{
 s.gate=0;s.race=false
 if(cleared){travel(s,g.id);pause()}
 else{s.track=g.id;map()}
 })
 b.disabled=g.id===6&&s.clear.length<6
 if(s.track===g.id)b.className='active'
 }
 if(s.clear.includes(2))add('Race again • '+s.best.toFixed(2)+'s',()=>{travel(s,2);s.x=45;s.z=2;s.track=2;s.race=true;pause()})
 add('Pearls '+s.shells.length+'/6',()=>{s.gate=0;s.race=false;s.track=7;map()})
 if(s.night)add('Fireflies '+lights.filter(p=>s.done.includes(p.id)).length+'/6',()=>{s.gate=0;s.race=false;s.track=8;map()})
 add(unlocked(s)?s.night?'Daylight':'Moonlight':'Moonlight • 3 pearls',()=>{s.night=!s.night;if(!s.night&&s.track===8)s.track=7;s.revision++;save();pause()}).disabled=!unlocked(s)
 add('New garden',()=>{
 $('paths').innerHTML='<p>Erase all blooms, pearls and race times?</p>'
 add('Keep garden',map).focus()
 add('Erase and start',()=>{s=start();rev=-1;save();pause()})
 })
 if(noSave)$('paths').append('Storage unavailable • progress lasts this visit')
}
atlas.oncancel=e=>{e.preventDefault();pause()}
$('chart').onclick=$('map').onclick=map
let x=0,z=0,boost=false,pointer=null,last=0,paused=false
function clear(){x=z=0;keys.clear();pointer=null;boost=false;$('rush').classList.remove('on')}
function pause(dialog){
 clear();paused=!!dialog;document.body.classList.toggle('paused',paused)
 for(let d of [guide,atlas])if(d.open)d.close()
 guide.classList.toggle('is-visible',dialog===guide)
 if(dialog){sound.pause();dialog.showModal()}
 else {canvas.focus();sound.play()}
}
guide.oncancel=e=>e.preventDefault()
$('instruction-close').onclick=()=>{try{sessionStorage.bloomGuide=1}catch{}pause()}
$('help-button').onclick=()=>pause(guide)
let first=true
try{first=!sessionStorage.bloomGuide}catch{}
if(first)pause(guide)
else if(document.body.classList.contains('touch-device')){paused=true}
else document.body.classList.remove('paused')
addEventListener('pointerdown',()=>{if(!paused)sound.play()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(guide)})
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{mode:'analog',profile:'precision',onChange:(a,b)=>{x=a;z=b}})
function hold(el,fn){
 el.onpointerdown=e=>{if(!paused){e.preventDefault();el.setPointerCapture(e.pointerId);fn(e)}}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>fn(null)
}
hold(canvas,e=>pointer=e)
canvas.onpointermove=e=>{if(pointer)pointer=e}
hold($('rush'),e=>{$('rush').classList.toggle('on',boost=!!e)})
addEventListener('vibecade:reset-input',clear)
addEventListener('blur',()=>{if(!paused)pause(guide)})
addEventListener('keydown',e=>{
 if(paused)return
 if(e.target.closest('button')&&['Space','Enter'].includes(e.code))return
 sound.play()
 if(!e.repeat){
 if(e.code==='Tab'||e.code==='KeyT'){e.preventDefault();map();return}
 if(['KeyP','Slash','Escape'].includes(e.code)){pause(guide);return}
 if(e.code==='KeyR')home()
 if(e.code==='KeyM')mute()
 }
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
const pressed=(a,b)=>+(keys.has(a)||keys.has(b))
function frame(now){
 const dt=Math.min(.06,(now-last)/1000);last=now
 if(!paused){
 let u=x+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),v=z+pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')
 if(pointer){let b=canvas.getBoundingClientRect();u=(pointer.clientX-b.left-b.width*.5)/85;v=(pointer.clientY-b.top-b.height*.57)/65}
 fly(s,u,v,boost||keys.has('Space'),dt)
 let g=goal(s)
 save();sound.update(s)
 $('region').textContent=nearest(s,gardens).name
 $('stats').textContent=s.clear.filter(i=>i<6).length+'/6 awake • '+(s.wet>=0?'Dew held':s.dye>=0&&s.track===5?['Ruby','Blue','Violet'][s.dye]:s.pollen+' pollen')
 $('toast').textContent=s.ttl>0?s.msg:''
 $('task').textContent=g.label+' · '+Math.ceil(dist(s,g))
 $('arrow').style.transform='rotate('+Math.atan2(g.x-s.x,s.z-g.z)+'rad)'
 view(s,$('aim'))
 }
 requestAnimationFrame(frame)
}
new ResizeObserver(()=>view(s,$('aim'))).observe(canvas)
$('load').hidden=true
requestAnimationFrame(frame)
