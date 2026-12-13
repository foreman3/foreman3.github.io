const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const serve=require('../../tests/serve.cjs');
const path=require('node:path');
const os=require('node:os');
serve(async base=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    for(const width of [1440,667,740,844]){
      const phone=width<1000,height=phone?(width===667?375:390):900;
      const page=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone});
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
      page.setDefaultTimeout(10000);
      const shot=n=>page.screenshot({path:path.join(os.tmpdir(),'stillpine-'+n+width+'.jpg'),quality:94});
      const click=id=>phone?page.tap(id):page.click(id);
      await page.goto(base+'/stillpine/?test');
      await click('#guide-map');await click('[data-face="5"]');await click('#board');await click('[data-run="21"]');
      const start=()=>phone?page.tap('#action'):page.keyboard.press('f');
      await start();
      await page.evaluate(()=>{
        const {s,simulate}=snowTest;
        for(let k=0;k<1800&&s.loc.r<372;k++)simulate();
      });
      const cdp=await page.context().newCDPSession(page);
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
      if(phone){
        const stick=await page.locator('.virtual-joystick').boundingBox();
        await send('Start',[{x:stick.x+stick.width*.94,y:stick.y+stick.height*.5}]);
      }else await page.keyboard.down('ArrowRight');
      await page.waitForFunction(()=>snowTest.s.flight);
      if(phone)await send('End',[]);else await page.keyboard.up('ArrowRight');
      if(phone){
        const b=await page.locator('#jump').boundingBox();
        for(let i=0;i<2;i++)await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
      }else{
        await page.keyboard.press('s');await page.keyboard.press('s');
      }
      await page.waitForFunction(()=>snowTest.s.trick?.age>.14);
      await shot('air');
      await page.waitForFunction(()=>!snowTest.s.air);
      const name=await page.evaluate(()=>snowTest.s.notice);
      assert.equal(name,phone?'Shifty':'Backflip');
      await page.waitForTimeout(240);await shot('return');
      await click('#map');await click('[data-face="4"]');
      assert.equal(await page.locator('#runs small').filter({hasText:'°'}).count(),4);
      await click('[data-run="19"]');
      await start();
      await page.evaluate(()=>{
        const {s,visit}=snowTest;visit(19,424);s.mode='ski';s.speed=23;
      });
      await page.waitForTimeout(480);await shot('steep');
      console.log(width,'passed');await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{console.log(errors);await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
