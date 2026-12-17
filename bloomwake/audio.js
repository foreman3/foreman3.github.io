const notes=[196,247,294,330,392,494,587,659,784,988,1175,1319]
export function music(){
 let ctx,buzz,vol,beat=0,last=0,muted=false
 function play(){
 if(!window.AudioContext||muted)return
 if(!ctx){
 ctx=new AudioContext()
 buzz=ctx.createOscillator();buzz.type='triangle'
 vol=ctx.createGain();vol.gain.value=.012
 buzz.connect(vol).connect(ctx.destination);buzz.start()
 }
 ctx.resume()
 }
 function pluck(i,delay=0,level=.07){
 const a=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime+delay
 a.frequency.value=notes[i%notes.length]
 g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+.018);g.gain.exponentialRampToValueAtTime(.0001,now+1.05)
 a.connect(g).connect(ctx.destination);a.start(now);a.stop(now+1.1)
 }
 return {play,pause(){ctx?.suspend()},toggle(){muted=!muted;if(muted)this.pause();else play();return muted},
 update(s){
 if(!ctx||muted)return
 buzz.frequency.setTargetAtTime(92+Math.hypot(s.vx,s.vz)*3,ctx.currentTime,.06)
 if(last!==s.event){last=s.event;pluck(s.note||0);if(s.note>=4){pluck(s.note+2,.1);pluck(s.note+3,.21)}}
 if(s.t>beat){
 beat=s.t+(s.night?.76:.56)
 let i=[0,4,3,2,1,2,4,6,5,2,3,4,0,2,1,3][Math.floor(s.t*1.8)%16]
 pluck(i,0,.024)
 if(s.clear.includes(3))pluck(i+3,.28,.013)
 }
 }}
}
