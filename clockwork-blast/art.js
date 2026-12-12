(() => {
  'use strict';
  const C=64,OX=64,OY=48,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function box(c,x,y,w,h,r,fill,stroke){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
  function gear(c,x,y,r,color,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-4,-r-4,8,9)}c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.fillStyle='#456059';c.beginPath();c.arc(0,0,r*.32,0,Math.PI*2);c.fill();c.restore()}
  const scene=document.createElement('canvas');scene.width=960;scene.height=672;const s=scene.getContext('2d');
  s.fillStyle='#876248';s.fillRect(0,0,960,672);
  for(let y=0;y<672;y+=32){s.fillStyle=y%64?'#926948':'#896145';s.fillRect(0,y,960,30);s.strokeStyle='#76543e';s.lineWidth=1;for(let x=8;x<960;x+=57){s.beginPath();s.moveTo(x,y+10);s.bezierCurveTo(x+16,y+5,x+29,y+17,x+46,y+10);s.stroke()}}
  // Static satin walnut grain, stamped frame and sage linoleum: built once.
  s.strokeStyle='#e9c79326';s.lineWidth=.65;
  for(let i=0;i<760;i++){const x=(i*131+17)%960,y=(i*71+9)%672;s.beginPath();s.moveTo(x,y);s.bezierCurveTo(x+7,y-2,x+19,y+2,x+30+(i%13),y);s.stroke()}
  s.fillStyle='#402b2028';for(let i=0;i<460;i++)s.fillRect((i*73)%960,(i*197)%672,1+(i%3),.7);
  box(s,42,26,876,620,13,'#543f35','#b9a285');box(s,54,38,852,596,9,'#c2b495','#3e514b');
  for(let y=0;y<9;y++)for(let x=0;x<13;x++){box(s,OX+x*C+1,OY+y*C+1,62,62,3,(x+y)%2?'#b7c2b3':'#c2cabb');s.fillStyle='#657c6955';s.fillRect(OX+x*C+5,OY+y*C+59,54,2);s.fillStyle='#d8e2cb88';s.fillRect(OX+x*C+5,OY+y*C+3,54,2);s.fillStyle='#81917d';for(const [dx,dy] of [[5,5],[59,59]])s.fillRect(OX+x*C+dx,OY+y*C+dy,2,2)}
  for(let y=0;y<9;y++)for(let x=0;x<13;x++){
    const px=OX+x*C,py=OY+y*C;s.strokeStyle='#eff3dc33';s.lineWidth=.7;
    for(let i=0;i<9;i++){const u=7+(i*13+x*11+y*7)%48,v=8+(i*19+x*7+y*13)%47;s.beginPath();s.moveTo(px+u,py+v);s.lineTo(px+u+3,py+v+1);s.stroke()}
  }
  // Steel frame bead and small engraved corner chevrons stay outside the maze.
  s.strokeStyle='#f1ddaf88';s.lineWidth=1;s.strokeRect(49,33,862,606);
  for(const x of [75,885])for(const y of [16,639]){s.strokeStyle='#e4c99388';s.beginPath();s.moveTo(x-12,y);s.lineTo(x,y+3);s.lineTo(x+12,y);s.stroke()}
  box(s,359,8,242,27,4,'#334c49','#d6b377');s.fillStyle='#f0dfbd';s.font='bold 13px Trebuchet MS';s.textAlign='center';s.fillText('WIND-UP WORKSHOP  •  EST. 1932',480,26);
  for(const x of [23,937])for(const y of [22,650]){s.fillStyle='#d6bb82';s.beginPath();s.arc(x,y,6,0,7);s.fill();s.strokeStyle='#635441';s.beginPath();s.moveTo(x-4,y);s.lineTo(x+4,y);s.stroke()}
  function paintTile(c,x,y,type){const px=OX+x*C,py=OY+y*C;if(type===1){box(c,px+2,py+5,60,58,7,'#526f69','#2f4c47');box(c,px+5,py+3,54,50,6,'#8fae9f','#d3dfc1');box(c,px+12,py+11,40,32,4,'#527968');// Rolled steel lip, enamel reflection, inset cooling grille and screw slots.
      c.strokeStyle='#e4e7c699';c.lineWidth=1;c.beginPath();c.moveTo(px+9,py+38);c.lineTo(px+9,py+12);c.quadraticCurveTo(px+9,py+7,px+15,py+7);c.lineTo(px+48,py+7);c.stroke();
      c.fillStyle='#294c3d55';c.fillRect(px+15,py+32,34,7);c.fillStyle='#aac2a2';for(let i=0;i<4;i++)c.fillRect(px+18+i*8,py+32,3,6);
      c.strokeStyle='#36594a';c.beginPath();c.moveTo(px+15,py+43);c.lineTo(px+48,py+43);c.stroke();
      c.strokeStyle='#eef1d233';c.beginPath();c.moveTo(px+14,py+23);c.lineTo(px+43,py+23);c.stroke();
      for(const dx of [9,55])for(const dy of [8,46]){c.fillStyle='#e2d7ad';c.beginPath();c.arc(px+dx,py+dy,2.5,0,7);c.fill();c.strokeStyle='#6c7656';c.lineWidth=1;c.beginPath();c.moveTo(px+dx-1.3,py+dy);c.lineTo(px+dx+1.3,py+dy);c.stroke()}c.strokeStyle='#97b7a4';c.beginPath();c.moveTo(px+16,py+18);c.lineTo(px+48,py+18);c.stroke()}else if(type===2){box(c,px+5,py+9,54,51,4,'#775538');box(c,px+4,py+3,55,52,4,'#c99359','#784d32');for(let i=0;i<3;i++){c.fillStyle=i%2?'#dfac70':'#d2a16a';c.fillRect(px+8,py+7+i*15,47,13)}// Plank grain is below the original diagonal brace; no crate bounds change.
      c.strokeStyle='#8d5e3e66';c.lineWidth=.75;for(let i=0;i<7;i++){const yy=py+10+i*6;c.beginPath();c.moveTo(px+10,yy);c.bezierCurveTo(px+23,yy-3,px+33,yy+3,px+51,yy);c.stroke()}
      c.strokeStyle='#f8dca355';c.beginPath();c.moveTo(px+9,py+7);c.lineTo(px+54,py+7);c.stroke();
      c.strokeStyle='#8a5d39';c.lineWidth=6;c.beginPath();c.moveTo(px+10,py+47);c.lineTo(px+52,py+11);c.stroke();c.strokeStyle='#efd0a0';c.lineWidth=2;c.stroke();c.fillStyle='#87553a';for(const dx of [10,51])for(const dy of [10,48])c.fillRect(px+dx,py+dy,3,3)}}
  // Reuse two 64px tile images instead of rebuilding small material details each frame.
  const tileSprites=[null,1,2].map(type=>{if(!type)return null;const image=document.createElement('canvas');image.width=C;image.height=C;const q=image.getContext('2d');q.translate(-OX,-OY);paintTile(q,0,0,type);return image});
  function tile(c,x,y,type){if(tileSprites[type])c.drawImage(tileSprites[type],OX+x*C,OY+y*C)}
  function actor(c,a,t,player=false){const x=OX+a.drawX*C+32,y=OY+a.drawY*C+33;const bob=reduced?0:Math.sin(t*8+a.x)*1.5;c.save();c.translate(x,y);if(player&&a.inv>0&&Math.floor(t*12)%2)c.globalAlpha=.48;c.fillStyle='#31473f44';c.beginPath();c.ellipse(0,23,22,8,0,0,7);c.fill();const color=player?'#ce585d':a.hp>1?'#8574a0':a.fast?'#cf934d':'#537f8c';box(c,-18,-14+bob,36,35,7,color,'#304d4c');
    // Lithographed tin highlights and seams, kept inside the original silhouettes.
    c.fillStyle='#fff0c333';c.fillRect(-14,-10+bob,4,23);c.fillStyle='#152f3344';c.fillRect(12,-9+bob,3,24);
    c.strokeStyle='#f4e6c877';c.lineWidth=1;c.beginPath();c.moveTo(-12,15+bob);c.lineTo(11,15+bob);c.stroke();
    c.fillStyle='#d8cfb7';for(const x of [-12,12]){c.beginPath();c.arc(x,-7+bob,1.4,0,7);c.fill()}
    if(!player&&a.hp<=1){box(c,-9,0+bob,18,10,2,'#29494788');c.fillStyle='#e7d3a5';for(let i=0;i<3;i++)c.fillRect(-5+i*4,3+bob,2,4)}
    box(c,-20,-28+bob,40,29,8,player?'#e8b37d':a.hp>1?'#b4a8c3':'#b4d0c7','#304d4c');c.strokeStyle='#fdf0cf99';c.lineWidth=1;c.beginPath();c.moveTo(-15,-25+bob);c.lineTo(13,-25+bob);c.stroke();
    box(c,-15,-22+bob,30,13,4,'#304d4c');c.fillStyle=player?'#fff2bc':'#ffcb76';c.fillRect(-10,-18+bob,6,5);c.fillRect(5,-18+bob,6,5);c.strokeStyle='#eee6bf';c.lineWidth=3;c.beginPath();c.moveTo(-6,-7+bob);c.lineTo(7,-7+bob);c.stroke();box(c,-21,17,15,8,3,'#344f4c');box(c,7,17,15,8,3,'#344f4c');c.strokeStyle='#dfc38a';c.lineWidth=4;c.beginPath();c.moveTo(18,2+bob);c.lineTo(27,2+bob);c.stroke();c.lineWidth=2;c.beginPath();c.ellipse(28,2+bob,5,9,0,0,7);c.stroke();if(player){box(c,-23,-35+bob,46,12,5,'#cf585f','#743b43');box(c,-11,-41+bob,22,10,4,'#ce585d');c.strokeStyle='#f7cfad';c.lineWidth=1;c.beginPath();c.moveTo(-17,-32+bob);c.lineTo(16,-32+bob);c.stroke();
    gear(c,0,7+bob,6,'#e8ca8d');if(a.shield>0){c.strokeStyle='#fff0ae';c.lineWidth=3;c.beginPath();c.arc(0,-3,37,0,7);c.stroke()}}else{c.strokeStyle='#486661';c.lineWidth=3;c.beginPath();c.moveTo(0,-28+bob);c.lineTo(0,-37+bob);c.stroke();c.fillStyle=a.stun>0?'#fff1b9':'#bc5458';c.beginPath();c.arc(0,-38+bob,4,0,7);c.fill();if(a.hp>1){c.strokeStyle='#e2d3ac';c.lineWidth=3;c.strokeRect(-13,-9+bob,26,23);c.fillStyle='#f8e8c2';c.font='bold 14px Georgia';c.textAlign='center';c.fillText('II',0,9+bob)}}c.restore()}
  function bomb(c,b,t){const x=OX+b.x*C+32,y=OY+b.y*C+34;c.save();c.translate(x,y);c.fillStyle='#34483e44';c.beginPath();c.ellipse(0,19,23,8,0,0,7);c.fill();box(c,-22,-16,44,35,8,b.fuse<.65?'#d35955':'#374e58','#ecce8c');c.strokeStyle='#a0b8b5';c.lineWidth=1;c.beginPath();c.moveTo(-17,10);c.lineTo(-17,-9);c.quadraticCurveTo(-17,-12,-13,-12);c.lineTo(14,-12);c.stroke();
    c.fillStyle='#142d3544';c.fillRect(14,-8,4,19);c.fillStyle='#f3deb0';for(const x of [-17,17])for(const y of [-10,12])c.fillRect(x-1,y-1,2,2);
    c.fillStyle='#e1c38b';c.fillRect(-7,-25,14,10);c.strokeStyle='#e9c481';c.lineWidth=3;c.beginPath();c.ellipse(10,-23,8,4,0,0,7);c.stroke();gear(c,0,1,12,'#d9ba76',t*3);c.fillStyle='#fff4be';c.font='bold 12px Trebuchet MS';c.textAlign='center';c.fillText(Math.max(1,Math.ceil(b.fuse)),0,-3);if(b.fuse<.65){c.strokeStyle='#ffdfa2';c.lineWidth=3;c.beginPath();c.arc(0,0,27+Math.sin(t*25)*2,0,7);c.stroke()}c.restore()}
  function draw(c,state){c.drawImage(scene,0,0);for(let y=0;y<9;y++)for(let x=0;x<13;x++)tile(c,x,y,state.grid[y][x]);const ex=OX+11*C,ey=OY+7*C;box(c,ex+5,ey+5,54,54,5,state.enemies.length?'#63786c':'#ecd39d','#3c6558');c.fillStyle=state.enemies.length?'#d0dbc0':'#355f4d';c.font='bold 12px Trebuchet MS';c.textAlign='center';c.fillText(state.enemies.length?'LOCK':'EXIT',ex+32,ey+36);if(!state.enemies.length){c.strokeStyle='#fff0bc';c.lineWidth=4;c.strokeRect(ex+8,ey+8,48,48)}for(const g of state.gears)gear(c,OX+g.x*C+32,OY+g.y*C+32,12,'#e3ad56',state.time);
  for(const f of state.fire){const px=OX+f.x*C,py=OY+f.y*C,pulse=.8+f.life*.4;c.save();c.translate(px+32,py+32);c.scale(pulse,pulse);c.fillStyle='#e68843';c.beginPath();for(let i=0;i<16;i++){const r=i%2?19:34,a=i*Math.PI/8;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.fillStyle='#ffd589';c.beginPath();c.arc(0,0,22,0,7);c.fill();c.fillStyle='#fff5c9';c.beginPath();c.moveTo(0,-27);c.lineTo(7,-7);c.lineTo(27,0);c.lineTo(7,7);c.lineTo(0,27);c.lineTo(-7,7);c.lineTo(-27,0);c.lineTo(-7,-7);c.closePath();c.fill();c.restore()}
  for(const b of state.bombs)bomb(c,b,state.time);for(const e of state.enemies){actor(c,e,state.time);if(e.fast){const x=OX+e.drawX*C+32,y=OY+e.drawY*C+34;c.fillStyle='#ffe8a6';c.beginPath();c.moveTo(x+3,y-9);c.lineTo(x-5,y+1);c.lineTo(x+1,y+1);c.lineTo(x-3,y+10);c.lineTo(x+7,y-2);c.lineTo(x+1,y-2);c.closePath();c.fill()}if(e.stun>0){const x=OX+e.drawX*C+32,y=OY+e.drawY*C;c.fillStyle='#fff1bc';c.font='bold 19px Georgia';c.textAlign='center';c.fillText('✦',x-13,y+5);c.fillText('✦',x+14,y+5)}}actor(c,state.player,state.time,true);
  for(const p of state.particles){c.globalAlpha=Math.min(1,p.life*2);c.fillStyle=p.color;c.fillRect(p.x,p.y,p.size,p.size)}c.globalAlpha=1;
  c.fillStyle='#eed5ac';c.font='bold 14px Trebuchet MS';c.textAlign='left';c.fillText(state.cfg.kick?'KICK BOOTS EQUIPPED':'TURN CORNERS TO ESCAPE',66,656);c.textAlign='right';c.fillText(`RANGE ${state.cfg.range}  •  ${2-state.bombs.length}/2 CHARGES  •  SHIELDS ${state.shields}`,894,656);
  if(state.mode==='paused'){c.fillStyle='#203938bb';c.fillRect(64,48,832,576);c.fillStyle='#fff0cd';c.font='bold 44px Georgia';c.textAlign='center';c.fillText('WORKSHOP PAUSED',480,330)}
  }
  window.ClockworkArt={draw,OX,OY,C};
})();
