import '../mobile-fullscreen.js?v=15';
import {faces,trails,clamp,turn,foot} from './mountain.js';
import {session,arrive,chair,skip,stop,go,note,update,step} from './ride.js';
import {snowName} from './conditions.js';
import {tap} from './freestyle.js';
import {world} from './view.js';
import {atlas,clock} from './atlas.js';
import {station} from './station.js';
import {routes,valleyTick} from './valley.js';
import {ambience} from './audio.js';

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas');
const s=session(),view=world(canvas),sound=ambience(),guide=$('instruction-modal'),map=$('atlas');
const portrait=$('portrait'),upright=matchMedia('(orientation:portrait) and (max-width:900px)');
const saveKey='stillpine-journal-v1';
let seen=false,paused=true,first=true,returnGuide=false,auto=0,elapsed=0,anchor=null,jx=0,jy=0,jump=false;
const keys=new Set(),held=new Map();
s.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
s.bests=routes.map(()=>0);
const stored=['bests','hour','clock','board','first','explored','tracks','species','spots','vertical','meters','airtime'];
try{
  seen=sessionStorage.getItem('stillpine-seen')==='1';
  const data=JSON.parse(localStorage.getItem(saveKey));
  if(data)for(const k of stored)if(typeof data[k]===typeof s[k])s[k]=data[k];
}catch{}
s.bests=routes.map((_,i)=>Number.isFinite(s.bests?.[i])?s.bests[i]:0);
function save(){
  try{localStorage.setItem(saveKey,JSON.stringify(Object.fromEntries(stored.map(k=>[k,s[k]]))));}catch{}
}
function clear(){
  s.tap=null;stickDir='';keys.clear();anchor=null;jx=jy=0;jump=false;held.clear();
  document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
}
function text(id,value){if($(id).textContent!==value)$(id).textContent=value;}
function scenic(on=false){
  document.body.classList.toggle('scenic',on);
}
// Keep the current run or dialog intact while the phone is upright.
function syncOrientation(){
  clear();elapsed=0;
  if(upright.matches){
    sound.update(null);
    if(!portrait.open)portrait.showModal();
  }else if(portrait.open)portrait.close();
}
portrait.oncancel=e=>e.preventDefault();
upright.addEventListener('change',syncOrientation);
function display(panel=null){
  scenic();
  clear();elapsed=0;paused=!!panel;
  if(portrait.open)portrait.close();
  if(guide.open)guide.close();
  if(map.open)map.close();
  if($('station').open)$('station').close();
  document.body.classList.toggle('paused',paused);
  $('hud').hidden=paused;
  guide.classList.toggle('is-visible',panel===guide);
  if(panel){
    sound.update(null);save();
    panel.showModal();panel.scrollTop=0;
  }else{
    sound.start();first=false;
    try{sessionStorage.setItem('stillpine-seen','1');}catch{}
    canvas.focus({preventScroll:true});
    hud();
  }
  // Let the shared returning-player dialog open before placing the
  // rotation prompt on top of it.
  if(upright.matches)requestAnimationFrame(syncOrientation);
  view.resize();view.draw(s);
}
function help(){
  text('instruction-close',first?(s.board?'Start boarding':'Start skiing'):'Resume');
  display(guide);
}
function pick(id){
  arrive(s,id);s.zoom=false;display();
  note(s,faces[s.face][0]+' · '+trails[id].name);
}
const chart=atlas(s,pick,f=>{chair(s,f);s.zoom=false;display();});
function openMap(){
  returnGuide=first&&guide.open;
  chart.show(s.face);
  text('resume',returnGuide?'Back':'Return');
  display(map);
}
function back(){
  if(returnGuide)help();
  else{if(s.mode==='summit')s.mode='still';display();}
}
const valley=station(s,{text,display,chair});
function action(){
  if(valley.button(0))return;
  if(s.mode==='lift')skip(s);
  else if(s.mode==='ski')stop(s);
  else if(s.mode==='still')go(s);
  s.zoom=false;
  if(s.mode==='summit')openMap();
}
function change(){
  if(valley.active()){valley.button(2);return;}
  if(s.mode==='lift'||s.air)return;
  if(s.mode==='ski')stop(s);
  s.board=!s.board;note(s,s.board?'Snowboard':'Skis');save();
}
function focusView(){
  if(s.mode==='tube'&&s.tube.r.luge){jump=true;return;}
  if(valley.active()){valley.button(1);return;}
  if(s.mode==='lift'||s.mode==='still'||s.mode==='base')s.zoom=!s.zoom;
  else{s.first=!s.first;note(s,s.first?'First person':'Follow camera');}
}
function pan(){
  if(s.mode==='lodge'&&s.lodge.seat==='sauna')s.angle=Math.PI;
  else s.angle=0;
  s.tilt=0;s.zoom=false;
}
function mute(){
  const on=sound.toggle();text('mute',on?'Sound on':'Sound off');
  $('sound').setAttribute('aria-pressed',on);
}
function reset(){
  if(paused)return;
  if(!valley.restart())pick(s.trail);
}
function hud(){
  if(s.mode==='ski'||s.mode==='hit')scenic();
  text('time',clock(s.hour));
  text('sun',s.hour<6||s.hour>18?'☾':'☀');
  text('toast',s.ttl>0?s.notice:'');
  $('hit').style.opacity=String(s.hit/1.3);
  valley.hud();
  if(valley.active())return;
  const t=trails[s.trail],lift=s.mode==='lift',moving=s.mode==='ski';
  const free=Math.abs(s.loc.side)>s.loc.w+3;
  text('region',faces[s.face][0]+(lift?' · Lift':free?' · Off piste':' · '+(t.id+1)));
  text('trail',lift?faces[s.face][1]+' chair':free?'Backcountry':t.name);
  text('surface',lift?'':snowName(s.snow));
  text('height',Math.round(2345+s.y)+' m');
  text('speed',lift?Math.ceil((1-s.ride)*116)+' s':moving?Math.round(3.6*s.speed)+' km/h':s.board?'Board':'Skis');
  const a=lift?'Skip ride':moving?'Stop':'Glide';
  text('action-key',a+'  ·  F');text('action',a);
  text('change',s.board?'Skis':'Snowboard');
  text('look',s.angle||s.tilt||s.zoom?'Recenter':moving?(s.first?'Follow camera':'First person'):s.zoom?'Recenter':'Zoom');
  $('change').hidden=lift;
  const mobil=document.body.classList.contains('touch-device');
  const hint=lift||!moving?(mobil?'Drag to look · Tap to hide HUD':'Drag to look · Click snow to hide controls'):mobil?'Stick to carve':'Space · Jump';
  text('tips',s.mode==='hit'?'':moving&&free?(s.loc.side>0?'‹  '+s.loc.tr.name:s.loc.tr.name+'  ›')+' · '+Math.ceil(Math.abs(s.loc.side)-s.loc.w)+' m':moving&&s.loc.r>foot-140?'Valley station ahead':s.angle||s.tilt?(mobil?'Double tap to recenter':'X · Recenter'):s.time<10||lift||!moving&&s.stopTime<7?hint:'');
  text('jump',moving?'Jump':lift?'Center':'Gear');
  text('brake',moving?'Brake':'Zoom');
  $('camera').title=moving?'Change view (C)':'Zoom (C)';
}
$('instruction-close').onclick=()=>{sound.start();const play=first;display();if(play)go(s);};
$('guide-map').onclick=$('map').onclick=openMap;
$('resume').onclick=back;
$('action-key').onclick=$('action').onclick=action;
$('change').onclick=change;
$('look').onclick=()=>{if(s.mode==='tube'){jump=true;return;}if(!valley.active()&&(s.angle||s.tilt||s.zoom))pan();else focusView();};
$('camera').onclick=focusView;
$('change').addEventListener('pointerdown',e=>{
  if(s.mode==='tube'){e.target.setPointerCapture(e.pointerId);held.set('brake',e.pointerId);}
});
$('change').onlostpointercapture=()=>held.delete('brake');
$('help-button').onclick=help;
$('restart-button').onclick=reset;
$('sound').onclick=$('mute').onclick=mute;
guide.oncancel=e=>{e.preventDefault();if(!first)display();};
map.oncancel=e=>{e.preventDefault();back();};
const bindings={KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R',
  KeyW:'U',ArrowUp:'U',KeyS:'D',ArrowDown:'D',Space:'J'};
window.addEventListener('keydown',e=>{
  const k=e.code;
  if(portrait.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(paused){
    if(map.open&&k==='KeyT'){e.preventDefault();back();}
    return;
  }
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab','Slash','Escape'].includes(k))e.preventDefault();
  if(e.repeat)return;
  keys.add(k);tap(s,bindings[k]);
  if(k==='KeyH'&&s.mode!=='ski'&&s.mode!=='tube')scenic(!document.body.classList.contains('scenic'));
  if(k==='KeyM')mute();
  if(k==='KeyF'||k==='Enter'){e.preventDefault();action();}
  if(k==='KeyC')focusView();
  if(k==='KeyB')change();
  if(k==='KeyR')reset();
  if(k==='KeyT'||k==='Tab')openMap();
  if(k==='Slash'||k==='KeyP'||k==='Escape')help();
  if(k==='KeyX')pan();
  if(k==='Space'){
    if(s.mode==='ski'||s.mode==='tube')jump=true;else action();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
let stickDir='';
function moveStick(x,y){
  jx=x;jy=y;
  const strength=Math.max(Math.abs(x),Math.abs(y));
  if(strength<.2){stickDir='';return;}
  if(strength<.53||paused)return;
  const dir=Math.abs(x)>Math.abs(y)?(x>0?'R':'L'):(y>0?'D':'U');
  if(dir!==stickDir)tap(s,dir);
  stickDir=dir;
}
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{mode:'analog',profile:'precision',onChange:moveStick});
for(const id of ['action','jump','brake']){
  const b=$(id);
  // Complete the tap before opening a dialog under the same finger.
  if(id!=='action')b.onclick=()=>{
    if(!paused&&valley.active()&&s.mode!=='tube')valley.button(id==='jump'?1:2);
  };
  b.onpointerdown=e=>{
    // A skip opens the map. Consume the complete tap before changing panels.
    if(id==='action'||paused||(valley.active()&&s.mode!=='tube'))return;
    e.preventDefault();
    b.setPointerCapture(e.pointerId);held.set(id,e.pointerId);b.classList.add('held');
    tap(s,id==='jump'?'J':'D');
    if(id==='jump'){
      if(s.mode==='ski'||s.mode==='tube')jump=true;
      else if(s.mode==='still')change();else pan();
    }
    if(id==='brake'&&s.mode!=='ski'&&s.mode!=='tube')focusView();
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
    if(held.get(id)===e.pointerId){b.classList.remove('held');held.delete(id);
    }
  };
}
canvas.onpointerdown=e=>{
  if(paused||s.mode==='tube')return;
  sound.start();
  canvas.setPointerCapture(e.pointerId);
  anchor={start:performance.now(),id:e.pointerId,x:e.clientX,y:e.clientY,h:s.angle,v:s.tilt};
};
canvas.onpointermove=e=>{
  if(anchor?.id!==e.pointerId)return;
  if(s.mode==='lodge')s.lodge.manualLook=true;
  s.angle=turn(anchor.h-(e.clientX-anchor.x)*4.1/canvas.clientWidth);
  s.tilt=clamp(anchor.v+(e.clientY-anchor.y)*1.85/canvas.clientHeight,-1,1);
};
canvas.onpointerup=e=>{
  if(anchor?.id!==e.pointerId)return;
  if(s.mode!=='ski'&&s.mode!=='hit'&&s.mode!=='base'&&performance.now()-anchor.start<440&&Math.hypot(e.clientX-anchor.x,e.clientY-anchor.y)<6){
    scenic(!document.body.classList.contains('scenic'));
  }
  anchor=null;
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===anchor?.id)anchor=null;};
canvas.ondblclick=pan;
window.addEventListener('vibecade:reset-input',clear);
window.addEventListener('vibecade:restart',e=>{e.preventDefault();reset();});
window.addEventListener('pagehide',save);
window.addEventListener('blur',()=>{clear();if(!paused)help();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)help();});
function simulate(){
  const id=s.event;
  const down=k=>Number(keys.has(k));
  const steering=(down('KeyD')||down('ArrowRight'))-(down('KeyA')||down('ArrowLeft'));
  const push=down('KeyW')||down('ArrowUp'),brake=down('KeyS')||down('ArrowDown');
  const ski=s.mode==='ski';
  if(s.mode==='lodge'||s.mode==='tube'){
    valleyTick(s,{x:s.mode==='tube'?steering||jx:down('KeyD')-down('KeyA'),
      y:(push?1:brake?-1:-jy),look:down('ArrowRight')-down('ArrowLeft')+down('KeyE')-down('KeyQ')+jx,
      pitch:down('KeyI')-down('KeyK'),jump,push:push||jy<-.42,brake:brake||jy>.4||held.has('brake')});
    if(s.mode==='tube'&&s.tube.done)valley.finish();
  }else update(s,{x:steering||jx,push:push||(ski&&jy<-.42),brake:brake||jy>.4||held.has('brake'),jump,
    look:down('KeyE')-down('KeyQ')+(ski?0:steering||jx),pitch:down('KeyI')-down('KeyK')+(ski?0:-jy)});
  jump=false;
  if(s.event!==id)sound.sound(s.sound);
  if(s.mode==='summit')openMap();
  if(s.time-auto>6){save();auto=s.time;}
}
let last=performance.now();
function frame(now){
  const dt=Math.min(.15,Math.max(0,(now-last)/1000));last=now;
  if(!paused&&!upright.matches){
    elapsed+=dt;
    while(elapsed>=step&&!paused){elapsed-=step;simulate();}
    if(!paused){view.draw(s,dt);sound.update(s);hud();}
  }
  requestAnimationFrame(frame);
}
arrive(s,0);
if(seen)display();else help();
new ResizeObserver(()=>{view.resize();view.draw(s);}).observe($('playfield'));
if(location.hostname==='127.0.0.1'&&location.search==='?test')window.snowTest={s,simulate,get paused(){return paused||upright.matches},visit:(id,r)=>{arrive(s,id,r);view.draw(s);}};
requestAnimationFrame(frame);
