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
      const portrait={width:height,height:width},landscape={width,height};
      const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,deviceScaleFactor:2});
      page.setDefaultTimeout(10000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
      if(width!==740)await page.addInitScript(()=>Element.prototype.requestFullscreen=()=>Promise.reject(Error('denied')));
      const shot=name=>page.screenshot({path:path.join(os.tmpdir(),'stillpine-'+name+width+'.jpg'),quality:94});
      async function checkPrompt(){
        await page.waitForSelector('#portrait[open]');
        assert(await page.evaluate(()=>snowTest.paused&&document.elementFromPoint(innerWidth/2,innerHeight/2).id==='portrait'));
        const before=await page.evaluate(()=>snowTest.s.time);
        await page.waitForTimeout(240);
        assert.equal(await page.evaluate(()=>snowTest.s.time),before);
      }
      async function checkFit(size=landscape){
        await page.waitForSelector('#portrait',{state:'hidden'});
        await page.waitForSelector('#action');
        const {width:w,height:h}=size;
        const rail=Math.round(Math.max(136,Math.min(w*.2,150)));
        const [canvas,stick,actions]=await Promise.all(['canvas','.virtual-joystick','.actions'].map(sel=>page.locator(sel).boundingBox()));
        assert.equal(canvas.width,w-2*rail);
        assert.equal(canvas.height,h-8);
        assert(stick.x+stick.width<=canvas.x&&actions.x>=canvas.x+canvas.width);
        await page.waitForFunction(()=>{
          const c=document.querySelector('canvas');
          return Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<.01&&c.width>=c.clientWidth;
        });
      }
      await page.goto(base+'/stillpine/?test');
      await checkPrompt();
      await page.setViewportSize(landscape);
      await page.tap('#instruction-close');
      if(width===740){
        // Rotate during the launch gate, before fullscreen has settled.
        await page.setViewportSize(portrait);
        await page.waitForFunction(()=>document.documentElement.dataset.vibecadeLaunch==='playing');
        await checkPrompt();
        console.log('Fullscreen state:',await page.evaluate(()=>document.documentElement.dataset.mobileFullscreen));
        await page.setViewportSize(landscape);
      }
      await checkFit();
      await page.waitForFunction(()=>snowTest.s.speed>5);
      for(let i=0;i<2;i++){
        await page.setViewportSize(portrait);await checkPrompt();
        await page.setViewportSize(landscape);await checkFit();
      }
      await shot('rotated');
      const short={width,height:height-44};
      await page.setViewportSize(short);await checkFit(short);
      await page.setViewportSize(landscape);await checkFit();
      await page.tap('#map');await page.setViewportSize(portrait);await checkPrompt();
      await page.setViewportSize(landscape);await page.tap('#resume');await checkFit();
      await page.tap('#action');await page.waitForFunction(()=>snowTest.s.mode==='still');
      if(width===844){
        await page.setViewportSize(portrait);await page.reload();await checkPrompt();
        await page.setViewportSize(landscape);await page.tap('.vibecade-mobile-play');
        await checkFit();
      }
      console.log(width,'rotation and sizing passed');
      await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{console.log(errors);await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
