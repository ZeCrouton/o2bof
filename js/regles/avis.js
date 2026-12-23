// Les avis Glouglou : la note découle de ce que le joueur a fait.
import { TEXTES, CLIENTS, REACTIONS } from './textes.js';
export const GESTE = 8;
const pioche = (t, alea) => t[Math.min(t.length - 1, Math.floor(alea() * t.length))];

export function noter({ attenteRatio = 0, cuisson = 'parfaite', erreurs = 0, sale = false, secouee = false, parti = false, telephone = false }) {
  if (parti) return 1;
  if (telephone) return 2;
  const n = 5 - (attenteRatio > .55) - (cuisson === 'crue' ? 1 : cuisson === 'cramee' ? 2 : 0) - erreurs - sale - secouee;
  return Math.max(1, n);
}

function motif(c) {
  if (c.parti) return 'parti';
  if (c.telephone) return 'telephone';
  if (c.cuisson === 'cramee') return 'cramee';
  if (c.erreurs) return 'erreur';
  if (c.cuisson === 'crue') return 'crue';
  if (c.secouee) return 'secouee';
  if (c.attenteRatio > .55) return 'attente';
  return c.sale ? 'sale' : 'super';
}

// deja : textes récents à éviter tant qu'il en reste d'autres.
export function composerAvis(criteres, alea, client = pioche(CLIENTS, alea), deja = []) {
  let m = motif(criteres);
  if (m === 'super' && criteres.livreur && alea() < .6) m = criteres.livreur;
  else if (m === 'super' && criteres.associe && alea() < .3) m = 'associe';
  const tous = TEXTES[m], neufs = tous.filter((t) => !deja.includes(t));
  return { client, note: noter(criteres), texte: pioche(neufs.length ? neufs : tous, alea) };
}

export function moyenne(avis) {
  const d = avis.slice(-30);
  return d.length ? d.reduce((s, a) => s + a.note, 0) / d.length : null;
}

// Une seule réponse par avis. Modifie la note de l'avis.
export function repondre(avis, style, alea) {
  if (avis.reponse || !REACTIONS[style]) return null;
  const d = alea(), effet = style === 'geste' ? 'mieux' : style === 'poli' ? (d < .3 ? 'mieux' : 'pareil') : d < .5 ? 'mieux' : 'pire';
  avis.reponse = style;
  avis.note = Math.max(1, Math.min(5, avis.note + (effet === 'mieux' ? 1 : effet === 'pire' ? -1 : 0)));
  avis.reaction = pioche(REACTIONS[style][effet], alea);
  return { argent: style === 'geste' ? -GESTE : 0, note: avis.note, effet, reaction: avis.reaction };
}
