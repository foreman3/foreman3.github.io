const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..')
const server=http.createServer((req,res)=>{
 let file=path.resolve(root,'.'+req.url.split('?')[0])
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
 if(file.endsWith('sundog-limited'))file+='/index.html'
 res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.html':'text/html'})[path.extname(file)]||'application/octet-stream')
 fs.readFile(file,(err,data)=>{
 if(err)return res.writeHead(404).end()
 if(file.endsWith('game.js'))data=data.toString().replaceAll('\r','').replace('while(dt>0)','dt*='+(Number(process.env.RATE)||1)+';while(dt>0)').replace('draw(s)\n }',`draw(s)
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
 else localStorage.sundog1='{'
 if(mode===740)HTMLCanvasElement.prototype.getContext=()=>null
 },width)
 if(width===844)await page.route('**/*.webp',r=>r.abort())
 }
 await page.goto('http://127.0.0.1:'+server.address().port+'/sundog-limited/')
 if(run==='recovery'&&width===740){
 assert((await page.locator('#load').innerText()).includes('WebGL'))
 await page.close();return
 }
 assert(await page.locator('#instruction-modal').isVisible())
 assert(await page.evaluate(()=>!window.obs&&!window.audio))
 await snap('start')
 await click('#instruction-close')
 await page.waitForFunction(()=>window.obs)
 await page.waitForTimeout(350)
 let lastXY=[],stick=await page.locator('[data-joystick]').boundingBox(),held=false
 async function move(x,y){
 lastXY=[x,y];if(!touch){
 for(const [key,test] of Object.entries({ArrowUp:y<0,ArrowDown:y>0,ArrowLeft:x<0,ArrowRight:x>0}))await page.keyboard[test?'down':'up'](key)
 }else{
 let p={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1}
 if(!held)await touchEvent('touchStart',[p])
 await touchEvent('touchMove',[{...p,x:p.x+x*55,y:p.y+y*55}])
 held=true
 }
 }
 const obs=()=>page.evaluate(()=>window.obs)
 const wait=async(fn)=>page.waitForFunction(fn,null,{timeout:20000}).catch(async e=>{console.log('timeout',width,await obs());await snap('timeout');throw e})
 const next=async()=>{await move(0,0);if(touch){await touchEvent('touchEnd',[]);held=false}}
 async function blow(){
 if(!touch)return page.keyboard.press('Space')
 let b=await page.locator('.actions button').first().boundingBox()
 let p={x:stick.x+stick.width/2+55*lastXY[0],y:stick.y+stick.height/2+55*lastXY[1],id:1}
 let second={x:b.x+35,y:b.y+25,id:2}
 await touchEvent('touchStart',[p,second]);await touchEvent('touchEnd',[second])
 }
 if(run==='recovery'){
 await move(0,-1)
 await wait(()=>obs.u>190)
 await next()
 await snap('bridge')
 assert.equal((await obs()).visits.length,0)
 await click(touch?'#orders':'#book')
 await click('#new')
 await page.getByText('Keep progress').click()
 await click('#resume')
 await wait(()=>obs.u>200)
 assert.equal(errors.filter(x=>!x.includes('net::ERR_FAILED')).length,0)
 console.log('recovery pass',width)
 await page.close();return
 }
 if(run==='installed'){
 assert.equal(await page.evaluate(()=>fullscreenRequests),0)
 assert.equal(await page.locator('html').getAttribute('data-mobile-fullscreen'),'entered')
 await move(0,-1);await wait(()=>obs.u>35)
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
 await sleep(120);assert.equal((await obs()).u,0)
 await page.setViewportSize({width:390,height:844});await sleep(400);await snap('portrait')
 await page.setViewportSize({width,height});await sleep(400);await snap('return')
 }else{
 const pt=await center('[data-key=ArrowUp]')
 await page.mouse.move(pt.x,pt.y);await page.mouse.down();await sleep(470);await page.mouse.up()
 assert((await obs()).v>2)
 await click('#help-button')
 let t=(await obs()).t;await sleep(250);assert.equal((await obs()).t,t)
 await click('#instruction-close')
 await page.keyboard.press('m');await sleep(100)
 assert.equal(await page.evaluate(()=>audio.state),'suspended')
 await page.keyboard.press('m')
 await page.keyboard.press('r');await sleep(150)
 assert.equal((await obs()).v,0)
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
 await sleep(120);assert.equal((await obs()).visits.length,0)
 assert.equal(errors.length,0)
 console.log('controls pass',width)
 await page.close();return
 }
 const night=run.startsWith('C')
 const alternate=/^[BC]/.test(run)
 if(alternate){
 await move(1,-1)
 await wait(()=>obs.u>400)
 assert(!(await obs()).stopped)
 await next()
 await click(touch?'.vibecade-mobile-restart':'#restart-button')
 await wait(()=>obs.u===0)
 }
 const route=alternate?[1,3,4,6,1,8]:[0,2,5,7,0,8]
 for(const [leg,id] of route.entries()){
 if(id===8){
 if(night){
 await move(0,-1)
 await wait(()=>obs.u>451)
 await blow()
 await wait(()=>obs.lights.length===2)
 await next()
 }
 await click(touch?'#orders':'#book')
 await snap('orders')
 await click('#crown')
 }else if(leg>0){
 await move(id%2?1:-1,-1)
 await wait(()=>obs.u>396)
 await move(0,-1)
 if(night&&leg===4){
 await wait(()=>obs.u>451)
 await blow()
 await wait(()=>obs.lights.length===1)
 }
 await wait(()=>obs.u>517)
 await snap('next'+leg)
 await wait(()=>obs.u<45)
 assert.equal((await obs()).lane,id%2?1:-1)
 }
 await move(id===8?0:id%2?1:-1,-1)
 await wait(()=>obs.u>63)
 await move(0,-1)
 let info=await obs()
 console.log(width,id,info.lane,info.stamps,info.sent,info.t.toFixed(1))
 if(id<8)assert.equal(info.lane,id%2?1:-1)
 if(alternate&&id===4){
 await wait(()=>obs.u>90)
 await next()
 await click(touch?'#orders':'#book')
 const t=(await obs()).t
 await page.waitForTimeout(400)
 assert.equal((await obs()).t,t)
 await click('#resume')
 await move(0,-1)
 }
 if([0,4,8].includes(id)){
 for(let j=0;j<(id===0?2:3);j++){
 await wait(()=>obs.cue.includes('Whistle now'))
 await blow()
 await wait(()=>!obs.cue.includes('Whistle now'))
 }
 }else if(id===2||id===5){
 await wait(()=>obs.u>103)
 await move(0,0)
 await wait(()=>obs.u>183)
 await snap('crossing'+id)
 await wait(()=>obs.u>247)
 }else if(id===3||id===6){
 await wait(()=>obs.u>82)
 await move(0,1)
 await wait(()=>obs.v<20)
 await move(0,0)
 if(id===3){
 for(let target of [184,248]){
 while((await obs()).u<target){
 const {v}=await obs()
 if(v<12)await move(0,-1)
 if(v>16)await move(0,0)
 await page.waitForTimeout(44)
 }
 if(target===184)await snap('lake')
 }
 }
 await wait(()=>obs.u>247)
 }
 await move(0,-1)
 await wait(()=>obs.u>269)
 await snap('approach'+id)
 if(id===8&&width===1440&&night)await page.screenshot({path:'screenshots/gameplay.jpg',quality:94})
 await wait(()=>obs.cue.startsWith('Brake'))
 await move(0,1)
 await wait(()=>obs.v===0)
 info=await obs()
 console.log(width,id,info.u.toFixed(1),info.note,info.stamps)
 assert(info.stopped)
 await next()
 if(night&&id===6){
 await click(touch?'.actions button':'#levers [data-key=Space]')
 await wait(()=>obs.night)
 }
 if(id===8)await page.waitForTimeout(1730)
 await snap('stop'+id)
 }
 if(night){
 await move(0,-1)
 await wait(()=>obs.u>451)
 await blow()
 await wait(()=>obs.lights.length===3)
 await wait(()=>obs.u>506)
 await snap('lights')
 await next()
 }
 let end=await obs()
 assert.equal(end.sent.length,4)
 assert.equal(end.stamps.length,5)
 assert(end.visits.includes(8))
 console.log('TIMING',width,await page.evaluate(()=>{const dt=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b);return [dt.length,(times.at(-1)-times[0])/dt.length,dt[Math.floor(dt.length*.95)],dt.at(-1)]}))
 await page.reload()
 if(touch)await click('.vibecade-mobile-play')
 await wait(()=>window.obs?.visits.includes(8))
 assert.equal((await obs()).sent.length,4)
 if(night){assert.equal((await obs()).lights.length,3);assert((await obs()).night)}
 assert.equal(errors.length,0)
 await page.close()
 }))
 }finally{await browser.close();server.close()}
})
