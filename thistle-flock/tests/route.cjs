const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..')
const server=http.createServer((req,res)=>{
  let file=path.resolve(root,'.'+req.url.split('?')[0])
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
  if(file.endsWith('thistle-flock'))file+='/index.html'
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
        else localStorage.croft1='{'
        if(mode===740)HTMLCanvasElement.prototype.getContext=()=>null
      },width)
      if(width===844)await page.route('**/*.webp',r=>r.abort())
    }
    await page.goto('http://127.0.0.1:'+server.address().port+'/thistle-flock/')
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
        await touchEvent('touchStart',[d,q]);await sleep(100);assert((await obs()).call>0)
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

      if(touch)await click('.actions [data-key='+key+']')
      else await page.keyboard.press(key==='Space'?'Space':'e')
      await sleep(68)
    }
    async function ping(x,y){await go(x,y);await action('KeyE')}
    const bark=()=>action('Space'),call=()=>action('KeyE')
    async function at(i,x=0,y=0){
      const [u,v]=centers[i]
      await go(u+x,v+y,1.58)
    }
    const centers=[[0,0],[-52,0],[52,0],[-52,52],[0,52],[52,52],[-52,104],[52,104],[0,104]]
    const stones=[[-17,-12],[-17,13],[17,-10],[16,16],[16,-16],[-18,13]]
    async function home(i){
      await wait(()=>obs.home===obs.flock.length)
      await sleep(275);await snap('home'+i)
      console.log(width,i,(await obs()).t.toFixed(1))
    }
    async function secret(i){
      await at(i,stones[i][0],5);await at(i,...stones[i]);await call();await sleep(90)
      assert((await obs()).found.includes(i));await snap('secret'+i)
    }
    async function lead(i,x,y){
      await at(i,x,y);await call();await at(i,0,8);await snap('lead'+i);await at(i,0,18)
    }
    async function field(i){
      if(i!==0&&i!==8){await at(i,-21,0)}
      await at(i)
      await snap('field'+i)
      if(i===0){await bark();await move(0,-1);await wait(()=>obs.y>6);await next()}
      if(i===1){await at(i,-13,7);await bark();await snap('mill');await lead(i,0,-6)}
      if(i===2){
        if(alt){
          await call();assert((await obs()).flock.every(a=>a.sleep))
          await move(1,0);await wait(()=>obs.x>=75.99);await next();await snap('edge')
        }
        for(let x of (alt?[11,-11]:[-11,11])){await at(i,x,2);await bark()}
        await lead(i,0,1)
      }
      if(i===3){await lead(i,0,-12);await sleep(430)}
      if(alt&&i===4){
        await at(i,10,1);await call();await snap('wrong')
        assert.equal((await obs()).song,0)
      }
      if(i===4){for(let [x,y] of [[-10,1],[0,-6],[10,1]]){await at(i,x,y);await call()}
        await snap('song');await lead(i,0,5)}
      if(alt&&i===5){
        await call();await at(i,0,6)
        await chart();let t=(await obs()).t;await sleep(250);assert.equal((await obs()).t,t)
        await click('#resume')
        if(touch)await click('.vibecade-mobile-restart');else await page.keyboard.press('r')
        await sleep(150);assert.equal((await obs()).call,0);await snap('reset')
      }
      if(i===5){await bark();await lead(i,0,-7)}
      if(i===8)await lead(i,0,0)
      await home(i)
      if(i<6){await at(i,0,9);await secret(i)}
    }
    async function race(i){
      await at(i);await (i===6?call():bark())
      await snap('run'+i)
      for(const p of (i===6?[[-13,9],[4,16],[15,1],[2,-12]]:[[14,8],[0,17],[-14,8],[-14,-9],[3,-16],[16,-7],[0,0]])){
        await at(i,...p)
        if((await obs()).chase)await bark()
      }
      await snap('finish'+i)
      assert((await obs()).done.includes(i))
    }
    await snap('startplay')
    if(alt){
      for(let i of [2,5,4,3,1,0])await field(i)
      await jump(5);await at(5,12,0);await at(5,12,25)
      await at(7);await bark();await at(7,14,8);await snap('abandon')
      await jump(7);assert.equal((await obs()).chase,0)
      await race(7);await race(6)
    }else await field(0)
    if(run!=='proto'){
      if(!alt){
      for(let i of [1,3,4,5,2])await field(i)
      await jump(3);await at(3,11,0);await at(3,11,25)
      await race(6);await race(7)
      }
      await field(8)
      if(alt){
        await jump(0);await snap('revisit')
        if(run.startsWith('C')){
          await at(0,0,11);await call();await wait(()=>obs.note.includes('chorus'));await snap('chorus')
          await chart();await click('#light');await wait(()=>obs.day);await snap('day')
        }
        await chart();await click('#again')
        await wait(()=>obs.replay)
        await lead(0,0,-8);await wait(()=>obs.times[0]>0)
        await snap('trial')
        await chart();await click('#again');await wait(()=>obs.replay)
        if(touch)await click('.vibecade-mobile-restart');else await page.keyboard.press('r')
        await wait(()=>!obs.replay&&obs.home===4)
      }
      await chart();await snap('map');await click('#resume')
      await page.reload();if(touch)await click('.vibecade-mobile-play')
      await wait(()=>window.obs&&obs.done.length===9&&obs.found.length===6)
    }
    if(alt)assert((await obs()).times[0]>0)
    if(run.startsWith('C'))assert((await obs()).day)
    console.log(width,'pass',(await obs()).best,errors)
    assert.equal(errors.length,0);await page.close()
  }))
}finally{await browser.close();server.close()}
})
