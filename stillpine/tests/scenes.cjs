const {chromium}=require('playwright');
const serve=require('../../tests/serve.cjs');
const path=require('node:path');
serve(async base=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('pageerror',e=>console.error(e));page.on('console',e=>{if(e.type()==='error')console.error(e.text())});
 await page.goto(base+'/stillpine/?test');
 await page.click('#instruction-close');
 const save=async n=>{await page.waitForTimeout(320);await page.screenshot({path:path.resolve(__dirname,'../screenshots',n+'.jpg'),quality:94})};
 for(const [i,d,h,name,how] of [[0,385,7.2,'morning'],[7,846,9,'chute'],[6,443,12,'bumps'],[21,462,16,'pipe'],[20,203,13,'jump'],[0,522,7,'deer','still'],[12,1440,21,'town','still'],[12,1220,10,'lake','still'],[4,591,11,'falls','left'],[0,363,9.5,'pov','pov']]){
   await page.evaluate(([i,d,h,how])=>{
    const {s,visit,simulate}=snowTest;
    s.hour=h;s.board=i===21;s.first=how==='pov';visit(i,d);
    if(how==='still'){s.stopTime=50;}
    else if(how==='left'){s.angle=-.97;s.tilt=.25;}
    else {s.mode='ski';s.speed=19;for(let k=0;k<12;k++)simulate()}
   },[i,d,h,how]);
   if(name==='deer'){
     await page.waitForTimeout(410);
     await page.evaluate(()=>snowTest.s.time+=8.5);
     await page.keyboard.press('h');
   }
   await save(name);
   if(name==='deer')await page.keyboard.press('h');
 }
 await page.click('#map');await page.click('#ride');await page.waitForTimeout(130);
 await page.evaluate(()=>{snowTest.s.ride=.47; snowTest.simulate()});await save('lift');
 await page.evaluate(()=>{snowTest.s.angle=Math.PI*.89;});await save('liftpan');
 }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
