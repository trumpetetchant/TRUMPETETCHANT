# TRUMPET&CHANT

Projet de **Mathieu LARUE**, trompettiste (trompette en C et cornet en Sib) et chanteur.

**Interface en ligne :**
- [Étape 2 : Parcours (24 tonalités), Répertoire / Live (« La the nana », « Syracuse »)](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/) — [page de projection](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/projection.html)
- [Étape 1 : 6 onglets et Parcours (Do, La m, Fa, Ré m)](https://trumpetetchant.github.io/TRUMPETETCHANT/etape1/)
- [Première roue des quintes](https://trumpetetchant.github.io/TRUMPETETCHANT/web/)

Cliquer une tonalité sur la roue (majeures à l’extérieur, relatives mineures à l’intérieur) et choisir l’instrument : trompette en C (son réel), cornet en Sib (écrit un ton au-dessus) ou voix. La page affiche la tonalité écrite, la gamme, les accords diatoniques et les tonalités voisines, et peut jouer la gamme et l’accord. L’onglet Parcours propose les 24 tonalités (2nds / 3rds / 4ths, aller-retour, portée et audio). L’onglet Répertoire / Live ouvre une table des matières, puis une page par morceau : « La the nana » (Léo Ferré) et « Syracuse » (Henri Salvador), avec paroles, portée trompette, mélodie ou backtrack. L’onglet HeavyM envoie des notes MIDI vers un port virtuel (loopMIDI) pour piloter HeavyM.

Raccourcis : flèches pour tourner, `M` pour la relative, `1`/`2`/`3` pour l’instrument, Espace pour jouer.

## Tester avec loopMIDI + HeavyM

1. Installer [loopMIDI](https://www.tobias-erichsen.de/software/loopmidi.html) (Windows) et créer un port nommé **WebHeavyM**.
2. Ouvrir la page dans **Chrome** ou **Edge** en **https** (GitHub Pages) ou via un serveur local — pas en `file://`. Firefox et Safari n’exposent pas l’API Web MIDI.
3. Onglet **HeavyM** : autoriser l’accès MIDI si le navigateur le demande, choisir le port **WebHeavyM**, puis **Envoyer note test** (Note On Do, note 60, canal 1, vélocité 100, puis Note Off ~300 ms).
4. Dans HeavyM, d’après la [documentation officielle](https://help.heavym.net/hc/en-us/articles/360021425359-Controlling-HeavyM-with-a-MIDI-device) : **Controls → Settings…** (ou l’icône de la barre d’outils), onglet **MIDI**, sélectionner le périphérique **WebHeavyM** dans la liste. Pour associer une note à une commande (par exemple une séquence) : **Controls → Edit MIDI Assignments**, ou le bouton **MIDI Learning mode** dans la fenêtre Controls ; cliquer l’élément surligné dans l’interface, puis envoyer la note depuis cette page (note test, ou un accord du Parcours / du Live si la case « Envoyer les accords » est cochée).

Table notes → accords (24 visuels) :

- Majeur : Do = 60 … Si = 71 (fichiers `60_Do_C_majeur.mp4` … `71_Si_B_majeur.mp4`)
- Mineur : Do m = 72 … Si m = 83 (fichiers `72_Do_Cm_mineur.mp4` … `83_Si_Bm_mineur.mp4`)
- Diminué (et augmenté) : même note que l’accord majeur de même fondamentale (60–71), faute de visuel dédié.

Le CC 20 porte l’index du degré diatonique (I = 0 … vii = 6). La case de l’onglet HeavyM envoie aussi les accords du morceau en lecture Live.

## Répertoire / Live

Table des matières : [etape2/#repertoire](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/#repertoire). Pages : [La the nana](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/#repertoire/la-the-nana), [Syracuse](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/#repertoire/syracuse).

## Page de projection

[projection.html](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/projection.html) est une page plein écran, sans boutons, à capturer dans HeavyM ou à envoyer au vidéoprojecteur. Elle se synchronise avec la page de commande (même origine, pas en `file://`) : paroles, portée, couleur d’accord. Le bouton **Ouvrir la projection**, dans l’en-tête (et le lien de l’onglet HeavyM), ouvre cette page dans une nouvelle fenêtre 1920 × 1080, à glisser sur le projecteur (F11 pour le plein écran). La projection suit Parcours et Répertoire. Changer d’onglet dans la page de commande n’arrête plus la lecture ni la projection : seul un Stop explicite le fait. Le son reste dans la page de commande. Dans HeavyM, capturer cette fenêtre sur une forme ; les MP4 d’accord vont sur une autre forme.

Fond de la projection (noir, transparent, ou vert chroma `#00FF00` pour l’incrustation) : sélecteur dans l’onglet HeavyM, touche **B** sur la page de projection, ou `?fond=noir|transparent|vert`. Un bouton minuscule n’apparaît que lorsque la souris survole la page. Le choix est mémorisé. En transparent, la portée reste sur une carte claire.

## Justesse & Son

Onglet **Justesse & Son** (remplace l’ancien onglet Session), adresse directe [etape2/#justesse](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/#justesse). Le bouton **Ouvrir la justesse**, dans l’en-tête, ouvre une fenêtre dédiée ([etape2/?vue=justesse](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/?vue=justesse#justesse), 1100 × 800) qui n’affiche que cet onglet et n’envoie ni MIDI ni synchro de projection, pour surveiller le son pendant qu’un parcours ou un morceau continue dans la fenêtre de commande.

Quitter l’onglet Justesse dans la page de commande coupe le micro, mais ne stoppe pas une lecture déjà lancée. Lancer un backtrack dans Justesse arrête la lecture d’un parcours ou d’un morceau (et inversement), pour éviter deux sons en même temps. L’accordeur seul ne coupe pas la lecture.


- Accordeur micro (détection YIN, Web Audio) : note, écart en cents avec aiguille, vert à ±10 cents. Trompette en Do (son réel) ou cornet en Si♭ (note écrite, + 1 ton). La de référence réglable (415–466 Hz).
- Mode Silent Brass (sourdine électronique Yamaha) : choix de l’entrée audio (mémorisé), option pour désactiver l’annulation d’écho, la réduction de bruit et le contrôle automatique du gain (entrée ligne ou interface). Brancher la sortie de la Silent Brass ou de l’interface sur l’entrée micro/ligne, et écouter au casque.
- Enregistrement (MediaRecorder, webm/ogg) : Enregistrer, Stop, Réécouter, Télécharger. Option : lancer en même temps un backtrack, au choix un parcours (accords en rondes, tempo réglable, boucle, basse et clic optionnels) ou un morceau du répertoire. Mettre un casque, sinon le haut-parleur repasse dans le micro.
- Analyse après Stop : courbe de justesse en cents, notes segmentées, % de notes justes, trop haut / trop bas.

Tout reste dans le navigateur. Le micro exige https (GitHub Pages) ou http://localhost.
