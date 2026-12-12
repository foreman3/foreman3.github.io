const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const dir=process.env.LINKS_SHOTS||fs.mkdtempSync(path.join(require('node:os').tmpdir(),'links-'))
console.log(dir)
;(async()=>{
  const origin=await require('./server.cjs')()
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try {
    const page=await browser.newPage({viewport:{width:1080,height:690},serviceWorkers:'block'})
    page.on('pageerror',e=>console.error(e))
    page.on('console',e=>{if(e.type()==='error')console.error(e.text())})
    await page.route('**/lagoon-links/game.js',async route=>{
      const response=await route.fetch()
      await route.fulfill({response,body:await response.text()+'\nwindow.inspectHole=(i,fly=0)=>{ reset(i-1);game.fly=fly;if(game.hole.tour&&!fly) survey() };'})
    })
    await page.goto(origin+'/lagoon-links/')
    await page.click('#instruction-close',{timeout:5000})
    const shot=async id=>{
      await page.waitForTimeout(450)
      await page.screenshot({path:path.join(dir,id+'.png')})
    }
    for(let i=1;i<=9;i++) {
      await page.evaluate(i=>inspectHole(i),i)
      await shot('h'+i)
      if([4,7,9].includes(i)) {
        await page.click('#survey')
        await shot('tee'+i)
      }
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
