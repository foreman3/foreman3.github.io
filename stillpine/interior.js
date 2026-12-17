import * as T from './vendor/three.module.min.js';
import {pieces,white,dark} from './scenery.js';
import {random} from './mountain.js';

const oak=0x8b4b29,walnut=0x462719,brass=0xdca459,leather=0x802e1c,cream=0xf3dab2;
export function canvasMap(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  return map;
}
function boards(floor){
  const rand=random(floor?80:46);
  return canvasMap(512,512,ctx=>{
    for(let j=0;j<8;j++){
      const y=j*64;
      ctx.fillStyle='hsl('+(19+rand()*9)+' 48% '+((floor?26:36)+rand()*9)+'%)';
      ctx.fillRect(0,y,512,64);
      for(let n=0;n<190;n++){
        const k=y+rand()*64;
        ctx.strokeStyle=rand()>.41?'#40170429':'#ffe8bf21';
        ctx.lineWidth=.34+rand()*1.46;ctx.beginPath();ctx.moveTo(-3,k);
        ctx.bezierCurveTo(140,k+rand()*16-8,265,k+rand()*11-6,520,k);ctx.stroke();
      }
      ctx.fillStyle='#210e0977';ctx.fillRect(0,y,512,3);
      ctx.fillStyle='#ffdaa74d';ctx.fillRect(0,y+3,512,2);
      ctx.fillStyle='#24110a88';ctx.fillRect((j*197)%512,y,2,64);
      for(let k=0;k<2;k++){
        const x=rand()*512,Y=y+12+rand()*41;
        for(let i=1;i<6;i++){
          ctx.strokeStyle='#41170645';ctx.beginPath();ctx.ellipse(x,Y,i*4,i*1.27,0,0,7);ctx.stroke();
        }
      }
    }
  });
}
function textile(){
  return canvasMap(512,512,ctx=>{
    ctx.fillStyle='#862e18';ctx.fillRect(0,0,512,512);
    for(let j=0;j<8;j++){
      ctx.fillStyle=['#18363a','#e2ae65','#ab542a','#532924'][j%4];
      ctx.fillRect(0,j*64,512,9);
      for(let i=0;i<8;i++){
        ctx.save();ctx.translate(i*64+32,j*64+35);ctx.rotate(.785);
        ctx.fillStyle=(j+i)%2?'#d59a5c':'#203c3e';
        ctx.fillRect(-17,-17,34,34);ctx.fillStyle='#782619';ctx.fillRect(-10,-10,20,20);ctx.restore();
      }
    }
    ctx.fillStyle='#240e0c50';
    for(let i=0;i<512;i+=3)ctx.fillRect(i,0,1,512);
  });
}

export function interior(scene){
  const rand=random(84546);
  const timber=boards(false),floorboard=boards(true);
  const mat=new Map();
  function panel(map,x,y,z,w,h,yaw=0,pitch=0,rx=1,ry=1){
    const g=new T.PlaneGeometry(w,h);
    const uv=g.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*rx,uv.getY(j)*ry);
    if(!mat.has(map))mat.set(map,new T.MeshLambertMaterial({map,side:T.DoubleSide}));
    const m=new T.Mesh(g,mat.get(map));
    m.position.set(x,y,z);m.rotation.set(pitch,yaw,0,'YXZ');scene.add(m);return m;
  }
  function plaque(title,x,y,z,w,rot=0,pine=true){
    const map=canvasMap(640,132,(c,W,H)=>{
      c.fillStyle=pine?'#0d3d38':'#632b14';c.fillRect(0,0,W,H);c.strokeStyle='#eec487';c.lineWidth=5;c.strokeRect(8,8,W-16,H-16);
      c.fillStyle='#ffefd4';c.font='bold 58px Georgia';c.textAlign='center';c.fillText(title,W/2,85,570);
    });
    const m=panel(map,x,y,z,w,w*.21,rot);
    m.material=new T.MeshBasicMaterial({map});
  }
  function wall(x,z,w,rot=0,h=4.65,y=0){
    panel(timber,x,y+h/2,z,w,h,rot,0,w/3,h/2.4);
  }
  function floor(x,z,w,d,y=0,ceiling=false){
    panel(floorboard,x,y,z,w,d,0,ceiling?Math.PI/2:-Math.PI/2,w/4,d/2);
  }
  const b=pieces(),lit=pieces();
  const stain=canvasMap(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'#070200cb');g.addColorStop(.61,'#17060185');g.addColorStop(1,'#15080200');
    c.fillStyle=g;c.fillRect(0,0,96,96);
  });
  function shadow(x,z,w,d,y=.018){
    const m=panel(stain,x,y,z,w,d,0,-Math.PI/2);
    m.material.transparent=true;m.material.depthWrite=false;
  }
  function pendant(x,y,z){
    b.rod(walnut,[x,y,z],[x,4.65,z],.025);
    b.cone(0x184846,x,y+.12,z,.392,.39,.392);
    lit.ball(0xffcd71,x,y-.043,z,.218,.137,.218);
    b.pole(brass,x,y-.061,z,.356,.035);
  }
  function window(x,z,w,rot=0){
    wall(x,z,w,rot,.72);
    wall(x,z,w,rot,1.08,3.57);
    for(let i=0;i<=3;i++){
      const a=(i/3-.5)*w;
      b.box(walnut,x+a*Math.cos(rot),2.12,z-a*Math.sin(rot),.12,3.06,.164,0,rot);
    }
    for(const y of [.77,2.98,3.58])b.box(oak,x,y,z,w,.14,.27,0,rot);
  }
  function chair(x,z,yaw,c=leather){
    const seat=pieces();
    seat.box(walnut,0,.31,0,1.14,.37,1.02);
    seat.box(c,0,.56,-.035,1.06,.31,1.01);
    seat.box(c,0,1.01,.45,1.15,1.24,.3,-.13);
    for(const k of [-1,1]){
      seat.box(c,k*.538,.63,0,.232,.617,1.08);
      seat.ball(c,k*.52,.9,-.017,.146,.139,.55);
      seat.ball(c,k*.497,1.23,.281,.136,.446,.171);
      for(const j of [-1,1])seat.pole(walnut,k*.431,.15,j*.367,.08,.29);
      for(let i=0;i<5;i++)seat.ball(brass,k*.51,.5+i*.092,-.545,.024,.024,.02);
    }
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)seat.ball(0x542110,(i-1.5)*.212,.88+j*.247,.255+j*.03,.032,.032,.032);
    const m=seat.mesh();if(z<-6)m.scale.set(.82,1,.91);m.position.set(x,0,z);m.rotation.y=yaw;scene.add(m);shadow(x,z,2.2,2.2);
  }
  floor(0,0,12,12);floor(0,0,12,12,4.65,true);
  wall(0,6,12,Math.PI);wall(-6,0,12,Math.PI/2);
  wall(6,5.3,1.4,-Math.PI/2);window(6,-2.26,7.48,-Math.PI/2);
  window(-4,-6,4);wall(0,-6,4);window(2.6,-6,1.2);
  wall(5.92,-6,.16);wall(4.5,-6,2.6,0,1.62,3.03);
  plaque('TERRACE',4.52,3.31,-5.83,2.13);
  plaque('GIFT SHOP  ↓',5.88,3.33,3.05,2.51,-Math.PI/2);
  wall(6,3.04,3.14,-Math.PI/2,1.64,3.01);
  for(let j=-6;j<7;j+=3){
    b.box(walnut,0,4.39,j,12.3,.42,.37);
    for(const k of [-1,1]){
      b.box(walnut,5.865*k,2.2,j,.24,4.4,.31);
      b.rod(oak,[k*5.83,3.12,j],[k*4.36,4.36,j],.136);
    }
  }
  for(const z of [-4.1,-1.3,1.45,4.33])pendant(-3.65,2.67,z);
  pendant(3.32,2.48,1.37);pendant(.1,3.36,4.81);
  // Tall masonry hearth, recessed firebox and stacked birch.
  b.box(0x302726,0,2.29,-5.62,3.65,4.58,.78);
  b.box(0x120f12,0,1.14,-5.18,2.72,1.98,.21);
  for(let j=0;j<14;j++){
    const count=j<6?2:5;
    for(let i=0;i<count;i++){
      const x=j<6?(i?1:-1)*1.562:(i-2)*.752;
      const col=[0x987960,0x594e49,0x847062,0x746862,0x685445][Math.floor(rand()*5)];
      b.box(col,x,j*.337+.165,-5.175,j<6?.633:.736,.316,.45+rand()*.22);
    }
  }
  b.box(0x675046,0,.103,-5.01,3.84,.2,1.26);
  b.box(walnut,0,2.14,-4.92,4.29,.217,.59);
  b.box(oak,0,2.262,-4.92,4.32,.062,.61);
  plaque('S T I L L P I N E',0,2.74,-4.73,2.44,0,false);
  for(const k of [-1,1]){
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      const x=k*(1.996+i*.194),y=.117+j*.192,z=-4.82+rand()*.09;
      b.rod(0x60442d,[x,y,-5.75],[x,y,z],.101);b.rod(cream,[x,y,z],[x,y,z+.009],.084);
    }
    for(let i=0;i<3;i++){
      const h=.14+rand()*.211;
      b.pole(cream,k*(1.32+i*.19),2.3+h/2,-4.826,.066,h);
      lit.ball(0xffd994,k*(1.32+i*.19),2.34+h,-4.826,.032,.074,.032);
    }
  }
  panel(textile(),0,.009,-2.469,4.98,3.86,0,-Math.PI/2);
  chair(.99,-1.48,.29);chair(-1.684,-2.56,-.52,0x18403d);
  chair(1.96,1.38,-Math.PI/2,0x245450);chair(4.82,1.38,Math.PI/2,0x245450);
  b.pole(oak,3.36,.838,1.387,.975,.128);b.pole(walnut,3.36,.42,1.387,.17,.84);
  shadow(3.36,1.38,2.51,2.51);
  for(let i=0;i<3;i++){
    b.pole(cream,3.36+i*.091,.991,1.35,.04,.197);
    lit.ball(0xffbb60,3.36+i*.091,1.13,1.35,.025,.057,.025);
  }
  // Bar, backlit shelves, brass rails, stools and taps.
  b.box(walnut,-4.57,.55,0,1.14,1.1,7);
  for(let i=0;i<31;i++)b.box(i%2?0x904630:0x71402d,-3.99,.578,-3.32+i*.22,.1,1.065,.206);
  b.box(oak,-4.54,1.16,0,1.46,.17,7.17);
  b.box(brass,-3.803,1.118,0,.03,.044,7.16);
  b.rod(brass,[-3.724,.25,-3.5],[-3.724,.25,3.5],.034);
  for(let j=0;j<3;j++){
    const y=1.29+j*.592;
    b.box(oak,-5.71,y,0,.51,.099,7.92);
    lit.box(0xffbd67,-5.493,y-.059,0,.027,.025,7.79);
    for(let i=0;i<25;i++){
      const z=-3.71+i*.304,h=.19+.148*rand(),c=[0x21705a,0xb35517,0x822b19,0x7fb2b0][i%4];
      b.pole(c,-5.665,y+.05+h/2,z,.085,h);
      b.pole(cream,-5.665,y+.15,z,.087,.108);
      b.pole(c,-5.665,y+h+.096,z,.04,.123);
      b.pole(brass,-5.665,y+h+.16,z,.044,.04);
    }
  }
  plaque('P I N E   B A R',-5.604,3.42,0,4.1,Math.PI/2);
  for(let i=-1;i<=1;i++){
    b.pole(brass,-4.35,1.48,i*.23,.048,.52);b.rod(brass,[-4.35,1.64,i*.23],[-4.14,1.64,i*.23],.034);
    b.pole(dark,-4.175,1.74,i*.23,.029,.179);
  }
  for(const z of [-2.8,-1.54,1.81,3.02]){
    b.pole(walnut,-3.52,.41,z,.094,.82);b.pole(leather,-3.52,.824,z,.286,.13);
  }
  // Open deck looks out over the snowy tree line.
  floor(.6,-11.12,10.8,10.26);
  b.box(0xe1e9f8,0,-.375,-26,150,.22,56);
  for(let i=0;i<=20;i++){
    const x=-4.7+i*.526;
    b.pole(walnut,x,.58,-16.003,.063,1.16);
    if(i%2===0)lit.ball(0xffbb56,x,2.9-.48*Math.abs(Math.sin(i*.315)),-15.98,.083,.117,.083);
    if(i<20)b.rod(walnut,[x,2.95-.48*Math.abs(Math.sin(i*.315)),-15.98],[x+.526,2.95-.48*Math.abs(Math.sin((i+1)*.315)),-15.98],.016);
  }
  for(const k of [-4.72,5.84]){
    b.pole(oak,k,1.51,-16,.134,3.02);b.box(walnut,k,1,-11,.13,.154,10.11);
    for(let i=0;i<12;i++)b.pole(walnut,k,.5,-6-i*.834,.076,1.04);
  }
  b.box(oak,.55,1.11,-16,10.62,.164,.17);
  b.box(white,.55,1.219,-16,10.65,.065,.199);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    b.box(i%2?0x685c57:0x908075,2.16+1.05*Math.sin(a),.23,-11.55+1.05*Math.cos(a),.44,.461,.276,0,a);
  }
  for(const [x,z,yaw] of [[1.84,-8.84,-.15],[-.12,-13.77,-2.58],[4.3,-13.89,2.39]])chair(x,z,yaw,0x6d3e28);
  const trees=pieces();
  const firPlane=new T.PlaneGeometry();
  for(let i=0;i<56;i++){
    const h=4+rand()*8;
    trees.add(firPlane,white,rand()*72-36,h*.3-2.5,-28-rand()*11,h*.63,h,1);
  }
  for(const side of [-1,1])for(let i=0;i<36;i++){
    const h=5+rand()*9;
    trees.add(firPlane,white,side*(16+rand()*18),h*.37-2,-28+rand()*27,h*.65,h,1,0,-side*1.18);
  }
  const forest=trees.mesh(),tex=new T.TextureLoader().load('fir.webp');tex.colorSpace=T.SRGBColorSpace;
  forest.geometry.setAttribute('uv',new T.Float32BufferAttribute(Array(forest.geometry.attributes.position.count/4).fill([0,1,1,1,0,0,1,0]).flat(),2));
  forest.material=new T.MeshLambertMaterial({map:tex,alphaTest:.42,side:T.DoubleSide});scene.add(forest);
  // Downstairs is recessed beneath the deck.
  const Y=-3.6;
  floor(7.74,2.84,3.46,3.67);floor(7.74,-1,3.46,11.4,4.62,true);
  wall(9.49,-1.23,11.86,-Math.PI/2,8.31,Y);wall(7.73,4.65,3.5,Math.PI);
  wall(6.04,-2.61,7.99,Math.PI/2,8.18,Y);
  wall(7.742,-6.107,3.496,0,4.85,-.192);
  plaque('↓   STILLPINE GOODS',7.72,.575,-6.01,2.87);
  for(let i=0;i<20;i++){
    const h=-(i+1)*.18,z=.825-i*.35;
    b.box(i%2?oak:0x7c4124,7.75,h-.101,z,3.39,.2,.361);
    lit.box(0xffb665,7.75,h+.002,z+.149,3.37,.014,.022);
  }
  for(const x of [6.26,9.23])b.rod(brass,[x,1.01,1],[x,Y+1.01,-6],.042);
  floor(5.25,-10,8.5,8,Y);floor(5.25,-10,8.5,8,-.15,true);
  wall(9.5,-10,8,-Math.PI/2,3.45,Y);wall(1,-10,8,Math.PI/2,3.45,Y);
  wall(3.53,-6,5.06,Math.PI,3.45,Y);wall(6.59,-14,5.85,0,3.45,Y);
  wall(1.14,-14,.28,0,3.45,Y);
  plaque('STILLPINE   /   GOODS',6.4,-.995,-13.84,4.15);
  b.box(walnut,5.25,Y+.415,-10.71,2.25,.83,1.63);
  b.box(oak,5.25,Y+.9,-10.71,2.39,.14,1.78);
  const shirts=[0x225851,0xd78036,0xb4472e,0x345878];
  for(let k=0;k<4;k++){
    for(let i=0;i<4;i++)b.box(shirts[(k+i)%4],4.48+(k%2)*1.48,Y+1.02+i*.088,-11.12+Math.floor(k/2)*.82,.622,.084,.548);
    const z=-9-k*1.108,c=shirts[k];
    b.box(c,1.27,Y+1.52,z,.18,1.026,.73);
    for(const j of [-1,1])b.box(c,1.27,Y+1.8,z+j*.433,.18,.459,.296,j*.34);
    b.cone(white,1.379,Y+1.65,z,.121,.212,.127);
  }
  for(let j=0;j<3;j++){
    const z=-8.64-j*1.74;
    const poster=canvasMap(320,480,(c,w,h)=>{
      c.fillStyle=['#dc7832','#327478','#ba4940'][j];c.fillRect(0,0,w,h);
      c.fillStyle='#ffdf8d';c.beginPath();c.arc(205,139,83,0,7);c.fill();
      for(let k=0;k<3;k++){
        c.fillStyle=['#f5ebd4','#497e81','#123842'][k];
        c.beginPath();c.moveTo(-24,h);
        for(let n=0;n<9;n++)c.lineTo(n*42,213+55*k-rand()*124);
        c.lineTo(w,h);c.fill();
      }
      c.fillStyle='#fff0c9';c.font='bold 41px Georgia';c.textAlign='center';c.fillText('STILLPINE',160,403);
      c.font='22px Georgia';c.fillText(['SUNBEAM','PIONEER','NORTH FACE'][j],160,441);
    });
    panel(poster,9.42,-1.83,z,1.29,1.94,-Math.PI/2);
  }
  // Unmarked dog-leg passage behind the showroom.
  const corridor=(x,z,w,d)=>{floor(x,z,w,d,Y);floor(x,z,w,d,-.59,true);};
  corridor(2.47,-16,2.67,4.05);corridor(8.36,-16.78,9.33,2.49);
  corridor(11.8,-21.47,2.48,7.06);corridor(9.01,-24,3.25,2.48);
  wall(1.16,-16,4,Math.PI/2,3,Y);wall(3.7,-14.77,1.54,-Math.PI/2,3,Y);
  wall(8.36,-15.54,9.33,Math.PI,3,Y);wall(5.9,-18,9.39,0,3,Y);
  wall(13,-20.38,9.69,-Math.PI/2,3,Y);wall(10.56,-20.38,4.75,Math.PI/2,3,Y);
  wall(9.01,-22.76,3.25,Math.PI,3,Y);wall(10.19,-25.21,5.65,0,3,Y);
  for(const [x,z] of [[1.27,-16.75],[6.34,-17.91],[12.92,-19.67],[11.03,-25.08]]){
    lit.pole(0xffb25e,x,Y+1.846,z,.088,.53);
    for(const k of [-1,1])b.pole(brass,x,Y+1.846+k*.289,z,.11,.061);
  }
  for(let i=0;i<4;i++)b.box(cream,9,Y+.33+i*.114,-24.93,.725,.115,.41);
  for(const x of [2.07,3.41,6.07,7.32]){
    b.box(walnut,x,Y+1.49,-21.05,.105,3,.137);
  }
  for(const x of [2.74,6.69]){
    for(let j=0;j<4;j++)b.box(oak,x,Y+1.37+j*.236,-21.097,1.13,.21,.084);
    lit.box(0xffab40,x,Y+1.76,-21.058,1.02,1.08,.02);
  }
  // Cedar bench, stove basket, pail and ladle.
  corridor(4.68,-24,5.57,6.06);
  wall(1.91,-24,6,Math.PI/2,3,Y);wall(4.68,-21,5.57,Math.PI,3,Y);wall(4.68,-27,5.57,0,3,Y);
  for(const z of [-21.9,-26.1])wall(7.44,z,1.8,-Math.PI/2,3,Y);
  for(let i=0;i<11;i++){
    b.box(oak,4.68,Y+.59,-26.91+i*.137,5.49,.113,.119);
    b.box(oak,4.68,Y+.78+i*.095,-26.89,5.49,.086,.105);
  }
  for(let i=0;i<6;i++)b.box(walnut,4.68,Y+.248,-26.76+i*.225,5.45,.49,.19);
  lit.box(0xffac49,4.68,Y+.14,-25.47,5.47,.081,.047);
  b.pole(dark,4.8,Y+.44,-21.89,.647,.876);
  for(let i=0;i<6;i++)b.pole(brass,4.8,Y+.171+i*.123,-21.89,.657,.024);
  for(let i=0;i<28;i++)b.rock(i%2?0x665553:0x353337,4.8+rand()*.84-.42,Y+.91+rand()*.16,-21.89+rand()*.84-.42,.22,.18,.18);
  b.pole(oak,3.72,Y+.217,-21.97,.287,.436);
  b.pole(0x5f9599,3.72,Y+.44,-21.97,.264,.013);
  b.rod(cream,[3.7,Y+.4,-21.98],[3.4,Y+.86,-22.27],.032);
  for(let i=0;i<3;i++)b.box(cream,2.5,Y+.72+i*.134,-26.1,.726,.134,.6);
  scene.add(b.mesh(),lit.mesh(true));
}
