const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const {rides}=require('./course.cjs')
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
      const source=(await response.text()).replace('function animate(now) {','function animate(now) { if(window.frozen) return;')
      await route.fulfill({response,body:source+`
        window.inspectHole=(i,fly=0)=>{reset(i-1);game.fly=fly;if(game.hole.tour&&!fly) survey()}
        window.inspectBend=(power)=>{
          window.frozen=true
          reset(2)
          game.power=power
          putt()
          for(let j=0;j<800;j++) {
            tick()
            if(j%4===0) view.draw(game)
            if(power===.78?game.b.x>=0:game.b.wet) break
          }
          view.draw(game)
          if(power===.78?game.b.y<.3:!game.b.wet) throw Error('Incorrect bank outcome')
        }
        window.inspectJump=()=>{
          window.frozen=true
          reset(4)
          game.power=2
          game.angle=0
          putt()
          game.b.vx=Math.hypot(game.b.vx,game.b.vz)
          game.b.vz=0
          for(let j=0;j<200;j++) {
            tick()
            if(j%4===0) view.draw(game)
            if(game.b.flying&&game.b.vy<=0) break
          }
          view.draw(game)
          if(!game.b.flying) throw Error('Missed the jump')
        }
        window.inspectRide=(i,until,shot)=>{
          window.frozen=true
          reset(i-1)
          game.fly=0
          game.angle=direction(game.b,game.hole.ride.start)
          game.power=shot[2]/19
          game.time=shot[3]
          putt()
          for(let j=0;j<700;j++) {
            tick()
            if(game.b.ride?.t>=until) break
            if(j%6===0) view.draw(game)
          }
          view.draw(game)
          if(!game.b.ride) throw Error('Missed the rail')
        }`})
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
    for(const [power,name] of [[.55,'short'],[1.8,'over'],[.78,'bank']]) {
      await page.evaluate(p=>inspectBend(p),power)
      await shot(name)
    }
    await page.evaluate(()=>inspectJump())
    await shot('powerJump')
    for(const i of [1,4,9]) {
      await page.evaluate(([i,shot])=>inspectRide(i,i===9?.71:.5,shot),[i,rides[i]])
      await shot('ride'+i)
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
