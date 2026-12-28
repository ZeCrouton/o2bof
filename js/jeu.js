import * as M from './scene/base.js';
import { construireDecor, poserVehicule, ambiance } from './scene/decor.js';
import * as A from './scene/ateliers.js';
import { RECETTES, CARTE_MAX, connue, apprendre, basculer } from './regles/recettes.js';
import { RUBRIQUES, OBJETS, possede, porte, essayer, acheterDeco, mettre } from './regles/deco.js';
import { mimerChef, mimerAssocie, mimerChefAuFour, reagir, calmer } from './scene/mimes.js';
import { montrerLivreurs, garer, animerLivreurs } from './scene/livreurs.js';
import { LIVREURS, envoyer, livreurOuvert, embaucher } from './regles/livraison.js';
import { pizzaiolo, associe as creerAssocie, client as creerClient, alerte } from './scene/persos.js';
import { charger, sauver, etatNeuf, exporter, importer, mettreDeCote, ancienne } from './regles/etat.js';
import * as S from './regles/service.js';
import * as F from './regles/foule.js';
import { moyenne, repondre, GESTE } from './regles/avis.js';
import { decorer, animerSpeciale } from './scene/speciales.js';
import { SPECIALES, suivi } from './regles/speciales.js';
import { PARADE, glissade, AVANTAGES } from './regles/parade.js';
import { ouvrirParade } from './ui/parade.js';
import { glisser, arrivee, replier } from './scene/decor.js';
import { ouvrirTerrasse, lancerTerrasse, fermerTerrasse, avancerTerrasse, coulisses } from './scene/terrasse.js';
import { ouvrirShow, commencerShow, avancerShow, fermerShow, coulissesShow } from './scene/show.js';
import { finirShow, POURBOIRE, PLEIN, promesse } from './regles/show.js';
import { ouvrirDescente, partir, avancerDescente, fermerDescente, coulissesDescente } from './scene/descente.js';
import { lacherFrein, encaisserDescente } from './regles/descente.js';
import { terrasseOuverte, encaisserTerrasse } from './regles/lancer.js';
import { etatPizza, conseil, peutRelayer, tourner, ajouterBuche, FEU } from './regles/four.js';
import { niveau, doitArriver, engager, changerPoste, postes } from './regles/associe.js';
import { PHRASES } from './regles/textes.js';
import { ARTICLES, acheter, visible } from './regles/boutique.js';
import { AIDES, prendreAide, jeterAide, tauxTotal, dejaPose } from './regles/aides.js';
import { rang, VEHICULES, LIEUX, suivant, conditions, avancee, changerVehicule, lieuOuvert, sInstaller } from './regles/vehicules.js';
import { IMPREVUS, souffler as raviver, signaler } from './regles/imprevus.js';
import { DEFIS, TROPHEES, texteDefi, valeurDefi, progres, decerner, tropheeDe, secret, nomDeco, cadeauPret, prochainCadeau, ouvrirCadeau, RESERVES } from './regles/succes.js';
import { PROPRE, phaseSuivante, premierePhase, preparerMatin, cloturer, figerJournee, lireJournee, oublierJournee } from './regles/journee.js';
import { COUPS, coupDuJour, ouvrirEnveloppe } from './regles/tombola.js';
import { creerPate, tirer, relacher, resultatPate, SENSIBLE } from './regles/pate.js';
import { PARFAITE, etatCuisson } from './regles/cuisson.js';
import { $, euros, etoiles, noteFr, INGREDIENTS, TEL, toast, voile, ticket, ETAPES, avisHtml, POSTES, pastilles, COLIS, MOYENS } from './ui/ecrans.js';
import { RESAS, CHAUD, quand, contenu, prime, enAttente, comptees, chaud } from './regles/reservation.js';
import { SIGNATURE, MIN, MAX, LONG, TOUS, IDEES, accords, prixSignature, nettoyerNom, signatureOuverte, creerSignature, installerSignature } from './regles/signature.js';
import { ouvrirReserveScene, montrerBoites, animerReserve, fermerReserveScene } from './scene/reserve.js';
import { surveiller, appliquer, retour } from './ui/maj.js';
import { surRetour, partir as changerPage } from './ui/retour.js';
import { VERSION } from './version.js';
import { ICONES, ICONES_AIDES } from './ui/icones.js';
import { suivre } from './ui/gestes.js';
import { son, activer, reveiller, musique } from './ui/son.js';

let change = 0, attentes = []; let coffre; try { coffre = localStorage; } catch { /* navigation privée stricte */ }
let etat = charger(coffre); installerSignature(etat);
let phase = 'menu', pause = false, tic = () => {}, finGeste = () => {}, matin, service;
let prevenuSauvegarde = false;
const garder = () => { if (!sauver(coffre, etat) && !prevenuSauvegarde) { prevenuSauvegarde = true; toast('Sauvegarde impossible sur cet appareil', 'mal'); } };
// Ignore les appuis un court instant : un double appui ne doit jamais toucher ce qui vient d'apparaître.
const verrou = (ms = 350) => { change = performance.now() + ms; };
const reglerSon = () => { activer(etat.son); musique({ musique: etat.musique }); document.body.classList.toggle('muet', !etat.son); $('#muet').setAttribute('aria-label', etat.son ? 'Couper le son' : 'Remettre le son'); };
reglerSon();
// Photo de la journée en cours : à chaque étape, toutes les 3 s en service, et dès que l'app passe derrière.
let photoDans = 3, reprise = null;
function photo() {
  if (JOURNEE.includes(phase)) figerJournee(coffre, etat, { phase, matin, service });
  else if (phase === 'bilan' && dernierSoir) figerJournee(coffre, etat, { phase, matin: null, soir: soirGarde() });
}

const toile = M.init($('#jeu')), decor = construireDecor();
A.construireAteliers(); installer();
function installer(deco = etat.deco) { poserVehicule(etat, deco); A.equiper(etat.ameliorations); garer(etat.livreurs, etat.ameliorations.includes('sacs'), etat.ameliorations.includes('gps')); habiller(deco); }
// Les deux pizzaiolos, refaits seulement quand leur tenue change.
var chef, second, tenue;
function habiller(deco) {
  const micro = etat.ameliorations.includes('oreillette'), t = `${deco.choix.tablier}/${deco.choix.tete}/${deco.choix.assoc}/${micro}`; if (t === tenue) return; tenue = t;
  const place = second?.position.clone(), vu = second?.visible ?? false; if (chef) { M.detruire(chef); M.detruire(second); }
  chef = pizzaiolo(deco.choix); chef.position.set(-4, 0, .25); second = creerAssocie(deco.choix, undefined, micro); second.visible = vu; if (place) second.position.copy(place);
}
const panneau = $('#panneau');

// --- L'associé ---
const PLACES = { four: [2.2, .75, .9], pate: [-2.6, .43, -.2], telephone: [2.35, 1.35, .25] };
let bulleReste = 0, bavard = 12;
const relais = () => phase === 'service' && !!service?.relais;
const CHEF = [-4, 0, .25], CHEF_FOUR = [2.2, 0, .75];
const placeDe = () => relais() ? [CHEF[0], CHEF[2], 0] : PLACES[etat.associe?.poste ?? 'four'];
function poserAssocie() { second.visible = !!etat.associe; const [x, z] = placeDe(); second.position.set(x, 0, z); }
function dire(sorte) { const t = PHRASES[sorte]; $('#bulle').textContent = t[Math.floor(Math.random() * t.length)]; bulleReste = 2.8; bavard = 12 + Math.random() * 10; }
// Le pizzaiolo a sa propre bulle : il réagit aux gaffes de son associé et aux siennes.
let chefReste = 0;
function direChef(sorte) { const t = PHRASES[sorte]; $('#bulle-chef').textContent = t[Math.floor(Math.random() * t.length)]; chefReste = 2.6; }
const gaffe = (poste, mot) => { dire(mot); reagir('associe', mot); apres(.7, () => { reagir('chef', 'desole'); direChef('chefFache'); }); };
function placerBulle(b, reste, x, y, z) { const p = reste > 0 && !pause ? M.ecran(x, y, z) : null; b.hidden = !p; if (p) { const l = b.offsetWidth / 2 + 8; b.style.left = `${Math.max(l, Math.min(M.dimensions.l - l, p[0]))}px`; b.style.top = `${p[1]}px`; } }
function ecouter() {
  for (const e of service.evenements.splice(0)) {
    if (e.type === 'sortie') { montrerSortie(e.place, e.client, e.resultat); if (e.gaffe) gaffe('four', 'gaffeFour'); else { reagir('associe', 'sortie'); if (Math.random() < .4) dire('four'); } }
    else if (e.type === 'reservation') { fermerReserveScene(); if (choisi < 0) reposer(); e.resultat === 'bien' ? son.fanfare() : e.resultat === 'mal' ? son.rate() : son.caisse(); toast(`${e.nom} : ${{ bien: 'tout est là, bien chaud !', tiede: 'tout est là, mais un peu tiède.', mal: 'il manque des pizzas…' }[e.resultat]}${e.montant ? ` +${euros(e.montant)}` : ''}`, { bien: 'bien', tiede: '', mal: 'mal' }[e.resultat]); }
    else if (e.type === 'cuite') { if (service.relais || !postes(etat).includes('four')) son.minuteur(); }
    else if (e.type === 'repondeur') { son.touche(); toast('Le répondeur a pris une commande.'); }
    else if (e.type === 'cafe') { son.cafe(); toast('Un café pour patienter : +2 €'); }
    else if (e.type === 'bocal') { A.tinter(); apres(.5, son.cafe); apres(1.1, () => toast('Le bocal est plein : +10 € !', 'bien')); }
    else if (e.type === 'fidelite') apres(1.4, () => { son.caisse(); toast('Carte de fidélité pleine : +15 €', 'bien'); });
    else if (e.type === 'pate') { son.pose(); if (e.gaffe) gaffe('pate', 'gaffePate'); else if (Math.random() < .3) dire('pate'); }
    else if (e.type === 'livree') { son.caisse(); toast(`${LIVREURS[e.livreur].nom} a livré ! +${euros(e.resultat.vente)}${e.resultat.secouee ? ' (secouée…)' : ''}`, e.resultat.avis.note === 5 ? 'bien' : e.resultat.avis.note < 4 ? 'mal' : ''); }
    else if (e.type === 'retour') son.touche();
    else if (e.type === 'panne') { A.reglerFeu(.03); son.rate(); toast('Le four s’est éteint !', 'mal'); }
    else if (e.type === 'rallume') { A.reglerFeu(matin.chaleur * .85); son.super(); toast('Le feu est reparti !', 'bien'); }
    else if (e.type === 'tablee') { son.client(); toast(`La tablée arrive : trois ${RECETTES[service.imprevu.recette].nom} !`); }
    else if (e.type === 'influence') toast(e.bien ? 'Lila adore ! Ses abonnés arrivent.' : 'Lila a détesté… et ça se sait.', e.bien ? 'bien' : 'mal');
    else { son.touche(); reagir('associe', 'decroche'); e.gaffe ? gaffe('telephone', 'gaffeTelephone') : dire('telephone'); }
  }
}
function animerAssocie(dt, s) {
  bulleReste -= dt; chefReste -= dt; placerBulle($('#bulle-chef'), chefReste, chef.position.x, 3.5, chef.position.z);
  if (!second.visible) { $('#bulle').hidden = true; return; }
  const [x, z, angle] = placeDe(), dx = x - second.position.x, dz = z - second.position.z, d = Math.hypot(dx, dz), bras = second.userData.bras;
  if (d > .05) { const v = Math.min(d, dt * 4.5); second.position.x += dx / d * v; second.position.z += dz / d * v; second.position.y = Math.abs(Math.sin(s * 12)) * .12; second.rotation.set(0, Math.atan2(dx, dz), 0); bras.forEach((k, i) => { k.rotation.x = Math.sin(s * 12 + i * Math.PI) * .8; }); Object.values(second.userData.outils).forEach((o) => { o.visible = false; }); }
  else mimerAssocie(second, dt, s, { poste: relais() ? 'garniture' : etat.associe.poste, actif: phase === 'service', angle, sonne: !!service?.appel, brule: !!service?.four.some(Boolean) });
  placerBulle($('#bulle'), bulleReste, second.position.x, 2.75, second.position.z);
}
function rencontre() {
  engager(etat); garder(); poserAssocie(); son.super();
  voile(`<h2>Un inconnu en tablier</h2><div class="recit"><p>Il s’arrête devant le camion. Il goûte une part. Il ferme les yeux.</p><p>Il en reprend une. Puis quatre.</p><p>« Moi, c’est Mr.N. Je commence quand ? »</p></div>
    <h2>Mr.N, ton associé</h2><p>Il tient un poste à la fois. Change-le quand tu veux pendant le service. Plus il garde un poste, moins il fait de gaffes.</p>
    <ul class="postes-aide"><li>${POSTES.four[1]}<span><b>Four</b> : il sort les pizzas.</span></li><li>${POSTES.pate[1]}<span><b>Pâte</b> : il abaisse les pâtons, 1 € de plus par pizza.</span></li><li>${POSTES.telephone[1]}<span><b>Téléphone</b> : il décroche et fait patienter les clients.</span></li></ul>
    <button class="action large" data-a="jouer">Au boulot, à deux !</button>`);
}

// --- Le matin : où l'on est, l'imprévu et le défi ---
const recompense = (g) => typeof g === 'number' ? euros(g) : RESERVES.has(g) && !etat.deco.achats.includes(g) ? 'Surprise' : nomDeco(g);
const duMatin = () => etat.matin?.jour === etat.jour ? etat.matin : null;
// La grosse commande du matin : on l'accepte ou on la laisse.
function encartResa(q) {
  if (!q) return ''; const x = RESAS[q.qui];
  return `<div class="encart resa"><h3>Une réservation ${x.de}</h3><p>${x.mot}</p><p><b>${contenu(q.lots)}</b> à emporter ${quand(q.fin)}.</p>${etat.totaux.reservations ? '' : `<p>Sors-les toutes avant l’heure, mais pas trop tôt : une boîte reste chaude ${Math.round(CHAUD * (etat.ameliorations.includes('chauffe') ? 1.5 : 1))} secondes.</p>`}<b>Prime si tout est chaud : ${euros(prime(q.lots.length, rang(etat)))}, en plus du prix des pizzas</b>${q.etat === 'offre' ? '<div class="duo egal"><button data-a="resaNon">Pas aujourd’hui</button><button class="action" data-a="resaOui">Je prends !</button></div>' : `<p class="reponse">${q.etat === 'oui' ? 'C’est noté dans le carnet.' : 'Tu as décliné poliment.'}</p>`}</div>`;
}
function carteDuMatin() {
  if (preparerMatin(etat)) garder();
  const m = duMatin(), q = m.imprevu && IMPREVUS[m.imprevu], sp = m.special && SPECIALES[m.special];
  voile(`<h2>Jour ${etat.jour}</h2><p>${LIEUX[etat.lieu].nom}</p>${etat.sale ? '<div class="encart sale"><h3>La table est restée sale</h3><p>Aujourd’hui, chaque client au comptoir te retire une étoile. Nettoie bien ce soir !</p></div>' : ''}${sp ? `<div class="encart special"><h3>${sp.nom} !</h3><p>${sp.annonce}</p><b>À gagner : ${euros(sp.prime * rang(etat))}</b></div>` : ''}${q ? `<div class="encart imprevu"><h3>${q.nom}</h3><p>${q.annonce}</p></div>` : ''}${m.show === 'pret' ? `<div class="encart terrasse"><h3>Le Bofs show</h3><p>${etat.show.vu ? 'Des passants te regardent. Fais voler la pâte pour les attirer.' : 'Des passants te regardent. Et si tu leur montrais ce que tu sais faire avec de la pâte ?'}</p>${etat.show.record ? `<b>Ton record : ${etat.show.record} « Pile ! » sur ${PLEIN}</b>` : ''}<button class="action large" data-a="show">Faire le show</button></div>` : m.curieux ? `<div class="encart trophee"><h3>${nbSpect(m.curieux)} du Bofs show</h3><p>${promesse(m.curieux, pourboireShow())}</p></div>` : ''}${coupDuJour(etat) ? `<div class="encart trophee"><h3>Merci la tombola !</h3><p>${COUPS[coupDuJour(etat)].matin}</p></div>` : ''}${encartResa(m.resa)}<div class="encart"><h3>Défi du jour</h3><p>${texteDefi(m.defi)}</p><b>Récompense : ${euros(m.defi.gain)}</b></div>${peutRelayer(etat) ? `<div class="encart"><h3>Qui prend le four ?</h3><div class="duo egal choix"><button data-a="roleLui" aria-pressed="${!m.relais}">Lui</button><button data-a="roleMoi" aria-pressed="${!!m.relais}">Moi</button></div><p>${m.relais ? '<ol class="emploi"><li><i class="demo"></i>Enfourne la pizza qu’il a garnie.</li><li><i class="demo tourne"></i>Le côté près des flammes dore : touche la pizza pour la retourner.</li><li><i class="demo cuite"></i>Les deux bords verts : touche « Sortir ».</li><li><i class="demo feu"></i>Ajoute une bûche quand le feu faiblit.</li></ol>+3 € par pizza cuite régulièrement.' : 'Il reste au four, comme d’habitude.'}</p></div>` : ''}<button class="action large" data-a="allumer">${etat.ameliorations.includes('bruleur') ? 'Au boulot !' : 'Allumer le four'}</button>`);
}
// --- Le Bofs show : facultatif, certains matins seulement ---
function show() {
  service = null; vider(); A.ranger(true); montrerLivreurs(false); $('#bulle').hidden = $('#bulle-chef').hidden = true; M.vue('show'); ouvrirShow({ toile, chef, second: etat.associe ? second : null, surFin: finShow });
  if (etat.show.vu) commencerShow(); else voile('<h2>Le Bofs show</h2><p><b>Rattrape la pâte 8 fois pour remplir la place.</b> Mr.B suit ton doigt.</p><p>À chaque rattrapage, un spectateur arrive. Ils seront tes premiers clients du jour, patients et généreux.</p><p>Si la pâte tombe, le show s’arrête, mais tu gardes les spectateurs déjà venus.</p><button class="action large" data-a="lancerShow">En piste</button>');
}
const pourboireShow = () => euros(POURBOIRE(rang(etat))), nbSpect = (n) => `${n} spectateur${n > 1 ? 's' : ''}`;
function finShow(n, face, piles) {
  const g = finirShow(etat, n, piles); if (!g) return actions.finShow(); garder(); verrou(600); 
  voile(`<h2>${g.gagne ? 'La place est pleine !' : face ? 'Sur la figure !' : 'La pâte est tombée'}</h2><p class="lot">${n} rattrapage${n > 1 ? 's' : ''} sur ${PLEIN}</p>${piles ? `<p>${piles === PLEIN ? 'Tous rattrapés en plein centre : un sans-faute !' : `Dont ${piles} « Pile ! », en plein centre${g.record ? '&nbsp;: ton&nbsp;record&nbsp;!' : ''}`}</p>` : ''}<div class="encart trophee">${g.curieux ? `<h3>${nbSpect(g.curieux)} conquis</h3><p>${promesse(g.curieux, pourboireShow())}</p>` : '<h3>Pas de spectateur aujourd’hui</h3><p>Reste bien sous la pâte dès le premier lancer.</p>'}</div><button class="action large" data-a="finShow">Préparer la journée</button>`);
}
// Remet les trophées mérités et les annonce.
function feter() { const n = decerner(etat); if (n.length) { son.super(); toast(`Trophée : ${TROPHEES[n[0]].nom}${n.length > 1 ? ` et ${n.length - 1} autre${n.length > 2 ? 's' : ''}` : ''}`, 'bien'); } return n.length; }
function trophees() {
  const caches = Object.keys(TROPHEES).filter((id) => secret(etat, id)).length, l = Object.entries(TROPHEES).filter(([id]) => !secret(etat, id)).map(([id, t]) => ({ id, t, v: progres(etat, id), eu: etat.trophees.includes(id) })).sort((a, b) => a.eu - b.eu || b.v / b.t.but - a.v / a.t.but);
  voile(`<h2>Trophées <small>${etat.trophees.length} sur ${l.length + caches}</small></h2><ul class="trophees">${l.map(({ t, v, eu }) => `<li class="${eu ? 'eu' : ''}"><div class="ligne"><b>${t.nom}</b><small>${recompense(t.gain)}</small></div><p>${t.texte}</p>${eu ? '<p class="fait">Gagné</p>' : `<div class="ligne"><span class="jauge verte"><i style="width:${v / t.but * 100}%"></i></span><small>${v.toLocaleString('fr-FR')} / ${t.but.toLocaleString('fr-FR')}</small></div>`}</li>`).join('')}${caches ? `<li><b>${caches > 1 ? `${caches} trophées secrets` : 'Un trophée secret'}</b><p>À toi de ${caches > 1 ? 'les' : 'le'} découvrir.</p></li>` : ''}</ul><button class="action large colle" data-a="fermer">Fermer</button>`);
}
const aujourdhui = () => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
function cadeau() {
  const c = ouvrirCadeau(etat, aujourdhui()); if (!c) return commencer('menu');
  garder(); son.super(); commencer('menu'); const n = prochainCadeau(etat);
  voile(`<h2>Cadeau du jour</h2><p class="lot">${c.deco ? nomDeco(c.deco) : euros(c.euros)}</p><p>${c.deco ? 'À retrouver dans la boutique, rayon Déco.' : 'C’est dans la caisse.'}</p><div class="paliers" role="img" aria-label="Cadeau ${c.palier} sur 7">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<i class="${i <= c.palier ? 'eu' : ''}">${i}</i>`).join('')}</div><p>Demain : ${n.deco ? 'un accessoire qu’on ne peut pas acheter' : euros(n.euros)}. Si tu rates un jour, tu reprends où tu en étais.</p><button class="action large" data-a="fermer">Merci !</button>`);
}

// --- Commun ---
const HORS_PLACE = ['terrasse', 'descente'], JOURNEE = ['four', 'pate', 'service', 'nettoyage'], enCours = () => JOURNEE.includes(phase) || HORS_PLACE.includes(phase) || phase === 'show';
function hud() { $('#argent').textContent = euros(etat.argent + (service && phase === 'service' ? service.recette : 0)); $('#note').textContent = `${noteFr(moyenne(etat.avis))} ★`; }
function commencer(p) {
  M.changementDEcran();
  if (essai) { essai = null; installer(); }
  if ((p === 'menu' || p === 'boutique') && appliquer(p)) return; // une nouvelle version attendait
  if (phase === 'show') { fermerShow(); A.ranger(false); installer(); poserAssocie(); chef.position.set(...CHEF); garer(etat.livreurs, etat.ameliorations.includes('sacs'), etat.ameliorations.includes('gps')); } if (HORS_PLACE.includes(phase)) { fermerTerrasse(); fermerDescente(); A.ranger(false); installer(); poserAssocie(); } if (p !== 'service') { decorer(null); fermerReserveScene(); } verrou(); attentes = []; calmer(); A.table(false); chefReste = 0; finGeste(); finGeste = () => {}; tic = () => {}; phase = p; document.body.dataset.phase = p; document.body.classList.toggle('en-jeu', enCours()); voile(''); $('#tickets').innerHTML = ''; panneau.innerHTML = ''; $('#horloge').hidden = p !== 'service' && !HORS_PLACE.includes(p); ambiance(JOURNEE.includes(p) && duMatin()?.imprevu === 'pluie' ? 'pluie' : etat.deco.choix.ambiance);
  ({ menu, four, pate, service: ouvrir, nettoyage, bilan: soir, boutique, terrasse, descente, show })[p](); hud(); musique({ humeur: ['four', 'pate', 'nettoyage'].includes(p) ? 'atelier' : p === 'service' ? 'service' : HORS_PLACE.includes(p) || p === 'show' ? 'rush' : 'calme', sourd: false }); if (p === 'boutique') oublierJournee(coffre); else photo();
}
function suite() { const p = phaseSuivante(phase, etat.ameliorations); if (phase === 'service' && p === 'bilan') propre = 1; commencer(p); }
const consigne = (titre, texte, reste = '') => { panneau.innerHTML = `<div class="carte"><h2>${titre}</h2><p id="aide">${texte}</p>${reste}</div>`; };
const jauge = (id, debut, fin) => `<div class="cadran"><span class="zone" style="left:${debut}%;width:${fin - debut}%"></span><i id="${id}"></i></div>`;

// --- Accueil ---
// Le prochain camion, ou le prochain gros achat quand on les a tous.
function but() {
  const a = avancee(etat); if (a) return { nom: a.nom, u: a.u, mot: a.manque.length ? `Il manque ${a.manque.length > 1 ? `${a.manque.slice(0, -1).join(', ')} et ${a.manque.at(-1)}` : a.manque[0]}` : 'Il t’attend à la boutique !', pret: !a.manque.length };
  const l = Object.entries(ARTICLES).filter(([k]) => visible(etat, k) && !etat.ameliorations.includes(k)).sort((p, q) => p[1].prix - q[1].prix), x = (l.find(([, y]) => y.prix > etat.argent) ?? l.at(-1))?.[1]; if (!x) return null;
  return { nom: x.nom, u: Math.min(1, etat.argent / x.prix), mot: etat.argent < x.prix ? `Il manque ${euros(Math.ceil(x.prix - etat.argent))}` : 'À toi quand tu veux, à la boutique !', pret: etat.argent >= x.prix };
}
const montrerBut = (sorte) => { const b = but(); return b ? `<div class="but ${sorte}${b.pret ? ' pret' : ''}"><div class="ligne"><b>Objectif : ${b.nom}</b><span>${Math.floor(b.u * 100)} %</span></div><span class="jauge verte"><i style="width:${b.u * 100}%"></i></span>${sorte === 'court' && !b.pret ? '' : `<p>${b.mot}</p>`}</div>` : ''; };
function menu() {
  service = null; M.vue('menu'); A.montrer('rien'); A.reglerFeu(.4); vider(); poserAssocie();
  ['Josette', 'Kevin', 'Léa'].forEach((n, i) => { const c = accueillir(-i - 1, n); [c.x, c.z] = c.but; c.voie = 'file'; c.pose = true; });
  const debut = etat.jour === 1 && !etat.avis.length, encours = lireJournee(coffre, etat);
  if (encours) { panneau.innerHTML = `<div class="accueil"><button class="gros" data-a="continuer">Reprendre le jour ${encours.phase === 'bilan' ? encours.soir.jour : etat.jour}</button><button class="vite" data-a="rapide">Partie rapide</button><button class="seul" data-a="reglages">Réglages</button></div>`; return; }
  panneau.innerHTML = `<div class="accueil">${debut ? '' : montrerBut('court')}<button class="gros" data-a="jouer">${debut ? 'Allumer le four' : `Jour ${etat.jour}`}</button><button class="vite" data-a="rapide">Partie rapide</button>${debut ? '<button class="seul" data-a="reglages">Réglages</button>' : `${etat.jour > 1 && cadeauPret(etat, aujourdhui()) ? '<button class="cadeau" data-a="cadeau">Ouvrir le cadeau du jour</button>' : ''}<button data-a="boutique">Boutique</button><button data-a="trophees">Trophées</button>`}</div>`;
}
function reglages() {
  voile(`<h2>Réglages</h2><button class="large" data-a="son">Son : ${etat.son ? 'activé' : 'coupé'}</button><button class="large" data-a="musique" ${etat.son ? '' : 'disabled'}>Musique : ${etat.musique ? 'activée' : 'coupée'}</button>${etat.terrasse.jour ? `<h3>Lancer en terrasse</h3>${choixGeste()}` : ''}<button class="large" data-a="sauvegardes">Sauvegarde</button><button class="large" data-a="effacer">Recommencer à zéro</button><button class="large action" data-a="fermer">Fermer</button><p class="version">Version ${VERSION}</p>`);
}

// --- 1. Allumer le four ---
function four() {
  service = null; matin = { pates: 0, chaleur: .7 }; vider(); M.vue('four'); A.montrer('rien');
  let feu = 15, tenu = 0, temps = 0, fini = false;
  consigne('Allume le four', 'Souffle sur les braises et garde le feu dans le vert.', `${jauge('j-feu', 55, 82)}<div class="jauge verte"><i id="j-tenu"></i></div><button class="action large" data-a="souffler">Souffler</button>`);
  const souffler = () => { if (fini) return; feu = Math.min(100, feu + 13); son.feu(); };
  actions.souffler = souffler; finGeste = suivre(toile, { debut: souffler });
  tic = (dt) => {
    if (fini) return;
    temps += dt; feu = Math.max(0, feu - 24 * dt); A.reglerFeu(feu / 85); const bon = feu >= 55 && feu <= 82; if (bon) tenu += dt;
    $('#j-feu').style.left = `${feu}%`; $('#j-tenu').style.width = `${Math.min(100, tenu / 3 * 100)}%`; $('#aide').textContent = feu > 82 ? 'Trop fort, ça fume ! Laisse retomber.' : bon ? 'Parfait, tiens bon !' : 'Souffle sur les braises et garde le feu dans le vert.';
    if (tenu >= 3 || temps >= 25) { fini = true; matin.chaleur = tenu < 3 ? .7 : temps < 9 ? 1 : temps < 14 ? .9 : .8; A.reglerFeu(matin.chaleur * .85); son.super(); toast(matin.chaleur === 1 ? 'Four brûlant !' : matin.chaleur >= .8 ? 'Four bien chaud' : 'Four tiède, ça cuira lentement', matin.chaleur >= .9 ? 'bien' : ''); apres(1.3, suite); }
  };
}

// --- 2. Abaisser les pâtons ---
function pate() {
  matin.pates = 0;
  M.vue('table'); A.montrer('pate'); let tour = 0, marbre = etat.ameliorations.includes('rouleau'), p = creerPate(marbre), attend = false, bruit = 0, prevenue = 0; const vitesses = [1, 1.35, .8].sort(() => Math.random() - .5), AIDE = 'Abaisse le pâton sans te presser : frotte, et lâche quand il touche le cercle.';
  consigne('Abaisse les pâtons', AIDE, `<div class="jauge verte" aria-hidden="true"><i id="j-tension"></i></div><div class="ligne serree"><b id="tour">Série 1 sur 3</b><b id="stock">0 pâte prête</b></div><div class="duo egal"><button data-a="etaler">Abaisser</button><button data-a="cbon">C’est bon</button></div>`);
  A.reglerPate(p);
  const valider = () => {
    if (attend) return; attend = true; const x = resultatPate(p); matin.pates += x.nb; x.nb >= 5 ? son.super() : x.nb === 3 ? son.bof() : son.rate();
    toast({ parfaite: `Parfaite : ${x.nb} pâtes`, petite: 'Trop petite : 3 pâtes', trouée: 'Trop grande : 2 pâtes', déchirée: 'Déchirée ! 2 pâtes' }[x.nom], x.nb >= 5 ? 'bien' : x.nb === 2 ? 'mal' : ''); $('#stock').textContent = `${matin.pates} pâtes prêtes`;
    apres(p.dechiree ? 1.6 : 1.1, () => { if (++tour === 3) return suite(); p = creerPate(marbre); attend = false; A.reglerPate(p); $('#tour').textContent = `Série ${tour + 1} sur 3`; });
  };
  const etirer = (d) => { if (attend) return; tirer(p, d * vitesses[tour]); A.reglerPate(p); if (p.dechiree || p.r > 1.25) valider(); };
  finGeste = suivre(toile, { bouge(x, y, d) { etirer(d / Math.min(M.dimensions.l, 480) * .16); if (!attend && (bruit += d) > 90) { bruit = 0; son.frotte(); } }, fin() { if (p.r >= .7) valider(); } });
  actions.etaler = () => { etirer(.06); if (!attend) son.frotte(); }; actions.cbon = valider;
  tic = (dt) => {
    if (!attend) relacher(p, dt); const tendue = p.tension > SENSIBLE, j = $('#j-tension'); A.reglerPate(p);
    j.style.width = `${p.tension * 100}%`; j.style.background = p.tension > .8 ? 'var(--rouge)' : tendue ? '#f0a020' : '#5fae2e';
    const mot = p.dechiree ? 2 : tendue ? 1 : 0; if (mot !== prevenue) { prevenue = mot; $('#aide').textContent = p.dechiree ? 'Trop vite ! Laisse la pâte se détendre entre deux gestes.' : tendue ? 'Doucement, elle va craquer !' : AIDE; }
  };
}

// --- 3. Le service ---
let geste = 9;
const gens = new Map(); let boiteVue = false, choisi = null, garniture = [], prevenu = false, departs = 0, sonne = 0, defiFait = false, starVue = false;
function vider() { for (const c of gens.values()) { c.g.removeFromParent(); c.g.children[0].geometry.dispose(); } gens.clear(); }
function accueillir(id, nom) { const g = creerClient(nom), c = { ...F.arriver([...gens.values()]), g, id, but: F.place(Math.max(0, -id - 1)), etat: 'la', t: 0 }; g.position.set(c.x, 0, c.z); gens.set(id, c); return c; }
// Ce qui est planté sur la place, et que les clients contournent.
const plantes = () => [...(etat.ameliorations.includes('parasol') ? [{ x: 2.35, z: 2.5, r: .3 }] : []), ...(second.visible ? [{ x: second.position.x, z: second.position.z, r: .4 }] : [])];
function congedier(id, content) { const c = gens.get(id); if (!c) return; c.etat = content ? 'content' : 'fache'; c.t = 0; F.partir(c, content); }

function ouvrir() {
  service = reprise ?? S.creerService(etat, matin); choisi = null; garniture = []; prevenu = service.t > S.DUREE * .55; departs = service.partis; starVue = service.venus?.includes?.('Lila') ?? false; A.montrer('rien'); A.table(etat.sale); decorer(service.special?.id ?? null); A.reglerFeu(service.panne ? .03 : matin.chaleur * .85); M.vue('place');
  if (service.reserve && !service.reserve.fini) { ouvrirReserveScene(); montrerBoites(comptees(service)); }
  const d = duMatin()?.defi ?? null; defiFait = !d || d.but === 1 || valeurDefi(d, service) >= d.but;
  for (let i = 0; i < 6; i++) A.auFour(i, service.four[i]?.ingredients ?? null);
  if (!reprise && service.special) { son.super(); toast(`${SPECIALES[service.special.id].nom} !`, 'bien'); } else if (!reprise && service.relais && !etat.sale) toast('Tu prends le four !', 'bien'); else if (!reprise && service.curieux && !etat.sale) toast(`${nbSpect(service.curieux)} du show arrive${service.curieux > 1 ? 'nt' : ''} !`, 'bien'); else if (!reprise) toast(etat.sale ? 'Table sale : −1 étoile par client au comptoir !' : service.imprevu?.id === 'match' ? `Tout le monde veut la ${RECETTES[service.imprevu.recette].nom} !` : 'C’est ouvert !', etat.sale ? 'mal' : '');
  tic = (dt) => {
    S.avancer(service, dt); const s = service; if ((photoDans -= dt) <= 0) { photoDans = 3; photo(); } ecouter(); if (etat.associe && (bavard -= dt) <= 0) dire(s.commandes.length >= 4 || s.relais ? 'rush' : etat.associe.poste);
    for (const c of s.commandes) if (c.canal === 'comptoir' && !gens.has(c.id)) { accueillir(c.id, c.client); son.client(); if (c.special === 'influenceuse' && !starVue) { starVue = true; toast('Lila est là ! Sers-la vite et bien.'); } }
    if (!defiFait && valeurDefi(d, s) >= d.but) { defiFait = true; son.super(); toast('Défi réussi !', 'bien'); }
    let rang = 0; for (const c of s.commandes) { const g = gens.get(c.id); if (g) { g.but = F.place(rang++); g.agite = S.impatience(c); } }
    for (const [id, g] of gens) if (g.etat === 'la' && !s.commandes.some((c) => c.id === id)) congedier(id, false);
    if (s.partis > departs) { departs = s.partis; toast('Un client est parti…', 'mal'); son.rate(); }
    if (choisi && !S.trouver(s, choisi)) reposer(); animerReserve(dt);
    if (s.appel) { if ((sonne -= dt) <= 0) { sonne = 1.4; son.sonnerie(); } } else sonne = 0;
    if (s.t > S.DUREE * .55 && !prevenu) { prevenu = true; toast('C’est le coup de feu !', 'mal'); }
    s.four.forEach((p, i) => p && A.teinter(i, p.temps < PARFAITE ? p.temps / PARFAITE : p.temps <= s.cramee ? 1 : 1 + (p.temps - s.cramee) / 3));
    if (s.relais) A.reglerFeu(s.panne ? .03 : .15 + s.feu / 110);
    musique({ humeur: s.t > S.DUREE * .52 && s.t < S.DUREE * .84 ? 'rush' : 'service', sourd: !!s.panne });
    uiService(); if (s.fini) { toast(etat.ameliorations.includes('robot') ? 'Fin du service ! Le robot nettoie.' : 'Fin du service !', 'bien'); apres(1.2, suite); tic = () => {}; }
  };
}
function reposer() { choisi = null; garniture = []; A.montrer('rien'); M.vue('place'); }
// Chaque morceau ne change que s'il le doit : un appui en cours n'est jamais avalé par une mise à jour.
const morceaux = new Map();
function morceau(sel, html) { const e = $(sel); if (e && (morceaux.get(sel) !== html || !e.firstChild)) { morceaux.set(sel, html); e.innerHTML = html; } }
const suivies = new Map();
function etiqueter(e, etape) { if (e.dataset.etape === etape) return; e.dataset.etape = etape; e.querySelector('.etat').textContent = ETAPES[etape]; }
function uiTickets(s) {
  const zone = $('#tickets'), voulu = new Set(s.commandes.map((c) => `t${c.id}`)); if (s.appel) voulu.add('appel'); const resa = s.reserve && !s.reserve.fini; if (resa) voulu.add('resa');
  // Une commande finie reste un instant, le temps qu'on voie comment elle s'est terminée.
  for (const e of [...zone.children]) { const cle = e.dataset.cle; if (!cle || voulu.has(cle)) continue; const c = suivies.get(cle); suivies.delete(cle); if (!c?.fin) { e.remove(); continue; } delete e.dataset.cle; e.disabled = true; e.classList.remove('presse', 'choisi'); etiqueter(e, c.fin); setTimeout(() => e.remove(), 1300); }
  const ajouter = (cle, html) => { if (zone.querySelector(`[data-cle="${cle}"]`)) return; zone.insertAdjacentHTML('beforeend', html); zone.lastElementChild.dataset.cle = cle; };
  for (const c of s.commandes) { const cle = `t${c.id}`; ajouter(cle, ticket(c)); suivies.set(cle, c); const e = zone.querySelector(`[data-cle="${cle}"]`); e.classList.toggle('choisi', c.id === choisi); e.classList.toggle('au-four', c.auFour); e.disabled = c.auFour; etiqueter(e, S.etapeDe(s, c, c.id === choisi)); }
  if (resa) { ajouter('resa', `<button class="ticket resa" data-ticket="resa"><span class="etat"></span><span class="qui">${COLIS}<span>${RESAS[s.reserve.qui].nom}</span></span><b class="plat" id="resa-n"></b><span class="jauge"><i id="j-resa"></i></span></button>`); uiResa(s); }
  if (s.appel) ajouter('appel', `<button class="ticket appel" data-a="decrocher">${TEL}<b>Décrocher</b><span class="jauge"><i id="j-appel"></i></span></button>`);
}
// La réservation : combien de boîtes prêtes, combien de temps il reste.
function uiResa(s) {
  const q = s.reserve, e = $('[data-ticket=resa]'), reste = Math.max(0, q.fin - s.t), n = comptees(s), tot = q.pizzas.length, attente = enAttente(s).length, mot = n === tot ? 'Prête !' : `dans ${Math.ceil(reste)} s`, nb = `${n} sur ${tot}`;
  if (e.querySelector('.etat').textContent !== mot) e.querySelector('.etat').textContent = mot; if ($('#resa-n').textContent !== nb) $('#resa-n').textContent = nb;
  $('#j-resa').style.width = `${reste / q.fin * 100}%`; e.classList.toggle('choisi', choisi < 0 || q.vite); e.classList.toggle('presse', n < tot && reste < 25); e.disabled = !attente;
  e.classList.toggle('moment', attente > 0 && reste <= chaud(s) && reste >= 25);
}
function choisirResa() {
  const s = service; if (s.relais) { s.reserve.vite = !s.reserve.vite; son.touche(); return toast(s.reserve.vite ? 'Il garnit la réservation d’abord' : 'Il reprend la file des clients'); }
  const p = enAttente(s)[0]; if (p) choisir(p.id);
}
// Visible seulement quand une boîte attend : qui part ?
function uiLivraisons(s) {
  const n = s.boites.length, zone = $('#livraisons'); zone.hidden = !n; if (!n) return;
  morceau('#livraisons', `<b class="colis">${COLIS}<span id="nb-boites"></span></b>${etat.livreurs.map((id) => `<button data-livreur="${id}">${MOYENS[id]}<span>${LIVREURS[id].nom}<small id="etat-${id}"></small></span></button>`).join('')}`);
  $('#nb-boites').textContent = n; zone.setAttribute('aria-label', `${n} boîte${n > 1 ? 's' : ''} à livrer, ${s.charge} au plus par livreur`);
  for (const id of etat.livreurs) { const k = s.livreurs[id].course, b = zone.querySelector(`[data-livreur="${id}"]`), m = $(`#etat-${id}`), mot = k ? `dans ${Math.ceil(k.fin - k.t)} s` : `${Math.round(LIVREURS[id].aller * s.trajet)} s`; b.disabled = !!k; if (m.textContent !== mot) m.textContent = mot; }
}
// La jauge du four s'allonge quand la zone verte dépasse sa taille habituelle.
const echelle = (s) => Math.max(16, s.cramee + 2);
function uiService() {
  const s = service;
  if (!$('#fours')) { morceaux.clear(); panneau.innerHTML = `<p id="suivi" role="status" hidden></p>${s.relais ? '<p id="guide" role="status"></p>' : ''}<div id="livraisons" hidden></div><button id="panne" class="danger" data-a="rallumer" hidden></button><p id="four-plein" role="status" hidden>Four plein : sors une pizza !</p>${s.relais ? `<div class="ligne feu"><b id="mot-feu">Feu</b><span class="cadran"><span class="zone" style="left:${FEU.bas}%;width:${FEU.haut - FEU.bas}%"></span><i id="j-feu-s"></i></span><button data-a="buche">Bûche</button></div>` : ''}<div class="fours${s.four.length > 3 ? ' petits' : ''}" id="fours">${s.four.map((_, i) => `<div id="place-${i}"></div>`).join('')}</div><div class="ligne patons"><b id="patons"></b><button data-a="petrir" id="petrir"></button>${s.associe && !s.relais ? `<div class="postes" role="group" aria-label="Poste de Mr.N">${Object.entries(POSTES).map(([id, p]) => `<button data-poste="${id}" aria-label="Mr.N : ${p[0]}">${p[1]}<small>${p[0]}</small></button>`).join('')}</div>` : ''}</div><div id="bas"></div>`; }
  uiTickets(s);
  uiLivraisons(s);
  const plein = !s.four.includes(null); $('#fours').classList.toggle('plein', plein); $('#four-plein').hidden = !plein || !!s.panne; $('#panne').hidden = !s.panne; $('#fours').classList.toggle('eteint', !!s.panne); if (s.panne) morceau('#panne', `Rallume le four ! Souffle ${s.panne} fois`);
  s.four.forEach((p, i) => morceau(`#place-${i}`, p && s.relais ? `<div class="place pleine chef" data-pizza="${p.id}"><button class="disque" data-tourner="${i}" aria-label="Retourner la pizza"><i></i><i></i></button><b id="mot-${i}">Ça cuit…</b><button class="sortir" data-sortir="${i}">Sortir</button><span class="num">${i + 1}</span></div>` : p ? `<button class="place pleine" data-sortir="${i}" data-pizza="${p.id}"><i class="vue" aria-hidden="true"></i><b id="mot-${i}">Ça cuit…</b>${jauge(`four-${i}`, 100 * PARFAITE / echelle(s), 100 * s.cramee / echelle(s))}</button>` : `<div class="place">${s.four.length > 3 ? 'Libre' : 'Four libre'}</div>`));
  const volonte = s.aides.includes('patons'); $('#petrir').hidden = volonte;
  $('#patons').textContent = volonte ? 'Pâtes à volonté' : `${s.pates} pâte${s.pates > 1 ? 's prêtes' : ' prête'}`; $('#petrir').disabled = s.petrin > 0; morceau('#petrir', s.petrin > 0 ? (s.associe ? '…' : 'Abaissage…') : s.associe ? 'Abaisser' : 'Abaisser des pâtons');
  if (s.relais) { uiRelais(s); return; }
  s.four.forEach((p, i) => { const v = p && $(`#place-${i} .vue`); if (v) montrerPizza(v, p.ingredients, p.temps, s.cramee); });
  if (s.associe) for (const b of panneau.querySelectorAll('[data-poste]')) b.setAttribute('aria-pressed', postes(etat).includes(b.dataset.poste));
  const c = choisi ? S.trouver(s, choisi) : null, aFaire = s.commandes.filter((x) => !x.auFour).length;
  if (c) {
    const r = S.RECETTES[c.recette], dispo = [...new Set([...S.carte(etat), c.recette].flatMap((x) => S.RECETTES[x].ingredients))];
    morceau('#bas', `<div class="carte" data-pour="${c.id}"><h2>${r.nom}${c.id < 0 ? ` <small>pour ${RESAS[s.reserve.qui].nom.replace(/^L/, 'l')}</small>` : ''}</h2><p id="aide">${r.ingredients.map((i) => INGREDIENTS[i][0]).join(', ')}</p>
      <div class="garnitures${dispo.length > 10 ? ' dense' : dispo.length > 6 ? ' serre' : ''}">${dispo.map((i) => `<button data-ing="${i}">${INGREDIENTS[i][1]}<span>${INGREDIENTS[i][0]}</span></button>`).join('')}</div>
      <div class="duo"><button data-a="reposer">Retour</button><button class="action" data-a="enfourner"></button></div></div>`);
    for (const b of panneau.querySelectorAll('[data-ing]')) { const mis = garniture.includes(b.dataset.ing); b.setAttribute('aria-pressed', mis); b.classList.toggle('voulu', !mis && s.aides.includes('antiseche') && r.ingredients.includes(b.dataset.ing)); }
    const go = panneau.querySelector('[data-a=enfourner]'), mot = !s.pates ? 'Plus de pâte' : plein ? 'Four plein !' : 'Au four !'; go.disabled = !garniture.length || !s.pates; go.classList.toggle('bloque', plein && !!s.pates); if (go.textContent !== mot) go.textContent = mot;
  } else morceau('#bas', `<div class="carte fine"><p>${aFaire ? `<b>${aFaire} commande${aFaire > 1 ? 's' : ''} à faire.</b> Touche${aFaire > 1 ? '-en une' : '-la'} en haut.` : s.commandes.length ? (s.associe && postes(etat).includes('four') ? 'Mr.N surveille le four.' : s.commandes.some((x) => !x.etape) ? 'Surveille le four : sors la pizza dans le vert.' : 'Les livreurs s’occupent du reste.') : 'Pas de client pour l’instant…'}</p>${ligneDefi(s)}</div>`);
  uiCommun(s);
  s.four.forEach((p, i) => { if (!p) return; $(`#four-${i}`).style.left = `${Math.min(98, p.temps / echelle(s) * 100)}%`; const e = etatCuisson(p.temps, s.cramee), m = $(`#mot-${i}`), mot = { crue: 'Ça cuit…', parfaite: 'Sortir !', cramee: 'Ça brûle !' }[e]; if (m.textContent !== mot) { m.textContent = mot; m.parentElement.dataset.cuisson = e; } });
  uiFin(s);
}
function uiCommun(s) {
  const mot = suivi(s), v = $('#suivi'); v.hidden = !mot; if (v.textContent !== mot) v.textContent = mot;
  for (const c of s.commandes) { const j = document.querySelector(`[data-patience="${c.id}"]`), r = 1 - c.attente / c.patience; if (j) { j.style.width = `${r * 100}%`; j.style.background = r < .3 ? 'var(--rouge)' : r < .6 ? '#f0a020' : '#5fae2e'; j.closest('.ticket').classList.toggle('presse', S.impatience(c) > .15); } }
  if (s.appel) $('#j-appel').style.width = `${s.appel.reste / s.sonnerie * 100}%`;
}
function uiFin(s) { $('#horloge i').style.width = `${Math.min(100, s.t / S.DUREE * 100)}%`; hud(); }
// Le chef au four : le feu, les deux moitiés de chaque pizza, et celles qu'il te tend.
const CUIT = (t, cramee) => t > cramee ? '#3a2416' : t >= PARFAITE ? '#5fae2e' : t >= PARFAITE * .6 ? '#e0a04a' : '#d9d4e8';
// La pizza telle qu'elle est : sa recette, dorée ou brûlée selon la cuisson.
function montrerPizza(e, ingredients, t, cramee) {
  const d = t > cramee ? 2 : t >= PARFAITE * .6 ? 1 : 0, cle = `${ingredients.join()}|${d}`;
  if (e.dataset.vue !== cle) { e.dataset.vue = cle; e.style.backgroundImage = `url(${A.portrait(ingredients, d)})`; e.classList.toggle('brulee', d === 2); }
}
function uiRelais(s) {
  $('#j-feu-s').style.left = `${Math.min(98, s.feu)}%`; const mot = s.feu > FEU.haut ? 'Feu trop fort' : s.feu < FEU.bas ? 'Feu faible' : 'Feu parfait'; if ($('#mot-feu').textContent !== mot) $('#mot-feu').textContent = mot;
  s.four.forEach((p, i) => {
    if (!p) return; const [gauche, droite] = $(`#place-${i}`).querySelectorAll('i'), devant = p.faces[p.devant], fond = p.faces[1 - p.devant];
    for (const [moitie, t] of [[gauche, fond], [droite, devant]]) { montrerPizza(moitie, p.ingredients, t, s.cramee); moitie.style.borderColor = CUIT(t, s.cramee); }
    const e = etatPizza(p, s.cramee), m = $(`#mot-${i}`), texte = { crue: 'Attends', tourne: 'Retourne !', parfaite: 'Cuite !', cramee: 'Ça brûle !' }[e];
    if (m.textContent !== texte) m.textContent = texte; m.parentElement.dataset.cuisson = e;
  });
  const l = s.pretes.map((p) => `<button data-prete="${p.id}">${S.RECETTES[p.recette].nom}<small>Enfourner</small></button>`).join('');
  morceau('#bas', `<div class="carte fine"><div class="pretes">${l || `<p>${s.pates ? 'Il prépare la suite…' : 'Plus de pâte : abaisse des pâtons !'}</p>`}</div>${ligneDefi(s)}</div>`);
  uiCommun(s);
  const c = conseil(s), g = $('#guide'); if (g.textContent !== c.texte) g.textContent = c.texte; g.classList.toggle('agir', !!c.cible);
  const [quoi, n] = c.cible ?? [], vise = quoi && $({ sortir: `#place-${n} .sortir`, tourner: `#place-${n} .disque`, buche: '[data-a=buche]', enfourner: `[data-prete="${n}"]`, abaisser: '#petrir' }[quoi]);
  for (const b of document.querySelectorAll('.vise')) if (b !== vise) b.classList.remove('vise'); vise?.classList.add('vise');
  uiFin(s);
}
function ligneDefi(s) { const d = duMatin()?.defi; if (!d) return ''; const v = valeurDefi(d, s); return `<p class="defi${d.but > 1 && v >= d.but ? ' fait' : ''}">Défi : ${texteDefi(d)}${d.but > 1 ? ` (${v}/${d.but})` : ''}</p>`; }
function choisir(id) { if (service.relais) return toast('C’est lui qui garnit. Toi, au four !'); if (id === choisi) return; choisi = id; garniture = []; M.vue('garniture'); A.montrer('garniture'); A.pizzaNeuve(); garniture = dejaPose(service, RECETTES[S.trouver(service, id).recette].ingredients); garniture.forEach(A.garnir); son.touche(); }
function ingredient(i) { if (garniture.includes(i)) { garniture = garniture.filter((x) => x !== i); A.degarnir(i); son.touche(); } else { garniture.push(i); A.garnir(i); son.pose(); } }
function sortirPizza(i) {
  const p = service.four[i], r = S.sortir(service, i); if (r) { montrerSortie(i, p.id, r); if (r.cuisson === 'cramee' || r.erreurs) { reagir('chef', 'honte'); direChef('chefHonte'); } else if (r.avis?.note === 5) reagir('chef', 'joie'); }
}
const aCote = (r) => { const l = [r.dessert && 'tiramisu', r.glace && 'glace', r.soda && 'soda'].filter(Boolean); return l.length ? `, ${l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)}` : l[0]} compris${l.join() === 'glace' ? 'e' : ''}` : ''; };
function montrerSortie(i, idClient, r) {
  A.auFour(i, null);
  if (r.resa) { montrerBoites(r.pretes); if (!r.bonne) { son.rate(); return toast(`${r.erreurs ? 'Mauvaise garniture' : r.cuisson === 'cramee' ? 'Cramée' : 'Pas assez cuite'} : à refaire pour la réservation`, 'mal'); } son.pose(); return toast(r.pretes === r.total ? 'Réservation prête !' : `En boîte : ${r.pretes} sur ${r.total}`, 'bien'); }
  const sauve = r.pelle ? 'Rattrapée à la grande pelle !' : r.oubli ? `${INGREDIENTS[r.oubli][0]} : l’oubli est rattrapé grâce aux bacs !` : '';
  if (r.prete) { son.pose(); if (sauve) { boiteVue = true; return toast(sauve, 'bien'); } if (!boiteVue) { boiteVue = true; toast('En boîte ! Choisis qui livre.', 'bien'); } return; }
  if (r.perdue) { son.rate(); return toast('Le client est parti. Pizza perdue.', 'mal'); }
  congedier(idClient, r.avis.note >= 4); r.avis.note === 5 ? son.super() : son.bof(); son.caisse();
  if (sauve) return toast(`${sauve} +${euros(r.vente)}`, 'bien');
  const quoi = r.erreurs ? 'Mauvaise garniture' : { crue: 'Pas assez cuite', parfaite: r.avis.note === 5 ? 'Parfaite !' : 'Bien cuite', cramee: 'Cramée' }[r.cuisson]; toast(`${quoi} +${euros(r.vente)}${aCote(r)}`, r.avis.note === 5 ? 'bien' : r.avis.note < 4 ? 'mal' : '');
}

// --- 4. Le ménage ---
let propre = 1;
function nettoyage() {
  M.vue('table'); vider(); A.table(false); A.salir(9); let gomme = 0, avant = null;
  const inspecteur = service?.imprevu?.id === 'hygiene';
  consigne('Nettoie pour demain', `Frotte les taches avant de fermer.${inspecteur ? ' L’inspecteur passe ce soir : prime si c’est propre, amende sinon !' : ''}`, `<div class="jauge verte seuil"><i id="j-propre"></i><u></u></div><p id="enjeu"></p><button class="large" data-a="assez" id="assez"></button>`);
  // L'enjeu est écrit en toutes lettres, et bascule dès que la table est assez propre.
  const enjeu = () => { const bon = A.proprete() >= PROPRE; if (bon === avant) return; if (bon && avant === false) son.super(); avant = bon; $('#enjeu').className = bon ? 'bon' : 'mauvais'; $('#enjeu').innerHTML = bon ? '<b>Table propre</b>Demain, tes clients pourront te mettre 5 étoiles.' : '<b>Table encore sale</b>Demain, chaque client au comptoir te retirera une étoile.'; $('#assez').textContent = bon ? 'C’est propre, on ferme' : 'Fermer quand même : −1 étoile demain'; $('#assez').classList.toggle('action', bon); };
  enjeu();
  const terminer = () => { finGeste(); finGeste = () => {}; propre = A.proprete(); toast(propre >= PROPRE ? 'Ça brille !' : 'Table sale : −1 étoile demain', propre >= PROPRE ? 'bien' : 'mal'); actions.assez = () => {}; apres(1, suite); };
  actions.assez = terminer;
  const passer = (x, y, d = 0) => { const p = M.viser(x, y, A.HAUT); if (!p) return; if (A.frotter(p.x, p.z, d / Math.min(M.dimensions.l, 480) * 1.5)) son.pose(); if ((gomme += d) > 80) { gomme = 0; son.frotte(); } $('#j-propre').style.width = `${A.proprete() * 100}%`; enjeu(); if (A.proprete() === 1) terminer(); };
  finGeste = suivre(toile, { debut: passer, bouge: passer });
}

// --- 5. Le soir : la caisse et Glouglou ---
let duJour = [];
function soir() {
  if (reprise) { const { jour, b, ventes, avis } = reprise; duJour = avis ? etat.avis.slice(-avis) : []; A.montrer('rien'); M.vue('menu'); return afficherSoir(jour, b, { ventes }); }
  const s = service, jour = etat.jour, b = cloturer(etat, s, propre); if (lacherFrein(etat, jour)) b.descente = 'prete'; garder(); duJour = s.avis; service = null; A.montrer('rien'); M.vue('menu');
  afficherSoir(jour, b, s);
}
let dernierSoir;
function afficherSoir(jour, b, s) {
  dernierSoir = [jour, b, s]; photo(); const enquete = b.signalements ?? 0, m = moyenne(etat.avis);
  voile(`<h2>Jour ${jour} terminé</h2>${b.descente === 'prete' ? `<div class="encart descente"><h3>Le frein a lâché !</h3><p>${etat.descente.record ? 'Et c’est reparti ! Tout le quartier est aux fenêtres.' : 'Le camion part tout seul dans la pente… avec toi sur le toit !'}</p>${etat.descente.record ? `<b>Ton record : ${points(etat.descente.record)}</b>` : ''}<button class="action large" data-a="descente">Accroche-toi !</button></div>` : !b.descente && terrasseOuverte(etat, jour) ? `<div class="encart terrasse"><h3>La terrasse a encore faim !</h3><p>${etat.terrasse.jour ? 'Lance les dernières pizzas aux clients et ramasse les pourboires.' : 'Des clients s’attardent dehors. Le plus rapide, c’est de leur lancer les pizzas…'}</p>${etat.terrasse.record ? `<b>Ton record : ${points(etat.terrasse.record)}</b>` : ''}<button class="action large" data-a="terrasse">Lancer les pizzas</button></div>` : ''}${b.tombola && !b.tombola.ouverte ? `<div class="encart tombola"><h3>La tombola des commerçants</h3><p>Trois enveloppes, tu en gardes une. Il y a toujours un lot.</p><button class="action large" data-a="tombola">Choisir une enveloppe</button></div>` : ''}<table class="compte"><tr><td>${s.ventes} pizza${s.ventes > 1 ? 's' : ''} vendue${s.ventes > 1 ? 's' : ''}</td><td>${euros(b.recette)}</td></tr><tr><td>Ingrédients</td><td>−${euros(b.ingredients)}</td></tr><tr><td>Emplacement</td><td>−${euros(b.emplacement)}</td></tr>${(b.extras ?? []).map((x) => `<tr class="${x.montant < 0 ? 'moins' : 'plus'}"><td>${x.nom}</td><td>${x.montant < 0 ? '−' : '+'}${euros(Math.abs(x.montant))}</td></tr>`).join('')}<tr class="total"><td>${b.net >= 0 ? 'Bénéfice' : 'Perte'}</td><td>${euros(b.net)}</td></tr></table>
    ${montrerBut('soir')}${b.defi && !b.defi.reussi ? `<p class="rate">Défi raté : ${b.defi.texte}${b.defi.but > 1 ? ` (${b.defi.valeur}/${b.defi.but})` : ''}</p>` : ''}${b.critique ? `<div class="encart imprevu"><h3>L’inconnu était le critique</h3><p>Il t’a mis ${b.critique} étoile${b.critique > 1 ? 's' : ''}, et son avis compte cinq fois.</p></div>` : ''}${b.trophees?.length ? `<div class="encart trophee"><h3>${b.trophees.length > 1 ? `${b.trophees.length} trophées gagnés` : 'Trophée gagné'}</h3>${b.trophees.map((id) => `<p class="ligne"><b>${TROPHEES[id].nom}</b><span>${recompense(TROPHEES[id].gain)}</span></p>`).join('')}</div>` : ''}
    ${b.tampons !== undefined ? `<div class="encart"><h3>Carte de fidélité</h3><p>${b.tampons ? `${b.tampons} tampon${b.tampons > 1 ? 's' : ''} sur 10 : encore ${10 - b.tampons} pizza${b.tampons < 9 ? 's' : ''} pour gagner 15 €.` : 'Une nouvelle carte commence demain.'}</p><div class="tampons" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < b.tampons ? 'eu' : ''}"></i>`).join('')}</div></div>` : ''}
    ${b.resa ? `<div class="encart ${b.resa.resultat === 'mal' ? 'sale' : 'trophee'}"><h3>${b.resa.nom} : ${{ bien: 'réservation honorée !', tiede: 'livrée tiède', mal: 'commande incomplète' }[b.resa.resultat]}</h3><p>${b.resa.pretes} pizza${b.resa.pretes > 1 ? 's' : ''} sur ${b.resa.total}${b.resa.montant ? `, +${euros(b.resa.montant)}` : ''}${{ bien: '', tiede: '. Demi-prime : des boîtes ont trop attendu.', mal: '. Pas de prime cette fois.' }[b.resa.resultat]}</p></div>` : ''}
    ${b.special ? `<div class="encart special"><h3>${b.special.nom} : ${b.special.gagne ? 'gagné !' : 'raté'}</h3><p>${b.special.mot}</p>${b.special.tablier ? `<b>Un tablier rien que pour toi : « ${TOUTES.tablier.modeles[b.special.tablier].nom} ». Retrouve-le dans la boutique.</b>` : ''}</div>` : ''}
    ${b.sale ? '<div class="encart sale"><h3>Table laissée sale</h3><p>Demain, chaque client au comptoir te retirera une étoile.</p></div>' : ''}
    <h2 class="glou">Avis Glouglou <span>${noteFr(m)} ${m === null ? '' : etoiles(Math.round(m))}</span></h2>${duJour.some((a) => a.note < 5) ? '<p class="note">Réponds aux avis pour remonter ta moyenne : elle attire les clients et débloque les camions.</p>' : ''}${enquete ? `<p class="note">Deux faux avis se cachent ici. Il te reste ${enquete} signalement${enquete > 1 ? 's' : ''}.</p>` : ''}${duJour.length ? `<ul>${duJour.map((a, i) => [a, i]).sort((x, y) => b.signalements === undefined ? 0 : x[0].note - y[0].note).map(([a, i]) => avisHtml(a, i, enquete)).join('')}</ul>` : '<p>Aucun avis aujourd’hui.</p>'}<button class="action large colle" data-a="suite">Aller à la boutique</button>`, true); hud();
}

// --- La terrasse du soir : facultative, certains soirs seulement ---
const points = (n) => `${n.toLocaleString('fr-FR')} point${n > 1 ? 's' : ''}`;
const choixGeste = () => `<div class="duo egal choix" role="group" aria-label="Façon de lancer"><button data-geste="doigt" aria-pressed="${etat.terrasse.geste === 'doigt'}">Coup de doigt</button><button data-geste="fronde" aria-pressed="${etat.terrasse.geste === 'fronde'}">Lance-pierre</button></div><p class="note">${etat.terrasse.geste === 'doigt' ? 'Glisse la pizza d’un coup sec vers une table.' : 'Tire la pizza vers le bas, vise, et lâche.'}</p>`;
// Le véhicule seul, sans ses accessoires : tout le reste s'efface.
function quitterPlace() { vider(); A.ranger(true); poserVehicule({ ...etat, ameliorations: etat.ameliorations.filter((x) => x !== 'parasol') }, { ...etat.deco, objets: [] }); replier(['sol', 'tapis']); montrerLivreurs(false); $('#bulle').hidden = $('#bulle-chef').hidden = true; }
const surPoints = (n) => { $('#argent').textContent = points(n); }, garnitures = () => etat.carte.map((r) => RECETTES[r].ingredients);
function terrasse() {
  quitterPlace(); M.vue('terrasse');
  ouvrirTerrasse({ toile, chef, second: etat.associe ? second : null, vehicule: etat.vehicule, geste: etat.terrasse.geste, recettes: garnitures(), surPoints, surFin: finTerrasse });
  if (etat.terrasse.jour) apres(.6, () => lancerTerrasse(etat.terrasse.geste)); else presenter();
}
function presenter() { voile(`<h2>La terrasse a faim !</h2><p>45 secondes pour lancer des pizzas aux clients qui font signe. Plus c’est loin, plus ça paie. Gare à Doudou&nbsp;!</p><h3>Ta façon de lancer</h3>${choixGeste()}<button class="action large" data-a="lancer">C’est parti</button>`); }
function finTerrasse(n, st) {
  const [jour, b] = dernierSoir, g = encaisserTerrasse(etat, b, jour, n); if (!g) return commencerSoir(); garder(); figerSoir(); verrou(700); g.record && n ? son.fanfare() : son.super(); if (g.montant) son.caisse();
  const lignes = [['Clients servis', `${st.servis} sur ${st.lances} lancer${st.lances > 1 ? 's' : ''}`], ['Pile dans l’assiette', st.pile], ['Meilleure série', st.serie], ['Plus long lancer', st.loin ? `${st.loin.toFixed(1).replace('.', ',')} m` : '–'], ['Ricochets', st.ricochets], ['En pleine figure', st.nez], ['Mangées par Doudou', st.doudou]];
  voile(`<h2>${g.record && n ? 'Nouveau record !' : 'La terrasse est repue'}</h2><p class="lot">${points(n)}</p><p>Pourboires : <b>+${euros(g.montant)}</b></p><table class="compte">${lignes.map(([q, v]) => `<tr><td>${q}</td><td>${v}</td></tr>`).join('')}</table><button class="action large" data-a="finTerrasse">Retour à la caisse</button>`);
}
// --- « Le frein a lâché ! » : la surprise du soir, une fois par semaine environ ---
function descente() {
  quitterPlace(); M.vue('descente'); ouvrirDescente({ toile, chef, second: etat.associe ? second : null, vehicule: etat.vehicule, recettes: garnitures(), surPoints, surFin: finDescente });
  if (etat.descente.record) apres(.9, partir);
  else voile('<h2>Le frein a lâché !</h2><p><b>Le camion suit ton doigt.</b> Les pizzas partent toutes seules.</p><p>Frôle les clients pour les servir pile dans les mains. Explose poubelles, caisses et barrières. Évite seulement les voitures et la vache.</p><p>Plus tu sers de clients, plus on parle de toi aux Avis Glouglou.</p><button class="action large" data-a="lacher">Lâcher prise</button>');
}
function finDescente(n, st) {
  const g = encaisserDescente(etat, dernierSoir[1], n, st.servis); if (!g) return commencerSoir(); duJour = [...duJour, ...g.avis]; const gagnes = decerner(etat); garder(); figerSoir(); verrou(700); g.record && n || gagnes.length ? son.fanfare() : son.super(); if (g.montant) son.caisse();
  const lignes = [['Clients servis', st.servis], ['Pile dans les mains', st.pile], ['Trucs explosés', st.casses], ['Sauts', st.sauts], ['Meilleure série', st.serie], ['Gros chocs', st.chocs]];
  voile(`<h2>${g.record && n ? 'Nouveau record !' : 'Ouf, le camion est entier'}</h2><p class="lot">${points(n)}</p><p>Prime : <b>+${euros(g.montant)}</b></p>${g.avis.length ? `<div class="encart trophee"><h3>${g.avis.length} Avis Glouglou 5 étoiles</h3><p>«&nbsp;${g.avis[0].texte}&nbsp;»</p></div>` : ''}${gagnes.map((id) => `<div class="encart special"><h3>Trophée : ${TROPHEES[id].nom}</h3><p>Gagné : ${recompense(TROPHEES[id].gain)}${typeof TROPHEES[id].gain === 'number' ? '' : '. Retrouve ton prix dans la boutique, rayon Déco.'}</p></div>`).join('')}<table class="compte">${lignes.map(([q, v]) => `<tr><td>${q}</td><td>${v}</td></tr>`).join('')}</table><button class="action large" data-a="finTerrasse">Retour à la caisse</button>`);
}
// --- La tombola du soir : on choisit, on déchire, on gagne ---
const LOTS = { petit: ['Un petit lot !', 'C’est toujours ça de pris.'], beau: ['Un beau lot !', 'Le fleuriste est vert de jalousie.'], gros: ['LE GROS LOT !', 'Toute la rue applaudit. Même Tonio.'] };
function tombola() {
  if (!dernierSoir?.[1].tombola || dernierSoir[1].tombola.ouverte) return; verrou();
  voile(`<h2>Choisis une enveloppe</h2><p>Le fleuriste, la boulangère et le garagiste ont rempli chacun la leur.</p><div class="enveloppes">${['#ffc93a', '#f57fae', '#7ec8e3'].map((c, i) => `<button class="enveloppe" style="--c:${c}" data-enveloppe="${i}" aria-label="Enveloppe ${i + 1}"><i></i></button>`).join('')}</div>`);
}
function dechirer(c) {
  verrou(250); voile(`<h2>Déchire-la !</h2><p>Glisse ton doigt sur la bande, de gauche à droite.</p><div class="enveloppe grande" style="--c:${c}"><i></i><span class="bande"><b></b></span></div><button class="large" data-a="ouvrirLot">L’ouvrir d’un coup</button>`);
  const e = $('.enveloppe.grande'), bande = e.querySelector('.bande'); let u = 0, x0 = null, bruit = 0;
  suivre(e, { debut: (x) => { x0 = x; }, bouge: (x) => { if (x0 === null) return; const n = Math.min(1, Math.max(u, (x - x0) / (e.clientWidth * .62))); if (n - bruit > .1) { bruit = n; son.frotte(); } u = n; bande.style.setProperty('--u', u); if (u >= 1) { x0 = null; ouvrirLot(); } }, fin: () => { x0 = null; } });
}
function ouvrirLot() {
  const l = ouvrirEnveloppe(etat, dernierSoir[1]); if (!l) return; garder(); figerSoir(); verrou(600); hud(); l.sorte === 'gros' ? son.fanfare() : son.super(); if (l.montant) son.caisse();
  const [titre, mot] = l.sorte === 'coup' ? ['Un coup de pouce !', COUPS[l.coup].texte] : LOTS[l.sorte];
  voile(`<h2>${titre}</h2><p class="lot">${l.montant ? `+${euros(l.montant)}` : COUPS[l.coup].nom}</p><p>${mot}</p><button class="action large" data-a="finTerrasse">Retour à la caisse</button>`);
}
const figerSoir = () => figerJournee(coffre, etat, { phase: 'bilan', matin: null, soir: soirGarde() });
const soirGarde = () => ({ jour: dernierSoir[0], b: dernierSoir[1], ventes: dernierSoir[2].ventes, avis: duJour.length });
function commencerSoir() { reprise = soirGarde(); commencer('bilan'); reprise = null; }

// --- 6. La boutique ---
const CACHES = new Set([...Object.values(SPECIALES).map((x) => `tablier.${x.tablier}`), ...RESERVES]);
let onglet = 'carte', rubrique = 'peinture', essai = null;
const TOUTES = { ...Object.fromEntries(Object.entries(RUBRIQUES).map(([r, x]) => [r, x])), objets: { nom: 'Objets', modeles: OBJETS } };
const RAYONS = { carte: 'Pizzas', aides: 'Aides', materiel: 'Matériel', camion: 'Camion', deco: 'Déco' };
// Un point sur « Camion » : le prochain véhicule ou une embauche est à portée.
const aSaisir = () => (suivant(etat) && conditions(etat).every((c) => c.ok)) || (etat.associe && Object.entries(LIVREURS).some(([id, l]) => !etat.livreurs.includes(id) && livreurOuvert(etat, id) && etat.argent >= l.prix));
const onglets = () => { const point = aSaisir(); return `<div class="onglets" role="group" aria-label="Rayons">${Object.entries(RAYONS).map(([id, nom]) => `<button data-onglet="${id}" aria-pressed="${onglet === id}">${ICONES[id]}<span>${nom}</span>${id === 'camion' && point ? '<i class="point" role="img" aria-label="achat possible"></i>' : ''}</button>`).join('')}</div>`; };
function boutique() { A.montrer('rien'); onglet === 'deco' ? rayonDeco() : rayonner(); }
function changerOnglet(o) { if (essai) { essai = null; installer(); } onglet = o; $('#voile').innerHTML = ''; boutique(); }

const insecable = (x) => x.replace(/ ([:;!?%€])/g, '\u00a0$1');
const achat = (attr, ok, mot) => `<button ${attr} ${ok ? '' : 'disabled'}>${mot}</button>`;
const article = (nom, texte, bouton, { petit = '', image = '', classe = '' } = {}) => `<li class="article ${classe}">${image}<div><b>${nom}</b>${petit ? ` <small>${petit}</small>` : ''}${texte}</div>${bouton}</li>`;
const rayons = {
  carte() {
    const icones = (r) => r.ingredients.map((i) => `<span title="${INGREDIENTS[i][0]}">${INGREDIENTS[i][1]}</span>`).join('');
    const sues = Object.keys(RECETTES).filter((id) => connue(etat, id)), nouvelles = Object.entries(RECETTES).filter(([id]) => !connue(etat, id));
    const lignes = nouvelles.map(([id, r]) => article(r.nom, `<p class="ings">${icones(r)}</p>`, achat(`data-recette="${id}"`, etat.argent >= r.achat, euros(r.achat)), { petit: `vendue ${r.prix}\u00a0€` })), reste = lignes.slice(3);
    return `<h3>Ta carte du jour <small>${etat.carte.length} sur ${CARTE_MAX}</small></h3><p class="note">Touche une pizza pour la mettre ou la retirer. Garde-en au moins 3.</p>
    <div class="carte-jour">${sues.map((id) => `<button data-carte="${id}" aria-pressed="${etat.carte.includes(id)}"><b>${RECETTES[id].nom}</b><small>${RECETTES[id].prix} €</small></button>`).join('')}</div>${signatureOuverte(etat) ? carteSignature() : ''}
    ${lignes.length ? `<h3>Recettes à apprendre</h3><ul>${lignes.slice(0, 3).join('')}</ul>${reste.length ? `<details data-pli="recettes"><summary>${reste.length > 1 ? `Voir les ${reste.length} autres` : 'Voir la dernière'}</summary><ul>${reste.join('')}</ul></details>` : ''}` : ''}`;
  },
  aides() {
    const total = tauxTotal(etat.aides);
    return `<h3>Coups de main</h3><p class="note">${total ? `En ce moment, ils te coûtent <b>${total}\u00a0% de ta recette</b> chaque soir.` : 'Ils facilitent le service contre une part de ta recette du soir. Tu peux les jeter, puis les racheter.'}</p><ul class="aides">${Object.entries(AIDES).map(([id, a]) => { const eu = etat.aides.includes(id); return article(a.nom, `<p>${insecable(a.effet)}</p>`, eu ? `<button class="jeter" data-jeter="${id}">Jeter</button>` : achat(`data-aide="${id}"`, etat.argent >= a.prix, euros(a.prix)), { petit: `−${Math.round(a.taux * 100)}\u00a0%`, image: `<span class="moyen">${ICONES_AIDES[id]}</span>`, classe: eu ? 'actif' : '' }); }).join('')}</ul>`;
  },
  materiel() {
    const tout = Object.entries(ARTICLES).filter(([id]) => visible(etat, id)), ligne = ([id, a], eu) => article(a.nom, `<p>${insecable(a.effet)}</p>`, eu ? '' : achat(`data-acheter="${id}"`, etat.argent >= a.prix, euros(a.prix)));
    const eus = tout.filter(([id]) => etat.ameliorations.includes(id)), libres = tout.filter(([id]) => !etat.ameliorations.includes(id)), oui = libres.filter(([, a]) => etat.argent >= a.prix), non = libres.filter(([, a]) => etat.argent < a.prix);
    const bloc = (nom, l) => l.length ? `<h3>${nom}</h3><ul>${l.map((x) => ligne(x)).join('')}</ul>` : '';
    return `${bloc('Tu peux l’acheter', oui)}${bloc('Pour plus tard', non)}${libres.length ? '' : `<h3>Le matériel</h3><p class="note">${tout.length === Object.keys(ARTICLES).length ? 'Tu as tout.' : 'Tu as tout pour l’instant.'}</p>`}${eus.length ? `<details data-pli="installe"><summary>Déjà installé : ${eus.length}</summary><ul>${eus.map((x) => ligne(x, true)).join('')}</ul></details>` : ''}`;
  },
  camion() {
    const prochain = suivant(etat), cond = conditions(etat), acces = Object.entries(LIEUX).filter(([id]) => lieuOuvert(etat, id));
    const vehicule = `<h3>Ton véhicule</h3><ul>${article(VEHICULES[etat.vehicule].nom, '<p>Il est à toi.</p>', '')}${prochain ? article(VEHICULES[prochain].nom, `<p>${VEHICULES[prochain].effet}</p><ul class="cond">${cond.map((c) => `<li class="${c.ok ? 'ok' : ''}">${c.ok ? '✓' : '○'} ${c.texte}</li>`).join('')}</ul>`, achat('data-a="vehicule"', cond.every((c) => c.ok), 'Acheter')) : ''}</ul>`;
    const lieux = acces.length < 2 ? '' : `<h3>Où t’installer</h3><ul>${acces.map(([id, l]) => article(l.nom, `<p>${l.effet} Emplacement : ${euros(l.loyer)}.</p>`, achat(`data-lieu="${id}"`, etat.lieu !== id, etat.lieu === id ? 'Tu y es' : 'Y aller'))).join('')}</ul>`;
    const livreurs = Object.entries(LIVREURS).filter(([id]) => etat.livreurs.includes(id) || livreurOuvert(etat, id)).sort(([a], [b]) => etat.livreurs.includes(a) - etat.livreurs.includes(b));
    const equipe = etat.associe ? `<h3>L’équipe</h3><ul>${livreurs.map(([id, l]) => { const eu = etat.livreurs.includes(id); return article(`${l.nom}, ${l.moyen}`, `<p>${l.effet}</p>`, achat(`data-embaucher="${id}"`, !eu && etat.argent >= l.prix, eu ? 'Embauché' : euros(l.prix)), { image: `<span class="moyen">${MOYENS[id]}</span>` }); }).join('')}${article('Mr.N, ton associé', `<p class="niveaux">${Object.entries(POSTES).map(([id, p]) => `<span>${p[0]} ${pastilles(niveau(etat.associe.xp[id]))}</span>`).join('')}</p>`, '')}</ul>` : '';
    return vehicule + lieux + equipe;
  },
};
// Un rayon à la fois. Après un achat, on garde sa place et ce qui était déplié.
function rayonner() {
  M.vue('menu'); const avant = $('#voile .rayon'), haut = avant?.scrollTop ?? 0, plis = [...document.querySelectorAll('#voile details[open]')].map((d) => d.dataset.pli);
  voile(`<div class="ligne"><h2>Boutique</h2><b class="bourse">${euros(etat.argent)}</b></div>${onglets()}<div class="rayon">${rayons[onglet]()}</div><div class="duo"><button data-a="accueil">Accueil</button><button class="action" data-a="jouer">Ouvrir le jour ${etat.jour}</button></div>`, false, 'magasin');
  for (const p of plis) { const d = $(`#voile [data-pli=${p}]`); if (d) d.open = true; } $('#voile .rayon').scrollTop = haut;
}

// --- La pizza signature ---
let brouillon = null;
const carteSignature = () => { const x = etat.signature; return `<div class="encart signature"><h3>Ta pizza signature</h3>${x ? `<div class="ligne"><i class="photo" style="background-image:url(${A.portrait(x.ingredients, 1)})"></i><p><b>${x.nom}</b>${RECETTES[SIGNATURE].prix} €, ${etat.totaux.signatures} vendue${etat.totaux.signatures > 1 ? 's' : ''}</p><button data-a="signature">Modifier</button></div>` : '<p>Un camion pareil mérite une pizza que personne d’autre ne fait. Choisis ce qu’il y a dessus, et donne-lui un nom.</p><button class="action large" data-a="signature">Inventer ma pizza</button>'}</div>`; };
function ouvrirSignature() { if (!signatureOuverte(etat)) return; brouillon = etat.signature ? { nom: etat.signature.nom, ingredients: [...etat.signature.ingredients] } : { nom: '', ingredients: [] }; verrou(); $('#voile').innerHTML = ''; editerSignature(); }
const nomIng = (i) => INGREDIENTS[i][0].toLowerCase();
function etatSignature() {
  const { nom, ingredients: l } = brouillon, a = accords(l).slice(0, 3), propre = nettoyerNom(nom), go = $('[data-a=signer]');
  $('#accords').innerHTML = l.length < MIN ? `Encore ${MIN - l.length} ingrédient${MIN - l.length > 1 ? 's' : ''} au moins` : a.length ? a.map((p) => `Bel accord : ${p.map(nomIng).join(' et ')}, +2 €`).join('<br>') : 'Aucun accord connu. Audacieux.';
  $('#prix-signature').textContent = `${prixSignature(l)} €`; $('#compte-ing').textContent = `${l.length} sur ${MAX}`; go.disabled = l.length < MIN || !propre; go.textContent = l.length < MIN ? 'Ajoute des ingrédients' : !propre ? 'Donne-lui un nom' : 'Mettre à la carte';
}
function editerSignature() {
  const l = brouillon.ingredients; voile(`<div class="ligne"><h2>Ta pizza signature</h2><b class="bourse" id="prix-signature"></b></div><i class="photo grande-photo" style="background-image:url(${A.portrait(l, 1)})"></i><p id="accords" role="status"></p>
    <h3>Ce qu’il y a dessus <small id="compte-ing"></small></h3><div class="garnitures composer">${TOUS.map((i) => `<button data-signe="${i}" aria-pressed="${l.includes(i)}">${INGREDIENTS[i][1]}<span>${INGREDIENTS[i][0]}</span></button>`).join('')}</div>
    <h3>Son nom</h3><div class="ligne nommer"><input id="nom-signature" maxlength="${LONG}" autocomplete="off" enterkeyhint="done" placeholder="La…" aria-label="Nom de ta pizza" value="${nettoyerNom(brouillon.nom)}"><button data-a="idee">Une idée</button></div><button class="action large colle" data-a="signer"></button><button class="large" data-a="boutique">Annuler</button>`, true);
  $('#nom-signature').oninput = (e) => { brouillon.nom = e.target.value; etatSignature(); }; etatSignature();
}
function signerIngredient(i) { const l = brouillon.ingredients; if (l.includes(i)) brouillon.ingredients = l.filter((x) => x !== i); else if (l.length >= MAX) { son.bof(); return toast(`${MAX} ingrédients au plus : enlèves-en un.`, 'mal'); } else l.push(i); son.pose(); editerSignature(); }
function signer() {
  const neuve = !etat.signature; if (!creerSignature(etat, brouillon)) return; garder(); verrou(); son.fanfare(); $('#voile').innerHTML = ''; boutique(); hud();
  toast(etat.carte.includes(SIGNATURE) ? `${etat.signature.nom} est à la carte !` : `${etat.signature.nom} est prête : fais-lui une place sur ta carte.`, 'bien'); if (neuve) $('#voile .feuille')?.scrollTo(0, 0);
}

const gagnerPar = (cle) => { const id = tropheeDe(cle); return !id ? 'À gagner au septième cadeau du jour' : secret(etat, id) ? 'À gagner avec un trophée secret' : `À gagner : trophée «\u00a0${TROPHEES[id].nom}\u00a0»`; };
function rayonDeco() {
  if (rubrique === 'assoc' && !etat.associe) rubrique = 'peinture';
  vider(); M.vue(rubrique === 'tete' || rubrique === 'tablier' ? 'portrait' : rubrique === 'assoc' ? 'associe' : 'vitrine');
  const m = TOUTES[rubrique].modeles, pastille = (c) => { const t = [c].flat(); return `<i style="background:${t.length > 1 ? `linear-gradient(90deg,${t.map((k, i) => `${k} ${i / t.length * 100}% ${(i + 1) / t.length * 100}%`).join(',')})` : t[0]}"></i>`; };
  const choix = essai && essai.r === rubrique ? essai.id : null, x = choix && m[choix], manque = x ? x.prix - etat.argent : 0;
  voile(`${onglets()}<div class="rubriques">${Object.entries(TOUTES).filter(([r]) => r !== 'assoc' || etat.associe).map(([r, t]) => `<button data-rubrique="${r}" aria-pressed="${r === rubrique}">${t.nom}</button>`).join('')}</div>
    <div class="tuiles">${Object.entries(m).filter(([id]) => !CACHES.has(`${rubrique}.${id}`) || possede(etat, rubrique, id)).map(([id, t]) => { const eu = possede(etat, rubrique, id), mis = porte(etat.deco, rubrique, id); return `<button data-deco="${id}" class="${id === choix ? 'essai' : ''}${mis ? ' mis' : ''}" aria-pressed="${mis}">${pastille(t.c)}<b>${t.nom}</b><small>${mis ? 'En place' : eu ? 'À toi' : t.prix === Infinity ? 'À gagner' : euros(t.prix)}</small></button>`; }).join('')}</div>
    ${x && x.prix === Infinity ? `<p class="gagner">${gagnerPar(`${rubrique}.${choix}`)}</p>` : x ? `<button class="action large" data-a="payerDeco" ${manque > 0 ? 'disabled' : ''}>${manque > 0 ? `Il te manque ${euros(manque)}` : `Acheter : ${euros(x.prix)}`}</button>` : `<button class="action large" data-a="jouer">Ouvrir le jour ${etat.jour}</button>`}`, true, 'decor');
}
function toucherDeco(id) {
  if (possede(etat, rubrique, id)) { essai = null; mettre(etat, rubrique, id); garder(); installer(); son.pose(); }
  else { essai = { r: rubrique, id }; installer(essayer(etat.deco, rubrique, id)); son.touche(); }
  rayonDeco();
}

// --- Reprendre, sauvegarder ailleurs ---
function continuer() {
  const j = lireJournee(coffre, etat); if (!j) return commencer('menu');
  vider(); matin = j.matin; service = j.service; reprise = j.phase === 'bilan' ? j.soir : j.phase === 'service' ? j.service : null;
  commencer(j.phase); reprise = null; if (j.phase !== 'bilan') mettreEnPause('On reprend ?');
}
function changerPartie(nouvelle) { mettreDeCote(coffre, etat); oublierJournee(coffre); etat = { ...nouvelle, son: etat.son, musique: etat.musique }; installerSignature(etat); reglerSon(); garder(); installer(); commencer('menu'); }
function sauvegardes(message = '') {
  const vieille = ancienne(coffre);
  voile(`<h2>Sauvegarde</h2><p>Ta partie est gardée sur cet appareil à chaque instant. Pour changer de téléphone ou réinstaller, garde ce code dans un message ou une note.</p>
    <textarea id="code" readonly rows="3" aria-label="Code de sauvegarde">${exporter(etat)}</textarea><button class="large action" data-a="copier">Copier le code</button>
    <h2 class="espace">Restaurer</h2><textarea id="colle" rows="2" placeholder="Colle ton code ici" aria-label="Code à restaurer"></textarea><button class="large" data-a="restaurer">Restaurer ce code</button>
    ${vieille ? `<button class="large" data-a="retrouver">Retrouver ma partie d’avant (jour ${vieille.jour}, ${euros(vieille.argent)})</button>` : ''}<p id="retour" role="status">${message}</p><button class="large" data-a="reglages">Retour</button>`);
}

// --- Actions des boutons ---
let sur = 0, aJeter = null;
const actions = {
  resaOui: () => { etat.matin.resa.etat = 'oui'; garder(); son.super(); carteDuMatin(); }, resaNon: () => { etat.matin.resa.etat = 'non'; garder(); carteDuMatin(); },
  signature: () => ouvrirSignature(), idee: () => { brouillon.nom = IDEES[(IDEES.indexOf(brouillon.nom) + 1 + Math.floor(Math.random() * (IDEES.length - 1))) % IDEES.length]; editerSignature(); }, signer,
  roleLui: () => { delete etat.matin.relais; garder(); carteDuMatin(); }, roleMoi: () => { etat.matin.relais = true; garder(); carteDuMatin(); }, buche: () => { if (ajouterBuche(service)) son.feu(); },
  show: () => commencer('show'), lancerShow: () => { voile(''); commencerShow(); }, finShow: () => { commencer('menu'); carteDuMatin(); }, terrasse: () => commencer('terrasse'), descente: () => commencer('descente'), lacher: () => { voile(''); partir(); }, lancer: () => { voile(''); lancerTerrasse(etat.terrasse.geste); }, finTerrasse: commencerSoir, tombola, ouvrirLot,
  rapide: () => { garder(); changerPage('rapide.html'); },
  jouer: () => { if (doitArriver(etat)) { verrou(); rencontre(); } else if (etat.jour === 1) commencer('four'); else { if (essai) { essai = null; installer(); } verrou(); carteDuMatin(); } }, allumer: () => { const p = premierePhase(etat.ameliorations); if (p === 'pate') { service = null; matin = { pates: 0, chaleur: 1 }; vider(); A.reglerFeu(.85); } commencer(p); }, trophees, cadeau,
  rallumer: () => { son.feu(); raviver(service); }, boutique: () => commencer('boutique'), accueil: () => commencer('menu'), suite, reglages, fermer: () => { voile(''); }, reprendre: () => { pause = false; musique({ pause: false }); voile(''); },
  quitter: () => { photo(); pause = false; musique({ pause: false }); commencer('menu'); }, continuer, sauvegardes: () => sauvegardes(),
  copier: async () => { const z = $('#code'); try { await navigator.clipboard.writeText(z.value); $('#retour').textContent = 'Code copié.'; } catch { z.focus(); z.select(); $('#retour').textContent = document.execCommand?.('copy') ? 'Code copié.' : 'Code sélectionné : copie-le à la main.'; } },
  restaurer: () => { const n = importer($('#colle').value); if (!n) { $('#retour').textContent = 'Ce code n’est pas valide. Vérifie qu’il est complet.'; return; } changerPartie(n); toast(`Partie restaurée : jour ${n.jour}`, 'bien'); },
  retrouver: () => { const n = ancienne(coffre); if (n) { changerPartie(n); toast(`Partie retrouvée : jour ${n.jour}`, 'bien'); } }, son: () => { etat.son = !etat.son; reglerSon(); garder(); phase === 'menu' ? reglages() : menuPause(); }, musique: () => { etat.musique = !etat.musique; reglerSon(); garder(); phase === 'menu' ? reglages() : menuPause(); },
  effacer: (b) => { if (!sur) { sur = 1; verrou(800); b.textContent = 'Nouvelle partie ? Touche encore pour confirmer'; b.classList.add('danger'); return; } sur = 0; changerPartie(etatNeuf()); },
  decrocher: () => { if (S.decrocher(service)) son.touche(); }, petrir: () => { if (S.refairePate(service)) son.pose(); }, reposer: () => { reposer(); son.touche(); },
  enfourner: () => {
    if (!service.four.includes(null)) { son.rate(); const f = $('#fours'); f.classList.remove('secoue'); void f.offsetWidth; f.classList.add('secoue'); return toast('Four plein ! Sors d’abord une pizza.', 'mal'); }
    const g = [...garniture], i = S.enfourner(service, choisi, g); if (i >= 0) { A.auFour(i, g); son.four(); reposer(); } },
  payerDeco: () => { if (essai && acheterDeco(etat, essai.r, essai.id)) { const t = TOUTES[essai.r].modeles[essai.id]; essai = null; garder(); installer(); son.caisse(); son.super(); toast(`${t.nom} : à toi !`, 'bien'); verrou(); rayonDeco(); hud(); } },
  vehicule: () => { const avant = etat.vehicule; if (changerVehicule(etat)) { const trophees = decerner(etat); garder(); verrou(); celebrer(avant, trophees); } },
  enRoute: () => { if (!parade) return; parade.ui.fermer(); const n = parade.trophees; parade = null; glisser(0); montrerLivreurs(true); chef.position.y = second.position.y = 0; poserAssocie(); installer(); verrou(); boutique(); hud(); if (n.length) toast(`Trophée : ${TROPHEES[n[0]].nom}${n.length > 1 ? ` et ${n.length - 1} autre${n.length > 2 ? 's' : ''}` : ''}`, 'bien'); },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; reveiller(); const d = b.dataset;
  if (performance.now() < change) return; // double appui qui déborde sur l'écran suivant
  if (d.a !== 'effacer') sur = 0;
  if (aJeter && aJeter !== b) { aJeter.textContent = 'Jeter'; aJeter.classList.remove('sur'); aJeter = null; }
  if (d.a) { if (!['souffler', 'enfourner', 'etaler', 'rallumer'].includes(d.a)) son.touche(); actions[d.a]?.(b); }
  else if (d.ticket === 'resa') choisirResa(); else if (d.ticket) choisir(+d.ticket); else if (d.ing) ingredient(d.ing); else if (d.sortir) { geste = 0; sortirPizza(+d.sortir); }
  else if (d.tourner) { if (tourner(service, +d.tourner)) { geste = .5; son.pose(); } }
  else if (d.prete) { const g = service.pretes.find((p) => p.id === +d.prete)?.ingredients, i = S.enfournerPrete(service, +d.prete); if (i >= 0) { geste = 0; A.auFour(i, g); son.four(); } else { son.rate(); toast(service.pates ? 'Four plein ! Sors d’abord une pizza.' : 'Plus de pâte !', 'mal'); } } else if (d.livreur) { if (envoyer(service, d.livreur)) son.four(); }
  else if (d.geste) { etat.terrasse.geste = d.geste; garder(); son.touche(); phase === 'menu' ? reglages() : presenter(); }
  else if (d.enveloppe) { son.pose(); dechirer(b.style.getPropertyValue('--c')); }
  else if (d.onglet) changerOnglet(d.onglet);
  else if (d.rubrique) { if (essai) { essai = null; installer(); } rubrique = d.rubrique; const z = $('.rubriques').scrollLeft; rayonDeco(); $('.rubriques').scrollLeft = z; $('.tuiles').scrollTop = 0; }
  else if (d.deco) { const z = $('.rubriques').scrollLeft, t = $('.tuiles').scrollTop; toucherDeco(d.deco); $('.rubriques').scrollLeft = z; $('.tuiles').scrollTop = t; }
  else if (d.lieu) { if (sInstaller(etat, d.lieu)) { garder(); installer(); son.pose(); toast(LIEUX[d.lieu].nom, 'bien'); verrou(); boutique(); } }
  else if (d.signaler) { const a = duJour[+d.signaler], b = dernierSoir[1], v = signaler(etat, b, a); if (v === null) return; if (v) { duJour = duJour.filter((x) => x !== a); son.super(); toast('Faux avis supprimé !', 'bien'); feter(); } else { son.bof(); toast('Raté : cet avis est vrai.', 'mal'); } garder(); verrou(); afficherSoir(...dernierSoir); }
  else if (d.signe) signerIngredient(d.signe);
  else if (d.carte) { if (basculer(etat, d.carte)) { garder(); son.pose(); boutique(); } else { son.bof(); toast(etat.carte.includes(d.carte) ? 'Garde au moins 3 pizzas à la carte.' : 'Carte pleine : retire d’abord une pizza.', 'mal'); } }
  else if (d.recette) { if (apprendre(etat, d.recette)) { const n = feter(); garder(); installer(); son.caisse(); son.super(); if (!n) toast(`Recette apprise : ${RECETTES[d.recette].nom}${etat.carte.includes(d.recette) ? '' : '. Mets-la à ta carte !'}`, 'bien'); verrou(); boutique(); hud(); } }
  else if (d.embaucher) { if (embaucher(etat, d.embaucher)) { garder(); installer(); son.caisse(); son.super(); toast(`${LIVREURS[d.embaucher].nom} rejoint l’équipe !`, 'bien'); verrou(); boutique(); hud(); } }
  else if (d.poste) { if (changerPoste(service, d.poste)) { son.touche(); garder(); dire('poste'); } }
  else if (d.acheter) { if (acheter(etat, d.acheter)) { const n = feter(); garder(); installer(); son.caisse(); if (!n) toast(`${ARTICLES[d.acheter].nom} : installé !`, 'bien'); verrou(); boutique(); hud(); } }
  else if (d.aide) { if (prendreAide(etat, d.aide)) { garder(); son.caisse(); toast(`${AIDES[d.aide].nom} : c’est prêt pour demain`, 'bien'); verrou(); boutique(); hud(); } }
  else if (d.jeter) {
    if (aJeter !== b) { aJeter = b; b.textContent = 'Confirmer'; b.classList.add('sur'); verrou(500); son.touche(); return; }
    aJeter = null; if (jeterAide(etat, d.jeter)) { garder(); son.pose(); toast(`${AIDES[d.jeter].nom} : à la poubelle`); verrou(); boutique(); }
  }
  else if (d.reponse) { const a = duJour[+d.i]; if (d.reponse === 'geste' && etat.argent < GESTE) return toast('Pas assez en caisse.', 'mal'); const r = repondre(a, d.reponse, Math.random); if (r) { etat.argent = Math.max(0, etat.argent + r.argent); garder(); r.effet === 'pire' ? son.rate() : r.effet === 'mieux' ? son.super() : son.bof(); verrou(); afficherSoir(...dernierSoir); } }
});
$('#pause').onclick = () => { if (enCours()) mettreEnPause(); else if (phase === 'menu') reglages(); };
let titrePause = 'Pause';
function menuPause() { voile(`<h2>${titrePause}</h2><p>Les clients aussi font une pause.</p>${HORS_PLACE.includes(phase) || phase === 'show' ? '' : ligneDefi(service ?? { stats: { recettes: {} }, ventes: 0 })}<button class="action large" data-a="reprendre">Reprendre</button><button class="large" data-a="son">Son : ${etat.son ? 'activé' : 'coupé'}</button><button class="large" data-a="musique" ${etat.son ? '' : 'disabled'}>Musique : ${etat.musique ? 'activée' : 'coupée'}</button><button class="large" data-a="quitter">Quitter, je reprendrai plus tard</button>`); }
function mettreEnPause(titre = 'Pause') { if (pause || !enCours() || ((HORS_PLACE.includes(phase) || phase === 'show') && !$('#voile').hidden)) return; pause = true; titrePause = titre; musique({ pause: true }); menuPause(); }
// Le bouton retour du téléphone : pause en pleine partie, sinon on revient d'un écran. Rien n'est jamais perdu.
function revenir() {
  const v = $('#voile'), a = (n) => v.querySelector(`[data-a=${n}]`);
  if (performance.now() < change || parade) return true;
  if (pause) actions.reprendre();
  else if (enCours()) mettreEnPause();
  else if (phase === 'boutique') { if (a('signer')) toast('Touche « Annuler » pour laisser ta pizza'); else if (a('allumer')) boutique(); else commencer('menu'); }
  else if (phase === 'menu') { if (v.hidden) return false; if (a('copier')) reglages(); else if (a('fermer') || a('allumer')) voile(''); }
  return true;
}
surRetour(revenir, () => toast('Encore une fois pour quitter'));
$('#muet').onclick = () => { etat.son = !etat.son; reglerSon(); garder(); if (etat.son) son.pose(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { photo(); mettreEnPause(); musique({ pause: true }); } else if (!pause) musique({ pause: false }); });
addEventListener('pagehide', photo);
// Demande au navigateur de ne jamais effacer la partie pour faire de la place.
addEventListener('pointerup', () => navigator.storage?.persist?.().catch(() => {}), { once: true });

// --- La fête du nouveau véhicule ---
let parade = null;
function celebrer(avant, trophees) {
  // L'ancien est encore dans la scène : il s'en va, puis le nouveau arrive.
  voile(''); vider(); montrerLivreurs(false); A.montrer('rien'); M.vue('parade'); hud();
  parade = { t: 0, trophees, eu: {}, ui: ouvrirParade(VEHICULES[etat.vehicule].nom, AVANTAGES(etat.vehicule, !!etat.associe)) };
  son.caisse(); son.roulement();
  parade.ui.el.addEventListener('pointerdown', (e) => { if (parade && parade.t > .8 && parade.t < PARADE.bouton && !e.target.closest('button')) parade.t = PARADE.bouton; });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) parade.t = PARADE.fin;
}
function animerParade(dt) {
  const p = parade, t = p.t += dt, g = glissade(t), une = (cle, quand, f) => { if (t >= quand && !p.eu[cle]) { p.eu[cle] = true; f(); } };
  une('depart', .35, () => son.moteur());
  une('echange', PARADE.echange, () => { installer(); son.moteur(); });
  glisser(g.x, g.pique); if (!g.ancien) arrivee(t - PARADE.stop);
  // Le four du gros camion prend feu ; les sept fenêtres du palace s'allument.
  if (etat.vehicule === 'gros') une('feu', PARADE.stop + .35, () => son.feu()); if (etat.vehicule === 'luxe') for (let i = 0; i < 7; i++) une(`vitre${i}`, PARADE.stop + 1.05 + i * .157, () => { if (t < PARADE.fin) son.touche(); });
  une('arrive', PARADE.stop, () => { p.ui.voir('arrive'); p.ui.exploser(); son.klaxon(); son.fanfare(); navigator.vibrate?.([60, 40, 60, 40, 220]); });
  p.ui.el.querySelectorAll('li').forEach((li, i) => une(`li${i}`, PARADE.stop + .8 + i * .5, () => { li.classList.add('la'); son.pose(); }));
  une('bouton', PARADE.bouton, () => p.ui.voir('fini'));
  if (t > PARADE.stop && t < PARADE.fin && Math.random() < dt * 2.2) son.petard();
  p.ui.dessiner(dt, t);
}
// L'équipe attend sur le côté, puis saute de joie devant son nouveau camion.
function feterEquipe() {
  const t = parade.t, joie = t >= PARADE.stop; montrerLivreurs(false);
  [chef, second].forEach((o, i) => {
    o.position.set(i ? -.2 : -2, joie ? Math.abs(Math.sin((t - PARADE.stop) * 6.5 + i * 1.6)) * .55 : 0, i ? 1 : .7); o.rotation.y = joie ? Math.sin(t * 3 + i) * .25 : i ? .35 : -.1;
    if (joie) o.userData.bras?.forEach((b, k) => { b.rotation.set(0, 0, (k ? 1 : -1) * (2.4 + Math.sin(t * 13 + i) * .3)); });
  });
}

// --- Boucle ---
const apres = (sec, f) => { const p = phase; attentes.push({ sec, f: () => { if (phase === p) f(); } }); };
let temps = 0;
// Il tape du pied, regarde sa montre, croise les bras, puis fait signe. Des gestes lents : c'est son agacement qu'on doit lire.
const GESTES = [
  { corps: .25, penche: .05, bras: [[-1.45, .75], [-.1, .3]] },   // la montre
  { corps: .1, penche: -.03, bras: [[-1.15, .8], [-1.2, -.8]] },  // bras croisés
  { corps: .55, penche: .02, bras: [[-.15, -.3], [-2.75, .15]] }, // « hé ho ! »
  { corps: -.35, penche: 0, bras: [[-.45, -.75], [-.45, .75]] },  // mains sur les hanches
];
function impatient(c, dt, s) {
  const g = c.g, k = c.agite, duree = 2.6 - k * .9, n = Math.floor(s / duree + c.id * .37), e = GESTES[(n + c.id) % GESTES.length], d = 1 - Math.exp(-7 * dt), signe = e === GESTES[2] ? Math.sin(s * 6) * .22 : 0;
  g.position.y += (0 - g.position.y) * d; g.rotation.y += (e.corps - g.rotation.y) * d; g.rotation.z += (Math.sin(s * 1.3 + c.id) * .035 - g.rotation.z) * d; g.rotation.x += (e.penche - g.rotation.x) * d;
  g.userData.bras.forEach((b, i) => { b.rotation.x += (e.bras[i][0] - b.rotation.x) * d; b.rotation.z += (e.bras[i][1] + (i ? signe : 0) - b.rotation.z) * d; });
  g.userData.pieds[1].rotation.x = -Math.max(0, Math.sin(s * (7 + k * 4))) * (.3 + k * .15);
  c.colere ??= alerte(g); c.colere.visible = true; c.colere.scale.setScalar(.6 + k * .5 + Math.sin(s * 3.5) * .04);
}
M.boucle((dt) => {
  if (pause) return; temps += dt; const s = temps;
  const prets = attentes.filter((a) => (a.sec -= dt) <= 0); attentes = attentes.filter((a) => a.sec > 0); prets.forEach((a) => a.f());
  if (phase === 'show') { decor(dt, s); A.animer(dt, s); avancerShow(dt, s); return; }
  if (HORS_PLACE.includes(phase)) { decor(dt, s); phase === 'terrasse' ? avancerTerrasse(dt, s) : avancerDescente(dt, s); return; }
  tic(dt); if (parade) animerParade(dt); decor(dt, s); animerSpeciale(s); A.animer(dt, s); animerAssocie(dt, s); animerLivreurs(etat.livreurs, Object.fromEntries(etat.livreurs.map((id) => [id, service?.livreurs[id]?.course ?? null])), s);
  const travaille = phase === 'pate' || (phase === 'service' && choisi) || phase === 'nettoyage';
  const auFour = relais(); chef.position.set(...(auFour ? CHEF_FOUR : CHEF)); geste += dt;
  mimerChefAuFour(chef, dt, s, auFour, geste);
  if (!auFour) mimerChef(chef, dt, s, { travaille: !!travaille || service?.petrin > 0, libre: (phase === 'menu' || (phase === 'service' && !service?.panne)) && !travaille && !(service?.petrin > 0), ditOups: () => { son.pose(); direChef('chefOups'); if (second.visible) apres(.9, () => { bavard = 12; dire('moqueur'); }); } });
  if (parade) feterEquipe();
  for (const c of gens.values()) c.fige = c.etat === 'content' && c.t < .7;
  F.avancer([...gens.values()], dt, plantes());
  const danse = etat.ameliorations.includes('radio');
  for (const [id, c] of gens) {
    c.t += dt; const g = c.g, parti = c.etat !== 'la'; g.position.x = c.x; g.position.z = c.z;
    if (parti || !c.agite) { if (c.colere) c.colere.visible = false; if (g.rotation.x || g.rotation.z) { g.rotation.x = g.rotation.z = 0; g.userData.pieds[1].rotation.x = 0; g.userData.bras.forEach((b, i) => { b.rotation.set(0, 0, i ? .35 : -.35); }); } }
    if (parti && F.sorti(c)) { M.scene.remove(g); g.children[0].geometry.dispose(); gens.delete(id); continue; }
    if (c.fige) { g.position.y = Math.abs(Math.sin(c.t * 9)) * .5; g.rotation.y += dt * 9; continue; }
    if (!c.pose) { g.position.y = Math.abs(Math.sin(s * 11 + id)) * .1; g.rotation.y = Math.atan2(c.dx ?? 0, c.dz ?? 1); g.userData.bras.forEach((b, i) => { b.rotation.x = Math.sin(s * 11 + i * Math.PI) * .7; }); g.userData.pieds.forEach((b, i) => { b.rotation.x = Math.sin(s * 11 + i * Math.PI) * .5; }); }
    else if (c.agite > 0) impatient(c, dt, s);
    else { g.position.y = Math.abs(Math.sin(s * 2 + id * 1.7)) * .05; const but = 1.55 + Math.sin(s * .7 + id * 2.3) * .75; g.rotation.y += (but - g.rotation.y) * Math.min(1, dt * 6); g.userData.bras.forEach((b) => { b.rotation.x *= .9; }); g.userData.pieds.forEach((b) => { b.rotation.x *= .8; }); if (danse && !parti) { g.rotation.z = Math.sin(s * 5 + id) * .1; g.position.y += Math.abs(Math.sin(s * 5 + id)) * .07; } }
  }
});

if (location.hash === '#coulisses') window.coulisses = { ...coulisses, scene: M.scene, show: { ...coulissesShow, avancerShow }, descente: { ...coulissesDescente, avancerDescente } };
const revenu = retour(); commencer(revenu === 'boutique' ? 'boutique' : 'menu');
if (revenu) toast(`Jeu mis à jour : version ${VERSION}`, 'bien');
// Jamais pendant une journée ni devant la caisse du soir : la version attend le prochain passage à l'accueil ou à la boutique.
surveiller(() => phase === 'menu' ? $('#voile').hidden : phase === 'boutique' && !essai && !$('#voile').hidden && !$('#voile input, #voile textarea'), () => phase);
