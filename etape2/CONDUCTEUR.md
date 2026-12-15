# Conducteur (TRU-29)

Piano roll néon de toutes les pistes d’un morceau, synchronisé avec la lecture.

## Ouvrir
- Bouton **Conducteur** dans l’en-tête de la page de commande (fenêtre séparée `tec-conducteur` ; un second clic la referme ; si le navigateur bloque la fenêtre, le lien `target` prend le relais).
- Ou directement `conducteur.html`.
- Dans la **scène** : le menu d’une cellule propose « Conducteur » (`conducteur.html?embed=1`). Les fenêtres 1 à 4 de la scène (touches 1–4, ⧉) le détachent comme les autres vues.

## Sources
- **Répertoire** : pistes Mélodie / Accords / Basse de la partition (pas de batterie dans les partitions actuelles). Le Conducteur suit la page de commande :
  état par `BroadcastChannel « tec-projection »` (lecture seule), ordres par `« tec-conducteur »` (lancer, pause, aller à mesure + tour).
  Le son, l’horloge, le tempo (K1 à la mesure suivante), le muet, K3, les pads et l’avance des paroles restent dans la page de commande.
- **Fichier MIDI** : analyse par `js/midi-fichier.js`, lecture locale dans la fenêtre (banque de sons GM, repli oscillateurs). Le fichier n’est ni envoyé ni enregistré.

## Commandes
Espace lecture/pause · ← → mesure précédente/suivante (Maj : ±4) · Début · clic ou glisser sur le piano roll ou sur la vue d’ensemble (barre du bas) · largeur 4/8/16 mesures ou tout le morceau.

## Synchro
Position = début de la mesure en cours (instant `Date.now()` publié par le Répertoire) + temps écoulé × tempo réellement joué dans cette mesure (`tempoBarre`).
Un changement de tempo ne s’applique donc qu’à la mesure suivante, comme le moteur audio. L’unité des pistes est le temps (noire), indépendante du tempo.
Paroles et accord affichés = ceux de la page de commande (avance des paroles inchangée) ; le repère d’accord est un cadre neutre, sans couleur de tonalité.

## Couleurs
Instruments : blanc `#f4f6fa`, bleu acier `#7f9ab4`, gris clair `#a3abb5`, bleu-gris froid `#5d7a94`, gris très clair `#d5dbe3`, gris `#8892a0`, bleu pâle `#b7c6d6`, gris acier `#6c7886`.
Seules la luminosité et la trame varient (plein, contour, hachure, pointillé). Tête de lecture blanc-bleu froid. Le Conducteur n’émet rien sur `tec-projection` : il ne peut modifier ni la teinte ni le glow de la scène.

## Associer un pad (mode « Apprendre »)
La table des pads n’a **pas** été modifiée : aucune ligne « Conducteur » n’existe. Deux voies :
1. Mettre le Conducteur dans une cellule de la scène (menu de la cellule) : la ligne « Détacher / fermer fenêtre N » (N = numéro de la cellule) l’ouvre alors en fenêtre autonome. Dans le panneau MIDI, cliquer **Apprendre** sur cette ligne, puis toucher le pad libre voulu.
2. Plus tard, ajouter une ligne `['conducteur', 'Ouvrir / fermer le Conducteur']` dans `PADS_A`/`PADS_B` de `js/midi-controle.js` (action à brancher comme `scene` via `basculerFenetre('conducteur.html', 'tec-conducteur', …)`), puis l’apprendre de la même façon.

## Limites
- Pas de batterie ni de clic dans les pistes du Répertoire.
- En Répertoire, le déplacement relance la lecture à la mesure choisie (la page de commande reste maîtresse) ; pendant un glisser, les ordres sont espacés de 120 ms.
- Partitions sans accords : pas de piste Accords/Basse. Les chiffrages d’accord de la barre sont ceux de la page de commande (transposés pour l’instrument choisi) ; pour un fichier MIDI, accord estimé en sons réels.
- Fenêtre en arrière-plan : le navigateur ralentit le dessin, mais la position se recale à partir de l’horloge au retour.

## Onglet MIDI et diffusion vers la scène (TRU-30)
- Onglet **MIDI** du site = `conducteur.html?embed=1&mode=midi` : import .mid, instrument / muet / solo par piste, piano roll, paroles dessous, transport (lecture, ←/→ mesure, début). Le fichier reste sur l’appareil. Les outils du MPK restent à part (non déplacés).
- Pendant la lecture, l’onglet MIDI publie sur `tec-projection` un état `mode: 'midi'` (mesure, accord estimé + couleur, paroles du MIDI courante/suivante) : la cellule **Paroles** de la scène l’affiche, la cellule **Grille** reçoit la grille d’accords estimée par le canal `tec-midi` (modèle envoyé à la demande), la cellule **Conducteur** (`?public=1`, sans commandes) suit la position et dessine le piano roll.
- Cellule Conducteur de la scène : Répertoire et MIDI = piano roll synchronisé ; Parcours = accord en cours en texte seulement (pas de piano roll).
- **Portée MIDI : non faite** (la cellule Portée affiche « non disponible » pendant un MIDI). Il faudrait quantifier la mélodie par mesure et la dessiner avec VexFlow.


## Cellule Conducteur de la scène (TRU-30 suite)
- Bandeau sous le piano roll réduit à une ligne fine (accord + mesure), paroles masquées.
- Réglages : barre repliable en bas au mouvement de la souris (se referme après 1,5 s) : zoom temps (−/+ , molette), zoom hauteur (↕, Maj+molette), couleurs ◐ blanc / ◉ roue (touche C). Mémorisés dans localStorage « tec-conducteur ».
- Paroles d’un MIDI dans la cellule Paroles : si le fichier a des paroles horodatées (≥ 4 lignes), ligne courante + suivante ; sinon texte complet en taille raisonnable, défilable (molette, glisser, flèches), défilement auto proportionnel à la position (bouton « Auto », mémorisé ; un geste manuel le suspend 6 s). Mentions de droits filtrées.
