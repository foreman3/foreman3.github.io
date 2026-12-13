const {chromium}=require('playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
const serve=require('../../tests/serve.cjs');
serve(async base=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try {
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,900))});
 page.on('pageerror',e=>console.error(e));
 page.setDefaultTimeout(8000);
 await page.goto(base+'/summit-circuit/?test');
 await page.waitForFunction(()=>window.flightTest);
 const snap=async name=>{await page.waitForTimeout(250);await page.screenshot({path:path.resolve(__dirname,'../screenshots/'+name+'.jpg'),quality:93})};
 await snap('home');
 assert.equal(await page.evaluate(()=>flightTest.data.s.t),0);
 await page.click('#instruction-close');
 await snap('runway');
 await page.keyboard.down('Space');await page.waitForTimeout(1100);await page.keyboard.up('Space');
 console.log(await page.evaluate(()=>flightTest.data.s));
 await page.evaluate(()=>{Object.assign(flightTest.data.s,{d:272,y:59,x:1,until:0,air:true,speed:32,vy:0,next:1,hits:1})});
 await snap('flight');
 for(let [r,m,d,y] of [[0,3,30,42],[1,1,186,147],[2,4,145,51],[0,2,77,451]]){
   await page.evaluate(([r,m,d,y])=>{flightTest.select(r,m);flightTest.start();let {s,c}=flightTest.data;Object.assign(s,{d,y,x:c.center(d),air:true,next:1,hits:1});flightTest.tick(.01)},[r,m,d,y]);
   await snap('mode'+m);
   if(m===2){
     await page.evaluate(()=>{Object.assign(flightTest.data.s,{d:294,y:88,x:0,vy:-6,chute:true,next:5})});
     await snap('canopy');
   }
   if(m===1){
     await page.evaluate(()=>{const {s,c}=flightTest.data;Object.assign(s,{d:c.end-87,x:c.finish,y:15,next:c.n})});
     await snap('landing');
   }
 }
 }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
