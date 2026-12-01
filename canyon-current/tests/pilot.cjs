const C=require('../engine.js');
function plan(s,{error=0}={}){
 const upcoming=s.objects.filter(o=>!o.dead&&o.z>s.distance-20&&o.z<s.distance+660).sort((a,b)=>a.z-b.z),o=upcoming[0],r=C.river(s.distance+80,s.cfg);
 let target=o?o.x:r.center;
 if(o?.moving)target=o.base+Math.sin((s.time+Math.max(0,o.z-s.distance)/750)*1.4+o.id)*28;
 target+=Math.sin(s.time*2.7)*error;
 const now=C.river(s.distance,s.cfg);target=C.clamp(target,now.center-now.width/2+37,now.center+now.width/2-37);
 const delta=target-s.x,move=Math.abs(delta)<4?0:Math.sign(delta)*Math.min(1,Math.abs(delta)/32);
 const fuelInLine=s.objects.some(a=>!a.dead&&a.type==='fuel'&&a.z>s.distance&&a.z<s.distance+710&&Math.abs(a.x-s.x)<45);
 return{move,fire:!!o&&o.type!=='fuel'&&!fuelInLine,brake:!!o&&o.type==='gate'&&o.z-s.distance<270};
}
function run(level,opts={}){const s=C.create(level);let steps=0;while(s.phase==='play'&&steps++<3000){C.advance(s,opts.reaction||.08,plan(s,opts));s.events.length=0;}return{level,phase:s.phase,time:+s.time.toFixed(2),damage:s.damage,hull:s.hull,fuel:+s.fuel.toFixed(1),refuels:s.refuels,kills:s.kills,shots:s.shots};}
module.exports={plan,run};if(require.main===module)for(let l=1;l<=7;l++)console.log(run(l));
