// Reproducible artwork edit — Agent Yoda, IC-20261123T1312Z-YODA.
const fs=require('fs'),path=require('path'),dir=path.resolve(__dirname,'..');
let s=fs.readFileSync(path.join(__dirname,'baseline.js'),'utf8').replace(/\r\n/g,'\n');
const helpers=`// Printmaking artwork: deterministic cached paper and eight lino tile variants.
// All art uses logical board coordinates; never advances or randomizes game state.
const pressArt=(()=>{
  const paper=document.createElement('canvas');paper.width=960;paper.height=600;
  const g=paper.getContext('2d');
  g.fillStyle='#eadab3';g.fillRect(0,0,960,600);
  for(let i=0;i<1700;i++){
    const x=(i*173+i*i*7)%960,y=(i*257+i*i*3)%600;
    g.fillStyle=i%3?'#b19d7020':'#fff9e244';g.fillRect(x,y,1+i%4,.6);
  }
  g.fillStyle='#173f45';g.fillRect(0,0,960,66);
  g.strokeStyle='#91a49355';g.lineWidth=1;
  g.beginPath();g.moveTo(128,57);g.lineTo(832,57);g.stroke();
  // Printed margin furniture stays outside the playable paper.
  g.strokeStyle='#173f4540';
  for(const x of [BX-15,BX+W*C+15])for(const y of [BY-15,BY+H*C+15]){
    g.beginPath();g.moveTo(x-7,y);g.lineTo(x+7,y);g.moveTo(x,y-7);g.lineTo(x,y+7);g.stroke();
  }
  g.save();g.translate(52,348);g.rotate(-Math.PI/2);g.fillStyle='#173f4599';
  g.font='700 11px Arial';g.letterSpacing='3px';g.fillText('THE POSTER PRESS',0,0);g.restore();
  for(let i=0;i<3;i++){g.fillStyle=['#173f45','#b24631','#e7a940'][i];g.fillRect(884,448+i*20,14,14);}
  g.fillStyle='#f8f1d7';g.fillRect(BX-7,BY-7,W*C+14,H*C+14);
  g.fillStyle='#e1d2ac';g.fillRect(BX,BY,W*C,H*C);
  // Fine cotton fibres make the empty stock distinct from solid teal printed land.
  g.save();g.beginPath();g.rect(BX,BY,W*C,H*C);g.clip();
  for(let i=0;i<1300;i++){
    const x=BX+(i*137+i*i*3)%(W*C),y=BY+(i*79+i*i*5)%(H*C);
    g.fillStyle=i%2?'#9e895219':'#fff9e84d';g.fillRect(x,y,2+i%4,.65);
  }
  g.restore();
  const tiles=[];
  for(let variant=0;variant<8;variant++){
    const tile=document.createElement('canvas');tile.width=C;tile.height=C;const t=tile.getContext('2d');
    t.fillStyle='#1d6063';t.fillRect(0,0,C,C);
    t.fillStyle=variant%4===0?'#74a5a0':'#397f7e';t.fillRect(2,2,C-4,C-4);
    t.fillStyle='#d8dfb52c';t.fillRect(2,2,C-4,1);
    t.strokeStyle='#173f452e';t.lineWidth=.65;
    t.beginPath();for(let j=0;j<3;j++){const y=6+j*5;t.moveTo(5,y);t.lineTo(17,y-2)}t.stroke();
    for(let j=0;j<7;j++){t.fillStyle=j%2?'#c9d8b51f':'#123b3d21';t.fillRect(3+(j*7+variant*3)%15,3+(j*11+variant)%15,1,.7);}
    if(variant>=4){t.fillStyle='#d9ddbb';t.beginPath();t.arc(11,11,2.5,0,7);t.fill();}
    tiles.push(tile);
  }
  return{paper,tiles};
})();
`;
s=s.replace('function drawMarks(){',helpers+'function drawMarks(){');
s=s.replace("ctx.fillStyle='#173f45';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 13px Arial';",`ctx.strokeStyle=mark.claimed?'#b6b791':'#fff1bd';ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(0,0,9.2,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#173f45';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 15px Arial';`);
const begin=s.indexOf('function draw(){'),headEnd=s.indexOf("ctx.fillStyle='#173f45';ctx.fillRect(0,0,960,66);",begin);
s=s.slice(0,begin)+"function draw(){ctx.drawImage(pressArt.paper,0,0);"+s.slice(headEnd);
// Header geometry stays unchanged. The paper cache already includes board and blank stock.
s=s.replace("ctx.font='700 16px Arial';ctx.fillText", "ctx.font='700 20px Arial';ctx.fillText");
const boardStart=s.indexOf("ctx.fillStyle='#f8f1d7';ctx.fillRect(BX-7",s.indexOf('function draw(){'));
const boardEnd=s.indexOf("ctx.strokeStyle='#183f45';",boardStart);
s=s.slice(0,boardStart)+`for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const v=cell(x,y);if(v===0)continue;const px=BX+x*C,py=BY+y*C;
  if(v===1){const variant=(x+y)%4+((x*7+y*11)%23===0?4:0);ctx.drawImage(pressArt.tiles[variant],px,py);}
  else{ctx.fillStyle='#b24631';ctx.fillRect(px,py,C,C);ctx.fillStyle='#fff0c8';ctx.fillRect(px+7,py+7,8,8);}
}`+s.slice(boardEnd);
// Keep original wing ellipses, body ellipse, rotation and animation; clip etched detail inside them.
const wing="ctx.ellipse(-10,-3,11,6,Math.sin(moth.wing)*.5,0,7);ctx.ellipse(10,-3,11,6,-Math.sin(moth.wing)*.5,0,7);ctx.fill();";
s=s.replace(wing,wing+`ctx.save();ctx.clip();ctx.strokeStyle='#f0b677';ctx.lineWidth=.8;ctx.beginPath();
for(const side of [-1,1]){ctx.moveTo(side*4,-3);ctx.lineTo(side*20,-4);ctx.moveTo(side*9,-3);ctx.lineTo(side*15,-8);ctx.moveTo(side*10,-3);ctx.lineTo(side*17,2);}ctx.stroke();
ctx.fillStyle='#643a35';for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(side*14,-3,2.1,2.1,0,0,7);ctx.fill();}ctx.restore();`);
s=s.replace("ctx.ellipse(0,0,6,11,0,0,7);ctx.fill();",`ctx.ellipse(0,0,6,11,0,0,7);ctx.fill();
ctx.strokeStyle='#84968a';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(0,7);ctx.moveTo(-4,3);ctx.lineTo(4,3);ctx.moveTo(-3,6);ctx.lineTo(3,6);ctx.stroke();`);
s=s.replace("ctx.fillStyle='#173f45';ctx.fillRect(-3,-5,6,10);ctx.restore();",`ctx.strokeStyle='#fff1bb';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,8.7,0,7);ctx.stroke();
ctx.fillStyle='#173f45';ctx.fillRect(-3,-5,6,10);
ctx.fillStyle='#f9e4a0';ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(-2,2);ctx.lineTo(0,4);ctx.lineTo(2,2);ctx.closePath();ctx.fill();
ctx.strokeStyle='#173f45';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(0,2);ctx.stroke();ctx.restore();`);
s=s.replace("ctx.font='700 15px Arial';ctx.fillText(state.drawing", "ctx.font='700 18px Arial';ctx.fillText(state.drawing");
fs.writeFileSync(path.join(dir,'game.js'),s);
let css=fs.readFileSync(path.join(__dirname,'baseline.css'),'utf8');
css+=`\n/* Agent Yoda — cotton-stock poster press; presentation only. */
body{background-color:#dfcfaa;background-image:repeating-linear-gradient(115deg,#ffffff08 0 1px,transparent 1px 6px)}
header{box-shadow:0 2px 0 #173f4520}.hud small{color:#4d5b50;font-size:10px}.hud b{font-variant-numeric:tabular-nums}
button{box-shadow:inset 0 1px 0 #ffffff30,inset 0 -2px 0 #0000001a}
#game-shell{box-shadow:7px 8px 0 #173f4533,0 0 0 1px #f8f1d7}
.modal-card{background-image:repeating-linear-gradient(0deg,#a4936810 0 1px,transparent 1px 5px)}
@media(max-width:900px){header{padding-left:12px;padding-right:108px}.hud{gap:10px}.hud small{font-size:8px;letter-spacing:.06em}.hud b{font-size:12px}.brand small{font-size:7px}#game-shell{box-shadow:none}}
@media(max-width:700px){.hud{gap:9px}.hud small{font-size:8px}.hud b{font-size:12px}}
@media(max-width:599px) and (orientation:portrait){header{padding-left:8px;gap:8px}.brand{font-size:14px}.hud{gap:5px}.hud small{font-size:7px}.hud b{font-size:10px}}
`;
fs.writeFileSync(path.join(dir,'style.css'),css);
