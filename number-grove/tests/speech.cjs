// Exercise the real Web Audio decoder and replay controls with no system voice.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const serve=require('../../tests/serve.cjs');

serve(async base=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
  const errors=[];
  try {
    for (const [width,height] of [[1440,900],[667,375],[390,844],[320,568]]) {
      const touch=width<900;
      const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
      page.setDefaultTimeout(5000);
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{
        Object.defineProperty(window,'speechSynthesis',{value:undefined});
        window.plays=[];
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args) {
          start.apply(this,args);
          window.plays.push(this.buffer);
        };
      });
      const press=selector=>touch?page.tap(selector):page.click(selector);
      const heard=async count=>page.waitForFunction(n=>window.plays.length>=n,count);
      const level=number=>press('#levels button:nth-of-type('+number+')');
      for (const slug of ['number-grove','letter-lagoon']) {
        await page.goto(base+'/'+slug+'/');
        await press('#instruction-close');
        await page.waitForSelector('#levels');
        if(!touch) {
          const ids=slug==='letter-lagoon'?[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']:Array.from({length:12},(_,i)=>i+1);
          await page.evaluate(async ids=>{
            const audio=new AudioContext();
            for (const id of ids) {
              const bytes=await (await fetch('voice/'+id+'.wav')).arrayBuffer();
              const clip=await audio.decodeAudioData(bytes);
              if (clip.duration<1 || !clip.getChannelData(0).some(v=>Math.abs(v)>.1)) throw Error('Empty clip '+id);
            }
            await audio.close();
          },ids);
        }
        if(slug==='number-grove') {
          for (const n of [1,2,3,4,5]) {
            await level(n);
            await press('#identify');
            if(n<=3) {
              await heard(n*2-1);
              await press('#listen');
              await heard(n*2);
              assert(await page.evaluate(()=>plays.at(-1)===plays.at(-2)));
            } else {
              await page.waitForTimeout(200);
              assert.equal(await page.evaluate(()=>plays.length),6);
            }
            await press('#home');
          }
          continue;
        }
        await level(3);
        await press('#match');
        await heard(1);
        assert(await page.isVisible('#face .symbol'));
        await press('#home');
        await level(4);
        await press('#first');
        await heard(2);
        assert.equal(await page.innerHTML('#face'),'');
        assert.equal(await page.locator('.choice').count(),8);
        const replay=page.locator('#listen');
        const rect=await replay.boundingBox();
        assert(rect.height>=44 && rect.y>0 && rect.y+rect.height<height);
        await press('#listen');
        await heard(3);
        assert(await page.evaluate(()=>plays[1]===plays[2]));
        await press('#sound');
        assert.equal(await replay.textContent(),'Turn on sound');
        const bar=page.locator('#time div');
        const before=await bar.getAttribute('style');
        await page.waitForTimeout(300);
        assert.equal(await bar.getAttribute('style'),before);
        assert(await page.evaluate(()=>document.querySelector('#answers').inert));
        await press('#listen');
        await heard(4);
        assert(await page.evaluate(()=>plays[3]===plays[1]));
        const index=await page.evaluate(()=>{
          const q=JSON.parse(localStorage.getItem('vibecade-lagoon-v1')).runs.first4.deck[0];
          return q.options.indexOf(q.value);
        });
        await press('.choice:nth-child('+(index+1)+')');
        await heard(5);
        assert(await page.evaluate(()=>plays[4]!==plays[3]));
        await page.screenshot({path:path.join(require('node:os').tmpdir(),'listen-'+width+'.jpg'),quality:91});
        await press('#home');
        await level(5);
        await press('#pairs');
        await heard(6);
        assert.equal(await page.innerHTML('#face'),'');
        assert.equal(await page.textContent('#title'),'Listen and choose');
      }
      console.log('PASS speech, replay, mute and next prompt',width,height);
      await page.close();
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
});
