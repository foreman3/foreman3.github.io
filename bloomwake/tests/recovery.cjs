const assert=require('node:assert/strict')
module.exports=async function(browser,url){
 for(let mode of ['corrupt','deny','missing sky','no WebGL']){
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 p.setDefaultTimeout(6000)
 await p.addInitScript(mode=>{
 if(mode==='deny')Object.defineProperty(window,'localStorage',{get(){throw new Error('Denied')}})
 if(mode==='corrupt')localStorage.bloomwake1='{{'
 if(mode==='no WebGL'){
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(name,...args){return name.startsWith('webgl')?null:get.call(this,name,...args)}
 }
 },mode)
 if(mode==='missing sky')await p.route('**/meadow.webp',route=>route.abort())
 await p.goto(url)
 if(mode==='no WebGL'){
 await p.waitForFunction(()=>document.getElementById('load').innerText.includes('WebGL'))
 }else{
 await p.click('#instruction-close')
 await p.keyboard.down('ArrowUp')
 await p.waitForFunction(()=>window.obs?.msg.includes('Bloom'))
 await p.keyboard.up('ArrowUp')
 await p.click('#chart')
 if(mode==='deny')assert.match(await p.locator('#paths').innerText(),/Storage unavailable/)
 else assert.equal(await p.evaluate(()=>JSON.parse(localStorage.bloomwake1).done.length),1)
 for(let i=0;i<4;i++){
 await p.getByText('Resume',{exact:true}).click()
 await p.click('#restart-button')
 await p.waitForFunction(()=>window.obs?.z===12)
 await p.click('#chart')
 }
 await p.getByText('New garden',{exact:true}).click()
 await p.getByText('Keep garden',{exact:true}).click()
 await p.getByText('New garden',{exact:true}).click()
 await p.getByText('Erase and start',{exact:true}).click()
 if(mode!=='deny')assert.equal(await p.evaluate(()=>JSON.parse(localStorage.bloomwake1).done.length),0)
 }
 await p.close()
 console.log('PASS',mode)
 }
}
