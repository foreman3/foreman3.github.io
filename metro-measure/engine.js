/* Metro Measure — original charts and timing rules. Agent Yoda, 2026-12-15. */
(function(root){
  'use strict';
  const levels=[
    {name:'First service',bpm:72,beats:32,window:.230,goal:50,look:2.8,lesson:'Find the beat with spacious single notes.'},
    {name:'Market shuffle',bpm:80,beats:40,window:.215,goal:55,look:2.7,lesson:'Follow alternating lanes. Leave the rests quiet.'},
    {name:'Viaduct groove',bpm:88,beats:48,window:.200,goal:60,look:2.6,lesson:'Striped notes: keep the key or pad held to the tail.'},
    {name:'Cross-town swing',bpm:96,beats:48,window:.185,goal:65,look:2.5,lesson:'Two notes joined by a bar arrive together.'},
    {name:'Midnight express',bpm:104,beats:64,window:.175,goal:70,look:2.4,lesson:'Singles, holds, pairs and short offbeat runs. Recover on the next phrase.'},
    {name:'Last connection',bpm:118,beats:64,window:.135,goal:85,look:2.3,lesson:'Mastery: tighter timing and longer mixed phrases.'},
    {name:'Perfect arrival',bpm:132,beats:64,window:.105,goal:96,look:2.2,lesson:'Near perfection: keep almost every note on time.'}
  ];
  function chart(level){
    const c=levels[level-1],beat=60/c.bpm,notes=[],busy=[-9,-9,-9,-9];
    // Start on the third full beat: notes, bar lines and backing track share one grid.
    function add(b,lane,hold=0){const at=(2+b)*beat;if(at<busy[lane]+.20)return;notes.push({lane,at,hold:hold*beat,head:null,tail:null});busy[lane]=at+hold*beat;}
    const melody=[0,1,2,3,2,1,3,0,1,3,0,2,3,2,1,0];
    for(let b=0;b<c.beats;b++){
      if(level===1&&(b%8===6||b%8===7))continue;
      if(level>=2&&b%8===7)continue;
      const lane=melody[(b+Math.floor(b/16)*3)%16];
      const hold=level>=3&&b%8===4?1:0;
      add(b,lane,hold);
      if(level>=4&&b%8===6)add(b,(lane+2)%4);
      if(level>=5&&b%8===2)add(b+.5,(lane+1)%4);
      if(level>=6&&b%8===0)add(b+.5,(lane+2)%4);
      if(level===7&&b%8===5)add(b+.5,(lane+3)%4);
    }
    return notes.sort((a,b)=>a.at-b.at||a.lane-b.lane);
  }
  function create(level=1,bank=0){level=Math.max(1,Math.min(7,level));const notes=chart(level),total=notes.reduce((v,n)=>v+(n.hold?2:1),0);return{level,cfg:levels[level-1],notes,total,time:-2.5,end:Math.max(...notes.map(n=>n.at+n.hold))+1.5,phase:'play',bank,earned:0,resolved:0,hits:0,misses:0,strays:0,combo:0,bestCombo:0,perfect:0,good:0,loose:0,events:[],held:[false,false,false,false],lastTap:[-9,-9,-9,-9]};}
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
