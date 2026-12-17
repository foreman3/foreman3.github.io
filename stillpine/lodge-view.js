import * as T from './vendor/three.module.min.js';
import {weather} from './weather.js';
import {pieces,white} from './scenery.js';
import {interior} from './interior.js';
import {fire} from './hearth.js';
import {company,guest,wardrobe} from './guests.js';
import {random} from './mountain.js';
import {elevation,room} from './valley.js';

function refreshments(camera){
  const palm=wardrobe('terrace')('grip',camera),skin=0xbf7a50;
  let mug,plate,contents,last=-2,meal=-1;
  function drink(id){
    const b=pieces(),top=pieces();
    const color=[0xad3422,0x157572,0xde8c26,0x791632,0xe8872c][id];
    if(id<2){
      b.pole(color,0,-.054,0,.078,.137);
      b.add(new T.TorusGeometry(.055,.012,8,24),color,.078,-.052,0,1,1,1);
      b.add(new T.TorusGeometry(.077,.005,8,32),white,0,.015,0,1,1,1,Math.PI/2);
      for(const k of [-1,1])b.pole(white,0,-.053+k*.035,0,.079,.005);
      top.pole(id?0x3e1c0d:0x844125,0,.012,0,.072,.006);
      if(!id)for(let i=0;i<6;i++)top.pole(0xffefcf,.043*Math.sin(i*2),.022,.043*Math.cos(i*2),.013,.021,i*.31);
    }else{
      if(id===3){
        b.pole(0xc4d2cf,0,-.073,0,.006,.157);b.pole(white,0,-.145,0,.059,.005);
        b.ball(color,0,.015,0,.073,.069,.073);
      }else b.pole(color,0,-.041,0,.069,.175);
      b.add(new T.TorusGeometry(.069,.004,8,24),0xe3e9df,0,.054,0,1,1,1,Math.PI/2);
      top.pole(id===2?0xffe8b8:color,0,.045,0,.069,.025);
      if(id===4){
        top.rod(0xffd042,[-.057,.054,-.023],[-.058,.054,-.009],.052);
        top.rod(0x427342,[.017,.04,-.031],[.056,.145,-.066],.006);
        for(let j=0;j<3;j++)top.box(0xffdfad,.03*Math.cos(j*2),.06,.03*Math.sin(j*2),.029,.025,.032,0,j);
      }
    }
    mug=b.mesh();contents=top.mesh();palm.add(mug,contents);
  }
  function food(id){
    const b=pieces();
    b.pole(white,0,0,0,.172,.017);
    if(!id){
      b.pole(0x1c6163,0,.039,0,.121,.074);b.pole(0xd1431e,0,.08,0,.111,.01);
      for(let i=0;i<3;i++)b.ball(0x449542,.025*i,.087,.01,.018,.004,.026,0,i);
    }else{
      b.box(0xb55b1e,0,.027,0,.19,.035,.157);b.box(id===1?0xffad22:0x723015,0,.054,0,.206,.026,.171);
      b.box(0xefaa49,0,.077,0,.19,.036,.157);
      for(let j=-2;j<=2;j++)b.box(id===1?0x96441e:0xffc971,j*.033,.098,0,.013,.012,.154);
    }
    b.rod(0xbd4b25,[-.206,-.245,.161],[-.087,-.062,.061],.066);
    b.ball(skin,-.059,-.043,.046,.073,.044,.064);
    plate=b.mesh();camera.add(plate);
  }
  return (l,aspect)=>{
    if(l.drink!==last){
      if(mug){palm.remove(mug,contents);mug.geometry.dispose();contents.geometry.dispose();mug=null;}
      last=l.drink;if(last>=0)drink(last);
    }
    if(l.food!==meal){
      if(plate){camera.remove(plate);plate.geometry.dispose();plate=null;}
      meal=l.food;if(meal>=0)food(meal);
    }
    const f=Math.sin(l.motion/1.36*Math.PI)**2;
    const sip=l.eating?0:f,bite=l.eating?f:0;
    const w=Math.min(.341,aspect*.202);
    palm.visible=l.sips>0||sip>0;
    palm.position.set(w*(1-sip*.94),-.193+Math.sin(l.elapsed*1.82)*.004+.145*sip,-.56+.359*sip);
    palm.rotation.x=sip*.79;
    if(plate){
      plate.visible=l.bites>0||bite>0;
      plate.position.set(-w*(1-bite*.78),-.286+.186*bite,-.682+.354*bite);
      plate.rotation.x=.26;
    }
  };
}

export function lodgeView(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.025,4650);
  scene.add(camera);
  const sky=weather(scene,()=>{});
  const solar=scene.children.filter(o=>o.isLight);
  interior(scene);
  const indoor=fire(scene,sky.uniforms.field,0,.239,-4.743,1.03);
  const pit=fire(scene,sky.uniforms.field,2.16,.371,-11.55,.788,true);
  const crowd=company(scene),visitor=guest(scene),hands=refreshments(camera);
  const fill=new T.PointLight(0xffbd86,10,9,1.51);
  const amber=new T.PointLight(0xffb15f,15,10,1.62);
  const sunlit=new T.PointLight(0xffe3b6,13,10,1.58);
  scene.add(fill,amber,sunlit);
  const rand=random(342);
  const steam=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(150*3),3);
  steam.setAttribute('position',positions);
  const mist=new T.Points(steam,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{strength:{value:0},size:{value:1}},
    vertexShader:`uniform float size;void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;gl_PointSize=clamp(size/max(.2,-p.z),1.,320.);
    }`,
    fragmentShader:`uniform float strength;void main(){
      float a=1.-smoothstep(.0,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(1.,.94,.82,a*strength);
    }`
  }));
  mist.frustumCulled=false;scene.add(mist);
  const shift=Array.from({length:150},()=>rand()*6);
  return (s,renderer,aspect,reduced)=>{
    const l=s.lodge,t=l.elapsed,down=l.lower||l.x>6&&l.z<0,place=room(l);
    const y=l.lower?-3.6:elevation(l.x,l.z);
    const height=l.seat==='sauna'?1.43:l.seat?1.362:1.665+(reduced?0:.024*Math.sin(l.walk*4));
    camera.position.set(l.x,y+height,l.z);
    camera.rotation.set(s.tilt,-s.angle,0,'YXZ');
    camera.aspect=aspect;camera.fov=(s.zoom?42:l.seat?62:70)+Math.max(0,1.41-aspect)*11;
    camera.updateProjectionMatrix();sky.set(s,camera);
    const outside=place==='Fireside terrace';
    for(const light of solar){
      if(light.isPointLight)light.intensity=0;
      else if(light.isHemisphereLight)light.intensity=outside ? .79:.54;
      else light.intensity*=outside ? .49:.106;
    }
    scene.fog.density=.002;
    fill.position.copy(camera.position);fill.position.y+=.52;
    fill.intensity=outside?3:place==='Cedar sauna'?6:9;
    amber.position.set(...(down?[4.75,-1.98,-21.94]:[-3.1,2.72,.05]));
    sunlit.position.set(...(down?[5.47,-1.19,-10.55]:[3.47,2.93,1.08]));
    indoor(t);pit(t+.41);crowd(t);visitor(l);hands(l,aspect);
    mist.visible=place==='Cedar sauna'&&l.steam>0;
    if(mist.visible){
      mist.material.uniforms.size.value=renderer.domElement.height*1.46;
      mist.material.uniforms.strength.value=.082*Math.min(1,l.steam*.37,(9-l.steam)*2.2);
      for(let i=0;i<150;i++){
        const a=shift[i]+t,h=((t*.48+i*.619)%1);
        positions.setXYZ(i,4.79+Math.cos(a)*(h*2.2+.15),-2.59+h*1.93,-21.97-h*(1.7+Math.sin(i)*1.7));
      }
      positions.needsUpdate=true;
    }
    renderer.render(scene,camera);
  };
}
