const {chromium}=require('playwright');
const serve=require('../../tests/serve.cjs');
const path=require('node:path');
serve(async base=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 for(const w of process.argv.slice(2).map(Number)){
 const mobile=w<1000;
 const page=await browser.newPage({viewport:{width:w,height:mobile?w===667?375:390:900},hasTouch:mobile,isMobile:mobile});
 page.on('pageerror',e=>console.log(e));page.on('console',e=>{if(e.type()==='error')console.log(e.text())});
 page.setDefaultTimeout(12000);
 await page.addInitScript(()=>Element.prototype.requestFullscreen=()=>Promise.reject(Error('denied')));
 await page.goto(base+'/stillpine/?test');
 await page.waitForFunction(()=>window.snowTest!==undefined);
 const save=async n=>{await page.waitForTimeout(390);await page.screenshot({path:path.resolve(__dirname,'../screenshots',n+w+'.jpg'),quality:94})};
 await save('open');await page.click('#instruction-close');await page.waitForFunction(()=>snowTest.s.time>1);await save('ski');
 await page.click('#map');await save('atlas');await page.click('#resume');
 if(!mobile)for(const [id,d,h,n] of [[0,520,7,'dawn'],[4,560,11,'ice'],[9,535,14,'glade'],[21,283,16,'pipe'],[12,1270,21,'night'],[6,438,15,'bumps']]){
  await page.evaluate(([i,d,h])=>{snowTest.s.hour=h;snowTest.visit(i,d)},[id,d,h]);await save(n);
 }
 await page.close();
 }
 }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
