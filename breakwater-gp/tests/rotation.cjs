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

      async function checkPrompt(){
        await page.waitForSelector('#rotate[open]');
        assert(await page.evaluate(()=>document.elementFromPoint(innerWidth/2,innerHeight/2).id==='rotate'));
        const clock=()=>page.evaluate(()=>[inspectGP().timeLeft,inspectGP().race.time]);
        const before=await clock();
        await page.waitForTimeout(300);
        assert.deepEqual(await clock(),before);
      }
      async function checkRace(size=wide){
        await page.setViewportSize(size);
        await page.waitForSelector('#rotate',{state:'hidden'});
        await page.waitForSelector('#turbo');
        const rail=Math.round(Math.max(136,Math.min(width*.2,150)));
        const [canvas,stick,actions]=await Promise.all(['canvas','.virtual-joystick','.actions'].map(sel=>page.locator(sel).boundingBox()));
        assert.equal(canvas.width,width-2*rail);
        assert.equal(canvas.height,size.height-8);
        assert(stick.x+stick.width<=canvas.x&&actions.x>=canvas.x+canvas.width);
        await page.waitForFunction(()=>{
          const c=document.querySelector('canvas');
          return Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<.01&&c.width>=c.clientWidth;
        });
      }

      await page.goto(base+'/breakwater-gp/?test');
      await checkPrompt();
      await page.setViewportSize(wide);
      await page.tap('#instruction-close');
      // Rotate during fullscreen startup as well as during the countdown.
      if(width!==740)await page.waitForSelector('#turbo');
      await page.setViewportSize(tall);
      await page.waitForFunction(()=>inspectGP().mode==='race'&&inspectGP().timeLeft>0);
      await checkPrompt();await checkRace();
      await page.waitForFunction(()=>inspectGP().race.time>.1);
      for(let i=0;i<2;i++){
        await page.setViewportSize(tall);await checkPrompt();await checkRace();
      }
      await checkRace({width,height:height-44});await checkRace();
      await page.screenshot({path:path.join(os.tmpdir(),'breakwater-rotated'+width+'.jpg'),quality:94});
      await page.tap('#pause');await page.setViewportSize(tall);await checkPrompt();
      await page.setViewportSize(wide);
      assert.equal(await page.evaluate(()=>inspectGP().mode),'pause');
      await page.tap('#instruction-close');await checkRace();
      const before=await page.evaluate(()=>inspectGP().race.time);
      await page.waitForFunction(t=>inspectGP().race.time>t,before);
      console.log(width,'rotation and sizing passed');
      await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
