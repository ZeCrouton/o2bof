// Déroulé de la partie rapide : consigne, défi, verdict, et on recommence plus vite.
import * as M from '../scene/base.js';
import { DEFIS, GROS, ouvrirRapide, monter, fete, animerConfettis } from '../scene/rapide.js';
import * as R from '../regles/rapide.js';
import { son, reveiller, musique, activer } from './son.js';
const $ = (q) => document.querySelector(q); let coffre; try { coffre = localStorage; } catch { coffre = { getItem: () => null, setItem() {} }; }
const LISTE = Object.keys(DEFIS), LES_GROS = Object.keys(GROS), PART = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 9Q20 1 36 9L20 38Z" fill="#ffd45c"/><path d="M4 9Q20 1 36 9L34 13Q20 6 6 13Z" fill="#c9803a"/><circle cx="15" cy="17" r="3.4" fill="#d23a28"/><circle cx="24" cy="19" r="3.4" fill="#d23a28"/><circle cx="19" cy="27" r="3" fill="#d23a28"/></svg>';
let partie = null, phase = 'accueil', t = 0, id, defi, vivant, reste, v = 1, suite, forcer = null, pause = false, tirage = 0;
const vies = () => { $('#vies').innerHTML = Array.from({ length: R.VIES }, (_, i) => `<i class="${i < partie.vies ? '' : 'perdue'}">${PART}</i>`).join(''); $('#vies').setAttribute('aria-label', `${partie.vies} vies`); $('#score').textContent = partie.score; };
function mot(texte, sorte = '') { const e = $('#mot'); e.hidden = !texte; e.className = sorte; e.innerHTML = texte.replaceAll(' !', '\u00a0!'); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
function aller(p) { phase = p; t = 0; document.body.dataset.phase = p; }
function suivant() {
  const boss = R.cestLeBoss(partie); id = forcer ?? (boss ? LES_GROS[Math.floor(partie.faits / R.BOSS) % 2 ^ tirage] : R.tirer(partie, LISTE)); defi = DEFIS[id] ?? GROS[id]; $('#prime').hidden = !boss; v = R.vitesse(partie.faits); $('#inter').innerHTML = ''; reste = defi.duree; 
  vivant = monter(id, { racine: $('#inter'), interface: (h) => { $('#inter').innerHTML = h; }, gagne: (m) => finir(true, m), perd: (m) => finir(false, m) });
  vivant.tick(0, 0, true); $('#meche').style.setProperty('--u', 1); aller('consigne'); mot(defi.mot, 'consigne'); son.super();
}
function finir(gagne, texte) {
  if (phase !== 'jeu') return; suite = R.conclure(partie, gagne); vies(); aller('verdict'); mot(gagne && partie.regagnee ? `${texte}<small>+1 vie</small>` : texte, gagne ? 'bien' : 'mal'); $('#prime').hidden = true;
  if (gagne) { fete(0, 2.6, 1.2); son.monte(partie.score % 13); } else { son.rate(); const j = $('#jeu'); j.classList.remove('choc'); void j.offsetWidth; j.classList.add('choc'); navigator.vibrate?.(60); }
}
function fin() {
  aller('fin'); mot(''); $('#inter').innerHTML = ''; const avant = R.lireRecord(coffre), neuf = R.retenirRecord(coffre, partie.score); neuf && avant ? son.fanfare() : son.super(); musique({ humeur: 'calme' });
  const s = partie.score; $('#carte').innerHTML = `<h2>Partie terminée</h2><p class="total">${s}</p><p>${s > 1 ? 'défis réussis' : 'défi réussi'}</p><p class="record">${neuf ? avant ? `Nouveau record ! L’ancien était de ${avant}.` : 'C’est ton premier record.' : s === avant && s ? `Tu égales ton record de ${avant}.` : avant ? `Il te manquait ${avant + 1 - s} défi${avant + 1 - s > 1 ? 's' : ''} pour battre ton record de ${avant}.` : 'Pas encore de record.'}</p><button class="action large" id="jouer">Rejouer</button><button class="large" data-sortir>Retour à l’accueil</button>`; $('#carte').hidden = false;
}
export function lancer() { reveiller(); musique({ humeur: 'rush', pause: false }); partie = R.creerPartie(); tirage = Math.random() < .5 ? 0 : 1; pause = false; $('#carte').hidden = true; vies(); suivant(); }
function accueil() { monter('rattrape', { interface() {}, gagne() {}, perd() {} }); const r = R.lireRecord(coffre); $('#carte').innerHTML = `<h2>Partie rapide</h2><p>Réussis chaque défi avant la fin du temps. Tous les 5 défis, le jeu accélère. Le 10e est un gros défi : réussis-le pour regagner une vie. À la 3e erreur, la partie s’arrête.</p>${r ? `<p class="record">Ton record : ${r}</p>` : ''}<button class="action large" id="jouer">Jouer</button><button class="large" data-sortir>Retour</button>`; $('#carte').hidden = false; }
// De la partie Histoire, on ne lit que les réglages du son.
const histoire = () => { try { return JSON.parse(coffre.getItem('o2bof.v1')) ?? {}; } catch { return {}; } };
function arreter() { if (pause || ['accueil', 'fin'].includes(phase)) return; pause = true; musique({ pause: true }); $('#carte').innerHTML = '<h2>Pause</h2><button class="action large" id="reprendre">Reprendre</button><button class="large" data-sortir>Quitter la partie</button>'; $('#carte').hidden = false; }
export function demarrer() {
  const toile = M.init($('#jeu')); ouvrirRapide(); accueil();
  let actif = null; const agit = (nom, e) => { if (phase === 'jeu' && !pause) vivant[nom]?.(e.clientX, e.clientY); };
  toile.addEventListener('pointerdown', (e) => { if (actif !== null) return; actif = e.pointerId; try { toile.setPointerCapture(actif); } catch { /* pointeur parti */ } agit('appui', e); });
  toile.addEventListener('pointermove', (e) => { if (e.pointerId === actif || (e.pointerType === 'mouse' && id === 'rattrape')) agit('bouge', e); });
  for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, (e) => { if (e.pointerId !== actif) return; actif = null; agit('leve', e); });
  $('#inter').addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-choix]'); if (b && phase === 'jeu') vivant.choix(b.dataset.choix, b); });
  $('#inter').addEventListener('click', (e) => { const b = e.target.closest('[data-choix]'); if (b && !e.detail && phase === 'jeu') vivant.choix(b.dataset.choix, b); });
  $('#carte').addEventListener('click', (e) => { if (e.target.closest('#jouer')) lancer(); else if (e.target.closest('#reprendre')) { pause = false; $('#carte').hidden = true; musique({ pause: false }); } else if (e.target.closest('[data-sortir]')) location.href = './'; });
  $('#pause').onclick = arreter;
  const h = histoire(); let actifSon = h.son !== false; activer(actifSon); musique({ musique: h.musique !== false }); document.body.classList.toggle('muet', !actifSon); $('#muet').onclick = () => { actifSon = !actifSon; activer(actifSon); document.body.classList.toggle('muet', !actifSon); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { arreter(); musique({ pause: true }); } else if (!pause) musique({ pause: false }); });
  M.boucle((dt, s) => {
    if (pause) return; t += dt; animerConfettis(dt);
    if (phase === 'consigne') { if (t > .95 / Math.sqrt(v)) { aller('jeu'); mot(''); } }
    else if (phase === 'jeu') { reste -= dt * v; vivant.tick(dt * v, s, false); if (phase === 'jeu') { $('#meche').style.setProperty('--u', Math.max(0, reste / defi.duree)); if (reste <= 0) defi.attendre ? finir(true, defi.attendre) : finir(false, 'Trop tard !'); } }
    else if (phase === 'verdict') { vivant.tick(dt, s, true); if (t > 1.05 / Math.sqrt(v)) { if (suite === 'fin') fin(); else if (suite === 'plusvite') { aller('vite'); mot('Plus vite !', 'vite'); son.roulement(); } else suivant(); } }
    else if (phase === 'vite') { vivant.tick(dt, s, true); if (t > 1.1) suivant(); }
  });
  if (location.hash === '#coulisses') globalThis.coulisses = { M, lancer, force: (x) => { forcer = x; }, etat: () => ({ phase, id, reste, partie, v }) };
}
