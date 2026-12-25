const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const url = process.env.GAME_URL || 'http://127.0.0.1:8236/chimney-run/';
const pass = Number(process.argv[2] || 1);
const errors = [];
async function route(browser, touch) {
  const width = touch ? (pass===1?667:844) : 1440;
  const height = touch ? (width===667?375:390) : 900;
  const page = await browser.newPage({viewport:{width,height}, hasTouch:touch, isMobile:touch});
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.status()>=400) errors.push(r.url())});
  // Observe the actual on-screen cue. No game state or scoring overrides.
  await page.addInitScript(()=>{
    const ctx = CanvasRenderingContext2D.prototype, original = ctx.fillText;
    window.cue = 0;
    window.timings = [];
    const paint = ctx.drawImage;
    let last = 0;
    ctx.drawImage = function (img,...args) {
      if (img.src?.endsWith('/village.webp')) {
        const now = performance.now();
        if (last) timings.push(now-last);
        last=now;
      }
      return paint.call(this,img,...args);
    };
    ctx.fillText = function(text,...args) {
      if (text==='Drop!') window.cue=performance.now();
      return original.call(this,text,...args);
    };
  });
  if (process.env.OFFLINE) {
    await page.goto(new URL('../index.html',url).href);
    await page.waitForFunction(()=>navigator.serviceWorker.controller && document.getElementById('offline-status').textContent.includes('games ready offline'));
    await page.context().setOffline(true);
    if (touch) {
      await page.locator('[data-filter="n64"]').tap();
      await page.locator('#game-search').fill('chimney');
      await page.locator('.game-section a.card:visible').tap();
    } else {
      await page.goto(new URL('../canopy-caper/',url).href);
      await page.locator('#instruction-close').click();
      await page.locator('#flyout-nav.is-ready .flyout-toggle').click();
      await page.locator('#flyout-panel a[href="../chimney-run/"]').click();
    }
    await page.waitForURL(url);
    if(!touch) await page.waitForSelector('#flyout-panel a[href="../chimney-run/"]',{state:'attached'});
  } else await page.goto(url);
  const shot = n => process.env.CAPTURE && page.screenshot({path:path.join(__dirname,'../screenshots/'+n+width+'.png')});
  const click = sel => page.locator(sel)[touch?'tap':'click']();
  await page.waitForSelector('#instruction-close:enabled');
  await shot('intro');
  await click('#instruction-close');
  await page.waitForSelector('#hud');
  const cdp = await page.context().newCDPSession(page);
  const slide = (type,y) => cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:125,y}]:[]});
  const limit = pass===1 ? (touch?15:16) : (touch?16:20);
  for(let i=0;i<20;i++) {
    if (i<limit) {
      await page.waitForFunction(()=>window.cue>0,null,{timeout:5200});
      await page.waitForTimeout(130+(i%4)*25);
      if (touch) await page.touchscreen.tap(475,243);
      else if (i%2) await page.mouse.click(870,490);
      else await page.keyboard.press('Space');
      await page.evaluate(()=>window.cue=0);
    }
    if (process.env.CAPTURE && (i===2 || i===9)) {
      await page.waitForTimeout(130);
      await shot('drop'+i);
    }
    await page.waitForFunction(n=>document.querySelectorAll('#route .hit,#route .miss').length>n,i,{timeout:5500});
    if (i<limit && await page.locator('#route span').nth(i).getAttribute('class')!=='hit')
      console.log(width,'miss at',i+1,await page.locator('#announcement').textContent());
    await page.evaluate(()=>window.cue=0);
    if ([2,6,9,13,17].includes(i)) {
      const up = [9,17].includes(i) || (i===2 && pass===1);
      if (!touch) {
        const key = up?'ArrowUp':'ArrowDown';
        await page.keyboard.down(key);
        await page.waitForTimeout(740);
        await page.keyboard.up(key);
      } else {
        await slide('touchStart',180);
        await slide('touchMove',up?55:305);
        await page.waitForTimeout(700);
        await slide('touchEnd');
      }
    }
  }
  await page.waitForSelector('#instruction-modal.is-visible');
  await shot('end');
  const score = await page.locator('#count').textContent();
  const summary = await page.locator('#instruction-modal').innerText();
  const timing = await page.evaluate(()=>{
    const frames = timings.slice(3,-1).sort((a,b)=>a-b);
    return {frames:frames.length,median:frames[Math.floor(frames.length*.5)],p95:frames[Math.floor(frames.length*.95)],max:frames.at(-1)};
  });
  console.log({width,score,summary,timing});
  assert.equal(parseInt(score),limit);
  const star = page.getByRole('img',{name:'5 inside a green star'});
  assert.equal(await star.isVisible(),limit>=16);
  if(limit>=16) {
    assert.match(summary,/Congratulations!\s+The Code number is\s+5!/);
    assert.equal(await star.locator('svg path').getAttribute('fill'),'#099444');
  }
  else { assert.match(summary,/Try again!/); assert.doesNotMatch(summary,/Code number/); }
  await click('#instruction-close');
  await page.waitForSelector('#hud');
  assert.equal(await star.isVisible(),false);
  assert.equal(await page.locator('#count').textContent(),'0 / 20');
  await page.close();
}
(async()=>{
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
  try {
    // Chromium can hold a tap behind a screenshot in another tab.
    if (process.env.CAPTURE) {
      await route(browser,false);
      await route(browser,true);
    } else await Promise.all([route(browser,false),route(browser,true)]);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})();
