export function engine(){
  let ctx,out,motor,muted=false,next=0,beat=0
  const notes=[146.83,164.81,196,220,246.94,293.66,329.63,392]
  function tone(f,d=.4,g=.09,delay=0,end=f){
    const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay
    osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+d)
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(g,t+.022);amp.gain.exponentialRampToValueAtTime(.0001,t+d)
    osc.connect(amp).connect(out);osc.start(t);osc.stop(t+d+.02)
  }
  function play(){
    if(muted||!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext();out=ctx.createGain();out.gain.value=.56;out.connect(ctx.destination)
      motor=ctx.createOscillator();let vol=ctx.createGain();vol.gain.value=.056;motor.frequency.value=56;motor.type='triangle'
      motor.connect(vol).connect(out);motor.start()
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function pause(){ctx?.suspend().catch(()=>{})}
  function update(s){
    const queue=s.events.splice(0)
    if(!ctx||muted)return
    motor.frequency.setTargetAtTime(52+Math.hypot(s.vx,s.vy)*3,ctx.currentTime,.09)
    if(next<ctx.currentTime){
      next=ctx.currentTime+.8
      tone(notes[[0,2,4,1,3,4,2,5][beat++%8]]/(s.region>=3?4:2),2.7,.051)
      if(s.done.length>0)tone(notes[s.done[beat%s.done.length]],2,.033,.39)
    }
    for(const e of queue){
      if(e==='pulse'){tone(980,1,.12,0,766);tone(980,.72,.035,.27,766)}
      else if(e==='hook'){tone(155,.21,.3,0,63);tone(550,.2,.17,.067)}
      else if(e==='low')tone(180,.45,.22,0,71)
      else if(e==='win'){tone(118,4,.39,0,365);tone(311,4,.19,1,70);notes.forEach((f,i)=>tone(f,2,.19,i*.18))}
      else if(e==='ring')for(let f of [1,2,2.72,4.18])tone(notes[s.last??5]*f,3,.24/f)
      else tone(notes[Number(e.at(-1))||0],1.5,.16)
    }
  }
  return {play,pause,update,toggle(){muted=!muted;muted?pause():play();return muted}}
}
