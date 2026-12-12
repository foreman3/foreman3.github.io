// Run with Playwright available: node tests/mobile-controls.cjs
// Set BROWSER_CHANNEL=msedge to use an installed Edge browser.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const serve = require('./serve.cjs');
const fixture = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#183044}canvas{display:block}.touch-controls{display:flex}</style>
<canvas width="960" height="600"></canvas><div class="touch-controls"><div class="virtual-joystick" data-joystick><span class="joystick-knob"></span></div></div>
<script src="/mobile-fullscreen.js"></script><script>
window.values=[];window.unbind=VibeCadeJoystick(document.querySelector('[data-joystick]'),{
mode:new URLSearchParams(location.search).get('mode')||'analog',profile:'precision',onChange:(x,y)=>values.push([x,y])});
</script>`;
serve(async base => {
  const browser = await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
  try {
    const context = await browser.newContext({viewport:{width:740,height:390},hasTouch:true,isMobile:true});
    await context.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.reject(new Error('Fullscreen unavailable in test'));});
    const page = await context.newPage();
    const errors = [];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'/controls-test?mode=analog');
    const toggle = page.locator('.vibecade-control-toggle');
    const switchControls = async target => {
      await target.locator('.vibecade-mobile-options').click();
      await target.locator('.vibecade-control-toggle').click();
      await target.locator('.vibecade-options-close').click();
    };
    assert.equal(await toggle.isVisible(),false);
    assert.equal(await page.locator('[data-joystick] .vibecade-control-toggle').count(),0);
    const vector = () => page.evaluate(()=>values.at(-1));
    const press = (direction,id) => page.locator(`[data-direction="${direction}"]`).dispatchEvent('pointerdown',{pointerId:id,pointerType:'touch',bubbles:true});
    const release = id => page.locator('.vibecade-direction-pad').dispatchEvent('pointerup',{pointerId:id,pointerType:'touch',bubbles:true});
    await switchControls(page);
    assert.equal(await page.evaluate(()=>localStorage.getItem('vibecade-mobile-controls')),'buttons');
    await press('up',1);assert.deepEqual(await vector(),[0,-1]);
    await press('right',2);let v=await vector();assert(Math.abs(v[0]-Math.SQRT1_2)<.0001 && Math.abs(v[1]+Math.SQRT1_2)<.0001);
    await release(1);assert.deepEqual(await vector(),[1,0]);
    await release(2);assert.deepEqual(await vector(),[0,0]);
    await press('left',3);await press('right',4);assert.deepEqual(await vector(),[0,0]);await release(3);await release(4);
    // Real capture: slide across directions and through neutral without lifting.
    const left=await page.locator('[data-direction="left"]').boundingBox();const up=await page.locator('[data-direction="up"]').boundingBox();const pad=await page.locator('.vibecade-direction-pad').boundingBox();
    await page.mouse.move(left.x+22,left.y+22);await page.mouse.down();assert.deepEqual(await vector(),[-1,0]);
    await page.mouse.move(up.x+22,up.y+22);assert.deepEqual(await vector(),[0,-1]);
    await page.mouse.move(pad.x+63,pad.y+63);assert.deepEqual(await vector(),[0,0]);await page.mouse.up();
    for(const event of ['pointercancel','lostpointercapture']){await press('left',5);await page.locator('.vibecade-direction-pad').dispatchEvent(event,{pointerId:5,bubbles:true});assert.deepEqual(await vector(),[0,0]);}
    for(const event of ['blur','resize','vibecade:reset-input']){await press('left',6);await page.evaluate(type=>dispatchEvent(new Event(type)),event);assert.deepEqual(await vector(),[0,0]);}
    await press('left',10);await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});assert.deepEqual(await vector(),[0,0]);
    await press('left',7);await switchControls(page);assert.deepEqual(await vector(),[0,0]);assert.equal(await page.locator('.vibecade-direction-pad').isVisible(),false);
    const joy=await page.locator('[data-joystick]').boundingBox();await page.mouse.move(joy.x+63,joy.y+63);await page.mouse.down();await page.mouse.move(joy.x+90,joy.y+63);assert((await vector())[0]>.7);await page.mouse.up();assert.deepEqual(await vector(),[0,0]);
    await switchControls(page);
    const other=await context.newPage();await other.goto(base+'/controls-test?mode=horizontal');
    assert.equal(await other.locator('[data-joystick]').getAttribute('data-control-style'),'buttons');assert.equal(await other.locator('[data-direction]').count(),2);
    await switchControls(other);await page.waitForFunction(()=>document.querySelector('[data-joystick]').dataset.controlStyle==='joystick');
    await other.reload();assert.equal(await other.locator('[data-joystick]').getAttribute('data-control-style'),'joystick');await other.close();
    await page.goto(base+'/controls-test?mode=cardinal');await switchControls(page);await press('left',8);await press('up',9);assert.deepEqual(await vector(),[0,-1]);await release(9);assert.deepEqual(await vector(),[-1,0]);await release(8);
    await page.locator('[data-direction="right"]').focus();await page.keyboard.down('Space');assert.deepEqual(await vector(),[1,0]);await page.keyboard.up('Space');assert.deepEqual(await vector(),[0,0]);
    assert.equal(await page.locator('[data-joystick]').evaluate(el=>el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))),false);
    await page.evaluate(()=>{const modal=document.createElement('section');modal.id='instruction-modal';modal.className='is-visible';document.body.append(modal);});assert.equal(await toggle.isVisible(),false);await page.locator('#instruction-modal').evaluate(el=>el.remove());
    // Decorative overflow must not push either control mode onto the playfield.
    await page.addStyleTag({content:'body::before{content:"";position:absolute;left:0;top:0;width:120vw;height:1px;pointer-events:none}'});
    for(const [width,height] of [[667,375],[740,390],[844,390]]){
      await page.setViewportSize({width,height});await page.waitForTimeout(100);
      const board=await page.locator('canvas').boundingBox();
      const gear=await page.locator('.vibecade-mobile-options').boundingBox(),reset=await page.locator('.vibecade-mobile-restart').boundingBox();
      assert(gear.x+gear.width<reset.x && gear.y===reset.y && gear.x>=board.x+board.width);
      await page.locator('.vibecade-mobile-options').click();
      const popup=await page.locator('#vibecade-options').boundingBox();assert(popup.x>=0&&popup.y>=0&&popup.x+popup.width<=width&&popup.y+popup.height<=height,JSON.stringify({popup,width,height,gear,reset}));
      await page.keyboard.press('Escape');assert.equal(await toggle.isVisible(),false);
      await page.locator('.vibecade-mobile-options').click();await page.mouse.click(2,height-2);assert.equal(await toggle.isVisible(),false);
      for(const selector of ['.vibecade-direction-pad']){const box=await page.locator(selector).boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=board.x+1&&box.y+box.height<=height,JSON.stringify({width,height,selector,box,board}));}
    }
    await page.evaluate(()=>unbind());assert.equal(await page.locator('.vibecade-mobile-options').isVisible(),false);assert.deepEqual(await vector(),[0,0]);
    const desktop=await browser.newPage({viewport:{width:1440,height:900}});await desktop.goto(base+'/controls-test');assert.equal(await desktop.locator('.vibecade-mobile-options').isVisible(),false);await desktop.close();
    const blocked=await browser.newContext({viewport:{width:740,height:390}});await blocked.addInitScript(()=>{Storage.prototype.getItem=()=>{throw Error('blocked')};Storage.prototype.setItem=()=>{throw Error('blocked')};});const bp=await blocked.newPage();await bp.goto(base+'/controls-test');await switchControls(bp);assert.equal(await bp.locator('[data-joystick]').getAttribute('data-control-style'),'buttons');await blocked.close();
    const legacy = await browser.newPage({viewport:{width:740,height:390},serviceWorkers:'block'});
    legacy.on('pageerror', e => errors.push(e.message));
    await legacy.addInitScript(() => {
      delete HTMLElement.prototype.hidePopover;
      delete HTMLElement.prototype.showPopover;
      delete HTMLElement.prototype.popover;
      delete HTMLButtonElement.prototype.popoverTargetElement;
    });
    await legacy.goto(base+'/controls-test');
    const popup = legacy.locator('#vibecade-options');
    assert.equal(await popup.isVisible(),false);
    await switchControls(legacy);
    assert.equal(await popup.isVisible(),false);
    assert.equal(await legacy.locator('[data-joystick]').getAttribute('data-control-style'),'buttons');
    await legacy.click('.vibecade-mobile-options');
    await legacy.keyboard.press('Escape');
    assert.equal(await popup.isVisible(),false);
    await legacy.click('.vibecade-mobile-options');
    await legacy.mouse.click(5,5);
    assert.equal(await popup.isVisible(),false);
    await legacy.close();
    assert.deepEqual(errors,[]);
    console.log('PASS: direction modes, diagonals, capture, slide, release, toggle, cross-game/tab persistence, storage refusal, desktop hiding and mobile layouts');
    await context.close();
  } finally { await browser.close(); }
}, {'/controls-test':fixture}).catch(error=>{console.error(error);process.exitCode=1;});
