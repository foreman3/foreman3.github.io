export function sound(){
  let ctx,master,motor,volume,spray,gain,enabled=true;
  function unlock(){
    if(!ctx && window.AudioContext){
      ctx=new AudioContext();
      master=ctx.createGain();master.connect(ctx.destination);master.gain.value=enabled ? .27:0;
      motor=ctx.createOscillator();motor.type='sawtooth';
      volume=ctx.createGain();volume.gain.value=0;
      const filter=ctx.createBiquadFilter();filter.frequency.value=385;
      motor.connect(filter).connect(volume).connect(master);motor.start();
      const wave=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const data=wave.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      spray=ctx.createBufferSource();spray.buffer=wave;spray.loop=true;
      gain=ctx.createGain();gain.gain.value=0;
      const water=ctx.createBiquadFilter();water.frequency.value=2100;
      spray.connect(water).connect(gain).connect(master);spray.start();
    }
    ctx?.resume().catch(()=>{});
  }
  function engine(p){
    if(!ctx)return;
    const now=ctx.currentTime;
    const power=p?p.speed/40:0;
    motor.frequency.setTargetAtTime(49+power*127+(p?.air?30:0),now,.06);
    volume.gain.setTargetAtTime(p?.finish||!p?0:.065+.16*power,now,.03);
    gain.gain.setTargetAtTime(power*(p?.air ? .09:.3),now,.05);
  }
  function fx(type){
    if(!ctx||!enabled)return;
    const tones={start:[440],go:[880],hit:[110],jump:[520],good:[740,990],splash:[170],lap:[590,748,882],win:[440,660,880,1108,1320],jet:[220]};
    (tones[type]||[]).forEach((freq,i)=>{
      const a=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.11;
      a.type=type==='hit'?'sawtooth':'sine';
      a.frequency.setValueAtTime(freq,t);
      a.frequency.exponentialRampToValueAtTime(type==='jet'||type==='jump'?freq*2:type==='hit'?24:freq,t+.2);
      a.connect(v).connect(master);v.gain.setValueAtTime(.46,t);v.gain.exponentialRampToValueAtTime(.001,t+.32);
      a.start(t);a.stop(t+.33);
    });
  }
  return {unlock,engine,fx,toggle(){
    enabled=!enabled;if(ctx)master.gain.value=enabled ? .27:0;
    return enabled;
  }};
}
