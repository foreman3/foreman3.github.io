export function engine(){
 let ctx,master,noise,muted=false,beat=0,tick=0,prev=-1
 function play(){
 if(!window.AudioContext||muted)return
 if(!ctx){
 ctx=new AudioContext()
 master=ctx.createGain();master.gain.value=.44;master.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate)
 let a=noise.getChannelData(0),z=0
 for(let i=0;i<a.length;i++)a[i]=z=z*.86+.14*(Math.random()*2-1)
 }
 if(ctx.state==='suspended')ctx.resume()
 }
 function note(f,volume,dur,delay=0,type='sine',bend=1){
 let o=f?ctx.createOscillator():ctx.createBufferSource(),env=ctx.createGain(),t=ctx.currentTime+delay
 if(f){o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*bend,t+dur*.46)}
 else o.buffer=noise
 env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(volume,t+.018)
 env.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(env);env.connect(master);o.start(t);o.stop(t+dur)
 }
 function update(s){
 if(!ctx||muted){s.events.length=0;return}
 const t=ctx.currentTime
 if(t>tick&&s.v>1){note(0,.37,.18);note(111,.088,.17,0,'sine',.49);tick=t+Math.max(.092,3.8/s.v)}
 if(t>beat){
 const root=[146.83,174.61,130.81,164.81][s.sector],j=Math.floor(t*2)%16
 let tune=[1,1.5,2,2.25,2.5,2,1.5,3,2.5,2.25,2,1.5,1.33,1.5,2,1.5]
 note(root*tune[j],.052,1,0,'triangle')
 if(j%4===0)note(root*.5,.11,1.7)
 beat=t+.49
 }
 for(let id of s.events.splice(0)){
 if(id==='whistle'){
 if(t-prev<.14)continue
 prev=t
 for(let f of [372,466,560])note(f,.13,1.17,0,'triangle',1.061)
 note(0,.17,.19)
 }else{
 const line={miss:[392,294],bell:[880,1320],win:[440,554,659,880],final:[440,554,659,880,1108,988,1320,1760]}[id]
 line.forEach((f,i)=>note(f,.15,1.12,i*.122))
 }
 }
 }
 return {play,update,pause:()=>ctx?.suspend(),toggle(){muted=!muted;if(muted)ctx?.suspend();else play();return muted}}
}
