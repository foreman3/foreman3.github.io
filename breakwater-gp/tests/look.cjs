const {chromium}=require('playwright');
require('../../tests/serve.cjs')(async base=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 for(const width of process.argv.slice(2).map(Number)){
 const mobile=width<1000;
 const page=await browser.newPage({viewport:{width,height:mobile?width===667?375:390:900},isMobile:mobile,hasTouch:mobile});
 page.on('pageerror',e=>console.log(e));page.on('console',e=>{if(e.type()==='error')console.log(e.text())});
 page.setDefaultTimeout(16000);
 await page.addInitScript(()=>Element.prototype.requestFullscreen=()=>Promise.reject(new Error('denied')));
 await page.goto(base+'/breakwater-gp/?test'); await page.waitForTimeout(500);
 const save=async name=>page.screenshot({path:__dirname+'/../screenshots/'+name+width+'.jpg',quality:92});
 await save('menu');await page.locator('#instruction-close').click();await page.waitForFunction(()=>inspectGP().mode==='race');
 await save('grid');
 await page.waitForFunction(()=>inspectGP().race.p.s>45);
 await save('race');console.log(width,await page.evaluate(()=>[inspectGP().race.p.s,inspectGP().mode]));
 await page.close();
 }
 }finally{await browser.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
