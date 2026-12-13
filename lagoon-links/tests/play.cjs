// Run with Playwright available on NODE_PATH and Chrome installed.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const routes=require('./course.cjs')
const shots=path.resolve(__dirname,'../screenshots')
;(async()=>{
  const origin=await require('./server.cjs')()
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  const errors=[]
  const watch=page=>{
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',e=>{if(e.type()==='error') errors.push(e.text())})
    page.setDefaultTimeout(10000)
  }
  try {
    if(!process.argv.includes('--touch')) {
    const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'})
    // The arcade menu's optional Google fonts are unavailable in offline CI.
    await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}))
    watch(page)
    // Expose private bindings only inside this test browser, without shipping debug controls.
    await page.route('**/lagoon-links/game.js',async route=>{
      const response=await route.fetch()
      await route.fulfill({response,body:await response.text()+`
        window.check={
          state:()=>game,
          context:()=>audio?.state,
          shot([x,z,d,w=0]){
            for(let i=0;i<Math.round(w/step);i++) tick()
            game.angle=direction(game.b,[x,z])
            game.power=d/19
            putt()
            for(let i=0;i<1500&&game.mode!=='aim'&&!paused();i++) tick()
            dirty=true
          },
          rewind(){reset(game.index);game.fly=0;hud();dirty=true},
          missShortcut(i){
            reset(i-1)
            game.fly=game.time=0
            game.shots=2
            game.collected[0]=true
            game.trick='Earlier stunt'
            game.b=ballAt([game.hole.tee[0]-.1,game.hole.tee[1]])
            this.shot([...game.hole.ride.start,8])
          },
          resting(){
            reset(7)
            game.shots=1
            game.b=ballAt([-.59,.9])
            hud()
          }
        }
      `})
    })
    await page.goto(origin)
    const card=page.locator('a.card[href="lagoon-links/"]')
    assert.equal(await card.count(),1)
    await card.click()
    await page.waitForFunction(()=>window.check)
    const key=k=>page.keyboard.press(k)
    const shot=id=>page.screenshot({path:path.join(['game1440','hole5','caldera'].includes(id)?shots:require('node:os').tmpdir(),id+'.png')})
    await key('Space')
    // Space activates Tee off when focused. Reload with a clean session to test the gate.
    await page.evaluate(()=>sessionStorage.clear())
    await page.reload()
    await page.waitForFunction(()=>window.check)
    await page.waitForTimeout(500)
    assert(await page.evaluate(()=>check.state().time===0&&!check.context()&&document.activeElement.id==='instruction-close'))
    await shot('intro1440')
    await page.click('#instruction-close')
    await page.waitForFunction(()=>check.state().time>.18)
    await shot('game1440')
    await page.focus('#range')
    await key('End')
    assert.equal(await page.innerText('#power'),'200%')
    assert.match(await page.innerText('#hint'),/Less accurate/)
    await shot('drive1440')
    await page.click('#putt')
    assert.equal(await page.innerText('#shots'),'1')
    for(const i of [1,4,9]) {
      await page.evaluate(i=>check.missShortcut(i),i)
      const state=await page.evaluate(()=>check.state())
      assert.equal(state.shots,3)
      assert.equal(state.index,i-1)
      assert.deepEqual([state.b.x,state.b.z],state.hole.tee)
      assert(!state.trick&&!state.collected.some(Boolean)&&state.mode==='aim')
    }
    await key('r')
    await key('m')
    assert.equal(await page.getAttribute('#sound','aria-pressed'),'false')
    await key('m')
    await page.waitForFunction(()=>check.context()==='running')
    await key('e')
    await page.waitForFunction(()=>check.state().angleCam>.73)
    await key('q')
    await page.keyboard.down('ArrowRight')
    await page.waitForTimeout(240)
    await page.keyboard.up('ArrowRight')
    assert(await page.evaluate(()=>check.state().angle>-.34))
    await key('Space')
    await page.waitForFunction(()=>check.state().mode==='roll')
    await page.click('#help-button')
    const before=await page.evaluate(()=>check.state())
    await page.waitForTimeout(400)
    assert.deepEqual(before,await page.evaluate(()=>check.state()))
    await key('Escape')
    await page.waitForFunction(()=>check.state().time>0 && !document.querySelector('dialog').open)
    await key('r')
    assert.equal(await page.innerText('#shots'),'0')
    await page.mouse.move(700,400)
    await page.mouse.down()
    await page.mouse.move(582,480,{steps:4})
    await page.mouse.up()
    assert.equal(await page.innerText('#shots'),'1')
    await page.evaluate(()=>check.resting())
    await page.waitForFunction(()=>check.state().mode==='roll')
    assert.equal(await page.innerText('#shots'),'1')
    await key('r')
    for(const [i,route] of routes.entries()) {
      assert.equal(await page.innerText('#hole'),'HOLE 0'+(i+1)+' / 09')
      if(i) await page.setViewportSize({width:1060,height:680})
      await page.waitForTimeout(500)
      if([3,6,8].includes(i)) {
        assert(await page.evaluate(()=>check.state().fly>0))
        if(i===3) await page.waitForFunction(()=>!check.state().fly,null,{timeout:30000})
        else await page.click('#survey')
        await page.click('#survey')
        assert(await page.evaluate(()=>check.state().pan.overview))
        await page.waitForTimeout(350)
        if(i===8) await shot('caldera')
        await page.mouse.click(550,310)
        await page.mouse.move(512,340)
        await page.mouse.down()
        await page.mouse.move(410,360,{steps:4})
        await page.mouse.up()
        assert(await page.evaluate(()=>check.state().pan.x>1 && !check.state().shots))
        await page.click('#map')
        await key('f')
        assert(await page.evaluate(()=>!check.state().pan))
        if(i===6) {
          await page.evaluate(()=>check.shot([0,1.7,12]))
          assert(await page.evaluate(()=>check.state().shots===1 && check.state().b.x===check.state().hole.tee[0]))
        }
      }
      if(i) await shot('hole'+(i+1))
      if(i===2) {
        await page.evaluate(()=>{
          check.rewind()
          check.shot([...check.state().hole.stars[0],10])
        })
        assert(await page.evaluate(()=>check.state().mode==='aim'&&check.state().shots===1&&
          check.state().b.x===check.state().hole.tee[0]&&!check.state().trick))
      }
      await page.evaluate(route=>{
        check.rewind()
        route.forEach(s=>check.shot(s))
      },route)
      assert(await page.evaluate(()=>document.querySelector('#result').open&&check.state().collected.every(Boolean)))
      console.log(await page.innerText('#summary'),await page.innerText('#record'))
      if(i===8) await shot('score')
      await page.click('#next')
    }
    assert.equal(await page.innerText('#shots'),'0')
    await page.reload()
    await page.waitForFunction(()=>window.check)
    assert(!await page.isVisible('#instruction-modal'))
    await page.close()
    }
    const touch=await browser.newPage({viewport:{width:667,height:375},hasTouch:true,isMobile:true})
    watch(touch)
    await touch.goto(origin+'/lagoon-links/')
    await touch.tap('#instruction-close')
    await touch.waitForSelector('#putt')
    if(process.argv.includes('--trace')) {
      touch.on('console',e=>console.log(e.text()))
      await touch.evaluate(()=>{
        for(const type of ['touchstart','touchend','click','pointerdown','pointerup','vibecade:restart','pointercancel','resize'])
          addEventListener(type,e=>console.log(type,e.target.tagName,e.target.className,e.clientX,e.clientY,document.getElementById('hint').textContent),true)
      })
    }
    assert.equal(await touch.locator('canvas').evaluate(c=>getComputedStyle(c).touchAction),'none')
    const cdp=await touch.context().newCDPSession(touch)
    const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
    await send('touchStart',365,167)
    await send('touchMove',302,215)
    await send('touchEnd')
    await touch.waitForFunction(()=>document.querySelector('#shots').textContent==='1')
    await touch.waitForTimeout(400)
    await touch.tap('.vibecade-mobile-restart')
    await touch.waitForFunction(()=>document.querySelector('#shots').textContent==='0')
    await touch.tap('#right')
    await touch.waitForTimeout(700)
    await touch.touchscreen.tap(400,166)
    await touch.tap('#range')
    await touch.tap('#putt')
    await touch.waitForFunction(()=>document.querySelector('#shots').textContent==='1')
    console.log('Mobile drag, restart, orbit, tap, slider, putt and fullscreen attempt',await touch.evaluate(()=>document.documentElement.dataset.mobileFullscreenAttempted))
    assert.deepEqual(errors,[])
  } finally {
    console.log('Browser errors',errors)
    await browser.close()
  }
})().catch(e=>{console.error(e);process.exitCode=1})
