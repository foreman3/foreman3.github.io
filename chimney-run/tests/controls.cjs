const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.GAME_URL||'http://127.0.0.1:8236/chimney-run/';
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
  try{
    const errors=[];
    for(const [width,height] of [[1440,900],[667,375],[740,390],[844,390],[390,844]]){
      const touch=width<900;
      const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch});
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(4500);
      if(width===740)await p.addInitScript(()=>{
        Element.prototype.requestFullscreen=()=>Promise.reject(new Error('Refused'));
      });
      if(width===844)await p.addInitScript(()=>{
        const match=matchMedia;
        window.matchMedia=q=>q==='(display-mode: fullscreen)'?{matches:true}:match(q);
      });
      if(width===390)await p.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(kind,...args){
          return kind==='webgl2'?null:get.call(this,kind,...args);
        };
      });
      const click=sel=>p.locator(sel)[touch?'tap':'click']();
      await p.goto(url);
      await p.waitForSelector('#instruction-close:enabled');
      assert.ok(await p.locator(touch?'.touch':'.desktop').isVisible());
      assert.equal(await p.locator('#hud').isVisible(),false);
      await click('#instruction-close');
      await p.waitForSelector('#hud');
      if(touch){
        assert.ok(await p.locator('.vibecade-mobile-restart').isVisible());
        assert.equal(await p.locator('#help-button').isVisible(),false);
        const box=await p.locator('#hud').boundingBox();
        const tools=await p.locator('#tools').boundingBox();
        assert.ok(box.x>tools.x+tools.width && box.x+box.width<width-50);
      }
      if(width===390){
        await p.setViewportSize({width:844,height:390});
        await p.setViewportSize({width:390,height:844});
      }
      await click('#sound');
      assert.equal(await p.locator('#sound').getAttribute('aria-label'),'Enable sound');
      await click(touch?'#pause':'#help-button');
      assert.equal(await p.locator('#instruction-close').textContent(),'Resume');
      await click('#instruction-close');
      await p.waitForSelector('#hud');
      if(touch)await click('.vibecade-mobile-restart');
      else {
        await p.mouse.move(535,355);
        await p.mouse.down();await p.mouse.move(535,223);
        await p.mouse.up();
        await p.keyboard.press('r');
      }
      await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
      await p.waitForSelector('#instruction-modal.is-visible');
      await p.reload();
      await p.waitForSelector('#instruction-close:enabled');
      await click('#review');
      await click('#instruction-close');
      await p.waitForSelector('#hud');
      console.log(width,await p.evaluate(()=>document.documentElement.dataset.mobileFullscreen));
      await p.close();
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})();
