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
      await page.goto(base+'/stillpine/?test');
      page.setDefaultTimeout(12000);
      await page.waitForSelector('#instruction-modal[open]');
      assert(await page.isHidden('.virtual-joystick'));
      const launch=await page.locator('#instruction-close').boundingBox();
      assert(launch.y+launch.height<=height);
      await page.tap('#guide-map');await page.tap('#resume');
      await page.tap('#instruction-close');
      await page.waitForSelector('#action');
      const [field,stick,action,jump,brake]=await Promise.all(['canvas','.virtual-joystick','#action','#jump','#brake'].map(s=>page.locator(s).boundingBox()));
      assert(stick.x+stick.width<=field.x&&action.x>=field.x+field.width);
      assert(jump.y+jump.height<=action.y&&action.y+action.height<=brake.y);
      const cdp=await page.context().newCDPSession(page);
      const move=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
      assert(await page.evaluate(()=>!document.querySelector('.virtual-joystick').dispatchEvent(new MouseEvent('contextmenu',{cancelable:true,bubbles:true}))));
      const x=stick.x+stick.width/2,y=stick.y+stick.height/2;
      await move('Start',{x:x+45,y});
      await page.waitForFunction(()=>snowTest.s.steer>.38);
      await move('Move',{x:x-50,y:y-23});
      await page.waitForFunction(()=>snowTest.s.steer<-.38);
      await move('Move',{x,y});
      await page.waitForFunction(()=>Math.abs(snowTest.s.steer)<.05);
      await move('End');
      await page.tap('#jump');await page.waitForFunction(()=>snowTest.s.air>.01);
      await page.waitForFunction(()=>!snowTest.s.air);
      await move('Start',{x:brake.x+43,y:brake.y+27});
      await page.waitForFunction(()=>snowTest.s.mode==='still');await move('End');
      await page.tap('#jump');assert(await page.evaluate(()=>snowTest.s.board));
      await move('Start',{x:width/2,y:height/2});
      await move('Move',{x:width/2-120,y:height/2+20});await move('End');
      await page.waitForFunction(()=>snowTest.s.angle>.6);
      await page.touchscreen.tap(width/2,height/2);assert(await page.isHidden('#hud'));
      await page.touchscreen.tap(width/2,height/2);assert(await page.isVisible('#hud'));
      await page.tap('#brake');assert(await page.evaluate(()=>snowTest.s.zoom));
      await page.tap('#action');await page.waitForFunction(()=>snowTest.s.mode==='ski');
      await page.tap('#map');await page.tap('[data-face="2"]');
      await page.tap('#skis');await page.tap('#ride');
      await page.waitForFunction(()=>snowTest.s.mode==='lift'&&!snowTest.s.board&&snowTest.s.face===2);
      await move('Start',{x:x-43,y});await page.waitForFunction(()=>snowTest.s.angle<-.22);await move('End');
      await page.tap('#action');await page.waitForSelector('#atlas[open]');
      await page.tap('[data-run="9"]');await page.tap('#action');
      await page.waitForFunction(()=>snowTest.s.trail===9&&snowTest.s.mode==='ski');
      await page.tap('.vibecade-mobile-restart');
      await page.waitForFunction(()=>snowTest.s.mode==='still'&&snowTest.s.loc.r<101);
      await page.tap('.vibecade-mobile-options');await page.tap('.vibecade-control-toggle');
      await page.tap('.vibecade-options-close');
      const right=await page.locator('[data-direction="right"]').boundingBox();
      await page.tap('#action');
      await move('Start',{x:right.x+30,y:right.y+30});await page.waitForFunction(()=>snowTest.s.steer>.8);
      await move('End');await page.waitForFunction(()=>snowTest.s.steer<.05);
      console.log(width,'passed');await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{console.log(errors);await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
