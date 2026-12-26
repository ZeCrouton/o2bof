# Partie rapide : le service express (1.20)
- But : jouer au vrai O2bof (garnir, enfourner, servir) pendant qu'on attend quelque chose. Ni argent, ni boutique, ni journée. Remplace la rafale de mini-défis de la 1.19, jugée nulle.
- Vue depuis la roulotte : clients au comptoir, trois fours, la table, les bacs. Un doigt : toucher les bacs, pousser la pizza vers un four, toucher la pizza dorée.
- Trois clients partis = fin. Une pizza cramée ne coûte que du temps. Cinq pizzas sorties pile dorées rendent une vie, ou font patienter tout le monde.
- Commence à un client et deux recettes ; olive, ananas, chorizo, poivron et anchois arrivent au fil des clients servis. Tout dépend du nombre de clients servis.
- Quitter ne fait rien perdre : la partie en cours est gardée (`o2bof.rapide.encours`), le record aussi (`o2bof.rapide.service`). L'Histoire n'est jamais touchée.
- Écarté : mini-jeux sans rapport avec le service, et rafale de défis de 5 secondes.
- Points (1.21) : prix de la recette × 10, jusqu'à 50 de vitesse, 50 pour « Pile ! », le tout multiplié (×1 à ×5). Cinq « Pile ! » montent le multiplicateur, une pizza cramée ou un client parti le baissent d'un cran. Sept rangs, et toujours un but affiché : le prochain rang ou le record (`o2bof.rapide.points`). Le record de clients de la 1.20 est conservé.
