// Run with Node and Playwright and BROWSER_CHANNEL=chrome or msedge.
// Exposes lexical state only in intercepted test responses; production has no test hooks.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
// These games exercise mobile restart through their own launch and selection flows.
const restartSuites = {
  'metro-measure': 'metro-measure/tests/verify.cjs',
  'stillpine': 'stillpine/tests/mobile.cjs',
  'breakwater-gp': 'breakwater-gp/tests/mobile.cjs',
  'summit-circuit': 'summit-circuit/tests/mobile.cjs',
  'lagoon-links': 'lagoon-links/tests/play.cjs',
  'number-grove': 'number-grove/tests/play.cjs',
  'letter-lagoon': 'number-grove/tests/play.cjs'
};
function progress(prefix, level = 'level') {
  return [`${prefix}${level}=4;${prefix}score=900`, `[${prefix}${level},${prefix}score]`, [1,0]];
}
const cases = {
  'palace-of-tides': ['q=2;player.x=5', '[q,player.x]', [0,0]],
  'canopy-caper': progress('s.'),
  'clockwork-blast': progress('state.', 'room'),
  'copper-spire': progress('s.'),
  'fuse-catch': progress('state.', 'stage'),
  'ink-claim': progress('state.'),
  'iron-meridian': ['lives=1;checkpoint=450', '[lives,checkpoint]', [3,90]],
  'kiln-cascade': ['score=900;fired=10', '[score,fired]', [0,0]],
  'lift-heist': progress('state.', 'stage'),
  'marble-circuit': progress('s.'),
  'orchard-watch': progress(''),
  'velvet-coil': progress(''),
  sunvault: progress('state.'),
  'lantern-loom': progress('state.'),
  'canyon-current': progress('state.'),
  'chroma-cure': progress('s.'),
  'big-top-bound': progress('s.'),
  'pocket-lanes': ["if(!started || paused) throw Error('Match not started')", "[paused, $('setup-modal').hidden]", [true,false]],
  'copper-glide': progress('s.'),
  cloudlift: ['s.level=4;bank=900', '[s.level,bank]', [1,0]],
  'ribbon-racers': ['s.level=4;bank=900', '[s.level,bank]', [1,0]],
  'pearl-pop': ['s.level=4;banked=900', '[s.level,banked]', [1,0]],
  'echo-pavilion': ['completed=4;position=2', '[completed,position,sequence.length]', [0,0,1]],
  'timber-bell': progress('s.'),
  'dune-patrol': progress('s.'),
  'bramble-guard': progress('s.'),
  steamline: ['state.index=4;state.progress=0.5', '[state.index,state.progress]', [0,0]],
  'harbor-bastion': progress('s.'),
  'hollow-signal': ['roomTime=20;transitionLock=0', '[roomTime,transitionLock]', [0,0.45]],
  'alpine-line': progress('state.'),
  'prism-panic': progress('s.'),
  frostline: progress('state.'),
  'periscope-pursuit': progress('state.'),
  arkanoid: ['levelIndex=3;score=900;lives=1;bricks.forEach(b=>b.alive=false);checkLevelComplete()', '[levelIndex,score,lives]', [0,0,3]],
  asteroids: ['score=900;lives=1', '[score,lives]', [0,3]],
  'deep-core': ['state.stage=4;state.score=900;state.lives=1', '[state.stage,state.score,state.lives]', [1,0,3]],
  flappy: ['f.score=900;f.passed=9', '[f.score,f.passed,f.phase]', [0,0,'ready']],
  'galactic-wing': ['wave=4;score=900;lives=1', '[wave,score,lives]', [1,0,3]],
  'lunar-lander': ['state.level=4;state.score=900;state.hull=1', '[state.level,state.score,state.hull]', [1,0,3]],
  'missile-command': ['wave=4;score=900', '[wave,score]', [1,0]],
  'mushroom-moon': ['state.wave=4;state.score=900;state.lives=1', '[state.wave,state.score,state.lives]', [1,0,3]],
  'neon-flight': ['score=900;distance=900', '[score,distance]', [0,0]],
  'number-munchers': ['level=4;score=900;lives=1', '[level,score,lives]', [1,0,4]],
  'paper-route-rush': ["state.phase=4;state.score=900;state.mode='failed'", '[state.phase,state.score,state.health]', [1,0,3]],
  pitfall: ['state.screenIndex=4;state.score=900;state.lives=1', '[state.screenIndex,state.score,state.lives]', [0,0,3]],
  qbert: ['begin(3);state.lives=1;state.hops=4', '[state.index,state.lives,state.hops]', [3,3,0]],
  'river-run': ['state.stage=4;state.score=900;state.lives=1', '[state.stage,state.score,state.lives]', [1,0,3]],
  'scorched-earth': ['roundNumber=5', 'roundNumber', 1],
  'soda-shift': ['state.phaseIndex=3;state.score=900;state.lives=1', '[state.phaseIndex,state.score,state.lives]', [0,0,3]],
  'space-invaders': ['wave=4;score=900;lives=1', '[wave,score,lives]', [1,0,3]],
  tanks: ['level=4;lives=1;transitionTicks=80', '[level,lives,transitionTicks,enemies.length]', [1,3,0,2]],
  tetris: ['score=900;lines=20', '[score,lines]', [0,0]],
  'trap-the-mouse': ["begin(3);history.push({});outcome='escaped'", '[stage,history.length,outcome]', [3,0,'']],
  'ultra-tanks': ['level=4;lives=1;totalSpawned=90', '[level,lives,totalSpawned,guidedMissilesRemaining,airRaidAvailable]', [1,3,2,5,1]],
  'video-poker': ["credits=5;bet=5;stage='drawing'", '[credits,bet,stage,hand.length]', [100,1,'select',0]]
};
function expose(source) {
  const hook = '\nwindow.__audit = expression => eval(expression);\n';
  if (source.includes('} catch (bootError)')) return source.replace('} catch (bootError)',hook+'} catch (bootError)');
  const ending = source.match(/\}\)\(\);\s*$/);
  return ending ? source.slice(0, ending.index) + hook + source.slice(ending.index) : source + hook;
}
async function instrument(page, slug) {
  await page.route(`**/${slug}/**`, async route => {
    const url = new URL(route.request().url());
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) return route.continue();
    if (file.endsWith('index.html')) {
      let source = fs.readFileSync(file, 'utf8');
      const scripts = [...source.matchAll(/<script\b(?![^>]*type=["']importmap)[^>]*>([\s\S]*?)<\/script>/gi)].filter(m => m[1].trim());
      for (const script of scripts) new vm.Script(script[1], { filename: file });
      const largest = scripts.sort((a,b)=>b[1].length-a[1].length)[0];
      if (largest) source = source.replace(largest[0], largest[0].replace(largest[1], expose(largest[1])));
      return route.fulfill({ body: source, contentType: 'text/html' });
    }
    if (file.endsWith('game.js')) {
      const source = fs.readFileSync(file, 'utf8');
      // Chromium parses ES modules in their original module context.
      if (!/^import\s/m.test(source)) new vm.Script(source, { filename: file });
      return route.fulfill({body:expose(source),contentType:'text/javascript'});
    }
    return route.continue();
  });
}
module.exports = { instrument };
if (require.main === module) require('../tests/serve.cjs')(async base => {
  const failures = [];
  const listed = [...fs.readFileSync(path.join(root,'Games.md'),'utf8').matchAll(/\]\(([a-z0-9-]+)\/\)/g)].map(m=>m[1]);
  assert.deepEqual([...Object.keys(cases), ...Object.keys(restartSuites)].sort(), listed.sort(), 'Every local canonical game is covered');
  for (const suite of new Set(Object.values(restartSuites))) {
    assert.match(fs.readFileSync(path.join(root, suite), 'utf8'), /vibecade-mobile-restart/, suite);
  }
  for (const slug of process.argv.slice(2)) assert(Object.hasOwn(cases, slug), 'Unknown game: ' + slug);
  const browser = await chromium.launch({ channel:process.env.BROWSER_CHANNEL || 'msedge', headless:true });
  try {
  for (const [slug, [mutate, snapshot, expected]] of Object.entries(cases)) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(slug)) continue;
    const page = await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(9000);
    await page.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject(Error('Unavailable')); });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    try {
      await instrument(page, slug);
      await page.goto(`${base}/${slug}/`, {waitUntil:'load'});
      await page.waitForFunction(()=>typeof window.__audit==='function' && document.querySelector('.vibecade-mobile-restart, #restartBtn'));
      // Dismiss through the actual launch flow before mutating a progressed run.
      const launch = page.locator('#instruction-close, #startGameBtn, #start-button').first();
      if (await launch.isVisible()) await launch.click({timeout:4000});
      await page.waitForFunction(() => document.documentElement.dataset.vibecadeLaunch !== 'preparing');
      if (slug === 'pocket-lanes') await page.locator('#start-match').click();
      if (slug === 'iron-meridian') await page.locator('#sector-list .sector').first().tap();
      if (slug === 'hollow-signal') await page.locator('#story-close').tap();
      const reset = page.locator(slug === 'scorched-earth' ? '#restartBtn' : '.vibecade-mobile-restart');
      // Mutate and snapshot within one real tap, before the next animation frame.
      await reset.evaluate((button, {mutate, snapshot}) => {
        button.addEventListener('click', () => window.__audit(mutate), {capture:true, once:true});
        button.addEventListener('click', () => { window.__afterReset = window.__audit(snapshot); }, {once:true});
      }, {mutate, snapshot});
      await reset.tap();
      assert.deepEqual(await page.evaluate(() => window.__afterReset), expected);
      if (slug === 'tetris') {
        const scheduled = await page.evaluate(()=>{
          const original=window.requestAnimationFrame;let count=0;
          window.requestAnimationFrame=callback=>{count++;return original(callback);};
          try { for(let i=0;i<5;i++) window.__audit('resetGame()'); }
          finally { window.requestAnimationFrame=original; }
          return count;
        });
        assert.equal(scheduled,0,'Restart must not create additional animation loops');
      }
      if (slug === 'arkanoid') await page.waitForTimeout(1600);
      else await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      assert.equal(errors.length,0,errors.join('\n'));
      if(slug === 'arkanoid') assert.deepEqual(await page.evaluate(s=>window.__audit(s),snapshot),expected,'Old transition must not change restarted run');
      console.log(`PASS ${slug}`);
    } catch(e) { failures.push(slug);console.log(`FAIL ${slug}: ${e.message.slice(0,900)}; errors=${errors.join(';')}`); }
    finally { await page.close(); }
  }
  } finally { await browser.close(); }
  if(failures.length)process.exitCode=1;
}).catch(error => { console.error(error); process.exitCode=1; });
