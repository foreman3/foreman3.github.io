import * as T from './vendor/three.module.min.js';
import {pieces,dark,silver,white,red,honey} from './scenery.js';
import {clamp,ground,PI,turn} from './mountain.js';

function equipment(board){
  const b=pieces();
  for(const x of board?[0]:[-.19,.19]){
    const w=board ? .34:.126,len=board?1.48:1.82;
    b.box(dark,x,.052,0,w,.062,len);
    b.box(board?0xf99f1d:0x008296,x,.085,0,w*.92,.02,len);
    for(const z of [-1,1]){
      b.ball(dark,x,.104,z*len*.51,w*.5,.034,w*.53,-z*.51);
      b.box(white,x,.094,z*len*.385,w,.017,.052);
      b.box(red,x,.094,z*len*.336,w,.018,.03);
    }
  }
  return b.mesh();
}

export function rider(scene,camera){
  // Pivot about the hips so the board follows the rider through an aerial.
  const pose=new T.Group(),pivot=new T.Group(),root=new T.Group();
  scene.add(pose);pose.add(pivot);pivot.add(root);
  pivot.position.y=.94;root.position.y=-.94;
  const skis=equipment(false),board=equipment(true);
  root.add(skis,board);
  const jacket=pieces(),navy=0x123451,zip=0xffac33;
  jacket.ball(navy,0,.025,0,.272,.175,.208);
  jacket.ball(0xe64916,0,.363,-.068,.305,.41,.237,-.19);
  jacket.ball(0xff6624,0,.59,-.1,.337,.192,.24);
  jacket.ball(dark,0,.668,-.126,.218,.108,.204);
  jacket.ball(red,0,.605,-.03,.304,.118,.246);
  jacket.ball(dark,0,.867,-.162,.202,.225,.226);
  jacket.ball(white,0,.914,-.15,.207,.193,.236);
  jacket.ball(0xff8717,0,.882,-.269,.221,.104,.148);
  jacket.ball(0x14253a,0,.872,-.12,.215,.066,.223);
  jacket.ball(0x244757,0,.374,.136,.228,.286,.113,-.18);
  jacket.box(0x142f44,0,.404,.186,.331,.344,.093,-.18);
  jacket.box(0x31787e,0,.298,.221,.326,.161,.065,-.18);
  jacket.box(zip,0,.39,.258,.284,.017,.024);
  jacket.box(white,0,.49,.226,.076,.07,.027);
  for(const side of [-1,1]){
    jacket.rod(dark,[side*.214,.64,-.2],[side*.201,.2,.047],.029);
    jacket.box(navy,side*.131,.45,.235,.027,.34,.021,-.18);
    jacket.ball(dark,side*.184,.814,-.139,.047,.106,.082);
  }
  const body=jacket.mesh();root.add(body);
  const limbs=[];
  for(const side of [-1,1]){
    const arm=pieces(),leg=pieces(),stick=pieces();
    arm.rod(red,[0,0,0],[side*.139,-.248,.05],.093);
    arm.ball(red,0,0,0,.118,.121,.129);
    arm.rod(0xff7028,[side*.139,-.248,.05],[side*.207,-.365,-.207],.082);
    arm.rod(zip,[side*.17,-.3,-.054],[side*.19,-.326,-.109],.089);
    arm.ball(dark,side*.207,-.367,-.224,.092,.102,.095);
    stick.rod(dark,[side*.207,-.29,-.256],[side*.34,-1.174,.612],.016);
    stick.ball(silver,side*.334,-1.14,.55,.069,.018,.069);
    leg.rod(navy,[side*.145,.877,.094],[side*.196,.576,-.152],.126);
    leg.ball(navy,side*.196,.576,-.152,.123,.124,.127);
    leg.rod(navy,[side*.196,.58,-.154],[side*.19,.265,.021],.107);
    leg.ball(dark,side*.19,.18,-.031,.114,.127,.196);
    leg.box(0x008897,side*.19,.29,.015,.224,.065,.196);
    const a=arm.mesh(),l=leg.mesh(),pole=stick.mesh();
    a.add(pole);a.position.set(side*.256,.576,-.101);body.add(a);root.add(l);
    limbs.push({a,l,pole,side});
  }
  const chair=pieces();
  chair.rod(silver,[-1.54,-.39,-.58],[1.54,-.39,-.58],.029);
  chair.rod(dark,[-.45,-.39,-.58],[.45,-.39,-.58],.041);
  const rail=chair.mesh(),tips=equipment(false),deck=equipment(true);
  const footRest=new T.Group();
  footRest.add(rail,tips,deck);camera.add(footRest);scene.add(camera);
  const blob=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x133964,transparent:true,opacity:.28,depthWrite:false}));
  scene.add(blob);blob.scale.set(.47,1.14,1);blob.rotation.order='YXZ';
  return s=>{
    const lift=s.mode==='lift',moving=s.mode==='ski'||s.mode==='hit';
    const facing=s.yaw+s.skid;
    const turnOn=s.steer*(s.air ? .48:1);
    pose.visible=!s.first&&!lift&&moving;
    const boots=lift||s.first&&moving;
    // Looking down or to the side should reveal equipment fixed to the chair.
    footRest.quaternion.copy(camera.quaternion).invert();
    footRest.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(lift ? .105:-.226,-facing,0,'YXZ')));
    rail.position.y=.115;
    rail.visible=boots&&lift;tips.visible=boots&&!s.board;deck.visible=boots&&s.board;
    tips.position.set(0,lift?-.85:-1.04,-1.01);tips.rotation.x=lift ? .09:-.09;
    deck.position.set(0,-1.04,-1.25);deck.rotation.set(-.24,lift?-.88:-.2,0);
    pose.position.set(s.x,s.y+.085,s.z);
    pose.rotation.set(s.pitch,-facing,s.roll*.46,'YXZ');
    const m=s.trick;
    const t=m?clamp(m.age/m.duration,0,1):0;
    const twist=2*PI*t*t*(3-2*t);
    const hold=Math.sin(PI*t)**2;
    const bank=m&&Math.abs(m.roll)<1?m.roll*PI*hold:(m?.roll||0)*twist;
    const tweak=m&&!m.spin&&!m.flip&&!m.roll;
    pivot.rotation.set((m?.flip||0)*twist+.25*hold,(m?.spin||0)*twist+(tweak?1.32*hold:0),bank,'YXZ');
    pivot.position.y=.94+.18*hold;
    skis.visible=!s.board;board.visible=s.board;
    const tuck=s.speed/34+hold*.86;
    const flex=clamp(s.pitch+.36,0,.33)*.35+hold*.14;
    body.position.set(.12*turnOn,.88-.09*tuck-flex,.09);
    body.rotation.set(-.32*tuck-.32*hold,(s.board?1.05:turnOn*.14)-(tweak ? .82*hold:0),-turnOn*.37,'ZXY');
    for(const {a,l,pole,side} of limbs){
      l.rotation.y=s.board?1.49:0;
      l.scale.y=1-.085*tuck-flex;
      l.rotation.z=-turnOn*.14;
      l.position.z=s.board?-.12*side:0;
      pole.visible=!s.board;
      a.rotation.z=side*(s.air ? .89:s.board ? .57:.07)+.175*turnOn;
      a.rotation.z-=side*hold*(m?.roll*side>0?1.85:.58);
      a.rotation.x=.08+turnOn*side*.21-.57*hold;
    }
    blob.visible=pose.visible;
    blob.position.set(s.x,ground(s)+.094,s.z);
    blob.rotation.set(-PI/2+clamp(s.pitch,-.61,.1),-facing,0,'YXZ');
  };
}

function animal(type){
  const b=pieces(),elk=type==='Elk',fox=type==='Red fox',c=elk?0x9a5835:fox?0xd45413:0xe5dbcc;
  const h=elk?1.21:fox ? .44:.237,scale=elk?1:fox ? .53:.31;
  b.ball(c,0,h,0,.364*scale,.451*scale,.85*scale);
  b.ball(white,0,h,.57*scale,.279*scale,.346*scale,.284*scale);
  const face=pieces();
  const neck=elk ? .61:.245;
  face.rod(elk?0x583627:c,[0,h,-.52*scale],[0,h+neck*scale,-.941*scale],.25*scale);
  face.ball(c,0,h+neck*scale,-1.005*scale,.228*scale,.263*scale,.374*scale);
  face.ball(dark,0,h+(neck-.083)*scale,-1.35*scale,.102*scale,.084*scale,.1*scale);
  for(const k of [-1,1]){
    face.cone(c,.144*k*scale,h+(neck+.29)*scale,-.925*scale,.116*scale,(fox||elk ? .33:.76)*scale,.107*scale,0,0,-k*.33);
    face.ball(0x1a1613,k*.186*scale,h+(neck+.01)*scale,-1.16*scale,.043*scale,.049*scale,.041*scale);
    if(elk){
      face.rod(0xc59251,[k*.08,1.98,-.99],[k*.65,2.66,-.8],.041);
      for(let j=0;j<3;j++)face.rod(0xb98b4e,[k*(.23+j*.13),2.16+j*.15,-.951+j*.045],[k*(.201+j*.19),2.47+j*.15,-1.15],.027);
    }
  }
  if(fox){
    b.ball(c,0,.31,.621,.111,.131,.39,.26);
    b.ball(white,0,.228,.927,.093,.097,.14,.26);
  }
  const mesh=b.mesh(),legs=[];
  for(const a of [-1,1])for(const k of [-1,1]){
    const l=pieces();
    const knee=[0,-h*.54,(a===1 ? .14:-.054)*scale];
    l.ball(c,0,-h*.14,0,.143*scale,h*.31,.2*scale);
    l.rod(elk?0x714330:c,[0,0,0],knee,.094*scale);
    l.rod(elk?0x533627:c,knee,[0,-h,0],.061*scale);
    l.ball(dark,0,-h,0,.096*scale,.113*scale,.13*scale);
    const leg=l.mesh();leg.position.set(k*.186*scale,h,a*.48*scale);mesh.add(leg);legs.push(leg);
  }
  const head=face.mesh();
  head.geometry.translate(0,-h,.52*scale);
  head.position.set(0,h,-.52*scale);mesh.add(head);
  return {mesh,legs,head,type};
}

// A quiet pause gives an animal room to cross the trail. It stays in world
// space as the viewer pans and continues into cover if they ski away.
export function wildlife(scene){
  const creatures=['Elk','Red fox','Snowshoe hare'].map(animal);
  creatures.forEach(a=>{a.mesh.visible=false;scene.add(a.mesh)});
  let current=null,next=6,prior=-1;
  const shade=new T.Mesh(new T.CircleGeometry(1,18),new T.MeshBasicMaterial({color:0x0f264d,transparent:true,opacity:.28,depthWrite:false}));
  scene.add(shade);shade.visible=false;
  const eagle=pieces();
  eagle.ball(0x361907,0,0,0,.19,.19,.59);
  eagle.ball(white,0,0,-.54,.16,.14,.22);
  for(const x of [-1,1])eagle.rock(0x302120,x*.94,.1,0,1.16,.097,.404,0,-.09*x,x*.17);
  const bird=eagle.mesh();scene.add(bird);
  return s=>{
    const now=s.time;
    bird.position.set(s.x+Math.sin(now*.09)*52,ground(s)+31+Math.sin(now*.4)*4,s.z+Math.cos(now*.09)*52);
    bird.rotation.set(.12,-now*.09-PI/2,.27);
    if(!current&&s.mode==='still'&&s.stopTime>next){
      const n=(s.face+Math.floor(now/19))%3;
      const a=creatures[n===prior?(n+1)%3:n];
      prior=creatures.indexOf(a);
      const yaw=s.yaw+s.angle,d=a===creatures[2]?9:16;
      current={a,start:now,yaw,x:s.x+Math.sin(yaw)*d,z:s.z-Math.cos(yaw)*d};
      a.mesh.visible=true;
    }
    if(s.mode!=='still')next=5.5;
    shade.visible=false;
    if(!current)return;
    const {a,start,yaw,x,z}=current,age=now-start;
    const scale=a.type==='Elk'?1:a.type==='Red fox' ? .56:.35;
    const span=a.type==='Snowshoe hare'?13:22;
    const dist=age<9?(age/9-1)*span-1.2:age<15?-1.2:(age-15)*span/7-1.2;
    const walking=age<9||age>=15;
    const pace=dist*2.6/scale;
    const bounce=walking?Math.abs(Math.sin(pace)):0;
    a.head.rotation.x=walking ? .06*bounce:-.18-.22*Math.sin((age-9)*1.18);
    a.head.rotation.y=walking?0:.5*Math.sin((age-9)*.9);
    const p=a.mesh.position;p.x=x+Math.cos(yaw)*dist;p.z=z+Math.sin(yaw)*dist;
    p.y=ground(p)+.055+bounce*(a.type==='Snowshoe hare' ? .22:.056*scale);
    shade.visible=true;
    shade.position.set(p.x,ground(p)+.068,p.z);
    const slope=Math.atan2(p.x,-p.z);
    shade.rotation.set(-PI/2-.314,-slope,0,'YXZ');
    shade.scale.set(.8*scale,.42*scale,1);
    a.mesh.rotation.y=-yaw-PI/2+.08*Math.sin(now*2);
    for(let i=0;i<4;i++){
      const stance=i%2===0?1:-1;
      const stride=i===1||i===2?1:-1;
      a.legs[i].rotation.x=.13*stance+(walking ? .39*Math.sin(pace)*stride:0);
    }
    if(!s.species.includes(a.type)&&Math.abs(turn(Math.atan2(p.x-s.x,s.z-p.z)-s.yaw-s.angle))<.48&&Math.hypot(p.x-s.x,p.z-s.z)<24&&age>2){
      s.species.push(a.type);
      s.notice=a.type+' · Field notes';s.ttl=2.7;
    }
    if(age>22||Math.hypot(s.x-x,s.z-z)>55){
      shade.visible=false;next=s.stopTime+11;current=null;a.mesh.visible=false;
    }
  };
}
