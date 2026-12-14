import '../mobile-fullscreen.js?v=15';
import {tracks,fleet,course,grid,tick,step,angle} from './race.js';
import {view} from './view.js';
import {sound} from './audio.js';

const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),menu=$('instruction-modal'),results=$('results');
const rotate=$('rotate'),upright=matchMedia('(orientation:portrait) and (max-width:950px)');
const world=view(canvas),audio=sound();
let mode='garage',race,model=0,index=0,timeLeft=0,elapsed=0,joy=0,boost=false,jump=false,records={},seen=false;
const keys=new Set(),holds=new Map();
const fmt=t=>Math.floor(Math.round(t*100)/6000)+':'+(Math.round(t*100)%6000/100).toFixed(2).padStart(5,'0');
const pad=n=>String(n).padStart(2,'0');
const ordinal=n=>n+(['','st','nd','rd'][n]||'th');
const saveKey='breakwater-results-1';
try{
  seen=sessionStorage.getItem('breakwater-guide')==='seen';
  records=JSON.parse(localStorage.getItem(saveKey))||{};
  index=Number(localStorage.getItem('breakwater-course'))||0;
  model=Number(localStorage.getItem('breakwater-model'))||0;
  if(!tracks[index])index=0;
  if(!fleet[model])model=0;
}catch{}
function label(id,value){
  if($(id).textContent!==value)$(id).textContent=value;
}
function clear(){
  keys.clear();joy=0;jump=boost=false;holds.clear();
  document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));
}
// Preserve the race, countdown or open menu while the phone is upright.
function syncOrientation(){
  clear();elapsed=0;
  if(upright.matches){
    audio.engine(null);
    if(!rotate.open)rotate.showModal();
  }else if(rotate.open)rotate.close();
}
rotate.oncancel=e=>e.preventDefault();
upright.addEventListener('change',syncOrientation);
function setMode(next){
  mode=next;elapsed=0;clear();
  if(rotate.open)rotate.close();
  const live=mode==='race';
  document.body.classList.toggle('paused',!live);
  $('hud').hidden=!live;
  if(!live)audio.engine(null);
  if(menu.open)menu.close();
  if(results.open)results.close();
  menu.classList.toggle('is-visible',mode==='garage'||mode==='pause');
  menu.classList.toggle('pausing',mode==='pause');
  $('garage').hidden=mode!=='pause';
  if(menu.classList.contains('is-visible')){
    label('instruction-close',mode==='pause'?'Resume':'Race  ›');
    menu.showModal();$('instruction-close').focus({preventScroll:true});
    menu.scrollTop=0;
  }
  if(mode==='results')results.showModal();
  if(live)canvas.focus({preventScroll:true});
  if(upright.matches)syncOrientation();
  world.resize();
}
function guide(visible){
  $('guide').hidden=!visible;
  label('guide-toggle',visible?'Hide tips':'Controls');
}
function select(){
  const t=race?.track.index===index?race.track:course(index),spec=fleet[model];
  race=grid(t,model);
  label('series','World tour   /   '+tracks.filter(t=>records[t.index]?.place<=t.goal).length+' of 7 qualified');
  label('stage','Circuit '+pad(index+1)+' / 07   ·   '+(t.goal===1?'Win': 'Top '+t.goal));
  label('track',t.name);
  label('sea',t.sea+'  •  3 laps  •  '+(t.length*3/1000).toFixed(2)+' km');
  label('hull',spec.name+'  '+pad(spec.number));
  label('type',spec.note);
  document.documentElement.style.setProperty('--paint',spec.color);
  $('specs').innerHTML=[['Speed',spec.speed/33],['Handling',spec.grip/1.3],['Turbo',spec.jet/5]].map(([s,v])=>
    '<div>'+s+'<div class="bar"><div style="width:'+v*100+'%"></div></div></div>').join('');
  const best=records[index];
  $('record').innerHTML=Number.isInteger(best?.place)?'Best time <strong>'+fmt(best.time)+'</strong> Best place '+ordinal(best.place):'';
  world.place(race,model);
  world.draw(race,true);
}
function garage(){
  setMode('garage');guide(!seen);select();
}
function pause(){
  if(mode!=='race')return;
  setMode('pause');guide(true);
  label('series',race.track.name+'   /   Race paused');
}
function start(reset=true){
  audio.unlock();
  if(reset){
    race=grid(race.track,model);timeLeft=3;
    label('title',race.track.name);
    setupMap(race.track);
    if(!upright.matches)audio.fx('start');
  }
  seen=true;
  try{
    sessionStorage.setItem('breakwater-guide','seen');
    localStorage.setItem('breakwater-course',index);
    localStorage.setItem('breakwater-model',model);
  }catch{}
  setMode('race');hud();world.draw(race,false);
}
function finish(){
  const {p,track,place}=race,win=place<=track.goal;
  const best=records[index];
  records[index]={time:Math.min(p.finish,best?.time??Infinity),place:Math.min(place,best?.place??6)};
  try{localStorage.setItem(saveKey,JSON.stringify(records));}catch{}
  setMode('results');
  const complete=tracks.every(t=>records[t.index]?.place<=t.goal);
  label('raced',track.name+'  /  '+p.spec.name+'  /  '+fmt(p.finish));
  label('headline',ordinal(place)+'  ·  '+(win?(complete?'Tour complete':'Qualified'):'Try again'));
  label('result',(p.finish<(best?.time??Infinity)?'Personal best   •   ':'')+p.perfect+' timed jumps  •  '+p.rings+' sky rings  •  '+p.bestAir.toFixed(2)+' s longest air');
  $('laps').innerHTML=p.lapTimes.map((n,i)=>'<div><span>Lap '+(i+1)+'</span><b>'+fmt(n)+'</b></div>').join('');
  label('again',win&&index<6?'Next circuit':'Race again');
  $('again').onclick=()=>{
    if(win&&index<6){index++;garage();}
    else start();
  };
  audio.fx(win?'win':'lap');
}

let dots=[],mapPoint;
function setupMap(t){
  const xs=t.pts.map(p=>p.x),zs=t.pts.map(p=>p.z);
  const left=Math.min(...xs),top=Math.min(...zs);
  const scale=400/Math.max(Math.max(...xs)-left,Math.max(...zs)-top);
  mapPoint=p=>[(p.x-left)*scale,(p.z-top)*scale];
  const points=t.pts.filter((_,i)=>i%6===0).map(mapPoint).join(' ');
  $('map').innerHTML='<polygon points="'+points+'" fill="#01203966" stroke="#082138" stroke-width="24"/>'+
    '<polygon points="'+points+'" fill="none" stroke="white" stroke-width="11"/>'+
    race.riders.slice().reverse().map(b=>'<circle r="'+(b.i?12:19)+'" fill="'+(b.i?'#ff6935':'#fff522')+'" stroke="#031c34" stroke-width="5"/>').join('');
  dots=Array.from($('map').querySelectorAll('circle')).reverse();
}
function hud(){
  const {p,track:t,time,place,note,ttl}=race;
  const hot=p.boost>0;
  const leader=place===1;
  const rival=race.riders.reduce((closest,b)=>{
    if(!b.i||(!leader&&b.s<=p.s&&!b.finish))return closest;
    return !closest||Math.abs(b.s-p.s)<Math.abs(closest.s-p.s)?b:closest;
  },null);
  label('gap',rival?(rival.finish?rival.name+' finished':(leader?'Lead over ':'Chasing ')+rival.name+'  ·  '+Math.round(Math.abs(p.s-rival.s))+' m'):'');
  label('lap',String(Math.min(3,1+Math.floor(p.s/t.length))));
  label('place',String(place));label('clock',fmt(time));label('speed',String(Math.round(p.speed*3.6)));
  label('charge',hot?'Turbo  '+p.boost.toFixed(1)+' s':(p.draft?'Draft ':'Turbo ')+Math.floor(p.tank)+'%');
  $('fuel').style.width=(hot?100*p.boost/p.spec.jet:p.tank)+'%';
  $('turbo').classList.toggle('empty',p.tank<30&&!hot);
  label('count',timeLeft>0?String(Math.ceil(timeLeft)):time<.65?'GO':'');
  const turn=angle(t.at(p.s+45).h-t.at(p.s+12).h);
  const warning=Math.abs(turn)>.61?(turn>0?'Right  ››':'‹‹  Left'):'';
  label('notice',ttl>0?note:warning);
  const tip=p.air?p.air.toFixed(1)+' s  air':p.ready?'Jump now':p.ramp?'Aim for gold':time<4?'Auto throttle':p.draft?'Drafting':'';
  label('tip',tip);$('tip').classList.toggle('ready',p.ready);
  for(const b of race.riders){
    const [x,y]=mapPoint(b);
    dots[b.i].setAttribute('cx',x);dots[b.i].setAttribute('cy',y);
  }
}
function simulate(){
  if(timeLeft>0){
    const old=Math.ceil(timeLeft);
    timeLeft=Math.max(0,timeLeft-step);
    if(old!==Math.ceil(timeLeft))audio.fx(timeLeft?'start':'go');
    return;
  }
  const id=race.event;
  const x=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  tick(race,{x:x||joy,brake:keys.has('ArrowDown')||keys.has('KeyS')||holds.has('brake'),jump,turbo:boost});
  boost=jump=false;
  if(id!==race.event)audio.fx(race.sound);
  if(race.p.finish)finish();
}
let last=performance.now();
function frame(now){
  const dt=Math.min(.18,(now-last)/1000);last=now;
  if(mode==='race'&&!upright.matches){
    elapsed+=dt;
    while(elapsed>=step&&mode==='race'){elapsed-=step;simulate();}
    if(mode==='race'){
      hud();world.draw(race,false,dt);audio.engine(race.p);
    }
  }
  requestAnimationFrame(frame);
}
function toggle(){
  const on=audio.toggle();
  $('sound').setAttribute('aria-pressed',String(on));
  label('audio',on?'Sound on':'Sound off');
}
$('prev').onclick=()=>{index=(index+6)%7;select();};
$('next').onclick=()=>{index=(index+1)%7;select();};
$('left').onclick=()=>{model=(model+3)%4;select();};
$('right').onclick=()=>{model=(model+1)%4;select();};
$('guide-toggle').onclick=()=>guide($('guide').hidden);
$('instruction-close').onclick=()=>start(mode==='garage');
$('garage').onclick=$('back').onclick=garage;
$('pause').onclick=$('help-button').onclick=pause;
$('sound').onclick=$('audio').onclick=toggle;
$('restart-button').onclick=()=>start();
for(const d of [menu,results])d.oncancel=e=>{e.preventDefault();if(mode==='pause')start(false);};
window.addEventListener('keydown',e=>{
  const k=e.code;
  if(rotate.open||e.metaKey||e.altKey||e.ctrlKey)return;
  if(k==='KeyM'&&!e.repeat)toggle();
  if(k==='KeyR'&&mode!=='garage'&&!e.repeat){start();return;}
  if(mode==='garage'&&k.startsWith('Arrow')){
    e.preventDefault();
    $({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'prev',ArrowDown:'next'}[k]).click();return;
  }
  if(mode==='pause'&&k==='KeyP'&&!e.repeat){start(false);return;}
  if(mode!=='race')return;
  if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Escape','Slash'].includes(k))e.preventDefault();
  if(e.repeat)return;
  if(['Slash','Escape','KeyP'].includes(k)){pause();return;}
  keys.add(k);
  if(k==='Space')jump=true;
  if(k.startsWith('Shift'))boost=true;
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{mode:'horizontal',profile:'precision',onChange:x=>{joy=x;}});
for(const name of ['turbo','brake','jump']){
  const button=$(name);
  button.onpointerdown=e=>{
    e.preventDefault();if(mode!=='race')return;
    button.setPointerCapture(e.pointerId);holds.set(name,e.pointerId);button.classList.add('pressed');
    if(name==='turbo')boost=true;
    if(name==='jump')jump=true;
  };
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
    if(holds.get(name)!==e.pointerId)return;
    button.classList.remove('pressed');holds.delete(name);
  };
}
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
window.addEventListener('vibecade:reset-input',clear);
window.addEventListener('vibecade:restart',e=>{e.preventDefault();if(mode!=='garage')start();});
new ResizeObserver(()=>{world.resize();world.draw(race,mode==='garage');}).observe($('playfield'));
garage();
if(location.hostname==='127.0.0.1'&&location.search==='?test'){
  window.inspectGP=()=>({race,joy,mode,timeLeft,simulate,clear,keys});
}
requestAnimationFrame(frame);
