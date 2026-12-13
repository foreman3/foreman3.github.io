import * as T from './vendor/three.module.min.js';
export const V=(...args)=>new T.Vector3(...args);
export function add(parent,obj,x=0,y=0,z=0){
  parent.add(obj);obj.position.set(x,y,z);return obj;
}
export const group=(parent,...pos)=>add(parent,new T.Group(),...pos);
export function mesh(p,geo,color,...pos){
  const mat=color.isMaterial?color:new T.MeshPhongMaterial({color,shininess:32,specular:0x25252d,side:T.DoubleSide});
  return add(p,new T.Mesh(geo,mat),...pos);
}
export const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
export function ball(p,c,x,y,z,w,h=w,d=w){
  let obj=mesh(p,new T.SphereGeometry(1,20,14),c,x,y,z);
  obj.scale.set(w,h,d);return obj;
}
export function rod(p,c,r,a,b,r2=r){
  const dir=V(...b).sub(V(...a));
  const obj=mesh(p,new T.CylinderGeometry(r2,r,dir.length(),10),c);
  obj.position.copy(V(...a)).addScaledVector(dir,.5);
  obj.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return obj;
}
function panel(p,color,...points){
  const geo=new T.BufferGeometry().setFromPoints(points.map(a=>V(...a)));
  const idx=[];
  for(let i=2;i<points.length;i++)idx.push(0,i-1,i);
  geo.setIndex(idx);geo.computeVertexNormals();return mesh(p,geo,color);
}
const white=0xf6f7f4, ink=0x13233b, red=0xef3519, gold=0xffac0e, glass=0x164261;
const sides=[-1,1];
function airplane(p){
  // Elliptical station profiles follow the cowling, cabin and tapered tail boom.
  const stations=[[-3.25,.42,.48,0],[-3,.68,.67,0],[-2,.78,.74,0],[-1.25,.82,.79,0],
    [.8,.8,.8,0],[1.5,.7,.65,.055],[3,.46,.44,.16],[5.1,.16,.26,.27],[5.55,.025,.08,.27]];
  function skin(a,b,start,end,c,shift=0){
    const pts=[],indices=[];
    for(let i=0;i<=20;i++){
      const theta=start+(end-start)*i/20;
      for(const [z,w,h,y] of [a,b])pts.push(Math.sin(theta)*(w+shift),y+Math.cos(theta)*(h+shift),z);
      let k=i*2;if(i)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(indices);g.computeVertexNormals();mesh(p,g,c);
  }
  stations.slice(1).forEach((b,i)=>{
    const a=stations[i];
    skin(a,b,-Math.PI,Math.PI,i<2?red:white);
    for(let s of sides){
      skin(a,b,1.52*s,1.85*s,red,.009);
      skin(a,b,1.93*s,2.07*s,ink,.01);
    }
  });
  ball(p,glass,0,.55,-.1,.83,.73,1.65);
  ball(p,white,0,1.11,-.04,.75,.22,.92);
  for(let s of sides){
    rod(p,white,.046,[s*.8,.35,-.1],[s*.62,1.2,-.08]);
    rod(p,ink,.04,[s*.72,.42,1],[s*.42,1.15,.64]);
    rod(p,white,.055,[s*.57,-.36,-1],[s*1.1,-1.23,-.95]);
    const tire=mesh(p,new T.TorusGeometry(.23,.113,10,24),0x151726,s*1.1,-1.24,-.96);tire.rotation.y=1.57;
    rod(p,0xa9b2bc,.15,[s*.99,-1.24,-.96],[s*1.22,-1.24,-.96]);
    for(let k=0;k<2;k++){
      const span=k?2.04:6.34,root=k?4.34:-.48,base=k?.48:-.05,h=k?.05:.106;
      // Cambered sections with contrasting painted tip bands.
      const ribs=[0,.19,.69,.73,.78,.93,.99,1];
      const pt=(f,t,j)=>[s*f*span,base+f*(k?.13:.42)+j*h*Math.sin(t*3.14),
        root+f*(k?.5:.53)+(t-.5)*(k?1.38:2.1)*(1-f*.34)*(f===1?.58:1)];
      for(let i=1;i<ribs.length;i++){
        let a=ribs[i-1],b=ribs[i];
        for(let j of sides)for(let t of [0,.2,.6]){
          let u=t===0?.2:t===.2?.6:1;
          const color=i>=6||i===4||t===0?red:i===3||t===.6&&i===5?ink:white;
          panel(p,color,pt(a,t,j),pt(b,t,j),pt(b,u,j),pt(a,u,j));
        }
      }
      rod(p,ink,.013,pt(.31,.84,1),pt(.96,.84,1));
    }
    ball(p,new T.MeshBasicMaterial({color:s>0?0x78ffb1:0xff3610}),6.34*s,.37,.03,.078);
    panel(p,red,[s*.08,.35,3.6],[s*.04,2.1,4.9],[s*.04,2.12,5.45],[s*.08,.26,5.53]);
    for(let [y,c] of [[1.48,white],[1.71,ink]])panel(p,c,[s*.09,y,4.48],[s*.09,y+.12,4.58],[s*.09,y+.22,5.46],[s*.09,y+.1,5.46]);
  }
  rod(p,white,.08,[-.08,.38,3.65],[0,2.1,4.9],.04);
  rod(p,ink,.06,[0,.14,4.82],[0,-.47,5]);
  ball(p,ink,0,-.55,5,.1,.2,.2);
  const rotor=group(p,0,0,-3.3);p.userData.rotor=rotor;
  for(let s of sides)ball(rotor,ink,0,s*.84,0,.105,.82,.05);
  ball(p,white,0,0,-3.37,.36,.36,.48);
}
function pilot(p,prone){
  const body=group(p);
  if(prone)body.rotation.x=-Math.PI/2;
  ball(body,red,0,.18,0,.31,.54,.22);
  ball(body,white,0,.85,0,.262,.29,.28);
  ball(body,glass,0,.86,-.1,.263,.175,.24);
  box(body,ink,0,.23,.2,.44,.75,.23);
  box(body,gold,0,.27,.32,.33,.42,.04);
  for(let s of sides){
    const knee=[s*(prone?.43:.2),-.67,-.1],boot=[s*(prone?.63:.25),-1.13,prone?.32:.05];
    rod(body,ink,.155,[s*.13,-.16,0],knee,.121);
    rod(body,red,.12,knee,boot,.09);
    ball(body,ink,...boot,.108,.126,.19);
    const elbow=[s*.59,prone?.37:.09,-.16];
    rod(body,red,.113,[s*.19,.49,0],elbow,.098);
    rod(body,white,.1,elbow,[s*.66,prone?.77:-.08,-.43],.07);
    ball(body,ink,s*.66,prone?.77:-.08,-.43,.11);
  }
  return body;
}
export function craft(scene,c){
  const p=group(scene);
  if(c.plane)airplane(p);
  if(c.glide){
    pilot(p,true);
    for(let s of sides){
      const nose=[0,1.68,-2.48],tip=[s*5.8,.96,1.65];
      const ribs=9;
      for(let i=0;i<ribs;i++){
        const at=(j,t)=>[s*j/ribs*5.8,1.68-.72*j/ribs+.18*Math.sin(t*3.14),
          -2.48+4.13*j/ribs+t*(3.3-2.42*j/ribs)];
        for(let [u,v] of [[0,.16],[.16,.65],[.65,1]]){
          panel(p,u===0||i===8?red:i===7?ink:i===6||i<2?white:gold,at(i,u),at(i+1,u),at(i+1,v),at(i,v));
        }
        rod(p,ink,.012,at(i,.16),at(i,1));
      }
      rod(p,white,.05,nose,tip);rod(p,ink,.04,[0,1.55,0],[s*.77,-.49,-.73]);
      rod(p,ink,.013,tip,[s*.77,-.49,-.73]);
    }
    rod(p,ink,.04,[-.77,-.49,-.73],[.77,-.49,-.73]);
  }
  if(c.jet){
    pilot(p,false);p.userData.jets=[];
    for(let s of sides){
      let x=s*.31;
      rod(p,0xc9dae1,.173,[x,-.36,.3],[x,.67,.3]);
      rod(p,ink,.205,[x,-.46,.3],[x,-.28,.3]);
      rod(p,red,.18,[x,.32,.3],[x,.52,.3]);
      ball(p,ink,x,.67,.3,.168);
      const plume=group(p,x,-.45,.3);p.userData.jets.push(plume);
      for(let i=0;i<3;i++)rod(plume,new T.MeshBasicMaterial({color:[0xff7912,0xffdf44,0xedffff][i]}),.16-i*.024,[0,0,0],[0,-1.45+i*.42,0],.005);
    }
  }
  if(c.dive){
    p.userData.body=pilot(p,true);
    const chute=group(p);p.userData.chute=chute;
    for(let i=-6;i<=6;i++){
      let a=i*.175,x=5.1*Math.sin(a),y=1.55+5.1*Math.cos(a);
      ball(chute,Math.abs(i)%3===2?white:Math.abs(i)>4?ink:red,x,y,0,.55,.38,1.43).rotation.z=-a;
      for(const z of [-.86,.86])rod(chute,ink,.013,[x,y,z],[Math.sign(x)*.25,.51,0]);
    }
  }
  if(c.drone){
    box(p,white,0,0,0,1.3,.55,1.8);
    ball(p,ink,0,-.31,-.78,.47);
    for(let x of sides)for(let z of sides){
      rod(p,ink,.116,[0,0,0],[1.6*x,.1,1.37*z]);
      rod(p,red,.21,[1.6*x,.1,1.37*z],[1.6*x,.4,1.37*z]);
      ball(p,ink,1.6*x,.42,1.37*z,1.15,.04,.11).rotation.y=x*z*.4;
    }
  }
  return p;
}
