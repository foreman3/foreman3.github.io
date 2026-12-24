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
        await p.fill('#game-search','Brass Below')
        const card=p.locator('.game-section a.card:visible')
        assert.equal(await card.count(),1);assert.equal(await card.getAttribute('href'),'brass-below/')
        await card.tap()
      }else{
        await p.goto(base+'canopy-caper/')
        await p.click('#instruction-close')
        await p.click('.flyout-toggle')
        await p.click('#flyout-panel a[href="../brass-below/"]')
      }
      await p.waitForURL(base+'brass-below/')
      await p.locator('#instruction-close')[touch?'tap':'click']()
      await p.waitForSelector('body:not(.paused)')
      await p.waitForTimeout(300)
      await p.evaluate(()=>{
        window.times=[]
        requestAnimationFrame(function stamp(t){times.push(t);requestAnimationFrame(stamp)})
      })
      const c=await p.context().newCDPSession(p)
      if(touch){
        const b=await p.locator('.virtual-joystick').boundingBox()
        await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+63,y:b.y+118}]})
      }else await p.keyboard.down('s')
      await p.waitForFunction(()=>document.querySelector('#town').textContent==='The Sleeping Sea')
      await p.waitForTimeout(1150)
      if(touch)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await p.keyboard.up('s')
      await p.screenshot({path:path.join(__dirname,'../screenshots/runs/abyss'+touch+'.png')})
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
      console.log('PASS offline',touch?'mobile filter + search':'desktop flyout','to The Sleeping Sea')
      await p.close()
    }
  }finally{await browser.close();server.close()}
})
