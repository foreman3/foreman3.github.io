// Run with Playwright available and BROWSER_CHANNEL=chrome or msedge.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const serve = require('./serve.cjs');

serve(async base => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  const errors = [];
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
    desktop.on('pageerror', error => errors.push(error.message));
    await desktop.goto(base + '/sunvault/');
    await desktop.click('#instruction-close');
    const toggle = desktop.locator('.flyout-toggle');
    const panel = desktop.locator('#flyout-panel');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    const box = await panel.boundingBox();
    assert(box.width >= 220 && box.y + box.height <= 900);
    assert.notEqual(await panel.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    await panel.locator('li a').last().focus();
    await desktop.keyboard.press('Escape');
    assert.equal(await panel.isVisible(), false);
    assert.equal(await toggle.evaluate(el => el === document.activeElement), true);
    await desktop.keyboard.press('Enter');
    assert.equal(await panel.isVisible(), true);
    await toggle.click();
    assert.equal(await panel.isVisible(), false);
    await desktop.mouse.move(700, 500);
    await toggle.hover();
    assert.equal(await panel.isVisible(), true);
    await desktop.mouse.move(700, 500);
    assert.equal(await panel.isVisible(), false);
    await desktop.setViewportSize({ width: 740, height: 390 });
    await desktop.waitForSelector('body.vibecade-joystick-rails');
    assert.equal(await toggle.isVisible(), false);
    await desktop.setViewportSize({ width: 1440, height: 900 });
    await toggle.waitFor();
    assert.equal(await desktop.locator('.touch-device, .vibecade-joystick-rails').count(), 0);
    assert.equal(await desktop.locator('.vibecade-mobile-restart').isVisible(), false);
    await desktop.close();
    console.log('PASS desktop menu, keyboard dismissal, hover and resize');

    const mobile = await browser.newPage({
      viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, serviceWorkers: 'block'
    });
    mobile.on('pageerror', error => errors.push(error.message));
    await mobile.addInitScript(() => {
      Element.prototype.requestFullscreen = () => Promise.reject(Error('Unavailable'));
    });
    for (const slug of ['flappy', 'qbert', 'trap-the-mouse', 'canopy-caper']) {
      await mobile.goto(base + '/' + slug + '/');
      await mobile.waitForSelector('html[data-vibecade-launch="instructions"]');
      const restart = mobile.locator('.vibecade-mobile-restart');
      assert.equal(await restart.isVisible(), false, slug);
      await mobile.tap('#instruction-close');
      await restart.waitFor();
      await mobile.reload();
      await mobile.tap('.vibecade-mobile-instructions');
      assert.equal(await mobile.locator('#instruction-modal').isVisible(), true, slug);
      assert.equal(await restart.isVisible(), false, slug);
      await mobile.tap('#instruction-close');
      await restart.waitFor();
      await mobile.reload();
      await mobile.tap('.vibecade-mobile-play');
      await mobile.waitForSelector('html[data-vibecade-launch="playing"]');
      assert.equal(await mobile.locator('#instruction-modal').isVisible(), false, slug);
      await restart.tap();
      console.log('PASS mobile instructions, review, replay and reset in ' + slug);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}).catch(error => { console.error(error); process.exitCode = 1; });
