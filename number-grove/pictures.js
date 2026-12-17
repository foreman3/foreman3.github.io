// Scalable counting pieces. Use one uninterrupted silhouette per object.
export function picture(name, color, index = 0) {
  const body = pictures[name];
  return `<svg viewBox="0 0 100 100" class="piece" style="--i:${index};color:${color || body[0]}" aria-hidden="true" fill="currentColor" stroke="#493249" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${body[1]}</svg>`;
}

export function smile(x=50, y=55, scale=1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="#382944" stroke="none">
    <ellipse cx="-15" rx="4" ry="5"/><ellipse cx="15" rx="4" ry="5"/>
    <path d="M-6 5Q0 14 6 5" fill="none" stroke="#382944" stroke-width="3.5"/>
    <path d="M-25 6h6m38 0h6" stroke="#ff917e" stroke-width="6"/></g>`;
}

const stem = '<path d="M51 32Q47 13 38 9" fill="none" stroke="#874930" stroke-width="7"/><path fill="#78c72d" d="M51 24Q53 4 78 5Q75 26 51 24Z"/>';
const gloss = '<path d="M23 48Q24 39 32 37" stroke="#fff" opacity=".8" fill="none" stroke-width="6"/>';
export const pictures = {
  apple: ['#fa5650', stem + '<path d="M50 29C3 8 1 76 34 92Q40 95 50 91C88 110 109 10 50 29Z"/><path stroke="none" fill="#633041" opacity=".2" d="M14 59Q41 109 86 50Q78 104 50 89Q25 101 14 59"/>' + gloss + smile(50,59)],
  pear: ['#a9d83f',stem + '<path d="M50 23C28 23 38 38 20 54C-14 107 116 107 80 54C62 38 72 23 50 23Z"/><path d="M28 61l6-8" stroke="white" stroke-width="6"/>' + smile(50,64)],
  snake: ['#65d26b','<path d="M8 75Q9 85 34 84C84 104 107 51 59 43L43 38L32 53C40 63 69 60 63 68Q60 74 39 68Q21 65 17 75Z"/><path d="M13 23C24 4 68 6 64 35Q61 57 32 54Q4 52 13 23Z"/><path d="M17 22l8-4" stroke="white" stroke-width="5"/><path d="M71 55l7-3M75 67l9 3M48 78l-2 5" stroke="#fff39b" stroke-width="6"/>' + smile(36,32,.9)],
  banana: ['#ffce32','<path d="M10 68Q70 82 68 19L65 10L77 6L79 18C113 64 44 110 10 77Z"/><path d="M18 77Q78 91 79 34" fill="none" stroke="#c57930"/><path d="M24 70Q55 71 68 48" stroke="white" stroke-width="5" fill="none"/><path d="M8 68l6 1v10l-6-1ZM65 10l12-4" fill="#804836"/>'],
  mushroom: ['#ff6353','<path d="M36 40L24 73C16 99 84 99 76 73L64 40" fill="#ffe4ad"/><path d="M6 46C12-6 88-6 94 46C98 61 2 61 6 46Z"/><g fill="white" stroke="none"><circle cx="28" cy="35" r="9"/><circle cx="53" cy="20" r="8"/><circle cx="73" cy="38" r="10"/></g>' + smile(50,69,.7)],
  butterfly: ['#b896ff','<path d="M50 48C12-17-12 38 26 57C-7 83 35 104 50 65C65 104 107 83 74 57C112 38 88-17 50 48Z"/><g fill="#fff9c7" stroke="none"><circle cx="25" cy="35" r="9"/><circle cx="75" cy="35" r="9"/><circle cx="32" cy="71" r="6"/><circle cx="68" cy="71" r="6"/></g><path d="M50 45Q50 21 38 13M50 45Q50 21 62 13" fill="none"/><ellipse cx="50" cy="57" rx="8" ry="20" fill="#534057"/>'],
  fish: ['#ff9942','<path d="M72 45Q86 27 95 31L92 52L95 73Q86 76 72 58Q32 93 5 52Q31 10 72 45Z"/><path d="M52 32Q64 51 52 72" fill="none" stroke="#fff0c2" stroke-width="10"/><circle cx="27" cy="47" r="4" fill="#493249"/><path d="M13 54q8 12 15 3" fill="none"/>'],
  star: ['#ffcf33','<path d="M45 10Q50 2 55 10L66 32L91 36Q99 38 92 46L74 63L78 86Q78 95 69 90L50 79L29 90Q20 94 22 85L26 63L7 45Q1 37 10 36L34 32Z"/>' + smile(50,50,.83)]
};
