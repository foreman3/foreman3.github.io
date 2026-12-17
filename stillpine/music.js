// Instrumental arrangements of traditional / public-domain melodies.
// Each bar gives a guitar chord, then scale degrees and beat lengths.
// L is low G, 8 and 9 are high C and D. Each arrangement repeats once.
export const folk=[
  ['Amazing Grace',78,0,
    'C L1 12|C 3.5 1.5 32|C 23|C 11 L2|C L1 12|C 3.5 1.5 32|G 21 52|G 53|C 31 52|C 3.5 1.5 32|C 22 11|Am 11 62|F 61 12|C 3.5 1.5 32|G 23|C 13'],
  ['Oh! Susanna',106,2,
    'C 1.5 2.5 31 51 51|C 61 51 31 11|C 21 31 31 21|G 12 22|C 1.5 2.5 31 51 51|C 61 51 31 11|G 21 31 31 21|C 14|F 42 42|C 32 11 11|G 21 31 31 21|G 12 22|C 1.5 2.5 31 51 51|C 61 51 31 11|G 21 31 31 21|C 14'],
  ['Red River Valley',88,-3,
    'C L1 11 31 31|C 32 21 31|C 21 11 11 61|G 52 L2|C L1 11 31 31|C 32 21 31|G 51 51 41 31|G 24|C L1 11 31 31|C 32 51 61|F 51 41 41 31|F 42 62|C 51 41 31 11|C 32 21 31|G 21 11 21 L1|C 14'],
  ['When the Saints Go Marching In',103,0,
    'C 11 31 41 51|C 53 01|C 11 31 41 51|C 53 01|C 11 31 41 51|C 32 12|G 31 21 22|G 23 01|C 31 31 21 11|C 12 32|F 51 51 51 41|F 43 01|C 31 41 51 31|G 12 22|C 14'],
  ['Auld Lang Syne',82,-2,
    'C L1 11.5 2.5 11|C 31 22 11|C 31 51 61.5 6.5|F 62 51 31|C 11.5 2.5 11 31|G 22 11 21|Am 31 11 61.5 6.5|C 12 01 51|C 61.5 6.5 51 31|F 32 11 21|C 31 51 61.5 6.5|F 62 51 31|C 11.5 2.5 11 31|G 22 11 21|Am 31 11 61.5 6.5|C 14']
];
const chords={C:[48,52,55,60],G:[43,50,55,59],F:[41,48,53,57],Am:[45,52,57,60]};
const degree={L:55,1:60,2:62,3:64,4:65,5:67,6:69,7:71,8:72,9:74};
export function score(){
  const events=[];let time=0;
  for(const [title,bpm,capo,tune] of folk){
    const beat=60/bpm;
    for(let repeat=0;repeat<2;repeat++){
      for(const bar of tune.split('|')){
        const [name,...notes]=bar.split(' '),start=time;
        for(const token of notes){
          if(token[0]!=='0')events.push([time,degree[token[0]]+capo,.385,title]);
          time+=beat*Number(token.slice(1));
        }
        const chord=chords[name];
        for(let j=0;start+j*beat<time-.001;j++){
          const bass=j===0;
          events.push([start+beat*j,chord[bass?0:1]+capo,bass ? .21:.105,title]);
          if(!bass)for(let i=2;i<4;i++)events.push([start+beat*j+.018*(i-1),chord[i]+capo,.084,title]);
        }
      }
      time+=beat*1.5;
    }
    time+=1;
  }
  events.sort((a,b)=>a[0]-b[0]);
  return {events,time};
}

export function fireside(ctx,main){
  const cache=new Map(),music=ctx.createGain(),crackle=ctx.createGain();
  music.gain.value=crackle.gain.value=0;
  const echo=ctx.createDelay(),send=ctx.createGain();
  echo.delayTime.value=.122;send.gain.value=.13;
  music.connect(echo).connect(send).connect(main);
  music.connect(main);crackle.connect(main);
  // A short burst circulates through a damped delay line to simulate a
  // plucked string. Cache the resulting waveform for the other verses.
  function pluck(note){
    if(cache.has(note))return cache.get(note);
    const sr=ctx.sampleRate,freq=440*2**((note-69)/12);
    const n=Math.round(sr/freq-.5),buf=ctx.createBuffer(1,Math.floor(sr*2.3),sr),a=buf.getChannelData(0);
    for(let i=0;i<n;i++){
      const phase=i/n*Math.PI*2;
      a[i]=.36*Math.sin(phase)+.169*Math.sin(phase*2)+.11*Math.sin(phase*3)+.39*(Math.random()-.5);
    }
    for(let i=n;i<a.length;i++)a[i]=.497*(a[i-n]+(a[i-n-1]||0));
    for(let i=0;i<a.length;i++)a[i]*=Math.min(1,i/(sr*.004))*Math.exp(-i/(sr*1.4))*Math.min(1,(a.length-i)/1200);
    cache.set(note,buf);return buf;
  }
  const track=score();
  let index=0,next=0;
  function pick(now){
    if(next<now-.25)next=now;
    while(next<now+.18){
      const [time,note,volume]=track.events[index];
      const src=ctx.createBufferSource(),v=ctx.createGain();
      src.buffer=pluck(note);v.gain.value=volume;
      src.connect(v).connect(music);src.start(Math.max(now,next));
      index=(index+1)%track.events.length;
      next+=(track.events[index][0]-time)+(index?0:track.time);
    }
  }
  const sr=ctx.sampleRate,fire=ctx.createBuffer(1,Math.floor(sr*10),sr),a=fire.getChannelData(0);
  let rumble=0;
  for(let i=0;i<a.length;i++){
    rumble=rumble*.975+.022*(Math.random()-.5);
    a[i]=rumble+.014*(Math.random()-.5);
  }
  for(let j=0;j<137;j++){
    const at=Math.floor(Math.random()*(a.length-sr*.1)),amp=.028+.41*Math.random()**4,fall=sr*(.002+Math.random()*.018);
    for(let i=0;i<sr*.09;i++)a[at+i]+=amp*(Math.random()-.5)*Math.exp(-i/fall);
  }
  const src=ctx.createBufferSource();src.buffer=fire;src.loop=true;src.connect(crackle);src.start();
  return l=>{
    const now=ctx.currentTime;
    const outside=l&&!l.lower&&l.z<-6;
    const distance=!l||l.lower?100:outside?Math.hypot(l.x-2.16,l.z+11.55):Math.hypot(l.x,l.z+4.8);
    crackle.gain.setTargetAtTime(distance<10?Math.min(1.7,5/distance):0,now,.097);
    const audible=outside?Math.min(1.07,4/Math.hypot(l.x-4.22,l.z+13.81)):0;
    music.gain.setTargetAtTime(audible,now,.094);
    if(audible)pick(now);
  };
}
