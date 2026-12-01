/* Canyon Current — deterministic world and fixed-step rules. Agent Yoda. */
((root,factory)=>{const api=factory();if(typeof module==='object')module.exports=api;else root.Canyon=api;})(globalThis,()=>{
 'use strict';
 const W=720,H=840,PY=666;
 const levels=[
  {name:'First light',speed:145,width:462,bend:48,length:4400,gap:510,hull:5,fuel:85,burn:1.8,gateHP:2},
  {name:'Copper bends',speed:156,width:438,bend:62,length:4700,gap:475,hull:5,fuel:80,burn:1.95,gateHP:2},
  {name:'The narrows',speed:168,width:410,bend:77,length:5000,gap:440,hull:5,fuel:76,burn:2.1,gateHP:3},
  {name:'Mesa passage',speed:181,width:382,bend:89,length:5300,gap:405,hull:5,fuel:72,burn:2.25,gateHP:3},
  {name:'Crimson gorge',speed:196,width:352,bend:102,length:5600,gap:370,hull:4,fuel:68,burn:2.4,gateHP:4},
  {name:'Pilot’s proving',speed:221,width:306,bend:115,length:6000,gap:310,hull:3,fuel:57,burn:2.7,gateHP:5},
  {name:'The needle',speed:250,width:268,bend:126,length:6400,gap:260,hull:2,fuel:48,burn:3,gateHP:6}
 ];
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function river(z,cfg){return{center:360+Math.sin(z/790)*cfg.bend+Math.sin(z/357)*cfg.bend*.22,width:cfg.width+Math.sin(z/590)*24};}
 function create(level=1,bank=0){
  const cfg=levels[level-1],s={level,cfg,bank,score:bank,time:0,distance:0,x:river(0,cfg).center,vx:0,hull:cfg.hull,fuel:cfg.fuel,brake:3,shield:1.5,phase:'play',objects:[],bullets:[],events:[],cool:0,kills:0,refuels:0,damage:0,combo:0,shots:0};
  let id=0;
  for(let z=750;z<cfg.length-200;z+=cfg.gap){const r=river(z,cfg),i=id++;let type=level>=3&&i%4===2?'mine':'boat';s.objects.push({id,type,z,x:r.center+Math.sin(i*2.3)*r.width*.26,base:r.center+Math.sin(i*2.3)*r.width*.26,hp:1,moving:level>=2&&type==='boat'&&i%2===1,dead:false});}
  for(let z=1180;z<cfg.length-120;z+=1300){const r=river(z,cfg);s.objects=s.objects.filter(o=>Math.abs(o.z-z)>175);s.objects.push({id:id++,type:'gate',z,x:r.center,base:r.center,hp:cfg.gateHP,dead:false});}
  for(let baseZ=530;baseZ<cfg.length-180;baseZ+=1110){const gate=s.objects.find(o=>o.type==='gate'&&Math.abs(o.z-baseZ)<180),z=gate?gate.z+235:baseZ;if(z>cfg.length-100)continue;const r=river(z,cfg);s.objects=s.objects.filter(o=>o.type==='gate'||Math.abs(o.z-z)>135);s.objects.push({id:id++,type:'fuel',z,x:r.center+(id%2?-.2:.2)*r.width,base:r.center,hp:2,dead:false});}
  s.objects.sort((a,b)=>a.z-b.z);return s;
 }
 function event(s,type,x,z,text){s.events.push({type,x,z,text});if(s.events.length>50)s.events.shift();}
 function damage(s,why){if(s.phase!=='play'||s.shield>0)return false;s.hull--;s.damage++;s.combo=0;s.shield=1.7;s.x=river(s.distance,s.cfg).center;s.vx=0;event(s,'damage',s.x,s.distance,why);if(s.hull<=0)s.phase='lost';return true;}
 function tick(s,dt,input={}){
  if(s.phase!=='play')return;const cfg=s.cfg;s.time+=dt;s.shield=Math.max(0,s.shield-dt);s.cool-=dt;
  const braking=input.brake&&s.brake>0;s.brake=clamp(s.brake+(input.brake?-1:.43)*dt,0,3);s.distance+=cfg.speed*(braking?.55:1)*dt;s.fuel=Math.max(0,s.fuel-cfg.burn*dt);
  const direction=clamp(input.move||0,-1,1),desired=direction*355;s.vx+=(desired-s.vx)*Math.min(1,dt*16);s.x=clamp(s.x+s.vx*dt,20,W-20);
  if(input.fire&&s.cool<=0){s.bullets.push({x:s.x,z:s.distance+39});s.cool=.16;s.shots++;}
  const r=river(s.distance,cfg);if(Math.abs(s.x-r.center)>r.width/2-15)damage(s,'Bank strike');
  if(s.fuel<=0&&s.shield<=0){damage(s,'Dry tank');s.fuel=30;}
  for(const o of s.objects){if(o.dead)continue;if(o.moving)o.x=o.base+Math.sin(s.time*1.4+o.id)*28;
   for(const b of s.bullets){if(b.dead)continue;if(Math.abs(b.z-o.z)<24&&Math.abs(b.x-o.x)<(o.type==='fuel'?37:o.type==='gate'?49:29)){b.dead=true;o.hp--;event(s,'hit',o.x,o.z,'');if(o.hp<=0){o.dead=true;if(o.type==='fuel'){event(s,'fuelLost',o.x,o.z,'Fuel pontoon lost');}else{s.kills++;s.combo++;const gain=(o.type==='gate'?300:150)+Math.min(5,s.combo)*25;s.score+=gain;event(s,'burst',o.x,o.z,'+'+gain);}}}}
   if(o.dead)continue;
   if(Math.abs(o.z-s.distance)<(o.type==='gate'?24:34)){
    if(o.type==='fuel'){if(Math.abs(s.x-o.x)<51){o.dead=true;s.fuel=clamp(s.fuel+34,0,100);s.refuels++;s.score+=100;event(s,'refuel',o.x,o.z,'+34 FUEL');}}
    else if(o.type==='gate'||Math.abs(s.x-o.x)<(o.type==='mine'?34:37)){if(damage(s,o.type==='gate'?'Bridge gate':'Patrol contact')){o.dead=true;}}
   }
  }
  for(const b of s.bullets)b.z+=750*dt;
  s.bullets=s.bullets.filter(b=>!b.dead&&b.z-s.distance<900);
  if(s.phase==='play'&&s.distance>=cfg.length){s.phase='won';s.score+=s.hull*250+Math.floor(s.fuel)*5;event(s,'won',s.x,s.distance,'Passage complete');}
 }
 function advance(s,seconds,input){let remaining=Math.min(120,Math.max(0,seconds));while(remaining>0){const dt=Math.min(1/120,remaining);tick(s,dt,input);remaining-=dt;}}
 return{W,H,PY,levels,river,create,tick,advance,damage,clamp};
});
