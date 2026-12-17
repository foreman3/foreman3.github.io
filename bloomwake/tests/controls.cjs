module.exports=async function(browser,url){
 const assert=require('node:assert/strict')
 for(let [width,height] of [[667,375],[740,390],[844,390],[1440,900]]){
 const touch=width<1000,p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width,height}})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>{throw e})
 if(width===667)await p.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.reject(new Error('refused'))})
 if(width===740)await p.addInitScript(()=>{
 let match=window.matchMedia
 window.matchMedia=q=>{let r=match(q);if(q.includes('display-mode: fullscreen'))Object.defineProperty(r,'matches',{value:true});return r}
 })
 await p.goto(url)
 const state=()=>p.evaluate(()=>window.obs),press=q=>p.locator(q)[touch?'tap':'click'](),wait=ms=>p.waitForTimeout(ms)
 await p.waitForSelector('#instruction-close')
 await p.keyboard.press('w');await wait(100);assert(!await state())
 await press('#instruction-close');await p.waitForFunction(()=>window.obs)
 if(touch){
 const c=await p.context().newCDPSession(p)
 const send=(type,...pts)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
 const mid=async q=>{let b=await p.locator(q).boundingBox();return [b.x+b.width/2,b.y+b.height/2]}
 const [x,y]=await mid('.virtual-joystick'),b=await p.locator('canvas').boundingBox()
 assert(b.x>=x+63&&b.x+b.width<=(await mid('#rush'))[0]-50)
 assert.equal(await p.locator('html').getAttribute('data-mobile-fullscreen'),width===667?'ready':'entered')
 await send('Start',[x,y-37]);await wait(260);assert((await state()).z<11)
 await send('Move',[x+32,y-32]);await wait(260);assert((await state()).x>1)
 await send('Move',[x,y]);await wait(440)
 let before=await state();await wait(240);assert(Math.abs((await state()).x-before.x)<.15)
 await send('Cancel')
 assert(await p.evaluate(()=>!document.querySelector('.virtual-joystick').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))))
 await press('.vibecade-mobile-options');await press('.vibecade-control-toggle')
 if(await p.locator('.vibecade-options-close').isVisible())await press('.vibecade-options-close')
 await press('.vibecade-mobile-restart')
 await send('Start',await mid('[data-direction="left"]'),await mid('[data-direction="down"]'))
 await wait(450);await send('End')
 assert((await state()).x<-1&&(await state()).z>13)
 await p.setViewportSize({width:390,height:844});await wait(300)
 const portrait=await p.locator('canvas').boundingBox()
 assert((await mid('#rush'))[1]>portrait.height)
 await p.setViewportSize({width,height});await wait(300);await press('#map')
 await p.waitForSelector('#atlas[open]');await press('#paths button:first-child')
 await p.reload();await press('.vibecade-mobile-instructions');await press('#instruction-close')
 await p.waitForFunction(()=>window.obs)
 assert(await p.locator('[data-direction="left"]').isVisible())
 }else{
 await p.keyboard.down('ArrowUp');await wait(700);await p.keyboard.up('ArrowUp')
 assert((await state()).z<10)
 await p.keyboard.press('m');assert.equal(await p.locator('#sound').innerText(),'Sound off')
 await p.keyboard.press('r');await wait(150);assert.equal((await state()).z,12)
 await press('#help-button');let t=(await state()).t;await wait(300);assert.equal(t,(await state()).t)
 await press('#instruction-close')
 await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.waitForSelector('#instruction-modal[open]')
 await press('#instruction-close');await p.reload();await p.waitForFunction(()=>window.obs)
 }
 await p.close();console.log('PASS controls',width)
 }
}
