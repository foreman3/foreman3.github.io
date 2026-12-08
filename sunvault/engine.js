/* Sunvault simulation · Agent Yoda · no network dependencies. */
(function(root){'use strict';
const levels=[
 {name:'Morning terraces',coins:12,enemies:1,speed:56,time:100,hearts:5,bursts:3},
 {name:'Over the harbor',coins:16,enemies:2,speed:64,time:100,hearts:5,bursts:3},
 {name:'The high arcade',coins:20,enemies:3,speed:72,time:105,hearts:5,bursts:3},
 {name:'Windward roofs',coins:24,enemies:4,speed:80,time:110,hearts:5,bursts:3},
 {name:'Sunset treasury',coins:28,enemies:5,speed:90,time:115,hearts:4,bursts:3},
 {name:'Master of the air',coins:30,enemies:6,speed:119,time:67,hearts:2,bursts:2},
 {name:'The perfect flight',coins:32,enemies:7,speed:145,time:47,hearts:1,bursts:1}
];
const platforms=[{x:0,y:650,w:800},{x:65,y:520,w:220},{x:515,y:520,w:220},{x:290,y:400,w:220},{x:55,y:280,w:220},{x:525,y:280,w:220},{x:285,y:160,w:230}];
const points=[];for(let row=0;row<4;row++)for(let col=0;col<8;col++)points.push({x:85+col*90,y:610-row*145});
function create(level=1,bank=0){level=Math.max(1,Math.min(7,level));const cfg={...levels[level-1]},coins=[];for(let i=0;i<cfg.coins;i++){const n=(i*13)%32;coins.push({...points[n],taken:false,id:i});}return{level,cfg,bank,score:bank,phase:'play',time:0,left:cfg.time,p:{x:400,y:634,vx:0,vy:0,jumps:2,ground:true,facing:1},coins,enemies:Array.from({length:cfg.enemies},(_,i)=>({x:90+i*99,y:90+(i%3)*180,vx:cfg.speed*(i%2?-1:1),vy:0,type:i===0?'patrol':i%3===1?'chaser':'diver',angle:i*2.1})),hearts:cfg.hearts,bursts:cfg.bursts,shield:3,freeze:0,cooldown:0,damage:0,collected:0,chain:0,chainTime:0,jumpHeld:false,pulseHeld:false,events:[],reason:''};}
function hit(s){if(s.shield>0||s.phase!=='play')return false;s.hearts--;s.damage++;s.chain=0;s.shield=2.8;const p=s.p;p.x=400;p.y=634;p.vx=p.vy=0;p.jumps=2;p.ground=true;s.events.push({type:'hit',x:p.x,y:p.y,text:'A soft landing · your medallions are safe'});if(s.hearts<=0){s.phase='lost';s.reason='Your last scarf was caught.';}return true;}
function tick(s,dt,a){if(s.phase!=='play')return;s.time+=dt;s.left=Math.max(0,s.left-dt);for(const k of['shield','freeze','cooldown','chainTime'])s[k]=Math.max(0,s[k]-dt);const p=s.p;
 if(a.pulse&&!s.pulseHeld&&s.bursts>0&&s.cooldown<=0){s.bursts--;s.freeze=3;s.cooldown=5;s.events.push({type:'pulse',x:p.x,y:p.y,text:'Sunburst · sentries sleep for 3 seconds'});}s.pulseHeld=!!a.pulse;
 if(a.jump&&!s.jumpHeld&&p.jumps>0){p.vy=-535;p.jumps--;p.ground=false;s.events.push({type:'jump',x:p.x,y:p.y});}s.jumpHeld=!!a.jump;
 const desired=Math.max(-1,Math.min(1,a.x||0))*260;p.vx+=(desired-p.vx)*Math.min(1,dt*15);if(Math.abs(desired)>1)p.facing=Math.sign(desired);p.x=Math.max(17,Math.min(783,p.x+p.vx*dt));const old=p.y,wasGround=p.ground;p.vy+=dt*810;if(a.jump&&p.vy>75)p.vy=75;p.y+=p.vy*dt;p.ground=false;
 if(p.y<24){p.y=24;p.vy=Math.max(0,p.vy);}if(p.vy>=0)for(const f of platforms)if(p.x>f.x-9&&p.x<f.x+f.w+9&&old+16<=f.y+1&&p.y+16>=f.y){p.y=f.y-16;p.vy=0;p.jumps=2;p.ground=true;break;}
 if(p.y>634){p.y=634;p.vy=0;p.jumps=2;p.ground=true;}
 if(p.ground&&!wasGround)s.events.push({type:'land',x:p.x,y:p.y+16});
 for(const c of s.coins)if(!c.taken&&Math.hypot(p.x-c.x,p.y-c.y)<29){c.taken=true;s.collected++;s.chain=s.chainTime>0?s.chain+1:1;s.chainTime=3;s.score+=100+Math.min(s.chain,8)*25;s.events.push({type:'coin',x:c.x,y:c.y,value:100+Math.min(s.chain,8)*25});if(s.collected%8===0){s.bursts=Math.min(s.cfg.bursts,s.bursts+1);s.events.push({type:'refill',text:'Eight medallions · sunburst restored'});}}
 if(s.freeze<=0)for(const e of s.enemies){e.angle+=dt;e.x+=e.vx*dt;if(e.type==='patrol'){e.y=205+Math.sin(e.angle)*115;if(e.x<25||e.x>775)e.vx*=-1;}else if(e.type==='chaser'){const dx=p.x-e.x,dy=p.y-e.y,d=Math.max(1,Math.hypot(dx,dy));e.vx+=(dx/d*s.cfg.speed-e.vx)*dt*.85;e.y+=dy/d*s.cfg.speed*dt*.75;}else{e.y=320+Math.sin(e.angle*.85)*240;if(e.x<25||e.x>775)e.vx*=-1;}e.x=Math.max(22,Math.min(778,e.x));if(Math.hypot(p.x-e.x,p.y-e.y)<24)hit(s);}
 if(s.phase==='play'&&s.collected===s.coins.length){s.phase='won';s.score+=Math.ceil(s.left)*5+s.hearts*200;}
 if(s.phase==='play'&&s.left<=0){s.phase='lost';s.reason='The sun set before the vault was gathered.';}
}
function advance(s,t,a={x:0,jump:false,pulse:false}){let n=Math.max(0,Math.min(120,t));while(n>1e-8&&s.phase==='play'){const d=Math.min(1/120,n);tick(s,d,a);n-=d;}}
const api={levels,platforms,create,advance,hit};if(typeof module!=='undefined')module.exports=api;else root.Sunvault=api;
})(typeof window!=='undefined'?window:globalThis);
