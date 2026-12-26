// Tout ce qui change l'allure du jeu sans changer les règles.
// Une rubrique à choix unique garde un modèle gratuit ; les objets s'ajoutent librement.
const a = (nom, prix, c) => ({ nom, prix, c });
const G = Infinity; // ne s'achète pas : se gagne avec un trophée ou un cadeau
export const RUBRIQUES = {
  peinture: { nom: 'Peinture', modeles: { origine: a('D’origine', 0, '#e8343f'), creme: a('Crème', 120, '#f3e2bd'), turquoise: a('Turquoise', 150, '#27b3a7'), bonbon: a('Rose bonbon', 150, '#f57fae'), menthe: a('Menthe', 150, '#9fe0c0'), corail: a('Corail', 150, '#ff7f6a'), chocolat: a('Chocolat', 180, '#5a3524'), nuit: a('Bleu nuit', 220, '#2a3a7c'), lavande: a('Lavande', 220, '#9a7ae0'), citron: a('Jaune taxi', 260, '#ffc21f'), violet: a('Violet royal', 300, '#6a2fa0'), noir: a('Noir mat', 400, '#2b2833'), argent: a('Argent', 900, '#c5cbd8'), or: a('Plaqué or', 1500, '#e0a92e'), rosegold: a('Or rose', G, '#d98a7e') } },
  motif: { nom: 'Motif', modeles: { rien: a('Uni', 0, '#d9d3e8'), pois: a('Pois', 130, ['#ffc93a', '#ffffff']), rayures: a('Rayures', 130, ['#ffc93a', '#e9e2d3', '#ffc93a', '#e9e2d3']), etoiles: a('Étoiles', 200, ['#ffc93a', '#ffe08a']), coeurs: a('Cœurs', 200, ['#ff5f8a', '#ffb3c8']), fleurs: a('Fleurs', 240, ['#ff8fc0', '#ffc93a']), damier: a('Damier', 260, ['#2b2833', '#f4f4ec', '#2b2833', '#f4f4ec']), flammes: a('Flammes', 360, ['#ff5a1f', '#ffc93a']), brasier: a('Flammes bleues', G, ['#2f8fe8', '#d6f4ff']) } },
  store: { nom: 'Store', modeles: { rouge: a('Trattoria', 0, ['#e8343f', '#fff6ea']), basilic: a('Basilic', 80, ['#3f9a34', '#fff6ea']), azur: a('Azur', 80, ['#2f86e0', '#fff6ea']), citron: a('Citron', 90, ['#ffc93a', '#fff6ea']), bonbon: a('Bonbon', 110, ['#f57fae', '#ffe3ee']), marin: a('Marin', 130, ['#24356e', '#fff6ea']), menthe: a('Menthe', 110, ['#7ed0b0', '#fff6ea']), sorbet: a('Sorbet', 200, ['#ff9fb8', '#ffe08a', '#a8e6cf']), citrouille: a('Citrouille', 200, ['#ff7a1f', '#2b2833']), prune: a('Prune et or', 320, ['#5a2a6a', '#e0b04a']), italie: a('Italie', 180, ['#2f8f3f', '#fff6ea', '#d9372b']), chic: a('Noir chic', 240, ['#2b2833', '#e9e2d3']), arcenciel: a('Arc-en-ciel', 420, ['#e8343f', '#ff9a3c', '#ffd23f', '#4fae3f', '#2f86e0', '#9a5ae0']), galaxie: a('Galaxie', G, ['#1c1748', '#5a3fc0', '#e65fb8', '#3a2a8a']) } },
  enseigne: { nom: 'Enseigne', modeles: { or: a('Lettres d’or', 0, ['#241a4d', '#ffc93a']), ardoise: a('Ardoise', 120, ['#2f3b38', '#f4f4ec']), bois: a('Bois gravé', 120, ['#a86f3c', '#3a2118']), rose: a('Néon rose', 200, ['#1d1233', '#ff5fb0']), vert: a('Néon vert', 200, ['#0f2320', '#5dffa0']), bleu: a('Néon bleu', 200, ['#0d1838', '#5cc8ff']), tropical: a('Tropical', 180, ['#0f7a72', '#ffb36a']), marbre: a('Marbre', 280, ['#f1efea', '#3a3444']), feu: a('Braise', 380, ['#2a120c', '#ff7a1f']), disco: a('Disco', 600, ['#3b1470', '#ffe45c']), arcade: a('Arcade', G, ['#0a0a18', '#39e6ff']) } },
  tablier: { nom: 'Tablier', modeles: { lin: a('Lin', 0, '#f1dfba'), noir: a('Noir', 60, '#2b2833'), rouge: a('Rouge', 60, '#d9372b'), basilic: a('Basilic', 90, '#3f9a34'), jean: a('Jean', 90, '#4a6fa5'), jaune: a('Moutarde', 90, '#e0a020'), violet: a('Violet', 90, '#7a4fc0'), pois: a('À pois', 140, ['#e8343f', '#ffffff']), raye: a('Rayé', 140, ['#2f5fae', '#ffffff']), fleurs: a('Fleuri', 170, ['#fff6ea', '#f57fae']), vichy: a('Vichy', 170, ['#ffffff', '#e0525a']), coeurs: a('Cœurs', 180, ['#ffe3ee', '#e8343f']), cerises: a('Cerises', 180, ['#fff6ea', '#d9242f']), damier: a('Damier', 190, ['#f4f4ec', '#2b2833']), or: a('Doré', 700, '#f0b429'), etoiles: a('Étoilé', G, ['#1f2a68', '#ffd23f']), champion: a('Champion', G, ['#c0202c', '#ffd23f']), arlequin: a('Arlequin', G, ['#27b3a7', '#ffb02e']), noce: a('De noce', G, ['#ffffff', '#e8b4d0']), forain: a('Forain', G, ['#2f86e0', '#ffd23f']), jury: a('Du jury', G, ['#3b1470', '#e0b04a']), vainqueur: a('Anti-Tonio', G, ['#0f7a3f', '#ffd23f']) } },
  tete: { nom: 'Mr.B', modeles: { rien: a('Naturel', 0, '#4a2a17'), casquette: a('Casquette', 70, '#2f86e0'), bandana: a('Bandana', 80, '#e8343f'), beret: a('Béret', 90, '#2b2833'), paille: a('Chapeau de paille', 110, '#e8c46a'), lunettes: a('Lunettes noires', 150, '#241a4d'), fleurs: a('Couronne de fleurs', 220, '#f57fae'), bonnet: a('Bonnet', 90, '#2f8f8a'), chat: a('Oreilles de chat', 140, '#2b2833'), cowboy: a('Cow-boy', 180, '#a86c3a'), lutin: a('Bonnet de Noël', 180, '#d9242f'), audio: a('Casque audio', 200, '#e8343f'), sombrero: a('Sombrero', 260, '#e8b64a'), pirate: a('Pirate', 340, '#1d1a26'), hautdeforme: a('Haut-de-forme', 420, '#1d1a26'), plongee: a('Masque et tuba', 320, '#27b3a7'), couronne: a('Couronne royale', 950, '#ffc93a'), viking: a('Casque viking', G, '#9aa3b5'), laurier: a('Laurier', G, '#5fae2e'), detective: a('Chapeau de détective', G, '#8a6a45'), antenne: a('Antennes', G, '#8fe06a'), pilote: a('Casque de pilote', G, '#e8343f') } },
  assoc: { nom: 'Mr.N', modeles: { rien: a('Naturel', 0, '#3b2213'), casquette: a('Casquette', 70, '#2f86e0'), bandana: a('Bandana', 80, '#e8343f'), bonnet: a('Bonnet', 90, '#2f8f8a'), beret: a('Béret', 90, '#2b2833'), chat: a('Oreilles de chat', 140, '#2b2833'), lunettes: a('Lunettes noires', 150, '#241a4d'), cowboy: a('Cow-boy', 180, '#a86c3a'), lutin: a('Bonnet de Noël', 180, '#d9242f'), audio: a('Casque audio', 200, '#e8343f'), fleurs: a('Couronne de fleurs', 220, '#f57fae'), sombrero: a('Sombrero', 260, '#e8b64a'), pirate: a('Pirate', 340, '#1d1a26') } },
  ambiance: { nom: 'Ambiance', modeles: { jour: a('Plein soleil', 0, ['#4aa3ea', '#9edbf5']), couchant: a('Coucher de soleil', 300, ['#6a4aa8', '#ff9a5c']), aurore: a('Petit matin', 300, ['#8fb4ee', '#ffd3dc']), automne: a('Automne', 500, ['#c98a4a', '#f3dcae']), cerisiers: a('Cerisiers en fleur', 550, ['#a9d4f2', '#ffd9e6']), nuit: a('Nuit étoilée', 450, ['#101a4a', '#3a4a9a']), neige: a('Sous la neige', 600, ['#a9bfd6', '#eef5fb']) } },
};
export const OBJETS = {
  pigeon: a('Didier le pigeon', 60, '#9aa3b5'), cactus: a('Cactus', 70, '#4fa84a'), ardoise: a('Ardoise du jour', 80, '#2f3b38'), nain: a('Nain de jardin', 90, '#e8343f'), flamant: a('Flamant rose', 90, '#f57fae'), ballons: a('Ballons', 110, '#ffc93a'), tournesols: a('Tournesols', 120, '#ffc93a'), tonneau: a('Tonneau de basilic', 140, '#8a5a34'), palmier: a('Palmier', 160, '#4fae3f'),
  lampions: a('Lampions', 180, '#ff9a3c'), chat: a('Chat sur le toit', 240, '#e8953f'), canard: a('Canard géant', 280, '#ffd23f'), chien: a('Doudou qui dort', 350, '#8a5a34'), jukebox: a('Juke-box', 420, '#e8662f'), danseur: a('Bonhomme gonflable', 520, '#e8343f'), vespa: a('Vespa rétro', 650, '#8fd0c0'), statue: a('Pizza géante', 800, '#d23a28'), sauce: a('Fontaine de sauce', 1000, '#d23a28'), ballon: a('Montgolfière', 1200, '#e8343f'),
  coupe: a('Coupe en or', G, '#ffc93a'), fusee: a('Fusée-pizza', G, '#e8343f'), livre: a('Grand livre', G, '#7a3fa0'), licorne: a('Licorne', G, '#f6d3ea'), soucoupe: a('Soucoupe volante', G, '#8fdcf5'), foin: a('Botte de foin', G, '#f0c75a'), moulin: a('Moulin à farine', G, '#d9372b'), pise: a('Tour de pizzas', G, '#e0c48f'), dindon: a('Glouglou le dindon', G, '#8a4a2a'), volcan: a('Petit Vésuve', G, '#6a5a6a'),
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
