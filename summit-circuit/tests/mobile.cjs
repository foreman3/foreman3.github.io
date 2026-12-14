const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const serve=require('../../tests/serve.cjs');
serve(async base=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:667,height:375},isMobile:true,hasTouch:true});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.reject(new Error('Refused'))});
    page.setDefaultTimeout(6500);
    await page.goto(base+'/summit-circuit/?test');
    const snap=async name=>page.screenshot({path:path.resolve(process.env.SC_SHOTS||path.join(__dirname,'../screenshots'),name+'.jpg'),quality:92});
    await page.waitForSelector('#instruction-modal.is-visible');
    await snap('brief');
    assert(!await page.isVisible('#power'));
    await page.tap('#instruction-close');await page.waitForSelector('#power');
    let power=await page.locator('#power').boundingBox();
    await page.mouse.move(power.x+10,power.y+10);await page.mouse.down();
    await page.waitForFunction(()=>flightTest.data.s.air);await page.mouse.up();
    for(let [width,height] of [[667,375],[740,390],[844,390]]){
      await page.setViewportSize({width,height});await page.waitForTimeout(250);
      const boxes=await Promise.all(['canvas','.virtual-joystick','#power','#brake'].map(s=>page.locator(s).boundingBox()));
      const [view,pad,action,brake]=boxes;
      assert(pad.x+pad.width<=view.x&&action.x>=view.x+view.width&&brake.y>=action.y+action.height);
      await snap('touch'+width);
      const x=pad.x+63,y=pad.y+63;
      await page.mouse.move(x,y);await page.mouse.down();
      await page.mouse.move(x+29,y-28);
      const axes=()=>page.evaluate(()=>[flightTest.data.joyX,flightTest.data.joyY]);
      const [h,v]=await axes();assert(h>.34&&v<-.34);
      if(width===667){
        await page.mouse.move(x+36,y);
        await page.waitForFunction(()=>flightTest.data.s.heading>.25);
        assert.equal(await page.locator('#aim:visible,#tip:visible,#cue:visible,#feedback:visible').count(),0);
        await snap('bank');
      }
      await page.mouse.move(x-20,y);assert((await axes())[0]<0);
      await page.mouse.move(x,y);assert.deepEqual(await axes(),[0,0]);
      await page.mouse.up();
      assert(await page.evaluate(()=>!document.querySelector('.virtual-joystick').dispatchEvent(new MouseEvent('contextmenu',{cancelable:true,bubbles:true}))));
      await page.tap('.vibecade-mobile-restart');
      assert(await page.evaluate(()=>flightTest.data.s.t<1));
    }
    await page.tap('#pause');await page.tap('#hangar');await page.tap('[data-event="3"]');
    await page.selectOption('#routes select:first-child','18');
    await snap('mobileDrone');
    await page.tap('#instruction-close');
    await page.waitForSelector('#zoom');await page.tap('#zoom');await page.tap('#power');
    assert(await page.evaluate(()=>flightTest.data.photos.length===1&&flightTest.data.s.route[0]===18));
    await snap('touchDrone');
    await page.tap('#pilot-mode');
    assert(await page.evaluate(()=>flightTest.data.s.manual));
    await page.tap('#pilot-mode');
    for(let i=0;i<5;i++)await page.tap('#power');
    await page.tap('#review');
    await page.tap('#report-tools button');
    await page.tap('#pick');await page.tap('#close-print');
    await page.tap('#retry');
    const flyEvent=async id=>{
      await page.tap('#pause');await page.tap('#hangar');await page.tap('[data-event="'+id+'"]');
      await page.tap('#instruction-close');await page.waitForSelector('#power');
    };
    const hold=async selector=>{
      const box=await page.locator(selector).boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
    };
    await flyEvent(1);
    const stick=await page.locator('.virtual-joystick').boundingBox();
    await hold('.virtual-joystick');
    await page.mouse.move(stick.x+63,stick.y+22);
    await page.waitForFunction(()=>flightTest.data.s.vy<-8);
    await page.mouse.move(stick.x+63,stick.y+105);
    await page.waitForFunction(()=>flightTest.data.s.vy>0);
    await page.mouse.up();
    await hold('#power');await page.waitForFunction(()=>flightTest.data.s.flaring);
    await snap('mobileFlare');await page.mouse.up();
    await flyEvent(2);
    await page.tap('#power');await page.waitForFunction(()=>document.getElementById('power').textContent==='Flare');
    await hold('#power');await page.waitForFunction(()=>flightTest.data.s.flaring);
    await page.evaluate(()=>flightTest.tick(2.6));
    await snap('mobileStall');
    assert(await page.evaluate(()=>flightTest.data.s.stall));
    await page.mouse.up();
    await page.tap('.vibecade-mobile-options');await page.tap('.vibecade-control-toggle');
    await page.tap('.vibecade-options-close');await page.waitForSelector('[data-direction="up"]');
    console.log('Mobile passed',errors);assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
