import * as T from './vendor/three.module.min.js'
import stock from './glen.js'
import {height,zones,stones,cairns,paths,foxPos,locked,target,ready,region} from './sim.js'

function model(name){
  const g=new T.Group()
  for(let [id,finish,pivot,scale,n,b64] of stock[name]){
    const a=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),d=new DataView(a.buffer)
    let p=[],normal=[],color=[]
    for(let i=0;i<n;i++){
      for(let j=0;j<3;j++){
        p.push(d.getInt16(i*12+j*2,true)/scale)
        normal.push(d.getInt8(i*12+6+j)/127)
        color.push(new T.Color(a[i*12+9+j]*65536).r)
      }
    }
    const geo=new T.BufferGeometry()
    for(let [key,data] of Object.entries({position:p,normal,color}))geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
    geo.setIndex(new T.BufferAttribute(new Uint16Array(a.buffer,n*12),1))
    let m=new T.Mesh(geo,finish==="glow"?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x333133}))
    m.material.side=T.DoubleSide;m.castShadow=m.receiveShadow=true;m.position.set(...pivot);m.name=id;g.add(m)
  }
  return g
}


export function world(canvas){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const r=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.15,195)
  const sun=new T.DirectionalLight(0xffe2aa,2.13)
  const hemi=new T.HemisphereLight(0xfff7fe,0xffc196,1.58)
  const torch=new T.PointLight(0xffb043,0,19)
  scene.add(sun,sun.target,hemi,torch)
  r.shadowMap.enabled=sun.castShadow=true
  r.shadowMap.type=T.PCFShadowMap
  Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:90})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.045
  scene.fog=new T.FogExp2(0xffddaf,.014)
  scene.background=new T.Color(0xffdeb5)
  const sky=new T.TextureLoader().load('./sound.webp',()=>{scene.background=sky;r.render(scene,cam)},undefined,()=>{})
  const dusk=new T.TextureLoader().load('./stars.webp',()=>{},undefined,()=>{})
  dusk.colorSpace=T.SRGBColorSpace
  sky.colorSpace=T.SRGBColorSpace
  function place(mesh,x,y,z=0){
    mesh.position.set(x,height(x,y)+z,-y);scene.add(mesh);return mesh
  }
  let seed=673
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const ground=new T.PlaneGeometry(164,164,164,164)
  ground.rotateX(-Math.PI/2);ground.translate(0,0,-52)
  const v=ground.attributes.position,colors=[]
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=-v.getZ(i)
    const shore=Math.max(0,Math.abs(x)-77,Math.abs(y-52)-77)
    v.setY(i,height(x,y)-shore*shore*.48)
    const k=region(x,y)
    const c=new T.Color([0x50955e,0xb28335,0x457845,0x2b897e,0x638f6a,0x8c6958,0x549476,0x6ca553,0x546375][k]).lerp(new T.Color([0xb5cc57,0xf4d16e,0x99cc51,0x75b598,0xb993b5,0xfaa85b,0x9ec89a,0xc4bc6b,0xad91b0][k]),.44+.21*Math.sin(x*.27+y*.16)+.16*Math.cos(y*.66)+rand()*.16)
    if(k===3&&Math.abs(y-52)<5)c.lerp(new T.Color(0x317387),.84)
    if(Math.abs(x-Math.round(x/52)*52)<1.4||Math.abs(y-Math.round(y/52)*52)<1.4)c.lerp(new T.Color(0xe1b569),.39)
    colors.push(c.r,c.g,c.b)
  }
  ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals()
  const field=new T.Mesh(ground,new T.MeshLambertMaterial({vertexColors:true}))
  field.receiveShadow=true;scene.add(field)
  // Project the lower strip of the painting onto the sound, with small travelling glints.
  const water=new T.ShaderMaterial({
    uniforms:{plate:{value:sky},clock:{value:0},shift:{value:.14},tint:{value:new T.Color(0x367e92)},painted:{value:false}},
    vertexShader:`varying vec3 p; varying vec4 clip;
      void main(){p=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=clip;}`,
    fragmentShader:`varying vec3 p; varying vec4 clip;
      uniform sampler2D plate; uniform float shift,clock;uniform vec3 tint;uniform bool painted;
      void main(){
        vec2 uv=clip.xy/clip.w*.5+.5;
        float w=sin(p.x*.68+clock+sin(p.z*2.))+sin(5.*p.z+clock*.66+cos(p.x*.51));
        vec3 c=tint;
        if(painted)c=texture2D(plate,vec2(shift+uv.x*.72+.002*w,clamp(uv.y*.39+w*.003,.01,.31))).rgb;
        gl_FragColor=vec4(mix(c,tint,.21)+.13*smoothstep(1.77,2.,w),1.);
        #include <colorspace_fragment>
      }`
  })
  const sea=new T.Mesh(new T.PlaneGeometry(420,420),water)
  sea.position.set(0,-4.5,-52);sea.rotation.x=-Math.PI/2;scene.add(sea)
  const dog=model('Nell'),ewe=model('Ewe'),night=model('Night')
  const sheep=Array.from({length:8},()=>ewe.clone()),black=Array.from({length:8},()=>night.clone())
  const friend=night.clone();friend.scale.setScalar(.78)
  for(const b of [dog,friend,...sheep,...black])scene.add(b)
  const flag=model('Pennant'),flags=[],bars=[],lights=[],runes=[],houses=[],ghosts=[],flashes=[]
  const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1),cone=new T.ConeGeometry(1,1,5)
  const batch=new Map()
  function put(geo,c,x,y,z,w,h,d,angle=0){
    if(!batch.has(geo))batch.set(geo,[])
    const obj=new T.Object3D()
    obj.position.set(x,height(x,y)+z,-y);obj.scale.set(w,h,d);obj.rotation.y=angle;obj.updateMatrix()
    batch.get(geo).push([obj.matrix,new T.Color(c)])
  }
  const log=(x,y,z,w,h,d)=>put(cube,0x98512c,x,y,z,w,h,d)
  function building(name,x,y){
    const m=place(model(name),x,y)
    houses.push(m);return m
  }
  const mill=building('Mill',-65,10),beacon=building('Beacon',-61,115)
  building('Keep',0,128)
  const wreaths=[]
  for(let [i,[,x,y,,n]] of zones.entries())if(n){
    for(let j=0;j<19;j++){
      const side=j%2?1:-1
      const bloom=jewel(x+side*5.21,y+14+(j>>1)*.62,.6+.23*Math.cos(j),.149,j%3?0xffc44d:0xff8883)
      wreaths.push([bloom,i])
    }
  }
  const fox=place(model('Fox'),0,0),hare=place(model('Hare'),52,104)
  function orb(color){return new T.Mesh(rock,new T.MeshBasicMaterial({color}))}
  function jewel(x,y,h,scale,color=0xffd452){
    const b=place(orb(color),x,y,h);b.scale.setScalar(scale);return b
  }
  const windows=[]
  for(const x of [-7,7])for(const h of [4.8,7.65]){
    const b=jewel(x,125.3,h,.5)
    b.position.y=height(0,128)+h;b.scale.set(.36,.86,.14);windows.push(b)
  }
  const beam=jewel(-61,115,10.23,1.45)
  const hoops=paths.map((p,i)=>p.map(([x,y],j)=>{
    const m=new T.Mesh(new T.TorusGeometry(j?2.1:1.35,.14,6,36),new T.MeshBasicMaterial({color:i?0xffdd68:0x74fff5}))
    return place(m,zones[i+6][1]+x,y+104,2)
  }))
  for(let [i,[name,x,y,,n]] of zones.entries()){
    const lamp=jewel(x,y+20,3,.48);lights.push(lamp)
    log(x,y+20,1.28,.22,3.6,.22)
    if(n){
      for(let side of [-5,5])flags.push(place(flag.clone(),x+side,y+14))
      for(let j=-5;j<=5;j+=2){
        log(x+j,y+20,.5,.2,1.5,.2)
        if(j<5)for(let h of [.43,.98])log(x+j+1,y+20,h,2,.14,.13)
      }
      for(let k of [-5,5])for(let j=14;j<20;j+=2){
        log(x+k,y+j,.5,.2,1.5,.2)
        for(let h of [.43,.98])log(x+k,y+j+1,h,.11,.14,2)
      }
      let bar=place(new T.Mesh(cube,new T.MeshLambertMaterial({color:0xda3b26})),x,y+14,.75)
      bar.scale.set(10,.42,.22);bars[i]=bar
      ghosts[i]=Array.from({length:n},(_,j)=>place((i===8?night:ewe).clone(),x+(j%4-1.5)*2,y+16+2*(j>>2)))
    }
    if(i<6){
      const [u,v]=cairns[i]
      for(let j=0;j<4;j++)put(rock,0x616574,x+u,y+v,j*.47+.23,1-.17*j,.42,.76-.11*j,j)
      runes.push(jewel(x+u,y+v,2.32,.28,0x86ffff))
    }
    // Windbreaks and thistle beds follow the ridges, leaving the drove roads open.
    for(let j=0;j<32;j++){
      const a=(j%2?1:-1)*(7+rand()*16),b=(j%4<2?1:-1)*(21+rand()*3)
      const px=x+a,py=y+b
      if(Math.abs(px)>72||py>124||py< -20)continue
      if(j%4===0||i===2&&j%3===0){
        let h=2+rand()*2
        put(cube,0x644237,px,py,h*.42,.41,h,.42)
        for(let k=0;k<4;k++){
          const c=[0x35654e,0xb38f39,0x689343,0x275e57,0x795d77,0xb84027,0x388479,0x578449,0x783b62][i]
          put(rock,c,px+Math.sin(k*2),py+Math.cos(k*2),h+k*.44,1.65,1.36,1.7,k)
        }
      }else put(rock,j%3?0x767066:0x56655d,px,py,.24,rand()+.54,rand()+.29,1.1,a)
    }
    for(let j=0;j<82;j++){
      const a=x+rand()*49-24,b=y+rand()*49-24
      const bloom=j%3===1
      for(let k=0;k<10;k++){
        const px=a+rand()*2,py=b+rand()*1.8,h=.17+rand()*.42
        put(cone,i===1?0xcc9638:0x609141,px,py,h*.4,.104,h,.11,k)
        if(bloom&&k%2===0)put(rock,[0xfff6b8,0xffb928,0xf09dc5,0xb387ff][j%4],px,py,h,.107,.12,.114)
      }
    }
  }
  for(const [x,y,h] of stones){
    put(rock,0x57576a,x,y+52,h*.47,1.14,h*.67,1.14)
    flashes.push(jewel(x,52+y,h*1.16,.25,0xffbb6c))
  }
  for(let k=0;k<120;k++){
    const x=rand()*159-80,y=k%2===0?-25:129
    put(rock,0x555759,x,y+(y>0?1.7:-1.7),-.46,2,1.26,1.32)
    put(rock,0x555759,k%2===0?-79:79,x+52,-.44,1.42,1.48,2.19)
  }
  for(const [geo,items] of batch){
    // Divide the island into cells so most of the meadow never reaches the GPU.
    const cells=new Map()
    for(let pair of items){
      const p=pair[0].elements,key=Math.floor(p[12]/28)+100*Math.floor(p[14]/28)
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(pair)
    }
    for(const list of cells.values()){
      const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),list.length)
      list.forEach(([matrix,c],j)=>{m.setMatrixAt(j,matrix);m.setColorAt(j,c)})
      if(geo!==cone){
        m.material.onBeforeCompile=shader=>{
          // Lower nearby foreground foliage between the lens and Nell.
          shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            vec3 delta=instanceMatrix[3].xyz-cameraPosition;
            float mask=(1.-smoothstep(1.8,4.,abs(delta.x)))*smoothstep(-15.,-11.,delta.z);
            if(length(instanceMatrix[0].xyz)>1.35)transformed.y-=mask*5.;
          `)
        }
      }
      m.receiveShadow=true;m.castShadow=geo!==cone;scene.add(m)
    }
  }
  const fire=Array.from({length:54},()=>jewel(0,0,1,.095))
  const pin=new T.Mesh(new T.OctahedronGeometry(.34),new T.MeshBasicMaterial({color:0xffffa2}))
  scene.add(pin)
  const ring=place(new T.Mesh(new T.RingGeometry(1,1.06,52),new T.MeshBasicMaterial({color:0xfff6bf,side:T.DoubleSide})),0,0)
  ring.rotation.x=-Math.PI/2
  function pose(b,a,s){
    const speed=Math.min(1,Math.hypot(a.vx,a.vy)/6),stride=Math.sin(16*s.t+a.x*.17)*speed
    b.position.set(a.x,height(a.x,a.y)+Math.abs(stride)*.12,-a.y)
    b.rotation.y=a.angle
    for(let child of b.children){
      if(child.name.startsWith('leg'))child.rotation.x=Math.sign(child.position.z*child.position.x)*stride*.65
      if(child.name==='tail')child.rotation.y=.45*Math.sin(s.t*9)
      if(child.name==='head')child.rotation.x=b===dog?stride*.12:.26*Math.sin(s.t*2+a.x)-.15
    }
  }
  let w,h,pull=0,prev=0
  return s=>{
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth;h=canvas.clientHeight
      r.setPixelRatio(Math.min(w<800?1.35:1.2,devicePixelRatio))
      r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
    }
    pose(dog,s,s)
    const i=s.region,[,u,v]=zones[i]
    for(let j=0;j<8;j++){
      black[j].visible=sheep[j].visible=false
      const b=i===8?black[j]:sheep[j],a=s.flock[j]
      if(!a)continue
      b.visible=true;pose(b,a,s)
      if(a.safe&&s.burst>0&&!reduced)b.position.y+=.34*Math.max(0,Math.sin(s.t*9+j))
      if(a.sleep){b.position.y-=.29;b.rotation.z=.41}else b.rotation.z=0
    }
    friend.visible=s.found.length===6
    if(friend.visible){
      const side=s.x>73?-1:1
      pose(friend,{...s,x:s.x+side*1.95,y:s.y-1.16},s)
    }
    const [x,y]=target(s)
    pin.position.set(x,height(x,y)+2.42+.22*Math.sin(s.t*4),-y);pin.rotation.y=s.t
    pin.visible=Math.hypot(s.x-x,s.y-y)<38
    for(const [j,list] of ghosts.entries())if(list)list.forEach((b,k)=>b.visible=j!==i&&k<s.banked[j]&&Math.abs(s.y+b.position.z)<37)
    for(const [j,b] of bars.entries())if(b)b.visible=j===i&&locked(s)
    for(let [b,k] of wreaths)b.visible=s.done.includes(k)
    flags.forEach(f=>f.getObjectByName('silk').rotation.y=.25*Math.sin(s.t*4))
    lights.forEach((m,j)=>m.material.color.setHex(s.done.includes(j)?0xfff394:0x554754))
    runes.forEach((m,j)=>{m.material.color.setHex(s.found.includes(j)?0xff9249:0x8fffff);m.rotation.y=s.t})
    flashes.forEach((m,j)=>m.material.color.setHex(s.song>j||s.done.includes(4)?0x8fffff:0xffaa5a))
    let [fx,fy]=foxPos(s)
    fox.position.set(fx,height(fx,fy)+.22*Math.abs(Math.sin(8*s.t)),-fy);fox.rotation.y=Math.cos(s.t*1.2)>0?-1.57:1.57
    const [hx,hy]=i===7&&s.chase?paths[1][s.chase]:[2.5,2]
    hare.position.set(52+hx,height(52+hx,104+hy)+.42*Math.abs(Math.sin(6*s.t)),-104-hy)
    hare.rotation.y=Math.atan2(52+hx-s.x,s.y-104-hy)
    hoops.forEach((list,k)=>list.forEach((b,j)=>{b.visible=i===k+6&&j===s.chase;b.rotation.y=s.t*1.4}))
    if(s.done.includes(1)||i===1&&s.mill)mill.getObjectByName('sails').rotation.z=s.t
    beam.visible=s.done.includes(6)
    for(let j=0;j<fire.length;j++){
      const p=fire[j],a=s.t*.6+2.4*j
      p.visible=!reduced&&(s.burst>0||s.done.includes(8))
      if(!p.visible)continue
      const size=s.burst?8-4*s.burst:9+j%11
      p.position.set(s.x+size*Math.cos(a),height(s.x,s.y)+1+(s.burst?5*Math.sin(s.burst*1.8)*j/54:2+2*Math.sin(a)),-s.y+size*Math.sin(a))
    }
    const nightfall=!s.day&&(s.done.includes(8)||i===8&&ready(s))
    const active=nightfall&&dusk.image?dusk:sky
    if(active.image)scene.background=active
    windows.forEach(b=>b.visible=nightfall)
    sun.color.setHex(nightfall?0x95c8ff:0xffe2aa)
    sun.intensity=nightfall?1.48:2.13
    hemi.color.setHex(nightfall?0x918be8:0xfff7fe)
    hemi.groundColor.setHex(nightfall?0xc495af:0xffc196)
    water.uniforms.plate.value=active.image?active:null
    water.uniforms.painted.value=!!active.image
    water.uniforms.shift.value=.14+s.x*.0014
    water.uniforms.clock.value=reduced?0:s.t
    water.uniforms.tint.value.setHex(nightfall?0x184568:0x317984)
    scene.fog.color.setHex(nightfall?0x48438a:0xffddaf)
    torch.position.set(s.x,4+height(s.x,s.y),-s.y);torch.intensity=nightfall?44:0
    const dt=Math.min(.07,Math.max(0,s.t-prev));prev=s.t
    pull+=((s.call>0||s.chase?1:0)-pull)*dt*3
    let d=Math.max(1,1.14/cam.aspect)*(reduced?1.12:1+pull*.25)
    let z=height(s.x,s.y)
    sun.position.set(s.x-24,z+25,-s.y-10);sun.target.position.set(s.x,z,-s.y)
    ring.visible=s.wave>0||s.call>5;ring.material.color.setHex(s.wave?0xfff6bf:0x87ffff);ring.position.set(s.x,z+.35,-s.y);ring.scale.setScalar((.51-(s.wave||s.call-5))*17)
    cam.position.set(s.x,z+8*d,14*d-s.y);cam.lookAt(s.x,z,-s.y-5*d)
    active.repeat.set(.72,2.7);active.offset.set(.14+s.x*.0014,-1.76)
    scene.fog.density=.012/Math.max(1,1.1/cam.aspect)
    for(let h of houses)h.visible=h.position.z<1-s.y||Math.abs(h.position.x-s.x)>6
    r.render(scene,cam)
  }
}
