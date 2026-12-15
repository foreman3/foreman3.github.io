// The same miniature appears on the walk and in the picture quiz.
// Blender supplies the characters. The stage adds the countable props.
import * as T from './vendor/three.module.min.js';
import {unpack} from '../outdoors.js';
import models from './models.js';

const tau=Math.PI*2, sides=[-1,1];
const parts=new Map(), shapes=new Map(), paints=new Map();
const countMaterial=new T.MeshBasicMaterial({color:0xffed77});
export function model(name){
  if(!parts.has(name)){
    const group=new T.Group();
    for(const record of models[name]){
      const [,finish,offset]=record;
      const mat=finish==='glow'?new T.MeshBasicMaterial({vertexColors:true}):
        new T.MeshStandardMaterial({vertexColors:true,metalness:finish==='alloy'?.64:.04,
          roughness:finish==='glass'?.09:finish==='alloy'?.29:finish==='paint'?.36:.6,
          ...(finish==='glass'?{transparent:true,opacity:.79,emissive:0x614931}:{})});
      const o=new T.Mesh(unpack(T,record),mat);o.position.set(...offset);
      o.castShadow=o.receiveShadow=true;group.add(o);
    }
    parts.set(name,group);
  }
  return parts.get(name).clone();
}
function shape(key,make){
  if(!shapes.has(key))shapes.set(key,make());
  return shapes.get(key);
}
function paint(color){
  if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.32}));
  return paints.get(color);
}
const red=0xff203b,gold=0xffbf24,ivory=0xfff7dc,ink=0x20204c,aqua=0x1be6ef;
export function sculpture(s){
  const group=new T.Group(),motions=[],rings=[],hats=[],cabins=[];
  function add(o,x=0,y=0,size=1,z=0,angle=0,parent=group){
    o.position.set(x,y,z);o.rotation.z=angle;o.scale.setScalar(size);parent.add(o);return o;
  }
  function prop(name,...args){return add(model(name),...args)}
  function primitive(g,c,...args){
    const o=add(new T.Mesh(g,paint(c)),...args);
    o.castShadow=true;o.receiveShadow=true;return o;
  }
  function ball(c,...args){return primitive(shape('ball',()=>new T.SphereGeometry(1,12,8)),c,...args)}
  function bar(c,x,y,w,h,z,angle=0,p=group){
    const o=primitive(shape('bar',()=>new T.BoxGeometry()),c,x,y,1,z,angle,p);
    o.scale.set(w,h,.068);return o;
  }
  function loop(c,x,y,r,z,open=false,p=group){
    const o=primitive(shape(open?'C':'O',()=>new T.TorusGeometry(1,.265,9,36,open?tau*.76:tau)),c,x,y,r,z,open?tau*.12:0,p);
    if(c===red)rings.push(o);
    return o;
  }
  const bob=(o,a=.06,k=0)=>{const y=o.position.y;motions.push(t=>o.position.y=y+Math.sin(t*2.3+k)*a);return o};
  const rock=(o,a=.1,k=0)=>{const z=o.rotation.z;motions.push(t=>o.rotation.z=z+Math.sin(t*2+k)*a);return o};
  function row(n,spacing,fn){for(let j=0;j<n;j++)fn((j-(n-1)/2)*spacing,j)}
  function cluster(n,fn){
    const coords=[null,[[0,0]], [[-.44,0],[.44,0]], [[0,.39],[-.47,-.34],[.47,-.34]],
      [[-.41,.39],[.41,.39],[-.41,-.39],[.41,-.39]]];
    coords[n].forEach(([x,y],i)=>fn(x,y,[0,1.13,.67,.58,.55][n],i));
  }
  const {base:b,q,model:name}=s;
  const many=a=>s.atoms.filter(el=>el===a).length;
  const O=many('O'),H=many('H');
  function hat(x,y,r,z=.24){
    const o=prop('hHat',x,y,r,z);hats.push(o);return o;
  }
  // These are count patterns, never diagrams of bonds. A single rising
  // ring, a pair of eyes, a triangular pennant, a square frame, or a week.
  function frame(points){
    for(const [i,[x,y]] of points.entries()){
      const [u,v]=points[(i+1)%points.length];
      bar(gold,(x+u)/2,(y+v)/2,Math.hypot(u-x,v-y),.033,-.156,Math.atan2(v-y,u-x));
    }
  }
  function oxygen(n,y,spacing=.41){
    if(n===3||n===4){
      const points=n===3?[[0,.828],[.789,-.519],[-.789,-.519]]:
        [[-.689,.689],[.689,.689],[.689,-.689],[-.689,-.689]];
      frame(points);
      for(const [x,y] of points)loop(red,x,y,.147,.262);
    }else if(n===7){
      for(let j=0;j<7;j++){
        const a=(j-3)*.392;
        loop(red,.882*Math.sin(a),.055+.798*Math.cos(a),.103,.272);
      }
    }else row(n,spacing,x=>bob(loop(red,x,y,.176,.39),.033));
  }
  function caps(n,y){
    if(n===4){
      const corners=[[-.651,.651],[.651,.651],[.651,-.651],[-.651,-.651]];
      frame(corners);for(const [x,y] of corners)hat(x,y,.493);return;
    }
    const d=Math.min(.58,1.65/n);
    row(n,d,(x,i)=>rock(hat(x,y,d*.695,.38),.087,i));
  }
  // The halogens keep the same performer, changing the number of red
  // rings and the guest that signals hypo- or per-.
  function juggler(){
    const guest=O===1?'hippo':O===4?'cat':null;
    const left=guest?-.31:0;
    const performer=rock(prop(name,left,O===4?0:O?-.155:0,guest?.81:O?.94:1.13));
    if(guest)bob(prop(guest,.439,O===4?-.038:-.247,.644,.19),.042);
    if(O)oxygen(O,.554,.51);
    if(O===2)for(const x of [-.27,.27])prop('spark',x,.554,.129,.35);
    if(name==='bear')motions.push(t=>performer.position.x=left+.017*Math.sin(t*21));
    if(!O&&name==='clown'){
      prop('carriage',0,-.616,.937,.258);
      motions.push(t=>group.position.x=.129*Math.sin(2.4*t));
    }
  }
  switch(name){
    case 'rocket':{
      bar(gold,0,0,.67,.156,0);
      if(q===1)for(const i of sides)prop('flare',i*.372,-.668,.31,-.107);
      for(const x of [-.372,.372])prop('rocket',x,0,.97,.025,q<0?Math.PI:0);
      if(q)motions.push(t=>group.position.y=.098*q*Math.sin(t*2));
      break;
    }
    case 'ring':bob(prop('ring',0,0,1.07),.084);break;
    case 'pencil':{
      loop(ink,-.123,0,.52,0,true);
      const o=prop('pencil',.396,-.096,.467,.169,.45);
      motions.push(t=>{
        const a=tau*(.12+.76*(.5-.5*Math.cos(t*1.58)));
        const tilt=.46*Math.cos(a)+.34;
        o.position.set(-.123+.52*Math.cos(a)+.358*Math.sin(tilt),.52*Math.sin(a)-.358*Math.cos(tilt),.17);
        o.rotation.z=tilt;
      });break;
    }
    case 'knight':
      if(b==='N₃'){cluster(3,(x,y,r,i)=>rock(prop(name,x,y,r),.1,i));break}
      if(q===-3){prop('moon',-.08,-.23,.91,0,1.1);bob(prop(name,.06,.222,.81,.125))}
      else{
        rock(prop(name,0,O?-.164:0,O===3?.77:O?.91:1.085));
        if(O)oxygen(O,.571,.556);
        if(O===2)for(const x of [-.278,.278])prop('spark',x,.571,.125,.32);
      }
      break;
    case 'snake':
      rock(prop('snake',0,O?-.14:0,O?.79:1));
      if(b.startsWith('Si'))bob(prop('eye',-.55,O?.061:.279,.39,.264));
      if(H)rock(hat(.256,.799,.423));
      if(O)oxygen(O,.603);
      if(q===-2&&b==='S')prop('board',0,-.727,.97);
      break;
    case 'pea':
      if(b==='P₂O₇'){
        for(const i of sides){prop('pea',i*.374,-.235,.65);bob(prop('flare',i*.437,.22,.304,-.22))}
        oxygen(7,.606);break;
      }
      rock(prop('pea',0,H?-.123:0,H?.653:O?.816:1.08));
      if(O)oxygen(O);
      if(H)row(H,.467,(x,i)=>bob(hat(x,.402,.343,.398),.039,i));
      if(b==='P'&&q<0)prop('pot',0,-.441,.88,.375);
      break;
    case 'balloons':
      bob(prop('balloons'));
      for(const x of [-.394,.394]){
        for(const dx of [-.072,.072])ball(ink,x+dx,.156,.036,.269);
        ball(ink,x,.036,.059,.27);
      }
      break;
    case 'neon':{
      const knee=prop('knee',-.083,-.16,.985);
      const sign=prop(name,.139,.542,.807);
      // A knee-operated light switch. At rest the sign is lit.
      const lit=sign.children[0].material,dim=paint(0x773422);
      motions.push(t=>{
        const kick=Math.cos(2.56*t);
        knee.position.y=-.175+.154*kick;
        sign.position.y=.542+.025*Math.max(0,kick);
        sign.children[0].material=kick>-.42?lit:dim;
      });
      break;
    }
    case 'owl':
      bob(prop('owl',0,.015,.98),q?.036:.107);
      if(q===3)row(3,.602,(x,i)=>bob(prop('crown',x,.565,.396,.28),.044,i));
      else prop('crown',0,q?.568:-.591,.697,.225);
      break;
    case 'soda':
      rock(prop(name,-.075,0,1.037));
      bob(prop('note',.49,.248,.65,.144),.08);
      break;
    case 'banana':{
      prop('plantain',-.334,0,1.11,0,Math.PI/2);
      for(const i of sides){
        const o=prop('plantain',.068,i*.341,.804,.115,i*.767);
        if(i<0)motions.push(t=>o.rotation.z=-.767+.42*Math.max(0,Math.cos(t*3.028))**6);
      }
      break;
    }
    case 'lion':prop(name,-.136,.107,.924);rock(prop('cell',.452,-.307,.72,.455,-.245));break;
    case 'goose':prop(name,-.177,0,1);bob(ball(0xc2d7ed,.443,-.365,.288,.35)).scale.y=.36;break;
    case 'pot':
      cluster(q,(x,y,r,i)=>{
        prop('pot',x,y-.197,r);
        const eye=prop('eye',x,y+.214,r*.67,-.052);
        motions.push(t=>eye.position.y=y+.19+r*(.139-.192*Math.sin(t*2.754+i*Math.PI)));
      });
      break;
    case 'moon':rock(prop('moon',0,0,.804));caps(4);break;
    case 'cat':
      if(b==='O₂'){rock(prop(name,0,-.175,.937));oxygen(2,.54,.52)}
      else if(b==='Cd'){
        prop(name,0,.165,.86);
        for(const x of [-.429,.429]){
          const shine=bar(ivory,x,-.427,.48,.027,.304);
          motions.push(t=>shine.rotation.z=t*6.71*Math.sign(x));
          loop(0x92e4ff,x,-.427,.189,.278);
          ball(0x92bcd5,x,-.427,.303,.234).scale.z=.057;
          ball(ink,x,-.427,.066,.341);
        }
      }else{prop(name,0,.076,1);rock(prop('bone',0,-.342,1,.485))}
      break;
    case 'magician':
      prop(name);for(const i of sides)bob(prop('spark',i*.655,.43,.235,.3),.066,i);
      break;
    case 'berry':
      prop(name,0,-.155,1.12);
      const barbell=add(new T.Group(),0,.51);
      bar(ink,0,0,1.53,.066,.064,0,barbell);
      for(const x of [-.594,.594])bar(0x35355f,x,0,.224,.489,.104,0,barbell);
      motions.push(t=>barbell.position.y=.524+.189*Math.abs(Math.sin(2.32*t)));
      break;
    case 'sheep':prop(name,0,.122,.922);rock(prop('drum',0,-.437,.698,.35));break;
    case 'sleeper':
      prop(name,-.055,0);
      for(const i of [0,1]){
        const z=add(new T.Group(),.377+.19*i,.311+.244*i,.75+i*.3,.402);
        bar(aqua,0,0,.32,.058,0,.827,z);
        for(const y of [-.12,.12])bar(aqua,0,y,.24,.054,0,0,z);
        bob(z,.06,i);
      }
      break;
    case 'anvil':
      cluster(q,(x,y,r,i)=>{
        prop(name,x,y-r*.315,r*.849);
        const foot=prop('foot',x,y+r*.303,r*.647,.279,-.194);
        motions.push(t=>foot.position.y=y+r*(.165+.418*Math.abs(Math.sin(t*2.32+i*Math.PI/q))));
      });break;
    case 'snail':
      prop('snail',-.096,-.21,1.08);
      cluster(q,(x,y,r,i)=>rock(prop('can',.259+x*.624,.171+y*.569,r*.654,.097),.063,i));
      break;
    case 'jar':cluster(q,(x,y,r,i)=>rock(prop(name,x,y,r),.103,i));break;
    case 'gator':rock(prop(name,0,0,1.162),.094);break;
    case 'clown':case 'bear':case 'eye':juggler();break;
    case 'flamingo':rock(prop(name,0,0,1.07));break;
    case 'hHat':loop(red,0,-.068,.519,0);rock(hat(0,.432,.853,.24));break;
    case 'car':
      bob(prop(name,0,-.091,.825),.043);
      oxygen(3);if(H)rock(hat(0,.346,.411));break;
    case 'surfer':
      if(many('S')===2){
        for(const i of sides)prop(name,i*.405,-.122,.599);
        bar(0x8a5436,0,-.378,.821,.06,.254);
        motions.push(t=>group.rotation.z=.048*Math.sin(t*1.92));
      }else rock(prop(name,0,O===4&&!H?0:-.112,H?.672:.811));
      oxygen(O,.559,.451);
      if(H)rock(hat(0,.358,.371));
      break;
    case 'ace':
      for(const x of [-.407,.407]){
        prop(name,x,0,.764);
        loop(ink,x,0,.179,.172,true);
      }
      caps(3,.582);oxygen(2,-.536,.751);break;
    case 'mango':
      if(q>0)cluster(q,(x,y,r,i)=>{
        const fruit=rock(prop(name,x,y,r),.29,i*1.5);
        motions.push(t=>fruit.position.y=y+.179*Math.max(0,Math.cos(t*3.12-i*tau/q))**4);
      });
      else{
        if(q===-1){rock(prop('purple',-.282,0,.82));rock(prop('cat',.372,0,.641,.175))}
        else rock(prop('green',0,0,.972));
        oxygen(4,.56);
      }
      break;
    case 'ox':
      rock(prop(name,0,b==='O'?-.086:0,b==='O'?.98:.864));
      if(b==='O')loop(red,0,0,.568,.283);
      else{for(const i of sides)loop(0xffe5ac,i*.512,.292,.158,.197,true);oxygen(4,-.542)}
      break;
    case 'crow':{
      const n=q<0?many('Cr'):q;
      cluster(n,(x,y,r,i)=>bob(prop(name,x,y-(O?.148:0),r*(O?.87:1)),.046,i*1.6));
      if(O)oxygen(O,.554);
      break;
    }
    case 'wheel':{
      const o=prop(name,0,0,.327);
      motions.push(t=>o.rotation.z=t*.29);
      for(let j=0;j<6;j++){
        const gondola=add(new T.Group(),0,0,1,.264);
        cabins.push(bar(aqua,0,0,.401,.282,0,0,gondola));
        loop(ink,-.087,0,.067,.047,true,gondola);
        for(const dx of [.036,.14])bar(ink,dx,0,.026,.155,.047,0,gondola);
        bar(ink,.088,0,.026,.179,.051,.609,gondola);
        motions.push(t=>{const a=t*.29+j*tau/6;gondola.position.set(.635*Math.cos(a),.635*Math.sin(a),.29)});
      }
      ball(q===-4?0x348fd1:0xfe7535,0,0,.268,.233);
      prop('anvil',0,0,.439,.483);
      break;
    }
    case 'rabbit':rock(prop(name,0,-.085));break;
    case 'seal':
      rock(prop(name,0,.112));
      if(q>0)prop('board',0,-.59,1.03);
      break;
    case 'hydrant':prop(name,0,-.026,.883);caps(3,.574);loop(red,0,-.272,.232,.358);break;
    case 'bee':prop(name,0,.118);for(const x of [-.493,.493])bob(prop('berry',x,-.318,.549,.186),.034,x*2);break;
    case 'ninja':prop(name,0,.051,.943);for(const x of [-.491,.491])rock(prop('coin',x,-.341,.455,.35));break;
    case 'cow':prop(name,0,.166,.96);row(q,.489,(x,i)=>rock(prop('bell',x,-.417,.426,.365),.21,i));break;
    case 'mercury':
      cluster(many('Hg'),(x,y,r)=>{
        const droplet=prop(name,x,y,r,0,x*.618);
        if(x)motions.push(t=>droplet.position.x=x*(1.005+.324*Math.sin(t*2.31)));
      });break;
    case 'bike':rock(prop(name,0,0,1.09));break;
    case 'cyan':
      bob(prop(name,0,0,1),.046);
      if(b==='OCN')loop(red,-.479,.373,.234,.246);
      if(b==='SCN'){bar(red,0,-.356,.85,.147,.29);bar(red,.263,-.494,.191,.338,.283,.338)}
      break;
    case 'astronaut':bob(prop(name,0,O===3?-.118:0,.821),.045);oxygen(O,.557,.485);break;
    case 'citrus':
      for(const y of [-.215,.115])row(3,.382,(x,i)=>{
        const slice=prop(name,x,y,.303);
        motions.push(t=>slice.rotation.z=(y>0?1:-1)*t*2.674+i);
      });
      oxygen(7,.603);caps(5,-.554);break;
  }
  const lights={H:hats,O:rings,CN:cabins};
  let active;
  function highlight(next){
    if(active===next)return;
    if(active)active.traverse(o=>{if(o.isMesh)o.material=o.userData.unlit});
    active=next;
    if(active)active.traverse(o=>{
      if(o.isMesh){o.userData.unlit=o.material;o.material=countMaterial}
    });
  }
  function pose(t,beat){
    for(const move of motions)move(t);
    highlight(beat&&lights[beat.symbol]?.[beat.index-1]);
  }
  pose(0);
  return {group,pose,lights};
}
