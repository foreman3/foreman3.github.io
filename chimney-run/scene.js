import {aim, SPEED, GOAL} from './flight.js';
import {models} from './models.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI*2;
const art = {};
export async function loadArt() {
  await Promise.all(['village','sleigh','chalet','fir'].map(async key => {
    const img = new Image();
    img.src = key+'.webp';
    await img.decode();
    art[key] = img;
  }));
}

export function scene(canvas) {
  const c = canvas.getContext('2d', {alpha:false});
  let width, height, scale, px, top, drawMesh;
  try { drawMesh = models(); } catch { /* 2D fallback on limited devices */ }

  function resize() {
    const ratio = Math.min(devicePixelRatio,2,2400/innerWidth);
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    scale = Math.min(canvas.height/720,canvas.width/650);
    width = canvas.width/scale;
    height = canvas.height/scale;
    top = (height-720)*.45;
    px = Math.max(150, Math.min(width*.235,440));
    c.setTransform(scale,0,0,scale,0,0);
    c.imageSmoothingQuality = 'high';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
  }
  function glow(x,y,r,color) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,'transparent');
    c.fillStyle = g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(x,y,r,color) {
    c.fillStyle = color;
    c.beginPath();
    for (let i=0;i<8;i++) {
      const a = i*TAU/8, size = i%2 ? r*.3 : r;
      c.lineTo(x+size*Math.cos(a),y+size*Math.sin(a));
    }
    c.closePath();
    c.fill();
  }
  function label(text,x,y,color='#fff8cf',size=28) {
    c.font = '600 '+size+'px Fredoka, sans-serif';
    c.lineJoin = 'round';
    c.strokeStyle = '#071746';
    c.lineWidth = 6;
    c.strokeText(text,x,y);
    c.fillStyle = color;
    c.fillText(text,x,y);
  }
  function tree(x,base,w) {
    c.drawImage(art.fir,x-w/2,base-w*1.28,w,w*1.29);
  }
  function backdrop(s, menu) {
    const time = menu || reduced.matches ? 0 : s.time;
    const w = Math.max(width*1.07, height*2);
    const pan = Math.min(time*width*.00068,(w-width)*.21);
    const skyHeight = Math.min(w/2,height*1.27);
    c.drawImage(art.village, (width-w)*.78 - pan,(height-skyHeight)*.31,w,skyHeight);
    if (menu) {
      for (const side of [-1,1]) {
        const edge = side===1 ? width : 0;
        const size = Math.min(height*.46,width*.38);
        c.drawImage(art.chalet,edge-side*width*.15-size*.72,height-size*.66,size*1.44,size*.73);
        tree(edge-side*size*.06,height+22,size);
        tree(edge-side*size*.39,height+size*.22,size*.55);
      }
    }
    for (let i=1;i<165;i++) {
      const z = .4 + i%11*.14;
      const x = ((i*103.3-time*37*z)%width + width)%width;
      const y = (i*i*1.54+time*26*z)%height;
      c.fillStyle = '#ffffffa0';
      c.beginPath();
      c.arc(x,y,z,0,TAU);
      c.fill();
    }
  }
  function landscape(s) {
    const base = height-top;
    c.fillStyle = '#b4cff9';
    c.fillRect(0,697,width,base-697);
    for (let i=0;i<4+width/170;i++) {
      const k = i + Math.floor(s.distance*.7/170);
      tree(i*170-s.distance*.7%170,744,148+(k*31)%107);
    }
    for (const h of s.houses) {
      const x = px + h.x - s.distance;
      if (x < -450 || x > width+480) continue;
      const w = [403,381,364,403,396][h.index%5];
      tree(x-243,755,205 + h.index%3*27);
      // Extend taller houses beneath their windows with timber siding.
      c.fillStyle = '#402435';
      c.fillRect(x-w*.45,h.y+134,w*.9,720-h.y-134);
      c.drawImage(art.chalet,x-w*.5,h.y-10,w,Math.max(220,742-h.y));
      if (h.status === 'hit') {
        glow(x,h.y+12,96,'#ffef78df');
        label('✓',x,h.y-16,'#83ffd2',43);
      } else if (h.status === 'miss') label('×',x,h.y-12,'#ff9090',43);
      else {
        glow(x,h.y,60,'#ffc64cc4');
        c.fillStyle = '#41162b';
        c.beginPath();
        c.ellipse(x,h.y,38,6,0,0,TAU);
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#ffd360';
        c.stroke();
      }
    }
    // Snowbanks separate the scrolling rooftops from the lower edge on tall phones.
    c.fillStyle = '#dcedff';
    c.beginPath();
    c.moveTo(0,base);
    for (let x=0;x<width+20;x+=18) c.lineTo(x,708+Math.sin((x+s.distance)*.014)*11);
    c.lineTo(width,base);
    c.fill();
    if (base>765) for(let i=0;i<5+width/220;i++)
      tree(i*220-(s.distance*1.22)%220,base+80,Math.min(480,base-605)+55*(i%2));
  }
  function santa(s,t) {
    if (!reduced.matches) for (let i=0;i<38;i++) {
      const f = (i*.197+t*.89)%1;
      const x = px-42-f*239, y = s.y+21+Math.sin(i*117+t*2)*(5+f*30);
      star(x,y,(1-f)*(i%5+2),'#ffdf79');
    }
    c.save();
    c.translate(px,s.y+(reduced.matches?0:3*Math.sin(t*4)));
    c.rotate(s.velocity*.00032);
    c.drawImage(art.sleigh,-57,-42,210,82);
    c.restore();
    if (s.frost) {
      glow(px+32,s.y,125,'#8dedffde');
      label('Frozen!',px+30,s.y+65,'#a7faff');
    }
  }
  function targets(s,t) {
    for (const h of s.houses) {
      if (!h.ice || h.broken) continue;
      const x = px+h.x-260-s.distance;
      if (x < -100 || x > width+100) continue;
      glow(x,h.ice,73,'#ee67adff');
      if (x>px+165 && Math.abs(s.y-h.ice)<57) {
        // A warning appears only on a collision course.
        c.beginPath();
        c.arc(x,h.ice,47,0,TAU);
        c.strokeStyle='#ff8e93';
        c.lineWidth=3;
        c.stroke();
        label('!',x+48,h.ice-31,'#ffbaba',32);
      }
      if (!drawMesh?.(c,'ice',x,h.ice,109,t)) label('❄',x,h.ice,'#dfffff',84);
    }
    const a = aim(s);
    if (a && s.frost<=0) {
      const {h,ready,duration} = a;
      const x = px+h.x-s.distance;
      const color = ready ? '#85ffd2' : '#ffdb6c';
      if (x <= width+50) {
        const y = h.y-21+Math.sin(t*6)*3;
        glow(x,h.y,ready?94:41, ready?'#66ffbd':'#ffc344');
        if (ready) label('Drop!',x,Math.max(h.y-64,s.y+60),color,36);
        c.lineWidth = 7;
        c.lineCap='round';
        c.lineJoin='round';
        c.beginPath();
        c.moveTo(x-13,y-12); c.lineTo(x,y); c.lineTo(x+13,y-12);
        c.strokeStyle = '#162249';
        c.lineWidth=11;
        c.stroke();
        c.lineWidth=7;
        c.strokeStyle=color;
        c.stroke();
      }
      for (let i=1;i<=9;i++) {
        const f = duration*i/10;
        const y = s.y+40+685*f*f;
        if (ready && y>h.y-95) continue;
        c.beginPath(); c.arc(px+f*SPEED,y,3.4,0,TAU);
        c.lineWidth=2;
        c.strokeStyle='#1b326e';
        c.stroke();
        c.fillStyle=ready?color:'#fff8e8';
        c.fill();
      }
    }
    if (s.gift) {
      const g = s.gift, u = g.age/g.duration;
      const x = px+g.drift*u*u, y = g.y + 685*g.age*g.age;
      glow(x,y,48,'#ffdf82');
      if (!drawMesh?.(c,'gift',x,y,64,g.age)) label('🎁',x,y,'#fff',40);
    }
    if (s.feedback) {
      const {h,label:text,at} = s.feedback;
      const elapsed = s.time-at, x=px+h.x-s.distance;
      if (elapsed<1) {
        if (h.status==='hit' && !reduced.matches) for(let i=0;i<22;i++) {
          const angle=i*2.4, radius=elapsed*(80+i*4);
          star(x+Math.cos(angle)*radius,h.y-22+Math.sin(angle)*radius-90*elapsed,8*(1-elapsed),i%2?'#ffdf69':'#fff');
        }
        const reached = h.status==='hit' && s.score===GOAL;
        label(reached?'Goal!':text,Math.max(68,x),h.y-66-42*elapsed,h.status==='hit'?'#ffea70':'#ffd1cd',32);
      }
    }
  }
  return {
    resize,
    dragScale: () => height/innerHeight,
    paint(s,menu) {
      backdrop(s,menu);
      if (menu) return;
      c.save();
      c.translate(0,top);
      landscape(s);
      const t = reduced.matches ? 0 : s.time;
      targets(s,t);
      santa(s,t);
      c.restore();
    }
  };
}
