import {foot,faces} from './mountain.js';
import {arrive,note} from './ride.js';
import {routes,drinks,dishes,nearby,room,seats,elapsedTime,enterLodge,tubing,sit,splash,consume,guideTo,destinations,descent} from './valley.js';

const scrapes=t=>t.hits===1?'1 scrape':t.hits+' scrapes';

export function station(s,{text,display,chair}){
  const $=id=>document.getElementById(id),panel=$('station');
  const active=()=>['tube','lodge','base'].includes(s.mode);
  function base(){
    arrive(s,s.face*4,foot);
    s.mode='base';s.zoom=false;display();
  }
  $('valley').onclick=base;
  function menu(kicker,title,choices,back=()=>display()){
    text('venue',kicker);text('menu-name',title);
    $('menu-list').replaceChildren();
    for(const [label,detail,action] of choices){
      const b=document.createElement('button'),small=document.createElement('small');
      b.textContent=label;small.textContent=detail;
      b.append(small);b.onclick=action;$('menu-list').append(b);
    }
    $('menu-back').onclick=back;
    panel.oncancel=e=>{e.preventDefault();back();};
    display(panel);
  }
  function start(id){tubing(s,id);display();}
  function slides(){
    menu('Valley station  /  Tubing & luge','Pick your run',routes.map((r,i)=>[
      (r.luge?'Luge · ':'Tube · ')+r.name,r.description+'  ·  '+r.length+' m'+(s.bests[i]?'  ·  Best '+elapsedTime(s.bests[i]):''),()=>start(i)
    ]),base);
    for(const [i,r] of routes.entries()){
      $('menu-list').children[i].style.borderLeft='5px solid #'+r.color.toString(16).padStart(6,'0');
    }
  }
  function finish(){
    const t=s.tube;
    if(t.crash){
      menu(t.r.name+'  /  '+Math.floor(t.d/t.r.length*100)+'%','Wipeout',[
        ['Try again','Steer away from the wall to recover',()=>start(t.r.id)],
        ['Other runs','Tubing & luge',slides],
        ['Valley station','Lodge & lift',base]
      ],slides);
      return;
    }
    menu(t.r.name+'  /  '+(t.record?'Personal best':'Finish'),elapsedTime(t.time),[
      ['Ride again',t.r.luge?Math.round(t.peak*3.6)+' km/h peak  ·  '+scrapes(t):t.hits+' bumps  ·  '+t.jumps+' jumps',()=>start(t.r.id)],
      ['Other runs','Best  '+elapsedTime(s.bests[t.r.id]),slides],
      ['Valley station','Lodge & lift',base]
    ],slides);
  }
  function order(){
    const l=s.lodge;
    function serve(i,food){
      if(food){l.food=i;l.bites=4;}else{l.drink=i;l.sips=6;}
      l.motion=0;display();note(s,(food?dishes:drinks)[i]+' served','bell');
    }
    menu('Pine bar  /  Order to go','Food & drink',[
      ...drinks.map((name,i)=>[name,['Marshmallows','Freshly brewed','Amber lager','House pour','Citrus & rosemary'][i],()=>serve(i,false)]),
      ...dishes.map((name,i)=>[name,['With basil','Sourdough','Cinnamon'][i],()=>serve(i,true)])
    ]);
  }
  function directory(){
    const l=s.lodge;
    menu('Stillpine lodge  /  Walk to','Directory',[
      ...destinations.map(([name],i)=>[name,['Food & drink','By the hearth','Take a seat','Open-air fire pit','Downstairs'][i],
        ()=>{guideTo(l,i);s.tilt=0;display();}]),
      ['Valley station','Leave lodge',base]
    ]);
  }
  $('directory').onclick=directory;
  function button(i){
    if(!active())return false;
    if(s.mode==='base'){
      if(!i){chair(s);display();}
      if(i===1)slides();
      if(i===2){enterLodge(s);display();}
    }else if(s.mode==='tube'){
      if(!i)slides();
      else return false;
    }else{
      const l=s.lodge,spot=nearby(l);
      if(!i){
        if(l.seat)sit(s);
        else if(spot==='bar')order();
        else if(spot)sit(s,spot);
        else directory();
      }else if(i===1){
        if(l.seat==='sauna')splash(s);
        else if(l.sips)consume(s,false);
        else if(l.bites)consume(s,true);
        else if(!l.seat)directory();
        else return false;
      }else if(l.seat){
        if(l.bites)consume(s,true);
        else if(l.seat==='sauna'&&l.sips)consume(s,false);
        else return false;
      }else if(l.bites&&l.sips)consume(s,true);
      else base();
    }
    return true;
  }
  function restart(){
    if(s.mode==='tube')start(s.tube.r.id);
    else if(s.mode==='lodge')base();
    else return false;
    return true;
  }
  function label(a,b,c){
    const labels=[a,b,c];
    for(const [i,id] of ['action-key','look','change','action','jump','brake'].entries()){
      const n=i%3,value=labels[n];
      $(id).hidden=!value;
      text(id,value&&i<3?value+' · '+(s.mode==='tube'?['F','Space','S']:['F','C','B'])[n]:value||'');
    }
  }
  function hud(){
    const mode=s.mode,phone=document.body.classList.contains('touch-device');
    if(document.body.dataset.scene!==mode)document.body.dataset.scene=mode;
    $('camera').hidden=active();
    $('directory').hidden=mode!=='lodge'||!!s.lodge.seat||!nearby(s.lodge);
    if(!active()){
      for(const id of ['action-key','look','jump','action','brake'])$(id).hidden=false;
      return;
    }
    const t=s.tube,l=s.lodge;
    if(mode==='base'){
      text('region',faces[s.face][0]);text('trail','Valley station');
      text('surface','');text('height',Math.round(2345+s.y)+' m');text('speed',s.board?'Board':'Skis');
      label('Ride lift','Tube & luge','Lodge');
      text('tips','');text('toast','');
    }else if(mode==='tube'&&t.r.luge){
      const n=t.r.path[Math.floor(t.d)].turn;
      text('region','Luge  /  '+Math.round(t.d/t.r.length*100)+'%  /  '+(n<=t.r.bends.length?'Turn '+n:'Finish'));
      text('trail',t.r.name);text('height',elapsedTime(t.time));
      text('speed',Math.round(t.speed*3.6)+' km/h');text('surface','');
      const danger=Math.abs(t.x)>2.15&&t.x*t.v>=0;
      const steer=t.x>0?'← Steer left':'Steer right →';
      text('toast',danger?steer:t.count>0?String(Math.ceil(t.count)):s.ttl>0?s.notice:'');
      text('tips',t.pressure>0?'Wall scrape':t.time<6?'Steer into turns · Up to tuck':scrapes(t));
      $('hit').style.opacity=String(Math.min(1,t.flash+t.pressure*.65));
      label('Runs',t.helmet?'Chase':'Helmet','Brake');
    }else if(mode==='tube'){
      const angle=Math.round(Math.asin(descent(t.r,t.d))*180/Math.PI);
      text('region','Tubing  /  '+Math.round(t.d/t.r.length*100)+'%'+(angle>=20?'  /  '+angle+'° drop':''));
      text('trail',t.r.name);text('height',elapsedTime(t.time));
      text('speed',Math.round(t.speed*3.6)+' km/h');text('surface','');
      text('toast',t.count>0?String(Math.ceil(t.count)):s.ttl>0?s.notice:'');
      text('tips',t.time<5?'Dodge pads · Ride the ramps':t.hits+' bumps');
      $('hit').style.opacity=String(t.flash*1.6);
      label('Slides','Jump','Brake');
    }else{
      const spot=nearby(l),hot=l.seat==='sauna';
      text('region','Stillpine lodge');text('trail',room(l));
      text('surface',hot?Math.round(l.heat)+' °C':'');
      text('height',l.sips?drinks[l.drink]+' · '+l.sips:'');
      text('speed',l.bites?dishes[l.food]+' · '+l.bites:'');
      text('tips',l.path.length?'Walking · Steer to take over':l.seat?'':l.elapsed<9?(phone?'Stick to walk · Drag to look':'WASD to walk · Arrows or drag to look'):'');
      label(l.seat?'Stand':spot==='bar'?'Order':spot?seats[spot][3]:'Directory',
        hot?'Add water':l.sips?'Sip':l.bites?'Eat':'',
        l.bites&&(l.sips||hot)?'Eat':l.seat?hot&&l.sips?'Sip':'':'Exit lodge');
    }
  }
  return {active,finish,button,restart,hud,base};
}
