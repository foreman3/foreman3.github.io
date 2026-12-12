import * as T from './vendor/three.module.min.js'
import models from './models.js'
import {hillHeight} from './golf.js'

const tau = 2*Math.PI
const cream = 0xfff4cf, red = 0xf34635, navy = 0x123852, gold = 0xffb321
const materials = new Map()
function matte(color) {
  if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.85}))
  return materials.get(color)
}
export function group(parent,x=0,y=0,z=0) {
  const item = new T.Group()
  parent.add(item)
  item.position.set(x,y,z)
  return item
}
export function mesh(parent,geometry,material,x=0,y=0,z=0) {
  const item = new T.Mesh(geometry,material.isMaterial ? material : matte(material))
  item.position.set(x,y,z)
  item.receiveShadow = item.castShadow = true
  parent.add(item)
  return item
}
export function box(parent,c,x,y,z,w,h,d) {
  return mesh(parent,new T.BoxGeometry(w,h,d),c,x,y,z)
}
export function cyl(parent,c,x,y,z,r,h,top=r,n=20) {
  return mesh(parent,new T.CylinderGeometry(top,r,h,n),c,x,y,z)
}
function rock(parent,c,x,y,z,r,h=r,d=r) {
  const stone = mesh(parent,new T.DodecahedronGeometry(1),c,x,y,z)
  stone.scale.set(r,h,d)
  stone.rotation.y = x+z
  return stone
}

export function model(parent,key,x,y,z,size=1,angle=0) {
  const root=group(parent,x,y,z)
  root.rotation.y=angle
  root.scale.setScalar(size)
  for(const [color,[points,faces]] of Object.entries(models[key])) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setIndex(faces)
    g.computeVertexNormals()
    mesh(root,g,parseInt(color,16))
  }
  return root
}

// Bake decorative meshes into one vertex-coloured draw call per island or boat.
export function batch(root) {
  const positions = [], normals = [], colors = []
  const add = child => {
    if (!child.isMesh) return
    const g = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry
    g.applyMatrix4(child.matrixWorld)
    const {position,normal} = g.attributes
    const {r,g:green,b} = child.material.color
    for (let i=0;i<position.count;i++) {
      positions.push(position.getX(i),position.getY(i),position.getZ(i))
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      colors.push(r,green,b)
    }
    child.geometry.dispose()
    g.dispose()
  }
  root.updateMatrixWorld()
  root.traverse(add)
  root.clear()
  const geo = new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return mesh(root,geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}))
}

export function sea(scene) {
  const surface = new T.ShaderMaterial({
    uniforms:{time:{value:0},dusk:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float time, dusk;
      vec2 hash(vec2 q){
        return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);
      }
      void main(){
        vec2 q = p * vec2(.87,1.45);
        float t = time*.46;
        q+=.14*vec2(sin(q.y*2.+t)+cos(q.x+t),sin(q.x*2.-t)+cos(q.y-t));
        vec2 grid=floor(q), f=fract(q);
        float a=9.,b=9.;
        for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
          vec2 cell = vec2(float(i),float(j));
          vec2 v=cell+.5+.36*sin(t+6.28*hash(grid+cell))-f;
          float d=dot(v,v);
          b=min(b,max(d,a));
          a=min(a,d);
        }
        float shoal=length(p*vec2(.73,1.))+.43*sin(p.y+p.x*1.4)+.53*cos(p.x-.8*p.y);
        vec3 col=mix(vec3(.06,.82,.78),vec3(.012,.44,.74),smoothstep(4.,10.,shoal));
        float reflection=exp(-.38*abs(p.x-2.+sin(p.y*6.+t)*.62));
        vec3 sunset=mix(vec3(.15,.69,.72),vec3(.24,.27,.59),smoothstep(4.,10.,shoal));
        sunset+=vec3(.75,.34,.15)*reflection*smoothstep(2.,6.,p.y);
        col=mix(col,sunset,dusk);
        col+=vec3(.12,.16,.14)*smoothstep(0.,1.,6.5-shoal);
        col+=.045*(1.-smoothstep(.01,.16,b-a))+.05*a;
        float sparkle=sin(4.*p.x+sin(6.*p.y+t)+t)*cos(p.y*17.+sin(p.x*2.)-t);
        col+=vec3(.59,.66,.54)*smoothstep(.95,.999,sparkle);
        gl_FragColor=vec4(col,1.);
      }`
  })
  const water = mesh(scene,new T.PlaneGeometry(120,120),surface,0,-1.04,0)
  water.rotation.x = -Math.PI/2
  water.castShadow = false
  return surface.uniforms
}

function palm(root,x,y,z,s,lean) {
  const trunk = group(root,x,y,z)
  trunk.scale.setScalar(s)
  for (let i=0;i<10;i++) {
    cyl(trunk,i%2?0xab572c:0xc77836,lean*i*.1,i*.26,0,.185-i*.007,.32,.16-i*.007,8).rotation.z = -lean*.36
  }
  const crown = group(trunk,lean,2.55,0)
  for (let i=0;i<11;i++) {
    const branch = group(crown)
    branch.rotation.y = i*2.4
    branch.rotation.z = i%2?.27:-.2
    const pts = []
    for (let j=0;j<=8;j++) {
      const k=j/8, x=k*(i%2?1.45:1.8)
      const y=Math.sin(k*3.4)*.51-k*k*.31
      const w=(.035+.32*Math.sin(k*3))*(j%2?.81:1)
      pts.push(x,y-.135,-w,x,y,0,x,y-.135,w)
    }
    const geo = new T.BufferGeometry(), indices=[]
    for (let j=0;j<24;j+=3) {
      indices.push(j,j+1,j+3,j+1,j+4,j+3,j+1,j+2,j+4,j+2,j+5,j+4)
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pts,3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    mesh(branch,geo,[0x109c50,0x83d530,0x049664,0x4dc730][i%4])
  }
  for (let i=0;i<3;i++) rock(crown,0x994622,Math.sin(i*2)*.18,-.12,Math.cos(i*2)*.18,.195)
}

function flowers(root,x,z,s) {
  for (let j=0;j<6;j++) {
    const u = x+Math.cos(j*2.4)*s*.55, v=z+Math.sin(j*2.4)*s*.49
    rock(root,[0x008d65,0x45bd39,0x96cf2f][j%3],u,-.3,v,s*.52,s*(.61+j*.055))
    if(j%2) rock(root,j===3?0xff5262:0xffba12,u,s*.78-.31,v,.132)
  }
}

function lighthouse(root,x,z) {
  const tower = group(root,x,-.34,z)
  tower.scale.setScalar(.86)
  const tile = 0x137186
  cyl(tower,navy,0,.11,0,1.08,.26,1.04,16)
  for (let i=0;i<5;i++)
    cyl(tower,i%2?red:cream,0,.54+i*.63,0,.93-i*.078,.635,.852-i*.078,16)
  for (let i=0;i<4;i++) {
    const window = group(tower,0,1.46+(i%2)*1.15,0)
    window.rotation.y = i*1.57+.48
    box(window,navy,0,0,i%2?.63:.77,.24,.35,.09)
  }
  box(tower,tile,0,.63,.88,.46,.81,.12)
  cyl(tower,navy,0,3.45,0,.75,.19,.86)
  cyl(tower,red,0,3.57,0,.87,.11)
  cyl(tower,0xffd457,0,4,0,.475,.79)
  for(let i=0;i<10;i++) {
    const a = i*tau/10
    cyl(tower,navy,.78*Math.cos(a),3.79,.78*Math.sin(a),.024,.41,.024,6)
    cyl(tower,navy,.48*Math.cos(a),4,.48*Math.sin(a),.032,.81,.032,6)
  }
  mesh(tower,new T.TorusGeometry(.78,.031,6,24),navy,0,3.99,0).rotation.x=Math.PI/2
  cyl(tower,navy,0,4.4,0,.65,.1)
  cyl(tower,red,0,4.72,0,.69,.55,.08,12)
  cyl(tower,gold,0,5.11,0,.055,.4)
  rock(tower,gold,0,5.33,0,.12)
  const hut=group(tower,-1.3,0,.47)
  hut.rotation.y=.45
  box(hut,cream,0,.48,0,1.4,1,1.13)
  box(hut,tile,0,.4,.58,.39,.8,.05)
  for(let i of [-1,1]) box(hut,red,0,1.13,i*.31,1.7,.15,.88).rotation.x=i*.58
}

export function boat(scene,color) {
  const root=group(scene)
  const hull=cyl(root,cream,0,.12,0,.68,.31,.87,10)
  hull.scale.z=.53
  cyl(root,navy,0,.3,0,.87,.09,.9,10).scale.z=.54
  cyl(root,0xd48541,0,.33,0,.78,.08,.8,10).scale.z=.51
  cyl(root,navy,0,1.21,0,.032,1.92,.025,8)
  for (const side of [-1,1]) {
    const shape=new T.Shape()
    shape.moveTo(.066*side,.51)
    shape.lineTo(.93*side,.51)
    shape.lineTo(.066*side,side===1?2.07:1.78)
    mesh(root,new T.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false}),side===1?color:cream)
  }
  batch(root)
  return root
}

function layer(parent,path,y,height,color,bevel) {
  const shape = new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
  const surface = mesh(parent,new T.ExtrudeGeometry(shape,{
    depth:height,bevelSize:bevel,bevelThickness:bevel*.34,bevelSegments:2
  }),color,0,y-height-bevel*.34,0)
  surface.rotation.x=-Math.PI/2
  return surface
}

function turf(root,hole) {
  const path=hole.path, span=hole.tour?36:16
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  c.scale(1024/span,1024/span)
  c.translate(span/2,span/2)
  c.fillStyle='#52bf58'
  c.fillRect(-span/2,-span/2,span,span)
  c.save()
  c.rotate(.43)
  c.fillStyle='#94ed6930'
  for(let x=-span;x<span;x+=2) c.fillRect(x,-span,1,span*2)
  c.restore()
  for(const [x,z,w,d] of hole.sand) {
    c.beginPath()
    c.ellipse(x,z,w,d,0,0,tau)
    c.lineWidth=.13
    c.strokeStyle='#388237'
    c.stroke()
    c.fillStyle='#ffdb82'
    c.fill()
    c.strokeStyle='#dc9a44'
    c.lineWidth=.042
    for(let i=0;i<46;i++) {
      const a=i*2.4,r=Math.sqrt(i/51)
      const u=x+w*r*Math.cos(a),v=z+d*r*Math.sin(a)
      c.beginPath()
      c.moveTo(u-.05,v)
      c.lineTo(u+.05,v)
      c.stroke()
    }
  }
  for(const [x,z,w,d] of hole.hills) {
    c.lineWidth=.035
    c.strokeStyle='#ecffb696'
    for(const r of [.3,.5,.7,.9]) {
      c.beginPath()
      c.ellipse(x,z,w*r,d*r,0,0,tau)
      c.stroke()
    }
    for(let i=0;i<8;i++) {
      const a=i*tau/8
      c.save()
      c.translate(x+w*.59*Math.cos(a),z+d*.59*Math.sin(a))
      c.rotate(Math.atan2(w*Math.sin(a),d*Math.cos(a)))
      c.beginPath()
      c.moveTo(-.15,-.2)
      c.lineTo(.09,0)
      c.lineTo(-.15,.2)
      c.strokeStyle='#faffc9'
      c.lineWidth=.091
      c.stroke()
      c.restore()
    }
  }
  for(const [a,b] of hole.pools) {
    const gradient=c.createLinearGradient(a,0,b,0)
    for(const [t,color] of [[0,'#005658'],[.06,'#b4f8ed'],[.16,'#21d6de'],[.49,'#1383c4'],[.86,'#26dad3'],[.96,'#d6fff1'],[1,'#14525b']])
      gradient.addColorStop(t,color)
    c.fillStyle=gradient
    c.fillRect(a,-8,b-a,16)
    c.strokeStyle='#bcffff'
    c.lineWidth=.04
    for(let i=0;i<36;i++) {
      const u=(a+b)/2+Math.sin(i*1.6)*(b-a)*.25
      c.beginPath()
      c.moveTo(u-.19,i*.34-6)
      c.quadraticCurveTo(u,i*.34-5.83,u+.2,i*.34-6)
      c.stroke()
    }
  }
  c.lineJoin='round'
  c.beginPath()
  for(const [x,z] of path) c.lineTo(x,z)
  c.closePath()
  for(const [width,color] of [[.8,'#08672f40'],[.55,'#096d42a0'],[.23,'#00464480']]) {
    c.lineWidth=width
    c.strokeStyle=color
    c.stroke()
  }
  const data=c.getImageData(0,0,1024,1024)
  let seed=7
  for(let i=0;i<data.data.length;i+=4) {
    seed=seed*16807%2147483647
    const d=(seed/2147483647-.5)*18
    for(let j=0;j<3;j++) data.data[i+j]+=d
  }
  c.putImageData(data,0,0)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const geo = new T.ShapeGeometry(new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z))))
  const material=new T.MeshStandardMaterial({map})
  function green(g,elevation=0) {
    const {position:p,uv}=g.attributes
    for(let i=0;i<p.count;i++) uv.setXY(i,.5+p.getX(i)/span,.5+p.getY(i)/span)
    mesh(root,g,material,0,elevation,0).rotation.x=-Math.PI/2
  }
  green(geo)
  for(const [x,z,w,d] of hole.hills) {
    const hill=new T.RingGeometry(.0001,1,64,24)
    const p=hill.attributes.position
    for(let i=0;i<p.count;i++) {
      const u=x+p.getX(i)*w,v=z-p.getY(i)*d
      p.setXYZ(i,u,-v,hillHeight(hole,u,v))
    }
    hill.computeVertexNormals()
    green(hill,.006)
  }
}

export function island(root,hole,index) {
  const land = group(root)
  const path = hole.path
  layer(land,path,-.96,.12,0xa3ffeb,.64)
  layer(land,path,-.69,.22,0xc77943,.51)
  layer(land,path,-.39,.26,0xffcc7e,.49)
  layer(land,path,-.18,.14,0xae5030,.24)
  layer(land,path,-.015,.14,0x158160,.15)
  turf(root,hole)
  let count=0
  for (const [x,z,dx,dz] of hole.rails) {
    const size=Math.hypot(dx,dz)
    const n=Math.ceil(size/.87)
    for(let i=0;i<n;i++) {
      const mid=(i+.5)/n
      const border=group(land,x+dx*mid+dz*.125/size,0,z+dz*mid-dx*.125/size)
      border.rotation.y=-Math.atan2(dz,dx)
      const w=size/n
      box(border,0xac6241,0,.043,0,w+.025,.26,.24)
      box(border,(count++%3===0)?0xffda96:cream,0,.186,0,w+.012,.136,.264)
    }
  }
  for (const [x,z,r] of hole.posts) {
    cyl(land,navy,x,.1,z,r,.2)
    cyl(land,red,x,.33,z,r,.28)
    cyl(land,cream,x,.51,z,r,.1,r*.85)
    cyl(land,red,x,.57,z,r*.5,.055)
    if(hole.springs) {
      for(let i=0;i<12;i++) {
        const a=i*tau/12
        box(land,cream,x+r*Math.cos(a),.34,z+r*Math.sin(a),.04,.26,.15).rotation.y=-a
      }
    }
  }

  for(const [x,z,w,d,y] of hole.ramps) {
    const shape=new T.Shape()
    shape.moveTo(0,0)
    shape.lineTo(w,y)
    shape.lineTo(w,0)
    mesh(land,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),0x97532d,x,.004,z-d/2)
    const slope=group(land,x,.016,z)
    slope.rotation.z=Math.atan2(y,w)
    const len=Math.hypot(y,w)
    for(let i=0;i<12;i++) box(slope,i%2?0xd9843d:0xec9e4c,(i+.5)*len/12,0,0,len/12-.01,.04,d)
    for(const s of [-1,1]) {
      box(slope,red,len/2,.04,s*(d/2-.065),len,.1,.13)
      for(let i=0;i<3;i++) {
        const stripe=box(slope,cream,(i+.76)*len/3,.038,s*.32,.16,.027,.8)
        stripe.rotation.y=-s*.57
      }
    }
  }
  for(const [x,a,b] of hole.reefs) {
    for(let z=a;z<=b+.08;z+=.32) {
      rock(land,0x634664,x,.13,z,.32,.34,.28)
      rock(land,0xff6747,x-.12,.29,z,.12,.21,.12)
    }
  }
  if(hole.rock) {
    const [x,z,r]=hole.rock
    cyl(land,0xa46541,x,.13,z,r,.26,r)
    cyl(land,0xffde86,x,.3,z,r,.12,r*.95)
    for(let i=0;i<13;i++) {
      const a=i*tau/13
      rock(land,i%3?0x3aa95d:0xff9d29,x+Math.cos(a)*.92,.35,z+Math.sin(a)*.92,.22,.16)
    }
    model(land,'crab',x,.36,z,1.08,-.42)
  }
  for(const [i,[x,z]] of hole.portals.entries()) {
    cyl(land,i<2?0xffcd55:0xff429a,x,.02,z,.66,.04)
    cyl(land,i<2?0x6443bd:0xb01557,x,.05,z,.57,.03)
    cyl(land,i<2?0x26e4ed:0xffc22b,x,.07,z,.36,.02)
    for(let j=0;j<(i<2?1:2);j++)
      cyl(land,cream,x+.21*(j-(i<2?0:.5)),.09,z,.075,.024)
    model(land,'shell',x,.03,z-.49,.84)
  }

  let seed=913+index
  function random() { seed=seed*16807%2147483647; return seed/2147483647 }
  function beach(x,z,s) {
    cyl(land,0x9ffde4,x,-1,z,s*1.24,.16,s*1.17,14)
    cyl(land,0xe09953,x,-.79,z,s*1.15,.3,s,12)
    cyl(land,0xffdf94,x,-.51,z,s,.32,s*.84,12)
    for(let i=0;i<14;i++) {
      const a=tau*i/14, d=s*(.8+random()*.34)
      const u=x+d*Math.sin(a), v=z+d*Math.cos(a)
      rock(land,[0x977061,0xc98f62,0xffc97b][i%3],u,-.83,v,.23+random()*.61,.18+random()*.43)
    }
  }
  // Separate tall scenery so a foreground lighthouse never blocks the green.
  const props=group(root)
  const wide=!!hole.tour, edge=wide?(hole.volcano?16.5:17.5):8.35
  const tx=wide?-13:index<2?-5.9:-7.25, tz=hole.volcano?-8:wide?-6.5:index<2?-4.7:-6.05
  beach(tx,tz,2.34)
  lighthouse(props,tx,tz)
  palm(props,tx+1.33,-.32,tz-.15,.87,.42)
  flowers(land,tx+1,tz+1,.7)
  flowers(land,tx-1.15,tz+1.28,.53)
  beach(edge,2.88,1.97)
  palm(props,edge+.4,-.28,2.56,1.31,.53)
  palm(props,edge-.08,-.28,3.55,.83,-.36)
  flowers(land,edge+.38,3.81,.75)
  flowers(land,edge-.72,2.55,.61)
  beach(-edge,3.65,1.94)
  palm(props,-edge-.19,-.3,3.17,1.14,-.48)
  flowers(land,-edge+.52,4.18,.82)
  if(wide) {
    for(const [x,z] of [[-5,7.5],[5,hole.volcano?-10:-7.2],[12,7.5]]) {
      if(hole.volcano && z>0) continue
      beach(x,z,2)
      palm(props,x,-.31,z,1.2,.37)
      flowers(land,x+.8,z+.56,.76)
      model(land,'pelican',x-.85,-.33,z+.42,.89,.35)
    }
    if(hole.volcano) {
      beach(0,3,4)
      model(props,'volcano',0,-.4,3,1.12)
      palm(props,3,-.3,3,.97,.37)
    }
  } else if(index%2) {
    model(land,'pelican',edge-.43,-.34,3.65,.87,-.87)
  }
  for(let i=0;i<16;i++) {
    const x=(random()-.5)*edge*2, z=(random()-.5)*2.3+(i%2?1:-1)*(hole.volcano?9:7.3)
    rock(land,i%3?0x579a9f:0x87b6a5,x,-1.12,z,.22+random()*.48,.17+random()*.45)
  }
  batch(land)
  const tall=batch(props)
  tall.material.transparent=true
  return {tall,tx,tz}
}
