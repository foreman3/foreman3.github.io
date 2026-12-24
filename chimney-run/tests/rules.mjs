import assert from 'node:assert/strict';
import {flight, step, drop, aim, TOTAL, GOAL, LOW, SKY} from '../flight.js';
function play(count, losses=0, delay=.18, move=true) {
  const state=flight(losses);
  const dt=1/120;
  let sinceCue=0, freezes=0, result;
  for(let n=0;n<6000 && !state.done;n++) {
    const a=aim(state);
    if(a?.ready && state.index<count) {
      sinceCue+=dt;
      if(sinceCue>=delay) {
        assert.equal(drop(state),'drop');
        assert.equal(drop(state),undefined);
      }
    } else sinceCue=0;
    const threat=state.houses.slice(state.index).find(h=>h.ice);
    const dir=move ? (threat?.ice>=225?-1:1) : 0;
    const event=step(state,dt,dir);
    if(event==='freeze') freezes++;
    if(state.done) result=event;
    assert.ok(state.y>=SKY && state.y<=LOW);
  }
  assert.equal(state.index,TOTAL);
  assert.equal(result,state.score>=GOAL?'win':'loss');
  return {score:state.score,freezes,result};
}
for (let n=0;n<=20;n++) {
  const r=play(n);
  assert.equal(r.score,n);
  assert.equal(r.result,n>=16?'win':'loss');
}
assert.equal(play(20,0,.18,false).freezes,2);
for(const delay of [.18,.30,.35,.40,.45,.50]) {
  console.log('reaction',delay,'scores', [0,1,2,3].map(l=>play(20,l,delay).score));
}
assert.equal(play(20,3,.48).score,20);
console.log('All delivery totals and end states passed');
