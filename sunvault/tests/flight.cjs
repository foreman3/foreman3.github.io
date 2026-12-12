// Agent Yoda · opening flight, saved record and winning-roof replay.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {choose} = require('./pilot.cjs');
const serve = require('../../tests/serve.cjs');

serve(async base => {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}, serviceWorkers:'block'});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base + '/sunvault/?test=1');
    await page.click('#instruction-close');
    const {keyboard} = page;
    const advance = t => page.evaluate(seconds => {
      while(seconds > .000001){
        const dt=Math.min(1/60,seconds);
        sunTest.advance(dt);
        seconds-=dt;
      }
    },t);
    await keyboard.down('ArrowRight');
    await keyboard.down('Space');
    await advance(.88);
    await keyboard.up('Space');
    await keyboard.up('ArrowRight');
    await keyboard.down('ArrowLeft');
    await advance(.06);
    await keyboard.down('Space');
    await advance(.86);
    await keyboard.up('Space');
    await keyboard.up('ArrowLeft');
    assert.equal(await page.evaluate(()=>sunTest.state.air),6);
    assert.equal(await page.evaluate(()=>sunTest.state.boosts),2);
    if(process.env.ARTIFACT_DIR)await page.screenshot({path:process.env.ARTIFACT_DIR+'/six-suns.jpg', quality:91});
    await page.reload();
    assert.match(await page.innerText('#air-best'),/6 suns/i);
    // Two physical taps during one frame should survive as two distinct jumps.
    await keyboard.press('Space');
    await keyboard.press('Space');
    await advance(.05);
    assert.equal(await page.evaluate(()=>sunTest.state.p.jumps),0);
    await page.evaluate(source=>{
      const pilot=eval('('+source+')');
      sunTest.load(2,1234);
      while(sunTest.state.phase==='play'){
        const a=pilot(sunTest.state,Sunvault);
        for(const [code,on] of [['ArrowLeft',a.x<0],['ArrowRight',a.x>0],['Space',a.jump],['KeyX',a.pulse]]){
          document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));
        }
        sunTest.advance(.18);
      }
    },choose.toString());
    assert.equal(await page.evaluate(()=>sunTest.state.phase),'won');
    await page.click('#replay-button');
    const s=await page.evaluate(()=>sunTest.state);
    assert.deepEqual([s.level,s.bank,s.score,s.air,s.collected,s.boosts],[2,1234,1234,0,0,0]);
    assert.deepEqual(errors,[]);
    console.log('PASS six airborne suns, saved record, buffered double tap and replay with earlier score intact');
  } finally { await browser.close(); }
}).catch(error=>{console.error(error);process.exitCode=1;});
