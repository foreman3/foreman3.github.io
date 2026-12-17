import { picture } from './pictures.js';
import { choices, laps, pick, shuffled } from './deck.js';

const words = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
const things = ['apple','snake','banana','butterfly','mushroom','pear','fish','star'];
const plurals = { butterfly:'butterflies', fish:'fish' };

function make(mode, level) {
  const identify = mode === 'identify';
  const deck = laps(12, identify ? ['count','word'] : [mode,mode], identify && level===1);
  let previous;
  return deck.map(q => {
    const n = q.value;
    q.item = pick(things.filter(name => name!==previous));
    previous = q.item;
    if (mode==='compare') {
      // Include the empty set so that 1 can also be the greater number.
      const gap = level===1 ? 3 : level===2 ? 2 : 1;
      const min = level>=4 ? Math.max(0,n-(level===4 ? 3 : 2)) : 0;
      q.other = min + Math.floor(Math.random()*(Math.max(0,n-gap)-min+1));
      q.options = shuffled([n,q.other]);
    } else {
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

function render({value:n,type,other,item}, color,level) {
  const name = n===1 ? item : plurals[item] || item+'s';
  const answer = words[n];
  const match = { answer, label:String, motto:n+' = '+answer };
  if (type==='count') {
    return {...match,title:'How many?', say:'Count the '+name+'. Tap the number.',
      face:group(n,item,color), description:n+' '+name, motto:n+' '+name};
  }
  if (type==='word') {
    return {...match,title:'Find the number', say:'Find the number '+answer, prompt:level>2 ? 'Read the word. Find the number.' : '',
      face:`<strong class="word">${answer}</strong>`};
  }
  if (type==='compare') {
    return {...match,title:'Which is greater?',say:'Which number is bigger?',
      motto:n+' is greater than '+other, face:'', label:(i,ink)=>
        `<div class="set">${group(i,item,ink,n)}</div><b>${i}</b>`, answer:answer+' is greater than '+words[other]};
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
    {id:'compare', name:'Compare', art:'<b>5</b><b>2</b>', hint:'Which is bigger?'},
    {id:'add', name:'Addition', art:picture('pear')+'<i>+</i>'+picture('pear'), hint:'Put groups together'}
  ]
};
