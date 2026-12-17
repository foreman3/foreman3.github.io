/* Metro Measure — UI, Canvas print artwork and original Web Audio score.
   Agent Yoda, 2026-12-15. No external assets or music. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id),E=MetroMeasure,canvas=$('game'),ctx=canvas.getContext('2d'),test=new URLSearchParams(location.search).has('test'),seen='metro-measure-library-guide-v2';
  const colors=['#dd6447','#d9b651','#81b6a0','#7da9bd'],arrows=['←','↓','↑','→'],keys=['D','F','J','K'],keymap={ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3,KeyD:0,KeyF:1,KeyJ:2,KeyK:3};
  let s=E.create(),modal=true,paused=false,sound=true,lead=0,last=performance.now(),w=500,h=600,dpr=1,judgmentUntil=-9,flashes=[-9,-9,-9,-9],pressedKeys=new Set(),pointers=new Map(),ui=0,browsing=true,started=false,filter='All',bests={};
  let ac=null,master=null,sources=new Set(),nextBeat=0,nextNote=0,musicEvents=MetroMusic.score(s.cfg),noise=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{modal=sessionStorage.getItem(seen)!=='yes';bests=JSON.parse(localStorage.getItem('metro-measure-records-v2')||'{}');if(!bests||typeof bests!=='object')bests={};for(const id of Object.keys(bests)){const v=bests[id];if(!v||!Number.isFinite(v.accuracy)||!Number.isFinite(v.score))delete bests[id];}}catch(_){}
  function text(id,value){if($(id).textContent!==String(value))$(id).textContent=value;}
  function active(){return !modal&&!browsing&&!paused&&s.phase==='play';}
  function clear(){pressedKeys.clear();pointers.clear();s.held.fill(false);document.querySelectorAll('[data-lane]').forEach(b=>b.classList.remove('held'));}
  function gate(){document.body.classList.toggle('gated',modal||browsing||s.phase!=='play');}
  function audio(){if(!sound||!active())return;try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});master=ac.createGain();master.gain.value=.18;master.connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}ac.resume().catch(()=>{});}catch(_){sound=false;syncSound();}}
  function silence(){for(const o of sources){try{o.stop();}catch(_){}}sources.clear();nextBeat=Math.ceil(s.time/(60/s.cfg.bpm));nextNote=musicEvents.findIndex(n=>n.at>=s.time);if(nextNote<0)nextNote=musicEvents.length;}
  function tone(hz,start,duration,volume=.3,type='triangle',slide=0){
    if(!ac||!master||!sound||ac.state!=='running')return;
    const noisy=type==='snare'||type==='hat',o=noisy?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();
    if(noisy){o.buffer=noise;f.type='highpass';f.frequency.value=type==='hat'?6500:1200;}else{o.type=type==='kick'?'sine':type;o.frequency.setValueAtTime(type==='kick'?120:hz,start);if(type==='kick'||slide)o.frequency.exponentialRampToValueAtTime(slide||38,start+duration);f.type='lowpass';f.frequency.value=type==='sawtooth'?1800:7000;}
    g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+.006);g.gain.exponentialRampToValueAtTime(.0001,start+Math.max(.012,duration));o.connect(f);f.connect(g);g.connect(master);sources.add(o);o.onended=()=>{sources.delete(o);o.disconnect();f.disconnect();g.disconnect();};o.start(start);o.stop(start+duration+.01);
  }
  function music(){
    if(!sound||!ac||ac.state!=='running'||!active()||lead>0)return;
    const beat=60/s.cfg.bpm,horizon=s.time+.13,at=t=>ac.currentTime+Math.max(.002,t-s.time);
    while(nextBeat*beat<=Math.min(0,horizon)){const t=nextBeat++*beat;if(t<s.time-.04)continue;if(t<0)tone(740,at(t),.06,.3,'sine');}
    while(nextNote<musicEvents.length&&musicEvents[nextNote].at<=horizon){const n=musicEvents[nextNote++];if(n.at>=s.time-.04)tone(n.hz,at(n.at),n.duration,n.volume,n.type);}
  }
  function syncSound(){for(const id of['sound-button','touch-sound']){text(id,id==='touch-sound'?(sound?'♫':'♪'):(sound?'Sound on':'Sound off'));$(id).setAttribute('aria-pressed',String(sound));}}
  function toggleSound(){sound=!sound;silence();syncSound();audio();if(active())canvas.focus({preventScroll:true});}
  function input(lane,on){if(!active())return;if(on){audio();if(lead>0){s.held[lane]=true;}else if(s.notes.some(n=>n.lane===lane&&n.hold&&n.head>0&&n.tail===null)){s.held[lane]=true;}else E.press(s,lane);flashes[lane]=s.time+.13;}else if(lead>0)s.held[lane]=false;else E.release(s,lane);syncHeld();events();update();paint();}
  function syncHeld(){document.querySelectorAll('[data-lane]').forEach(b=>b.classList.toggle('held',s.held[+b.dataset.lane]));}
  function route(){text('route',s.cfg.difficulty+' · '+s.cfg.decade+' · '+s.cfg.bpm+' BPM');}
  function renderLibrary(){
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
    $('track-grid').replaceChildren(...E.levels.filter(c=>filter==='All'||c.difficulty===filter).map(c=>{
      const b=document.createElement('button');b.className='track-card tier-'+c.tier;b.dataset.track=c.id;
      const disc=document.createElement('span');disc.className='sleeve';disc.setAttribute('aria-hidden','true');disc.textContent=String(c.id).padStart(2,'0');
      const copy=document.createElement('span');copy.className='track-copy';
      for(const [cls,t]of[['track-tag',c.difficulty+' · '+c.decade],['track-name',c.name],['track-inspiration','Inspired by '+c.influence],['track-style',c.style],['track-meta',c.bpm+' BPM · '+Math.ceil((c.beats+4)*60/c.bpm)+' sec · '+c.goal+'% to clear'],['track-best',bests[c.id]?'Best '+bests[c.id].accuracy.toFixed(1)+'% · '+bests[c.id].score.toLocaleString()+' pts':'No score yet · Play record →']]){const el=document.createElement('span');el.className=cls;el.textContent=t;copy.append(el);}
      b.append(disc,copy);b.onclick=()=>{load(c.id);audio();canvas.focus({preventScroll:true});};return b;
    }));
  }
  function library(){if(modal)return;browsing=true;clear();silence();$('pause-screen').classList.add('hidden');$('result').classList.add('hidden');$('library').classList.remove('hidden');$('library-resume').hidden=!started||s.phase!=='play';renderLibrary();gate();document.querySelector('[data-filter][aria-pressed="true"]').focus();}
  function resumeLibrary(){if(!started)return;browsing=false;paused=false;$('library').classList.add('hidden');lead=3*60/s.cfg.bpm;gate();audio();silence();canvas.focus({preventScroll:true});last=performance.now();}

  function update(){const accuracy=s.resolved?s.earned/(s.resolved*100)*100:0;text('level',s.level);text('station',s.cfg.name);text('song',s.cfg.name);text('lesson',s.cfg.lesson);text('accuracy',s.resolved?Math.max(0,accuracy).toFixed(0)+'%':'—');text('combo',s.combo);text('score',Math.round(s.bank+s.earned).toLocaleString());text('goal',s.cfg.goal+'% to connect');text('remaining',s.cfg.bpm+' BPM');text('influence',s.cfg.decade+' · Inspired by '+s.cfg.influence);text('best',bests[s.level]?'Personal best · '+bests[s.level].accuracy.toFixed(1)+'%':'Personal best · No score yet');$('progress').style.width=Math.max(0,Math.min(100,s.time/s.end*100))+'%';text('pause-button',paused?'Resume':'Pause');text('touch-pause',paused?'▶':'Ⅱ');}
  function events(){for(const e of s.events){text('judgment',e.label);$('judgment').style.color=e.amount?colors[e.lane]:'#f4e8c9';judgmentUntil=s.time+.55;if(e.amount)flashes[e.lane]=s.time+.18;}s.events.length=0;}
  function load(level){silence();clear();s=E.create(level);musicEvents=MetroMusic.score(s.cfg);browsing=false;started=true;$('library').classList.add('hidden');lead=0;paused=false;judgmentUntil=-9;flashes.fill(-9);$('result').classList.add('hidden');$('pause-screen').classList.add('hidden');$('judgment').textContent='';gate();route();silence();update();paint();last=performance.now();}
  function restart(){if(browsing)return;load(s.level);if(!modal){audio();canvas.focus({preventScroll:true});}}
  function help(){if(s.phase!=='play')return;if(browsing)$('library').classList.add('hidden');modal=true;clear();silence();gate();$('instruction-modal').classList.remove('hidden');$('instruction-modal').classList.add('is-visible');text('instruction-close',started?'Return to the groove':'Browse the records');$('instruction-close').focus();paint();}
  function dismiss(){modal=false;$('instruction-modal').classList.remove('is-visible');$('instruction-modal').classList.add('hidden');try{sessionStorage.setItem(seen,'yes');}catch(_){}clear();if(browsing||!started){library();return;}if(s.time> -2.5)lead=3*60/s.cfg.bpm;gate();audio();silence();last=performance.now();canvas.focus({preventScroll:true});paint();}
  function pause(){if(modal||browsing||s.phase!=='play')return;paused=!paused;clear();silence();if(!paused){lead=3*60/s.cfg.bpm;audio();canvas.focus({preventScroll:true});}else $('resume-button').focus();$('pause-screen').classList.toggle('hidden',!paused);text('status',paused?'Service paused':'Resuming with three count-in beats');update();paint();}
  function result(){
    clear();silence();gate();const won=s.phase==='won',accuracy=Math.max(0,s.earned/(s.total*100)*100),score=Math.round(s.earned);
    const previous=bests[s.level];if(!previous||accuracy>previous.accuracy||accuracy===previous.accuracy&&score>previous.score){bests[s.level]={accuracy,score};try{localStorage.setItem('metro-measure-records-v2',JSON.stringify(bests));}catch(_){}}
    text('result-kicker',s.cfg.difficulty+' · '+s.cfg.decade+' · '+s.cfg.name);text('result-title',won?'A record worth keeping.':'One more take.');text('result-copy',accuracy.toFixed(1)+'% accuracy · '+s.cfg.goal+'% needed. Replay this record or choose any other track.');
    $('result-stats').replaceChildren(...['On time · '+s.perfect,'Good / loose · '+s.good+' / '+s.loose,'Missed parts · '+s.misses,'Empty taps · '+s.strays,'Best combo · '+s.bestCombo,'Track score · '+score.toLocaleString()].map(t=>{const el=document.createElement('span');el.textContent=t;return el;}));
    text('continue-button','Choose another track');$('replay-button').hidden=false;$('again-button').hidden=true;$('result').classList.remove('hidden');$('continue-button').focus();text('status',won?'Track cleared. Choose any record.':'Chart finished. Replay available.');update();
  }
  function advance(dt){if(!active())return;if(lead>0){const old=Math.ceil(lead*s.cfg.bpm/60);lead=Math.max(0,lead-dt);if(Math.ceil(lead*s.cfg.bpm/60)!==old&&sound&&ac)tone(740,ac.currentTime+.002,.06,.3,'sine');if(!lead)silence();return;}E.advance(s,dt);events();if(s.phase!=='play')result();}
  function resize(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);paint();}
  function line(x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function label(t,x,y,size=14,color='#f4e8c9',weight=700){ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=weight+' '+size+'px system-ui';ctx.fillText(t,x,y);}
  function round(x,y,width,height,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,width,height,r);ctx.fill();}
  function paint(){
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#17363c';ctx.fillRect(0,0,w,h);
    const left=w*.075,laneW=w*.2125,hit=h-45,top=26,travel=Math.max(40,hit-top),speed=travel/s.cfg.look,noteH=Math.max(17,Math.min(28,h*.055));
    for(let i=0;i<4;i++){const x=left+i*laneW;ctx.fillStyle=i%2?'#1c3d41':'#19393e';ctx.fillRect(x,0,laneW,h);line(x,0,x,h,'#42605b');line(x+laneW*.5,0,x+laneW*.5,hit,'#2d4d4e');label(String(i+1).padStart(2,'0'),x+laneW/2,14,10,'#95aaa0');}
    line(left+4*laneW,0,left+4*laneW,h,'#42605b');
    const beat=60/s.cfg.bpm,start=Math.floor(s.time/beat),end=Math.ceil((s.time+s.cfg.look)/beat);
    for(let b=start;b<=end;b++){const y=hit-(b*beat-s.time)*speed;if(y>=top&&y<hit)line(left,y,left+laneW*4,y,b%4===0?'#688074':'#315150',b%4===0?2:1);}
    line(left-6,hit,left+4*laneW+6,hit,'#f4e8c9',2);
    for(let i=0;i<4;i++){const x=left+(i+.5)*laneW,pressed=s.held[i]||flashes[i]>s.time,holding=s.notes.some(n=>n.lane===i&&n.hold&&n.head>0&&n.tail===null);round(x-laneW*.38,hit-noteH*.7,laneW*.76,noteH*1.4,5,pressed?colors[i]:'#264a4d');ctx.strokeStyle=colors[i];ctx.lineWidth=holding?3:2;ctx.strokeRect(x-laneW*.38,hit-noteH*.7,laneW*.76,noteH*1.4);label(arrows[i],x,hit,Math.min(28,laneW*.38),pressed?'#142f35':colors[i]);label(holding?'HOLD':document.body.classList.contains('touch-device')?'':keys[i],x,h-13,holding?9:11,holding?colors[i]:'#b8cbbb');}
    for(const n of s.notes){if((n.hold?n.tail!==null:n.head!==null))continue;const y=hit-(n.at-s.time)*speed,tailY=hit-(n.at+n.hold-s.time)*speed,x=left+(n.lane+.5)*laneW,nw=laneW*.68;if(y< -noteH&&tailY< -noteH||tailY>h+noteH)continue;
      if(n.hold){const y1=Math.max(-noteH,tailY),y2=n.head>0?hit:y;if(y2>y1){round(x-nw*.20,y1,nw*.40,y2-y1,3,colors[n.lane]);ctx.save();ctx.beginPath();ctx.rect(x-nw*.2,y1,nw*.4,y2-y1);ctx.clip();for(let sy=y1;sy<y2;sy+=12)line(x-nw*.3,sy,x+nw*.3,sy+10,'#142f35',2);ctx.restore();round(x-nw*.36,tailY-noteH*.3,nw*.72,noteH*.6,3,'#f4e8c9');}}
      if(n.head===null){const same=s.notes.some(m=>m!==n&&m.head===null&&Math.abs(m.at-n.at)<.001&&m.lane>n.lane);if(same){const other=s.notes.find(m=>m.head===null&&Math.abs(m.at-n.at)<.001&&m.lane>n.lane);line(x,y,left+(other.lane+.5)*laneW,y,'#f4e8c9',2);}round(x-nw/2,y-noteH/2,nw,noteH,4,colors[n.lane]);label(arrows[n.lane],x,y,Math.min(25,noteH*.9),'#142f35',900);}
    }
    // A quiet four-beat lamp and bar counter provide timing without covering notes.
    ctx.fillStyle='#102a30';ctx.fillRect(0,0,w,25);
    const beatIndex=Math.max(0,Math.floor(s.time/beat)),bar=Math.min(Math.floor(beatIndex/4)+1,Math.ceil(s.cfg.beats/4));
    label('BAR '+String(bar).padStart(2,'0')+' / '+Math.ceil(s.cfg.beats/4),left+40,13,9,'#a7beb0');
    for(let i=0;i<4;i++){ctx.fillStyle=beatIndex%4===i&&s.time>=0?'#d9b651':'#45645c';ctx.beginPath();ctx.arc(w/2+(i-1.5)*15,13,3,0,Math.PI*2);ctx.fill();}
    label('REC '+String(s.level).padStart(2,'0'),w-left-30,13,9,'#a7beb0');
    if(s.time<0||lead>0){const n=lead>0?Math.ceil(lead/beat):Math.ceil(-s.time/beat);round(w*.2,h*.33,w*.6,75,6,'#102a30');label(lead>0?'BACK IN '+n:'COUNT IN · '+n,w/2,h*.33+28,Math.min(27,w*.06),'#f4e8c9',900);label(lead>0?'Pick up your holds':'Watch the lower line',w/2,h*.33+54,12,'#d9b651');}
    if(s.time>judgmentUntil||lead>0)$('judgment').textContent='';
    if(!reduced&&active()&&s.time>=0){const pulse=1-(s.time/beat%1);ctx.globalAlpha=pulse*.12;ctx.fillStyle='#f4e8c9';ctx.fillRect(left,hit-noteH,laneW*4,noteH*2);ctx.globalAlpha=1;}
  }
  $('instruction-close').onclick=dismiss;$('help-button').onclick=help;$('pause-button').onclick=$('touch-pause').onclick=$('resume-button').onclick=pause;$('reset-button').onclick=$('again-button').onclick=restart;$('sound-button').onclick=$('touch-sound').onclick=toggleSound;
  $('continue-button').onclick=library;$('replay-button').onclick=()=>{load(s.level);audio();canvas.focus({preventScroll:true});};
  $('library-button').onclick=$('ticket-library').onclick=$('touch-library').onclick=library;$('library-resume').onclick=resumeLibrary;
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderLibrary();});
  document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,[popover]'))return;if(browsing){if(e.code==='Tab'){const buttons=[...$('library').querySelectorAll('button')].filter(b=>!b.hidden);const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}if(e.code==='Escape'&&started&&s.phase==='play'){e.preventDefault();resumeLibrary();}return;}if(Object.hasOwn(keymap,e.code)){e.preventDefault();if(!e.repeat&&!pressedKeys.has(e.code)){pressedKeys.add(e.code);input(keymap[e.code],true);}return;}if(e.repeat)return;if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();pause();}if(e.code==='KeyR'&&!modal)restart();if(e.code==='KeyM')toggleSound();if(e.key==='?')help();});
  document.addEventListener('keyup',e=>{if(Object.hasOwn(keymap,e.code)){pressedKeys.delete(e.code);const lane=keymap[e.code];if(![...pressedKeys].some(k=>keymap[k]===lane)&&![...pointers.values()].includes(lane))input(lane,false);}});
  for(const b of document.querySelectorAll('[data-lane]')){b.addEventListener('pointerdown',e=>{e.preventDefault();if(!active())return;pointers.set(e.pointerId,+b.dataset.lane);b.setPointerCapture(e.pointerId);input(+b.dataset.lane,true);});for(const type of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{if(!pointers.has(e.pointerId))return;const lane=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(![...pointers.values()].includes(lane)&&![...pressedKeys].some(k=>keymap[k]===lane))input(lane,false);});}
  canvas.addEventListener('pointerdown',e=>{e.preventDefault();if(!active())return;const r=canvas.getBoundingClientRect(),lane=Math.floor(((e.clientX-r.left)/r.width-.075)/.2125);if(lane<0||lane>3)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,lane);input(lane,true);});for(const type of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{const lane=pointers.get(e.pointerId);if(lane===undefined)return;pointers.delete(e.pointerId);if(![...pointers.values()].includes(lane))input(lane,false);});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());window.addEventListener('vibecade:reset-input',clear);window.addEventListener('vibecade:restart',e=>{e.preventDefault();restart();});window.addEventListener('blur',()=>{if(active())pause();else clear();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())pause();});new ResizeObserver(resize).observe(canvas);
  if(!modal)$('instruction-modal').classList.add('hidden');else $('instruction-close').focus();if(!modal)$('instruction-modal').classList.remove('is-visible');gate();route();update();silence();resize();if(!modal)library();
  function frame(now){const dt=(now-last)/1000;last=now;if(!test&&active()){if(dt>.3){pause();}else{advance(dt);music();paint();}}ui+=dt;if(ui>.08&&active()){update();ui=0;}requestAnimationFrame(frame);}requestAnimationFrame(frame);
  if(test)window.metroTest={get state(){return structuredClone(s);},get modal(){return modal;},get paused(){return paused;},get browsing(){return browsing;},get sound(){return sound;},get lead(){return lead;},get audio(){return ac?{state:ac.state,sources:sources.size}:null;},load,advance(dt){advance(dt);update();paint();},paint};
})();
