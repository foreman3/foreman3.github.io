/* Lantern Loom — deterministic lattice simulation. Agent Yoda. */
(function(root){
 'use strict';
 const levels=[
  {name:'First lantern',cols:4,rows:4,enemies:2,speed:.80,hearts:5,time:80,bells:3},
  {name:'Silk street',cols:5,rows:4,enemies:2,speed:.94,hearts:5,time:80,bells:3},
  {name:'Crossing lights',cols:5,rows:5,enemies:3,speed:1.05,hearts:5,time:85,bells:3},
  {name:'Moon market',cols:6,rows:5,enemies:3,speed:1.17,hearts:5,time:90,bells:3},
  {name:'Festival eve',cols:6,rows:5,enemies:4,speed:1.28,hearts:4,time:85,bells:3},
  {name:'The grand lighting',cols:6,rows:5,enemies:5,speed:1.54,hearts:2,time:58,bells:2},
  {name:'One perfect night',cols:6,rows:5,enemies:6,speed:1.80,hearts:1,time:38,bells:1}
 ];
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 const key=(a,b)=>a<b?a+':'+b:b+':'+a;
 function neighbor(s,n,d){const x=n%s.cfg.cols,y=Math.floor(n/s.cfg.cols),v=dirs[d];if(!v)return -1;const xx=x+v[0],yy=y+v[1];return xx<0||yy<0||xx>=s.cfg.cols||yy>=s.cfg.rows?-1:yy*s.cfg.cols+xx;}
 function rectangle(c,x1,y1,x2,y2){const a=[];for(let x=x1;x<x2;x++)a.push(y1*c+x);for(let y=y1;y<y2;y++)a.push(y*c+x2);for(let x=x2;x>x1;x--)a.push(y2*c+x);for(let y=y2;y>y1;y--)a.push(y*c+x1);return a;}
 function create(level=1,bank=0){
  const cfg={...levels[Math.max(0,Math.min(6,level-1))]},c=cfg.cols,r=cfg.rows,edges=[],lookup={};
  for(let n=0;n<c*r;n++)for(const b of[n%c<c-1?n+1:-1,n<c*(r-1)?n+c:-1])if(b>=0){lookup[key(n,b)]=edges.length;edges.push({a:n,b,lit:false});}
  const boxes=[];for(let y=0;y<r-1;y++)for(let x=0;x<c-1;x++){const n=y*c+x;boxes.push({x,y,lit:false,edges:[[n,n+1],[n+1,n+c+1],[n+c,n+c+1],[n,n+c]].map(([a,b])=>lookup[key(a,b)])});}
  // Three welcoming threads: one downward step completes the first lantern.
  for(const [a,b]of[[0,1],[1,c+1],[c,c+1]])edges[lookup[key(a,b)]].lit=true;
  const routes=[rectangle(c,0,0,c-1,r-1),rectangle(c,1,0,c-1,r-1),rectangle(c,0,1,c-1,r-1),rectangle(c,0,0,Math.min(2,c-1),r-1),rectangle(c,2,0,c-1,r-1),rectangle(c,0,1,c-1,Math.min(3,r-1))];
  const enemies=routes.slice(0,cfg.enemies).map((route,i)=>({route,pos:(Math.floor(route.length*.5)+i*3)%route.length,sign:i%2?-1:1,speed:cfg.speed*(1+i*.035),flip:level>=4&&i===2?8:0}));
  return{level,cfg,bank,score:bank,phase:'play',time:0,left:cfg.time,player:{node:0,to:-1,t:0,dir:1},edges,lookup,boxes,enemies,hearts:cfg.hearts,bells:cfg.bells,freeze:0,cooldown:0,shield:3,damage:0,steps:0,lit:3,filled:0,chain:0,chainTime:0,pulseHeld:false,events:[],reason:''};
 }
 function position(s,p=s.player){if(p.route){const i=Math.floor(p.pos)%p.route.length,a=p.route[i],b=p.route[(i+1)%p.route.length],t=p.pos-Math.floor(p.pos);return{x:(a%s.cfg.cols)*(1-t)+(b%s.cfg.cols)*t,y:Math.floor(a/s.cfg.cols)*(1-t)+Math.floor(b/s.cfg.cols)*t};}const a=p.node,b=p.to<0?a:p.to,t=p.to<0?0:p.t;return{x:(a%s.cfg.cols)*(1-t)+(b%s.cfg.cols)*t,y:Math.floor(a/s.cfg.cols)*(1-t)+Math.floor(b/s.cfg.cols)*t};}
 function light(s,a,b){const e=s.edges[s.lookup[key(a,b)]];if(e.lit)return;e.lit=true;s.lit++;s.score+=10;s.events.push({type:'thread',node:b});for(const box of s.boxes){if(box.lit||!box.edges.every(i=>s.edges[i].lit))continue;box.lit=true;s.filled++;s.chain=s.chainTime>0?s.chain+1:1;s.chainTime=3;s.score+=100+Math.min(5,s.chain)*20;s.events.push({type:'lantern',value:100+Math.min(5,s.chain)*20,x:box.x+.5,y:box.y+.5,text:s.chain>1?'Lantern chain ×'+s.chain:'Lantern lit'});if(s.filled%4===0){s.bells=Math.min(s.cfg.bells,s.bells+1);s.events.push({type:'bell',text:'Four lanterns · one bell restored'});}}
  if(s.lit===s.edges.length){s.phase='won';s.score+=Math.ceil(s.left)*5+s.hearts*100;}
 }
 function tick(s,dt,input){
  if(s.phase!=='play')return;s.time+=dt;s.left=Math.max(0,s.left-dt);s.shield=Math.max(0,s.shield-dt);s.chainTime=Math.max(0,s.chainTime-dt);s.freeze=Math.max(0,s.freeze-dt);s.cooldown=Math.max(0,s.cooldown-dt);
  if(input.pulse&&!s.pulseHeld&&s.bells>0&&s.cooldown<=0){s.bells--;s.freeze=2.8;s.cooldown=s.level<6?6:s.level===6?7:8;s.events.push({type:'pulse',text:'Bell rings · moths rest for 2.8 seconds'});}s.pulseHeld=!!input.pulse;
  const p=s.player;
  if(p.to<0&&input.dir>=0){const n=neighbor(s,p.node,input.dir);if(n>=0){p.to=n;p.t=0;p.dir=input.dir;}}
  if(p.to>=0){p.t+=dt*3.8;if(p.t>=1){const a=p.node;p.node=p.to;p.to=-1;p.t=0;s.steps++;light(s,a,p.node);}}
  if(s.phase!=='play')return;
  if(s.freeze<=0)for(const e of s.enemies){if(e.flip&&s.time>=e.flip){e.sign*=-1;e.flip+=8;s.events.push({type:'turn',text:'Spotted moth turns around'});}e.pos=(e.pos+dt*e.speed*e.sign+e.route.length)%e.route.length;}
  if(s.shield<=0&&s.freeze<=0){const pp=position(s);for(const e of s.enemies){const ep=position(s,e);if(Math.hypot(pp.x-ep.x,pp.y-ep.y)<.29){s.hearts--;s.damage++;s.chain=0;s.shield=2.5;s.events.push({type:'damage',...pp,text:'Caught! Lit paths stay lit · safe at the gate'});p.node=0;p.to=-1;p.t=0;if(s.hearts<=0){s.phase='lost';s.reason='The moths caught your last light.';}break;}}}
  if(s.left<=0){s.phase='lost';s.reason='The festival bell rang before every path was lit.';}
 }
 function advance(s,t,input={dir:-1,pulse:false}){let left=Math.min(120,Math.max(0,t));while(left>1e-8&&s.phase==='play'){const dt=Math.min(1/120,left);tick(s,dt,input);left-=dt;}}
 const api={levels,dirs,key,neighbor,create,position,advance};if(typeof module!=='undefined')module.exports=api;else root.Loom=api;
})(typeof window!=='undefined'?window:globalThis);
