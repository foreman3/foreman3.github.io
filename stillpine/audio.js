import {fireside} from './music.js';
export function ambience(){
  let ctx,main,wind,hiss,filter,room,steam,enabled=true;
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
    wind=noise(360);hiss=noise(3300);steam=noise(5100);
    filter=ctx.createOscillator();filter.frequency.value=.13;
    const mod=ctx.createGain();mod.gain.value=133;filter.connect(mod).connect(wind.tone);filter.start();
  }
  function sound(type){
    if(!ctx||!enabled)return;
    if(type==='sip'||type==='bite'||type==='steam'){
      const t=ctx.currentTime;
      steam.gain.cancelScheduledValues(t);
      steam.tone.value=type==='steam'?4600:type==='sip'?970:1780;
      steam.gain.setValueAtTime(.001,t);
      steam.gain.linearRampToValueAtTime(type==='steam' ? .29:.13,t+.22);
      steam.gain.exponentialRampToValueAtTime(.0001,t+(type==='steam'?3.3:.81));
      return;
    }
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
    if(s?.mode==='lodge'&&!room)room=fireside(ctx,main);
    if(room)room(s?.mode==='lodge'?s.lodge:null);
    if(!s||s.mode!=='lodge'){
      if(steam.gain.value>.001){steam.gain.cancelScheduledValues(t);steam.gain.setTargetAtTime(0,t,.03);}
    }
    if(s?.mode==='lodge'){
      wind.gain.setTargetAtTime(s.lodge.z<-6&&!s.lodge.lower ? .09:.009,t,.18);
      hiss.gain.setTargetAtTime(0,t,.06);return;
    }
    if(s?.mode==='tube'){
      const {r,speed,v,air,flash}=s.tube;
      wind.gain.setTargetAtTime(.075+speed*.011,t,.08);
      hiss.gain.setTargetAtTime(air?0:r.luge?speed*.005+Math.abs(v)*.023+flash*.34:.018*speed,t,.064);
      hiss.tone.setTargetAtTime(r.luge?2150+speed*38:1420,t,.07);return;
    }
    wind.gain.setTargetAtTime(!s?0:s.mode==='lift' ? .18:.086+s.speed*.009,t,.28);
    const scrape=s&&!s.air?Math.abs(s.skid)*s.snow.ice:0;
    hiss.gain.setTargetAtTime(s&&!s.air?s.speed*(.004+.007*Math.abs(s.steer)+.011*scrape):0,t,.09);
    if(s)hiss.tone.setTargetAtTime((s.board?1670:3250)*(1-.52*s.snow.powder)+s.snow.ice*1480+scrape*2650,t,.12);
  },toggle(){
    enabled=!enabled;if(main)main.gain.value=enabled ? .36:0;
    return enabled;
  }};
}
