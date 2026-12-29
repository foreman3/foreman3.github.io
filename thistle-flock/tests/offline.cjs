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
        await p.fill('#game-search','Thistle & Flock')
        const card=p.locator('.game-section a.card:visible')
        assert.equal(await card.count(),1);assert.equal(await card.getAttribute('href'),'thistle-flock/')
        await card.tap()
      }else{
        await p.goto(base+'canopy-caper/')
        await p.click('#instruction-close')
        await p.click('.flyout-toggle')
        await p.click('#flyout-panel a[href="../thistle-flock/"]')
      }
      await p.waitForURL(base+'thistle-flock/')
      await p.locator('#instruction-close')[touch?'tap':'click']()
      await p.waitForSelector('body:not(.paused)')
      await p.waitForTimeout(300)
      await p.evaluate(()=>{
        window.times=[]
        requestAnimationFrame(function stamp(t){times.push(t);requestAnimationFrame(stamp)})
      })
      const c=await p.context().newCDPSession(p)
      await p.locator(touch?'.actions [data-key=Space]':'#levers [data-key=Space]')[touch?'tap':'click']()
      await p.waitForFunction(()=>document.querySelector('#line').textContent.includes('4 / 4'))
      if(touch){
        const b=await p.locator('.virtual-joystick').boundingBox()
        await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+118,y:b.y+63}]})
        await p.waitForTimeout(1375)
        await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b.x+63,y:b.y+8}]})
      }else {
        await p.keyboard.down('d');await p.waitForTimeout(1375);await p.keyboard.up('d');await p.keyboard.down('w')
      }
      await p.waitForFunction(()=>document.querySelector('#town').textContent==='Star Keep')
      await p.waitForTimeout(1150)
      if(touch)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await p.keyboard.up('w')
      await p.screenshot({path:path.join(__dirname,'../screenshots/runs/summit'+touch+'.png')})
      assert(await p.evaluate(()=>{
        const buffer=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(buffer)
        return Math.max(...buffer)>0
      }))
      assert.deepEqual(errors,[])
      console.log(await p.evaluate(()=>{
        let dt=times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b)
        const gl=document.querySelector('canvas').getContext('webgl2')
        return [dt.length,(times.at(-1)-times[0])/dt.length,dt[Math.floor(dt.length*.95)],dt.at(-1),gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]
      }))
      console.log('PASS offline',touch?'mobile filter + search':'desktop flyout','to Star Keep')
      // Additional busy-scene sample using a completed save, still fully offline.
      await p.evaluate(()=>{
        localStorage.croft1=JSON.stringify({region:8,visited:[0,8],banked:[4,5,6,6,5,7,0,0,8],beacons:[0,1],found:[0,1,2,3,4,5]})
      })
      await p.reload()
      if(touch)await p.tap('.vibecade-mobile-play')
      const click=sel=>p.locator(sel)[touch?'tap':'click']()
      await click(touch?'#orders':'#book');await click('#again')
      await click(touch?'.actions [data-key=KeyE]':'#levers [data-key=KeyE]')
      await p.evaluate(()=>{
        window.times=[]
        requestAnimationFrame(function stamp(t){times.push(t);requestAnimationFrame(stamp)})
      })
      if(touch){
        const b=await p.locator('.virtual-joystick').boundingBox()
        await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+63,y:b.y+8}]})
      }else await p.keyboard.down('w')
      await p.waitForFunction(()=>document.querySelector('#line').textContent.includes('8 / 8'),null,{timeout:8000})
      await p.waitForTimeout(1250)
      console.log('Night replay intervals',await p.evaluate(()=>{
        let dt=times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b)
        return [dt.length,(times.at(-1)-times[0])/dt.length,dt[Math.floor(dt.length*.95)],dt.at(-1)]
      }))
      assert.deepEqual(errors,[])
      await p.close()
    }
  }finally{await browser.close();server.close()}
})
