import { pictures, smile } from '../number-grove/pictures.js';

export const words = 'apple bear cat dog egg fish grapes hat igloo jellyfish kite lemon moon nest owl pear queen rabbit sun tree umbrella volcano whale xylophone yo-yo zebra'.split(' ');

function circle(x,y,r,fill) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
}
const head = '<ellipse cx="50" cy="55" rx="39" ry="35"/>';
const muzzle = '<ellipse cx="50" cy="65" rx="17" ry="13" fill="#fff5dc" stroke="none"/>' + smile(50,53,1.2) + '<path d="M46 59h8l-4 4Z" fill="#493249"/>';
const eye = (x) => circle(x,49,16,'white') + circle(x,49,7,'#382944') + '<circle cx="'+(x-2)+'" cy="46" r="2.6" stroke="none" fill="white"/>';
const rainbow = ['#f45c64','#ff9742','#ffcf32','#70cf6d','#46bcf5','#9672df'];
Object.assign(pictures,{
  bear:['#d79450',circle(23,28,16,'currentColor')+circle(77,28,16,'currentColor')+head+muzzle],
  cat:['#ffb346','<path d="M12 49L14 11L37 27Q50 23 63 27L86 11L88 49C107 102-7 102 12 49Z"/><path d="M41 28l1 8m9-10v12m9-10-1 8" stroke="#ae6034" stroke-width="5"/>'+muzzle+'<path d="M5 61l16 3M6 74l15-5M95 61l-16 3M94 74l-15-5"/>'],
  dog:['#fff1ce',head+'<path fill="#b06b40" d="M33 20C2 13-6 74 13 67Q26 61 33 20ZM67 20C98 13 106 74 87 67Q74 61 67 20Z"/>'+circle(68,51,13,'#d49658')+muzzle],
  egg:['#fff4df','<path d="M50 6C24 6-13 94 50 94S76 6 50 6Z"/>'+circle(50,60,23,'#ffbc30')+smile(50,58,.85)],
  grapes:['#a479ee','<path d="M53 31Q59 10 79 7M54 25Q19 28 20 6Q44 4 54 25" fill="#85ce52"/>'+[[50,79],[37,60],[64,60],[24,39],[76,39],[50,37]].map(([x,y])=>circle(x,y,15,'currentColor')+'<circle cx="'+(x-4)+'" cy="'+(y-6)+'" r="4" fill="#eadcff" stroke="none"/>').join('')],
  hat:['#46baca','<ellipse cx="50" cy="70" rx="46" ry="13"/><path d="M18 66L25 22Q50 12 75 22L82 66Q50 77 18 66Z"/><path d="M18 66L20 53Q50 62 80 53L82 66Q50 77 18 66" fill="#ff6860"/>'],
  igloo:['#d2f6ff','<path d="M4 75C4-2 96-2 96 75Z"/><path fill="none" stroke="#61b3db" d="M17 41h66M9 57h82M50 21v19M32 41v15M68 41v15M20 58v15"/><path d="M36 82V65C36 37 80 37 80 65V82Z"/><path d="M48 82V66C48 53 68 53 68 66V82Z" fill="#256394"/>'],
  jellyfish:['#ff92c7','<path d="M24 54q-9 14 0 22T20 89M42 53q-9 14 0 22T38 93M60 53q-9 14 0 22T56 93M78 54q-9 14 0 22T74 88" fill="none" stroke="#9f58c3" stroke-width="8"/><path d="M11 53C9-6 91-6 89 53Q81 68 69 55Q60 68 50 55Q40 68 30 55Q16 68 11 53Z"/>'+smile(50,36)],
  kite:['#ffca3d','<path fill="none" d="M46 62C84 59 26 97 91 89"/><path d="M50 73L63 83L65 67Z" fill="#ff5a64"/><path d="M42 4L78 29L47 69L7 34Z"/><path d="M42 4L47 69L7 34L78 29Z" fill="#fa6369"/>'],
  lemon:['#ffdd39','<path d="M52 24Q49 0 77 8Q76 27 52 24Z" fill="#77c958"/><path d="M13 61C6 32 48 10 72 23Q94 11 88 40C96 72 52 91 27 80Q4 91 13 61Z"/><path d="M24 42Q29 33 39 32" stroke="white" stroke-width="6" fill="none"/>'+smile(51,52)],
  moon:['#ffda44','<path d="M57 6C-12 7 1 111 67 90Q87 82 94 61C51 77 28 34 57 6Z"/>'+smile(30,51,.65)],
  nest:['#db9448',circle(32,46,16,'#92dbf0')+circle(66,44,17,'#ace2fa')+circle(50,38,17,'#dcf9ff')+'<path d="M5 47Q50 58 95 47Q85 90 50 86Q14 89 5 47Z"/><path d="M11 61l66 18M84 55L27 78M30 53L78 70M7 52l29 17" stroke="#88522f"/>'],
  owl:['#b17bdb','<path d="M13 45L10 11L37 25Q50 20 63 25L90 11L87 45C104 111-4 111 13 45Z"/>'+eye(33)+eye(67)+'<path d="M43 62H57L50 73Z" fill="#ffb42e"/>'],
  queen:['#734538','<rect x="10" y="22" width="80" height="70" rx="30"/>'+circle(50,59,30,'#d88d5b')+smile(50,57)+'<path fill="#ffcf26" d="M23 38L15 11L36 23L50 4L64 23L85 11L77 38Z"/>'+circle(50,24,6,'#f24e72')],
  rabbit:['#fff5f5','<path d="M30 55C-6-10 45-10 44 50M70 55C106-10 55-10 56 50"/><path d="M27 18l8 25m38-25-8 25" stroke="#ffacc2" stroke-width="8"/><ellipse cx="50" cy="64" rx="37" ry="29"/>'+smile(50,60)+'<path d="M47 64h6l-3 2Z" stroke="#d9517d"/>'],
  sun:['#ffcf32',Array.from({length:10},(_,i)=>'<path d="M50 4v8" stroke="#f9971f" stroke-width="7" transform="rotate('+36*i+' 50 50)"/>').join('')+circle(50,50,31,'currentColor')+smile(50,49)],
  tree:['#6ac453','<path d="M40 92L45 43H55L60 92Z" fill="#a06939"/><path d="M30 68C4 72 0 39 23 34C26 0 74 0 77 34C100 39 96 72 70 68Q50 80 30 68Z"/>'+smile(50,44)],
  umbrella:['#fd5467','<path d="M50 10v68q0 25 18 6" stroke-width="6" fill="none"/><path d="M6 57C7 0 93 0 94 57Q78 44 65 57Q50 44 35 57Q21 44 6 57Z"/><path d="M35 57Q33 24 50 14Q67 24 65 57Q50 44 35 57Z" fill="#ffd546"/>'],
  volcano:['#896052','<path d="M5 88L38 34H62L95 88Z"/><path d="M28 50L38 34H62L72 50L57 43L49 64L44 47L32 61Z" fill="#ff6938"/><path d="M50 23V7M34 25l-8-9M66 25l9-9" stroke="#ff6938" stroke-width="7"/>'],
  whale:['#51bfea','<path d="M8 56C8 19 57 13 68 51Q75 70 84 52Q71 50 72 34Q84 32 85 41Q88 31 97 35Q98 51 91 54C86 103 8 97 8 56Z"/><path d="M36 19q-8-13-15-6m17 5q5-15 12-10" stroke="#439cdb" fill="none" stroke-width="5"/>'+smile(33,55,.9)],
  xylophone:['#ff764d','<path d="M9 43H91M9 63H91" stroke-width="8"/>'+rainbow.map((c,i)=>`<rect x="${6+i*15}" y="${16+i*4}" width="14" height="${74-i*8}" rx="5" fill="${c}"/>`).join('')+'<path d="M23 80L74 22" stroke="#643c23" stroke-width="6"/>'+circle(74,22,10,'#ffd75d')],
  'yo-yo':['#ff6861','<path d="M40 75Q67 74 75 21Q96-8 81 24Q72 37 75 16" fill="none"/>'+circle(49,62,31,'#cc4654')+circle(36,58,31,'currentColor')+circle(36,58,17,'#ffda39')+circle(36,58,6,'white')],
  zebra:['#fff','<path d="M33 38Q2 32 9 9Q29 7 35 27L45 6L55 12L60 5L68 30Q72 7 91 9Q98 32 67 38"/><ellipse cx="50" cy="55" rx="32" ry="37"/><path fill="#352d40" d="M27 31L43 40L21 37ZM42 20L50 37L57 20ZM73 31L57 40L79 37ZM18 50L32 56L19 59ZM82 50L68 56L81 59Z"/>'+circle(38,49,3,'#352d40')+circle(62,49,3,'#352d40')+'<ellipse cx="50" cy="76" rx="27" ry="17" fill="#87839d"/>'+circle(40,72,2,'#352d40')+circle(60,72,2,'#352d40')]
});
