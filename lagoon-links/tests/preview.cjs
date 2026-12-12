const {chromium}=require('playwright')
const path=require('node:path')
const dir=require('node:fs').mkdtempSync(path.join(require('node:os').tmpdir(),'lagoon-'))
console.log(dir)
;(async()=>{
  const origin=await require('./server.cjs')()
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  try {
    for(const [w,h] of [[1440,900],[667,375],[740,390],[844,390],[390,844]]) {
      const mobile=w<900
      const page=await browser.newPage({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile})
      page.on('pageerror',e=>console.error(e))
      page.on('console',msg=>{if(msg.type()==='error') console.error(msg.text())})
      await page.goto(origin+'/lagoon-links/')
      await page.waitForTimeout(600)
      const shot=name=>page.screenshot({path:path.join(dir,name+'.png')})
      await shot('intro'+w)
      await page.click('#instruction-close',{timeout:3500})
      await page.waitForTimeout(1250)
      await shot('game'+w)
      console.log(w,await page.locator('body').innerText())
      await page.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
