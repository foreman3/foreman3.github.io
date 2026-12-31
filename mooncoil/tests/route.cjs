const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..')
const server=http.createServer((req,res)=>{
  let file=path.resolve(root,'.'+req.url.split('?')[0])
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
  if(file.endsWith('mooncoil'))file+='/index.html'
  res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.html':'text/html'})[path.extname(file)]||'application/octet-stream')
  fs.readFile(file,(err,data)=>{
    if(err)return res.writeHead(404).end()
    if(file.endsWith('game.js'))data=data.toString().replaceAll('\r','').replace('while(dt>0)','dt*='+(Number(process.env.RATE)||1)+';while(dt>0)').replace(/draw\(s\)\n\s*\}/,`draw(s)
    window.obs={...s,axis}
    ;(window.times??=[]).push(now)
  }`)
    if(file.endsWith('view.js'))data=data.toString().replace('return draw',`window.project=(x,y)=>{
      let v=new T.Vector3(x,.55,-y).project(cam),b=canvas.getBoundingClientRect()
      return {x:b.left+b.width*(1+v.x)/2,y:b.top+b.height*(1-v.y)/2}
    }
    return draw`)
    res.end(data)
})
})
server.listen(0,'127.0.0.1',async()=>{
const browser=await chromium.launch({channel:'chrome'})
const run=process.argv[2]||'proto'
try{
  await Promise.all(process.argv.slice(3).map(Number).map(async width=>{
    const touch=width<1000,height=touch?width===667?375:390:900
    const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
    const errors=[]
    page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
    page.on('console',m=>{if(['error','warning'].includes(m.type())){console.log(m.text().slice(0,280));if(m.type()==='error')errors.push(m.text())}})
    page.setDefaultTimeout(5500)
    const cdp=await page.context().newCDPSession(page)
    const touchEvent=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    const click=sel=>touch?page.tap(sel):page.click(sel)
    const snap=name=>page.screenshot({path:'screenshots/runs/'+run+width+'-'+name+'.jpg',quality:86})
    await page.addInitScript(()=>{
      window.AudioContext=class extends AudioContext{constructor(){super();window.audio=this;const a=this.createAnalyser();window.meter=a;a.connect(this.destination);const make=this.createGain.bind(this);this.createGain=()=>{let m=make();m.connect(a);this.createGain=make;return m}}}
    })
    if(run==='controls'&&width===667)await page.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.reject(new Error('refusal'))})
    if(run==='installed')await page.addInitScript(()=>{
      const native=window.matchMedia
      window.matchMedia=query=>{
        const result=native(query)
        if(query.includes('display-mode: fullscreen'))Object.defineProperty(result,'matches',{value:true})
        return result
      }
      window.fullscreenRequests=0
      Element.prototype.requestFullscreen=()=>{window.fullscreenRequests++;return Promise.reject(Error('Unexpected fullscreen request'))}
    })


    if(run==='showcase')await page.addInitScript(()=>{
      localStorage.mooncoil1??=JSON.stringify({done:[0,1,2,3,4,5,6,7,8],scales:[0,1,2,3,4,5,6,7,8],region:7})
    })
    if(run==='recovery'){
      await page.addInitScript(mode=>{
        if(mode===667)Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})
        else localStorage.mooncoil1='{'
        if(mode===740)HTMLCanvasElement.prototype.getContext=()=>null
      },width)
      if(width===844)await page.route('**/*.webp',r=>r.abort())
    }
    await page.goto('http://127.0.0.1:'+server.address().port+'/mooncoil/')
    if(run==='recovery'&&width===740){
      await page.waitForFunction(()=>document.querySelector('#load').textContent.includes('WebGL'))
      console.log('webgl fallback',width)
      await page.close();return
    }
    await page.waitForSelector('#instruction-modal')
    await page.waitForTimeout(160)
    assert(await page.evaluate(()=>!window.obs&&!window.audio))
    assert(!await page.locator('.actions').isVisible())
    await snap('start')
    await click('#instruction-close')
    await page.waitForFunction(()=>window.obs)
    await page.waitForTimeout(350)
    await snap('court')
    const act=k=>touch?click('.actions [data-key="'+k+'"]'):page.keyboard.press(k)


    const obs=()=>page.evaluate(()=>window.obs)
    async function wait(fn){
      try{await page.waitForFunction(fn,null,{timeout:7200})}
      catch(e){console.log('timeout',width,await obs());await snap('timeout');throw e}
    }
    const map=touch?'#orders':'#book'
    const sleep=t=>page.waitForTimeout(t)
    const reset=()=>touch?click('.vibecade-mobile-restart'):page.keyboard.press('KeyR')
    if(run==='recovery'||run==='installed'){
      if(run==='installed'){
        assert.equal(await page.evaluate(()=>fullscreenRequests),0)
        assert.equal(await page.locator('html').getAttribute('data-mobile-fullscreen'),'entered')
      }
      await act('Space');await wait(()=>obs.points===100)
      await click(map);await snap('map')
      await click('#new');await click('#back');await click('#resume')
      assert.deepEqual(errors.filter(x=>!x.includes('net::ERR_FAILED')),[])
      console.log(run,width,'pass')
      await page.close();return
    }
    if(run==='controls'){
      const center=async(sel,id=1)=>{let r=await page.locator(sel).boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2,id}}
      if(touch){
        console.log(width,'fullscreen',await page.evaluate(()=>!!document.fullscreenElement))
        let field=await page.locator('canvas').boundingBox()
        const stick=await page.locator('[data-joystick]').boundingBox()
        assert(stick.x+stick.width<=field.x+1)
        assert((await page.locator('.actions').boundingBox()).x>=field.x+field.width-1)
        const pad=await center('[data-joystick]'),d={...pad,x:pad.x+52,y:pad.y-22}
        await touchEvent('touchStart',[pad]);await touchEvent('touchMove',[d])
        await wait(()=>obs.axis>.8)
        const q=await center('.actions [data-key=KeyE]',2)
        await touchEvent('touchStart',[d,q]);await wait(()=>obs.side===1)
        await touchEvent('touchEnd',[d])
        await touchEvent('touchMove',[{...pad,x:pad.x-52}]);await wait(()=>obs.axis<-.8)
        await touchEvent('touchMove',[pad]);await wait(()=>obs.axis===0)
        assert(await page.locator('[data-joystick]').evaluate(el=>!el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))))
        await touchEvent('touchMove',[d]);await touchEvent('touchCancel',[]);await wait(()=>obs.axis===0)
        await click('.vibecade-mobile-options');await snap('options')
        await click('.vibecade-control-toggle');await click('.vibecade-options-close')
        await touchEvent('touchStart',[await center('[data-direction=right]')]);await wait(()=>obs.axis===1)
        await touchEvent('touchEnd',[]);await wait(()=>obs.axis===0)
        await reset();await wait(()=>obs.side===-1)
        await page.setViewportSize({width:390,height:844});await sleep(400);await snap('portrait')
        await act('Space');await wait(()=>obs.points===100)
        await page.setViewportSize({width,height});await sleep(400);await snap('return')
      }else{
        await page.keyboard.down('ArrowRight');await wait(()=>obs.aim>.58);await page.keyboard.up('ArrowRight')
        await page.mouse.move(600,510);await page.mouse.down();await page.mouse.move(860,240,{steps:7});await page.mouse.up()
        await wait(()=>obs.shots===1)
        await click('#help-button')
        let t=(await obs()).t;await sleep(250);assert.equal((await obs()).t,t)
        await click('#instruction-close')
        await page.keyboard.press('m');await sleep(100)
        assert.equal(await page.evaluate(()=>audio.state),'suspended')
        await page.keyboard.press('m')
      }
      await reset();await wait(()=>!obs.shots&&!obs.points)
      await sleep(360)
      assert(await page.evaluate(()=>{let a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);return audio.state==='running'&&a.some(v=>Math.abs(v)>.0001)}))
      await click(map);await sleep(100);assert.equal(await page.evaluate(()=>audio.state),'suspended')
      await click('#resume')
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
      assert(await page.locator('#instruction-modal').isVisible())
      await click('#instruction-close')
      await act('Space');await wait(()=>obs.points===100)
      await page.reload()
      if(touch){
        await click('.vibecade-mobile-instructions');await click('#instruction-close')
        await wait(()=>window.obs)
        assert(await page.locator('[data-direction=right]').isVisible())
      }
      await wait(()=>window.obs?.points===100&&obs.side)
      await click(map);await click('#new');await click('#erase')
      await wait(()=>obs.points===0)
      assert.deepEqual(errors,[])
      console.log('controls pass',width)
      await page.close();return
    }
    async function shoot(x,y,flare=false){
      const p=await page.evaluate(([x,y])=>project(x,y),[x,y])
      const n=(await obs()).shots
      if(touch)await page.touchscreen.tap(p.x,p.y)
      else await page.mouse.click(p.x,p.y)
      await page.waitForFunction(n=>obs.shots>n,n).catch(async e=>{console.log('shot failed',p,n,await obs());await snap('shotFail');throw e})
      if(flare) {
        let a=await obs()
        if(!a.side&&!a.travel&&!a.returning&&a.age<.27)await act('Space')
      }
      await page.waitForFunction(n=>obs.shots>n,n)
      await wait(()=>obs.side||obs.travel||obs.rest)
      await sleep(35)
    }
    if(run==='showcase'){
      await wait(()=>obs.side&&obs.flares===2)
      for(let n=0;n<3;n++){
        const pt=await page.evaluate(()=>project(-9.2,.08))
        await page.mouse.click(pt.x,pt.y)
        await wait(()=>obs.banks&&obs.power>0)
        await snap('bank'+n)
        await wait(()=>obs.side)
        assert((await obs()).points>=750)
        await reset();await wait(()=>!obs.shots)
      }
      await click(map);await click('#site0')
      await wait(()=>obs.region===0)
      await act('KeyE');await wait(()=>obs.side===1)
      await shoot(9.2,.08)
      assert((await obs()).claimed)
      await page.reload()
      await wait(()=>window.obs?.claimed&&obs.points>=750)
      console.log('golden banks and reload',width)
      assert.deepEqual(errors,[])
      await page.close();return
    }
    const alt=/^(B|C)/.test(run)
    const route=alt?[0,2,4,1,8,5,3,6,7]:[0,1,3,2,4,5,6,7,8]
    if(alt){
      if(touch){
        const b=await page.locator('[data-joystick]').boundingBox()
        await touchEvent('touchStart',[{x:b.x+6,y:b.y+63,id:1}])
        await wait(()=>obs.aim<=-1.17)
        await touchEvent('touchEnd',[])
      }else{
        await page.keyboard.down('ArrowLeft');await wait(()=>obs.aim<=-1.17);await page.keyboard.up('ArrowLeft')
      }
      await snap('limit')
      await act('Space');await wait(()=>obs.shots)
      await act('KeyE');await wait(()=>obs.side)
      await reset();await wait(()=>!obs.shots)
    }
    for(let i of route){
      if(i){
        await click('#site'+i)
        await page.waitForFunction(i=>obs.region===i&&obs.side,i)
      }
      await snap('site'+i)
      if(alt&&i===2){
        await shoot(5,0)
        await snap('wrong')
        await reset();await wait(()=>!obs.shots)
      }
      if(alt&&[2,4,1].includes(i)){
        let side=i%2?-1:1
        if(side!==(await obs()).side){await act('KeyE');await page.waitForFunction(a=>obs.side===a,side)}
        await shoot(side*9.2,.08)
      }
      if(!i){
        await act('Space')
        await wait(()=>obs.points>0)
        await snap('hit')
        if(alt){
          await click(map);await click('#resume');await page.reload()
          if(touch)await click('.vibecade-mobile-play')
          await wait(()=>window.obs?.drums[1].lit)
        }
        await wait(()=>obs.side)
      }
      for(let j=0;j<35;j++){
        const s=await obs()
        if(j===2)await snap('mid'+i)
        if(s.travel||s.rest)break
        let d=s.drums.find(d=>!d.lit)
        if(!d){
          if(!s.scales.includes(i)&&j<23){
            let side=i%2?-1:1
            if(side!==s.side){await act('KeyE');await page.waitForFunction(a=>obs.side===a,side)}
            await shoot(side*9.2,.08)
          }else await shoot(0,8)
        }else{
          let x=d.x,y=d.y
          if(i===6){
            let a=Math.atan2(x/5.1,(y-2.23)/3.85)+.81*(.14+(y+6)/25)
            x=5.1*Math.sin(a);y=2.23+3.85*Math.cos(a)
          }
          if([1,8].includes(i))x+=Math.cos(s.clock*1.55+s.drums.indexOf(d)*1.6)*.93
          if(j%4===3){await act('KeyE');await page.waitForTimeout(65)}
          await shoot(x,y,s.flares&&[3,4,5,6,7,8].includes(i))
        }
      }
      if(!(await obs()).travel&&!(await obs()).rest){console.log(await obs());throw Error('stuck '+i)}
      if(i===7){await wait(()=>obs.travel>1.7||obs.rest);await snap('dragon')}
      await wait(()=>obs.rest)
      await snap('map'+i)
      let o=await obs()
      console.log(run,width,i,o.shots,o.scales.length,o.points)
    }
    assert.equal((await obs()).done.length,9)
    await page.reload()
    if(touch)await click('.vibecade-mobile-play')
    await wait(()=>window.obs?.rest)
    assert.equal((await obs()).done.length,9)
    await click('#site0')
    await wait(()=>obs.region===0&&obs.flares===2)
    await snap('return')
    if(alt){
      const before=(await obs()).best[0]
      await act('Space');await wait(()=>obs.points>=100)
      await reset();await wait(()=>!obs.points)
      assert.equal((await obs()).best[0],before)
      await click(map);await click('#site7');await wait(()=>obs.region===7)
      await snap('revisit')
    }
    assert.deepEqual(errors,[])
    console.log('passed',width)
    await page.close()
  }))
}finally{await browser.close();server.close()}
})
