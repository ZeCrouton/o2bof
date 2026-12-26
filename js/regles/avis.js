// Les avis Glouglou : la note découle de ce que le joueur a fait.
import { TEXTES, CLIENTS, REACTIONS } from './textes.js';
import { RECETTES } from './recettes.js';
import { VOIX, DEBUTS, VERDICTS, SUITES, CHUTES, TROUS, NOMS, ARTICLES_ING, SPECIAUX } from './voix.js';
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

const maj = (t) => t[0].toUpperCase() + t.slice(1);
// « La Vésuve » devient « Vésuve » : les phrases ont déjà leur article.
const nomDe = (r) => r === 'signature' ? (RECETTES.signature?.nom ?? 'pizza').replace(/^(la|le|les) |^l’/i, '') || 'pizza' : NOMS[r] ?? 'pizza';
function remplir(t, c) {
  const m = ARTICLES_ING[c.manque?.[0]]?.[0], x = ARTICLES_ING[c.trop?.[0]]?.[1];
  return t.replaceAll('{pizza}', nomDe(c.recette)).replaceAll('{temps}', c.secondes ?? 40).replaceAll('{manque}', m).replaceAll('{Manque}', m && maj(m)).replaceAll('{trop}', x).replaceAll('{Trop}', x && maj(ARTICLES_ING[c.trop[0]][0]));
}

// Une phrase au hasard parmi toutes les façons de le dire. cle : la source, pour ne pas se répéter.
function rediger(m, c, client, alea) {
  const n = (t) => Math.min(t.length - 1, Math.floor(alea() * t.length)), d = alea();
  const prendre = (nom, t) => { const i = n(t); return { cle: `${nom}${i}`, texte: remplir(t[i], c) }; };
  if (m === 'super') {
    const v = VOIX[client]?.bon, s = SPECIAUX[c.recette];
    if (s && d < (c.recette === 'signature' ? .32 : .15)) return prendre(`s-${c.recette}-`, s);
    if (v && d < .33) return prendre(`v-${client}-`, v);
    if (d < .5) return prendre('f-super-', TEXTES.super);
    const i = n(VERDICTS), avant = d < .72, t = avant ? DEBUTS : SUITES, k = n(t), verdict = remplir(VERDICTS[i], c);
    return { cle: `${avant ? 'd' : 'e'}${k}-${i}`, texte: avant ? `${t[k]} ${verdict}` : `${verdict} ${t[k]}` };
  }
  if (['velo', 'pied', 'scooter', 'associe'].includes(m)) return prendre(`f-${m}-`, TEXTES[m]);
  const v = VOIX[client]?.mauvais; if (v && d < .15) return prendre(`v-${client}-m`, v);
  const trous = m === 'erreur' ? (c.manque?.length ? TROUS.erreurManque : c.trop?.length ? TROUS.erreurTrop : null) : TROUS[m];
  const base = trous && d > .5 ? prendre(`t-${m}-`, trous) : prendre(`f-${m}-`, TEXTES[m]);
  if (alea() < .5) { const k = n(CHUTES); return { cle: base.cle, texte: `${base.texte} ${CHUTES[k]}` }; }
  return base;
}

// deja : avis récents, dont on évite de reprendre la source ou le texte.
export function composerAvis(criteres, alea, client = pioche(CLIENTS, alea), deja = []) {
  let m = motif(criteres);
  if (m === 'super' && criteres.livreur && alea() < .4) m = criteres.livreur;
  else if (m === 'super' && criteres.associe && alea() < .2) m = 'associe';
  const cles = new Set(deja.map((a) => a.cle)), textes = new Set(deja.map((a) => a.texte));
  let r; for (let i = 0; i < 25; i++) { r = rediger(i > 14 && m in TEXTES && !TROUS[m] ? 'super' : m, criteres, client, alea); if (!cles.has(r.cle) && !textes.has(r.texte)) break; }
  return { client, note: noter(criteres), texte: r.texte, cle: r.cle, motif: m };
}

export function moyenne(avis) {
  const d = avis.slice(-30);
  const poids = d.reduce((s, a) => s + (a.poids ?? 1), 0); // l'avis d'un critique compte plusieurs fois
  return d.length ? d.reduce((s, a) => s + a.note * (a.poids ?? 1), 0) / poids : null;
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
