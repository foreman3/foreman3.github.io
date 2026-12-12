// Agent Yoda — CB-20261123T1912Z-YODA. Reproducible artwork-only transformation.
const fs=require('fs'),path=require('path');const dir=path.resolve(__dirname,'..');let art=fs.readFileSync(path.join(__dirname,'baseline-art.js'),'utf8').replace(/\r\n/g,'\n');
function replace(a,b){if(!art.includes(a))throw Error('Missing artwork anchor: '+a.slice(0,80));art=art.replace(a,b)}
replace("s.fillStyle=y%64?'#9d7353':'#936b4e'","s.fillStyle=y%64?'#926948':'#896145'");
replace("  box(s,42,26,876,620",`  // Static satin walnut grain, stamped frame and sage linoleum: built once.
  s.strokeStyle='#e9c79326';s.lineWidth=.65;
  for(let i=0;i<760;i++){const x=(i*131+17)%960,y=(i*71+9)%672;s.beginPath();s.moveTo(x,y);s.bezierCurveTo(x+7,y-2,x+19,y+2,x+30+(i%13),y);s.stroke()}
  s.fillStyle='#402b2028';for(let i=0;i<460;i++)s.fillRect((i*73)%960,(i*197)%672,1+(i%3),.7);
  box(s,42,26,876,620`);
replace("(x+y)%2?'#b6c4b0':'#bfccbb'","(x+y)%2?'#b7c2b3':'#c2cabb'");
replace("  box(s,359,8,242,27",`  for(let y=0;y<9;y++)for(let x=0;x<13;x++){
    const px=OX+x*C,py=OY+y*C;s.strokeStyle='#eff3dc33';s.lineWidth=.7;
    for(let i=0;i<9;i++){const u=7+(i*13+x*11+y*7)%48,v=8+(i*19+x*7+y*13)%47;s.beginPath();s.moveTo(px+u,py+v);s.lineTo(px+u+3,py+v+1);s.stroke()}
  }
  // Steel frame bead and small engraved corner chevrons stay outside the maze.
  s.strokeStyle='#f1ddaf88';s.lineWidth=1;s.strokeRect(49,33,862,606);
  for(const x of [75,885])for(const y of [16,639]){s.strokeStyle='#e4c99388';s.beginPath();s.moveTo(x-12,y);s.lineTo(x,y+3);s.lineTo(x+12,y);s.stroke()}
  box(s,359,8,242,27`);
replace("s.font='bold 12px Trebuchet MS'","s.font='bold 13px Trebuchet MS'");
replace('  function tile(c,x,y,type)', '  function paintTile(c,x,y,type)');
replace("40,32,4,'#648a7b'","40,32,4,'#527968'");
replace("for(const dx of [9,55])for(const dy of [8,46])",`// Rolled steel lip, enamel reflection, inset cooling grille and screw slots.
      c.strokeStyle='#e4e7c699';c.lineWidth=1;c.beginPath();c.moveTo(px+9,py+38);c.lineTo(px+9,py+12);c.quadraticCurveTo(px+9,py+7,px+15,py+7);c.lineTo(px+48,py+7);c.stroke();
      c.fillStyle='#294c3d55';c.fillRect(px+15,py+32,34,7);c.fillStyle='#aac2a2';for(let i=0;i<4;i++)c.fillRect(px+18+i*8,py+32,3,6);
      c.strokeStyle='#36594a';c.beginPath();c.moveTo(px+15,py+43);c.lineTo(px+48,py+43);c.stroke();
      c.strokeStyle='#eef1d233';c.beginPath();c.moveTo(px+14,py+23);c.lineTo(px+43,py+23);c.stroke();
      for(const dx of [9,55])for(const dy of [8,46])`);
replace("c.arc(px+dx,py+dy,2.5,0,7);c.fill()", "c.arc(px+dx,py+dy,2.5,0,7);c.fill();c.strokeStyle='#6c7656';c.lineWidth=1;c.beginPath();c.moveTo(px+dx-1.3,py+dy);c.lineTo(px+dx+1.3,py+dy);c.stroke()");
replace("c.strokeStyle='#8a5d39';c.lineWidth=6",`// Plank grain is below the original diagonal brace; no crate bounds change.
      c.strokeStyle='#8d5e3e66';c.lineWidth=.75;for(let i=0;i<7;i++){const yy=py+10+i*6;c.beginPath();c.moveTo(px+10,yy);c.bezierCurveTo(px+23,yy-3,px+33,yy+3,px+51,yy);c.stroke()}
      c.strokeStyle='#f8dca355';c.beginPath();c.moveTo(px+9,py+7);c.lineTo(px+54,py+7);c.stroke();
      c.strokeStyle='#8a5d39';c.lineWidth=6`);
replace('  function actor(c,a,t,player=false)',`  // Reuse two 64px tile images instead of rebuilding small material details each frame.
  const tileSprites=[null,1,2].map(type=>{if(!type)return null;const image=document.createElement('canvas');image.width=C;image.height=C;const q=image.getContext('2d');q.translate(-OX,-OY);paintTile(q,0,0,type);return image});
  function tile(c,x,y,type){if(tileSprites[type])c.drawImage(tileSprites[type],OX+x*C,OY+y*C)}
  function actor(c,a,t,player=false)`);
replace("box(c,-18,-14+bob,36,35,7,color,'#304d4c');box",`box(c,-18,-14+bob,36,35,7,color,'#304d4c');
    // Lithographed tin highlights and seams, kept inside the original silhouettes.
    c.fillStyle='#fff0c333';c.fillRect(-14,-10+bob,4,23);c.fillStyle='#152f3344';c.fillRect(12,-9+bob,3,24);
    c.strokeStyle='#f4e6c877';c.lineWidth=1;c.beginPath();c.moveTo(-12,15+bob);c.lineTo(11,15+bob);c.stroke();
    c.fillStyle='#d8cfb7';for(const x of [-12,12]){c.beginPath();c.arc(x,-7+bob,1.4,0,7);c.fill()}
    if(!player&&a.hp<=1){box(c,-9,0+bob,18,10,2,'#29494788');c.fillStyle='#e7d3a5';for(let i=0;i<3;i++)c.fillRect(-5+i*4,3+bob,2,4)}
    box`);
replace("box(c,-15,-22+bob,30,13,4,'#304d4c');",`c.strokeStyle='#fdf0cf99';c.lineWidth=1;c.beginPath();c.moveTo(-15,-25+bob);c.lineTo(13,-25+bob);c.stroke();
    box(c,-15,-22+bob,30,13,4,'#304d4c');`);
replace("gear(c,0,7+bob,6,'#e8ca8d');",`c.strokeStyle='#f7cfad';c.lineWidth=1;c.beginPath();c.moveTo(-17,-32+bob);c.lineTo(16,-32+bob);c.stroke();
    gear(c,0,7+bob,6,'#e8ca8d');`);
replace("c.fillStyle='#e1c38b';c.fillRect(-7,-25,14,10)",`c.strokeStyle='#a0b8b5';c.lineWidth=1;c.beginPath();c.moveTo(-17,10);c.lineTo(-17,-9);c.quadraticCurveTo(-17,-12,-13,-12);c.lineTo(14,-12);c.stroke();
    c.fillStyle='#142d3544';c.fillRect(14,-8,4,19);c.fillStyle='#f3deb0';for(const x of [-17,17])for(const y of [-10,12])c.fillRect(x-1,y-1,2,2);
    c.fillStyle='#e1c38b';c.fillRect(-7,-25,14,10)`);
replace("c.font='bold 11px Trebuchet MS'","c.font='bold 14px Trebuchet MS'");
fs.writeFileSync(path.join(dir,'art.js'),art);
let css=fs.readFileSync(path.join(__dirname,'baseline-style.css'),'utf8').replace(/\r\n/g,'\n');css+=`\n/* Agent Yoda — original tin-toy workshop, satin enamel and engraved instrument fascia. */
body{background:radial-gradient(ellipse at 50% 30%,#65786d,#304844 65%,#203331)}
.brand{text-shadow:0 2px 0 #172e2b55}.brand small{color:#d2ddc9}
#hud{background:linear-gradient(100deg,#f2e4c4,#f8efd9 48%,#e9d9b7);box-shadow:inset 0 1px 0 #fff5de}
#hud small{font-size:10px;color:#42605a}#hud strong{text-shadow:0 1px #fff8e3}
#board{border-color:#dfb97a}#status{background:#1c3532;color:#fff0ce}
.tools button{box-shadow:inset 0 1px #d8ddc51a}.hint{color:#e1e5cf}
body.touch-device #hud small{font-size:9px}
`;
fs.writeFileSync(path.join(dir,'style.css'),css);console.log('Applied original-silhouette material detail and cached tiles');
