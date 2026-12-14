const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const serve=require('../../tests/serve.cjs');
const path=require('node:path');
const os=require('node:os');

serve(async base=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    for(const [width,height] of [[844,390],[740,390],[667,375],[568,320]]){
      const tall={width:height,height:width},wide={width,height};
      const page=await browser.newPage({viewport:tall,isMobile:true,hasTouch:true,deviceScaleFactor:2});
      page.setDefaultTimeout(12000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
      if(width!==740)await page.addInitScript(()=>Element.prototype.requestFullscreen=()=>Promise.reject(Error('denied')));
      const time=()=>page.evaluate(()=>flightTest.data.s.t);
      async function checkPrompt(){
        await page.waitForSelector('#rotate[open]');
        assert(await page.evaluate(()=>document.elementFromPoint(innerWidth/2,innerHeight/2).id==='rotate'));
        const before=await time();
        await page.waitForTimeout(250);
        assert.equal(await time(),before);
      }
      async function checkFlight(size=wide){
        await page.setViewportSize(size);
        await page.waitForSelector('#rotate',{state:'hidden'});
        await page.waitForSelector('#power');
        const rail=Math.round(Math.max(136,Math.min(width*.2,150)));
        const [view,pad,actions]=await Promise.all(['canvas','.virtual-joystick','.actions'].map(sel=>page.locator(sel).boundingBox()));
        assert.equal(view.width,width-2*rail);
        assert.equal(view.height,size.height-8);
        assert(pad.x+pad.width<=view.x&&actions.x>=view.x+view.width);
        await page.waitForFunction(()=>{
          const c=document.querySelector('canvas'),aspect=c.clientWidth/c.clientHeight;
          return Math.abs(c.width/c.height-aspect)<.01&&c.width>=c.clientWidth&&
            Math.abs(flightTest.data.world.camera.aspect-aspect)<.001;
        });
      }
      await page.goto(base+'/summit-circuit/?test');
      await checkPrompt();
      await page.setViewportSize(wide);
      await page.tap('[data-event="1"]');
      await page.tap('#instruction-close');
      if(width===740){
        // Rotate again before the fullscreen request finishes.
        await page.setViewportSize(tall);
        await page.waitForFunction(()=>flightTest.data.phase==='play');
        await checkPrompt();
      }
      await checkFlight();
      await page.waitForFunction(()=>flightTest.data.s.t>.1);
      for(let i=0;i<2;i++){
        await page.setViewportSize(tall);await checkPrompt();await checkFlight();
      }
      await checkFlight({width,height:height-44});await checkFlight();
      await page.screenshot({path:path.join(os.tmpdir(),'summit-rotated'+width+'.jpg'),quality:94});
      await page.tap('#pause');await page.setViewportSize(tall);await checkPrompt();
      await page.setViewportSize(wide);
      assert.equal(await page.evaluate(()=>flightTest.data.phase),'pause');
      await page.tap('#instruction-close');await checkFlight();
      await page.waitForFunction(t=>flightTest.data.s.t>t,await time());
      if(width===844){
        await page.setViewportSize(tall);await page.reload();await checkPrompt();
        await page.setViewportSize(wide);await page.tap('.vibecade-mobile-play');await checkFlight();
      }
      console.log(width,'rotation and sizing passed');
      await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{console.log(errors);await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
