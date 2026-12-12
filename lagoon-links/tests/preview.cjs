const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const dir=process.env.LINKS_SHOTS||require('node:fs').mkdtempSync(path.join(require('node:os').tmpdir(),'lagoon-'))
console.log(dir)
;(async()=>{
  const origin=await require('./server.cjs')()
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  try {
    for(const [w,h] of [[1440,900],[667,375],[740,390],[844,390],[390,844]]) {
      const mobile=w<900
      const page=await browser.newPage({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.route('**/lagoon-links/game.js',async route=>{
        const response=await route.fetch()
        await route.fulfill({response,body:await response.text()+'\nwindow.inspectHole=()=>reset(6); window.current=()=>game'})
      })
      page.on('console',msg=>{if(msg.type()==='error') console.error(msg.text())})
      await page.goto(origin+'/lagoon-links/')
      await page.waitForTimeout(600)
      const shot=name=>page.screenshot({path:path.join(dir,name+'.png')})
      await shot('intro'+w)
      await page.click('#instruction-close',{timeout:3500})
      await page.waitForTimeout(1250)
      await shot('game'+w)
      const meter=await page.locator('#range').boundingBox()
      const end=[meter.x+meter.width-4,meter.y+meter.height/2]
      if(mobile) await page.touchscreen.tap(...end)
      else await page.mouse.click(...end)
      assert.equal(await page.innerText('#power'),'200%')
      await shot('drive'+w)
      if(mobile) {
        await page.evaluate(()=>inspectHole())
        await page.tap('#survey')
        await page.waitForTimeout(300)
        await shot('jump'+w)
        await page.tap('#survey')
        await page.waitForTimeout(300)
        await shot('map'+w)
        await page.touchscreen.tap(w*.52,h*.48)
        await page.waitForSelector('#map')
        const cdp=await page.context().newCDPSession(page)
        const send=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:h*.52}]:[]})
        await send('touchStart',w*.62)
        await send('touchMove',w*.31)
        await send('touchEnd')
        assert(await page.evaluate(()=>Math.hypot(current().pan.x,current().pan.z)>1 && !current().shots))
        await page.tap('#survey')
        await page.waitForFunction(()=>!current().pan,null,{timeout:4000})
      }
      assert.deepEqual(errors,[])
      console.log('PASS',w,h)
      await page.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
