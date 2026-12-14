const {chromium}=require('playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
const serve=require('../../tests/serve.cjs');
serve(async base=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.setDefaultTimeout(8000);
    const snap=async name=>page.screenshot({path:path.resolve(process.env.SC_SHOTS||path.join(__dirname,'../screenshots'),name+'.jpg'),quality:93});
    await page.goto(base+'/index.html');
    const card=page.locator('.game-section[data-status="work"] a[href="summit-circuit/"]');
    await card.click();
    await page.waitForSelector('#instruction-modal.is-visible');
    await page.goto(base+'/summit-circuit/?test');
    await page.waitForFunction(()=>window.flightTest);
    assert(await page.isDisabled('[data-round="1"]'));
    assert.equal(await page.evaluate(()=>flightTest.data.s.t),0);
    await page.click('#instruction-close');
    await page.keyboard.down('Space');
    await page.waitForFunction(()=>flightTest.data.s.air);
    await page.keyboard.up('Space');
    await page.keyboard.down('d');await page.waitForFunction(()=>flightTest.data.s.x>0);
    await page.keyboard.up('d');
    await page.click('#help-button');
    let paused=await page.evaluate(()=>flightTest.data.s.t);
    await page.waitForTimeout(250);assert.equal(paused,await page.evaluate(()=>flightTest.data.s.t));
    await page.click('#instruction-close');
    await page.keyboard.press('m');assert.equal(await page.getAttribute('#sound','aria-pressed'),'false');
    await page.keyboard.press('r');assert(await page.evaluate(()=>flightTest.data.s.t<1));
    await page.evaluate(()=>flightTest.tick(10));await page.waitForSelector('#results');
    await page.click('#next');
    for(let r=0;r<3;r++)for(let m=0;m<5;m++){
      if(r+m>0){await page.click('#next');await page.click('#instruction-close')}
      assert.deepEqual(await page.evaluate(()=>[flightTest.data.c.r,flightTest.data.c.mode]),[r,m]);
      if(m===3){
        await page.keyboard.press('f');await page.keyboard.down('w');await page.waitForFunction(()=>flightTest.data.s.trim>1);await page.keyboard.up('w');await page.keyboard.press('r');
        if(r===0){
          const [sun,blank]=await page.evaluate(async()=>{
            const {s,world}=flightTest.data;
            const {judge}=await import('./judging.js');
            Object.assign(s,{yaw:.435,pitch:.17,zoom:2.5});flightTest.tick(.01);
            const centered=judge(world);
            Object.assign(s,{yaw:.68,pitch:.37});flightTest.tick(.01);
            return [centered,judge(world)];
          });
          assert(sun.name==='Alpine sunset'&&sun.total>80&&blank.total===0);
          await page.keyboard.press('r');
        }
        const scores=await page.evaluate(async()=>{
          const api=flightTest,{world,c,s}=api.data;
          for(let i=0;i<20;i++){
            const obj=world.targets.filter(t=>!t.obj.userData.sky).sort((a,b)=>a.obj.position.z-b.obj.position.z).reverse()[i%16];
            const dist=obj.name==='Golden eagle'?30:obj.name==='River racer'?39:obj.name==='Waterfall'?115:81;
            const d=-obj.obj.position.z-dist;
            s.t=d/c.end*c.limit;s.d=d;
            api.tick(.001);
            const offset=obj.obj.position.clone().sub(world.camera.position);
            s.yaw=Math.atan2(offset.x,-offset.z);s.pitch=Math.atan2(offset.y,Math.hypot(offset.x,offset.z));
            api.shoot();
          }
          return api.data.photos.map(p=>p.name+' '+p.total);
        });
        console.log(r,scores.join(' · '));
        await page.click('.grid button');await page.click('#report-tools button');
        await page.click('#next-shot');await page.click('#pick');await page.click('#close-print');
        assert.equal(await page.locator('.grid [aria-pressed="true"]').count(),2);
        assert(await page.isDisabled('#next'));
        await page.getByText('Suggest six').click();
        if(r===0)await snap('portfolio');
        await page.click('#next');
      }else{
        const run=await page.evaluate(async()=>{
          const {advance}=await import('./flight.js'),{testDrive}=await import('./tests/routes.js');
          const {s,c}=flightTest.data;
          while(!s.result&&s.t<300){
            const input=testDrive(c,s);
            for(let i=0;i<9;i++)advance(c,s,input,1/90);
          }
          flightTest.tick(0);return [s.result,s.hits,s.points];
        });
        console.log(r,m,run);
      }
      assert(await page.evaluate(([r,m])=>flightTest.data.records[r][m]>0,[r,m]),await page.innerText('#results'));
    }
    assert.equal(await page.innerText('#headline'),'Circuit complete');
    await page.reload();await page.waitForFunction(()=>window.flightTest);
    assert(await page.evaluate(()=>flightTest.data.phase==='ready'&&flightTest.data.records.flat().every(Boolean)));
    await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
    await page.context().setOffline(true);
    await page.goto(base+'/summit-circuit/');
    await page.waitForSelector('#hud');
    assert(await page.evaluate(async()=> (await caches.match('firs.webp'))?.ok));
    console.log('Offline and campaign passed',errors);assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
