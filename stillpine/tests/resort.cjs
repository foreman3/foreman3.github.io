const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os');
require('../../tests/serve.cjs')(async base=>{
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    for(const width of [1440,667,740,844]){
      const mobile=width<900;
      const p=await b.newPage({viewport:{width,height:mobile?width===667?375:390:900},isMobile:mobile,hasTouch:mobile});
      p.setDefaultTimeout(15000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
      await p.addInitScript(()=>Element.prototype.requestFullscreen=()=>Promise.reject(Error('denied')));
      const shot=async name=>{
        await p.waitForTimeout(320);
        await p.screenshot({path:path.join(process.env.STILLPINE_SHOTS||os.tmpdir(),'stillpine-'+name+width+'.jpg'),quality:94});
      };
      const select=id=>mobile?p.tap('#'+id):p.click('#'+id);
      const primary=()=>select(mobile?'action':'action-key'),secondary=()=>select(mobile?'jump':'look'),third=()=>select(mobile?'brake':'change');
      const item=i=>select('menu-list button:nth-child('+i+')');
      await p.goto(base+'/stillpine/?test');
      await select('instruction-close');await select('map');await select('valley');
      await p.waitForFunction(()=>snowTest.s.mode==='base');
      await third();await p.waitForFunction(()=>snowTest.s.mode==='lodge');
      await primary();await item(1);
      await p.waitForFunction(()=>!snowTest.s.lodge.path.length);
      await primary();await item(1);
      await primary();await item(7);
      await select('directory');await item(2);
      await p.waitForFunction(()=>!snowTest.s.lodge.path.length);
      await primary();await p.waitForFunction(()=>snowTest.s.lodge.seat==='hearth');
      await shot('fire');
      await secondary();assert.equal(await p.evaluate(()=>snowTest.s.lodge.sips),5);
      await p.waitForFunction(()=>!snowTest.s.lodge.motion);await third();
      assert.equal(await p.evaluate(()=>snowTest.s.lodge.bites),3);
      await primary();await select('directory');await item(4);
      await p.waitForFunction(()=>!snowTest.s.lodge.path.length);
      await primary();await p.waitForFunction(()=>snowTest.s.lodge.seat==='patio');
      await shot('terrace');await primary();
      await select('directory');await item(5);
      await p.evaluate(()=>{for(let i=0;i<900;i++)snowTest.simulate()});
      assert(await p.evaluate(()=>snowTest.s.lodge.lower&&!snowTest.s.lodge.path.length));
      await shot('shop');
      await primary();await item(6);
      await secondary();await item(2);
      await p.waitForFunction(()=>snowTest.s.tube?.time>.35);
      await secondary();await p.waitForFunction(()=>snowTest.s.tube.air);
      await shot('tube');
      await p.evaluate(()=>{while(!snowTest.s.tube.done)snowTest.simulate()});
      await p.waitForSelector('#station[open]');
      assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('stillpine-journal-v1')).bests[1]>0));
      await item(2);
      assert.equal(await p.locator('#menu-list button').count(),6);
      for(const id of [4,5,6]){
        await item(id);
        await p.evaluate(()=>{while(snowTest.s.tube.d<120)snowTest.simulate()});
        if(id>4){
          await secondary();await p.waitForFunction(()=>snowTest.s.tube.helmet);
          await secondary();await p.waitForFunction(()=>!snowTest.s.tube.helmet);
        }
        await p.evaluate(()=>{while(!snowTest.s.tube.done)snowTest.simulate()});
        await p.waitForSelector('#station[open]');
        if(id>4){
          assert.equal(await p.textContent('#menu-name'),'Wipeout');
          assert(await p.evaluate(()=>!snowTest.s.bests[snowTest.s.tube.r.id]));
          await item(1);
          // Retry with a held arrow through each banked turn.
          await p.evaluate(()=>{
            const t=snowTest.s.tube;
            let key='';
            for(let i=0;i<9000&&!t.done;i++){
              const turn=t.r.path[Math.floor(t.d)].curve;
              const next=turn>0?'ArrowRight':turn<0?'ArrowLeft':'';
              if(key!==next){
                if(key)window.dispatchEvent(new KeyboardEvent('keyup',{code:key}));
                key=next;
                if(key)window.dispatchEvent(new KeyboardEvent('keydown',{code:key}));
              }
              snowTest.simulate();
            }
          });
          await p.waitForSelector('#station[open]');
          assert(await p.evaluate(()=>snowTest.s.tube.record&&!snowTest.s.tube.crash));
        }
        assert(await p.evaluate(i=>JSON.parse(localStorage.getItem('stillpine-journal-v1')).bests[i-1]>0,id));
        if(id<6)await item(2);
      }
      await item(3);await primary();await p.waitForFunction(()=>snowTest.s.mode==='lift');
      await p.close();console.log(width,'lodging, tubing and luge passed');
    }
    assert.deepEqual(errors,[]);
  }finally{console.log(errors);await b.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
