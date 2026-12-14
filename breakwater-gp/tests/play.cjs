const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const serve=require('../../tests/serve.cjs');
const path=require('node:path');

serve(async base=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.setDefaultTimeout(20000);
    const snap=name=>page.screenshot({path:path.resolve(process.env.GP_SHOTS||path.join(__dirname,'../screenshots'),name+'.jpg'),quality:94});
    await page.goto(base+'/index.html');
    await page.click('.game-section[data-status="work"] a[href="breakwater-gp/"]');
    await page.waitForSelector('#instruction-modal.is-visible');
    await page.goto(base+'/breakwater-gp/?test');
    await page.waitForSelector('#instruction-modal.is-visible');
    await page.waitForTimeout(500);
    assert(await page.evaluate(()=>inspectGP().race.time===0&&inspectGP().mode==='garage'));
    await page.click('#right');await page.click('#right');
    await snap('garage');
    await page.click('#left');await page.click('#left');
    await page.click('#instruction-close');
    await page.waitForFunction(()=>inspectGP().race.time>.5);
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction(()=>inspectGP().race.p.turn>.15);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.press('Shift');
    await page.waitForFunction(()=>inspectGP().race.p.boost>0);
    await page.keyboard.press('Space');
    await page.waitForFunction(()=>inspectGP().race.p.jumps>0);
    await page.keyboard.down('s');
    await page.waitForFunction(()=>inspectGP().race.p.speed<22);await page.keyboard.up('s');
    await page.keyboard.press('m');
    assert.equal(await page.getAttribute('#sound','aria-pressed'),'false');
    await page.click('#help-button');
    const before=await page.evaluate(()=>inspectGP().race.time);
    await page.waitForTimeout(300);
    assert.equal(before,await page.evaluate(()=>inspectGP().race.time));
    await page.click('#instruction-close');await page.waitForFunction(t=>inspectGP().race.time>t,before);
    await page.keyboard.press('r');await page.waitForFunction(()=>inspectGP().timeLeft>0);
    await page.keyboard.press('p');await page.click('#garage');
    for(let index=0;index<7;index++){
      assert.equal(await page.evaluate(()=>inspectGP().race.track.index),index);
      await page.click('#instruction-close');
      // Drive via the production fixed-step simulation. Input decisions every 100 ms.
      const drive=async distance=>page.evaluate(distance=>{
        const {race,simulate,keys}=inspectGP(),p=race.p,t=race.track;
        const press=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code}));
        for(let i=0;i<14000 && !p.finish && p.s<distance;i++){
          if(i%6===0){
            keys.clear();
            const a=t.at(p.s+26).h-t.at(p.s+6).h;
            const x=-p.lane*.086-p.turn*1.55+Math.atan2(Math.sin(a),Math.cos(a))*.8;
            if(Math.abs(x)>.19)keys.add(x>0?'KeyD':'KeyA');
            if(p.tank>65&&p.speed>27)press('ShiftLeft');
            if(p.ready)press('Space');
          }
          simulate();
        }
        return [t.name,p.finish,race.place,p.perfect];
      },distance);
      if([1,3,4,5,6].includes(index)){
        await drive(index===3?108:index===6?480:39);
        await page.waitForTimeout(120);await snap('track'+(index+1));
      }
      const run=await drive(5000);console.log(run);
      assert(run[1]>=90);
      await page.waitForSelector('#results[open]');
      assert(await page.evaluate(()=>inspectGP().race.place<=inspectGP().race.track.goal));
      if(index<6)await page.click('#again');
    }
    await snap('results');
    await page.reload();await page.waitForSelector('#instruction-modal.is-visible');
    assert((await page.innerText('#series')).includes('7 OF 7'));
    assert(await page.isHidden('#guide'));
    await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
    await page.context().setOffline(true);
    await page.goto(base+'/breakwater-gp/');
    await page.waitForSelector('#instruction-modal.is-visible');
    assert(await page.evaluate(async()=> (await caches.match('squall.jpg'))?.ok));
    await page.click('#instruction-close');
    await page.waitForFunction(()=>document.getElementById('speed').textContent!=='0');
    console.log('Offline play OK');assert.deepEqual(errors,[]);
  }finally{console.log(errors);await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
