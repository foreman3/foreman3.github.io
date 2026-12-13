const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const serve=require('../../tests/serve.cjs');
serve(async base=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    for(const width of [667,740,844]){
      const height=width===667?375:390;
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
      await page.addInitScript(()=>Element.prototype.requestFullscreen=()=>Promise.reject(Error('denied')));
      await page.goto(base+'/breakwater-gp/?test');
      page.setDefaultTimeout(12000);
      await page.waitForSelector('#instruction-modal.is-visible');
      assert(await page.isHidden('.virtual-joystick'));
      const launch=await page.locator('#instruction-close').boundingBox();
      assert(launch.y+launch.height<=height);
      await page.tap('#right');await page.tap('#prev');
      await page.tap('#instruction-close');
      await page.waitForSelector('#turbo');
      const [field,stick,turbo,jump,brake]=await Promise.all(['canvas','.virtual-joystick','#turbo','#jump','#brake'].map(s=>page.locator(s).boundingBox()));
      assert(stick.x+stick.width<=field.x&&turbo.x>=field.x+field.width);
      assert(turbo.y+turbo.height<=jump.y&&jump.y+jump.height<=brake.y);
      assert(await page.evaluate(()=>!document.querySelector('.virtual-joystick').dispatchEvent(new MouseEvent('contextmenu',{cancelable:true,bubbles:true}))));
      await page.evaluate(()=>{const a=inspectGP();while(a.race.time<1.5)a.simulate()});
      assert(await page.evaluate(()=>inspectGP().race.track.index===6&&inspectGP().race.p.spec.number===21));
      const cdp=await page.context().newCDPSession(page);
      const move=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
      const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
      await move('Start',{x:x+38,y});
      await page.waitForFunction(()=>inspectGP().joy>.5);
      await move('Move',{x:x-47,y:y+35});
      await page.waitForFunction(()=>inspectGP().joy<-.5);
      await move('Move',{x,y});await page.waitForFunction(()=>Math.abs(inspectGP().joy)<.01);
      await move('Move',{x:x-39,y});await move('End');
      assert.equal(await page.evaluate(()=>inspectGP().joy),0);
      await page.tap('#turbo');await page.waitForFunction(()=>inspectGP().race.p.boost>0);
      await page.tap('#jump');await page.waitForFunction(()=>inspectGP().race.p.jumps>0);
      await move('Start',{x:brake.x+43,y:brake.y+27});
      await page.waitForFunction(()=>inspectGP().race.p.speed<19);await move('End');
      await page.tap('#pause');await page.waitForSelector('#instruction-modal.is-visible');
      assert(await page.isHidden('#brake'));
      await page.tap('#instruction-close');await page.waitForSelector('#brake');
      await page.tap('.vibecade-mobile-restart');
      await page.waitForFunction(()=>inspectGP().timeLeft>0);
      await page.tap('.vibecade-mobile-options');await page.tap('.vibecade-control-toggle');
      await page.tap('.vibecade-options-close');
      const right=await page.locator('[data-direction="right"]').boundingBox();
      await move('Start',{x:right.x+30,y:right.y+30});await page.waitForFunction(()=>inspectGP().joy===1);
      await move('End');
      await page.waitForFunction(()=>inspectGP().joy===0);
      console.log(width,'passed');await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
