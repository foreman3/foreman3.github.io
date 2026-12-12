(() => {
'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d',{alpha:false});
const test=new URLSearchParams(location.search).get('test')==='1',seen='sunvault-instructions-v2';
let state=Sunvault.create(),modal=true,paused=false,sound=false,last=0,ui=0;
let joy=0,bell=false,jump=false,jumpTap=0,burstTap=false,axisTap=0;
let fx=[],toast=0,audio,best=0,airBest=0;
const held=new Set(),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
try{
  modal=sessionStorage.getItem(seen)!=='yes';
  best=+localStorage.getItem('sunvault-best')||0;
  airBest=+localStorage.getItem('sunvault-air-best')||0;
}catch(_){}
const notes=[
  'Jump right and hold to catch three suns. Turn left and jump again to keep climbing.',
  'A red sentry follows you. Draw it down to the harbor, then soar above it.',
  'Watch for purple divers. Slip behind one as it turns.',
  'The gaps get wider. Glide across, then let go to drop onto a ledge.',
  'Save a sunburst for a crowded landing. Every eight suns restore one charge.',
  'Follow the rising arcs for extra jumps. You have just two scarves.',
  'One scarf under the moon. Freeze the first pack and gather eight suns to recharge.'
];
const stops=Sunvault.levels.map(({name})=>{
  const li=document.createElement('li');
  li.append(document.createElement('i'),name);
  $('route').append(li);
  return li;
});
function gate(blocked){
  for(const el of document.querySelectorAll('main,.mast,#flyout-nav,#touch-controls'))el.inert=blocked;
}
function route(){
  stops.forEach((li,i)=>{
    li.firstChild.textContent=i+1<state.level?'✓':i+1;
    li.classList.toggle('done',i+1<state.level);
    if(i+1===state.level)li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
  });
  $('roof-name').textContent=$('pattern-name').textContent=state.cfg.name;
  $('pattern-note').textContent=notes[state.level-1];
}
function tone(freq,duration=.12,delay=0){
  if(!sound||modal||paused)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+delay;
    o.type='sine';o.frequency.setValueAtTime(freq,at);
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(.052,at+.008);
    g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    o.connect(g).connect(audio.destination);o.start(at);o.stop(at+duration);
  }catch(_){sound=false;}
}
function label(id,value){
  const el=$(id);
  if(el.textContent!==value)el.textContent=value;
}
function update(){
  const s=state;
  label('level',s.level+' / 7');
  label('coins',s.collected+' / '+s.coins.length);
  label('hearts','♥ '+s.hearts);
  label('time',Math.ceil(s.left)+'s');
  $('time').classList.toggle('urgent',s.left<15);
  label('score',s.score.toLocaleString());
  label('wing-status','AIR VAULTS · '+s.p.jumps);
  label('jump-label','VAULTS '+s.p.jumps+' · HOLD GLIDE');
  $('progress-fill').style.width=s.collected/s.coins.length*100+'%';
  label('burst-status',s.freeze>0?'Sentries resting · '+s.freeze.toFixed(1)+'s':s.cooldown>0?'Recharging · '+s.cooldown.toFixed(1)+'s':
    s.bursts===s.cfg.bursts?'Freezes sentries for 3s':(8-s.collected%8)+' suns to recharge');
  label('burst-count','☀ '.repeat(s.bursts)||'—');
  label('burst-label',s.freeze>0?'REST '+s.freeze.toFixed(1)+'s':s.cooldown>0?'WAIT '+s.cooldown.toFixed(1)+'s':'BURST · '+s.bursts);
  $('burst-button').classList.toggle('charging',s.cooldown>0);
  $('burst-button').setAttribute('aria-label','Sunburst, '+s.bursts+' remaining');
  label('pause-button',paused?'Resume':'Pause');
  label('touch-pause',paused?'Resume':'Pause');
  label('best','Best score · '+best.toLocaleString());
  label('air-best','Best flight · '+airBest+' suns');
}
function paint(){SunvaultArt.render(ctx,state,fx,reduced);}
function result(){
  clear();
  const won=state.phase==='won',final=won&&state.level===7;
  if(state.score>best){best=state.score;try{localStorage.setItem('sunvault-best',best);}catch(_){}}
  label('result-kicker',(won?'Roof cleared':'Flight ended')+' · '+state.cfg.name);
  label('result-title',final?'Seven roofs, one sky.':won?'The vault is yours!':'Try another route.');
  label('result-copy',won?
    `${state.collected} suns gathered with ${Math.ceil(state.left)}s left. ${final?'Journey complete!':'Fresh supplies await on the next roof.'}`:
    state.reason+' Retry with fresh supplies and your score from earlier roofs.');
  label('flight-stats',`Score ${state.score.toLocaleString()} · Longest flight ${state.longest} · Air bonus +${(state.boosts*300).toLocaleString()}`);
  label('continue-button',final?'New journey':won?'Next roof':'Retry roof');
  $('again-button').hidden=final;
  $('replay-button').hidden=!won;
  $('callout').classList.remove('visible');
  gate(true);
  $('result').classList.remove('hidden');
  $('continue-button').focus();
  if(won)[523,659,784,1047].forEach((hz,i)=>tone(hz,.35,i*.095));
  update();
}
function simulate(t){
  if(modal||paused||state.phase!=='play')return;
  const a=input();
  if(!a.x&&axisTap)a.x=axisTap;
  if(jumpTap){state.jumpHeld=false;a.jump=true;}
  if(burstTap){state.pulseHeld=false;a.pulse=true;}
  Sunvault.advance(state,t,a);
  if(jumpTap)jumpTap--;
  burstTap=false;axisTap=0;
  if(state.events.length)ui=.08;
  for(const f of fx)f.life-=t*(f.type==='land'||f.type==='jump'?3.5:1.55);
  if(fx.length)fx=fx.filter(f=>f.life>0);
  toast-=t;
  if(toast<=0)$('callout').classList.remove('visible');
  for(const e of state.events){
    if(e.type!=='refill')fx.push({...e,life:1});
    if(e.text){
      label('callout',e.text);
      $('callout').classList.add('visible');toast=1.35;
    }
    if(e.type==='coin')tone([523,659,784,880,1047,1319][(state.chain-1)%6],.25);
    if(e.type==='wing'){tone(1047,.23,.055);tone(1568,.35,.125);}
    if(e.type==='pulse')tone(340,.7);
    if(e.type==='hit')tone(110,.3);
    if(e.type==='jump')tone(state.p.jumps?294:392,.11);
  }
  if(state.longest>airBest){
    airBest=state.longest;
    try{localStorage.setItem('sunvault-air-best',airBest);}catch(_){}
  }
  state.events.length=0;
  if(fx.length>20)fx.splice(0,fx.length-20);
  if(state.phase!=='play'){paint();result();}
}
 function clear(){held.clear();joy=0;bell=false;jump=false;jumpTap=0;burstTap=false;axisTap=0;for(const id of['jump-button','burst-button'])$(id).classList.remove('held');}
 function input(){return{x:joy||(held.has('ArrowLeft')||held.has('KeyA')?-1:held.has('ArrowRight')||held.has('KeyD')?1:0),jump:jump||held.has('Space')||held.has('ArrowUp')||held.has('KeyW'),pulse:bell||held.has('KeyX')};}
 $('replay-button').onclick=()=>{load(state.level,state.bank);canvas.focus({preventScroll:true});};
 function load(level,bank=0){clear();state=Sunvault.create(level,bank);gate(modal);route();fx=[];paused=false;$('result').classList.add('hidden');$('pause-screen').classList.add('hidden');$('callout').classList.remove('visible');update();paint();}
 function restart(){load(1);if(!modal)canvas.focus({preventScroll:true});}
 function help(){if(state.phase!=='play')return;clear();modal=true;gate(true);$('instruction-modal').classList.remove('hidden');$('instruction-modal').classList.add('is-visible');$('instruction-close').textContent=state.time>0?'Return to the sky':'Take to the rooftops';$('instruction-close').focus();}
 function dismiss(){modal=false;gate(false);clear();$('instruction-modal').classList.add('hidden');$('instruction-modal').classList.remove('is-visible');try{sessionStorage.setItem(seen,'yes');}catch(_){}canvas.focus({preventScroll:true});}
 function pause(){if(modal||state.phase!=='play')return;paused=!paused;clear();$('pause-screen').classList.toggle('hidden',!paused);if(paused)$('resume-button').focus();else canvas.focus({preventScroll:true});update();}
 function toggleSound(){sound=!sound;for(const id of['sound-button','touch-sound']){$(id).textContent=id==='touch-sound'?(sound?'♫':'♪'):(sound?'Sound on':'Sound off');$(id).setAttribute('aria-pressed',String(sound));}if(sound)tone(600);if(!modal&&!paused&&state.phase==='play')canvas.focus({preventScroll:true});}
 $('instruction-close').onclick=dismiss;$('help-button').onclick=help;$('pause-button').onclick=$('touch-pause').onclick=$('resume-button').onclick=pause;$('reset-button').onclick=$('again-button').onclick=restart;$('sound-button').onclick=$('touch-sound').onclick=toggleSound;
 $('continue-button').onclick=()=>{const won=state.phase==='won',final=state.level===7&&won;load(final?1:won?state.level+1:state.level,final?0:won?state.score:state.bank);canvas.focus({preventScroll:true});};
 document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,[popover]'))return;if(e.target.closest?.('button')&&!['KeyP','KeyR','KeyM','Escape','Slash'].includes(e.code))return;if(['ArrowRight','ArrowLeft','ArrowUp','KeyD','KeyA','KeyW','Space','KeyX'].includes(e.code)){e.preventDefault();if(!modal&&!paused&&state.phase==='play'){if(!held.has(e.code)){if(['ArrowLeft','KeyA'].includes(e.code))axisTap=-1;if(['ArrowRight','KeyD'].includes(e.code))axisTap=1;if(['Space','ArrowUp','KeyW'].includes(e.code))jumpTap=Math.min(2,jumpTap+1);if(e.code==='KeyX')burstTap=true;}held.delete(e.code);held.add(e.code);}return;}if(e.repeat)return;if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();pause();}if(e.code==='KeyR'&&!modal)restart();if(e.code==='KeyM')toggleSound();if(e.key==='?')help();});document.addEventListener('keyup',e=>held.delete(e.code));
 for(const id of['jump-button','burst-button']){const b=$(id);let pointer=null;b.addEventListener('pointerdown',e=>{e.preventDefault();if(modal||paused||state.phase!=='play')return;pointer=e.pointerId;b.setPointerCapture(pointer);if(id==='jump-button'){jump=true;jumpTap=Math.min(2,jumpTap+1);}else{bell=true;burstTap=true;}b.classList.add('held');});for(const type of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{if(e.pointerId!==pointer)return;pointer=null;if(id==='jump-button'){jump=false;if(e.type!=='pointerup')jumpTap=0;}else{bell=false;if(e.type!=='pointerup')burstTap=false;}b.classList.remove('held');});}
 window.VibeCadeJoystick($('joystick'),{mode:'horizontal',profile:'precision',onChange:x=>{if(x&&!modal&&!paused&&state.phase==='play')axisTap=x;joy=modal||paused||state.phase!=='play'?0:x;}});
 window.addEventListener('pointercancel',()=>{axisTap=0;});window.addEventListener('vibecade:reset-input',clear);window.addEventListener('vibecade:restart',e=>{e.preventDefault();restart();});window.addEventListener('blur',()=>{clear();if(!modal&&!paused&&state.phase==='play')pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(!modal&&!paused&&state.phase==='play')pause();}});canvas.addEventListener('contextmenu',e=>e.preventDefault());
 if(!modal){$('instruction-modal').classList.remove('is-visible');$('instruction-modal').classList.add('hidden');}else $('instruction-close').focus();gate(modal);route();update();paint();SunvaultArt.postcard($('postcard'));
 function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!test){simulate(dt);if(!modal&&!paused&&state.phase==='play')paint();}ui+=dt;if(ui>.08&&!modal&&!paused&&state.phase==='play'){update();ui=0;}requestAnimationFrame(frame);}requestAnimationFrame(frame);
 if(test)window.sunTest={get state(){return structuredClone(state);},get modal(){return modal;},get paused(){return paused;},get sound(){return sound;},get input(){return input();},load,advance(t){simulate(t);update();paint();},paint};
})();
