// Shared presentation and round lifecycle for Number Grove and Letter Lagoon.
import { shuffled } from './deck.js';
import { picture } from './pictures.js';

const icons = {
  home:'M3 11 12 3 21 11V21H15V14H9V21H3Z',
  speaker:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',
  quiet:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10',
  pause:'M8 5V19M16 5V19',
  listen:'M3 14V11a9 9 0 0 1 18 0v3M3 13H7V20H5Q3 20 3 18ZM21 13H17V20H19Q21 20 21 18Z',
  again:'M4 10a8 8 0 1 1 2 8M4 4V10H10',
  go:'M7 4 19 12 7 20Z'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="${name==='go'?'currentColor':'none'}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`;
const key = (id,name,label) => `<button class="tool" id="${id}" aria-label="${label}" title="${label}">${icon(name)}</button>`;
const clock = [0,0,22,15,10];
const hints = ['Match the colors','Watch for a glow','On your own','A little faster','Quick as a wink'];
const colors = ['#ff6057','#37a6fb','#84cf36'];
const $ = id => document.getElementById(id);
const get = (storage,id) => {try {return window[storage].getItem(id);} catch {return null;}};
const set = (storage,id,value) => {try {window[storage].setItem(id,value);} catch {}};
const focus = element => element?.focus({preventScroll:true});

export function play(game) {
  const main = document.querySelector('main');
  const guide = $('instruction-modal');
  const prefix = 'vibecade-'+game.id+'-v1';
  let data;
  try { data = JSON.parse(get('localStorage',prefix)); } catch {}
  data ||= {level:1,runs:{},best:{}};
  game.migrate?.(data);
  const save = () => set('localStorage',prefix,JSON.stringify(data));
  let level = data.level, mode, run, question, view, phase = 'menu';
  let wrong, elapsed, lastTick, frame, remaining, paused=false, previousFocus;
  const synth = window.speechSynthesis;
  const clips = new Map();
  let audio, source, speechId=0, audioFailed=false, loadingPrompt=false;
  const [a,b] = game.title.split(' ');
  const logo = `<h1>${a} <span>${b}</span></h1>`;
  main.innerHTML = `<header>
    <div class="left">${key('home','home','Choose activity')}${key('pause','pause','Pause')}</div>
    <div id="status"></div>
    <div class="right">${key('sound','speaker','Sound')}<button class="tool" id="help-button" aria-label="How to play">?</button></div>
    </header>
    <section id="menu">${logo}
      <div id="levels"><span>Level</span>${hints.map((hint,i)=>`<button aria-label="Level ${i+1}, ${hint}">${i+1}</button>`).join('')}</div>
      <div id="tip"></div>
      <div id="modes"></div>
    </section>
    <section id="round" hidden>
      <article class="paper">
        <div class="caption"><h2 id="title"></h2>${key('listen','listen','Hear the question')}</div>
        <div id="face"></div>
        <div id="time"><div></div></div>
      </article>
      <div id="answers"></div>
      <div id="response" role="status" aria-live="polite"></div>
    </section>
    <section class="paper" id="finish" hidden></section>`;
  const star = picture('star');
  const stickers=game.id==='grove' ? ['apple','mushroom','snake','butterfly'] : ['fish','jellyfish','whale','star'];
  const example = game.id==='grove' ? '3' : 'A';
  const keyboard = '<small class="keys">Use the arrow keys and Enter to choose. R restarts and M toggles sound.</small>';

  function unlock() {
    if (data.muted || !window.AudioContext) return;
    audio ||= new AudioContext();
    if (audio.state==='suspended') audio.resume().catch(()=>{});
  }
  function chime(notes) {
    if (data.muted || !audio) return;
    notes.forEach((hz,i)=>{
      const t = audio.currentTime+i*.095;
      const wave = audio.createOscillator(), gain = audio.createGain();
      wave.frequency.value = hz;
      gain.gain.setValueAtTime(.001,t);
      gain.gain.exponentialRampToValueAtTime(.08,t+.012);
      gain.gain.exponentialRampToValueAtTime(.001,t+.26);
      wave.connect(gain).connect(audio.destination);
      wave.start(t); wave.stop(t+.28);
    });
  }
  function stopVoice() {
    speechId++;
    loadingPrompt=false;
    source?.stop();
    source=null;
    synth?.cancel();
  }
  function speak(text) {
    stopVoice();
    if (!synth || data.muted || paused || guide.open) return;
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = 'en-US';
    voice.rate = .87;
    const id=speechId;
    voice.onerror=()=>{if (id===speechId && phase==='ask' && view.listening) retrySound();};
    synth.speak(voice);
  }
  function retrySound() {
    audioFailed=true;
    soundState();
  }
  // Decode each short prompt once. A late fetch must never speak over a
  // new question, a pause, or the child's latest replay.
  async function playPrompt() {
    stopVoice();
    audioFailed=false;
    soundState();
    if (data.muted || paused || guide.open || phase!=='ask') return;
    if (!view.clip || !audio) {
      if (!synth && view.listening) retrySound();
      else speak(view.say);
      return;
    }
    const id=speechId, file=view.clip;
    loadingPrompt=true;
    try {
      if (!clips.has(file)) {
        clips.set(file,fetch(file).then(response=>{
          if (!response.ok) throw Error('Prompt unavailable');
          return response.arrayBuffer();
        }).then(bytes=>audio.decodeAudioData(bytes)));
      }
      const buffer=await clips.get(file);
      if (speechId!==id) return;
      loadingPrompt=false;
      if (audio.state!=='running') throw Error('Audio paused');
      source=audio.createBufferSource();
      source.buffer=buffer;
      source.connect(audio.destination);
      source.start();
    } catch {
      clips.delete(file);
      if (speechId!==id) return;
      loadingPrompt=false;
      if (synth) speak(view.say);
      else if (view.listening) retrySound();
    }
  }
  const needsSound=()=>view?.listening && (data.muted || audioFailed);
  function soundState() {
    $('sound').innerHTML = icon(data.muted ? 'quiet' : 'speaker');
    $('sound').setAttribute('aria-pressed',String(!data.muted));
    const listening=view?.listening;
    const label=data.muted ? 'Turn on sound' : audioFailed ? 'Try sound again' : 'Hear again';
    $('listen').hidden = !listening && (data.muted || (!synth && !view?.clip));
    $('listen').innerHTML = listening ? icon('speaker')+label : icon('listen');
    $('listen').setAttribute('aria-label',label);
    $('listen').title=label;
    $('answers').inert=!!needsSound();
  }
  $('sound').onclick = () => {
    data.muted = !data.muted;
    stopVoice(); soundState(); save(); unlock();
    if (!data.muted && phase==='ask') playPrompt();
    else chime([523,659]);
  };
  $('listen').onclick = () => {
    if (data.muted) return $('sound').click();
    unlock();
    if (phase==='ask') playPrompt();
    else if (phase==='won') speak(view.answer);
  };
  soundState();

  function show(section) {
    for (const id of ['round','menu','finish']) $(id).hidden = section!==id;
    $('home').hidden = section==='menu';
    $('pause').hidden = $('status').hidden = section!=='round';
    document.body.dataset.screen = section;
  }
  function menu() {
    cancelAnimationFrame(frame);
    stopVoice();
    phase='menu';
    show('menu');
    const listening=game.listeningOnly?.(level);
    $('tip').textContent = listening ? 'Listen for the letter' : hints[level-1];
    [...$('levels').querySelectorAll('button')].forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i+1===level));
      button.onclick = () => {
        level = data.level = i+1;
        save(); menu(); unlock(); chime([392+50*i]);
      };
    });
    $('modes').innerHTML = game.modes.map(m=>{
      const id=m.id+level, saved=data.runs[id], best=data.best[id];
      const hint=listening ? 'Sound only' : m.hint;
      const subtitle = saved?.index ? 'Continue · '+saved.index+' / '+saved.deck.length : best!=null ? '★ '+best+' · Play again' : hint;
      return `<button class="mode" id="${m.id}"><span class="art" aria-hidden="true">${m.art}</span><strong>${m.name}</strong><small>${subtitle}</small><span class="arrow">${icon('go')}</span></button>`;
    }).join('');
    game.modes.forEach(m=>$(m.id).onclick = ()=>start(m));
  }
  $('home').onclick = () => {menu(); focus($(mode.id));};

  function start(activity,fresh=false) {
    unlock();
    mode=activity;
    const id = mode.id+level;
    if (fresh || !data.runs[id] || (mode.id==='compare' && !data.runs[id].index)) {
      data.runs[id] = {deck:game.make(mode.id,level),index:0,stars:0};
    }
    run = data.runs[id];
    data.level=level;
    save();
    show('round');
    next();
  }
  function status() {
    $('status').innerHTML = `<span>Level ${level}</span><span class="track"><i style="width:${100*run.index/run.deck.length}%"></i></span><span>${run.index} / ${run.deck.length}</span><span class="stars">${star}${run.stars}</span>`;
  }
  function next() {
    cancelAnimationFrame(frame);
    if (run.index===run.deck.length) return finish();
    phase='ask';
    elapsed=0;
    wrong=false;
    question=run.deck[run.index];
    const {options,value,type} = question;
    const inks = level===1 ? shuffled(colors) : [];
    const color = inks[options.indexOf(value)];
    view = game.render(question,color,level,mode.id);
    status();
    $('round').dataset.type=view.listening ? 'listen' : type;
    $('round').style.setProperty('--cue',color || 'var(--ink)');
    $('response').textContent='';
    $('title').textContent=view.title;
    $('face').innerHTML=view.face;
    $('face').setAttribute('aria-label',view.description || $('face').textContent);
    if (level<=2 && (type==='count' || type==='add')) enableCounting();
    $('answers').dataset.count=options.length;
    $('answers').innerHTML=options.map((n,i)=>{
      const fill = inks[i] ? 'style="--tile:'+inks[i]+'"' : '';
      return `<button class="choice" ${fill}>${view.label(n,inks[i])}</button>`;
    }).join('');
    for (const [i,btn] of [...$('answers').children].entries()) btn.onclick=()=>answer(i,btn);
    $('time').hidden=!clock[level-1];
    $('time').firstChild.style.transform='scaleX(1)';
    playPrompt();
    focus(needsSound() ? $('listen') : $('answers').firstChild);
    resumeClock();
  }
  // Mark each object only once, even if a child double taps it.
  function enableCounting() {
    let total=0;
    $('response').textContent='Tap pictures to count';
    for (const piece of $('face').querySelectorAll('.piece')) {
      const button=document.createElement('button');
      button.className='counter';
      button.setAttribute('aria-label','Count this '+question.item);
      piece.replaceWith(button);
      button.append(piece);
      button.onclick=()=>{
        if (phase!=='ask' || paused || button.disabled) return;
        total++;
        button.disabled=true;
        button.dataset.order=total;
        button.setAttribute('aria-label','Counted '+total);
        $('response').textContent=String(total);
        chime([350+total*36]);
        speak(String(total));
      };
    }
  }
  function answer(i,btn) {
    if (phase!=='ask'||paused||needsSound()||btn.classList.contains('miss')) return;
    if (question.options[i]!==question.value) {
      wrong=true;
      btn.classList.add('miss');
      btn.setAttribute('aria-disabled','true');
      if (view.reveal) {
        // Keep both buttons in place, with the same focus and tap targets.
        question.options.forEach((n,index)=>{
          $('answers').children[index].innerHTML=view.reveal(n);
        });
        speak(view.say);
      }
      $('response').textContent=view.reveal ? 'Count and try again' : 'Try again';
      chime([330,294]);
      return;
    }
    phase='won';
    const earned = !wrong && (!clock[level-1] || elapsed<clock[level-1]);
    if (earned) run.stars++;
    run.index++;
    if (run.index===run.deck.length) {
      const id=mode.id+level;
      data.best[id]=Math.max(data.best[id]||0,run.stars);
      delete data.runs[id];
    }
    status();
    save();
    btn.classList.remove('glow');
    btn.classList.add('win');
    if (view.initial) $('face').querySelector('em').textContent=view.initial;
    $('response').innerHTML=(earned ? star : '✓ ') +view.motto;
    for (let i=0;i<10;i++) {
      const bit=document.createElement('i');
      bit.style.cssText='--turn:'+i*36+'deg;--paint:'+colors[i%3];
      btn.append(bit);
    }
    chime(earned ? [523,659,784] : [523,659]);
    speak(view.answer);
    remaining=['compare','first'].includes(question.type) ? 1.9 : 1.4;
    const milestone=4*run.index/run.deck.length;
    if (Number.isInteger(milestone)) {
      const sticker=stickers[milestone-1];
      $('response').insertAdjacentHTML('beforeend',`<span class="sticker" aria-label="${sticker} sticker">${picture(sticker)}</span>`);
      remaining+=.6;
      chime([784,988,1047,1319]);
    }
    resumeClock();
  }
  function tick(now) {
    const dt = Math.max(0,Math.min(.15,(now-lastTick)/1000));
    lastTick=now;
    if (phase==='won') {
      remaining-=dt;
      if (remaining<=0) return next();
    } else {
      if (!needsSound() && !(view.listening && loadingPrompt)) elapsed+=dt;
      if (level===2 && elapsed>=5) {
        $('answers').children[question.options.indexOf(question.value)].classList.add('glow');
        return;
      }
      const seconds=clock[level-1];
      if (seconds) {
        $('time').firstChild.style.transform='scaleX('+Math.max(0,1-elapsed/seconds)+')';
        if (elapsed>=seconds) {
          if (!wrong) $('response').textContent='Keep going!';
          return;
        }
      }
      if (level===1) return;
    }
    frame=requestAnimationFrame(tick);
  }
  function resumeClock() {
    cancelAnimationFrame(frame);
    lastTick=performance.now();
    if (!paused && ['ask','won'].includes(phase)) frame=requestAnimationFrame(tick);
  }

  function finish() {
    phase='done'; show('finish');
    chime([523,659,784,1047]);
    const end=level===5;
    $('finish').innerHTML=`<div class="reward">${stickers.map(name=>picture(name)).join('')}</div><h2>Level ${level} complete!</h2>
      <p>${run.index} solved · ${run.stars} stars</p>
      <button class="primary" id="advance">${end?'Play again':'Level '+(level+1)} ${icon('go')}</button>
      <button class="link" id="other">Choose a game</button>`;
    $('advance').onclick=()=>{if (!end) level++; start(mode,end);};
    $('other').onclick=$('home').onclick;
    focus($('advance'));
  }

  function help(brief=false) {
    if (guide.open) return;
    previousFocus=document.activeElement;
    paused=true;
    cancelAnimationFrame(frame);
    stopVoice();
    const playing=['ask','won'].includes(phase);
    const demo=game.listeningOnly?.(level) ? '' : `<div class="example" aria-hidden="true">${game.sample}<span>→</span><b>${example}</b></div>`;
    guide.classList.add('is-visible');
    guide.innerHTML=`<div class="instructions">
      <div id="guide-title">${brief ? '<h2>Paused</h2>' : logo}</div>
      ${brief ? '' : `${demo}
      <p>${game.intro} Tap the answer.</p>
      <small>Get a star on your first try. From level 3, beat the timer for a star. You can always finish.</small>${keyboard}`}
      <button id="instruction-close" class="primary">${playing ? 'Keep playing' : 'Let’s play'} ${icon('go')}</button>
      ${playing ? '<button class="link" id="retry">Restart level</button><button class="link" id="leave">Choose a game</button>' : ''}</div>`;
    const dismiss=()=>{
      guide.close(); guide.classList.remove('is-visible');
      set('sessionStorage',prefix,'yes');
      unlock(); paused=false;
      if (playing) {
        resumeClock();
        if (phase==='ask') playPrompt();
      }
      focus(previousFocus===document.body ? $(game.modes[0].id) : previousFocus);
    };
    $('instruction-close').onclick=dismiss;
    if (playing) {
      $('retry').onclick=()=>{dismiss();start(mode,true);};
      $('leave').onclick=()=>{dismiss();$('home').click();};
    }
    guide.showModal();
    focus($('instruction-close'));
  }
  guide.oncancel=e=>{e.preventDefault();$('instruction-close').click();};
  $('pause').onclick=()=>help(true);
  $('help-button').onclick=()=>help();
  const autoPause=()=>{if (!paused && ['ask','won'].includes(phase)) help(true);};
  document.addEventListener('visibilitychange',()=>{if(document.hidden) autoPause();});
  document.addEventListener('pointerdown',()=>document.body.classList.remove('keyboard'),true);
  window.addEventListener('blur',autoPause);
  function restart() {
    if (!paused && phase!=='menu') start(mode,true);
  }
  window.addEventListener('vibecade:restart',event=>{event.preventDefault();restart();});
  document.addEventListener('keydown',event=>{
    document.body.classList.add('keyboard');
    if (paused||event.altKey||event.metaKey||event.ctrlKey||event.target.closest('nav')) return;
    const k=event.key.toLowerCase();
    if (k==='m') $('sound').click();
    else if (k==='r') restart();
    else if (k==='?') help();
    else if (k==='escape') autoPause();
    else if (k.startsWith('arrow') && phase==='ask') {
      const buttons=[...$('answers').children];
      const columns=getComputedStyle($('answers')).gridTemplateColumns.split(' ').length;
      const step={arrowleft:-1,arrowright:1,arrowup:-columns,arrowdown:columns}[k];
      const i=buttons.indexOf(document.activeElement);
      focus(buttons[i<0 ? 0 : (i+step+buttons.length)%buttons.length]);
    } else return;
    event.preventDefault();
  });
  menu();
  if (!get('sessionStorage',prefix)) help();
}
