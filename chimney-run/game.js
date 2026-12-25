import { flight, step, drop, GOAL, TOTAL, clamp, SKY, LOW } from './flight.js';
import { scene, loadArt } from './scene.js';

const el = id => document.getElementById(id);
const canvas = el('game'), modal = el('instruction-modal'), start = el('instruction-close');
const title = el('title').innerHTML, goal = el('goal').innerHTML;
const slots = Array.from({length:TOTAL}, () => el('route').appendChild(document.createElement('span')));
const keys = new Set();
let audio, muted = false, pointer, steer, losses = 0;
let state = flight(), mode = 'loading', last, frame, seen = false;
try { seen = sessionStorage.getItem('chimney-run-seen') === '1'; } catch {}

const notes = {
  drop:[659,494], hit:[784,988,1175], miss:[392,294], freeze:[1047,698,523,349],
  win:[523,659,784,1047,784,1047,1319,1568], loss:[494,440,392]
};
function unlock() {
  if (!muted && window.AudioContext) {
    audio ??= new AudioContext();
    audio.resume().catch(()=>{});
  }
}
function play(event) {
  if (!audio || muted || !notes[event]) return;
  notes[event].forEach((freq,i) => {
    const when = audio.currentTime + i*(event==='win'?.14:.083);
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(.001,when);
    gain.gain.exponentialRampToValueAtTime(.11,when+.01);
    gain.gain.exponentialRampToValueAtTime(.0001,when+.44);
    osc.connect(gain).connect(audio.destination);
    osc.start(when);
    osc.stop(when+.45);
  });
}
function sound() {
  muted = !muted;
  el('sound').classList.toggle('muted',muted);
  el('sound').setAttribute('aria-label', muted?'Enable sound':'Mute sound');
  if (muted) audio?.suspend();
  else if (mode==='play') unlock();
}
function clearInput() {
  keys.clear();
  pointer = steer = null;
}
function score() {
  el('count').textContent = state.score + ' / ' + TOTAL;
  el('target').classList.toggle('reached',state.score >= GOAL);
  slots.forEach((slot,i) => {
    const status = state.houses[i].status;
    slot.className = i===state.index?'active':status;
    slot.textContent = status==='hit'?'✓':status==='miss'?'×':'';
  });
}
function paint() {
  if (mode!=='loading') view.paint(state,mode!=='play');
}
function setMode(next) {
  clearInput();
  mode = next;
  const playing = next==='play';
  document.body.classList.toggle('paused',!playing);
  modal.classList.toggle('is-visible',!playing);
  for (const id of ['pause','hud','help-button']) el(id).hidden = !playing;
  el('guide').hidden = next !== 'guide' && next !== 'pause';
  el('review').hidden = next !== 'ready';
  el('shortcuts').hidden = next !== 'pause' || document.body.classList.contains('touch-device');
  modal.classList.toggle('win',next==='win');
  cancelAnimationFrame(frame);
  if (playing) {
    unlock();
    canvas.focus({preventScroll:true});
    score();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  } else {
    el('title').innerHTML = title;
    el('goal').innerHTML = goal;
    start.textContent = 'Start flight';
    if (next==='pause') {
      start.textContent = 'Resume';
      audio?.suspend();
    } else if (next==='win' || next==='loss') {
      const won = next==='win';
      el('title').textContent = won?'Congratulations!':'Try again!';
      if (won) {
        el('goal').innerHTML = `The Code number is <span class="code-star" role="img" aria-label="5 inside a green star"><svg aria-hidden="true" viewBox="0 0 100 100">
          <path d="M50 5 64 34 96 38 73 60 79 92 50 77 21 92 27 60 4 38 36 34Z"
            fill="#099444" stroke="white" stroke-width="4" stroke-linejoin="round"/>
        </svg>5</span>!`;
      } else {
        el('goal').textContent = state.score+' delivered. You need '+GOAL+'.';
      }
      el('guide').hidden = false;
      const action = document.body.classList.contains('touch-device') ? 'Tap' : 'Press Space';
      el('guide').textContent = won ? state.score+' of 20 presents delivered!' : action+' as soon as “Drop!” appears.';
      start.textContent = won?'Play again':'Try again';
      if (!won) losses++;
      else losses = 0;
    }
    if (next!=='win' && next!=='loss') el('guide').innerHTML = instructions;
    start.focus({preventScroll:true});
  }
  paint();
}
const instructions = el('guide').innerHTML;
function begin() {
  if (mode==='loading') return;
  if (mode!=='pause') state = flight(losses);
  try { sessionStorage.setItem('chimney-run-seen','1'); } catch {}
  setMode('play');
}
function pause() {
  if (mode==='play') setMode('pause');
  else if (mode==='ready') setMode('guide');
}
function restart() {
  if (!['play','pause','loss','win'].includes(mode)) return;
  state = flight(losses);
  setMode('play');
}
function release() {
  if (mode==='play') play(drop(state));
}
function tick(now) {
  let remaining = Math.min(.1, (now-last)/1000);
  last = now;
  while (remaining>0) {
    const dt = Math.min(1/120,remaining);
    remaining -= dt;
    const up = keys.has('ArrowUp') || keys.has('KeyW');
    const down = keys.has('ArrowDown') || keys.has('KeyS');
    const dir = steer==null ? Number(down)-Number(up) : clamp((steer-state.y)/18,-1,1);
    const event = step(state,dt,dir);
    if (event) {
      play(event);
      score();
      if (state.done) return setMode(event);
      el('announcement').textContent = event==='freeze'?'Frozen!':state.feedback.label+'. '+state.score+' delivered.';
    }
  }
  paint();
  frame = requestAnimationFrame(tick);
}
start.onclick = begin;
el('review').onclick = () => setMode('guide');
el('sound').onclick = sound;
el('pause').onclick = el('help-button').onclick = pause;
el('flyout-nav').addEventListener('click',() => { if(mode==='play') pause(); });
window.addEventListener('vibecade:reset-input',clearInput);
window.addEventListener('vibecade:restart',e => { e.preventDefault(); restart(); });
window.addEventListener('blur',() => { if (mode==='play') pause(); });
document.addEventListener('visibilitychange',() => {
  if (document.hidden && mode==='play') pause();
});
window.addEventListener('keydown',e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest('.flyout-nav,.vibecade-mobile-ready')) return;
  const key = e.code;
  if (key==='KeyM' && !e.repeat) sound();
  if (key==='KeyR' && !e.repeat) restart();
  if (mode!=='play') return;
  if (key==='Escape' || e.key==='?') return pause();
  if (!['Space','ArrowUp','ArrowDown','KeyW','KeyS'].includes(key)) return;
  e.preventDefault();
  if (key==='Space' && !e.repeat) release();
  keys.add(key);
});
window.addEventListener('keyup',e => keys.delete(e.code));
canvas.onpointerdown = e => {
  if (mode!=='play' || e.button!==0) return;
  e.preventDefault();
  unlock();
  if (pointer) return release();
  canvas.setPointerCapture(e.pointerId);
  pointer = {id:e.pointerId,y:e.clientY,origin:state.y};
};
canvas.onpointermove = e => {
  if (pointer?.id !== e.pointerId) return;
  const delta = e.clientY-pointer.y;
  if (steer!=null || Math.abs(delta)>6) {
    steer = clamp(pointer.origin + delta*view.dragScale(),SKY,LOW);
  }
};
canvas.onpointerup = e => {
  if (pointer?.id !== e.pointerId) return;
  if (steer==null) release();
  pointer = steer = null;
};
canvas.onpointercancel = canvas.onlostpointercapture = e => {
  if (pointer?.id===e.pointerId) pointer = steer = null;
};
canvas.oncontextmenu = e => e.preventDefault();
const view = scene(canvas);
window.addEventListener('resize', () => {
  clearInput();
  view.resize();
  paint();
});
view.resize();
// Keep the launch surface visible while assets decode, including on a warm reload.
// Returning players can start immediately or open the full guide.
try {
  await loadArt();
  start.disabled = false;
  setMode(seen?'ready':'guide');
} catch {
  modal.classList.add('is-visible');
  el('goal').textContent = 'The Christmas artwork couldn’t load.';
  start.disabled = false;
  start.textContent = 'Reload';
  start.onclick = () => location.reload();
}
