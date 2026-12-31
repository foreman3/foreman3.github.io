export function engine(){
  let ctx,out,pad,muted=false,next=0,beat=0
  const notes=[164.81,174.61,220,246.94,261.63,329.63,349.23,440]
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
      pad=ctx.createOscillator();let vol=ctx.createGain();vol.gain.value=.023;pad.frequency.value=56;pad.type='triangle'
      pad.connect(vol).connect(out);pad.start()
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function pause(){ctx?.suspend().catch(()=>{})}
  function update(s){
    const queue=s.events.splice(0)
    if(!ctx||muted)return
    pad.frequency.setTargetAtTime(notes[s.region%5]/2,ctx.currentTime,.09)
    if(next<ctx.currentTime){
      next=ctx.currentTime+.8
      tone(notes[[0,2,4,1,3,4,2,5][beat++%8]]/(s.region>=3?4:2),2.7,.051)
      if(s.done.length>0)tone(notes[s.done[beat%s.done.length]%8],2,.033,.39)
    }
    for(const e of queue){
      if(e==='scale'||e==='open')for(let j=0;j<5;j++)tone(notes[j+2]*(e==='scale'?3:2),1.3,.12,.07*j)
      else if(e==='launch'||e==='flare'){tone(170,.25,.27,0,e==='flare'?1200:480);tone(87,.19,.27,0,64)}
      else if(e==='wall'||e==='catch')tone(140,.12,.14,0,68)
      else if(e==='miss')tone(250,.48,.16,0,112)
      else if(e==='win')[0,2,3,5,7,5].forEach((k,i)=>tone(notes[k]*2,1.42,.15,i*.155))
      else if(e.startsWith('hit')||e==='crack')for(let f of [1,2,2.72,4.18])tone(notes[(s.region+(+e.at(-1)||0))%8]*f,1.38,.14/f)
      else tone(1174,.5,.11,0,1840)
    }
  }
  return {play,pause,update,toggle(){muted=!muted;muted?pause():play();return muted}}
}
