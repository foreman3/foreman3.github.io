import { words } from './pictures.js';
import { picture } from '../number-grove/pictures.js';
import { choices, laps } from '../number-grove/deck.js';

const listeningOnly = level => level>=4;

function make(mode,level) {
  return laps(26,['big','little']).map(q => ({
    ...q,
    options:choices(q.value,26,[3,4,6,8,8][level-1]),
    type:mode==='first' ? 'first' : q.type,
    capitals:mode==='first' ? q.type==='big' : (q.type==='big') === (mode==='match')
  }));
}

function render({value, type, capitals}, color, level, mode) {
  const word = words[value-1], lower = word[0], upper = lower.toUpperCase();
  const letter = ch => ch==='I' ? '<span class="capital-i">I</span>' : ch;
  const label = i => letter(String.fromCharCode((capitals ? 64 : 96)+i));
  const answer = upper==='A' ? 'ay' : upper;
  const cue = {clip:'voice/'+upper+'.wav',say:'Find the letter '+answer+'.',label,answer};
  if (listeningOnly(level)) {
    return {...cue, listening:true, title:'Listen and choose', face:'', motto:'Well done!'};
  }
  const motto = upper+' '+lower+' · '+word;
  if (type==='first') {
    return {
      ...cue, title:'First letter?',
      face:picture(word) + `<strong><em>${level<=2 ? lower : '_'}</em>${word.slice(1)}</strong>`,
      answer:answer+' for '+word, motto, description:word, initial:lower
    };
  }
  const symbol = type==='big' ? upper : lower;
  const title = mode==='match' ? 'Find the same letter' : (capitals ? 'Find the big letter' : 'Find the little letter');
  return {...cue,title,face:'<strong class="symbol">'+letter(symbol)+'</strong>',motto};
}

export const letters = {
  title:'Letter Lagoon', id:'lagoon', make, render, listeningOnly,
  intro:'Match letters and picture words. On levels 4 and 5, listen for the letter.',
  sample:'<strong>A</strong>',
  modes:[
    {id:'match',name:'Match',art:'<b>A</b><b>A</b>',hint:'Find the same letter'},
    {id:'pairs',name:'Big & little',art:'<b>G</b><b>g</b>',hint:'Pair the letters'},
    {id:'first',name:'First letters',art:picture('whale')+'<b>W</b>',hint:'Look at the picture'}
  ]
};
