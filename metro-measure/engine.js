/* Metro Measure — original charts and timing rules. Agent Yoda, 2026-12-15. */
(function(root){
  'use strict';
  const levels=typeof module==='object'?require('./tracks.js'):root.MetroTracks;
  function chart(level){
    const c=levels[level-1],beat=60/c.bpm,notes=[],busy=[-9,-9,-9,-9];
    // Start on the third full beat: notes, bar lines and backing track share one grid.
    function add(b,lane,hold=0){const at=(2+b)*beat;if(at<busy[lane]+.20)return;notes.push({lane,at,hold:hold*beat,head:null,tail:null});busy[lane]=at+hold*beat;}
    const tier=c.tier;
    for(let b=0;b<c.beats;b++){
      if(tier===0&&(b%8>=5||b%4===3))continue;
      if(tier===1&&b%8===7||tier>=2&&b%16===15)continue;
      const lane=(c.motif[b%16]+Math.floor(b/16)+c.id)%4;
      const hold=tier>=1&&b%8===4?(tier>=2?1.5:1):0;
      add(b,lane,hold);
      if(tier>=1&&b%16===10)add(b,(lane+2)%4);
      if(tier>=2&&b%8===6)add(b,(lane+2)%4);
      if(tier>=2&&[1,3].includes(b%8))add(b+.5,(lane+1)%4);
      if(tier===3&&[0,2,5].includes(b%8))add(b+.5,(lane+3)%4);
    }
    return notes.sort((a,b)=>a.at-b.at||a.lane-b.lane);
  }
  function create(level=1,bank=0){level=Math.max(1,Math.min(levels.length,Math.trunc(Number(level)||1)));const notes=chart(level),total=notes.reduce((v,n)=>v+(n.hold?2:1),0);return{level,cfg:levels[level-1],notes,total,time:-2.5,end:(levels[level-1].beats+4)*60/levels[level-1].bpm,phase:'play',bank,earned:0,resolved:0,hits:0,misses:0,strays:0,combo:0,bestCombo:0,perfect:0,good:0,loose:0,events:[],held:[false,false,false,false],lastTap:[-9,-9,-9,-9]};}
  function award(s,amount,label,lane){s.resolved++;s.earned+=amount;if(amount){s.hits++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);s[label==='ON TIME'? 'perfect':label==='GOOD'?'good':'loose']++;}else{s.misses++;s.combo=0;}s.events.push({label,lane,amount,time:s.time});}
  function press(s,lane){
    if(s.phase!=='play'||s.held[lane])return;
    s.held[lane]=true;
    const n=s.notes.find(n=>n.lane===lane&&n.head===null&&Math.abs(s.time-n.at)<=s.cfg.window);
    if(n){const error=Math.abs(s.time-n.at),amount=error<=s.cfg.window*.45?100:error<=s.cfg.window*.8?85:60;n.head=amount;award(s,amount,amount===100?'ON TIME':amount===85?'GOOD':s.time<n.at?'EARLY':'LATE',lane);}
    else if(s.time>=0&&s.time<=s.end-1&&s.time-s.lastTap[lane]>.18){s.earned=Math.max(0,s.earned-50);s.strays++;s.combo=0;s.events.push({label:'WAIT FOR THE LINE',lane,amount:0,time:s.time});}
    s.lastTap[lane]=s.time;
  }
  function release(s,lane){s.held[lane]=false;for(const n of s.notes){if(n.lane===lane&&n.hold&&n.head>0&&n.tail===null&&s.time<n.at+n.hold-.09){n.tail=0;award(s,0,'HOLD TO THE TAIL',lane);}}}
  function advance(s,dt){
    if(s.phase!=='play')return;
    s.time+=dt;
    for(const n of s.notes){
      if(n.head===null&&s.time>n.at+s.cfg.window){n.head=0;award(s,0,'NEXT NOTE',n.lane);if(n.hold){n.tail=0;award(s,0,'NEXT NOTE',n.lane);}}
      if(n.hold&&n.head>0&&n.tail===null&&s.time>=n.at+n.hold-.065){n.tail=s.held[n.lane]?100:0;award(s,n.tail,n.tail?'HELD!':'HOLD TO THE TAIL',n.lane);}
    }
    if(s.time>=s.end){s.phase=s.earned/(s.total*100)*100+1e-8>=s.cfg.goal?'won':'lost';s.held.fill(false);}
  }
  const api={levels,chart,create,press,release,advance};if(typeof module==='object')module.exports=api;else root.MetroMeasure=api;
})(typeof window==='object'?window:globalThis);
