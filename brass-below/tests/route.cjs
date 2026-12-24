const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..')
const server=http.createServer((req,res)=>{
  let file=path.resolve(root,'.'+req.url.split('?')[0])
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
  if(file.endsWith('brass-below'))file+='/index.html'
  res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.html':'text/html'})[path.extname(file)]||'application/octet-stream')
  fs.readFile(file,(err,data)=>{
    if(err)return res.writeHead(404).end()
    if(file.endsWith('game.js'))data=data.toString().replaceAll('\r','').replace('while(dt>0)','dt*='+(Number(process.env.RATE)||1)+';while(dt>0)').replace(/draw\(s\)\n\s*\}/,`draw(s)
    window.obs={...s,gas,side,cue:cue(s)}
    ;(window.times??=[]).push(now)
  }`)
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
    if(run==='recovery'){
      await page.addInitScript(mode=>{
        if(mode===667)Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})
        else localStorage.brass1='{'
        if(mode===740)HTMLCanvasElement.prototype.getContext=()=>null
      },width)
      if(width===844)await page.route('**/*.webp',r=>r.abort())
    }
    await page.goto('http://127.0.0.1:'+server.address().port+'/brass-below/')
    if(run==='recovery'&&width===740){
      await page.waitForFunction(()=>document.querySelector('#load').textContent.includes('WebGL'))
      assert((await page.locator('#load').innerText()).includes('WebGL'))
      await page.close();return
    }
    assert(await page.locator('#instruction-modal').isVisible())
    await page.waitForTimeout(140)
    assert(await page.evaluate(()=>!window.obs&&!window.audio))
    assert(!await page.locator('.actions').isVisible())
    await snap('start')
    await click('#instruction-close')
    await page.waitForFunction(()=>window.obs)
    await page.waitForTimeout(350)
    let stick=await page.locator('[data-joystick]').boundingBox(),held=false
    async function move(x,y){
      if(!touch){
        for(const [key,test] of Object.entries({ArrowUp:y<0,ArrowDown:y>0,ArrowLeft:x<0,ArrowRight:x>0}))await page.keyboard[test?'down':'up'](key)
      }else{
        let p={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1}
        if(!held)await touchEvent('touchStart',[p])
        await touchEvent('touchMove',[{...p,x:p.x+x*55,y:p.y+y*55}])
        held=true
      }
    }
    const obs=()=>page.evaluate(()=>window.obs)
    const wait=async(fn)=>page.waitForFunction(fn,null,{timeout:7500}).catch(async e=>{console.log('timeout',width,await obs());await snap('timeout');throw e})
    const next=async()=>{await move(0,0);if(touch){await touchEvent('touchEnd',[]);held=false}}
    if(run==='recovery'){
      await move(0,-1)
      await wait(()=>obs.y>5)
      await next()
      await snap('surface')
      assert.equal((await obs()).visited.length,1)
      await click(touch?'#orders':'#book')
      await click('#new')
      await page.getByText('Keep progress').click()
      await click('#resume')
      await wait(()=>obs.y>5)
      assert.equal(errors.filter(x=>!x.includes('net::ERR_FAILED')).length,0)
      console.log('recovery pass',width)
      await page.close();return
    }
    if(run==='installed'){
      assert.equal(await page.evaluate(()=>fullscreenRequests),0)
      assert.equal(await page.locator('html').getAttribute('data-mobile-fullscreen'),'entered')
      await move(0,-1);await wait(()=>obs.y>4)
      await next();await page.close();console.log('installed pass',width);return
    }
    if(run==='controls'){
      const center=async(sel,id=1)=>{let r=await page.locator(sel).boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2,id}}
      const sleep=n=>page.waitForTimeout(n)
      const sounding=()=>page.evaluate(()=>{let a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);return audio.state==='running'&&a.some(v=>Math.abs(v)>.0001)})
      if(touch){
        console.log(width,'fullscreen',await page.evaluate(()=>!!document.fullscreenElement))
        let field=await page.locator('canvas').boundingBox()
        assert(stick.x+stick.width<=field.x+1)
        assert((await page.locator('.actions').boundingBox()).x>=field.x+field.width-1)
        await move(1,-1);await sleep(350)
        assert((await obs()).gas>.45&&(await obs()).side>.45)
        const q=await center('.actions [data-key=KeyE]',2)
        const d=await center('[data-joystick]');d.x+=50;d.y-=50
        await touchEvent('touchStart',[d,q]);await sleep(100);assert((await obs()).pulse>0)
        await touchEvent('touchEnd',[q])
        await move(-1,0);await sleep(125);assert((await obs()).side<-.6)
        await move(0,0);await sleep(125);assert.equal((await obs()).gas,0)
        assert(await page.locator('[data-joystick]').evaluate(el=>!el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))))
        await touchEvent('touchCancel',[]);held=false
        await click('.vibecade-mobile-options')
        await snap('options')
        await click('.vibecade-control-toggle')
        await click('.vibecade-options-close')
        let a=await center('[data-direction=up]'),b=await center('[data-direction=right]',2)
        await touchEvent('touchStart',[a,b]);await sleep(230)
        assert((await obs()).gas>.5&&(await obs()).side>.5)
        await touchEvent('touchEnd',[]);await sleep(150)
        assert.equal((await obs()).gas,0)
        await click('.vibecade-mobile-restart')
        await sleep(120);assert.equal((await obs()).x,0)
        await page.setViewportSize({width:390,height:844});await sleep(400);await snap('portrait')
        await page.setViewportSize({width,height});await sleep(400);await snap('return')
      }else{
        const pt=await center('canvas');pt.x+=200
        await page.mouse.move(pt.x,pt.y);await page.mouse.down();await sleep(470);await page.mouse.up()
        assert((await obs()).vx>2)
        await click('#help-button')
        let t=(await obs()).t;await sleep(250);assert.equal((await obs()).t,t)
        await click('#instruction-close')
        await page.keyboard.press('m');await sleep(100)
        assert.equal(await page.evaluate(()=>audio.state),'suspended')
        await page.keyboard.press('m')
        await page.keyboard.press('r');await sleep(150)
        assert.equal((await obs()).vx,0)
      }
      await sleep(360);assert(await sounding())
      await click(touch?'#orders':'#book')
      await sleep(100);assert.equal(await page.evaluate(()=>audio.state),'suspended')
      await click('#resume')
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
      assert(await page.locator('#instruction-modal').isVisible())
      await click('#instruction-close')
      await page.reload()
      if(touch){
        await click('.vibecade-mobile-instructions');await click('#instruction-close')
        await wait(()=>window.obs)
        assert(await page.locator('[data-direction=up]').isVisible())
      }
      await wait(()=>window.obs)
      await click(touch?'#orders':'#book')
      await click('#new');await click('#erase')
      await sleep(120);assert.equal((await obs()).visited.length,1)
      assert.equal(errors.length,0)
      console.log('controls pass',width)
      await page.close();return
    }

    const alt=/^(B|C)/.test(run)
    const sleep=t=>page.waitForTimeout(t)
    async function go(x,y,limit=1.28){
      let old='',begin=Date.now()
      while(true){
        let s=await obs(),dx=x-s.x-.15*s.vx,dy=y-s.y-.15*s.vy
        if(Math.abs(dx)<limit&&Math.abs(dy)<limit)break
        if(Date.now()-begin>6000){console.log('stuck',width,x,y,s);await snap('stuck');throw Error('stuck')}
        let j=Math.abs(dx)<limit?0:Math.sign(dx),k=Math.abs(dy)<limit?0:-Math.sign(dy)
        if(old!==j+','+k){await move(j,k);old=j+','+k}
        await sleep(24)
      }
      await next()
    }
    const chart=()=>click(touch?'#orders':'#book')
    async function jump(i){await chart();await click('#site'+i);await sleep(105)}
    async function action(key){
      if(key==='KeyE')await wait(()=>obs.pulse===0)
      if(touch)await click('.actions [data-key='+key+']')
      else await page.keyboard.press(key==='Space'?'Space':'e')
      await sleep(68)
    }
    async function ping(x,y){await go(x,y);await action('KeyE')}
    async function tow(i,x,y,end){
      await go(x,y);await action('Space')
      let s=await obs()
      assert.equal(s.hook,i,JSON.stringify(s))
      if(i===4){await go(-79,y);await action('KeyE');await snap('fang')}
      if(i===3){await go(-8,y);await action('KeyE');await snap('vent')}
      await go(end,y)
      s=await obs()
      if(!s.done.includes(i))await snap('miss'+i)
      assert(s.done.includes(i),JSON.stringify(s))
      console.log(width,'bell',i,s.t.toFixed(1))
    }
    async function porch(){
      await go(0,0);await action('Space');await move(1,0)
      await wait(()=>obs.x>10);await snap('tow')
      await wait(()=>obs.done.includes(0));await next()
      await ping(-19,6);await snap('porch')
    }
    async function garden(){
      if(alt){
        await go(-51,0);await action('Space');assert.equal((await obs()).hook,-1)
      }
      await go(-48,2);await ping(-79,3);await ping(-64,-4);await ping(-52,4)
      await snap('pipes');await tow(1,-51,0,-91);await ping(-90,-6)
    }
    async function nursery(){
      await go(48,3);await action('KeyE')
      if(alt){
        await go(1,10);await go(95,10);await snap('edge');assert(!(await obs()).follow)
        await go(49,3);await action('KeyE')
      }
      await go(62,3);await snap('ray')
      await go(78,3);await wait(()=>obs.ray)
      await tow(2,49,0,91);await ping(88,7)
    }
    async function vault(){
      await go(64,0);await go(64,-34)
      if(alt){await ping(50,-42);await snap('wrong');assert(!(await obs()).lit.includes(3))}
      await ping(78,-31);await ping(50,-42);await ping(63,-37);await snap('vault')
      await go(80,-36);await ping(87,-44);await go(85,-37);await tow(5,85,-38,37)
    }
    async function works(){
      await jump(0);await go(0,-24);await go(-14,-27);await ping(-13,-27)
      await tow(3,-22,-38,27)
    }
    async function forest(){
      await go(-64,0);await go(-64,-34);await ping(-86,-28)
      if(alt){
        await go(-85,-38);await action('Space');assert.equal((await obs()).hook,4)
        await go(-80,-38)
        await chart();let time=(await obs()).t;await sleep(260);assert.equal((await obs()).t,time)
        await click('#resume');await click(touch?'.vibecade-mobile-restart':'#restart-button')
        await sleep(160)
        assert.equal((await obs()).hook,-1);assert.equal((await obs()).bells[4].x,-85)
        await snap('reset')
      }
      await tow(4,-85,-38,-38)
    }
    if(alt){
      await nursery();await vault();await jump(0);await garden();await forest();await jump(0);await porch();await works()
    }else{
      await porch();await garden();await forest();await jump(0);await nursery();await vault();await works()
    }
    await go(8,-37);await action('KeyE');await go(0,-37);await go(0,-76)
    await snap('whale')
    if(alt){
      await ping(5,-75);await jump(6);assert.equal((await obs()).beat,0)
    }
    await ping(5,-75);await ping(-5,-71);await ping(1,-79);await snap('duet')
    assert((await obs()).awake)
    assert.equal((await obs()).pearls.length,6)
    if(alt){
      await jump(2);assert((await obs()).ray);await go(74,3);await snap('family')
      await jump(6)
    }
    await ping(-77,-76)
    for(const [a,b] of [[-54,-68],[-35,-82],[-14,-73],[13,-80],[39,-69],[65,-83],[86,-74]]){
      await go(a,b)
      if(a===-35)await snap('race')
      if(a!==86&&(await obs()).grace>0)await action('KeyE')
    }
    await wait(()=>obs.best>0);await snap('finish')
    const history=await page.evaluate(()=>{let a=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);return [a.length,a[Math.floor(a.length*.95)],a.at(-1)]})
    console.log(width,history,'best',(await obs()).best)
    await page.reload()
    if(touch)await click('.vibecade-mobile-play')
    await wait(()=>window.obs?.awake&&obs.done.length===6&&obs.best>0)
    await chart();await snap('chart');await click('#regatta')
    await sleep(170);await action('KeyE');assert.equal((await obs()).run,1)
    await click(touch?'.vibecade-mobile-restart':'#restart-button');await sleep(160)
    assert.equal((await obs()).run,0);assert((await obs()).best>0)
    assert.equal(errors.length,0)
    console.log(width,'PASS',run)
    await page.close()
  }))
}finally{await browser.close();server.close()}
})
