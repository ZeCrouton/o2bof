// Tout ce qui change l'allure du jeu sans changer les règles.
// Une rubrique à choix unique garde un modèle gratuit ; les objets s'ajoutent librement.
const a = (nom, prix, c) => ({ nom, prix, c });
const G = Infinity; // ne s'achète pas : se gagne avec un trophée ou un cadeau
export const RUBRIQUES = {
  peinture: { nom: 'Peinture', modeles: { origine: a('D’origine', 0, '#e8343f'), creme: a('Crème', 120, '#f3e2bd'), turquoise: a('Turquoise', 150, '#27b3a7'), bonbon: a('Rose bonbon', 150, '#f57fae'), nuit: a('Bleu nuit', 220, '#2a3a7c'), lavande: a('Lavande', 220, '#9a7ae0'), citron: a('Jaune taxi', 260, '#ffc21f'), noir: a('Noir mat', 400, '#2b2833'), or: a('Plaqué or', 1500, '#e0a92e'), rosegold: a('Or rose', G, '#d98a7e') } },
  store: { nom: 'Store', modeles: { rouge: a('Trattoria', 0, ['#e8343f', '#fff6ea']), basilic: a('Basilic', 80, ['#3f9a34', '#fff6ea']), azur: a('Azur', 80, ['#2f86e0', '#fff6ea']), citron: a('Citron', 90, ['#ffc93a', '#fff6ea']), bonbon: a('Bonbon', 110, ['#f57fae', '#ffe3ee']), italie: a('Italie', 180, ['#2f8f3f', '#fff6ea', '#d9372b']), chic: a('Noir chic', 240, ['#2b2833', '#e9e2d3']), arcenciel: a('Arc-en-ciel', 420, ['#e8343f', '#ff9a3c', '#ffd23f', '#4fae3f', '#2f86e0', '#9a5ae0']), galaxie: a('Galaxie', G, ['#1c1748', '#5a3fc0', '#e65fb8', '#3a2a8a']) } },
  enseigne: { nom: 'Enseigne', modeles: { or: a('Lettres d’or', 0, ['#241a4d', '#ffc93a']), ardoise: a('Ardoise', 120, ['#2f3b38', '#f4f4ec']), bois: a('Bois gravé', 120, ['#a86f3c', '#3a2118']), rose: a('Néon rose', 200, ['#1d1233', '#ff5fb0']), vert: a('Néon vert', 200, ['#0f2320', '#5dffa0']), disco: a('Disco', 600, ['#3b1470', '#ffe45c']), arcade: a('Arcade', G, ['#0a0a18', '#39e6ff']) } },
  tablier: { nom: 'Tablier', modeles: { lin: a('Lin', 0, '#f1dfba'), noir: a('Noir', 60, '#2b2833'), rouge: a('Rouge', 60, '#d9372b'), basilic: a('Basilic', 90, '#3f9a34'), jean: a('Jean', 90, '#4a6fa5'), pois: a('À pois', 140, ['#e8343f', '#ffffff']), raye: a('Rayé', 140, ['#2f5fae', '#ffffff']), or: a('Doré', 700, '#f0b429'), etoiles: a('Étoilé', G, ['#1f2a68', '#ffd23f']), champion: a('Champion', G, ['#c0202c', '#ffd23f']), arlequin: a('Arlequin', G, ['#27b3a7', '#ffb02e']) } },
  tete: { nom: 'Style', modeles: { rien: a('Naturel', 0, '#4a2a17'), casquette: a('Casquette', 70, '#2f86e0'), bandana: a('Bandana', 80, '#e8343f'), beret: a('Béret', 90, '#2b2833'), paille: a('Chapeau de paille', 110, '#e8c46a'), lunettes: a('Lunettes noires', 150, '#241a4d'), fleurs: a('Couronne de fleurs', 220, '#f57fae'), plongee: a('Masque et tuba', 320, '#27b3a7'), couronne: a('Couronne royale', 950, '#ffc93a'), viking: a('Casque viking', G, '#9aa3b5'), laurier: a('Laurier', G, '#5fae2e'), detective: a('Chapeau de détective', G, '#8a6a45'), antenne: a('Antennes', G, '#8fe06a') } },
  ambiance: { nom: 'Ambiance', modeles: { jour: a('Plein soleil', 0, ['#4aa3ea', '#9edbf5']), couchant: a('Coucher de soleil', 300, ['#6a4aa8', '#ff9a5c']), nuit: a('Nuit étoilée', 450, ['#101a4a', '#3a4a9a']), neige: a('Sous la neige', 600, ['#a9bfd6', '#eef5fb']) } },
};
export const OBJETS = {
  pigeon: a('Didier le pigeon', 60, '#9aa3b5'), cactus: a('Cactus', 70, '#4fa84a'), nain: a('Nain de jardin', 90, '#e8343f'), flamant: a('Flamant rose', 90, '#f57fae'), ballons: a('Ballons', 110, '#ffc93a'), palmier: a('Palmier', 160, '#4fae3f'),
  lampions: a('Lampions', 180, '#ff9a3c'), chien: a('Doudou qui dort', 350, '#8a5a34'), jukebox: a('Juke-box', 420, '#e8662f'), statue: a('Pizza géante', 800, '#d23a28'), sauce: a('Fontaine de sauce', 1000, '#d23a28'),
  coupe: a('Coupe en or', G, '#ffc93a'), fusee: a('Fusée-pizza', G, '#e8343f'), livre: a('Grand livre', G, '#7a3fa0'), licorne: a('Licorne', G, '#f6d3ea'), soucoupe: a('Soucoupe volante', G, '#8fdcf5'),
};
export const decoNeuve = () => ({ achats: [], choix: Object.fromEntries(Object.entries(RUBRIQUES).map(([r, x]) => [r, Object.keys(x.modeles)[0]])), objets: [] });
const article = (r, id) => r === 'objets' ? (Object.hasOwn(OBJETS, id) ? OBJETS[id] : null) : Object.hasOwn(RUBRIQUES, r) && Object.hasOwn(RUBRIQUES[r].modeles, id) ? RUBRIQUES[r].modeles[id] : null;
export const possede = (etat, r, id) => { const x = article(r, id); return !!x && (!x.prix || etat.deco.achats.includes(`${r}.${id}`)); };
export const porte = (deco, r, id) => r === 'objets' ? deco.objets.includes(id) : deco.choix[r] === id;

// L'allure obtenue en essayant un article, sans rien changer à la partie.
export function essayer(deco, r, id) {
  if (!article(r, id)) return deco;
  return r === 'objets' ? { ...deco, objets: [...new Set([...deco.objets, id])] } : { ...deco, choix: { ...deco.choix, [r]: id } };
}
export function acheterDeco(etat, r, id) {
  const x = article(r, id);
  if (!x || possede(etat, r, id) || etat.argent < x.prix) return false;
  etat.argent -= x.prix; etat.deco.achats.push(`${r}.${id}`); etat.deco = essayer(etat.deco, r, id);
  return true;
}
// Porte un article déjà acheté ; pour un objet, le pose ou le range.
export function mettre(etat, r, id) {
  if (!possede(etat, r, id)) return false;
  etat.deco = r === 'objets' && etat.deco.objets.includes(id) ? { ...etat.deco, objets: etat.deco.objets.filter((x) => x !== id) } : essayer(etat.deco, r, id);
  return true;
}
export function lireDeco(d) {
  const n = decoNeuve(); if (!d || typeof d !== 'object') return n;
  const achats = Array.isArray(d.achats) ? [...new Set(d.achats)].filter((k) => typeof k === 'string' && article(...k.split('.'))) : [], e = { deco: { ...n, achats } };
  for (const r of Object.keys(RUBRIQUES)) if (possede(e, r, d.choix?.[r])) n.choix[r] = d.choix[r];
  return { achats, choix: n.choix, objets: Array.isArray(d.objets) ? [...new Set(d.objets)].filter((o) => possede(e, 'objets', o)) : [] };
}
