// From the repository root with Playwright available, run node number-grove/tests/play.cjs
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const serve=require('../../tests/serve.cjs');
const path=require('node:path');
const out=process.env.TEMP || require('node:os').tmpdir();

serve(async base=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
  const errors=[];
  async function page(width,height,mobile=false) {
    const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'});
    p.setDefaultTimeout(5000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if (m.type()==='error') errors.push(m.text());});
    return p;
  }
  async function shot(p,name) {
    await p.waitForTimeout(850);
    await p.screenshot({path:path.join(out,name+'.jpg'),quality:91});
  }
  async function fits(p) {
    const failures=await p.evaluate(()=>{
      const errors=[];
      const visible=[...document.querySelectorAll('main button,#status,#response,#face,.vibecade-mobile-restart')].filter(el=>el.getBoundingClientRect().width && getComputedStyle(el).visibility==='visible');
      for (const el of visible) {
        const rect=el.getBoundingClientRect();
        if (rect.x<0 || rect.y<0 || rect.bottom>innerHeight+1 || rect.right>innerWidth+1 || el.scrollWidth>el.clientWidth+2) errors.push([el.id,el.textContent,rect.toJSON(),el.scrollWidth]);
        if (el.matches('.choice,.mode,.tool') && !el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))) errors.push('covered '+el.outerHTML.slice(0,55));
      }
      return errors;
    });
    assert.deepEqual(failures,[],JSON.stringify([p.viewportSize(),failures]));
  }
  try {
    const p=await page(1440,900);
    await p.goto(base+'/index.html');
    assert.deepEqual(await p.locator('#educational a').evaluateAll(a=>a.map(el=>el.getAttribute('href'))),['number-grove/','letter-lagoon/','palace-of-tides/']);
    await p.locator('#educational').screenshot({path:path.join(out,'education.jpg')});
    await p.locator('#educational a').first().click();
    await p.waitForSelector('#instruction-modal[open]');
    assert.equal(await p.locator('.choice').count(),0);
    await p.click('#instruction-close');
    await p.click('#identify');
    await shot(p,'grove-active');
    await p.click('.counter');
    assert.equal(await p.textContent('#response'),'1');
    await p.evaluate(()=>document.querySelector('.counter').click());
    assert.equal(await p.textContent('#response'),'1');
    const answer=await p.evaluate(()=>{
      const choices=[...document.querySelectorAll('.choice')];
      const n=document.querySelectorAll('#face svg').length;
      const i=choices.findIndex(b=>+b.textContent===n);
      if (choices[i].style.getPropertyValue('--tile')!==document.querySelector('#round').style.getPropertyValue('--cue')) throw Error('wrong color');
      return i;
    });
    await p.locator('.choice').nth((answer+1)%3).click();
    assert.equal(await p.textContent('#response'),'Try again');
    await p.keyboard.press('ArrowLeft');
    await p.keyboard.press('Enter');
    await p.waitForSelector('.win');
    await p.click('#help-button');
    await p.waitForTimeout(1650);
    assert.equal(await p.locator('.win').count(),1);
    await p.click('#instruction-close');
    await p.waitForSelector('.win',{state:'detached'});
    assert.match(await p.textContent('#status'),/1 \/ 24/);
    // Simulate an old save with a completed and a pending word-choice question.
    await p.evaluate(()=>{
      const key='vibecade-grove-v1';
      const data=JSON.parse(localStorage.getItem(key));
      const run=data.runs.identify1;
      run.deck.splice(1,0,{type:'symbol'},{type:'symbol'});
      run.index=2;
      localStorage.setItem(key,JSON.stringify(data));
    });
    await p.reload();
    await p.waitForSelector('#identify');
    assert.match(await p.textContent('#identify'),/Continue/);
    await p.click('#identify');
    assert.match(await p.textContent('#status'),/1 \/ 24/);
    assert.match(await p.textContent('#title'),/^(How many\?|Find the number)$/);
    await p.keyboard.press('m');
    assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
    await p.keyboard.press('r');
    assert.match(await p.textContent('#status'),/0 \/ 24/);
    await p.click('#home');
    await p.locator('#levels button').nth(1).click();
    await p.click('#add');
    await p.waitForSelector('.glow',{timeout:8000});
    await p.click('#home');
    await p.locator('#levels button').last().click();
    await p.click('#add');
    await shot(p,'addition5');
    await p.waitForSelector('#response:not(:empty)',{timeout:12000});
    assert.equal(await p.textContent('#response'),'Keep going!');
    assert.equal(await p.locator('.glow').count(),0);
    await p.click('#pause');await p.click('#leave');
    await p.click('#compare'); await shot(p,'comparison5');
    await p.goto(base+'/letter-lagoon/');
    await p.click('#instruction-close');
    await p.click('#first');
    await shot(p,'lagoon-active');
    await p.close();
    console.log('PASS desktop controls, keyboard, session guide, save, timer, hint and pause');

    // Advance the animation clock in fixed steps to play every question.
    const fast=await page(1440,900);
    await fast.addInitScript(()=>{
      const real=requestAnimationFrame;
      let pending;
      window.requestAnimationFrame=cb=>cb.name==='tick' ? (pending=cb,-1) : real(cb);
      window.step=()=>{
        for(let i=0;i<18;i++) pending(performance.now()+160*(i+1));
      };
    });
    for (const [slug,key,modes] of [['number-grove','grove',['identify','add','compare']],['letter-lagoon','lagoon',['match','pairs','first']]]) {
      await fast.goto(base+'/'+slug+'/');
      await fast.click('#instruction-close');
      if (key==='grove') await fast.click('#sound');
      for (const mode of modes) {
        const count=await fast.evaluate(({key,mode})=>{
          const $=s=>document.querySelector(s);
          const state=()=>JSON.parse(localStorage.getItem('vibecade-'+key+'-v1'));
          $('#levels button').click();
          $('#'+mode).click();
          let solved=0;
          for(let level=1;level<=5;level++) {
            const deck=state().runs[mode+level].deck;
            for(const q of deck) {
              const buttons=document.querySelectorAll('.choice');
              if(key==='lagoon' && level>=4 && ($('#face').innerHTML || $('#listen').hidden)) throw Error('listening prompt');
              if (mode==='compare') {
                if ($('#title').textContent!=='Which is '+q.relation+'?') throw Error('comparison prompt');
                if (document.querySelectorAll('.choice .set').length!==(level<=2 ? 2 : 0)) throw Error('initial pictures');
              }
              const btn=buttons[q.options.indexOf(q.value)];
              if (!btn || btn.scrollWidth>btn.clientWidth+2) throw Error('choice '+mode+level+' '+q.value);
              btn.click();
              if(!btn.classList.contains('win')) throw Error('answer '+mode+level+' '+q.value);
              window.step();
              solved++;
            }
            if ($('#finish').hidden || state().best[mode+level]!==deck.length) throw Error('finish '+mode+level);
            if (level<5) $('#advance').click();
          }
          $('#other').click();
          return solved;
        },{key,mode});
        console.log('PASS',mode,count,'questions');
      }
    }
    await fast.close();

    for(const [width,height] of [[667,375],[740,390],[844,390],[390,844],[320,568]]) {
      const m=await page(width,height,true);
      await m.goto(base+'/index.html');
      await m.tap('[data-filter=educational]');
      assert.equal(await m.locator('.game-section .card:visible').count(),3);
      await m.fill('#game-search','chemistry');
      assert.equal(await m.locator('.game-section .card:visible').count(),1);
      for (const [slug,mode] of [['number-grove','identify'],['letter-lagoon','pairs']]) {
        await m.goto(base+'/'+slug+'/');
        await m.waitForSelector('body.touch-device');
        await m.tap('#instruction-close');
        await m.waitForSelector('#levels');
        await fits(m);
        assert.equal(await m.isVisible('#help-button'),false);
        await m.locator('#levels button').nth(2).tap();
        await m.tap('#'+mode);
        await fits(m);
        await m.tap('.vibecade-mobile-restart');
        // Measure layout only after the shared reset button finishes spinning.
        await m.locator('.vibecade-mobile-restart').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
        await m.locator('.choice').first().tap();
        await m.waitForSelector('.win,.miss');
        await m.tap('#pause');
        await m.tap('#retry');
        await fits(m);
        if(width===390||width===667) await shot(m,slug+width);
        await m.tap('#home');
        await m.tap(slug==='number-grove'?'#add':'#first');
        await fits(m);
        if (slug==='number-grove') {
          await m.tap('#home');
          for(const level of [1,2,3,4,5]) {
            await m.locator('#levels button').nth(level-1).tap();
            await m.tap('#compare');
            const q=await m.evaluate(level=>JSON.parse(localStorage.getItem('vibecade-grove-v1')).runs['compare'+level].deck[0],level);
            await fits(m);
            assert.equal(await m.locator('.choice .set').count(),level<=2 ? 2 : 0);
            if (level===4 && (width===390||width===667)) await shot(m,'numbers'+width);
            const tiles=m.locator('.choice');
            await tiles.nth(q.options.indexOf(q.other)).tap();
            await m.waitForSelector('.miss');
            await fits(m);
            for (const [i,n] of q.options.entries()) {
              assert.equal(await tiles.nth(i).locator('.piece').count(),n);
              assert.equal(await tiles.nth(i).locator('b').textContent(),String(n));
            }
            assert((await m.locator('.set').first().boundingBox()).height>height*.15);
            if (level===4 && (width===390||width===667)) await shot(m,'compare'+width);
            await tiles.nth(q.options.indexOf(q.value)).tap();
            await m.waitForSelector('.win');
            assert.match(await m.textContent('#response'),new RegExp(q.value+' is '+q.relation+' than '+q.other));
            await m.tap('#home');
          }
        }
      }
      console.log('PASS mobile',width,height);
      await m.close();
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
});
