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
        if (id==='compare') {
          assert.equal(deck.filter(q=>q.options.includes(0)).length,level<4 ? 2 : 0);
          assert.equal(deck.filter(q=>q.relation==='less').length,level<4 ? 0 : 12);
        }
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
            assert.equal(v.clip,level<=3 ? 'voice/'+value+'.wav' : undefined);
            const name='zero one two three four five six seven eight nine ten eleven twelve'.split(' ')[value];
            assert.equal(v.say.includes('number '+name+'.'),level<=3);
          }
          assert(!v.face.includes('undefined'));
          if (id==='compare') {
            assert(other>=0 && other<=12 && other!==value && options.includes(other));
            const relation=value<other ? 'less' : 'greater';
            assert.equal(q.relation,relation);
            assert.equal(v.title,'Which is '+relation+'?');
            assert.equal(v.motto,value+' is '+relation+' than '+other);
            assert.equal(!!v.reveal,level>=3);
            for (const n of options) {
              const pieces=html=>(html.match(/class="piece"/g)||[]).length;
              assert.equal(pieces(v.label(n)),level<=2 ? n : 0);
              if (v.reveal) assert.equal(pieces(v.reveal(n)),n);
            }
          }
          if (id==='add') assert(other>=0 && other<=value);
          if (id==='add'||q.type==='count') assert.equal(v.face.match(/class="piece"/g).length,value);
          if (game===letters) {
            const correct=v.label(value).replace(/<[^>]+>/g,'');
            assert.equal(correct.toLowerCase(),words[value-1][0]);
            assert.equal(correct===correct.toUpperCase(),q.capitals);
            assert.equal(v.clip,'voice/'+correct.toUpperCase()+'.wav');
            if (level>=4) {
              assert(v.listening);
              assert.equal(v.face,'');
              assert.equal(v.description,undefined);
              assert.equal(v.title,'Listen and choose');
            } else {
              assert(v.face);
              if (id==='first') assert.equal(v.description,words[value-1]);
            }
          }
        });
      }
      assert.equal(patterns.size,30);
    }
    console.log('PASS',game.title,id,'all five levels');
  }
}

// Old rounds were all greater-than and could contain too many zeroes.
const legacy = numbers.make('compare',4).map(({value,type,item})=>({value,type,item,other:0,options:[0,value]}));
const saved = {runs:{compare4:{deck:legacy,index:5,stars:4}}};
numbers.migrate(saved);
assert.equal(saved.runs.compare4.index,5);
assert.equal(saved.runs.compare4.stars,4);
assert.equal(legacy.filter(q=>q.relation==='less').length,12);
assert(!legacy.some(q=>q.options.includes(0)));
const migrated=JSON.stringify(saved);
numbers.migrate(saved);
assert.equal(JSON.stringify(saved),migrated);
