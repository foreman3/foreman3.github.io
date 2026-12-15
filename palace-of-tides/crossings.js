import * as T from './vendor/three.module.min.js';
import {pathX} from './route.js';

// Follow the same curve as the tour. Use a single strip per inlay instead
// of hundreds of little objects on the long aquarium floor.
function inlay(floor,offset,width){
  const geometry=new T.BufferGeometry(),vertices=[],triangles=[];
  const n=Math.ceil((2-floor.end)*8);
  for(let i=0;i<=n;i++){
    const z=2-(2-floor.end)*i/n,x=pathX(floor,z);
    for(const sign of [-1,1])vertices.push(x+offset+sign*width/2,.014,z);
    const k=i*2;
    if(i)triangles.push(k-2,k-1,k,k,k-1,k+1);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(triangles);geometry.computeVertexNormals();
  return geometry;
}

export function crossings({q,f,scene,animations,camera,place,box,object,glow,billboard,brass,
                           disk,hoop,mesh,own,shadow}){
  const sides=[-1,1];
  const light=color=>own(new T.MeshBasicMaterial({color}));
  const trail=light(q<0?0x8ff9ff:0xffe19a);
  for(const k of sides){
    const strip=mesh(own(inlay(f,k*.52,.061)),brass,0,0,0);
    strip.castShadow=false;
  }
  mesh(own(inlay(f,0,.09)),trail,0,0,0).castShadow=false;

  for(const section of f.sections.slice(1)){
    const {x,z,name,type}=section;
    const entry=place(new T.Group(),x,0,z),motions=[];
    const prop=(n,x,y,size,depth=0,rot=0)=>{
      const o=object(n,x,y,depth,size,entry);o.rotation.z=rot;return o;
    };
    const color=({forge:0xc95523,silver:0x486488,lift:0x784627,treasure:0x216c5a,
      castle:0x58458a,ladders:0x196882,beacon:0xab383e,ship:0x026883,moon:0x443680,
      hat:0x7c294b,wave:0x087e9a,flags:0x0c667a})[type]||0x174859;
    shadow(x,z,6);
    disk(0,.13,0,1.77,.26,brass,entry);
    disk(0,.44,0,1.69,.49,color,entry);
    disk(0,.73,0,1.76,.106,brass,entry);
    disk(0,.803,0,1.654,.066,0x143e4d,entry);
    const spin=(o,speed)=>motions.push(t=>o.rotation.z=t*speed);
    const float=(o,speed,amount,p=0)=>{
      const y=o.position.y;
      motions.push(t=>o.position.y=y+amount*Math.sin(t*speed+p));
    };
    const sign=place(new T.Group(),0,0,0,entry);
    billboard(0,.46,1.833,2.82,1.268,(c,w,h)=>{
      c.beginPath();c.roundRect(6,70,w-12,160,48);
      c.fillStyle='#0c2c3a';c.fill();c.strokeStyle='#f4c686';c.lineWidth=7;c.stroke();
      c.fillStyle='#fff8df';c.textAlign='center';c.font='bold 68px Georgia';
      c.fillText(name,w/2,h/2+24,w-58);
    },sign);
    switch(type){
      case 'forge':{
        prop('anvil',0,1.754,2.11);
        const foot=prop('foot',0,3.43,1.54);
        const hot=glow(0,2.68,.795,2.933,0xff822c,entry);
        motions.push(t=>{
          const h=Math.abs(Math.sin(t*1.47));
          foot.position.y=3.21+h*1.245;hot.material.opacity=(1-h)**4;
        });
        break;
      }
      case 'silver':{
        // A joined pair and a single drop, echoed at the back of the pool.
        const metal=own(new T.MeshStandardMaterial({color:0xeaedff,roughness:.145,metalness:.9}));
        disk(0,.864,0,1.53,.107,metal,entry);
        for(const k of sides){
          const drop=prop('mercury',k*.721,2.246,1.253);
          motions.push(t=>drop.position.x=k*(.67+.219*Math.cos(1.25*t)));
        }
        float(prop('mercury',0,3.727,1.87),1.25,.24);break;
      }
      case 'lift':{
        for(const k of sides){
          prop('gantry',1.108*k,.82,1.37);
          const cargo=prop(k<0?'can':'jar',k*.533,2.612,1.095,.162);
          const wire=disk(k*.533,3.755,.165,.032,1,brass,entry);
          motions.push(t=>{
            cargo.position.y=2.722+k*.946*Math.sin(t);
            const h=4.93-cargo.position.y;
            wire.position.y=4.93-h/2;wire.scale.y=h;
          });
        }
        box(0,4.946,0,3.286,.196,.634,brass,entry);
        break;
      }
      case 'treasure':
        prop('treasure',0,1.384,1.944);
        float(prop('crown',0,3.513,1.733),1.667,.225);break;
      case 'fountain':
        prop('hydrant',0,2.053,1.884);
        for(const k of sides)float(prop('swell',1.211*k,2.934,1.04,-.149,k*1.442),2,.355,k);
        break;
      case 'light':{
        const neon=light(0xffad68);
        for(const k of sides){
          const o=prop('balloons',k*.83,3.082,1.547);
          float(o,1.077,.233,k);
          hoop(k*.77,2.728,-.067,1.27,.061,neon,entry);
        }
        break;
      }
      case 'hat':
        prop('hHat',0,1.487,2.31);
        break;
      case 'castle':
        for(const k of sides)prop('turret',1.04*k,.84,1.157);
        box(0,1.881,0,1.958,2.083,.927,0x5c7ba3,entry);
        // An arched doorway gives the castle a recognisable silhouette.
        box(0,1.438,.475,.81,1.216,.055,0x142844,entry);
        disk(0,2.034,.478,.407,.055,0x142844,entry).rotation.x=Math.PI/2;
        hoop(0,2.034,.516,.418,.047,brass,entry,Math.PI);
        for(const k of sides)box(.42*k,1.437,.521,.091,1.203,.068,brass,entry);
        prop('moon',0,3.73,1.636);
        break;
      case 'ladders':{
        for(const k of sides){
          const side=k<0?'clown':'bear';
          // The actors stand on the same side as their four exhibits.
          for(const dx of [-.346,.346])box(k*.847+dx,2.444,0,.084,3.251,.084,brass,entry);
          for(let j=0;j<4;j++)box(k*.847,1.107+j*.846,0,.76,.118,.165,brass,entry);
          prop(side,k*.847,4.322,1.169);
        }
        break;
      }
      case 'beacon':{
        prop('beacon',0,.846,1.57);
        const beam=glow(0,4.086,.491,3.34,0xffeb8b,entry);
        motions.push(t=>beam.material.opacity=.2+.72*(.5+.5*Math.cos(t*1.94))**4);
        break;
      }
      case 'ship':{
        const boat=prop('ship',0,1.316,1.054);
        motions.push(t=>boat.rotation.z=Math.sin(t*1.402)*.105);
        float(prop('swell',0,1.044,1.142,.461),1.402,.091);
        break;
      }
      case 'moon':
        prop('moon',0,2.434,2.46);
        float(prop('cyan',.353,1.658,1.474,.35),1.66,.054);break;
      case 'carbon':
        prop('pencil',.919,2.432,1.744,.35,.47);
        hoop(-.172,2.417,0,1.179,.292,brass,entry,Math.PI*1.5).rotation.z=Math.PI/4;
        break;
      case 'wave':{
        for(const k of sides){
          const wave=prop('swell',0,k===1?1.473:2.131,1.353,k*.319);
          wave.rotation.y=k===1?0:Math.PI;
          float(wave,1.637,.205,k);
        }
        const board=prop('board',0,3.231,1.99,.01,.281);
        float(board,1.637,.361);break;
      }
      case 'flags':{
        disk(0,2.751,0,.084,3.892,brass,entry);
        const banner=light(0xffdf8d);
        for(const side of sides){
          const x=side*.79;
          box(x,3.96,0,1.5,.071,.091,brass,entry);
          if(side>0)box(x,3.22,0,1.415,1.415,.076,banner,entry);
          else{
            const flag=new T.Shape();
            flag.moveTo(0,3.95);flag.lineTo(-1.578,3.251);flag.lineTo(0,2.54);flag.closePath();
            mesh(own(new T.ExtrudeGeometry(flag,{depth:.08,bevelEnabled:false})),banner,0,0,0,entry);
          }
        }
        break;
      }
      case 'wheel':
        spin(prop('wheel',0,2.651,.91),.372);
        disk(0,1.756,-.68,.213,1.974,brass,entry);
        break;
      default:throw Error('Missing landmark '+type);
    }
    animations.push(t=>{
      const d=camera.position.z-z;entry.visible=Math.abs(d)<41;
      if(!entry.visible)return;
      sign.rotation.y=Math.atan2(camera.position.x-x,d);
      for(const run of motions)run(t);
    });
  }
  if(q===-2){
    // The two whales swim in different planes above the tunnel.
    for(const k of sides){
      const whale=object('humpback',0,0,0,k===1?2.343:1.767);
      const tail=object('flukes',-2.441,0,0,1,whale);
      animations.push(t=>{
        const a=t*.137+k*1.17;
        whale.position.set(10.3*Math.sin(a),6.832+.571*Math.cos(3*a),-12.459+k*4.98+3.453*Math.cos(a));
        whale.rotation.y=Math.atan2(3.453*Math.sin(a),10.3*Math.cos(a));
        whale.rotation.z=.092*Math.cos(t*1.647);
        tail.rotation.z=.51*Math.sin(1.647*t);
      });
    }
  }
}
