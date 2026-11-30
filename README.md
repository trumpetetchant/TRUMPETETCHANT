# TRUMPET&CHANT

Projet de **Mathieu LARUE**, trompettiste (trompette en C et cornet en Sib) et chanteur.

**Interface en ligne :**
- [Étape 2 : Parcours (24 tonalités), Répertoire / Live (« La the nana »)](https://trumpetetchant.github.io/TRUMPETETCHANT/etape2/)
- [Étape 1 : 6 onglets et Parcours (Do, La m, Fa, Ré m)](https://trumpetetchant.github.io/TRUMPETETCHANT/etape1/)
- [Première roue des quintes](https://trumpetetchant.github.io/TRUMPETETCHANT/web/)

Cliquer une tonalité sur la roue (majeures à l’extérieur, relatives mineures à l’intérieur) et choisir l’instrument : trompette en C (son réel), cornet en Sib (écrit un ton au-dessus) ou voix. La page affiche la tonalité écrite, la gamme, les accords diatoniques et les tonalités voisines, et peut jouer la gamme et l’accord. L’onglet Parcours propose les 24 tonalités (2nds / 3rds / 4ths, aller-retour, portée et audio). L’onglet Répertoire / Live joue « La the nana » (Léo Ferré) avec paroles, portée trompette et reprises. L’onglet HeavyM envoie des notes MIDI vers un port virtuel (loopMIDI) pour piloter HeavyM.

Raccourcis : flèches pour tourner, `M` pour la relative, `1`/`2`/`3` pour l’instrument, Espace pour jouer.

## Tester avec loopMIDI + HeavyM

1. Installer [loopMIDI](https://www.tobias-erichsen.de/software/loopmidi.html) (Windows) et créer un port nommé **WebHeavyM**.
2. Ouvrir la page dans **Chrome** ou **Edge** en **https** (GitHub Pages) ou via un serveur local — pas en `file://`. Firefox et Safari n’exposent pas l’API Web MIDI.
3. Onglet **HeavyM** : autoriser l’accès MIDI si le navigateur le demande, choisir le port **WebHeavyM**, puis **Envoyer note test** (Note On Do, note 60, canal 1, vélocité 100, puis Note Off ~300 ms).
4. Dans HeavyM, d’après la [documentation officielle](https://help.heavym.net/hc/en-us/articles/360021425359-Controlling-HeavyM-with-a-MIDI-device) : **Controls → Settings…** (ou l’icône de la barre d’outils), onglet **MIDI**, sélectionner le périphérique **WebHeavyM** dans la liste. Pour associer une note à une commande (par exemple une séquence) : **Controls → Edit MIDI Assignments**, ou le bouton **MIDI Learning mode** dans la fenêtre Controls ; cliquer l’élément surligné dans l’interface, puis envoyer la note depuis cette page (note test, ou un accord du Parcours si la case « Envoyer les accords du Parcours » est cochée).

Table notes → fondamentale d’accord (qualité non distinguée) : Do = 60, Do♯ = 61, Ré = 62, Ré♯ = 63, Mi = 64, Fa = 65, Fa♯ = 66, Sol = 67, Sol♯ = 68, La = 69, La♯ = 70, Si = 71. Le CC 20 porte l’index du degré diatonique (I = 0 … vii = 6).
