const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..'),server=http.createServer((req,res)=>{
 let file=path.resolve(root,'.'+req.url.split('?')[0])
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end()
 if(file.endsWith('bloomwake'))file+='/index.html'
 res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.html':'text/html'})[path.extname(file)]||'application/octet-stream')
 fs.readFile(file,(err,data)=>{
 if(err)return res.writeHead(404).end()
 // Read-only instrumentation served by this test only.
 if(file.endsWith('game.js'))data=data.toString().replace('let g=goal(s)',`let g=goal(s)
 window.obs={x:s.x,z:s.z,t:s.t,track:s.track,clear:s.clear,shells:s.shells,g,msg:s.msg}
 if(!window.framesMs)window.framesMs=[]
 if(window.prev)window.framesMs.push(now-window.prev)
 window.prev=now`)
 res.end(data)
 })
})
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
const run=process.argv[2]||'A'
const widths=process.argv.slice(3).map(Number)
const errors=[]
async function play(width){
 let touch=width<1000,height=({667:375,740:390,844:390})[width]||900
 let p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'){console.log('error at',new Date(),m.text());errors.push(m.text())}})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const url='http://127.0.0.1:'+server.address().port+'/bloomwake/'
 const shot=label=>p.screenshot({path:path.join(process.env.TEMP||'/tmp',run+width+label+'.png')})
 const press=async el=>p.locator(el)[touch?'tap':'click']()
 const ready=()=>p.waitForSelector('body:not(.paused)')
 await p.goto(url)
 await p.waitForSelector('#instruction-modal[open]')
 assert(!await p.evaluate(()=>window.obs))
 await press('#instruction-close');await ready()
 await p.waitForFunction(()=>window.obs)
 const c=await p.context().newCDPSession(p),joy=await p.locator('.virtual-joystick').boundingBox()
 const rush=await p.locator('#rush').boundingBox(),b=await p.locator('canvas').boundingBox()
 console.log(width,b,joy,await p.evaluate(()=>!!document.fullscreenElement))
 if(touch)assert(joy.x+joy.width<=b.x+1&&rush.x>=b.x+b.width-1)
 let held=false,fast=false
 async function steer(x,z,hurry){
 if(touch){
 const one={x:joy.x+63+x*35,y:joy.y+63+z*35,id:1}
 const two={x:rush.x+40,y:rush.y+24,id:2}
 if(held&&(!x&&!z||fast!==hurry)){await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});held=false}
 if(x||z)await c.send('Input.dispatchTouchEvent',{type:held?'touchMove':'touchStart',touchPoints:hurry?[one,two]:[one]})
 }else{
 if(fast!==hurry)await p.keyboard[hurry?'down':'up']('Space')
 if(!x&&!z)await p.mouse.up()
 else{
 await p.mouse.move(b.width*.5+x*94,b.height*.57+z*72)
 if(!held)await p.mouse.down()
 }
 }
 held=!!(x||z);fast=hurry
 }
 const state=()=>p.evaluate(()=>window.obs)
 async function stop(){await steer(0,0,false)}
 const wait=ms=>p.waitForTimeout(ms)
 async function go(to,slow=false){
 let start=Date.now()
 for(;;){
 let s=await state(),u=to.x-s.x,v=to.z-s.z,d=Math.hypot(u,v)
 if(d<2.35){await stop();return}
 if(Date.now()-start>19000)throw Error(JSON.stringify({to,s}))
 await steer(u/d,v/d,!slow&&(d>5||to.type==='web'))
 await wait(37)
 }
 }
 const map=async()=>{if(touch)await press('#map');else await p.keyboard.press('Tab');await p.waitForSelector('#atlas[open]')}
 const choose=async text=>p.getByRole('button',{name:text}).first()[touch?'tap':'click']()
 await shot('start')
 if(run==='reload'){
 for(let i=0;i<4;i++){
 await p.reload();await p.waitForFunction(()=>window.obs?.t>.8);await shot('reload')
 }
 await p.close();return
 }
 if(run==='B'||run==='C'){
 await go({x:29,z:24});await go({x:136,z:35});await go({x:123,z:35})
 await go({x:113,z:-121})
 assert.equal((await state()).shells.length,3)
 await map();await choose('Moonlight');await ready()
 await shot('moon')
 await map();await choose('Briar Maze');await choose('Resume');await ready();await p.waitForFunction(()=>window.obs.track===4)
 }
 let seen=new Set(),num=0
 while((await state()).clear.length<7){
 let s=await state()
 if(num++>100)throw Error(JSON.stringify(s))
 if(!seen.has(s.track)){console.log(width,'route',JSON.stringify(s));seen.add(s.track)}
 if(s.track===7)throw Error('No quest')
 if((run==='B'||run==='C')&&s.track===1&&!seen.has('spill')){
 seen.add('spill')
 await go(s.g,true)
 assert.equal((await state()).g.type,'lotus')
 await steer(1,0,true);await wait(350);await stop()
 assert.equal((await state()).g.type,'dew')
 await map();await choose('Resume');await ready()
 continue
 }
 let dest=s.g
 await go(dest,s.track===1)
 if((await state()).track===s.track&&dest.id===(await state()).g.id){
 await go({x:dest.x+7,z:dest.z},true)
 }
 if(!seen.has(dest.type)){await shot(dest.type);seen.add(dest.type)}
 }
 await wait(650);await shot('end')
 if(run==='B'||run==='C'){
 await map();await choose('Mirror Pond');await ready()
 await go({x:-87,z:3},true);await shot('spring')
 await map();await choose('Race again');await ready()
 await p.waitForFunction(()=>window.obs.track===2)
 await go((await state()).g)
 if(touch)await press('.vibecade-mobile-restart')
 else await p.keyboard.press('r')
 await wait(240);assert.equal((await state()).z,12)
 if(run==='C'){
 assert.equal((await state()).track,7)
 await map();await choose('Fireflies');await choose('Resume');await ready()
 await p.waitForFunction(()=>window.obs.track===8)
 for(let n=0;n<450;n++){
 const a=await state()
 if(a.g.type!=='firefly')break
 let u=a.g.x-a.x,v=a.g.z-a.z,d=Math.hypot(u,v)
 await steer(u/d,v/d,d>6);await wait(70)
 }
 await stop()
 assert.match((await state()).g.label,/Lantern hive/)
 await go({x:0,z:12});await shot('hive')
 }
 }
 if(!(await state()).shells.length)await go({x:29,z:24})
 await map();await shot('map')
 let a=await state();await wait(180);assert.equal(a.t,(await state()).t)
 console.log(width,'finish',JSON.stringify(a),await p.evaluate(()=>{let f=window.framesMs.sort((a,b)=>a-b);return [f.length,f.reduce((a,b)=>a+b,0)/f.length,f[Math.floor(.95*f.length)],f.at(-1)]}))
 await p.reload()
 if(touch){await press('.vibecade-mobile-play')}
 await ready();await p.waitForFunction(()=>window.obs)
 assert.equal((await state()).clear.length,7)
 await wait(1200);await shot('return')
 await p.close()
}
console.log(browser.version())
if(['controls','recovery','timing'].includes(run))await require('./'+run+'.cjs')(browser,'http://127.0.0.1:'+server.address().port+'/bloomwake/')
else for(let w of widths)await play(w)
assert.deepEqual(errors,[])
console.log('PASS')
}finally{await browser.close();server.close()}
})
