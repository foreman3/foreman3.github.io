// Run on a registered build. Serve the exact bytes in the checkout.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..'),server=http.createServer((req,res)=>{
  let file=path.resolve(root,'.'+req.url.split('?')[0])
  if(file!==root&&!file.startsWith(root+path.sep))return res.writeHead(403).end()
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html')
  res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.html':'text/html','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'})[path.extname(file)]||'application/octet-stream')
  fs.readFile(file,(err,data)=>err?res.writeHead(404).end():res.end(data))
})
server.listen(0,'127.0.0.1',async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(let touch of [true,false]){
      let p=await browser.newPage({viewport:touch?{width:740,height:390}:{width:1440,height:900},hasTouch:touch,isMobile:touch})
      const base='http://127.0.0.1:'+server.address().port+'/',errors=[]
      await p.addInitScript(()=>{
        const connect=AudioNode.prototype.connect
        AudioNode.prototype.connect=function(node,...args){
          if(node===this.context.destination){
            window.meter??=this.context.createAnalyser()
            connect.call(this,window.meter)
          }
          return connect.call(this,node,...args)
        }
      })
      await p.goto(base)
      await p.waitForFunction(()=>document.querySelector('#offline-status').textContent.includes('games ready offline'))
      p.on('pageerror',e=>errors.push(e.message))
      p.on('requestfailed',q=>{if(q.url().startsWith(base))errors.push(q.url())})
      await p.context().setOffline(true)
      if(touch){
        await p.tap('[data-filter="n64"]')
        await p.fill('#game-search','Mooncoil')
        const card=p.locator('.game-section a.card:visible')
        assert.equal(await card.count(),1);assert.equal(await card.getAttribute('href'),'mooncoil/')
        await card.tap()
      }else{
        await p.goto(base+'canopy-caper/')
        await p.click('#instruction-close')
        await p.click('.flyout-toggle')
        await p.click('#flyout-panel a[href="../mooncoil/"]')
      }
      await p.waitForURL(base+'mooncoil/')
      await p.locator('#instruction-close')[touch?'tap':'click']()
      await p.waitForSelector('body:not(.paused)')
      await p.waitForTimeout(300)
      await p.evaluate(()=>{
        window.times=[];window.gaps=[]
        new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.duration>60)gaps.push(['longtask',Math.round(e.startTime),e.duration])}).observe({type:'longtask'})
        requestAnimationFrame(function stamp(t){if(times.length&&t-times.at(-1)>49)gaps.push([times.length,Math.round(t),Math.round(t-times.at(-1)),document.body.className,document.querySelector('#town').textContent,document.querySelector('#cue').textContent,document.querySelector('#depth').textContent,document.querySelector('.actions button').textContent])
          times.push(t);requestAnimationFrame(stamp)})
      })


      const click=sel=>p.locator(sel)[touch?'tap':'click']()
      const fire=touch?'.actions [data-key=Space]':'#levers [data-key=Space]'
      const wait=()=>p.waitForFunction(()=>[...document.querySelectorAll('[data-key=Space]')].every(b=>b.textContent==='Fire'&&!b.disabled))
      async function shot(x,y){
        const b=await p.locator('canvas').boundingBox()
        const range=Math.hypot(22.5,17.2),sin=22.5/range,cos=17.2/range
        const depth=range*Math.max(1.069,1.35*b.height/b.width)+cos*y-sin*.55
        const k=b.height/2/Math.tan(Math.PI/9)/depth
        const args=[b.x+b.width/2+x*k,b.y+b.height/2-(sin*y+cos*.55)*k]
        if(touch)await p.touchscreen.tap(...args)
        else await p.mouse.click(...args)
        await p.waitForTimeout(145)
      }
      const stats=()=>p.evaluate(()=>{
        const dt=times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b)
        const gl=document.querySelector('canvas').getContext('webgl2')
        return [dt.length,(times.at(-1)-times[0])/dt.length,dt[Math.floor(dt.length*.95)],dt.at(-1),gaps,gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]
      })
      await click(fire)
      await p.waitForFunction(()=>document.querySelector('#line').textContent.includes('100 pts'))
      await wait()
      for(const x of [-5,5]){
        await shot(x,3.8);await wait()
      }
      await shot(0,8)
      await click('#site2')
      await p.waitForFunction(()=>document.querySelector('#town').textContent==='River Song')
      await p.waitForTimeout(350)
      await shot(-5,1)
      await wait()
      assert(await p.evaluate(()=>{
        let a=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(a)
        return a.some(x=>Math.abs(x)>.0001)&&JSON.parse(localStorage.mooncoil1).hp[0]===0
      }))
      console.log('Offline Cloud Steps → River Song',touch,await stats())
      await p.evaluate(()=>{times=[];gaps=[]})
      for(let i of [1,2,0,1,2,0]){
        await click(touch?'#orders':'#book')
        await click('#site'+i)
        await p.waitForTimeout(500)
      }
      console.log('Six offline court changes',touch,await stats())
      await p.evaluate(()=>{
        localStorage.mooncoil1=JSON.stringify({region:7,done:[0,1,2,3,4,5,6,7,8],scales:[1,2,3,4]})
      })
      await p.reload()
      if(touch)await click('.vibecade-mobile-play')
      await p.waitForSelector('body:not(.paused)')
      await p.waitForTimeout(450)
      await p.evaluate(()=>{
        window.times=[];window.gaps=[]
        new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.duration>60)gaps.push(['longtask',Math.round(e.startTime),e.duration])}).observe({type:'longtask'})
        requestAnimationFrame(function stamp(t){if(times.length&&t-times.at(-1)>49)gaps.push([times.length,Math.round(t),Math.round(t-times.at(-1)),document.body.className,document.querySelector('#town').textContent,document.querySelector('#cue').textContent,document.querySelector('#depth').textContent,document.querySelector('.actions button').textContent])
          times.push(t);requestAnimationFrame(stamp)})
      })
      for(let j=0;j<4;j++){
        await shot(j%2?6:-6,4)
        await click(fire)
        await wait()
        await click(touch?'.vibecade-mobile-restart':'#restart-button')
      }
      const sample=await stats()
      await p.screenshot({path:path.join(__dirname,'../screenshots/runs/offline'+touch+'.jpg')})
      assert.equal(await p.locator('#town').textContent(),'Dragon Crown')
      assert.deepEqual(errors,[])
      console.log('Offline summit',touch,sample)
      await p.close()
    }
  }finally{await browser.close();server.close()}
})
