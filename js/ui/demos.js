// Les petites démonstrations du carton de bonus : un doigt montre le geste, en boucle.
const MAIN = (c) => `<g class="${c}"><path d="M0 0c-5 0-8 4-8 8v26l-7-6c-4-3-9 2-6 7l13 20c3 5 7 7 13 7h8c9 0 15-6 15-15V34c0-4-3-7-6-7-2 0-4 1-5 2-1-3-3-4-5-4s-4 1-5 2V8c0-4-3-8-7-8Z" fill="#fff" stroke="#241a4d" stroke-width="4" stroke-linejoin="round"/></g>`;
const PIZZA = (x, y, c = '') => `<g transform="translate(${x} ${y})"><g class="${c}"><circle r="27" fill="#e0a04a" stroke="#241a4d" stroke-width="4"/><circle r="20" fill="#d23a28"/><g fill="#fff3d0"><circle cx="-8" cy="-7" r="5"/><circle cx="8" cy="-4" r="5"/><circle cx="-2" cy="9" r="5"/></g></g></g>`;
const DEMI = (c, d) => `<g class="${c}"><path d="M0 -27A27 27 0 0 ${d} 0 27Z" fill="#e0a04a" stroke="#241a4d" stroke-width="4" stroke-linejoin="round"/><path d="M0 -20A20 20 0 0 ${d} 0 20Z" fill="#d23a28"/><circle cx="${d ? 9 : -9}" cy="-5" r="5" fill="#fff3d0"/><circle cx="${d ? 8 : -8}" cy="9" r="4" fill="#fff3d0"/></g>`;
const cadre = (c, h) => `<svg viewBox="0 0 240 140" class="${c}" aria-hidden="true">${h}</svg>`;
export const DEMOS = {
  mozza: cadre('d-mozza', `<g fill="#fffaf0" stroke="#241a4d" stroke-width="3"><circle class="b1" cx="60" cy="0" r="9"/><circle class="b2" cx="180" cy="0" r="9"/></g><g class="glisse">${PIZZA(120, 88)}${'<g transform="translate(124 88)">' + MAIN('') + '</g>'}</g>`),
  fournee: cadre('d-fournee', `${[45, 120, 195].map((x, i) => `<path d="M${x - 33} 88V48a33 33 0 0 1 66 0v40Z" fill="#5a3a2e" stroke="#241a4d" stroke-width="4"/>${PIZZA(x, 66, `p${i + 1}`)}`).join('')}<g transform="translate(49 74)">${MAIN('tape')}</g>`),
  decoupe: cadre('d-decoupe', `<g class="passe"><g transform="translate(120 66)">${DEMI('g', 0)}${DEMI('d', 1)}</g></g><path class="lame" d="M120 16V118" stroke="#fff" stroke-width="8" stroke-linecap="round" pathLength="1"/><g transform="translate(124 14)">${MAIN('tranche')}</g>`),
};
