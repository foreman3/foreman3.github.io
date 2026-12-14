const {chromium}=require('playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
const serve=require('../../tests/serve.cjs');

serve(async base=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.setDefaultTimeout(8000);
    const snap=async name=>page.screenshot({path:path.resolve(process.env.SC_SHOTS||path.join(__dirname,'../screenshots'),name+'.jpg'),quality:93});
    await page.goto(base+'/summit-circuit/?test');
    await page.waitForFunction(()=>window.flightTest);
    const choose=mode=>page.evaluate(m=>{flightTest.select(0,m);flightTest.start()},mode);
    await choose(0);
    await page.keyboard.down('Space');
    await page.waitForFunction(()=>flightTest.data.s.y>10);
    await page.keyboard.up('Space');
    await page.keyboard.down('ArrowUp');
    await page.waitForFunction(()=>flightTest.data.s.vy<-4);
    await page.keyboard.up('ArrowUp');await page.keyboard.down('ArrowDown');
    await page.waitForFunction(()=>flightTest.data.s.vy>4);await page.keyboard.up('ArrowDown');
    await snap('plane');
    assert.equal(await page.locator('#aim:visible,#tip:visible,#cue:visible,#feedback:visible').count(),0);
    await page.keyboard.down('ArrowRight');
    await page.evaluate(()=>flightTest.tick(3.7));
    await page.keyboard.up('ArrowRight');
    const reverse=await page.evaluate(()=>{
      const {s,world}=flightTest.data;
      flightTest.tick(1.2);
      const {heading,d}=s;
      flightTest.tick(.8);
      return s.d<d-20&&Math.abs(s.heading-heading)<.01&&Math.abs(world.camera.rotation.y+s.heading)<.001;
    });
    assert(reverse,'Bank, roll out and fly back with the chase camera');
    await snap('return');
    await choose(1);
    await snap('freeflight');
    await page.keyboard.down('ArrowLeft');
    await page.waitForFunction(()=>flightTest.data.s.heading<-.55);
    await page.keyboard.up('ArrowLeft');
    await page.evaluate(()=>{
      const {s,c}=flightTest.data;
      Object.assign(s,{d:277,x:-178,y:164,speed:23,vy:-2,heading:-.28});
      flightTest.tick(.01);
    });
    await snap('thermal');
    assert(!await page.isVisible('#aim')&&!await page.isVisible('#tip'));
    await page.keyboard.press('r');
    await page.keyboard.down('Space');
    await page.waitForFunction(()=>flightTest.data.s.vy>2);
    await page.evaluate(()=>flightTest.tick(2.6));
    assert(await page.evaluate(()=>flightTest.data.s.stall&&flightTest.data.s.vy<-8));
    await page.keyboard.up('Space');
    await page.evaluate(()=>flightTest.tick(1.6));
    assert(!await page.evaluate(()=>flightTest.data.s.stall));
    await choose(2);
    await page.keyboard.down('d');await page.waitForFunction(()=>flightTest.data.s.heading>.2);
    await page.keyboard.up('d');
    await page.keyboard.down('w');await page.waitForFunction(()=>flightTest.data.s.speed>24);
    await page.waitForFunction(()=>flightTest.data.s.vy<-80&&flightTest.data.s.speed<4);
    await snap('headfirst');await page.keyboard.up('w');
    await page.keyboard.down('Space');await page.evaluate(()=>flightTest.tick(.65));
    assert(await page.evaluate(()=>flightTest.data.s.chute&&!flightTest.data.s.flaring));
    await page.keyboard.up('Space');await page.evaluate(()=>flightTest.tick(.05));
    await page.keyboard.down('Space');
    await page.waitForFunction(()=>flightTest.data.s.vy>0&&flightTest.data.s.flaring);
    await page.evaluate(()=>flightTest.tick(2.7));
    assert(await page.evaluate(()=>flightTest.data.s.stall));await page.keyboard.up('Space');
    await choose(3);
    for(const [name,d,shot] of [['Ridge elk',136,'elk'],['Watermill',450,'mill'],['Leaping trout',746,'trout']]){
      const p=await page.evaluate(([name,d])=>{
        const api=flightTest,{s,c,world}=api.data;
        s.d=d;s.t=d/c.end*c.limit;s.zoom=2.5;
        api.tick(.01);api.tick(1.53);
        const target=world.targets.find(o=>o.name===name);
        const v=target.obj.position.clone().sub(world.camera.position);
        s.yaw=Math.atan2(v.x,-v.z);s.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z));
        api.shoot();
        const {url,...grade}=api.data.photos.at(-1);
        return grade;
      },[name,d]);
      console.log(name,p);
      await snap(shot);
      assert(p.name===name||p.extras.includes(name));
      if(name!=='Watermill'){
        assert.equal(p.rarity,12);
        await page.evaluate(()=>flightTest.tick(2));
        assert(!await page.evaluate(name=>flightTest.data.world.targets.find(t=>t.name===name).obj.visible,name));
      }
    }
    await page.evaluate(()=>{
      const {s}=flightTest.data;
      Object.assign(s,{d:246,t:16,zoom:1,pitch:-.13,yaw:-.12});flightTest.tick(.01);flightTest.shoot();
    });
    const combo=await page.evaluate(()=>{const {url,...shot}=flightTest.data.photos.at(-1);return shot});
    console.log('Multiple subjects',combo);
    assert(combo.combo>=8);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
