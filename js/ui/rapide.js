// Déroulé de la partie rapide : les commandes, les bacs, le doigt, et la carte d'accueil ou de fin.
import * as M from '../scene/base.js';
import * as V from '../scene/rapide.js';
import * as B from '../scene/surprises.js';
import * as R from '../regles/rapide.js';
import { BONUS, creerBonus, reussir, encaisser, caresser } from '../regles/surprises.js';
import { RECETTES } from '../regles/recettes.js';
import { DEMOS } from './demos.js';
import { composerAvis } from '../regles/avis.js';
import { INGREDIENTS } from './icones.js';
import { son, reveiller, musique, activer } from './son.js';
import { surRetour, partir } from './retour.js';
import { surveiller, appliquer, retour } from './maj.js';
const $ = (q) => document.querySelector(q); let coffre; try { coffre = localStorage; } catch { coffre = { getItem: () => null, setItem() {}, removeItem() {} }; }
const PART = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 9Q20 1 36 9L20 38Z" fill="#ffd45c"/><path d="M4 9Q20 1 36 9L34 13Q20 6 6 13Z" fill="#c9803a"/><circle cx="15" cy="17" r="3.4" fill="#d23a28"/><circle cx="24" cy="19" r="3.4" fill="#d23a28"/><circle cx="19" cy="27" r="3" fill="#d23a28"/></svg>';
const CLE_SON = 'o2bof.rapide.son';
let s = null, phase = 'accueil', pause = false, attendre = 0, garder = 0, motReste = 0, garnis = 0, dernierAvis = [];
const nb = (n) => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0'), cartes = new Map(), pluriel = (n, m) => `${nb(n)} ${m}${n > 1 ? 's' : ''}`;
let record = 0, depuis = 0, battu = false, rang = 0, bonus = null, avantBonus = 0;
const sorteDe = (c) => c.journal ? 'journal' : c.genereux ? 'genereux' : null;

function aller(p) { phase = p; document.body.dataset.phase = p; }
function mot(t) { const e = $('#mot'); e.textContent = t; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; motReste = 1.3; }
function bulle(t, [x, y], sorte = '') { const b = document.createElement('b'); b.className = sorte; b.textContent = t; b.style.top = `${y}px`; $('#bulles').append(b); const d = b.offsetWidth / 2 + 10; b.style.left = `${Math.max(d, Math.min(M.dimensions.l - d, x))}px`; setTimeout(() => b.remove(), 900); }
let viesVues = 3;
function tete() {
  $('#vies').innerHTML = Array.from({ length: R.VIES }, (_, i) => `<i class="${i < s.vies ? i >= viesVues ? 'rendue' : '' : 'perdue'}">${PART}</i>`).join(''); viesVues = s.vies; $('#vies').setAttribute('aria-label', pluriel(s.vies, 'vie'));
  $('#serie').innerHTML = Array.from({ length: R.SERIE }, (_, i) => `<i class="${i < s.serie ? 'eu' : ''}"></i>`).join(''); $('#serie').setAttribute('aria-label', `${s.serie} pizzas « Pile ! » sur ${R.SERIE}`);
  $('#multi').textContent = `×${s.multi}`; $('#multi').classList.toggle('chaud', s.multi > 1); $('#multi').setAttribute('aria-label', `Points multipliés par ${s.multi}`);
  $('#score b').textContent = nb(s.points + (bonus?.points ?? 0)); const v = R.but(s.points, record), e = $('#but'); e.classList.toggle('record', !!v?.record || !v); e.querySelector('span').textContent = v ? `${v.record ? 'Record' : v.nom} ${nb(v.points)}` : 'Record battu'; e.querySelector('i').style.transform = `scaleX(${v ? (s.points - depuis) / Math.max(1, v.points - depuis) : 1})`;
}
// --- Les commandes, au-dessus des clients ---
function commander(c) {
  const e = document.createElement('div'); e.className = `commande ${sorteDe(c) ?? ''}`; e.setAttribute('aria-label', `${c.nom} : ${RECETTES[c.recette].nom}`);
  e.innerHTML = `${c.genereux ? '<em>×2</em>' : c.journal ? '<em>Pas pressé</em>' : ''}<b>${RECETTES[c.recette].nom}</b><div>${RECETTES[c.recette].ingredients.map((i) => `<i data-i="${i}"><img src="${V.photos[i]}" alt=""></i>`).join('')}</div><span><i></i></span>`; $('#commandes').append(e); cartes.set(c.id, { e, place: c.place, barre: e.querySelector('span i'), ings: [...e.querySelectorAll('div i')] });
}
function uiCommandes() {
  const reste = R.aFaire(s), plafond = $('#score').getBoundingClientRect().bottom + 3;
  for (const [id, k] of [...cartes]) {
    const c = s.clients.find((x) => x.id === id); if (!c) { k.e.remove(); cartes.delete(id); continue; }
    const [x, y] = V.tete(k.place), haut = k.e.offsetHeight + 10, demi = k.e.offsetWidth / 2 + 3; k.e.style.left = `${Math.max(demi, Math.min(M.dimensions.l - demi, x))}px`; k.e.style.top = `${Math.max(plafond, y - haut)}px`; const u = R.urgence(c); V.humeur(id, u);
    k.barre.style.transform = `scaleX(${Math.max(0, 1 - u)})`; k.barre.style.background = u > .7 ? '' : u > .45 ? '#f0a020' : '#6cc438'; k.e.classList.toggle('presse', u > .7);
    const faire = reste.includes(c), ok = faire && s.pizza.length && R.convient(s, c); k.e.classList.toggle('four', !faire); for (const i of k.ings) i.classList.toggle('fait', !!ok && s.pizza.includes(i.dataset.i));
  }
}
// --- Les bacs : de vrais boutons, posés sur ceux de la table ---
function poserBacs() { $('#bacs').innerHTML = R.BACS.map(([i], n) => { const [x, y, l, h] = V.ecranBac(n); return `<button data-bac="${i}" aria-pressed="false" style="left:${x}px;top:${y}px;width:${l}px;height:${h}px" hidden><span>${INGREDIENTS[i][0]}</span></button>`; }).join(''); uiBacs(); }
let cleBacs = '';
function uiBacs() {
  if (!s) return; const la = R.bacsA(s.servis), c = R.aFaire(s)[0], aide = s.servis < 2 && c ? RECETTES[c.recette].ingredients.find((i) => !s.pizza.includes(i)) : null, cle = `${la.length}|${s.pizza}|${aide}|${M.dimensions.l}x${M.dimensions.h}`; if (cle === cleBacs) return; cleBacs = cle;
  for (const b of $('#bacs').children) { const i = b.dataset.bac; b.hidden = !la.includes(i); b.setAttribute('aria-pressed', s.pizza.includes(i)); b.classList.toggle('vise', i === aide); }
}
function toucher(i) {
  if (phase !== 'jeu' || pause) return; const r = R.poser(s, i); if (!r) return;
  if (r === 'mis') { V.garnir(i); son.pose(); son.monte(garnis = s.pizza.length * 2 - 2); if (R.recetteDe(s.pizza)) son.cafe(); } else { V.degarnir(i); son.touche(); }
}
// Le conseil de la première pizza, puis plus rien.
let dit = '';
function guider() {
  const e = $('#guide'); let t = ''; if (phase === 'jeu' && s.servis < 1 && s.clients.length) { const f = s.fours.find(Boolean); t = f ? (f.t >= f.or ? 'C’est cuit ! Touche-la' : 'Attends que le tour soit vert') : R.recetteDe(s.pizza) ? 'Pousse la pizza vers un four' : 'Touche les ingrédients de sa commande'; }
  if (t !== dit) { dit = t; e.textContent = t; e.hidden = !t; } if (t) e.style.top = `${V.ecranBac(5)[1] + 8}px`;
}
// --- Le doigt : pousser la pizza, sortir une pizza, chasser le pigeon ---
const doigts = new Map();
function appui(e) {
  if (phase === 'bonus' && !pause) { doigts.set(e.pointerId, {}); try { e.target.setPointerCapture(e.pointerId); } catch { /* doigt déjà parti */ } return B.doigtBonus('bas', e.clientX, e.clientY, enBonus(), gesteBonus); }
  if (phase !== 'jeu' || pause) return; const { clientX: x, clientY: y } = e, [px, py] = V.ecranPizza(), r = Math.abs(V.ecranBac(1)[0] - V.ecranBac(0)[0]);
  // Seuls les fours occupés comptent : devant un four vide, le doigt vise la pizza.
  const f = [0, 1, 2].map((i) => { const [a, b] = V.ecranFour(i); return [s.fours[i] ? Math.hypot(a - x, (b - y) * .9) : Infinity, i]; }).sort((a, b) => a[0] - b[0])[0], surFour = f[0] <= r * .85;
  if (s.pigeon && !surFour && Math.hypot(px - x, py - y) < r * 1.8) { R.chasser(s); V.chasserPigeon(); son.boing(); bulle('Ouste !', [px, py - 60]); return; }
  if (s.surprise.en?.sorte === 'doudou') { const [a, b] = B.ecranDoudou(); if (Math.hypot(a - x, b - y) < r * .95) return choyer(); }
  if (Math.hypot(px - x, py - y) < r * 1.55 && !surFour) { doigts.set(e.pointerId, { x, y, r }); try { e.target.setPointerCapture(e.pointerId); } catch { /* doigt déjà parti */ } return; }
  if (f[0] < r * 1.25) sortir(f[1]);
}
function glisse(e) { const d = doigts.get(e.pointerId); if (!d) return; if (phase === 'bonus') { if (!pause) B.doigtBonus('bouge', e.clientX, e.clientY, enBonus(), gesteBonus); return; } if (!d.r) return; const dx = e.clientX - d.x, dy = d.y - e.clientY; V.suivreDoigt(dx / d.r * .8, dy / d.r * .8); if (dy > d.r * .55) { doigts.delete(e.pointerId); envoyer(dx / dy); } }
function lache(e) { const d = doigts.get(e.pointerId); if (!d) return; doigts.delete(e.pointerId); if (phase === 'bonus') { if (!pause) B.doigtBonus('haut', e.clientX, e.clientY, enBonus(), gesteBonus); return; } if (!d.r) return; V.suivreDoigt(0, 0); const dx = e.clientX - d.x, dy = d.y - e.clientY; if (e.type === 'pointercancel') return; if (Math.hypot(dx, dy) < d.r * .25) envoyer(0); else if (dy > d.r * .2) envoyer(dx / dy); }
function choyer() { if (!caresser(s)) return; B.nourrir(); son.boing(); setTimeout(() => { son.super(); bulle('Ouaf !', B.ecranDoudou(), 'pile'); V.calmer(); }, 340); }
function envoyer(pente) {
  V.suivreDoigt(0, 0); if (phase !== 'jeu' || pause) return; const voulu = pente < -.45 ? 0 : pente > .45 ? 2 : 1, i = R.enfourner(s, voulu), [x, y] = V.ecranPizza();
  if (i === 'plein') { V.refuser(); son.bof(); return bulle('Fours pleins !', [x, y - 40], 'mal'); }
  if (typeof i !== 'number') { V.refuser(); son.bof(); return bulle(s.pizza.length ? 'Pas la bonne garniture' : 'Garnis-la d’abord', [x, y - 40], 'mal'); }
  V.chasserPigeon(); V.auFour(i); son.lance(); son.feu(); navigator.vibrate?.(12);
}
function sortir(i) {
  const r = R.sortir(s, i); if (!r) return; const p = V.ecranFour(i); if (r.crue) { son.touche(); return bulle('Pas encore', p); }
  if (!r.client) { son.lance(); V.servir(i, null, () => { son.touche(); }); return bulle('Pour toi !', p); }
  son.lance(); navigator.vibrate?.(r.pile ? [15, 30, 25] : 15); if (r.pile) { bulle('Pile !', p, 'pile'); son.monte(4 + s.serie * 2); }
  V.servir(i, r.client.id, () => { son.caisse(); V.etoiles(r.client.place, r.pile ? 18 : 9); const [x, y] = V.tete(r.client.place); bulle(`+${nb(r.points)}`, [x, y + 24], 'points'); });
  const neufRang = R.rangDe(s.points), passe = neufRang > rang, bat = !battu && record > 0 && s.points > record; if (passe || bat) depuis = Math.max(R.RANGS[neufRang][0], bat ? record : 0); rang = neufRang; if (bat) battu = true; tete(); const z = $('#score'); z.classList.remove('pop'); void z.offsetWidth; z.classList.add('pop');
  if (r.photo !== null) { B.flash(); B.montrerTouriste(false); son.touche(); bulle(r.photo ? `Belle photo ! +${nb(r.photo)}` : 'Photo ratée', B.ecranTouriste(), r.photo ? 'points' : 'mal'); }
  if (s.bonus) avantBonus = 1.5;
  if (r.monte) { const m = $('#multi'); m.classList.remove('monte'); void m.offsetWidth; m.classList.add('monte'); }
  // Un seul grand message à la fois : le plus important d'abord.
  if (bat) { mot('Record battu !'); son.fanfare(); for (const k of [0, 1, 2]) V.etoiles(k, 20); if (r.cadeau === 'cafe') V.calmer(); }
  else if (r.cadeau) { son.super(); $('#serie').classList.remove('plein'); void $('#serie').offsetWidth; $('#serie').classList.add('plein'); if (r.cadeau === 'cafe') { V.calmer(); mot(`Café pour tous${r.monte ? ` et points ×${s.multi}` : ''} !`); } else mot(`+1 vie${r.monte ? ` et points ×${s.multi}` : ''} !`); }
  else if (passe) { mot(`${R.RANGS[rang][1]} !`); son.super(); }
  else if (r.neufs.length) mot(r.neufs.map((x) => INGREDIENTS[x][0]).join(' et ').replace(/^./, (x) => x.toUpperCase()) + ' !'); else if (r.tablee) mot(`Table de trois : ${RECETTES[r.tablee.recette].nom} !`);
  if (r.neufs.length) V.montrerBacs(R.bacsA(s.servis), () => son.plaf());
}
function evenements() {
  for (const e of s.ev.splice(0)) {
    if (e.type === 'arrive') { V.arriver(e.c.id, e.c.nom, e.c.place, false, sorteDe(e.c)); commander(e.c); son.client(); }
    else if (e.type === 'surprise') surprendre(e.sorte);
    else if (e.type === 'surpriseFinie') { if (e.sorte === 'doudou') B.montrerDoudou(false); else if (e.sorte === 'photo') B.montrerTouriste(false); }
    else if (e.type === 'parti') { V.partir(e.c.id); V.secouer(); son.rate(); tete(); $('#multi').classList.remove('monte'); navigator.vibrate?.(70); bulle(`${e.c.nom} est parti…`.replace(/^(Josette|Léa|Fatou|Lila)(.*)parti/, '$1$2partie'), V.tete(e.c.place), 'mal'); }
    else if (e.type === 'doree') { V.doree(e.four); son.cafe(); }
    else if (e.type === 'fume') son.four();
    else if (e.type === 'cramee') { V.cramer(e.four); son.plaf(); son.bof(); tete(); bulle('Cramée !', V.ecranFour(e.four), 'mal'); }
    else if (e.type === 'pigeon') { V.poserPigeon(); son.boing(); bulle('Un pigeon ! Chasse-le', [V.ecranPizza()[0], V.ecranPizza()[1] - 70], 'mal'); }
    else if (e.type === 'vole') { V.chasserPigeon(); son.bof(); if (e.ingredient) { V.degarnir(e.ingredient, true); bulle(`${INGREDIENTS[e.ingredient][0]} envolé${/^(tomate|mozza|olive)$/.test(e.ingredient) ? 'e' : ''} !`, V.ecranPizza(), 'mal'); } }
    else if (e.type === 'fin') { R.garderPartie(coffre, null); aller('chute'); attendre = 1.5; }
  }
}
// --- Les surprises ---
function surprendre(sorte) {
  if (sorte === 'doudou') { B.montrerDoudou(true); son.boing(); bulle('Doudou a faim !', B.ecranDoudou()); }
  else if (sorte === 'photo') { B.montrerTouriste(true); son.client(); bulle('Fais un « Pile ! »', B.ecranTouriste()); }
  else if (sorte === 'vent') { B.vent(); son.lance(); son.four(); }
}
// --- Le bonus d'un nouveau rang ---
const enBonus = () => bonus?.etape === 'joue';
function ouvrirBonus() {
  const d = BONUS[s.bonus.sorte]; bonus = { ...creerBonus(s.bonus), etape: 'carton', reste: 1 }; aller('bonus'); doigts.clear(); V.suivreDoigt(0, 0); if (R.chasser(s)) V.chasserPigeon(); B.montrerDoudou(false); if (s.surprise.en?.sorte === 'doudou') s.surprise.en = null;
  V.cacherService(true); B.preparerBonus(bonus.sorte); $('#bulles').innerHTML = ''; $('#mot').hidden = $('#guide').hidden = true; son.fanfare(); musique({ humeur: 'calme' });
  // Le carton coupe franchement le service : pourquoi on s'arrête, à quoi on joue, avec quel geste. Le joueur démarre quand il a compris.
  $('#carton').innerHTML = `<p class="etiquette">Bonus</p><p class="pourquoi">Tu passes ${R.RANGS[R.rangDe(s.points)][1]}, ça se fête !</p><h2>${d.nom}</h2><div class="montre">${DEMOS[bonus.sorte]}</div><p class="consigne">${d.consigne}</p><p>${bonus.vif ? 'Cette fois ça va plus vite, mais les points sont doublés.' : `Tu as ${d.duree} secondes pour gagner des points en plus.`}</p><p>Pendant ce temps, ton service est en pause.</p><button class="action large" id="partez">C’est parti</button>`; $('#carton').hidden = false; verrou = performance.now() + 700;
}
function demarrerBonus() {
  if (bonus?.etape !== 'carton' || pause || performance.now() < verrou) return; const d = BONUS[bonus.sorte]; bonus.etape = 'annonce'; $('#carton').hidden = true; mot('À toi !'); son.super(); musique({ humeur: 'rush' });
  const g = $('#guide'); g.innerHTML = `${d.consigne}<span id="temps"><i></i></span>`; g.hidden = false; g.style.top = `${$('#score').getBoundingClientRect().bottom + 14}px`; dit = d.consigne;
}
function gesteBonus(quoi, valeur, pos) {
  if (quoi === 'entre') return son.touche(); if (quoi === 'rate') { bonus.suite = 0; return bonus.sorte === 'mozza' && son.plaf(); }
  const g = reussir(bonus, valeur); son.monte(Math.min(12, bonus.suite)); if (bonus.sorte === 'decoupe') son.lance(); navigator.vibrate?.(quoi === 'pile' ? 24 : 10); bulle(`${quoi === 'pile' ? 'Pile ! ' : ''}+${g}`, pos, 'points'); tete();
}
function pasBonus(dt, t) {
  const b = bonus; if (b.etape === 'carton') return; if (b.etape === 'joue') { b.t += dt; $('#temps i').style.transform = `scaleX(${Math.max(0, 1 - b.t / b.duree)})`; if (b.t >= b.duree) { b.etape = 'bilan'; b.reste = 1.7; $('#guide').hidden = true; mot(b.points ? `+${nb(b.points)} points !` : 'Raté !'); b.points ? son.fanfare() : son.bof(); } }
  else if ((b.reste -= dt) <= 0) { if (b.etape === 'annonce') b.etape = 'joue'; else return fermerBonus(); }
  B.avancerBonus(b, dt, t, enBonus(), gesteBonus);
}
function fermerBonus() {
  encaisser(s, bonus); bonus = null; B.finirBonus(); V.cacherService(false); doigts.clear(); dit = ''; $('#guide').hidden = true; aller('retour'); attendre = 1.4; mot('Retour au service !'); son.client(); rang = R.rangDe(s.points); depuis = Math.max(R.RANGS[rang][0], battu ? record : 0); tete(); R.garderPartie(coffre, s);
}
// --- Accueil, pause, fin ---
// Ignore les appuis un court instant : un doigt encore dans le feu de l'action ne doit rien choisir.
let verrou = 0; const carte = (h) => { $('#carte').innerHTML = h; $('#carte').hidden = false; verrou = performance.now() + 450; };
function accueil() {
  aller('accueil'); bonus = null; $('#carton').hidden = true; $('#guide').hidden = true; dit = ''; B.viderSurprises(); V.vider(); V.poserChef('accueil'); const r = R.lireRecord(coffre), p = R.lirePartie(coffre), clients = R.lireRecord(coffre, R.CLE_RECORD), q = p?.servis ? p : null;
  carte(`<h2>Partie rapide</h2><p>Garnis les pizzas, pousse-les au four et sers-les dès qu’elles sont cuites. Plus tu es rapide, plus tu marques. Au troisième client parti le ventre vide, tu fermes.</p>${r ? `<p class="record">Ton record : ${pluriel(r, 'point')}</p><p class="rang">${R.RANGS[R.rangDe(r)][1]}</p>` : clients ? `<p class="record">Ton record : ${pluriel(clients, 'client')}. Place aux points !</p>` : ''}${q ? `<button class="action large" id="reprise">Reprendre à ${q.points ? pluriel(q.points, 'point') : pluriel(q.servis, 'client')}</button><button class="large" id="jouer">Nouvelle partie</button>` : '<button class="action large" id="jouer">Jouer</button>'}<button class="large" data-sortir>Retour</button>`);
}
export function lancer(etat = null) {
  reveiller(); $('#carte').hidden = $('#carton').hidden = $('#guide').hidden = true; for (const k of cartes.values()) k.e.remove(); cartes.clear(); bonus = null; B.viderSurprises(); V.vider(); V.poserChef('service'); s = etat ?? R.creerPartie(); viesVues = 3; record = R.lireRecord(coffre); battu = record > 0 && s.points > record; rang = R.rangDe(s.points); depuis = R.RANGS[rang][0]; pause = false; cleBacs = dit = ''; aller('jeu'); musique({ humeur: 'service', pause: false });
  V.montrerBacs(R.bacsA(s.servis)); poserBacs(); tete(); if (etat) { V.montrerPizza(s.pizza); s.fours.forEach((f, i) => f && V.replacer(i, f.recette)); for (const c of s.clients) { V.arriver(c.id, c.nom, c.place, true, sorteDe(c)); commander(c); } if (s.bonus) avantBonus = 1; B.montrerDoudou(s.surprise.en?.sorte === 'doudou'); B.montrerTouriste(s.surprise.en?.sorte === 'photo'); if (s.pigeon) V.poserPigeon(); } else son.super();
}
function fin() {
  aller('fin'); $('#guide').hidden = true; R.garderPartie(coffre, null); for (const k of cartes.values()) k.e.remove(); cartes.clear(); B.viderSurprises(); V.vider(); V.poserChef('fin'); const n = s.points, avant = record, neuf = R.retenirRecord(coffre, n); R.retenirRecord(coffre, s.servis, R.CLE_RECORD); neuf && avant ? son.fanfare() : son.super(); musique({ humeur: 'calme' });
  const d = s.dernier, a = composerAvis({ parti: true, recette: d.recette, secondes: d.secondes }, Math.random, d.nom, dernierAvis); dernierAvis = [...dernierAvis, a].slice(-20);
  const g = R.rangDe(n), v = R.but(n, avant);
  carte(`<h2>${neuf && avant ? 'Nouveau record !' : 'On ferme !'}</h2><p class="total">${nb(n)}</p><p class="rang">${R.RANGS[g][1]}</p><p>${pluriel(s.servis, 'client')} servi${s.servis > 1 ? 's' : ''}, ${nb(s.piles)} « Pile ! »</p>${avant ? `<p class="record">${neuf ? `L’ancien record était de ${nb(avant)}.` : n === avant ? 'Tu égales ton record.' : `Ton record : ${nb(avant)}`}</p>` : ''}${v ? `<p class="suite">Il te manquait <b>${pluriel(v.points - n, 'point')}</b> pour ${v.record ? 'égaler ton record' : `passer ${v.nom}`}.</p>` : ''}<div class="dernier"><h3><span>Avis Glouglou de ${d.nom}</span><span class="et" role="img" aria-label="1 étoile sur 5">★<i>★★★★</i></span></h3><p>«&nbsp;${a.texte}&nbsp;»</p></div><button class="action large" id="jouer">Rejouer</button><button class="large" data-sortir>Retour à l’accueil</button>`);
}
function arreter() { if (pause || !['jeu', 'bonus', 'retour'].includes(phase)) return; pause = true; doigts.clear(); V.suivreDoigt(0, 0); R.garderPartie(coffre, s); musique({ pause: true }); carte(`<h2>Pause</h2>${s.servis ? '<p>Tu peux quitter : ta partie t’attendra ici.</p>' : ''}<button class="action large" id="reprendre">Continuer</button><button class="large" data-sortir>Quitter</button>`); }
function reprendre() { pause = false; $('#carte').hidden = true; musique({ pause: false }); }
// De la partie Histoire, on ne lit que les réglages du son.
const histoire = () => { try { return JSON.parse(coffre.getItem('o2bof.v1')) ?? {}; } catch { return {}; } };
export function demarrer(sortie = () => partir('./')) {
  const toile = M.init($('#jeu')); V.ouvrirRapide(); accueil();
  toile.addEventListener('pointerdown', appui); toile.addEventListener('pointermove', glisse); for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, lache);
  $('#bacs').addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-bac]'); if (b) { e.preventDefault(); toucher(b.dataset.bac); } }); $('#bacs').addEventListener('click', (e) => { const b = e.target.closest('[data-bac]'); if (b && !e.detail) toucher(b.dataset.bac); });
  $('#carte').addEventListener('click', (e) => { const t = e.target; if (performance.now() < verrou) return; if (t.closest('#jouer')) { if (!appliquer('rejouer')) lancer(); } else if (t.closest('#reprise')) lancer(R.lirePartie(coffre)); else if (t.closest('#reprendre')) reprendre(); else if (t.closest('[data-sortir]')) sortie(accueil); });
  $('#carton').addEventListener('click', (e) => { if (e.target.closest('#partez')) demarrerBonus(); });
  // Le bouton retour du téléphone : pause pendant la partie, sinon retour à l'accueil du jeu.
  surRetour(() => { if (performance.now() < verrou) return true; if (pause) reprendre(); else if (['accueil', 'fin'].includes(phase)) sortie(accueil); else arreter(); return true; }, () => {});
  $('#pause').onclick = arreter; addEventListener('resize', () => { cleBacs = ''; poserBacs(); if (M.dimensions.paysage && M.dimensions.h <= 480) arreter(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') arreter(); else if (phase === 'jeu' && !pause && ['1', '2', '3'].includes(e.key)) sortir(e.key - 1); else if (phase === 'jeu' && !pause && e.key === 'ArrowUp') envoyer(0); });
  const h = histoire(); let actifSon = h.son !== false; try { const c = coffre.getItem(CLE_SON); if (c) actifSon = c === 'oui'; } catch { /* navigation privée */ } activer(actifSon); musique({ musique: h.musique !== false }); const muet = () => { document.body.classList.toggle('muet', !actifSon); $('#muet').setAttribute('aria-label', actifSon ? 'Couper le son' : 'Remettre le son'); }; muet(); $('#muet').onclick = () => { actifSon = !actifSon; activer(actifSon); muet(); try { coffre.setItem(CLE_SON, actifSon ? 'oui' : 'non'); } catch { /* navigation privée */ } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { arreter(); musique({ pause: true }); } else if (!pause) musique({ pause: false }); }); addEventListener('pagehide', () => { if (['jeu', 'bonus', 'retour'].includes(phase)) R.garderPartie(coffre, s); });
  M.boucle((dt, t) => pas(dt, t));
  // Une nouvelle version s'applique sur l'accueil, ou en touchant « Jouer » : la partie démarre alors toute seule après le rechargement.
  if (retour() === 'rejouer') lancer(); surveiller(() => phase === 'accueil', () => 'accueil');
  if (location.hash === '#coulisses') globalThis.coulisses = { M, V, R, B, bonus: () => bonus, lancer, pas, toucher, envoyer, sortir, etat: () => ({ s, phase }) };
}
function pas(dt, t) {
  if (pause) return; if (motReste > 0 && (motReste -= dt) <= 0) $('#mot').hidden = true;
  if (phase === 'jeu') { R.avancer(s, dt); evenements(); if (phase === 'jeu') { uiCommandes(); uiBacs(); guider(); musique({ humeur: s.servis >= 10 ? 'rush' : 'service' }); if ((garder -= dt) <= 0) { garder = 3; R.garderPartie(coffre, s); } if (s.bonus && (avantBonus -= dt) <= 0) ouvrirBonus(); } }
  else if (phase === 'bonus') pasBonus(dt, t);
  // Le service réapparaît figé un instant : le temps de retrouver ses clients avant que tout reparte.
  else if (phase === 'retour') { uiCommandes(); if ((attendre -= dt) <= 0) aller('jeu'); }
  else if (phase === 'chute') { uiCommandes(); if ((attendre -= dt) <= 0) fin(); }
  B.animerSurprises(dt, t); V.animerRapide(dt, t, ['jeu', 'chute', 'retour'].includes(phase) ? s : null, phase === 'jeu' && !!R.recetteDe(s.pizza));
}
