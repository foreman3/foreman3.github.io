// The hero, its supporting scenery and the choreography share an origin.
// The same tableaux render in the gallery and the picture round.
import * as T from './vendor/three.module.min.js';
import {model,sculpture} from './sculpture.js';

const tau=Math.PI*2,{sin,cos,abs}=Math;
const turns=[-1,1],fraction=x=>x-Math.floor(x);
export function theatre(s){
  const group=new T.Group(),moves=[];
  const hero=sculpture(s),actor=hero.group;
  const stage=new T.Group();
  actor.scale.setScalar(1.34);stage.add(actor);group.add(stage);
  const id=s.id;
  function prop(name,x,y,size=1,z=-.76,angle=0){
    const piece=model(name);
    piece.position.set(x,y,z);piece.rotation.z=angle;piece.scale.setScalar(size);
    group.add(piece);return piece;
  }
  function pair(name,x,size,y=-1.38,z=-.85,lean=0){
    return turns.map(k=>prop(name,k*x,y,size,z,-k*lean));
  }
  function spin(o,speed,axis='z'){
    const base=o.rotation[axis];
    moves.push(t=>o.rotation[axis]=base+t*speed);
    return o;
  }
  function swing(o,speed,amount,phase=0){
    const a=o.rotation.z;
    moves.push(t=>o.rotation.z=a+amount*sin(speed*t+phase));return o;
  }
  function slide(o,axis,speed,amount,phase=0){
    const base=o.position[axis];
    moves.push(t=>o.position[axis]=base+amount*sin(t*speed+phase));return o;
  }
  function hop(o,h,speed,phase=0){
    const y=o.position.y;
    moves.push(t=>o.position.y=y+h*abs(sin(t*speed+phase)));
  }
  function pulse(o,speed,phase=0){
    const scale=o.scale.x;
    moves.push(t=>o.scale.setScalar(scale*(.12+.88*(.5+.5*cos(t*speed+phase))**2)));
  }
  function stars(n=5){
    for(let i=0;i<n;i++){
      const a=.12+(Math.PI-.24)*i/(n-1);
      pulse(prop('star',1.47*cos(a),1.44*sin(a),.374,-.53,a),2.74,i*1.22);
    }
  }
  function music(){
    pair('speaker',1.4,.84,-.426,-.724,.089);
    prop('keyboard',0,-1.12,1,.08).rotation.x=.36;
    for(const k of turns){
      const note=prop('note',k*1.44,.59,.597,-.41,-k*.197);
      hop(note,.52,2.21,k*.869);
    }
  }
  function waves(){
    const o=prop('swell',0,-.995,1.11,-.42);
    slide(o,'x',1.76,.159);swing(o,1.76,.085);
    slide(stage,'y',1.76,.14);swing(stage,1.76,.093);
  }
  function launch(dir){
    const y=dir>0?-1.4:1.68;
    pair('gantry',1.247,.932,y,-.73,dir>0?0:Math.PI);
    for(const k of turns){
      const fire=prop('flare',k*.493,-dir*.917,.496,-.19);
      pulse(fire,8,k);
    }
    moves.push(t=>stage.position.y=dir*(.515*Math.max(0,sin(t*2))**2-.053));
  }
  function drop(name,x,y,size,duration,delay,top=2.2){
    const o=prop(name,x,y,size,-.201);
    moves.push(t=>{
      const u=fraction(t/duration+delay);
      o.position.y=y+top*Math.max(0,1-(u/.72)**2);
      o.rotation.y=u*2*tau;
      o.scale.setScalar(size*Math.min(1,.02+u*9,(1-u)*9));
    });
  }
  function ice(){
    for(const k of turns){
      prop('ice',k*1.239,-1.398,k<0?.931:.72);
      spin(slide(prop('snow',k*1.328,1,.635),'y',1.26,.248,k),k*.811);
    }
  }
  function night(){
    pair('turret',1.334,.745);
    stars();
  }
  function bakery(){
    prop('donutStand',0,1.345,.99,-.552);
    swing(prop('fork',-1.269,-.037,.914,-.37,.29),2.293,.342);
  }
  function lights(){
    for(const k of turns){
      const lamp=prop('lamp',k*1.343,-1.398,.969);
      swing(lamp,1.677,.064,k);
    }
  }
  function forest(name){
    for(const k of turns)prop(name,k*1.325,-1.389,k<0?1.08:.876,-.808,-k*.119);
  }
  function treasure(){
    prop('treasure',0,-1.281,1.32,-.589);
    for(const k of turns)drop('coin',k*1.021,-.662,.41,2.16,k*.226);
  }
  function snowslide(){
    prop('mountain',0,-1.395,1.247,-1.112);
    prop('snow',-1.46,1.018,.588);
    moves.push(t=>{
      const a=sin(t*1.8);
      stage.position.set(.516*a,.207*a*a,0);stage.rotation.z=.42*a;
    });
  }
  function fireworks(){
    for(const k of turns){
      const o=prop(k===1?'spark':'flare',k*1.43,1.16,.744);
      moves.push(t=>{
        const a=fraction(t*.518+.12+k*.183);
        o.position.y=1.267-1.94*(1-Math.min(1,a*2.7))**2;
        o.scale.setScalar(.054+Math.max(0,sin((a-.338)*5.8))*.763);
        o.rotation.z=.74*a;
      });
    }
  }
  switch(id){
    case 0:
      pair('gantry',1.26,.922);prop('planet',-.345,1.353,.581);
      slide(stage,'y',1.892,.132);break;
    case 1:
      prop('beacon',-1.324,-1.385,1.077);
      swing(prop('ship',1.25,-.518,.372,-.673),1.966,.139);
      waves();break;
    case 2:
      prop('scroll',0,.018,1.286,-.871);
      swing(stage,1.482,.064);break;
    case 3:
      prop('moon',-.872,.684,1.068);prop('turret',1.285,-1.38,.842);
      swing(stage,1.67,.16);stars(3);break;
    case 4:
      forest('cactus');slide(stage,'x',2.71,.24);break;
    case 5:
      prop('ship',0,-1.207,1.157,-.94);swing(stage,1.85,.169);break;
    case 6:
      for(const k of turns){
        const gift=prop('parcel',k*1.186,-.761,.664);
        hop(gift,1.526,1.27,k*.718);
      }
      slide(stage,'y',1.27,.301);break;
    case 7:
      music();hop(stage,.196,2.21);break;
    case 8:
      prop('chip',0,0,2.362,-.89);
      slide(prop('magnifier',-.858,.687,.866,.619),'x',1.502,.299);break;
    case 9:case 63:case 76:
      if(!s.q){prop('treasure',0,-1.308,1.289);hop(stage,.456,2.525)}
      else{treasure();pair('turret',1.455,.735)}
      break;
    case 10:music();hop(stage,.248,2.21);break;
    case 11:{
      const boot=prop('boot',-1.19,-.857,.864,.155);
      const ball=prop('mirrorball',-.6,-.746,.651,.202);
      moves.push(t=>{
        const kick=fraction(t*.482);
        boot.rotation.z=.905*Math.max(0,cos(kick*tau))**4;
        ball.position.set(-.696+2.224*sin(kick*Math.PI),-.893+1.357*sin(kick*Math.PI)**3,.221);
        ball.rotation.z=-kick*tau*2;
        stage.rotation.z=-boot.rotation.z*.264;
      });
      break;
    }
    case 12:forest('frond');for(const k of turns)pulse(prop('flare',k*1.139,.99,.578),4,k);break;
    case 13:launch(1);break;
    case 14:treasure();prop('poppy',-1.37,-1.357,1.055);break;
    case 15:case 23:
      for(let i=0;i<s.q;i++){
        const o=prop('magnifier',i?1.276:-1.251,.394,.709,-.33,i?1.55:0);
        slide(o,'y',2.754,.415,i*Math.PI);
      }
      prop('scroll',0,-.068,1.17,-.935);break;
    case 16:pair('horn',1.293,.915,-.499,-.64);stars();break;
    case 60:forest('mushroom');hop(stage,.703,1.856);break;
    case 61:waves();prop('beacon',1.415,-1.35,.888);break;
    case 62:
      for(const k of turns){
        const jet=prop('swell',k*1.25,-.435,.748,-.48,k*1.544);
        slide(jet,'y',2.764,.38,k);
      }
      hop(stage,.289,2.764);break;
    case 17:
      forest('pine');
      slide(stage,'y',1.98,.171);
      break;
    case 18:prop('cauldron',0,-1.023,1.29,-.463);stars();hop(stage,.344,1.39);break;
    case 19:
      pair('spotlight',1.444,.77,-.749,-.58,-.495);
      hop(stage,.362,2.32);break;
    case 20:
      for(const k of turns){
        const stick=prop('drumstick',k*.989,-.338,1,.453,k*1.397);
        swing(stick,4.47,.391,k*Math.PI/2);
      }
      pair('horn',1.276,.756,.771,-.611,.09);break;
    case 21:{
      const dial=prop('clock',1.071,.902,.985);
      const hand=prop('pencil',1.071,.902,.571,-.613);
      spin(hand,-2.45);swing(dial,9.23,.064);
      prop('moon',-1.07,.854,1.14);
      slide(stage,'y',1.731,.142);break;
    }
    case 22:case 27:
      pair('gantry',1.364,.896);
      for(const k of turns)pulse(prop('flare',k*1.141,-.793,.723,-.169),4.64,Math.PI);
      break;
    case 24:case 28:
      for(const k of turns){
        prop('mountain',k*1.055,-1.389,.784,-1.124);
        spin(prop('fan',k*1.347,1.056,.576),k*2.072);
      }
      slide(stage,'x',1.39,.423);break;
    case 25:case 29:
      pair('gantry',1.415,.929);
      for(const k of turns)slide(prop('weight',k*1.369,.026,.817,-.293),'y',2.165,.845);
      slide(stage,'y',2.165,-.33);break;
    case 64:
      prop('honeycomb',0,.123,1.683,-1.16);slide(stage,'x',2.41,.356);slide(stage,'y',4.82,.14);
      break;
    case 65:
      music();spin(prop('mirrorball',0,1.379,.762),1.91,'y');break;
    case 66:
      prop('bank',0,-.943,.983,.021);pair('pine',1.479,.969);
      stage.position.y=.253;slide(stage,'y',2.554,.148);break;
    case 67:case 73:
      prop('mountain',0,-1.406,1.287,-1.134);
      for(const k of turns)hop(prop('hoof',k*.917,-1.026,.865,-.118),.497,2.44,k*.76);
      break;
    case 68:case 74:
      pair('pine',1.359,1.055);hop(stage,.415,2.135);break;
    case 69:case 75:case 77:
      music();spin(prop('mirrorball',0,1.42,.692),1.72,'y');break;
    case 70:case 71:
      for(const k of turns){
        const magnet=prop('magnet',k*1.434,.027,.689,-.29,k*Math.PI/2);
        slide(magnet,'x',2.31,k*.163);
      }
      if(id===71)hop(stage,.34,2.31);
      break;
    case 26:
      forest('frond');
      for(const k of turns)swing(prop('brush',k*1.215,-.187,1.354,-.084,k*.383),3.726,.372,k);
      break;
    case 72:snowslide();break;

    case 30:case 31:
      if(id===30){
        prop('marquee',0,1.432,.875);
        prop('carriage',0,-.96,1.269,.158);slide(stage,'x',1.986,.308);
      }else{
        for(const k of turns)spin(prop('fan',k*1.319,.429,.639),-4.23);
        prop('board',0,-1.103,1.766);
        swing(stage,2.255,.231);
      }
      break;
    case 32:ice();break;
    case 33:
      prop('beacon',-1.354,-1.38,1.064);
      slide(prop('magnifier',0,0,1.349,.536),'x',1.982,.187);break;
    case 34:launch(-1);break;
    case 35:
      waves();spin(prop('fan',-1.21,.419,.773),-3.544);break;
    case 36:lights();stars(3);break;
    case 37:night();break;
    case 38:case 78:
      if(id===38)prop('marquee',0,1.435,.849);
      else ice();
      waves();break;
    case 39:case 79:
      lights();if(id===79)prop('mountain',0,-1.382,1.161,-1.133);
      break;
    case 40:case 80:case 82:
      bakery();
      if(id===80)spin(prop('snow',1.279,.463,.633),1.086);
      if(id===82)prop('magnifier',0,-.208,1.005,.495);
      break;
    case 41:case 81:case 83:
      if(id===81)ice();
      if(id===41)prop('marquee',0,1.395,.84);
      if(id===83)prop('beacon',-1.476,-1.39,.88);
      for(const k of turns)hop(prop('note',k*1.224,.179,.586,-.156),.588,2.36,k);
      break;
    case 42:case 52:
      pair('cactus',1.455,.916);
      for(const k of turns)prop('mountain',k*1.029,-1.396,.682,-1.33);
      slide(stage,'x',1.764,.432);hop(stage,.104,6.04);
      break;
    case 43:case 50:case 51:case 88:case 91:
      waves();
      if(id===50||id===88)lights();
      if(id===51||id===43)swing(prop('fork',1.311,.218,1.306,-.644,-.23),1.76,.24);
      if(id===91)pair('tentacle',1.355,.772);
      break;
    case 44:case 58:case 90:
      // Same ship on three floors. The more hats, the higher it sails.
      swing(prop('ship',0,-1.412,1.133,-1.179),1.533,.128);
      for(let i=0;i<3+s.q;i++)prop('balloons',(i?1:-1)*1.501,.061,.632,-.442);
      slide(stage,'y',1.533,.101);break;
    case 45:
      prop('donutStand',0,1.441,.966);
      for(const k of turns)swing(prop('fork',k*1.188,0,.98,-.383,-k*.151),1.712,.26,k);
      break;
    case 46:case 94:
      prop('cauldron',0,-1.053,1.294,-.534);
      for(const k of turns){
        const bubble=prop(id===94?'frond':'tentacle',k*1.382,-1.374,id===94?1.046:.812);
        swing(bubble,1.865,.094,k);
      }
      hop(stage,.328,1.61);break;
    case 84:case 85:case 86:
      prop('moon',-.913,.837,1.277,-1.002);
      prop('clock',1.259,.771,.857);
      if(id===86)spin(prop('fan',1.261,-.582,.632),-2.956);
      swing(stage,1.147,.122);
      break;
    case 87:
      prop('bowl',0,-1.264,1.499,-.547);
      for(const k of turns)prop('fork',k*1.113,.1,1.247,-.827,-k*.348);
      break;
    case 89:case 49:case 92:snowslide();break;
    case 47:case 48:
      forest('frond');
      if(id===47){
        const leaf=prop('frond',-1.324,-1.356,1.245,.726);
        swing(leaf,1.664,.326,-.92);
      }else for(const k of turns)hop(prop('note',k*1.255,.486,.562),.387,2.41,k);
      break;
    case 53:bakery();break;
    case 54:case 55:
      forest('pine');
      if(id===54)swing(prop('fork',1.217,.061,.934,-.223,-.256),1.321,.239);
      else prop('bowl',0,-1.257,1.224,-.692);
      hop(stage,.174,2.203);
      break;
    case 93:
      prop('chip',0,0,2.43,-.84);
      swing(prop('magnifier',-.736,.218,.655,.698),1.746,.239);break;
    case 56:
      spin(prop('planet',1.124,.845,.724),.755);
      stars(4);slide(stage,'x',1.429,.386);slide(stage,'y',2.858,.188);break;
    case 57:
      prop('treasure',0,-1.337,1.315);
      for(const o of pair('tentacle',1.309,.868))swing(o,1.9,.099);
      break;
    case 95:case 96:
      prop('planet',-1.147,.144,.738);
      if(id===95)stars();
      else swing(prop('fork',1.187,.137,1.305,-.431,-.177),1.916,.234);
      slide(stage,'y',1.486,.138);break;
    case 97:
      pair('poppy',1.528,.856);
      prop('bowl',0,-1.207,1.263,-.511);break;
    case 98:case 59:
      pair('gantry',1.395,.89);
      if(id===98)fireworks();
      else prop('treasure',0,-1.394,1.257);
      break;
    case 99:fireworks();prop('ship',0,-1.273,.971,-1.044);break;
    default:throw Error('No scenery for '+s.name);
  }
  function pose(time,beat){
    hero.pose(time,beat);
    for(const fn of moves)fn(time);
  }
  pose(0);
  return {group,pose};
}
