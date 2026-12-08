/* Geometry-aware input planner. Runs the unchanged physics on candidate inputs. */
function choose(s,E){
 const remaining=s.coins.filter(c=>!c.taken);if(!remaining.length)return{x:0,jump:false,pulse:false};
 const nearest=q=>Math.min(...q.coins.filter(c=>!c.taken).map(c=>Math.hypot(q.p.x-c.x,(q.p.y-c.y)*1.12)),0x7fff);
 const value=q=>(q.collected-s.collected)*7000-(q.damage-s.damage)*11000-nearest(q)*3-q.time*.1+(q.phase==='won'?1e6:0)+(q.p.jumps?0:-25);
 let beam=[{s:structuredClone(s),first:null,v:0}];
 for(let depth=0;depth<9;depth++){const next=[];for(const node of beam)for(const x of[-1,0,1])for(const jump of[false,true]){const q=structuredClone(node.s);const danger=Math.min(...q.enemies.map(e=>Math.hypot(e.x-q.p.x,e.y-q.p.y)));const a={x,jump,pulse:danger<125&&q.shield<.3&&q.freeze<.2&&q.cooldown<=0&&q.bursts>0};E.advance(q,.18,a);q.events=[];next.push({s:q,first:node.first||a,v:value(q)});}next.sort((a,b)=>b.v-a.v);beam=next.slice(0,10);if(beam[0].s.phase==='won')break;}
 return beam[0].first;
}
if(typeof module!=='undefined')module.exports={choose};
