/* Sunvault · Porto del Sole. The illustrated city is printed once per roof. */
(() => {
'use strict';
const W=800,H=700,TAU=Math.PI*2;
const ink='#102c3c',ivory='#fff2cb',gold='#ffbf38';
const cache=document.createElement('canvas');
cache.width=W; cache.height=H;
const b=cache.getContext('2d',{willReadFrequently:true});
let cachedLevel=0;
const skies=[
  // zenith, horizon, sun, haze, headland, water, glints
  ['#308db2','#ffe7ad','#ffefae','#acbfae','#5e9698','#247e8e','#fff2bf'],
  ['#1179ad','#b3e9de','#fff8c5','#85c2c4','#397c91','#076f89','#9cdaca'],
  ['#187f9b','#fff4be','#ffdc77','#87b5aa','#488988','#12687e','#fff1ac'],
  ['#526ba0','#ffcf9c','#fff1be','#c29997','#6e7793','#416b8b','#ffce96'],
  ['#af4651','#ffbd6e','#ffea95','#d87054','#914860','#803e5c','#ffb055'],
  ['#382f6c','#fc9389','#ffd3ad','#9a6388','#584470','#39365e','#ff9d96'],
  ['#0d2249','#6481a2','#fdf6d6','#456086','#30476a','#163d5a','#93c5cd']
];
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function oval(c,x,y,rx,ry,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
}
function ring(c,x,y,r,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
}
function path(c,pts,color,stroke=0){
  c.beginPath();c.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke();}
  else{c.closePath();c.fillStyle=color;c.fill();}
}
function star(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();
  for(let i=0;i<8;i++){
    const a=i*TAU/8,d=i%2?r*.25:r;
    c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
  }
  c.fill();
}
function build(level){
  cachedLevel=level;
  const [top,low,sun,mist,hills,sea,shine]=skies[level-1];
  const night=level>5;
  let seed=195+level;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const gradient=b.createLinearGradient(0,0,0,445);
  gradient.addColorStop(0,top);gradient.addColorStop(1,low);
  box(b,0,0,W,H,gradient);
  const sx=[636,193,640,408,630,224,610][level-1],sy=[109,96,85,110,188,162,92][level-1];
  const radius=level===7?46:level===5?100:71;
  const glow=b.createRadialGradient(sx,sy,0,sx,sy,310);
  glow.addColorStop(0,sun+'a0');glow.addColorStop(1,sun+'00');
  box(b,0,0,W,465,glow);
  for(let i=0;i<36;i++){
    const a=i*TAU/36;
    path(b,[[sx,sy],[sx+540*Math.cos(a),sy+540*Math.sin(a)],
      [sx+540*Math.cos(a+.055),sy+540*Math.sin(a+.055)]],sun+'0c');
  }
  oval(b,sx,sy,radius,radius,sun);
  for(const d of [7,13,31,57])ring(b,sx,sy,radius+d,1,sun+'77');
  if(night)for(let i=0;i<76;i++)star(b,random()*W,random()*300,random()*3+.4,ivory+'cc');
  // Banks of sunlit clouds, broken up with long streaks of sky.
  for(const [x,y,w] of [[-70,119,254],[180,89,92],[450,187,290],[642,220,215],[-100,277,424],[315,259,104]]){
    const under=night?'#ffd5c431':'#fff4d881';
    b.beginPath();b.moveTo(x,y);
    for(let i=0;i<10;i++){
      const dx=x+w*i/10,h=w*(.015+random()*.15)*Math.sin(Math.PI*i/10);
      b.bezierCurveTo(dx,y-h,dx+w/12,y-h-3,dx+w/10,y-h*.36);
    }
    b.lineTo(x+w,y);b.fillStyle=under;b.fill();
    box(b,x-20,y+6,w*.67,2,under);box(b,x+w*.48,y+11,w*.6,1.4,under);
  }
  for(let i=0;i<6;i++){
    const x=102+i*27,y=63-Math.sin(i*.95)*11+i*2;
    b.strokeStyle=ink+'9e';b.lineWidth=1.8;b.beginPath();b.moveTo(x-8,y-3);
    b.quadraticCurveTo(x-2,y-4,x,y+2);b.quadraticCurveTo(x+3,y-3,x+8,y-3);b.stroke();
  }
  // Headlands and the distant island.
  for(let k=0;k<3;k++){
    const pts=[[0,500]];
    for(let x=0;x<=800;x+=10){
      const h=324+k*44+Math.sin(x*.015+k*5+level)*27+Math.sin(x*.037+k*2)*7+
        Math.sin(x*.009+level+k)*28+random()*6;
      pts.push([x,h]);
    }
    pts.push([800,500]);path(b,pts,[mist+'85',mist,hills][k]);
  }
  const water=b.createLinearGradient(0,429,0,655);
  water.addColorStop(0,sea);water.addColorStop(1,ink);
  box(b,0,429,W,230,water);box(b,0,429,W,2,shine+'bf');
  for(let i=0;i<420;i++){
    const y=432+random()*209,lit=i%3===0;
    const x=lit?sx+(random()-.5)*(110+y-430):random()*W;
    box(b,x,y,2+random()*30,1+random()*2,shine+(lit?'88':'36'));
  }
  for(const [x,y,w] of [[338,495,14],[467,542,22],[528,455,10],[227,558,12]]){
    path(b,[[x-w,y],[x+w,y],[x+w*.65,y+4],[x-w*.7,y+4]],ink);
    path(b,[[x,y-2*w],[x,y-3],[x-w*.84,y-3]],ivory);
    path(b,[[x+2,y-w*1.5],[x+w*.7,y-4],[x+2,y-4]],'#ff9764');
    box(b,x-w-5,y+6,w+5,1,shine);
  }
  function tree(x,y,h){
    box(b,x-1,y-h,2,h,'#39515a');
    oval(b,x,y-h*.6,h*.106,h*.59,'#194f55');
    oval(b,x-2,y-h*.69,h*.054,h*.46,'#447e69');
  }
  function house(x,y,w,h,dome=false){
    const shade=night||random()>.7,wall=shade?'#bf8463':random()>.45?'#ead5ac':'#f7bb80';
    box(b,x,y,w,h,wall);box(b,x+w*.67,y,w*.33,h,'#84404166');
    box(b,x,y,w,4,'#833d4155');
    if(dome){
      oval(b,x+w/2,y,w*.49,w*.53,'#20818a');oval(b,x+w*.45,y,w*.36,w*.53,'#45a5a1');
      box(b,x+w/2-1,y-w*.75,2,w*.3,ink);oval(b,x+w/2,y-w*.7,3,3,ivory);
      box(b,x,y,w,w*.5,wall);box(b,x-3,y,w+6,5,ivory);
    }else{
      path(b,[[x-4,y],[x+w*.27,y-w*.23],[x+w*.75,y-w*.23],[x+w+4,y]],'#b84b36');
      path(b,[[x+w*.65,y],[x+w*.75,y-w*.23],[x+w+4,y]],'#833935');
      box(b,x-4,y,w+8,2,'#ffda9a');
    }
    for(let i=0;i<3;i++)for(let j=0;j<Math.min(5,Math.floor(h/(w*.4)));j++){
      const xx=x+w*(i*.31+.1),yy=y+w*(.23+j*.39);
      const color=night&&random()>.35?'#ffda76':'#315768';
      box(b,xx,yy,w*.12,w*.17,color);oval(b,xx+w*.06,yy,w*.06,w*.069,color);
      box(b,xx-1,yy+w*.17,w*.15,2,'#ffe3b1');
    }
  }
  for(const side of [0,1]){
    b.save();if(side){b.translate(800,0);b.scale(-1,1);}
    path(b,[[0,335],[75,383],[171,432],[284,475],[299,492],[0,502]],hills);
    for(let i=0;i<25;i++){
      const x=random()*248,y=365+x*.41-random()*21;
      house(x,y,15+random()*17,36);if(i%3===0)tree(x,y+9,27);
    }
    // Foreground houses cast long shadows down towards the quay.
    for(let i=0;i<15;i++){
      const x=random()*178,y=398+x*.55+random()*47;
      house(x,y,40+random()*32,170);
    }
    house(29,side?359:328,52,235,true);
    house(100,side?421:402,42,195);
    for(let i=0;i<9;i++)tree(random()*187,553,65+random()*95);
    for(let i=0;i<9;i++)house(i*39-36,505+12*i+random()*20,49,155,i===3&&side);
    for(let i=0;i<5;i++)tree(31+i*66,660,50+random()*59);
    b.restore();
  }
  const wash=b.createLinearGradient(0,310,0,650);
  wash.addColorStop(0,top+'00');wash.addColorStop(1,night?'#0d1e47a3':level===5?'#8d333975':'#22516e59');
  box(b,0,310,800,340,wash);
  for(const f of Sunvault.roofs[level-1])ledge(f,random);
  // Fine paper texture, never regenerated during a frame.
  const paper=b.getImageData(0,0,W,H);
  for(let i=0;i<paper.data.length;i+=4){
    const shade=Math.floor(random()*18)-9;
    for(let k=0;k<3;k++)paper.data[i+k]+=shade;
  }
  b.putImageData(paper,0,0);
}
function ledge({x,y,w},random){
  const base=y===650;
  b.save();b.translate(x,y);
  box(b,4,6,w-8,base?46:24,'#732f28');
  box(b,5,8,w-10,17,'#c14b2d');
  for(let i=7;i<w-6;i+=12){
    box(b,i,9,7,14,'#ea7741');box(b,i,11,3,10,'#ff9960');
    oval(b,i+3,22,4,2,'#963724');
  }
  box(b,0,0,w,9,'#ffdea0');box(b,0,0,w,4,'#fff8d3');
  box(b,0,8,w,3,'#ae4727');
  for(let i=16;i<w;i+=32)box(b,i,4,1,4,'#d29a69');
  if(!base){
    for(const end of [0,w-1]){
      b.save();b.translate(end,0);if(end)b.scale(-1,1);
      path(b,[[12,28],[55,28],[45,37],[32,37],[21,46],[14,46]],'#92412e');
      path(b,[[12,28],[43,28],[34,33],[26,33],[16,43]],'#ffd597');
      const length=12+random()*27;
      for(let i=0;i<length;i+=4){
        const u=8+Math.sin(i/9)*3;
        oval(b,u,18+i,5,4,'#20534d');oval(b,u-3+i%3*3,17+i,4,2,'#6f9d50');
        if(i%3===0)oval(b,u+5,16+i,3,3,'#ff7163');
      }
      b.restore();
    }
    const flag=x<300?15:w-18;
    box(b,flag,-43,2,43,'#244451');
    oval(b,flag+1,-43,2.5,2.5,gold);
    path(b,[[flag+2,-40],[flag+30,-35],[flag+2,-24]],'#d8442c');
    path(b,[[flag+2,-40],[flag+19,-36],[flag+2,-34]],'#ff9757');
  }else{
    box(b,0,15,w,35,ink);box(b,0,15,w,1,'#ffcb73');
  }
  b.restore();
}

// The sun's dark rim and bright core survive scaling to a phone display.
function sun(c,x,y,r){
  c.save();c.translate(x,y);c.scale(r/16,r/16);
  oval(c,0,2,16,16,'#813516');
  oval(c,0,0,15.5,15.5,'#fff7ca');oval(c,0,0,13,13,'#cf600f');
  oval(c,0,0,11,11,'#ffbe18');
  star(c,0,0,11,'#fffaad');star(c,0,0,7,'#fffcea');
  oval(c,-6,-7,2.3,1.5,'#fff');
  c.restore();
}
function courier(c,s,reduced){
  const p=s.p,t=s.time,d=p.facing;
  c.save();c.translate(p.x,p.y);c.scale(d,1);
  if(s.shield>0){
    c.lineWidth=2;c.strokeStyle='#fffde8';c.setLineDash([7,5]);
    c.lineDashOffset=reduced?0:-t*28;
    c.beginPath();c.arc(0,-5,31,0,TAU);c.stroke();c.setLineDash([]);
  }
  const flap=reduced?0:Math.sin(t*15)*4;
  const run=p.ground&&!reduced?Math.sin(t*21)*Math.abs(p.vx)/45:0;
  // Two silk tails, a spreading glider, leather boots and a brass flight cap.
  if(p.gliding){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      path(c,[[1,-2],[47,-19],[37,-1],[9,9]],ink);
      path(c,[[1,-3],[43,-16],[32,-1],[9,6]],ivory);
      path(c,[[10,1],[41,-13],[34,-4],[22,0]],gold);
      c.restore();
    }
  }
  path(c,[[-5,-8],[-33,-4+flap],[-51,-11+flap],[-45,1+flap],[-54,7+flap],[-24,7+flap],[0,0]],'#9c231d');
  path(c,[[-4,-9],[-31,-5+flap],[-51,-11+flap],[-44,-1+flap],[-28,3+flap],[-3,-4]],'#fb4325');
  path(c,[[-37,-7+flap],[-33,-6+flap],[-36,5+flap],[-40,5+flap]],'#ffae4b');
  for(const side of [-1,1]){
    const x=side*(6+(p.ground?run:4)),y=(!p.ground&&side<0)?7:13-Math.max(0,run*side);
    path(c,[[side*3,3],[x,y]],ink,7);oval(c,x+1,y,5.5,3.5,ink);
  }
  oval(c,0,0,12,12,ink);oval(c,1,0,9.5,9,'#186783');
  box(c,-10,4,20,3,'#963c23');box(c,1,4,5,3,gold);
  for(const side of [-1,1]){
    const y=p.ground?3:side===1?-8:-1;
    path(c,[[side*7,-4],[side*15,y]],ink,8);
    oval(c,side*15,y,4,3.5,'#ffc086');
  }
  oval(c,-1,-8,15,5,'#e32d20');box(c,-5,-11,14,2,'#ff8549');
  oval(c,0,-20,16,15,ink);oval(c,0,-21,14.5,13,ivory);
  oval(c,3,-17,12,9,'#ffbd76');oval(c,3,-19,13,7,ink);
  for(const x of [0,11]){
    oval(c,x,-19,6.3,6.5,'#ed9d32');oval(c,x+.4,-19,4.5,5,ink);
    oval(c,x+2,-21,1.9,1.8,'#fff');
  }
  path(c,[[-12,-25],[-5,-34],[3,-34],[0,-26]],'#e54c27');
  oval(c,-12,-17,5,6,ink);oval(c,-12,-17,3.5,4,gold);
  path(c,[[-13,-19],[-23,-26],[-21,-20],[-16,-16]],ivory);
  for(let i=0;i<2&&p.jumps!==undefined;i++){
    c.save();c.translate(i?9:-9,26);c.scale(i?-1:1,1);
    path(c,[[7,1],[-11,-5],[-5,4],[5,6]],ink);
    if(i<p.jumps)path(c,[[4,1],[-8,-3],[-4,2],[4,4]],s.flare?gold:ivory);
    c.restore();
  }
  c.restore();
}
function enemy(c,e,s,reduced){
  c.save();c.translate(e.x,e.y);
  const rest=s.freeze>0,chase=e.type==='chaser',dive=e.type==='diver';
  const color=rest?'#96eee3':chase?'#ff5a3e':dive?'#c09adf':'#ffad45';
  const flap=rest||reduced?0:Math.sin(e.angle*13)*5;
  for(const k of [-1,1]){
    c.save();c.scale(k,1);
    const tip=(chase?-20:dive?13:-12)+flap;
    path(c,[[10,-6],[34,tip],[28,tip+11],[18,8],[10,8]],ink);
    path(c,[[14,-4],[30,tip+3],[21,4],[13,5]],color);
    c.restore();
  }
  if(dive)path(c,[[-16,3],[16,3],[0,23]],ink);
  oval(c,0,0,19,16,ink);oval(c,0,-2,16,13,color);oval(c,0,0,14,10,ink);
  if(rest||!dive&&!chase)box(c,-6,-1.5,12,3,rest?'#acfff2':'#ffe472');
  else if(dive)path(c,[[-7,-4],[0,0],[7,-4],[0,7]],ivory);
  else for(const k of [-1,1])path(c,[[k*2,0],[k*9,-5],[k*7,3],[k*3,4]],ivory);
  if(rest){
    ring(c,0,0,25,2,'#cdfffe');star(c,15,-18,8,'#e2ffff');
  }
  c.restore();
}
function effect(c,f,reduced){
  const a=1-f.life;
  c.save();c.globalAlpha=Math.min(1,2*f.life);
  c.translate(Math.max(49,Math.min(751,f.x)),f.y);
  if(f.type==='wing'||f.type==='coin'){
    const wing=f.type==='wing';
    if(!reduced)for(let i=0;i<7;i++){
      const d=a*(wing?96:45)+8,u=TAU*i/7;
      star(c,d*Math.cos(u),d*Math.sin(u)+a*a*28,7*f.life,wing?ivory:gold);
    }
    if(!wing||!f.full){
      c.textAlign='center';c.lineJoin='round';c.lineWidth=4;
      c.font=wing?'bold 20px system-ui':'bold 17px system-ui';
      const text=wing?'+1 JUMP':'+'+f.value;
      const y=(wing?-58:-28)-(reduced?0:a*24);
      c.strokeStyle=ink;c.fillStyle=wing?'#ffdf66':ivory;
      c.strokeText(text,0,y);c.fillText(text,0,y);
    }
  }else if(f.type==='pulse'&&!reduced){
    ring(c,0,0,12+a*720,6*f.life,ivory);
    ring(c,0,0,8+a*670,2,gold);
  }else if(!reduced){
    for(let i=0;i<8;i++){
      const d=i%2?1:-1,dx=d*(i*5+10)*a,dy=(f.type==='land'?-1:1)*Math.sin(a*Math.PI)*(i+3)*2;
      oval(c,dx,dy,5*f.life,3*f.life,f.type==='hit'?'#ff633e':ivory);
    }
  }
  c.restore();
}
function strip(c,s){
  const p=s.p;
  c.textAlign='left';c.font='bold 18px system-ui';c.fillStyle=ivory;
  c.fillText('AIR',15,688);
  for(let i=0;i<3;i++){
    const x=66+i*23;
    if(i<s.air%3||s.flare>.46)sun(c,x,682,9);
    else ring(c,x,682,7,2,'#89a4a5');
  }
  const message=s.flare>0?'WINGS CHARGED   +300':
    s.air>0?(3-s.air%3)+' MORE IN THE AIR FOR A JUMP':
    s.level===1&&s.time<6?'JUMP RIGHT AND HOLD TO GLIDE':
    s.coins.length-s.collected<=5?'FOLLOW THE LAST GOLD RINGS':
    p.gliding?'RELEASE JUMP TO DROP':p.ground?'JUMPS REFILLED':'THREE SUNS FOR AN EXTRA JUMP';
  c.textAlign='center';c.fillStyle=s.flare?gold:ivory;c.fillText(message,400,688,480);
  c.textAlign='right';c.fillStyle=gold;c.fillText('BEST AIR   '+s.longest,784,688);c.textAlign='left';
}
function render(c,s,fx,reduced){
  if(cachedLevel!==s.level)build(s.level);
  c.drawImage(cache,0,0);
  const p=s.p;
  if(s.freeze>0)box(c,0,0,W,650,'#98ffef30');
  for(const m of s.coins){
    if(m.taken)continue;
    const y=m.y+(reduced?0:Math.sin(s.time*3+m.id)*2);
    if(s.coins.length-s.collected<=5){ring(c,m.x,y,22,3,'#854121aa');ring(c,m.x,y,22,2,'#fff6cf');}
    sun(c,m.x,y,16);
  }
  for(const e of s.enemies)enemy(c,e,s,reduced);
  if(!reduced&&s.air){
    for(let i=1;i<=8;i++){
      const a=s.time*11+i;
      star(c,p.x-p.facing*(22+i*6),p.y+Math.sin(a)*6-p.vy*i*.009,6-i*.52,i%2?gold:ivory);
    }
  }
  courier(c,s,reduced);
  for(const f of fx)effect(c,f,reduced);
  strip(c,s);
}
function postcard(canvas){
  const c=canvas.getContext('2d');
  c.drawImage(cache,0,0,800,650,0,0,420,280);
  c.save();c.translate(316,128);c.scale(1.28,1.28);
  courier(c,{p:{x:0,y:0,facing:1,gliding:true},time:0},true);
  c.restore();
}
window.SunvaultArt={render,postcard};
})();
