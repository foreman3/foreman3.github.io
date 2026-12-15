// Run with Playwright resolvable through NODE_PATH. Uses installed Chrome.
// Agent Yoda, 2026-12-15. Mechanical timing evidence is not a human rating study.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const serve=require('../../tests/serve.cjs');
const stage=process.env.PASS||'baseline',out=path.join(__dirname,stage);
fs.mkdirSync(out,{recursive:true});
const report={stage,checks:[],curve:[],layouts:[],errors:[]};
function watch(p){p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});}
const codes=['KeyD','KeyF','KeyJ','KeyK'];
async function pilot(p,level,{jitter=.12,skip=0,holdBreak=0,stop=999}={}){
  await p.evaluate(l=>metroTest.load(l),level);
  return p.evaluate(({jitter,skip,holdBreak,stop,codes})=>{
    const fire=(lane,on)=>document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:codes[lane],bubbles:true,cancelable:true}));
    const notes=metroTest.state.notes,events=[];let omitted=0,broken=0;
    for(let i=0;i<notes.length;i++){
      const n=notes[i];
      if(omitted<skip&&i%7===3&&!n.hold){omitted++;continue;}
      const error=jitter*((i%3)-1);
      events.push({at:n.at+error,lane:n.lane,on:true});
      const early=n.hold&&broken<holdBreak;if(early)broken++;
      events.push({at:n.hold?n.at+n.hold-(early?.25:0):n.at+error+.035,lane:n.lane,on:false});
    }
    events.sort((a,b)=>a.at-b.at||Number(a.on)-Number(b.on));
    for(const e of events){if(e.at>stop)break;const t=metroTest.state.time;metroTest.advance(Math.max(0,e.at-t));fire(e.lane,e.on);}
    metroTest.advance(Math.max(0,Math.min(stop,metroTest.state.end+.1)-metroTest.state.time));
    const s=metroTest.state;return{level:s.level,phase:s.phase,accuracy:+(s.earned/(s.total*100)*100).toFixed(2),goal:s.cfg.goal,bpm:s.cfg.bpm,window:s.cfg.window,parts:s.total,notes:s.notes.length,misses:s.misses,strays:s.strays,bestCombo:s.bestCombo,time:+s.time.toFixed(2),omitted,broken};
  },{jitter,skip,holdBreak,stop,codes});
}
const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
serve(async base=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const desktop=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'}),p=await desktop.newPage();watch(p);
  await p.goto(base+'/metro-measure/?test=1');
  const frozen=await p.evaluate(()=>JSON.stringify(metroTest.state));await p.evaluate(()=>metroTest.advance(5));assert.equal(await p.evaluate(()=>JSON.stringify(metroTest.state)),frozen);
  assert.equal(await p.evaluate(()=>metroTest.audio),null);
  await p.screenshot({path:path.join(out,'instructions.png')});await p.click('#instruction-close');
  assert(!await p.evaluate(()=>metroTest.modal));
  for(let l=1;l<=7;l++){const r=await pilot(p,l);report.curve.push(r);assert.equal(r.phase,l<=5?'won':'lost',JSON.stringify(r));if(l<=5){await p.click('#continue-button');assert.equal(await p.evaluate(()=>metroTest.state.level),l+1);}}
  report.recovery=await pilot(p,5,{jitter:.12,skip:5,holdBreak:2});assert.equal(report.recovery.phase,'won',JSON.stringify(report.recovery));assert(report.recovery.misses>=7);
  report.precise=[];for(const l of[6,7]){const r=await pilot(p,l,{jitter:.035});report.precise.push(r);assert.equal(r.phase,'won',JSON.stringify(r));await p.click('#continue-button');assert.equal(await p.evaluate(()=>metroTest.state.level),l===7?1:7);}
  await pilot(p,3,{jitter:0,skip:0,stop:8});await p.click('#help-button');const helpState=await p.evaluate(()=>JSON.stringify(metroTest.state));await p.evaluate(()=>metroTest.advance(4));assert.equal(await p.evaluate(()=>JSON.stringify(metroTest.state)),helpState);await p.click('#instruction-close');assert((await p.evaluate(()=>metroTest.lead))>0);await p.evaluate(()=>metroTest.advance(3));
  await p.keyboard.press('KeyP');assert(await p.evaluate(()=>metroTest.paused));const paused=await p.evaluate(()=>metroTest.state.time);await p.evaluate(()=>metroTest.advance(5));assert.equal(await p.evaluate(()=>metroTest.state.time),paused);await p.click('#resume-button');assert(!await p.evaluate(()=>metroTest.paused));await p.evaluate(()=>metroTest.advance(3));
  await p.keyboard.press('KeyM');assert(!await p.evaluate(()=>metroTest.sound));await p.keyboard.press('KeyM');assert(await p.evaluate(()=>metroTest.sound));
  await p.keyboard.press('KeyR');assert.equal(await p.evaluate(()=>metroTest.state.level),1);
  await p.evaluate(()=>{metroTest.load(3);metroTest.advance(3.5);});await p.keyboard.down('ArrowLeft');assert(await p.evaluate(()=>metroTest.state.held[0]));await p.evaluate(()=>dispatchEvent(new Event('blur')));assert(await p.evaluate(()=>metroTest.paused));assert(!(await p.evaluate(()=>metroTest.state.held)).some(Boolean));await p.keyboard.up('ArrowLeft');await p.click('#resume-button');
  await pilot(p,4,{stop:10});await p.screenshot({path:path.join(out,'desktop.png')});
  await p.evaluate(()=>{metroTest.load(1);metroTest.advance(40);});assert.equal(await p.evaluate(()=>metroTest.state.phase),'lost');await p.click('#continue-button');assert.equal(await p.evaluate(()=>metroTest.state.time),-2.5);
  // Empty tapping is penalized; holding a key never auto-hits a later note.
  await p.evaluate(()=>{metroTest.load(1);metroTest.advance(2.8);});await p.keyboard.down('KeyD');await p.evaluate(()=>metroTest.advance(2));await p.keyboard.up('KeyD');assert.equal(await p.evaluate(()=>metroTest.state.hits),0);assert.equal(await p.evaluate(()=>metroTest.state.strays),1);
  report.checks.push('Instructions/audio gate, seven charts, recovery, holds, pairs, progression, final restart, fail/retry, help freeze, lead-in, pause, mute, arrows, blur and anti-mash');
  await desktop.close();
  for(const [width,height]of[[667,375],[740,390],[844,390],[390,844]]){
    const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'});await c.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.reject(Error('Refused for verification'));});const m=await c.newPage();watch(m);
    await m.goto(base+'/metro-measure/?test=1');assert(!await m.locator('[data-lane="0"]').isVisible());await m.tap('#instruction-close');await m.waitForFunction(()=>!metroTest.modal);
    const boxes=await m.evaluate(()=>{const r=el=>{const b=el.getBoundingClientRect();return{x:b.x,y:b.y,width:b.width,height:b.height};};return{canvas:r(document.querySelector('canvas')),hud:r(document.querySelector('.hud')),pads:[...document.querySelectorAll('[data-lane]')].map(r),scroll:document.documentElement.scrollWidth,bodyHeight:document.documentElement.scrollHeight};});
    for(const b of boxes.pads){assert(!overlap(boxes.canvas,b));assert(b.width>=60&&b.height>=48);assert(b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1);}
    assert(boxes.scroll<=width);assert(boxes.bodyHeight<=height,JSON.stringify(boxes));assert(!await m.locator('#help-button').isVisible());assert(!await m.locator('.flyout-toggle').isVisible());
    // Each pad hits its actual chart note through a native touch event.
    for(let lane=0;lane<4;lane++){await m.evaluate(lane=>{metroTest.load(1);const n=metroTest.state.notes.find(n=>n.lane===lane);metroTest.advance(n.at+2.5);},lane);await m.tap('[data-lane="'+lane+'"]');assert.equal(await m.evaluate(()=>metroTest.state.hits),1);}
    // Native two-finger chord, capture outside, and cancel/release.
    const cdp=await c.newCDPSession(m);
    const pair=await m.evaluate(()=>{metroTest.load(4);const a=metroTest.state.notes;const first=a.find(n=>a.some(m=>m!==n&&m.at===n.at));metroTest.advance(first.at+2.5);return a.filter(n=>n.at===first.at).map(n=>n.lane);});
    const pts=pair.map((lane,i)=>({x:boxes.pads[lane].x+boxes.pads[lane].width/2,y:boxes.pads[lane].y+boxes.pads[lane].height/2,id:i+1}));await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts});assert.equal(await m.evaluate(()=>metroTest.state.hits),2);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pts.map(p=>({...p,y:p.y-65}))});assert.equal((await m.evaluate(()=>metroTest.state.held)).filter(Boolean).length,2);await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});assert(!(await m.evaluate(()=>metroTest.state.held)).some(Boolean));
    const hold=await m.evaluate(()=>{metroTest.load(3);const n=metroTest.state.notes.find(n=>n.hold);metroTest.advance(n.at+2.5);return n;});const b=boxes.pads[hold.lane];await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:4}]});await m.evaluate(t=>metroTest.advance(t),hold.hold);assert.equal(await m.evaluate(()=>metroTest.state.hits),2);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.equal(await m.locator('#touch-controls').evaluate(el=>el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))),false);
    await m.tap('#touch-pause');assert(await m.evaluate(()=>metroTest.paused));await m.tap('#touch-pause');await m.tap('#touch-sound');assert(!await m.evaluate(()=>metroTest.sound));await m.tap('.vibecade-mobile-restart');assert.equal(await m.evaluate(()=>metroTest.state.time),-2.5);
    await pilot(m,5,{stop:13});await m.screenshot({path:path.join(out,'mobile-'+width+'.png')});await m.reload();await m.tap('.vibecade-mobile-play');await m.waitForFunction(()=>!metroTest.modal);await m.reload();await m.tap('.vibecade-mobile-instructions');assert(await m.locator('#instruction-modal').isVisible());await m.tap('#instruction-close');await m.waitForFunction(()=>!metroTest.modal);
    report.layouts.push({width,height,...boxes});await c.close();
  }
  // Real-time clock, audible waveform, frame timing and session return.
  const c=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});await c.addInitScript(()=>{window.audioSamples=[];const Native=window.AudioContext;window.AudioContext=class extends Native{constructor(...a){super(...a);const analyser=this.createAnalyser();this.destinationMonitor=analyser;const nativeConnect=AudioNode.prototype.connect;const dest=this.destination;AudioNode.prototype.connect=function(target,...args){if(target===dest)nativeConnect.call(this,analyser);return nativeConnect.call(this,target,...args);};setInterval(()=>{const samples=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(samples);window.audioSamples.push(Math.max(...samples.map(Math.abs)));},50);}};});const n=await c.newPage();watch(n);await n.goto(base+'/metro-measure/');assert.equal(await n.evaluate(()=>typeof metroTest),'undefined');await n.click('#instruction-close');await n.waitForTimeout(4200);await n.keyboard.press('KeyD');await n.waitForTimeout(850);assert((await n.locator('#score').innerText())!=='0');report.audio=await n.evaluate(()=>({peak:Math.max(...audioSamples),samples:audioSamples.length}));assert(report.audio.peak>.001);
  report.frames=await n.evaluate(()=>new Promise(resolve=>{const a=[];let prev;function frame(t){if(prev)a.push(t-prev);prev=t;if(a.length<120)requestAnimationFrame(frame);else{a.sort((a,b)=>a-b);resolve({mean:a.reduce((a,b)=>a+b)/a.length,p95:a[Math.floor(a.length*.95)],max:a.at(-1)});}}requestAnimationFrame(frame);}));
  await n.click('#help-button');const img=await n.locator('canvas').evaluate(el=>el.toDataURL());await n.waitForTimeout(200);assert.equal(await n.locator('canvas').evaluate(el=>el.toDataURL()),img);await n.click('#instruction-close');await n.reload();assert(!await n.locator('#instruction-modal').isVisible());await c.close();
  const denied=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});await denied.addInitScript(()=>{Storage.prototype.getItem=()=>{throw Error('Denied')};Storage.prototype.setItem=()=>{throw Error('Denied')};});const d=await denied.newPage();watch(d);await d.goto(base+'/metro-measure/');await d.click('#instruction-close');await denied.close();
  const root=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'});watch(root);await root.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));await root.goto(base+'/index.html');if(process.env.REGISTERED){assert.equal(await root.locator('[data-status="work"] a[href="metro-measure/"]').count(),1);await root.locator('a[href="metro-measure/"]').click();assert.equal(await root.title(),'Metro Measure · VibeCade');}await root.close();
  report.checks.push('Four required mobile sizes, portrait, native four-pad hits, simultaneous chord, captured hold, outside slide/cancel, shared reset, fullscreen refusal, returning launch/review, clean console, actual WebAudio waveform, real clock/frame rate, storage denial');
  assert.deepEqual(report.errors,[]);
 }finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));
}).catch(e=>{console.error(e);process.exitCode=1;});
