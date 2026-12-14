import {cycle,sample,snowName} from './conditions.js';
import {locate,peakPitch,trails,faces,colors,grades,route,polar,sector,sights,wrap} from './mountain.js';
import {coverage} from './ride.js';

export function clock(hour){
  const t=Math.floor(hour*60);
  return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
}
const $=id=>document.getElementById(id);
const xy=p=>Math.round(p.x)+' '+Math.round(p.z);
function path(tr,start,end){
  let d='M'+xy(route(tr,start));
  for(let i=start+10;i<end;i+=10)d+='L'+xy(route(tr,i));
  return d+'L'+xy(route(tr,end));
}
const pitches=trails.map(t=>t.face===4?' · '+peakPitch(t)+'°':'');
const lines=trails.map(t=>path(t,100,1540));
// Report typical conditions across the trail, not a single sunny patch.
const stations=trails.map(t=>Array.from({length:9},(_,i)=>{
  const p=route(t,220+i*138);
  return locate(p.x,p.z);
}));
function report(day,id){
  const avg={powder:0,soft:0,ice:0};
  for(const loc of stations[id]){
    const snow=sample(day,loc);
    for(const k in avg)avg[k]+=snow[k]/stations[id].length;
  }
  return snowName(avg);
}
let background='';
for(let i=1;i<=26;i++){
  let d='';
  for(let a=0;a<=180;a++){
    const h=a*Math.PI/90;
    const r=i*63+Math.sin(6*h+i*.1)*i*3+Math.sin(11*h+i*.4)*i*1.8;
    d+=(a?'L':'M')+xy(polar(h,r));
  }
  background+='<path d="'+d+'Z" fill="none" stroke="#84a996" opacity=".35" stroke-width="'+(i%5===0?7:3)+'"/>';
}
for(let k=0;k<6;k++){
  background+='<path d="M0 0L'+xy(polar(k*sector,1560))+'" fill="none" stroke="#143d34" stroke-dasharray="31 25" stroke-width="10"/>';
}
export function atlas(s,choose,ride){
  let focus=0;
  function show(f){
    focus=f;
    const [name,lift,description]=faces[f];
    $('mapTitle').textContent=name;
    $('description').textContent=description;
    $('count').textContent=trails.filter(t=>s.explored[t.id]).length+' / 24 visited';
    $('faces').innerHTML=faces.map(([label],k)=>'<button aria-pressed="'+(k===f)+'" data-face="'+k+'">'+label+'</button>').join('');
    $('runs').innerHTML=trails.slice(f*4,f*4+4).map(t=>{
      const n=coverage(s,t.id);
      return '<button data-run="'+t.id+'"><i style="background:'+colors[t.grade]+'">'+(t.id+1)+'</i><b>'+t.name+'<small>'+grades[t.grade]+' · '+t.kind+pitches[t.id]+'</small></b><span><strong class="report"></strong>'+(n===24?'✓ Explored':n?Math.round(n/24*100)+'%':'Trailhead')+' ›</span></button>';
    }).join('');
    $('ride').textContent='Ride '+lift+' chair  ↗';
    const zone=polar(f*sector,1550);
    let svg='<circle r="1610" fill="#cddfd2"/>'+background;
    for(const t of trails){
      const sel=t.face===f;
      svg+='<path d="'+lines[t.id]+'" fill="none" stroke="'+colors[t.grade]+'" stroke-width="'+(sel?29:14)+'" opacity="'+(sel?1:.53)+'" data-id="'+t.id+'"/>';
    }
    if(s.tracks.length)svg+='<path d="'+s.tracks.map(([x,z,start],i)=>(start||!i?'M':'L')+x+' '+z).join('')+'" fill="none" stroke="#ee6019" stroke-width="23" stroke-linecap="round"/>';
    for(const t of trails){
      const p=route(t,1010+(t.id%2)*169),sel=t.face===f;
      svg+='<g data-id="'+t.id+'" transform="translate('+xy(p)+')"><circle r="'+(sel?92:75)+'" fill="'+colors[t.grade]+'" stroke="#f4fbef" stroke-width="11"/><text y="33" font-size="98" fill="white">'+(t.id+1)+'</text></g>';
    }
    for(const p of sights)if(s.spots.includes(p.id))svg+='<text x="'+p.x+'" y="'+p.z+'" fill="#924813" font-size="132">★</text>';
    svg+='<circle r="95" fill="#fffaf0" stroke="#153e39" stroke-width="15"/><text y="34" font-size="109" fill="#153e39">▲</text>';
    svg+='<g transform="translate('+xy(zone)+')"><circle r="75" fill="#193f3b"/><text y="28" font-size="88" fill="white">↗</text></g>';
    svg+='<g transform="translate('+xy(s)+') rotate('+((s.yaw+s.angle)*180/Math.PI)+')"><path d="M0 -103L68 67 0 40 -68 67Z" fill="#e4511c" stroke="white" stroke-width="17"/></g>';
    $('topo').innerHTML=svg;
    $('notes').textContent=[(s.meters/1000).toFixed(1)+' km travelled',Math.round(s.vertical)+' m descended',s.airtime?'Longest air '+s.airtime.toFixed(1)+' s':'',...s.species,...s.spots.map(id=>sights.find(p=>p.id===id)?.name)].filter(Boolean).join('   ·   ');
    refresh();
  }
  function refresh(){
    $('skis').setAttribute('aria-pressed',!s.board);
    $('board').setAttribute('aria-pressed',s.board);
    $('hour').value=s.hour;
    $('clock').textContent=clock(s.hour);
    const day=cycle(s.hour);
    sample(day,s.loc,s.snow);
    for(const row of $('runs').children){
      row.querySelector('.report').textContent=report(day,Number(row.dataset.run));
    }
    $('freeze').textContent=s.clock?'Hold time':'Run clock';
  }
  $('faces').onclick=e=>{if(e.target.dataset.face)show(Number(e.target.dataset.face));};
  $('runs').onclick=e=>{
    const row=e.target.closest('[data-run]');
    if(row)choose(Number(row.dataset.run));
  };
  $('topo').onclick=e=>{
    const node=e.target.closest('[data-id]');
    if(node)show(trails[Number(node.dataset.id)].face);
  };
  $('ride').onclick=()=>ride(focus);
  $('skis').onclick=()=>{s.board=false;refresh();};
  $('board').onclick=()=>{s.board=true;refresh();};
  $('hour').oninput=e=>{s.hour=Number(e.target.value);refresh();};
  $('freeze').onclick=()=>{s.clock=!s.clock;refresh();};
  return {show,move:d=>show(wrap(focus+d,6))};
}
