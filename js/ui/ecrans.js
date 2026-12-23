// Morceaux d'interface en HTML. Aucune règle du jeu ici.
import { RECETTES } from '../regles/service.js';
import { REPONSES } from '../regles/textes.js';
export const $ = (s) => document.querySelector(s);
export const euros = (x) => `${(Math.round(x * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: x % 1 ? 2 : 0 })} €`;
export const etoiles = (n) => `<span class="et" role="img" aria-label="${n} étoiles sur 5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
export const noteFr = (m) => m === null ? '–' : m.toFixed(1).replace('.', ',');

const svg = (d) => `<svg viewBox="0 0 40 40" aria-hidden="true">${d}</svg>`;
export const INGREDIENTS = {
  tomate: ['Tomate', svg('<circle cx="20" cy="22" r="14" fill="#e8343f"/><path d="M20 12l-7-4 5 1 2-5 2 5 5-1z" fill="#3f8f2f"/><ellipse cx="14" cy="18" rx="3" ry="4" fill="#ff7a7a"/>')],
  mozza: ['Mozza', svg('<circle cx="20" cy="20" r="14" fill="#fff" stroke="#d9d2ea" stroke-width="2"/><ellipse cx="15" cy="15" rx="4" ry="3" fill="#f1edfa"/>')],
  basilic: ['Basilic', svg('<path d="M20 36C6 28 8 10 20 4c12 6 14 24 0 32z" fill="#3f9a34"/><path d="M20 8v26M20 18l-6-4M20 18l6-4M20 26l-6-4M20 26l6-4" stroke="#2a6e24" stroke-width="2" fill="none"/>')],
  jambon: ['Jambon', svg('<path d="M6 20C6 9 20 5 29 10s7 20-3 23S6 32 6 20z" fill="#f29a9a" stroke="#fff" stroke-width="3"/><circle cx="24" cy="19" r="4" fill="#fff"/>')],
  champignon: ['Champi', svg('<path d="M4 21C4 10 12 6 20 6s16 4 16 15z" fill="#c9a77f"/><rect x="14" y="20" width="12" height="15" rx="5" fill="#f3e6d2"/>')],
  olive: ['Olive', svg('<ellipse cx="20" cy="20" rx="14" ry="12" fill="#39402c"/><circle cx="24" cy="18" r="5" fill="#e8343f"/>')],
  chevre: ['Chèvre', svg('<path d="M5 15h30v12c0 4-30 4-30 0z" fill="#efe9da"/><ellipse cx="20" cy="15" rx="15" ry="6" fill="#fffdf6" stroke="#e2dac6"/>')],
  bleu: ['Bleu', svg('<path d="M4 28L30 8l6 6v16H4z" fill="#eef1f5" stroke="#c5cfdd"/><g fill="#5f86bd"><circle cx="16" cy="25" r="2.5"/><circle cx="25" cy="18" r="3"/><circle cx="29" cy="26" r="2"/></g>')],
  emmental: ['Emmental', svg('<path d="M4 28L30 8l6 6v16H4z" fill="#ffd45c"/><g fill="#e0a92e"><circle cx="16" cy="26" r="3"/><circle cx="26" cy="18" r="3.5"/><circle cx="30" cy="27" r="2"/></g>')],
};
export const TEL = svg('<path d="M9 4l7 1 2 9-5 3c2 5 5 8 10 10l3-5 9 2 1 7c0 3-3 5-6 5C16 35 5 24 4 10c0-3 2-6 5-6z" fill="currentColor"/>');

export const COLIS = svg('<path d="M5 13L20 6l15 7v15l-15 8-15-8z" fill="#e8b45e"/><path d="M5 13l15 7 15-7M20 20v16" stroke="#8a5a3b" stroke-width="2.5" fill="none"/>');
export const MOYENS = {
  velo: svg('<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="27" r="7"/><circle cx="30" cy="27" r="7"/><path d="M10 27l6-12h11l3 12M16 15l5 12h-11M27 15l-2-5h4M14 12h5"/></g>'),
  scooter: svg('<circle cx="10" cy="30" r="5" fill="currentColor"/><circle cx="31" cy="30" r="5" fill="currentColor"/><path d="M4 26c0-7 4-9 13-9l3 8h5L22 9h7l1 3h-4l5 13" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>'),
  pied: svg('<path d="M8 8h9l2 9c5 4 15 4 15 11v4H8z" fill="currentColor"/>'),
};
export const POSTES = {
  four: ['Four', svg('<path d="M20 3c3 8 12 11 12 22a12 12 0 0 1-24 0c0-6 4-8 5-13 3 2 4 4 4 7 3-4 4-9 3-16z" fill="currentColor"/>')],
  pate: ['Pâte', svg('<path d="M5 34L34 5M9 25l6 6M25 9l6 6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M12 22L22 12l6 6-10 10z" fill="currentColor"/>')],
  telephone: ['Tél.', TEL],
};
export const pastilles = (n) => `<span class="niv" role="img" aria-label="niveau ${n} sur 3">${'●'.repeat(n)}<i>${'●'.repeat(3 - n)}</i></span>`;

let minuterie;
export function toast(texte, sorte = '') { const t = $('#toast'); t.textContent = texte; t.className = sorte; t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(minuterie); minuterie = setTimeout(() => { t.hidden = true; }, 1700); }
// La fenêtre du dessus garde sa position de défilement si « reste » est vrai, et neutralise ce qu'il y a dessous.
export function voile(html, reste = false) {
  const v = $('#voile'), haut = reste ? v.querySelector('.feuille')?.scrollTop ?? 0 : 0;
  v.innerHTML = html ? `<div class="feuille" role="dialog" aria-modal="true" tabindex="-1">${html}</div>` : ''; v.hidden = !html;
  for (const s of ['#panneau', '#tickets', '#hud']) $(s).inert = !!html;
  if (html) { const f = v.querySelector('.feuille'); f.scrollTop = haut; f.focus({ preventScroll: true }); }
}

export const ticket = (c) => `<button class="ticket" data-ticket="${c.id}">
  <span class="qui">${c.livraison ? COLIS : c.canal === 'telephone' ? TEL : ''}${c.client}</span><b class="plat">${RECETTES[c.recette].nom}</b><span class="jauge"><i data-patience="${c.id}"></i></span></button>`;

export const avisHtml = (a, i) => `<li class="avis" data-avis="${i}"><div class="ligne"><b>${a.client}</b>${etoiles(a.note)}</div><p>«&nbsp;${a.texte}&nbsp;»</p>${
  a.reponse ? `<p class="reaction">${a.reaction}</p>` : a.note < 5 ? `<div class="reponses">${['poli', 'geste', 'piquant'].map((r) => `<button data-reponse="${r}" data-i="${i}"><small>${{ poli: 'Poli', geste: 'Pizza offerte, 8 €', piquant: 'Piquant' }[r]}</small>${REPONSES[r][i % REPONSES[r].length]}</button>`).join('')}</div>` : ''}</li>`;
