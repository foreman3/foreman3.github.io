import assert from 'node:assert/strict';
import { numbers } from '../numbers.js';
import { letters } from '../../letter-lagoon/letters.js';
import { words } from '../../letter-lagoon/pictures.js';
import { range } from '../deck.js';

for (const game of [numbers, letters]) {
  const size=game===numbers ? 12 : 26;
  for (const {id} of game.modes) {
    for (const level of range(5)) {
      const patterns=new Set();
      for (let sample=0;sample<30;sample++) {
        const deck=game.make(id,level);
        const laps=2;
        assert.equal(deck.length,laps*size);
        patterns.add(deck.map(q=>q.value).join(','));
        for (const lap of range(laps)) {
          const values=deck.slice((lap-1)*size,lap*size).map(q=>q.value);
          assert.deepEqual(values.sort((a,b)=>a-b),range(size));
        }
        for (const n of range(size)) {
          const tasks=deck.filter(q=>q.value===n);
          if (id==='identify') assert.deepEqual(tasks.map(q=>q.type).sort(),['count','word']);
          if (game===letters) assert.equal(tasks[0].capitals,!tasks[1].capitals);
        }
        deck.forEach((q,i)=>{
          const {value,other,options}=q;
          assert.notEqual(value,deck[i-1]?.value);
          assert.equal(options.length,id==='compare'?2:(game===numbers?[3,6,12,12,12]:[3,4,6,8,8])[level-1]);
          assert.equal(options.length,new Set(options).size);
          assert(options.includes(value));
          const v=game.render(q,undefined,level,id);
          if (id==='identify') {
            assert.equal(v.title,q.type==='count' ? 'How many?' : 'Find the number');
            assert.deepEqual(options.map(v.label),options.map(String));
          }
          assert(!v.face.includes('undefined'));
          if (id==='compare') assert(other>=0 && other<value && options.includes(other));
          if (id==='add') assert(other>=0 && other<=value);
          if (id==='add'||q.type==='count') assert.equal(v.face.match(/class="piece"/g).length,value);
          if (game===letters) {
            const correct=v.label(value).replace(/<[^>]+>/g,'');
            assert.equal(correct.toLowerCase(),words[value-1][0]);
            assert.equal(correct===correct.toUpperCase(),q.capitals);
            if (id==='first') assert.equal(v.description,words[value-1]);
          }
        });
      }
      assert.equal(patterns.size,30);
    }
    console.log('PASS',game.title,id,'all five levels');
  }
}
