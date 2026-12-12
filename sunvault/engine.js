/* Sunvault simulation · Agent Yoda · no network dependencies. */
(function(root){'use strict';
const levels=[
 {name:'Morning terraces',coins:12,enemies:1,speed:56,time:100,hearts:5,bursts:3},
 {name:'Over the harbor',coins:16,enemies:2,speed:64,time:100,hearts:5,bursts:3},
 {name:'The high arcade',coins:20,enemies:3,speed:72,time:105,hearts:5,bursts:3},
 {name:'Windward roofs',coins:24,enemies:4,speed:80,time:110,hearts:5,bursts:3},
 {name:'Sunset treasury',coins:28,enemies:5,speed:90,time:115,hearts:4,bursts:3},
 {name:'Master of the air',coins:30,enemies:6,speed:130,time:67,hearts:2,bursts:2},
 {name:'The perfect flight',coins:32,enemies:7,speed:145,time:47,hearts:1,bursts:1}
];
// Rows are listed from the quay up. The gaps define different climbing lines.
const terraces = [
  [[65,220,515,220],[290,220],[55,220,525,220],[285,230]],
  [[140,230,570,170],[30,180,390,180],[225,200,570,180],[45,235]],
  [[35,180,580,180],[185,180,440,180],[325,150],[65,190,545,190]],
  [[90,165,370,210],[215,175,575,180],[65,165,420,165],[265,160,600,150]],
  [[65,220,515,220],[295,210],[85,180,535,180],[310,180]],
  [[45,170,320,160,590,170],[170,145,480,145],[60,160,335,130,580,160],[215,140,445,140]],
  [[145,170,485,170],[25,130,340,120,645,130],[155,130,515,130],[335,130]]
];
const roofs = terraces.map(rows => {
  const ledges = [{x:0,y:650,w:800}];
  rows.forEach((row,i) => {
    for(let j=0;j<row.length;j+=2) ledges.push({x:row[j],y:520-i*120,w:row[j+1]});
  });
  return ledges;
});
// A single held jump to the right traces the first arc. Steer back and
// jump again to follow the upper arc without ever touching a roof.
const routes = [
  [[450,525],[530,463],[621,473],[585,360],[500,298],[407,313],
   [266,178],[190,158],[93,210],[114,447],[195,610],[286,610]],
  [[292,506],[207,458],[124,472],[76,344],[167,275],[254,280],
   [351,205],[252,114],[136,108],[476,342],[562,240],[684,222],
   [699,465],[610,464],[565,611],[655,611]],
  [[90,610],[185,610],[262,610],[535,610],[616,610],[706,610],
   [57,460],[150,436],[243,460],[550,460],[643,436],[736,460],
   [313,321],[400,288],[487,321],[101,110],[207,100],[400,172],[590,100],[692,110]],
  [[70,610],[151,610],[235,610],[560,610],[645,610],[730,610],
   [75,476],[170,455],[270,474],[396,460],[479,435],[564,466],
   [278,343],[365,327],[450,349],[580,328],[658,300],[735,343],
   [79,211],[171,194],[315,104],[405,119],[570,145],[680,102]]
];
function create(level=1,bank=0){
  level=Math.max(1,Math.min(7,level));
  const cfg={...levels[level-1]}, coins=[];
  for(let id=0;id<cfg.coins;id++){
    const n=(id*13)%32;
    const [x,y]=routes[level-1]?.[id] ?? [85+n%8*90,[610,465,338,110][Math.floor(n/8)]-(n>=8&&(n%8+level)%4<2?12:0)];
    const wave=level===6&&y<600 ? Math.round(29*Math.sin((x-85)/90*Math.PI/3)) : 0;
    coins.push({x,y:y+wave,taken:false,id});
  }
  return {
    level,cfg,bank,score:bank,phase:'play',time:0,left:cfg.time,
    p:{x:400,y:634,vx:0,vy:0,jumps:2,ground:true,facing:1,gliding:false},
    coins,enemies:Array.from({length:cfg.enemies},(_,i)=>({
      x:90+i*99,y:i===0?205:i%3===1?270:320+Math.sin(i*2.1*.85)*240,vx:cfg.speed*(i%2?-1:1),vy:0,
      type:i===0?'patrol':i%3===1?'chaser':'diver',angle:i*2.1
    })),
    hearts:cfg.hearts,bursts:cfg.bursts,shield:3,freeze:0,cooldown:0,damage:0,
    collected:0,chain:0,chainTime:0,air:0,longest:0,boosts:0,flare:0,
    jumpHeld:false,pulseHeld:false,events:[],reason:''
  };
}
function hit(s){
  if(s.shield>0||s.phase!=='play')return false;
  s.hearts--;s.damage++;s.chain=s.air=s.flare=0;s.shield=2.8;
  const p=s.p;
  s.events.push({type:'hit',x:p.x,y:p.y,text:'Safe landing · suns kept'});
  Object.assign(p,{x:400,y:634,vx:0,vy:0,jumps:2,ground:true,gliding:false});
  if(s.hearts<=0){s.phase='lost';s.reason='Your last scarf was caught.';}
  return true;
}
function collect(s,c){
  c.taken=true;
  s.collected++;
  s.chain=s.chainTime>0?s.chain+1:1;
  s.chainTime=3;
  const value=100+Math.min(s.chain,8)*25;
  s.score+=value;
  s.events.push({type:'coin',x:c.x,y:c.y,value});
  if(!s.p.ground){
    s.air++;
    s.longest=Math.max(s.longest,s.air);
    if(s.air%3===0){
      s.boosts++;
      s.score+=300;
      s.flare=.85;
      const full=s.p.jumps===2;
      if(!full)s.p.jumps++;
      s.events.push({type:'wing',x:c.x,y:c.y,full});
    }
  }
  if(s.collected%8===0 && s.bursts<s.cfg.bursts){
    s.bursts++;
    s.events.push({type:'refill',text:'Sunburst restored'});
  }
}
function tick(s,dt,a){if(s.phase!=='play')return;s.time+=dt;s.left=Math.max(0,s.left-dt);for(const k of['shield','freeze','cooldown','chainTime','flare'])s[k]=Math.max(0,s[k]-dt);const p=s.p;
 if(a.pulse&&!s.pulseHeld&&s.bursts>0&&s.cooldown<=0){s.bursts--;s.freeze=3;s.cooldown=5;s.events.push({type:'pulse',x:p.x,y:p.y,text:'Sunburst · sentries sleep for 3 seconds'});}s.pulseHeld=!!a.pulse;
 if(a.jump&&!s.jumpHeld&&p.jumps>0){p.vy=-535;p.jumps--;p.ground=false;s.events.push({type:'jump',x:p.x,y:p.y});}s.jumpHeld=!!a.jump;
 const desired=Math.max(-1,Math.min(1,a.x||0))*260;p.vx+=(desired-p.vx)*Math.min(1,dt*15);if(Math.abs(desired)>1)p.facing=Math.sign(desired);p.x=Math.max(17,Math.min(783,p.x+p.vx*dt));const old=p.y,wasGround=p.ground;p.vy+=dt*810;if(a.jump&&p.vy>75)p.vy=75;p.y+=p.vy*dt;p.ground=false;
 if(p.y<24){p.y=24;p.vy=Math.max(0,p.vy);}if(p.vy>=0)for(const f of roofs[s.level-1])if(p.x>f.x-9&&p.x<f.x+f.w+9&&old+16<=f.y+1&&p.y+16>=f.y){p.y=f.y-16;p.vy=0;p.jumps=2;p.ground=true;break;}
 if(p.y>634){p.y=634;p.vy=0;p.jumps=2;p.ground=true;}
 p.gliding=!!a.jump&&!p.ground&&p.vy===75;
 if(p.ground&&!wasGround){
   s.events.push({type:'land',x:p.x,y:p.y+16});
   s.air=0;s.flare=0;
 }
 for(const c of s.coins)if(!c.taken&&Math.hypot(p.x-c.x,p.y-c.y)<29)collect(s,c);
 if(s.freeze<=0)for(const e of s.enemies){e.angle+=dt;e.x+=e.vx*dt;if(e.type==='patrol'){e.y=205+Math.sin(e.angle)*115;if(e.x<25||e.x>775)e.vx*=-1;}else if(e.type==='chaser'){const dx=p.x-e.x,dy=p.y-e.y,d=Math.max(1,Math.hypot(dx,dy));e.vx+=(dx/d*s.cfg.speed-e.vx)*dt*.85;e.y+=dy/d*s.cfg.speed*dt*.75;}else{e.y=320+Math.sin(e.angle*.85)*240;if(e.x<25||e.x>775)e.vx*=-1;}e.x=Math.max(22,Math.min(778,e.x));if(Math.hypot(p.x-e.x,p.y-e.y)<24)hit(s);}
 if(s.phase==='play'&&s.collected===s.coins.length){s.phase='won';s.score+=Math.ceil(s.left)*5+s.hearts*200;}
 if(s.phase==='play'&&s.left<=0){s.phase='lost';s.reason='The sun set before the vault was gathered.';}
}
function advance(s,t,a={x:0,jump:false,pulse:false}){let n=Math.max(0,Math.min(120,t));while(n>1e-8&&s.phase==='play'){const d=Math.min(1/120,n);tick(s,d,a);n-=d;}}
const api={levels,roofs,platforms:roofs[0],create,advance,hit};if(typeof module!=='undefined')module.exports=api;else root.Sunvault=api;
})(typeof window!=='undefined'?window:globalThis);
