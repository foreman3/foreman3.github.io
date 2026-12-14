export function ambience(){
  let ctx,main,wind,hiss,filter,enabled=true;
  function start(){
    if(!window.AudioContext)return;
    if(ctx){ctx.resume().catch(()=>{});return;}
    ctx=new AudioContext();main=ctx.createGain();main.gain.value=enabled ? .36:0;main.connect(ctx.destination);
    const data=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),a=data.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    function noise(hz){
      const src=ctx.createBufferSource(),gain=ctx.createGain(),tone=ctx.createBiquadFilter();
      src.buffer=data;src.loop=true;tone.frequency.value=hz;gain.gain.value=0;
      src.connect(tone).connect(gain).connect(main);src.start();
      return {gain:gain.gain,tone:tone.frequency};
    }
    wind=noise(360);hiss=noise(3300);
    filter=ctx.createOscillator();filter.frequency.value=.13;
    const mod=ctx.createGain();mod.gain.value=133;filter.connect(mod).connect(wind.tone);filter.start();
  }
  function sound(type){
    if(!ctx||!enabled)return;
    const freq={bell:[660,988,1320],soft:[528],land:[100],jump:[238],thud:[74]}[type];
    if(!freq)return;
    freq.forEach((f,k)=>{
      const a=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+k*.13;
      a.frequency.setValueAtTime(f,t);v.gain.setValueAtTime(f>300 ? .086:.32,t);
      if(f<300)a.frequency.exponentialRampToValueAtTime(34,t+.19);
      v.gain.exponentialRampToValueAtTime(.0001,t+(f>300?1.5:.27));a.connect(v).connect(main);a.start(t);a.stop(t+1.6);
    });
  }
  return {start,sound,update(s){
    if(!ctx)return;
    const t=ctx.currentTime;
    wind.gain.setTargetAtTime(!s?0:s.mode==='lift' ? .18:.086+s.speed*.009,t,.28);
    const scrape=s&&!s.air?Math.abs(s.skid)*s.snow.ice:0;
    hiss.gain.setTargetAtTime(s&&!s.air?s.speed*(.004+.007*Math.abs(s.steer)+.011*scrape):0,t,.09);
    if(s)hiss.tone.setTargetAtTime((s.board?1670:3250)*(1-.52*s.snow.powder)+s.snow.ice*1480+scrape*2650,t,.12);
  },toggle(){
    enabled=!enabled;if(main)main.gain.value=enabled ? .36:0;
    return enabled;
  }};
}
