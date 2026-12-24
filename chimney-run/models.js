import * as T from './vendor/three.module.min.js';
import data from './winter-data.js';

// One small orthographic viewport for the moving 3D pieces of the flat playfield.
function unpack(parts) {
  const group = new T.Group();
  for (const [, , origin, scale, count, packed] of parts) {
    const bytes = Uint8Array.from(atob(packed), c => c.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    const position = [], normal = [], color = [];
    const tint = new T.Color();
    for (let i = 0; i < count * 12; i += 12) {
      for (let axis = 0; axis < 3; axis++) {
        position.push(view.getInt16(i + 2 * axis, true) / scale);
        normal.push(view.getInt8(i + 6 + axis) / 127);
      }
      tint.setRGB(bytes[i+9]/255, bytes[i+10]/255, bytes[i+11]/255, T.SRGBColorSpace);
      color.push(tint.r,tint.g,tint.b);
    }
    const geo = new T.BufferGeometry();
    for (const [name, array] of Object.entries({position, normal, color}))
      geo.setAttribute(name, new T.Float32BufferAttribute(array, 3));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer, count*12), 1));
    const mesh = new T.Mesh(geo, new T.MeshPhongMaterial({vertexColors:true, shininess:24}));
    mesh.position.fromArray(origin);
    group.add(mesh);
  }
  return group;
}

export function models() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!gl) return null;
  const renderer = new T.WebGLRenderer({canvas, context:gl, alpha:true});
  renderer.setSize(160,160);
  const camera = new T.OrthographicCamera(-1.64,1.64,1.64,-1.64,.1,12);
  camera.position.z = 6;
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xfff5e2,2.25);
  key.position.set(-3,6,5);
  const ice = unpack(data.ice), gift = unpack(data.gift);
  scene.add(new T.HemisphereLight(0xfffaff,0xe7d9ff,2.1),key,ice,gift);
  function draw(ctx, name, x, y, size, time) {
    if (gl.isContextLost()) return false;
    ice.visible = name === 'ice';
    gift.visible = !ice.visible;
    ice.rotation.set(.15,.18,time * 1.55);
    gift.rotation.set(.28,.42+time*2, .15*Math.sin(time*8));
    renderer.render(scene,camera);
    ctx.drawImage(canvas,x-size/2,y-size/2,size,size);
    return true;
  }
  // Compile while the instructions are open.
  renderer.compile(scene,camera);
  return draw;
}
