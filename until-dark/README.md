# Until Dark

Jeu coopératif d'exploration de grotte, d'après les règles de Sub Terra. Appli indépendante de Ludea, français, mobile en paysage.

- **Règle de l'utilisateur : aucune 3D, que de la 2D. Plateau en 2D isométrique (losange 2:1), nord en haut à droite.** Dangers et objets = icônes (`icons.js`). Personnages = images statiques, animation plus tard.
- Quatre femmes (éclaireuse, grimpeuse, médecin, cheffe = `leader` ; `f: 1` dans `data.js`) et quatre hommes, choix de l'utilisateur.
- `engine.js` : règles pures et déterministes. Une partie = une graine + une liste d'événements ; en multijoueur, chaque téléphone écrit ses événements et tous rejouent la même liste triée.
- `net.js` : salons Firebase (projet `mes-jeux-ecole`, `families/CAVE01<code>/devices/<uid>`) ; partie seule gardée dans `gr_local`.
- `scene.js` (plateau, canvas 2D), `shape.js` (tuiles provisoires), `ui.js` (écrans), `data.js` (nom et textes), `art.js` + `art/` (images remplaçables ; consignes dans `../outils/until-dark-images.md`).
- **Choix à nous, absents du livret** : ouvertures des tuiles par type, répartition des 30 cartes Danger, départage des déplacements d'horreurs. Difficulté non calibrée.
- Mise à jour : augmenter le même N dans `APPV` (`ui.js`), `VERSION` (`sw.js`) et `version.json`.
- Tests : `node test/engine.test.mjs 200`, `node test/balance.mjs`.

## Écran « L'équipe » (à la demande de l'utilisateur)
Joueurs à gauche (leurs personnages sous leur nom ; toucher un personnage affiche sa carte), cartes des personnages à droite, à faire défiler de bas en haut, en tas mal aligné (`TAS` : la suivante vient se poser sur la précédente, son `glisse`). Bouton « Sélectionner » / « Retirer » sur la carte ; grisée avec « Pris par … » pour les autres. L'écran est construit une fois puis mis à jour, pour ne pas perdre la carte affichée quand un autre joueur choisit. Les cartes forment une pile sur une seule diagonale (à la demande de l'utilisateur) : la suivante arrive d'en bas à droite par-dessus, les précédentes restent dessous, décalées en haut à gauche et assombries. Pas de défilement natif (il saccadait) : position `at` entraînée par le doigt puis posée par un ressort amorti (`lay`, `step`, `hold` dans `ui.js`), transformations seulement, décor du plateau figé pendant cet écran.

## Son
Sons générés mais **préparés à l'avance** (`audio.js`, OfflineAudioContext, écho compris) puis relus : l'ancien écho calculé en direct grésillait sur téléphone (signalé par l'utilisateur). Rien sous 90 Hz, attaques et fins à zéro, limiteur en sortie.
- Écran-titre : `title()` dans `ui.js`, deux images superposées (`art/titre-nuit`, `art/titre-lampe`), roue Settings (son, intro au lancement) ; Start mène à `home()` (Solo, Multijoueur, Règles), puis `multi()` pour le prénom, la photo facultative et le code. Toute l'interface est en verre orange, police Special Elite seule (choix de l'utilisateur) ; le monde peint reste bleuté.
- Photo du joueur : réduite à 96 × 96 sur le téléphone (`localStorage.gr_photo`), partagée dans le document du joueur (`pic`), donc visible de tous ceux qui ont le code.
- Plateau : `art/fond-roche.webp`, roche raccordable sous les parties à découvrir, calculée par script (remplaçable). Toucher un portrait centre la vue ; la pastille Fiche, sur le portrait choisi, ouvre la fiche. Sa fenêtre d'action s'affiche aussi, assombrie et inactive hors de son tour. Cette fenêtre prend la couleur du personnage ; seuls les points d'action restent jaunes.
- États des tuiles : deux visuels nets (demande de l'utilisateur) : Inondable (cuvette humide / nappe bleue), Émanations (fissures / gaz vert), Éboulement (sol fissuré / tas `art/eboulis.webp`). Le bleu vif est réservé à l'eau montée, le vert au gaz présent. Un blessé sous un éboulis est recouvert et ne peut être soigné qu'une fois l'éboulis dégagé (`legal()` dans `engine.js`).
- FAQ du livret : `FAQ` dans `data.js`. Quand l'utilisateur pose une question de règle, y ajouter la question et sa réponse, vérifiée dans `engine.js`.
- Toboggan : règle stricte (choix de l'utilisateur) : on est en bas dès qu'on entre, remonter demande une corde, d'où qu'on vienne.
- Jet de dé, éboulement, blessure : `vise` (ui.js) = personnages concernés ; leur portrait brille, les autres s'effacent, la vue se centre sur eux et le dé se pose à côté.
- Courir, sprinter : `reach()` (engine.js) donne les tuiles atteignables et le chemin le moins dangereux ; un toucher envoie tout le trajet (`act([...])`). Coût payé au choix de la tuile ; pas rouge = trajet à risque.
- Sortie : bouton Sortir (`sortir`, gratuit, définitif, `c.sauf`). Fin : tous les survivants sur la sortie, ou plus personne de conscient en bas. Confirmation si le dernier conscient laisse quelqu'un.
- Fond de la partie : `A.fond(true/false)`, `son/grotte.mp3` (morceau Gemini de l'utilisateur étiré en nappe sans attaque, boucle de 66 s), très bas, s'efface 4 s quand une créature crie. Réglage Musique (`gr_mus`, `A.toggleMus`) : coupe toute la musique, pas les bruitages.
- Thème des menus : `A.theme(true/false)` (audio.js) joue `son/intro.mp3` en boucle de l'écran-titre au salon, silence en partie et pendant l'épigraphe.
- Manches restantes : `torche()` dans `ui.js`, lampe torche qui se vide ; clignotement rare et au hasard sur les cinq dernières (`clignote`). Pioche au-dessus de la fenêtre de tuile ; la tuile tirée en sort et se retourne (`vol()`, 1,15 s).
- Mise à jour forcée au lancement : `miseAJour()` dans `ui.js`, avec `sw.js`.

## Introduction (`intro.js`)
Jouée à chaque lancement (pas après un simple rechargement : `sessionStorage.gr_vu`), réglage « Intro au lancement » dans Settings (`localStorage.gr_nointro`), et à la demande par le bouton Intro sous Start ; environ 82 s, bouton Passer. Images fixes en couches, panoramiques et zooms, bistre et noir (esprit des scènes de Thief, 1998, à la demande de l'utilisateur). Histoire : une première équipe disparaît dans le gouffre de Valnoir ; la radio, restée allumée, capte un signal ; l'équipe descend, la voûte s'effondre derrière elle ; le signal reprend, tout près : c'étaient les claquements des horreurs. Reste à trouver l'autre sortie avant la fin des lampes.
La cheffe raconte : son frère menait la première équipe, disparue au fond du gouffre de Valnoir (octobre 2026, date affichée au plan 2) ; un SOS arrive à la radio, restée allumée ; elle réunit une équipe et descend ; l'entrée s'effondre ; au fond, personne, seulement leur radio brisée : le signal n'était pas la radio (elle prend pour un S.O.S. les cliquetis des créatures : `son/sos-radio.mp3`, couverts de grésillements, au plan 5 ; `son/sos.mp3`, les mêmes à nu, au plan 10 ; montés, comme les claquements de `clic`, à partir de six claquements faits à la bouche par l'utilisateur, descendus d'une octave et demie, doublés, avec un écho de grotte ; pas de roulement, à sa demande : le S.O.S. se lit à l'écart entre les coups). On ne voit jamais la créature dans l'intro.
Images `art/in-*.webp` au format 21:9. Images finales : `in-gouffre` (plan 3, retouchée en lever du jour), `in-faille` (plan 2, retouchée en nuit de lune), `in-frere` et `in-frere-lampe` (plan 4 : l'écran-titre sans les yeux ni les silhouettes), `in-radio` (plan 5), `in-equipe`, `in-eboulis`, `in-derriere` (plan 10). `in-camp` (plan 9, la radio brisée, sans camp). `in-bouchon` (plan 8B). Plus aucun croquis.

Musique : `son/intro.mp3`, générée par l'utilisateur avec Gemini (ambiance survival horror de 1996, mélodie originale). Silence complet sur l'épigraphe ; elle démarre avec le gouffre, à sa première note et sans fondu, et s'éteint à l'effondrement (vers 50 s) ; ses premières notes reviennent, plus bas, sur le dernier plan. Si la durée des plans change, recaler.

## À faire

## Voix des créatures
Fichiers `son/` tirés d'un son généré par l'utilisateur avec Gemini, rendus graves, rauques, secs (pas d'écho, sauf les claquements, à sa demande) et de volume égal, à sa demande : `clic` (claquements à la bouche avec écho, puis souffle) et `grogne` en alternance sur le plateau, `attaque` en plein écran, `souffle` dans l'introduction (un seul souffle, avec écho, à sa demande).
