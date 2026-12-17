const assert=require('node:assert/strict')
module.exports=async function(browser,url){
 for(let width of [1440,667]){
 const touch=width===667,height=touch?375:900
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
 p.on('pageerror',e=>{throw e})
 await p.addInitScript(()=>{
 const connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(node,...args){
 if(node===this.context.destination){
 if(!window.meter)window.meter=this.context.createAnalyser()
 connect.call(this,window.meter)
 }
 return connect.call(this,node,...args)
 }
 })
 await p.goto(url)
 await p.waitForSelector('#instruction-close')
 assert(!await p.evaluate(()=>window.meter))
 await p.locator('#instruction-close')[touch?'tap':'click']()
 await p.waitForFunction(()=>window.obs?.t>.8)
 const audio=await p.evaluate(()=>{
 const a=new Float32Array(meter.fftSize)
 meter.getFloatTimeDomainData(a)
 return Math.max(...a)
 })
 assert(audio>0)
 console.log(width,'audio peak',audio,'GPU',await p.evaluate(()=>{
 const gl=document.querySelector('canvas').getContext('webgl2')
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'masked'
 }))
 const c=await p.context().newCDPSession(p),b=await p.locator('.virtual-joystick').boundingBox()
 const travel=async (x,z)=>{
 if(touch){
 let r=await p.locator('#rush').boundingBox()
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+63+x*35,y:b.y+63+z*35,id:1},{x:r.x+30,y:r.y+25,id:2}]})
 }else{
 await p.keyboard.down('Space')
 if(x)await p.keyboard.down(x<0?'a':'d')
 if(z)await p.keyboard.down(z<0?'w':'s')
 }
 await p.waitForTimeout(4850)
 if(touch)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else for(let k of ['w','a','s','d','Space'])await p.keyboard.up(k)
 }
 await p.evaluate(()=>window.framesMs.length=0)
 await travel(-1,-1)
 console.log(await p.locator('#region').innerText())
 await travel(1,0)
 console.log(width,'frames, mean, p95, max',await p.evaluate(()=>{let f=window.framesMs.sort((a,b)=>a-b);return [f.length,f.reduce((a,b)=>a+b,0)/f.length,f[Math.floor(.95*f.length)],f.at(-1)]}))
 if(touch)await p.tap('#map')
 else await p.keyboard.press('m')
 await p.waitForFunction(()=>meter.context.state==='suspended')
 await p.close()
 }
}
