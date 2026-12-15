import '../mobile-fullscreen.js?v=15';
import {floors,level,sign,stops,related,atomColors,countAlong} from './chemistry.js';
import {guidePath,viewpoint} from './route.js';
import {world,spot,clamp} from './world.js';

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas');
const guide=$('instruction-modal'),panel=$('panel'),body=$('content'),portrait=$('portrait');
const upright=matchMedia('(orientation:portrait) and (max-width:900px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const view=world(canvas),keys=new Set(),player={};
const saveKey='tides-notebook-1',sessionKey='tides-visit';
let data={},seen=false;
try{data=JSON.parse(localStorage.getItem(saveKey))||{};seen=!!sessionStorage.getItem(sessionKey)}catch{}
const visited=new Set(data.visited||[]),known=new Set(data.known||[]);
let hiddenSigns=false,lastShow=0,showing;
let muted=!!data.muted,q=0,elapsed=0,last=0,drag,jx=0,jy=0,near,gate,timeout,ctx,mix,filter,walk;
function save(){
  try{localStorage.setItem(saveKey,JSON.stringify({visited:[...visited],known:[...known],muted}))}catch{}
}
function clear(){keys.clear();drag=null;jx=jy=0}
function paused(){return guide.open||panel.open||portrait.open||document.hidden}
function audio(){
  if(!ctx||muted||paused()){
    if(mix)mix.gain.setTargetAtTime(0,ctx.currentTime,.035);
    return;
  }
  if(ctx.state==='suspended')ctx.resume();
  mix.gain.setTargetAtTime(.32,ctx.currentTime,.2);
  filter.frequency.setTargetAtTime(q<0?310:910,ctx.currentTime,.3);
}
function initSound(){
  if(ctx||muted||!window.AudioContext)return;
  ctx=new AudioContext();mix=ctx.createGain();mix.gain.value=0;mix.connect(ctx.destination);
  const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=.18*(Math.random()-.5);
  const wind=ctx.createBufferSource();wind.buffer=noise;wind.loop=true;
  filter=ctx.createBiquadFilter();wind.connect(filter).connect(mix);wind.start();
  const lfo=ctx.createOscillator(),depth=ctx.createGain();
  lfo.frequency.value=.124;depth.gain.value=130;lfo.connect(depth).connect(filter.frequency);lfo.start();
  audio();
}
function chime(freq=440,notes=3){
  if(!ctx||muted)return;
  for(let i=0;i<notes;i++){
    const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+.085*i;
    o.frequency.value=freq*[1,1.5,2][i];g.gain.setValueAtTime(0,at);
    g.gain.linearRampToValueAtTime(.043,at+.024);g.gain.exponentialRampToValueAtTime(.0001,at+1);
    o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+1.1);
  }
}
// Short calls at irregular intervals leave quiet space between the landmarks.
let nextCall=3;
function ambience(){
  if(!mix||muted||elapsed<nextCall)return;
  nextCall=elapsed+4+Math.random()*7;
  const deep=q<=-2,birds=q>=0&&q<3;
  const base=deep?122:birds?1590:q===-1?430:587;
  const count=deep?1:birds?3:4;
  for(let j=0;j<count;j++){
    const o=ctx.createOscillator(),g=ctx.createGain();
    const t=ctx.currentTime+j*(birds?.175:.29);
    const d=deep?2.8:birds?.15:q===-1?.115:1.6;
    const hz=base*(birds?1+Math.random()*.23:[1,1.5,1.25,2][j]);
    o.frequency.setValueAtTime(hz,t);
    o.frequency.exponentialRampToValueAtTime(hz*(deep?1.38:birds?1.27:q===-1?2:1),t+d*.4);
    o.frequency.exponentialRampToValueAtTime(hz*(deep?.84:birds?.91:1),t+d);
    g.gain.setValueAtTime(.00001,t);
    g.gain.exponentialRampToValueAtTime(deep?.038:birds?.013:.018,t+d*.18);
    g.gain.exponentialRampToValueAtTime(.00001,t+d);
    o.connect(g).connect(mix);o.start(t);o.stop(t+d);
  }
}
function syncSound(){
  $('sound').textContent=muted?'♩̸':'♫';
  $('sound').setAttribute('aria-pressed',String(!muted));
}
function mute(){muted=!muted;initSound();syncSound();audio();save()}
function status(){
  clear();last=0;
  const stop=paused();
  document.body.classList.toggle('paused',stop);
  if(!stop)canvas.focus({preventScroll:true});
  audio();
}
function orient(){
  if(upright.matches&&!portrait.open)portrait.showModal();
  if(!upright.matches&&portrait.open)portrait.close();
  status();
}
function syncFloor(){
  const f=level(q);
  $('floor').textContent=f.name;$('number').textContent=sign(q);
  $('kind').textContent=(q>0?'Cations':q<0?'Anions':'Elements')+'   ·   '+f.stops.filter(s=>visited.has(s.id)).length+' / '+f.stops.length;
}
function note(message){
  clearTimeout(timeout);$('note').textContent=message;$('note').hidden=false;
  timeout=setTimeout(()=>$('note').hidden=true,3600);
}
function travel(n,entry){
  stopScene();
  q=n;clear();near=gate=walk=null;
  Object.assign(player,{x:0,z:canvas.clientWidth/canvas.clientHeight<1.48?1.98:1.14,yaw:0,pitch:.018,height:0});
  if(entry)Object.assign(player,viewpoint(entry));
  view.build(q);view.mark(visited);view.hideSigns(hiddenSigns);syncFloor();
  $('target').hidden=true;$('note').hidden=true;
  if(!paused()){audio();chime(392*2**(q/12));if(!entry)note(level(q).cue)}
}
function resume(){
  if(panel.open)panel.close();
  if(guide.open)guide.close();
  guide.classList.remove('is-visible');
  status();
}
function openGuide(){
  stopScene();
  guide.classList.add('is-visible');guide.showModal();status();
  $('instruction-close').textContent=seen?'Return to the walk':'Enter the palace  →';
}
function start(){
  try{sessionStorage.setItem(sessionKey,'1')}catch{}
  seen=true;resume();initSound();chime();
}
function show(title,eyebrow,compact=false){
  stopScene();
  $('heading').textContent=title;$('eyebrow').textContent=eyebrow;
  panel.classList.toggle('card',compact);body.replaceChildren();
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;$('close').focus({preventScroll:true});status();
}
function node(tag,text,cls='',parent=body){
  const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el;
}
function button(label,fn,parent=body,cls=''){
  const b=node('button',label,cls,parent);b.onclick=fn;return b;
}
function lift(){
  show('Palace lift',visited.size+' of '+stops.length+' visited   ·   '+known.size+' recalled');
  const row=node('div','','row');
  button('Guided walk',tour,row,'primary');
  button(hiddenSigns?'Show signs':'Hide signs',toggleSigns,row);
  button('Practice',()=>practice(),row,'primary');
  button('Guide',()=>{resume();openGuide()},row);
  const sound=button(muted?'Sound off':'Sound on',()=>{mute();sound.textContent=muted?'Sound off':'Sound on'},row);
  const list=node('div','','levels');
  for(const f of floors){
    const b=button('',()=>directory(f),list,q===f.q?'current':'');
    b.style.setProperty('--image','url('+f.sky+'.jpg)');
    node('b',sign(f.q),'',b);node('strong',f.name,'',b);
    node('span',f.stops.filter(s=>visited.has(s.id)).length+' / '+f.stops.length+'   ›','',b);
  }
  node('p','A red ring is O. A white hat is H. Three corners make a triangle and four make a square. The shapes help you count, and the floor gives the charge.','fine');
}
function toggleSigns(){
  stopScene();
  hiddenSigns=!hiddenSigns;view.hideSigns(hiddenSigns);resume();
  note(hiddenSigns?'Name each picture, then visit to reveal the answer.':'Signs restored.');
}
// Steering by hand immediately returns control during a guided walk.
function tour(){
  resume();travel(q);guideTo(level(q).stops[0]);
}
function guideTo(s){
  if(reduced){travel(q,s);inspect(s);return}
  walk={s,route:guidePath(level(q),player,s)};
  $('note').hidden=true;
  $('target').hidden=false;$('target').textContent='Stop tour';
}
function stepTour(dt){
  const p=player,{s,route}=walk,goal=route[0];
  const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz);
  const speed=route.length===1?clamp(d*2.35,.48,3.8):3.8;
  const frac=d?Math.min(1,speed*dt/d):1;
  p.x+=dx*frac;p.z+=dz*frac;
  const look=route.length===1&&d<3?spot(s):route[Math.min(route.length-1,5)];
  const a=Math.atan2(look.x-p.x,p.z-look.z)-p.yaw;
  p.yaw+=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-dt*1.75,dt*1.75);
  p.pitch+=(.104-p.pitch)*Math.min(1,dt*3);
  if(frac===1){
    if(route.length>1)route.shift();
    else if(Math.abs(Math.sin(a*.5))<.04){walk=null;inspect(s)}
  }
}
function inspect(s){
  walk=null;
  // Turn back to the centre of the exhibit even when approaching on a curve.
  const p=spot(s);
  player.yaw=Math.atan2(p.x-player.x,player.z-p.z);
  player.pitch=.104;
  if(canvas.clientWidth>=950)player.yaw+=.349;
  view.draw(player,0,reduced?0:elapsed);detail(s);
}
function directory(f){
  show(f.name,'Floor '+sign(f.q)+'   ·   '+f.stops.length+' stops');
  node('p',f.cue+' The stops below follow the left and right sides of the path.');
  const row=node('div','','row');
  button('Enter floor',()=>{resume();travel(f.q)},row,'primary');
  button('Practice here',()=>practice(f.stops),row);button('All floors',lift,row);
  let list,last;
  for(const s of f.stops){
    if(last!==s.section){
      last=s.section;
      const area=last;
      const title=node('div','','row area-title');
      node('small',area.name,'',title);
      if(area.first){
        const b=button('Walk from here →',()=>{
          resume();travel(f.q);
          Object.assign(player,{x:0,z:area.z+7.1,pitch:.051});
          $('note').hidden=true;
        },title);
        b.dataset.landmark=area.type;
      }
      if(!hiddenSigns)node('p',area.clue,'fine');
      list=node('div','','tiles');
    }
    const b=button('',()=>{resume();travel(f.q,s)},list);
    b.dataset.stop=s.id;
    node('strong',hiddenSigns?'Stop '+(s.index+1):s.formula,'',b);
    node('span',(visited.has(s.id)?'✓ ':'')+(hiddenSigns?'Visit':s.name),'',b);
  }
  node('p','Choose a stop to stand beside it. Open the card and choose Watch scene to count along. A check marks a stop you’ve opened.','fine');
}
function detail(s){
  if(!s)return;
  const f=level(s.q);visited.add(s.id);save();view.mark(visited);view.hideSigns(hiddenSigns);syncFloor();
  show(s.name,sign(s.q)+'  ·  '+s.section.name+'   /   '+(s.index+1)+' of '+f.stops.length,true);
  const story=node('div','','story');
  story.append(view.portrait(s));
  const text=node('div','','',story);
  node('div',s.formula,'symbol',text);
  node('h3',s.cue,'cue',text);
  node('p',s.hint);
  if(s.atoms.length>1){
    const line=node('div','','beads');
    for(const a of s.atoms){
      const bead=node('b',a,'',line);bead.style.background='#'+atomColors[a].toString(16).padStart(6,'0');
      if(['C','N'].includes(a))bead.style.color='white';
    }
  }
  node('p',(s.q?'Net charge '+sign(s.q):'Neutral atom · charge 0')+(s.atoms.length>1?'   ·   '+s.atoms.length+' atoms in this ion':''),'fine');
  const others=related(s);
  if(others.length){
    const compare=node('div','','row compare');
    node('small','Compare','',compare);
    for(const other of others){
      const b=button(other.formula,()=>{resume();travel(other.q,other);inspect(other)},compare);
      b.title=other.name+' · Floor '+sign(other.q);
      b.setAttribute('aria-label',other.name+' '+other.formula);
      b.prepend(view.portrait(other));
    }
  }
  const row=node('div','','row');
  button('Continue walking',resume,row,'primary');
  button('Watch scene',()=>watchScene(s),row);
  const next=f.stops[s.index+1];
  button(next?'Next stop →':'Palace lift',next?()=>{resume();travel(q,s);guideTo(next)}:lift,row);
  chime(523);
  if(visited.size===stops.length)node('p','All '+stops.length+' stops visited. Try recalling the symbols away from their landmarks.','fine');
}
// Each short round alternates recall directions. Nothing is locked by a score.
const shuffle=a=>{
  a=a.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
};
function practice(pool=stops){
  show('Recall practice','Untimed   /   '+known.size+' of '+stops.length+' recalled');
  node('p','Try the picture round to recall a formula from the sculpture and its floor. Missed stops return at the end.');
  const choices=node('div','','choices');
  for(const [i,label] of ['Find the charge','Name the symbol','Find the formula','Mixed review','Recall, then reveal'].entries()){
    button((i+1)+'  ·  '+label,()=>round(pool,i),choices);
  }
  button('Picture round',()=>round(pool,5),choices,'primary');
  const seenStops=stops.filter(s=>visited.has(s.id));
  if(seenStops.length)button('Visited stops only',()=>round(seenStops,3),choices);
  button('Palace lift',lift);
  button(hiddenSigns?'Show signs on the walk':'Walk with signs hidden',toggleSigns);
  node('p',pool===stops?'Five stops per round. Try these again tomorrow without looking at the floor guide.':'Reviewing '+level(pool[0].q).name+'.','fine');
}
function round(pool,mode){
  const first=shuffle(pool.filter(s=>!known.has(s.id))),rest=shuffle(pool.filter(s=>known.has(s.id)));
  const list=[...first,...rest].slice(0,5),retry=[];
  let i=0,total=0;
  function ask(){
    const s=i<list.length?list[i]:retry[i-list.length];
    if(!s){
      show(total+' of '+list.length+' on the first try','Round complete');
      node('p','You’ve recalled '+known.size+' of '+stops.length+' stops. Return later to see what stuck.');
      const row=node('div','','row');
      button('Another round',()=>round(pool,mode),row,'primary');button('Practice menu',()=>practice(pool),row);button('Walk',resume,row);return;
    }
    const kind=mode===5?(s.base==='Ne'?1:2):mode>=3?i%3:mode;
    const label=a=>a.q===0?a.name+' atom':a.name.endsWith(' ion')?a.name:a.name+' ion';
    const answer=a=>[sign(a.q),label(a),a.formula][kind];
    show(mode===5?(kind===1?'Which element lights up?':'Which formula fits the picture?'):['What is the net charge?','What is the name?',s.q?'Which ion?':'Which element symbol?'][kind],i<list.length?'Stop '+(i+1)+' of '+list.length:'Second look');
    const question=node('div','',mode===5?'picture-question':'');
    if(mode===5){
      const clue=node('div','','clue',question);
      clue.append(view.portrait(s));
      node('strong','Floor '+sign(s.q)+' · '+level(s.q).name,'',clue);
      const hint=button('Give me a clue',()=>{hint.remove();node('p',s.cue,'cue',clue)},clue);
    }else node('h3',kind===1?s.formula:label(s),kind===1?'symbol':'prompt',question);
    const choices=node('div','','choices',question);
    const similar=mode===5?[...shuffle(related(s).filter(a=>a.q===s.q)),...shuffle(s.section.ids.map(id=>stops[id])),...shuffle(level(s.q).stops),...shuffle(related(s))]:
      shuffle(related(s));
    const alternatives=[...new Set([...similar,...shuffle(stops)].map(answer))].filter(x=>x!==answer(s));
    const options=shuffle([answer(s),...alternatives.slice(0,mode===0?2:3)]);
    function respond(right){
      if(right){known.add(s.id);if(i<list.length)total++;chime(587)}
      else {known.delete(s.id);if(i<list.length)retry.push(s)}
      save();
      if(mode!==5)body.append(view.portrait(s));
      node('p',(right?'Correct. ':'Remember ')+s.name+' · '+s.formula+' · '+sign(s.q)+' in '+level(s.q).name+'. '+s.hint);
      const next=button('Continue →',()=>{i++;ask()},body,'primary');next.focus();
    }
    function reveal(){
      choices.replaceChildren();
      for(const option of options){
        const b=button(option,()=>{
          for(const item of choices.children){item.disabled=true;if(item.textContent===answer(s))item.className='ok'}
          if(option!==answer(s))b.className='miss';
          respond(option===answer(s));
        },choices);
      }
    }
    if(mode===4)button('Say your answer, then reveal',()=>{
      choices.replaceChildren();
      node('h2',answer(s),'',choices);
      const row=node('div','','row',choices);
      for(const [text,result] of [['I got it',true],['Review again',false]]){
        button(text,()=>{row.remove();respond(result)},row);
      }
    },choices,'primary');else reveal();
  }
  ask();
}
// A short replay counts out the atoms, then plays the floor as ascending
// or descending tones. The on-screen button doubles as a return control.
function watchScene(s){
  resume();travel(s.q,s);view.hideSigns(true);
  showing={s,beats:countAlong(s),index:0,left:0};
  const target=$('target');
  target.classList.add('counting');target.hidden=false;
  stepScene(0);
}
function stopScene(){
  if(!showing)return;
  showing=null;view.count();view.hideSigns(hiddenSigns);
  $('target').classList.remove('counting');
  $('target').removeAttribute('aria-label');$('target').hidden=true;
}
function stepScene(dt){
  showing.left-=dt;
  if(showing.left>0)return;
  const beat=showing.beats[showing.index++];
  if(!beat){stopScene();return}
  showing.left=beat.duration;
  view.count(showing.s,beat);
  const target=$('target');
  target.textContent=beat.label;
  target.setAttribute('aria-label',beat.label+'. Return to card');
  if(beat.pitch)chime(beat.pitch,1);
  if(beat.symbol)chime(523*2**((beat.index-1)/12),1);
}
function interact(){
  if(showing){
    const s=showing.s;stopScene();inspect(s);return;
  }
  if(walk){walk=null;return}
  if(gate!==null&&gate!==undefined){travel(gate);return}
  if(near){const stop=near;travel(q,stop);inspect(stop)}
  else{
    const list=level(q).stops;
    travel(q,list.find(a=>!visited.has(a.id))||list[0]);
  }
}
function move(dt){
  const k=key=>+keys.has(key);
  const forward=k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')-jy;
  const side=k('KeyD')-k('KeyA')+jx;
  const p=player;p.yaw+=dt*1.84*(k('ArrowRight')-k('ArrowLeft'));
  p.pitch=clamp(p.pitch+dt*(k('PageUp')-k('PageDown')),-1.18,1.19);
  const v=dt*(k('ShiftLeft')?7:3.78)/Math.max(1,Math.hypot(side,forward));
  if(side||forward||keys.size||drag){walk=null;stopScene()}
  if(showing){stepScene(dt);return}
  if(walk){stepTour(dt);return}
  p.x+=v*(forward*Math.sin(p.yaw)+side*Math.cos(p.yaw));
  p.z+=v*(-forward*Math.cos(p.yaw)+side*Math.sin(p.yaw));
  p.x=clamp(p.x,-4.96,4.96);p.z=clamp(p.z,view.end-3.22,2.4);
  function avoid(x,z,r){
    const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);
    if(d<r){p.x=x+(d?dx/d:1)*r;p.z=z+(d?dz/d:0)*r}
  }
  const f=level(q);
  for(const c of f.islands){
    if(forward&&Math.abs(p.x-c.x)<.04&&Math.abs(p.z-c.z)<c.r+.1)p.x+=Math.sign(c.bend)*.05;
    avoid(c.x,c.z,c.r);
  }
  if(q===3)for(const x of [-2.5,2.5])avoid(x,-11.5,.77);
  const list=f.stops;
  let best=5.25;near=null;
  for(const s of list){
    const {x,z}=spot(s);avoid(x,z,1.718);
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    // A previous row can be closer than the island straight ahead.
    // Don't offer a stop that is off-screen behind the visitor.
    const facing=(dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw))/d;
    if(facing<.46)continue;
    const score=d-.91*facing;
    if(score<best){near=s;best=score}
  }
  const dir=p.x<0?1:-1;
  const stairs=Math.abs(Math.abs(p.x)-2.64)<1.64&&Math.abs(q+dir)<=4;
  gate=stairs&&p.z<view.end+2.3?q+dir:null;
  if(!stairs)p.z=Math.max(p.z,view.end+.15);
  p.height=dir*Math.max(0,view.end-p.z)*.4167;
  if(p.z<=view.end-3.15){travel(q+dir);return}
  const label=gate!==null?'Go to '+sign(gate)+' · '+level(gate).name:near?(hiddenSigns?'Reveal stop '+(near.index+1):'Visit '+near.name):'';
  const target=$('target');
  if(target.textContent!==label)target.textContent=label;
  target.hidden=!label;$('tips').hidden=elapsed>12;
}
function frame(now){
  const dt=last?Math.min(.085,(now-last)/1000):0;last=now;
  if(!paused()){
    elapsed+=dt;ambience();move(dt);view.draw(player,dt,reduced?0:elapsed);
  }else if(!document.hidden&&!reduced&&panel.open&&panel.classList.contains('card')&&
           canvas.clientWidth>=950&&!guide.open&&!portrait.open&&now-lastShow>42){
    // The desktop card leaves the exhibit visible. Keep the scene moving at a lower frame rate.
    elapsed+=Math.min(.085,(now-lastShow)/1000);lastShow=now;view.draw(player,0,elapsed);
  }
  requestAnimationFrame(frame);
}
$('instruction-close').onclick=start;$('close').onclick=resume;
panel.oncancel=e=>{e.preventDefault();resume()};
guide.oncancel=portrait.oncancel=e=>e.preventDefault();
$('help-button').onclick=openGuide;$('restart-button').onclick=()=>travel(0);
$('tour').onclick=tour;
$('sound').onclick=mute;$('review').onclick=$('touch-quiz').onclick=()=>practice();
$('lift').onclick=$('touch-lift').onclick=lift;
$('visit').onclick=$('target').onclick=interact;
window.addEventListener('keydown',e=>{
  if(paused()||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('.flyout-nav'))return;
  if(showing&&e.code==='Escape'){stopScene();return}
  const action={KeyL:lift,KeyB:toggleSigns,KeyG:tour,KeyP:()=>practice(),KeyM:mute,KeyR:()=>travel(0),KeyE:interact,Slash:openGuide}[e.code];
  if(action){e.preventDefault();if(!e.repeat)action();return}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','PageUp','PageDown','ShiftLeft'].includes(e.code)){
    e.preventDefault();keys.add(e.code);
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',clear);
document.addEventListener('visibilitychange',status);
window.addEventListener('pointerdown',()=>{if(!guide.open)initSound()});
canvas.onpointerdown=e=>{
  if(paused()||drag)return;
  canvas.focus();canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};
};
canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.hypot(dx,dy);
  player.yaw-=dx*3.1/canvas.clientWidth;player.pitch=clamp(player.pitch+dy*1.66/canvas.clientHeight,-1.2,1.22);
};
canvas.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(drag.d<8){
    const s=view.pick(e.clientX,e.clientY);
    if(s){travel(q,s);inspect(s)}
  }
  drag=null;
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
canvas.oncontextmenu=e=>e.preventDefault();
window.VibeCadeJoystick(document.querySelector('[data-joystick]'),{mode:'analog',onChange:(x,y)=>{if(!paused()){jx=x;jy=y}}});
upright.addEventListener('change',orient);
syncSound();travel(0);if(!seen)openGuide();orient();requestAnimationFrame(frame);
