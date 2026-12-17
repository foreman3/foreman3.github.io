import { picture } from './pictures.js';
import { choices, laps, pick, range, shuffled } from './deck.js';

const words = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
const things = ['apple','snake','banana','butterfly','mushroom','pear','fish','star'];
const plurals = { butterfly:'butterflies', fish:'fish' };

function comparisons(deck, level) {
  // Each target occurs once per lap. Reverse the question for 2–11 on
  // the second visit. At the endpoints, 1 is smaller and 12 is greater.
  const smaller = new Set(shuffled(range(10).map(n=>n+1)).slice(0,5));
  const previous = new Map();
  for (const q of deck) {
    const n = q.value;
    const less = level>=4 && (n===1 || smaller.has(n));
    q.relation = less ? 'less' : 'greater';
    if (n>1 && n<12) {
      if (smaller.has(n)) smaller.delete(n);
      else smaller.add(n);
    }

    // Keep a wide gap early, then compare close neighbors. Only use zero
    // when the question needs a number smaller than one.
    const available = less ? 12-n : n-1;
    const maxGap = Math.min(available, level===5 ? 2 : level===4 ? 3 : 12);
    const minGap = Math.min(maxGap, Math.max(1,4-level));
    const partners = range(maxGap).map(gap=>less ? n+gap : n-gap);
    if (!partners.length) partners.push(0);
    const fresh = partners.filter(num=>num!==previous.get(n));
    const preferred = fresh.filter(num=>Math.abs(num-n)>=minGap);
    q.other = pick(preferred.length ? preferred : fresh.length ? fresh : partners);
    q.options = shuffled([n,q.other]);
    previous.set(n,q.other);
  }
}

function make(mode, level) {
  const identify = mode === 'identify';
  const deck = laps(12, identify ? ['count','word'] : [mode,mode], identify && level===1);
  let previous;
  if (mode==='compare') comparisons(deck,level);
  return deck.map(q => {
    const n = q.value;
    q.item = pick(things.filter(name => name!==previous));
    previous = q.item;
    if (mode!=='compare') {
      q.options = choices(n,12,[3,6,12,12,12][level-1]);
      if (mode==='add') {
        const small = n===1 ? 0 : 1+Math.floor(Math.random()*Math.min(n-1,level===1 ? 3 : 12));
        q.other = pick([small,n-small]);
      }
    }
    return q;
  });
}

// Older saves include numeral-to-word questions, even as the next prompt.
function migrate({runs,best}) {
  for (const [id,run] of Object.entries(runs)) {
    if (id.startsWith('compare') && !run.deck[0].relation) {
      // Keep the saved target order, place in the round and earned stars.
      comparisons(run.deck,Number(id.slice('compare'.length)));
    }
    if (!id.startsWith('identify')) continue;
    const keep = q => q.type !== 'symbol';
    run.index = run.deck.slice(0,run.index).filter(keep).length;
    run.deck = run.deck.filter(keep);
    run.stars = Math.min(run.stars,run.index);
    if (run.index===run.deck.length) {
      best[id] = Math.max(best[id]||0,run.stars);
      delete runs[id];
    }
  }
}

function group(n, item, color, capacity=n) {
  const cols = capacity<=3 ? capacity : capacity===4 ? 2 : capacity<=6 ? 3 : 4;
  return n ? `<div class="group" style="--cols:${cols};--rows:${Math.ceil(capacity/cols)}">${Array.from({length:n},(_,i)=>picture(item,color,i)).join('')}</div>`
    : '<div class="empty">0</div>';
}

function render({value:n,type,other,item,relation}, color,level) {
  const name = n===1 ? item : plurals[item] || item+'s';
  const answer = words[n];
  const match = { answer, label:String, motto:n+' = '+answer };
  const cue = level<=3 ? {clip:'voice/'+n+'.wav',say:'Find the number '+answer+'.'} : {};
  if (type==='count') {
    return {...match,title:'How many?', say:'Count the '+name+'. Tap the number.', ...cue,
      face:group(n,item,color), description:n+' '+name, motto:n+' '+name};
  }
  if (type==='word') {
    return {...match,title:'Find the number', say:'Read the word. Find the number.', ...cue,
      face:`<strong class="word">${answer}</strong>`};
  }
  if (type==='compare') {
    const phrase = ' is '+relation+' than ';
    const illustrated = (i,ink)=>`<div class="set" aria-hidden="true">${group(i,item,ink,Math.max(n,other))}</div><b>${i}</b>`;
    return {title:'Which is '+relation+'?',say:relation==='less' ? 'Which number is smaller?' : 'Which number is bigger?',
      motto:n+phrase+other, answer:answer+phrase+words[other], face:'',
      label:level<=2 ? illustrated : i=>`<b>${i}</b>`,
      reveal:level>=3 ? illustrated : null};
  }
  const b = n-other;
  const pile = i => `<div class="pile"><div class="set">${group(i,item,color)}</div><b>${i}</b></div>`;
  return {...match,title:'How many in all?',say:'What is '+other+' plus '+b+'?',
    motto:other+' + '+b+' = '+n, face:pile(other)+'<span>+</span>'+pile(b)};
}

export const numbers = {
  title:'Number Grove', id:'grove', make, render, migrate,
  intro:'Count the pictures or read the word. Find the matching number.',
  sample:group(3,'apple','#f45d56'),
  modes:[
    {id:'identify', name:'Identify', art:picture('apple')+'<b>1</b>', hint:'Count and match'},
    {id:'compare', name:'Compare', art:'<b>5</b><b>2</b>', hint:'Compare numbers'},
    {id:'add', name:'Addition', art:picture('pear')+'<i>+</i>'+picture('pear'), hint:'Put groups together'}
  ]
};
