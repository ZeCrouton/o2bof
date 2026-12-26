// Morceaux d'interface en HTML. Aucune règle du jeu ici.
import { RECETTES } from '../regles/service.js';
import { REPONSES } from '../regles/textes.js';
export const $ = (s) => document.querySelector(s);
export const euros = (x) => `${(Math.round(x * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: x % 1 ? 2 : 0 })} €`;
export const etoiles = (n) => `<span class="et" role="img" aria-label="${n} étoiles sur 5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
export const noteFr = (m) => m === null ? '–' : m.toFixed(1).replace('.', ',');

import { svg, INGREDIENTS } from './icones.js';
export { INGREDIENTS };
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
export function voile(html, reste = false, sorte = '') {
  const v = $('#voile'), haut = reste ? v.querySelector('.feuille')?.scrollTop ?? 0 : 0;
  v.innerHTML = html ? `<div class="feuille" role="dialog" aria-modal="true" tabindex="-1">${html}</div>` : ''; v.hidden = !html; v.className = sorte;
  for (const s of ['#panneau', '#tickets', '#hud']) $(s).inert = !!html && !(sorte === 'decor' && s === '#hud');
  if (html) { const f = v.querySelector('.feuille'); f.scrollTop = haut; f.focus({ preventScroll: true }); }
}

export const ETAPES = { faire: 'À faire', cours: 'En cours', garnit: 'Il garnit', enfourner: 'À enfourner', four: 'Au four', cuite: 'Cuite !', brule: 'Ça brûle !', livrer: 'À livrer', route: 'En route', servie: 'Servie !', partie: 'Parti…' };
export const ticket = (c) => `<button class="ticket${c.special && c.special !== 'critique' ? ' vip' : c.curieux ? ' curieux' : ''}" data-ticket="${c.id}">
  <span class="etat"></span><span class="qui">${c.livraison ? COLIS : c.canal === 'telephone' ? TEL : ''}<span>${c.client}</span></span><b class="plat">${RECETTES[c.recette].nom}</b><span class="jauge"><i data-patience="${c.id}"></i></span></button>`;

// enquete : ce soir, on peut signaler un avis qu'on croit faux.
export const avisHtml = (a, i, enquete = 0) => `<li class="avis" data-avis="${i}"><div class="ligne"><b>${a.client}${a.poids ? ' <small>critique</small>' : ''}</b>${etoiles(a.note)}</div><p>«&nbsp;${a.texte}&nbsp;»</p>${enquete && a.note < 4 && !a.signale ? `<button class="signaler" data-signaler="${i}">Signaler un faux</button>` : ''}${
  a.reponse ? `<p class="reaction">${a.reaction}</p>` : a.note < 5 ? `<div class="reponses">${['poli', 'geste', 'piquant'].map((r) => `<button data-reponse="${r}" data-i="${i}"><small>${{ poli: 'Poli : 3 chances sur 10 de gagner ★', geste: 'Pizza offerte, 8 € : ★ de plus, c’est sûr', piquant: 'Piquant : une chance sur deux, ★ de plus ou de moins' }[r]}</small>${REPONSES[r][i % REPONSES[r].length]}</button>`).join('')}</div>` : ''}</li>`;
