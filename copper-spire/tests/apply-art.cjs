// Agent Yoda — CS-20261124T1910Z-YODA. Reapply art from the saved original; geometry untouched.
const fs=require('fs'),path=require('path'),d=__dirname;let s=fs.readFileSync(path.join(d,'baseline-art.js'),'utf8').replace(/\r\n/g,'\n');
const block=(name,text)=>'\n/* GRAPHICS ADDITION '+name+' */\n'+text+'\n/* END GRAPHICS ADDITION */';
s=s.replace('  // Observatory panelling',block('brushed observatory cabinet',`  // Quiet brushed plum enamel, restricted to the cabinet outside the instrument.
  g.save();g.lineWidth=1;
  for(let i=0;i<550;i++){const x=32+(i*179%896),y=110+(i*71%556);if(Math.hypot(x-CX,y-CY)<R+53)continue;g.strokeStyle=i%3?'#ecc5a305':'#090b1710';g.beginPath();g.moveTo(x,y);g.lineTo(x+4+i%15,y);g.stroke();}
  // Engraved star-map arcs in the empty quadrants; no markings within shooting lanes.
  for(const x of [126,834])for(const y of [182,594]){circle(g,x,y,42,null,'#bb8c6a20');circle(g,x,y,36,null,'#bb8c6a16');g.strokeStyle='#b78e6b24';g.beginPath();g.moveTo(x-49,y);g.lineTo(x+49,y);g.moveTo(x,y-49);g.lineTo(x,y+49);g.stroke();for(let i=0;i<4;i++){const a=i*TAU/4+.35;circle(g,x+Math.cos(a)*36,y+Math.sin(a)*36,2,'#d9b58a40');}}
  g.restore();`)+ '\n  // Observatory panelling');
s=s.replace('  return c;',block('engraved instrument finish',`  // Rolled copper bead and dark inset: preserve the original 12-spoke rim and grid.
  g.strokeStyle='#e8b58a45';g.lineWidth=1;g.strokeRect(20,80,920,608);g.strokeStyle='#0e101577';g.strokeRect(29,89,902,590);
  for(let i=0;i<12;i++){const p=point(i+.5,1.12);g.strokeStyle='#513a36';g.lineWidth=1;g.beginPath();g.moveTo(p.x-2,p.y-1);g.lineTo(p.x+2,p.y+1);g.stroke();}
  for(const x of [44,916])for(const y of [104,660]){g.strokeStyle='#493537';g.lineWidth=1.5;g.beginPath();g.moveTo(x-3,y-2);g.lineTo(x+3,y+2);g.stroke();}
  // Satin copper gauge housings and ivory dial registration, clear of the active tunnel.
  for(const x of [102,858]){g.save();g.translate(x,CY);g.strokeStyle='#e6b48b70';g.lineWidth=1;g.strokeRect(-40,-90,80,180);g.strokeStyle='#150f1e99';g.strokeRect(-38,-88,76,176);
   for(const a of [-1,1])for(const b of [-1,1]){circle(g,a*34,b*84,2.6,'#a47559','#ddb18a');g.strokeStyle='#3a2833';g.beginPath();g.moveTo(a*34-1.5,b*84);g.lineTo(a*34+1.5,b*84);g.stroke();}
   circle(g,0,-14,33,null,'#e4af7a50');circle(g,0,-14,22,null,'#c89e7628');circle(g,0,-14,2.8,'#efcc9c','#493344');
   for(let i=0;i<5;i++){g.strokeStyle='#c99e7445';g.beginPath();g.moveTo(-20,28+i*3);g.lineTo(20,28+i*3);g.stroke();}
   g.fillStyle='#2e2030';g.fillRect(-33,48,66,22);g.strokeStyle='#aa7f5f77';g.strokeRect(-33,48,66,22);g.fillStyle='#f0c99e';g.textAlign='center';g.font='12px monospace';g.fillText('DEPTH '+level,0,63);g.restore();}
  // Re-engrave the caption on a dark nameplate for clear desktop reading.
  g.fillStyle='#281d2b';g.fillRect(CX-135,88,270,16);g.strokeStyle='#bc8d6655';g.strokeRect(CX-135,88,270,16);g.fillStyle='#ecc8a3';g.font='13px Georgia';g.textAlign='center';g.fillText('THE COPPER OBSERVATORY',CX,100);`)+ '\n  return c;');
s=s.replace('  // Copper pin joints',block('enamel machine insets',`  // All details remain inside the original actor paths; warnings and pins draw last.
  g.save();g.lineWidth=1;g.strokeStyle='#fff1d28c';
  if(e.type==='needle'){path(g,[[0,-s*.65],[s*.29,s*.43],[0,s*.25],[-s*.29,s*.43]],'#a9825744',null);g.beginPath();g.moveTo(0,-s*.68);g.lineTo(0,s*.2);g.stroke();}
  else if(e.type==='armor'){for(const sign of [-1,1]){path(g,[[sign*s*.74,-s*.39],[sign*s*.45,-s*.55],[sign*s*.45,s*.55],[sign*s*.74,s*.35]],e.hp===2?'#172c3b55':'#38272d55',null);g.beginPath();g.moveTo(sign*s*.72,-s*.3);g.lineTo(sign*s*.72,s*.3);g.stroke();}g.beginPath();g.moveTo(-s*.4,-s*.65);g.lineTo(0,-s*.83);g.lineTo(s*.4,-s*.65);g.stroke();}
  else if(e.type==='flip'){path(g,[[-s*.78,-s*.65],[-s*.78,s*.65],[-s*.18,0]],'#642b3d66',null);path(g,[[s*.78,-s*.65],[s*.78,s*.65],[s*.18,0]],'#ffd2ac33',null);}
  else if(e.type==='surge'){for(const sign of [-1,1]){path(g,[[sign*s*.67,-s*.45],[sign*s*.43,s*.58],[sign*s*.26,s*.32]],'#643b3255',null);g.beginPath();g.moveTo(sign*s*.52,-s*.35);g.lineTo(sign*s*.38,s*.22);g.stroke();}}
  else{g.strokeStyle='#652e4055';g.lineWidth=2;g.beginPath();g.moveTo(-s*.65,s*.1);g.lineTo(0,s*.76);g.lineTo(s*.65,s*.1);g.stroke();g.strokeStyle='#ffe7bd99';g.lineWidth=1;g.beginPath();g.moveTo(-s*.66,-s*.1);g.lineTo(0,-s*.76);g.lineTo(s*.66,-s*.1);g.stroke();}
  g.restore();`)+ '\n  // Copper pin joints');
fs.writeFileSync(path.join(d,'../art.js'),s);
const css=fs.readFileSync(path.join(d,'baseline-style.css'),'utf8');fs.writeFileSync(path.join(d,'../style.css'),css+`\n/* Agent Yoda — CS-20261124T1910Z-YODA: instrument fascia; original layout/targets retained. */\n#hud{background:linear-gradient(100deg,#2d202b,#392b32 48%,#2b202a);box-shadow:inset 0 1px #efc39a44,inset 0 -3px #110f1955}\n#hud small{font-size:11px;color:#ead4bf}#hud strong{text-shadow:0 1px 1px #0008}.brand small{font-size:10px}.tools button{box-shadow:inset 0 1px #eac8a22b}\nbody.touch-device #hud small{font-size:9px}body.touch-device #hud{padding:1px 3px;background:linear-gradient(100deg,#2d202b,#392b32 48%,#2b202a)}\n`);
