import {frameBudget} from '../outdoors.js';
import * as T from './vendor/three.module.min.js';
import {events,places,weather,quota,flareLimit,pass,course,launch,advance,deploy,clamp,say,range} from './flight.js';
import {finishGlide} from './soaring.js';
import {build} from './world.js';
import {judge,portfolio,shortlist} from './judging.js';
import '../mobile-fullscreen.js?v=15';

const $=id=>document.getElementById(id);
const guide=$('instruction-modal'),results=$('results'),canvas=document.querySelector('canvas');
const rotate=$('rotate'),upright=matchMedia('(orientation:portrait) and (max-width:900px), (orientation:portrait) and (pointer:coarse)');
const mobile=()=>document.body.classList.contains('touch-device');
const small=matchMedia('(max-width:900px),(pointer:coarse)').matches;
const budget=frameBudget(small,fit);
const render=new T.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'});
const icons=[
'M22 3 Q24 0 26 3 L27 17 46 27 46 31 27 27 26 39 33 43 33 46 24 44 15 46 15 43 22 39 21 27 2 31 2 27 21 17Z',
'M2 34 24 10 46 34 24 27Z M24 10V34 M19 35L24 27 29 35Z',
'M3 24a21 19 0 0 1 42 0q-6-5-11 0-10-5-20 0-5-5-11 0ZM3 24l18 13h6l18-13M14 24l8 13v7h4v-7l8-13M14 24q0-14 10-19 10 5 10 19',
'M5 9h13M30 9h13M11 9v10l13 4 13-4V9M5 39h13M30 39h13M11 39V29l13-4 13 4v10M19 19h10v11H19Z',
'M14 9q4-9 8 0v22h-8ZM26 9q4-9 8 0v22h-8ZM14 12H9v15h5M34 12h5v15h-5M14 36l4 9 4-9M26 36l4 9 4-9M22 15h4M22 26h4'
];
const descriptions=[
  'Hold power to take off. Bank to turn, then release to fly straight. Collect rings in any order. Follow the arrow to the runway and land below 40 m/s.',
  'Collect rings in any order before time runs out. Land on the target for a bonus.',
  'Turn left or right. Lean forward for speed, hold for a vertical dive, pull back to slow. Deploy near 125 m. Flare just before landing and release before stalling. Faster landings score more.',
  'Set three waypoints. Look for brief wildlife sightings and frame several subjects for bonuses. Shoot up to 20 photos and submit six.',
  'Boost between rings against the clock. Release to cruise, brake on approach and guide your descent onto the pad.'
];
const actions=['Power','Flare','Deploy','Shoot','Boost'];
const saveKey='summit-circuit-v1';
let records=range(3).map(()=>range(5).fill(0)),seen=false;
try{
  const saved=JSON.parse(localStorage.getItem(saveKey));
  if(saved?.length===3&&saved.every(a=>a.length===5))records=saved;
  seen=!!sessionStorage.getItem(saveKey);
}catch{}
const cleared=r=>records[r].every(v=>v>=pass[r]);
const unlocked=()=>cleared(0)?cleared(1)?2:1:0;
const pending=r=>Math.max(0,records[r].findIndex(v=>v<pass[r]));
let round=unlocked(),mode=pending(round),c,s,world,phase='board',last=0,photos=[],picks=[],joyX=0,joyY=0,muted=false;
let audio,engine,volume,drag;
const held=new Set();
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
function audioOn(){
  if(muted||!window.AudioContext)return;
  if(!audio){
    audio=new AudioContext();
    engine=audio.createOscillator();volume=audio.createGain();volume.gain.value=0;
    engine.type='triangle';engine.connect(volume).connect(audio.destination);engine.start();
  }
  audio.resume().catch(()=>{});
}
function silence(){
  if(!volume)return;
  volume.gain.cancelScheduledValues(audio.currentTime);
  volume.gain.setValueAtTime(0,audio.currentTime);
}
function beep(freq,duration=.16){
  if(!audio||muted)return;
  const tone=audio.createOscillator(),gain=audio.createGain();
  tone.frequency.value=freq;gain.gain.value=.09;
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
  tone.connect(gain).connect(audio.destination);tone.start();tone.stop(audio.currentTime+duration);
}
function clearInput(){
  held.clear();drag=null;joyX=joyY=0;
  document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'));
  window.dispatchEvent(new Event('vibecade:reset-input'));
}
// Keep the active flight or dialog intact while the phone is upright.
function syncOrientation(){
  clearInput();last=performance.now();
  if(upright.matches){
    silence();
    if(!rotate.open)rotate.showModal();
  }else if(rotate.open)rotate.close();
}
rotate.oncancel=e=>e.preventDefault();
upright.addEventListener('change',syncOrientation);
function state(next){
  if(rotate.open)rotate.close();
  phase=next;clearInput();last=performance.now();
  const playing=next==='play'||next==='ready';
  document.body.classList.toggle('paused',!playing);
  $('hud').hidden=!playing;
  if(!playing)silence();
  if(playing)canvas.focus({preventScroll:true});
  // Put the rotation prompt above any launch or pause dialog.
  if(upright.matches)requestAnimationFrame(syncOrientation);
}
function fit(){
  const {clientWidth:w,clientHeight:h}=$('playfield');
  if(!w||!h)return;
  const scale=small?budget.scale*Math.min(1.35,devicePixelRatio,Math.sqrt(1250000/(w*h))):Math.min(1.35,devicePixelRatio,1920/w);
  render.setSize(Math.round(w*scale),Math.round(h*scale),false);
}
function resize(){fit();draw();}
function draw(){
  if(!world)return;
  world.camera.aspect=canvas.clientWidth/canvas.clientHeight;
  world.pose(s,phase==='board');
  world.reflect(render);
  render.render(world.scene,world.camera);
  if(phase==='play'||phase==='ready')hud();
}
function select(r,m){
  world?.dispose();round=r;mode=m;
  c=course(mode,round);s=launch(c);world=build(c,small);photos=[];
  text('stage','Round 0'+(r+1)+' / '+places[r]);text('event',events[m]);
  text('speed-label',c.dive?'Horizontal':'Speed');
  text('power',actions[m]);text('brake',c.drone?'Slow':'Brake');
  $('brake').hidden=c.glide||c.dive;
  $('pilot-mode').hidden=$('review').hidden=$('zoom').hidden=$('finder').hidden=!c.drone;
  $('aim').hidden=true;
  $('runway').hidden=!c.plane;$('timer').hidden=c.plane;
  brief();draw();
}
function brief(){
  const pause=phase==='pause';
  $('events').innerHTML=events.map((name,i)=>`<button aria-pressed="${mode===i}" data-event="${i}"><svg viewBox="0 0 48 48"><path d="${icons[i]}"/></svg>${name}<small>${records[round][i]?'✓ '+records[round][i]+' pts':'Event 0'+(i+1)}</small></button>`).join('');
  $('rounds').innerHTML=places.map((name,i)=>`<button aria-pressed="${round===i}" data-round="${i}" ${i>unlocked()?'disabled':''}>Round 0${i+1}${i>unlocked()?' · Locked':cleared(i)?' ✓':''}</button>`).join('');
  $('location').innerHTML=places[round]+'<span>'+ (c.drone?['Sunset','Clear skies','Storm light'][round]:weather[round])+'</span>';
  text('objective',descriptions[mode]);
  const steer=c.drone?'Aim':c.dive?'Turn & lean':c.glide||c.plane?'← → turn · ↑ dive / ↓ climb':'Steer & climb';
  const action=c.dive?'Deploy · Hold again to flare':actions[mode];
  const extras=c.drone?' · F fly/aim · Shift slow · Z zoom · E review':c.plane||c.jet?' · Shift brake':'';
  text('keys',mobile()?'Stick · '+steer.toLowerCase()+(c.dive||c.drone?' · Tap ':' · Hold ')+action+(c.drone?' · Fly/Aim swaps stick · Drag to aim':''):
    'WASD / arrows '+steer+' · Space '+action+extras+' · R retry · M sound');
  text('qualify',(c.drone?'6 photos':c.glide?c.limit+' s · '+c.n+' rings':quota(c)+' of '+c.n+' rings + landing')+'  /  '+pass[round]+' pts to qualify   ·   '+records[round].filter(Boolean).length+'/5 events passed');
  $('routes').hidden=pause||!c.drone;
  $('routes').innerHTML=s.route.map((x,i)=>`<select aria-label="Waypoint ${i+1}">${['Left bank','Midstream','Right bank'].map((v,j)=>`<option value="${j*18-18}" ${x===j*18-18?'selected':''}>${i+1} · ${v}</option>`).join('')}</select>`).join('');
  $('routes').querySelectorAll('select').forEach((el,i)=>el.onchange=()=>s.route[i]=+el.value);
  text('instruction-close',pause?'Resume flight':c.drone?'Fly route':'Launch event');
  $('hangar').hidden=!pause;
  $('rounds').hidden=$('events').hidden=pause;
}
function showGuide(paused){
  state(paused?'pause':'board');brief();draw();
  guide.classList.add('is-visible');guide.showModal();$('instruction-close').focus({preventScroll:true});guide.scrollTop=0;
}
function closeGuide(){
  guide.classList.remove('is-visible');guide.close();
}
function start(ready=false){
  closeGuide();$('print').close();results.close();state(ready?'ready':'play');
  if(!ready)audioOn();
  draw();
}
function reset(){
  if(phase==='board')return;
  const route=s.route;
  s=launch(c);s.route=route;photos=[];start();
}
function board(r=round,m=mode){
  results.close();closeGuide();state('board');select(r,m);showGuide(false);
}
function pause(){
  if(phase==='play'||phase==='ready')showGuide(true);
}
$('events').onclick=e=>{const b=e.target.closest('button');if(b){select(round,+b.dataset.event);$('events').children[mode].focus()}};
$('rounds').onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.round,pending(+b.dataset.round))};
$('instruction-close').onclick=()=>{try{sessionStorage.setItem(saveKey,'1')}catch{}start()};
$('hangar').onclick=()=>board();
$('help-button').onclick=$('pause').onclick=pause;
$('restart-button').onclick=$('retry').onclick=reset;
$('menu').onclick=()=>board();
$('sound').onclick=()=>{
  muted=!muted;$('sound').setAttribute('aria-pressed',!muted);$('waves').style.display=muted?'none':'';
  if(muted)silence();
  if(!muted&&phase==='play'){audioOn();beep(480)}
};
guide.oncancel=e=>{e.preventDefault();if(phase==='pause')start()};
results.oncancel=e=>{e.preventDefault();board()};
function report(title,body,next,callback){
  $('report-tools')?.remove();
  state('results');results.classList.remove('photos');
  text('summary',places[round]+' / '+events[mode]);text('headline',title);
  $('report').innerHTML=body;text('next',next);$('next').onclick=callback;
  $('retry').hidden=next==='Retry';$('next').disabled=false;
  if(!results.open)results.showModal();
  $('next').focus({preventScroll:true});results.scrollTop=0;
}
function finish(){
  const win=s.result==='Qualified';
  const old=records[round][mode], wasClear=cleared(round);
  if(win){
    records[round][mode]=Math.max(old,s.points);
    try{localStorage.setItem(saveKey,JSON.stringify(records))}catch{}
  }
  const complete=cleared(round),nextRound=complete&&round<2?round+1:round;
  const total=records.flat().reduce((a,b)=>a+b,0);
  const title=win&&complete?(round===2?'Circuit complete':'Round cleared'):s.result;
  const advice=c.dive?'Open just after the last ring, then use ↑ or ↓ to adjust your reach.':c.jet?'Use short boosts, then brake and descend over the pad.':'Release power after takeoff. Use short taps to line up your approach.';
  let body='<strong>'+(s.points||0)+' / 1,000</strong>';
  if(c.glide){
    body+='<p>'+s.endReason+' · '+s.hits+' of '+c.n+' rings</p>';
    body+='<p>'+s.ringPoints+' ring points · '+s.landing+' landing bonus</p>';
    if(!win)body+='<p>'+pass[round]+' points to qualify</p>';
  }else if(!c.drone){
    body+='<p>'+s.hits+' of '+c.n+' rings · '+s.perfect+' bullseyes · '+(s.landing||0)+' landing points</p>';
    if(c.dive)body+='<p>'+s.t.toFixed(1)+' s · '+(s.timePoints||0)+' of 180 time points</p>';
    if(!win)body+='<p>'+advice+' Clear '+quota(c)+' rings, land and score '+pass[round]+' points.</p>';
  }else{
    body+='<p>Six awards after repeat penalties · '+pass[round]+' needed</p>';
    body+=portfolio(picks).ranked.map(({photo,award})=>photo.name+'  '+award).join('  ·  ');
  }
  if(win)body+='<p>'+(complete&&!wasClear&&round<2?places[nextRound]+' unlocked! ':'')+'Circuit total  '+total.toLocaleString()+' / 15,000</p>';
  report(title,body,win?complete?round===2?'Fly again':'Next round':'Next event':'Retry',win?()=>board(nextRound,pending(nextRound)):reset);
  beep(win?880:132,.45);
}
function photoMarks(p){
  const combo=p.combo?' · +'+p.combo+' with '+p.extras.join(', '):'';
  return 'Framing '+p.composition+'/30 · Size '+p.scale+'/25 · Timing '+p.moment+'/15 · Interest '+p.interest+'/30'+combo+(p.rarity?' · +12 rare':'');
}
function shoot(){
  if(phase!=='play'||photos.length>=20)return;
  draw();
  const grade=judge(world);
  const print=document.createElement('canvas');print.width=900;print.height=Math.round(900/canvas.width*canvas.height);
  print.getContext('2d').drawImage(canvas,0,0,print.width,print.height);
  photos.push({...grade,url:print.toDataURL('image/jpeg',.9)});
  say(s,grade.name+' · '+grade.total+' pts'+(grade.combo?' · +'+grade.combo+' combo':'')+(grade.rarity?' · +12 rare':''),1.5);beep(1100,.07);
  canvas.animate([{opacity:.45},{opacity:1}],150);
  if(photos.length>=20)review();
}
function review(){
  if(!c.drone||phase!=='play')return;
  if(photos.length<6){
    if(!s.result){say(s,'Take at least six photos');return}
    report('Incomplete roll','You captured '+photos.length+' of the six photos needed.','Retry',reset);return;
  }
  picks=[];
  report('Choose six photos','<p>Earn +8 per extra subject (up to +24) and +12 for rare wildlife. Repeats earn 83%, 55%, then 25%.</p><div class="grid"></div><div id="details" aria-live="polite">Select a photo to see its marks.</div>','Submit',()=>{
    s.points=portfolio(picks).points;s.result=s.points>=pass[round]?'Qualified':'Below qualifying mark';finish();
  });
  results.classList.add('photos');
  const tiles=photos.map((p,i)=>{
    const tile=document.createElement('button');
    tile.innerHTML=`<img src="${p.url}" alt="Exposure ${i+1}"><b>${p.total}</b><span>${p.name}${p.combo?' +'+p.combo:''}${p.rarity?' ★':''}</span>`;
    tile.onclick=()=>{
      current=i;
      if(picks.includes(p))picks.splice(picks.indexOf(p),1);
      else if(picks.length<6)picks.push(p);
      text('details',p.name+' · '+photoMarks(p));
      sync();
    };
    results.querySelector('.grid').append(tile);return tile;
  });
  let current=0;
  function inspect(index){
    current=(index+photos.length)%photos.length;
    const p=photos[current];
    $('enlarged').src=p.url;
    text('exposure','Frame '+(current+1)+' / '+photos.length+' · '+p.name+'  ·  '+p.total+' pts');
    text('marks',photoMarks(p));
    text('pick',picks.includes(p)?'Remove':picks.length===6?'Six selected':'Select');
    $('pick').disabled=picks.length===6&&!picks.includes(p);
    if(!$('print').open)$('print').showModal();
  }
  $('close-print').onclick=()=>$('print').close();
  $('prev-shot').onclick=()=>inspect(current-1);
  $('next-shot').onclick=()=>inspect(current+1);
  $('pick').onclick=()=>{tiles[current].click();inspect(current)};
  function sync(){
    tiles.forEach((tile,i)=>tile.setAttribute('aria-pressed',picks.includes(photos[i])));
    $('next').disabled=picks.length!==6;text('next','Submit '+picks.length+'/6');
  }
  const best=document.createElement('button');best.textContent='Suggest six';
  best.onclick=()=>{picks=shortlist(photos);sync()};
  const tools=document.createElement('div');tools.id='report-tools';
  const view=document.createElement('button');view.textContent='Inspect';view.onclick=()=>inspect(current);
  tools.append(view,best);$('next').after(tools);sync();tiles[0].focus({preventScroll:true});
}

const mark=new T.Vector3();
let judgedAt=-1,focus;
function hud(){
  const g=c.gates[s.next];
  text('alt',Math.max(0,Math.round(s.y)));text('spd',Math.round(s.speed));
  text('wind',c.drone?s.zoom+'×':c.r?(s.wind<0?'← ':'→ ')+Math.abs(s.wind).toFixed(1)+' m/s':'Calm');
  if(c.plane){
    const dx=c.finish-s.x,dd=c.end-s.d;
    const bearing=Math.atan2(dx,dd)-s.heading;
    $('runway').firstElementChild.style.transform='rotate('+bearing+'rad)';
    const distance=Math.hypot(dx,dd);
    text('distance',distance<1000?Math.round(distance)+'m':(distance/1000).toFixed(1)+'km');
  }else{
    const left=Math.max(0,Math.ceil(c.limit-s.t));
    const countdown=c.glide?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):left+'s';
    text('timer',c.dive&&s.t<c.limit-10?s.t.toFixed(1)+' s':(c.dive?'Left ':'')+countdown);
  }
  if(c.dive)text('power',s.chute?'Flare':'Deploy');
  const note=$('flight-note');
  let message='';
  const warn=s.stall||s.flare>flareLimit*.75;
  if(s.stall)message='Stall · release flare';
  else if(s.flaring)message=warn?'Release now':'Flare · '+(flareLimit-s.flare).toFixed(1)+' s';
  else if(warn)message='Recovering · keep flare released';
  else if(c.dive){
    const status=s.chute?(s.y<9?'Flare now':mobile()?'Flare ready':'Space to flare'):s.lean>.88?'Vertical dive':s.lean>.15?'Tracking':s.lean<-.15?'Braking':'Freefall';
    message=status+' · ↓ '+Math.max(0,Math.round(-s.vy))+' m/s';
  }
  note.hidden=!message;
  text('flight-note',message);
  note.dataset.alert=String(warn);
  note.dataset.flare=String(s.flaring);
  if(s.flaring)note.style.setProperty('--load',(100*s.flare/flareLimit)+'%');
  text('progress',c.drone?photos.length+'/20':s.hits+'/'+c.n+' rings');
  $('feedback').hidden=s.until<=s.t;
  text('feedback',s.notice);
  $('aim').hidden=c.drone||c.glide||c.plane;
  $('tip').hidden=c.glide||c.plane;
  $('cue').hidden=c.plane&&s.air;
  if(c.plane){
    text('cue',s.air?'':'Hold power to lift off');
    return;
  }
  if(c.glide){
    text('cue',phase==='ready'?(mobile()?'Tap to begin':'Press Space to begin'):s.ringPoints+' pts');
    return;
  }
  $('review').disabled=photos.length<6;
  let cue,tip;
  if(c.drone){
    text('pilot-mode',s.manual?'Aim':'Fly');
    if(s.t-judgedAt>.09||s.t<judgedAt){
      judgedAt=s.t;focus=judge(world,false);
    }
    cue=focus?.total?focus.name:'Find a subject';
    const square=$('finder').firstElementChild;
    square.hidden=!focus?.total;
    if(!square.hidden){square.style.left=50+focus.x*50+'%';square.style.top=50-focus.y*50+'%'}
    const rare=world.targets.find(t=>t.obj.visible&&t.obj.userData.rare);
    if(rare)cue='Rare · '+rare.name+(rare.obj.position.x<s.x?' ←':' →');
    else if(s.manual)cue='Flying · '+cue;
    tip='F · '+(s.manual?'Aim':'Fly')+'   /   Space · Shoot   /   Z · Zoom   /   E · Review';
  }else{
    const target=g||{x:c.finish,d:c.end,y:0};
    const dx=target.x-s.x,dy=target.y-s.y,dd=target.d-s.d;
    const metric=c.dive?dd:dy;
    const steer=Math.abs(dx)<5?'':(dx<0?'← ':'→ ')+Math.round(Math.abs(dx))+'m  ';
    const pitch=metric<0?'↓ ':'↑ ';
    const lift=Math.abs(metric)<4?'':pitch+Math.round(Math.abs(metric))+'m';
    const dist=Math.round(c.dive&&g?-dy:Math.max(0,dd));
    cue=(g?'Ring '+(s.next+1):'Land')+' · '+dist+'m';
    tip=(steer+lift)||'On course';
    if(c.dive){
      const bearing=Math.atan2(dx,dd)-s.heading;
      const turn=Math.atan2(Math.sin(bearing),Math.cos(bearing));
      const distance=Math.hypot(dx,dd);
      const reach=distance-(s.chute?s.y*8/6.3:-dy*.55);
      const heading=distance<6||Math.abs(turn)<.15?'':turn<0?'Turn ←  ':'Turn →  ';
      tip=heading+(Math.abs(reach)<6?'On glide':reach<0?'↓ Slow':'↑ Extend');
      if(!g)cue='Pad · '+Math.round(distance)+'m';
    }
    if(c.dive&&!s.chute&&s.y<159){cue='Deploy canopy';tip='Space · Deploy now'}
    if(!g&&!c.dive&&(c.r<2||s.y<10))tip=steer+(mobile()?'Auto flare':'Auto flare · level stick');
    mark.set(target.x,target.y,-target.d).project(world.camera);
    const aim=$('aim');
    aim.style.left=clamp(50+mark.x*50,13,87)+'%';
    aim.style.top=clamp(50-mark.y*50-(g?12:7),23,78)+'%';
    text('aim',mobile()?tip:(g?'ALT '+Math.round(target.y)+' M':'Touchdown'));
    if(mobile()&&c.dive&&!s.chute&&s.y<159)text('aim','Tap deploy');
  }
  text('cue',phase==='ready'?(mobile()?'Tap to begin':'Press Space to begin'):cue);
  text('tip',tip);
}
function action(key){
  if(phase==='ready'){start();if(c.dive||c.drone)return}
  if(phase!=='play')return;
  if(key==='Space'){
    if(c.drone)shoot();
    else if(c.dive&&!s.chute){deploy(s);s.releaseDeploy=true}
  }
  if(c.drone&&key==='KeyF'){
    s.manual=!s.manual;
    say(s,s.manual?'Steer drone · drag to aim':'Aim camera');
  }
  if(c.drone&&key==='KeyZ')s.zoom=s.zoom===1?1.6:s.zoom===1.6?2.5:1;
  if(c.drone&&key==='KeyE')review();
}
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{
  mode:'analog',profile:'precision',onChange:(x,y)=>{joyX=x;joyY=y}
});
for(let [id,code] of Object.entries({power:'Space',brake:'ShiftLeft','pilot-mode':'KeyF',zoom:'KeyZ',review:'KeyE'})){
  const el=$(id);
  el.onpointerdown=e=>{
    e.preventDefault();el.setPointerCapture(e.pointerId);
    action(code);held.add(code);el.classList.add('held');
  };
  el.onpointercancel=el.onpointerup=el.onlostpointercapture=()=>{
    held.delete(code);el.classList.remove('held');
    if(code==='Space')s.releaseDeploy=false;
  };
}
canvas.onpointerdown=e=>{
  if(phase==='ready')start();
  if(!c.drone)return;
  canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw:s.yaw,pitch:s.pitch};
};
canvas.onpointermove=e=>{
  if(!drag)return;
  const scale=1/(canvas.clientHeight*s.zoom);
  s.yaw=clamp(drag.yaw+(e.clientX-drag.x)*scale,-1.53,1.53);
  s.pitch=clamp(drag.pitch-(e.clientY-drag.y)*scale,-1.28,.62);
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
window.addEventListener('keydown',e=>{
  if(rotate.open||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.code;
  if(k==='KeyM'&&!e.repeat){$('sound').click();return}
  if(k==='KeyR'&&!e.repeat&&phase!=='board'){reset();return}
  if(phase==='pause'&&k==='KeyP'&&!e.repeat){start();return}
  if(phase!=='play'&&phase!=='ready')return;
  if(['Escape','KeyP','Slash'].includes(k)){e.preventDefault();if(!e.repeat)pause();return}
  if(k==='Space'&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
  if(!/^(Arrow(Up|Down|Left|Right)|Key[WASDZEF]|Space|Shift(Left|Right))$/.test(k))return;
  e.preventDefault();if(!e.repeat){action(k);held.add(k)}
});
window.addEventListener('keyup',e=>{
  held.delete(e.code);
  if(e.code==='Space')s.releaseDeploy=false;
});
window.addEventListener('blur',()=>{clearInput();if(phase==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pause()}});
window.addEventListener('vibecade:restart',e=>{e.preventDefault();reset()});
const down=(...keys)=>keys.some(k=>held.has(k));
function tick(dt){
  if(!held.has('Space'))s.releaseDeploy=false;
  const input={
    x:clamp(joyX+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),-1,1),
    up:clamp(-joyY+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),-1,1),
    power:held.has('Space')&&!c.drone&&!s.releaseDeploy,brake:down('ShiftLeft','ShiftRight')
  };
  const prev=s.next,hits=s.hits,stall=s.stall;
  while(dt>0&&!s.result){
    const step=Math.min(dt,1/90);advance(c,s,input,step);dt-=step;
    if(!c.drone&&s.air&&s.y<30&&!s.result){
      const obstacle=world.obstacles.find(o=>s.y<o.y&&Math.hypot(o.x-s.x,o.d-s.d)<o.w+1);
      if(obstacle){
        const reason=obstacle.rock?'Rock strike':'Clipped a tree';
        if(c.glide)finishGlide(c,s,reason,pass[round]);
        else s.result=reason;
      }
    }
  }
  if(s.hits>hits)beep(590+s.hits*38);
  if(s.stall&&!stall)beep(110,.38);
  if(s.next!==prev&&s.hits===hits)beep(185);
  if(volume&&!muted){
    volume.gain.setTargetAtTime((c.plane||c.jet) ? .045 : .018,audio.currentTime,.05);
    engine.frequency.value=(c.drone?104:40)+s.speed*1.45+Math.abs(s.vy);
  }
  draw();
  if(s.result){if(s.result==='review')review();else finish()}
}
function frame(now){
  if(phase==='play'&&!upright.matches){
    budget.sample((now-last)/1000);
    tick(clamp((now-last)/1000,0,.12));
  }
  last=now;requestAnimationFrame(frame);
}
select(round,mode);
if(!seen)showGuide(false);else start(true);
new ResizeObserver(resize).observe($('playfield'));
window.addEventListener('skyloaded',draw);
requestAnimationFrame(frame);
if(location.hostname==='127.0.0.1'&&location.search==='?test'){
  window.flightTest={select:board,start,tick,shoot,review,get data(){return {phase,s,c,photos,world,records,joyX,joyY}}};
}
