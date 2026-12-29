export function engine(){
  let ctx,out,pad,muted=false,next=0,beat=0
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
      if(e==='chorus')for(let j=0;j<Math.min(8,s.home);j++){
        const f=notes[(s.region+j*2)%8]
        tone(f,1.4,.13,j*.15);tone(2*f,.8,.054,j*.15)
      }
      else if(e==='call'){tone(900,.24,.14,0,1470);tone(1410,.43,.1,.19,1047)}
      else if(e==='bark'){
        for(let n of [1,1.02,2,3,5]){tone(280*n,.17,.22/n,0,104*n);tone(333*n,.16,.17/n,.17,142*n)}
      }
      else if(e==='miss')tone(250,.48,.16,0,112)
      else if(e==='win')[0,2,3,5,7,5].forEach((k,i)=>tone(notes[k]*2,1.42,.15,i*.155))
      else if(e==='ring')for(let f of [1,2,2.72,4.18])tone(notes[s.home%8]*f,1.38,.14/f)
      else tone(notes[[5,0,3][Number(e.at(-1))]||4],1.44,.18)
    }
  }
  return {play,pause,update,toggle(){muted=!muted;muted?pause():play();return muted}}
}
