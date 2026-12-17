/**
 * data/repertoire.js — Catalogue de morceaux (chargé en <script>, sans serveur).
 * Une entrée par morceau : id (hash `#repertoire/<id>`), titre, auteur, tonalité,
 * tempo, fichier de partition, paroles, points de structure.
 * Pour ajouter un morceau, voir `data/partitions/README.md`.
 *
 * Les paroles de « La the nana » sont le texte fourni par Mathieu, avec la ligne
 * d'ouverture « La "the nana" » ajoutée en tête de la strophe 1 (consigne de Mathieu).
 * Les points de structure suivent la partition (noire = 80, 11 mesures par tour,
 * 5 tours) : un tour = 33 s, durée totale = 2 min 45 s.
 * « Syracuse » (Henri Salvador) : texte des paroles repris tel quel du PDF fourni
 * par Mathieu ; noire = 120 (défaut MuseScore, à valider), 34 mesures, 1 tour = 1 min 08 s.
 * « Est-ce ainsi que les hommes vivent » (Léo Ferré / Louis Aragon) : noire = 120,
 * couplet 4/4 puis refrain 3/4, 20 mesures écrites, 34 s.
 * « Les feuilles mortes » (Joseph Kosma / Jacques Prévert) : noire = 70, 29 mesures
 * avec reprise et voltas (44 mesures entendues, 2 min 31 s).
 * Ajouts du 14 déc. 2026 (zip de Mathieu, générés par tools/mscz_vers_partition.py) : « Rock'n'dollars » (4 tours + fin),
 * « L'île Saint-Louis » (3 tours), « Les filles de l'aurore » (5 tours). Paroles : texte des .odt fournis, mêmes règles que ci-dessus.
 * Avance des paroles : 2,5 s par défaut (AVANCE_PAROLES_DEFAUT dans repertoire.js), réglable par morceau (champ « Avance paroles »).
 * « Les passantes » (Georges Brassens / Antoine Pol) : 6/8, noire = 120 (défaut, à
 * valider), 21 mesures écrites, 7 tours proposés pour les 7 strophes (2 min 52 s).
 */
(function (global) {
  'use strict';

  const LA_THE_NANA_PAROLES = "LA « THE NANA »\nLa \"the nana\"\nC'est dans la voix et dans le geste, la \"the nana\"\nC'est the nana avec un zeste, la \"the nana\"\nQuant à la jupe à ras l'bonbon, la \"the nana\"\nC'est pas compliqué mais c'est bon\nLa \"the nana\"\nQue ça vous mate ou qu'ça vous touche, la \"the nana\"\nC'est l'eau courante au fond d'la bouche, la \"the nana\"\nEt quand ça vous r'file une galoche, la \"the nana\"\nTu joues complet dans ton cinoche\nLa \"the nana\"\nC'est dans la taille et dans le faste, la \"the nana\"\nC'est the nana et puis c'est baste, la \"the nana\"\nQuant à chômer devant son cul, la \"the nana\"\nLes chômeurs ça court pas les rues\nLa \"the nana\"\nQue ça se traîne ou qu'ça s'trimballe, la \"the nana\"\nAu septième ciel tu fais tes malles, la \"the nana\"\nEt tu lui red'mandes un ticket, la \"the nana\"\nPour t'emballer au bout du quai\nLa \"the nana\"\nC'est du jasmin sous une guenille, la \"the nana\"\nDu cousu-main en espadrilles, la \"the nana\"\nC'est une prison dans sa bastille, la \"the nana\"\nC'est du vison en haut des quilles\nLa \"the nana\"\nQuand ça t'emballe au bout d'la rue, la \"the nana\"\nÇa t'fait marron et ça t'lâche plus, la \"the nana\"\nQuand ça vient lire au fond du paje, la \"the nana\"\nT'as même plus l'temps d'tourner les pages\nLa \"the nana\"\nC'est des baisers, c'est des caresses, la \"the nana\"\nÀ t'défoncer le tiroir-caisse, la \"the nana\"\nC'est d'la panthère qu'on t'sert en tasse, la \"the nana\"\nFaut laisser faire et puis ça passe\nLa \"the nana\"\nC'est comme un ange qu'aurait pas d'ailes, la \"the nana\"\nC'est un jouet au bout d'une ficelle, la \"the nana\"\nC'est un chagrin qui va tout nu, la \"the nana\"\nC'est un cri perdu dans la rue\nLa \"the nana\"\nC'est dans la voix et dans le geste, la \"the nana\"\nC'est the nana avec un zeste, la \"the nana\"\nQuant à la jupe à ras l'bonbon, la \"the nana\"\nC'est pas qu'c'est gagné\nMais c'est bon\n";

  const SYRACUSE_PAROLES = "SYRACUSE\n\nJ'aimerais tant voir Syracuse\nL'île de Pâques et Kairouan\nEt les grands oiseaux qui s'amusent\nÀ glisser l'aile sous le vent\n\nVoir les jardins de Babylone\nEt le palais du grand Lama\nRêver des amants de Vérone\nAu sommet du Fuji-Yama\n\nVoir le pays du matin calme\nAller pêcher au cormoran\nEt m'enivrer de vin de palme\nEn écoutant chanter le vent\n\nAvant que ma jeunesse s'use\nEt que mes printemps soient partis\nJ'aimerais tant voir Syracuse\nPour m'en souvenir à Paris\n\nParoliers : Henri Salvador / Bernard Dimey\n";

  const EST_CE_AINSI_PAROLES = "EST-CE AINSI QUE LES HOMMES VIVENT\nTout est affaire de décor\nChanger de lit, changer de corps\nÀ quoi bon puisque c'est encore moi\nQui moi-même me trahis\nMoi qui me traîne et m'éparpille\nEt mon ombre se déshabille\nDans les bras semblables des filles\nOù j'ai cru trouver un pays\nCœur léger, cœur changeant, cœur lourd\nLe temps de rêver est bien court\nQue faut-il faire de mes jours?\nQue faut-il faire de mes nuits?\nJe n'avais amour ni demeure\nNulle part où je vive ou meure\nJe passais comme la rumeur\nJe m'endormais comme le bruit\nEst-ce ainsi que les hommes vivent?\nEt leurs baisers au loin les suivent\nC'était un temps déraisonnable\nOn avait mis les morts à table\nOn faisait des châteaux de sable\nOn prenait les loups pour des chiens\nTout changeait de pôle et d'épaule\nLa pièce était-elle ou non drôle?\nMoi, si j'y tenais mal mon rôle\nC'était de n'y comprendre rien\nDans le quartier Hohenzollern\nEntre la Sarre et les casernes\nComme les fleurs de la luzerne\nFleurissaient les seins de Lola\nElle avait un cœur d'hirondelle\nSur le canapé du bordel\nJe venais m'allonger près d'elle\nDans les hoquets du pianola\nEst-ce ainsi que les hommes vivent?\nEt leurs baisers au loin les suivent\nLe ciel était gris de nuages\nIl y volait des oies sauvages\nQui criaient la mort au passage\nAu-dessus des maisons des quais\nJe les voyais par la fenêtre\nLeur chant triste entrait dans mon être\nEt je croyais y reconnaître du Rainer Maria Rilke\nElle était brune et pourtant blanche\nSes cheveux tombaient sur ses hanches\nEt la semaine et le dimanche\nElle ouvrait à tous ses bras nus\nElle avait des yeux de faïence\nEt travaillait avec vaillance\nPour un artilleur de Mayence\nQui n'en est jamais revenu\nEst-ce ainsi que les hommes vivent?\nEt leurs baisers au loin les suivent\nIl est d'autres soldats en ville\nEt la nuit, montent les civils\nRemets du Rimmel à tes cils\nLola, qui t'en iras bientôt\nEncore un verre de liqueur\nCe fut en avril, à cinq heures\nAu petit jour que dans ton cœur\nUn dragon plongea son couteau\nEst-ce ainsi que les hommes vivent?\nEt leurs baisers au loin les suivent\nComme des soleils révolus\nParoliers : Léo Ferré / Louis Aragon\n";

  const FEUILLES_MORTES_PAROLES = "LES FEUILLES MORTES\nOh, je voudrais tant que tu te souviennes\nDes jours heureux où nous étions amis\nEn ce temps-là, la vie était plus belle\nEt le soleil plus brûlant qu'aujourd'hui\nLes feuilles mortes se ramassent à la pelle\nTu vois, je n'ai pas oublié\nLes feuilles mortes se ramassent à la pelle\nLes souvenirs et les regrets aussi\nEt le vent du Nord les emporte\nDans la nuit froide de l'oubli\nTu vois, je n'ai pas oublié\nLa chanson que tu me chantais\nC'est une chanson qui nous ressemble\nToi tu m'aimais, et je t'aimais\nNous vivions tous les deux ensemble\nToi qui m'aimais, moi qui t'aimais\nMais la vie sépare ceux qui s'aiment\nTout doucement, sans faire de bruit\nEt la mer efface sur le sable\nLes pas des amants désunis\nMais la vie sépare ceux qui s'aiment\nTout doucement, sans faire de bruit\nEt la mer efface sur le sable\nLes pas des amants désunis\nParoliers : Jacques Prévert / Joseph Kosma\n";

  const PASSANTES_PAROLES = "LES PASSANTES\nJe veux dédier ce poème\nÀ toutes les femmes qu'on aime\nPendant quelques instants secrets\nÀ celles qu'on connaît à peine\nQu'un destin différent entraîne\nEt qu'on ne retrouve jamais\nÀ celle qu'on voit apparaître\nUne seconde à sa fenêtre\nEt qui, preste, s'évanouit\nMais dont la svelte silhouette\nEst si gracieuse et fluette\nQu'on en demeure épanoui\nÀ la compagne de voyage\nDont les yeux, charmant paysage\nFont paraître court le chemin\nQu'on est seul, peut-être, à comprendre\nEt qu'on laisse pourtant descendre\nSans avoir effleuré la main\nÀ celles qui sont déjà prises\nEt qui, vivant des heures grises\nPrès d'un être trop différent\nVous ont, inutile folie\nLaissé voir la mélancolie\nD'un avenir désespérant\nChères images aperçues\nEspérances d'un jour déçues\nVous serez dans l'oubli demain\nPour peu que le bonheur survienne\nIl est rare qu'on se souvienne\nDes épisodes du chemin\nMais si l'on a manqué sa vie\nOn songe avec un peu d'envie\nÀ tous ces bonheurs entrevus\nAux baisers qu'on n'osa pas prendre\nAux cœurs qui doivent vous attendre\nAux yeux qu'on n'a jamais revus\nAlors, aux soirs de lassitude\nTout en peuplant sa solitude\nDes fantômes du souvenir\nOn pleure les lèvres absentes\nDe toutes ces belles passantes\nQue l'on n'a pas su retenir\nParoliers : Georges Charles Brassens / Antoine Pol\n";

  const ROCK_N_DOLLARS_PAROLES = "ROCK'N'DOLLARS\nDonnez-moi, madame, s'il vous plaît\nDu ketchup pour mon hamburger\nDonnez-moi, madame, s'il vous plaît\nDu gasoline pour mon chopper\nJe serai votre pop star\nJe serai votre king\nC'est une question de dollars\nUne affaire de feeling\nDonnez-moi, madame, s'il vous plaît\nDes décibels pour mon tuner\nDonnez-moi, madame, s'il vous plaît\nDes boots made in Angleterre\nJe serai votre pop star\nJe serai votre king\nC'est une question de dollars\nUne affaire de feeling\nOh, oh, oh, Madame\nEncore un petit effort\nOh, oh, oh, Madame\nJ'ai tant besoin de réconfort\nJe serai votre pop star\nJe serai votre king\nC'est une question de dollars\nUne affaire de feeling\nOh, oh, oh, madame\nDu ketchup pour mon hamburger\nOh, oh, oh, madame\nDu gasoline pour mon chopper\nOh, oh, oh, madame\nEncore un petit effort\nOh, oh, oh, madame\nJ'ai tant besoin de réconfort\nOh, oh, oh, madame\nDes décibels pour mon tuner\nParoliers : William Sheller\n";

  const ILE_SAINT_LOUIS_PAROLES = "L'ÎLE SAINT-LOUIS\nL'île Saint-Louis en ayant marre\nD'être à côté de la Cité\nUn jour a rompu ses amarres\nElle avait soif de liberté\nAvec ses joies avec ses peines\nQui s'en allaient au fil de l'eau\nOn la vit descendre la Seine\nElle se prenait pour un bateau\nQuand on est une île\nOn reste tranquille\nAu coeur de la ville\nC'est ce que l'on dit\nMais un jour arrive\nOn quitte la rive\nEn douce on s'esquive\nPour voir du pays\nDe la mer Noire à la mer Rouge\nDes îles blanches aux îles d'or\nVers l'horizon où rien ne bouge\nPoint n'a trouvé l'île aux trésors\nMais tout au bout de son voyage\nDans un endroit peu fréquenté\nOn lui raconta le naufrage\nL'île au trésor s'était noyée\nQuand on est une île\nOn vogue tranquille\nTrop loin de la ville\nMalgré ce qu'on dit\nMais un jour arrive\nOù l'âme en dérive\nOn songe à la rive\nDu bon vieux Paris\nL'île Saint-Louis a de la peine\nDu pôle Sud au pôle Nord\nL'océan ne vaut pas la Seine\nLe large ne vaut pas le port\nSi l'on a trop de vague à l'âme\nMourir un peu n'est pas partir\nQuand on est île à Notre-Dame\nOn prend le temps de réfléchir\nQuand on est une île\nOn reste tranquille\nAu coeur de la ville\nMoi je vous le dis\nPour les îles sages\nPoint de grands voyages\nLes livres d'images\nSe font à Paris\nParoliers : Francis Claude / Léo Ferré\n";

  const FILLES_AURORE_PAROLES = "LES FILLES DE L'AURORE\nLes filles de l'aurore\nJe peux encore, les retrouver\nElles ont autour du corps\nDe l'amour et de l'or\nQue l'on peut jouer aux dés\nElles ont au fond des yeux\nDes rêves que l'on ignore\nQuand vous dormez encore\nQuand l'aube les voit passer par deux\nEt moi je viens bien après l'aurore\nQuand le soleil, monte à Saint-Jean\nJ'voudrais leur dire que je t'aime encore\nToi qui t'en vas tout le temps\nLes garçons de l'aurore\nGlissent leur corps\nDans des jeans usés\nIls passent des doigts nerveux\nDans leurs cheveux\nEt s'en vont au-dehors\nIls ont au fond des yeux\nLes rêves des plus forts\nLes guerres qu'ils font encore\nQuand l'aube les voit marcher par deux\nEt moi je viens bien après l'aurore\nQuand le soleil, monte à Saint-Jean\nJ'voudrais leur dire que je t'aime encore\nToi qui t'en vas tout le temps\nLes amants de l'aurore\nSe donnent encore\nDans des lits froissés\nAu cœur qui cogne encore\nEst-ce l'amour ou la mort\nQui les garde enlacés\nIls ont au fond des yeux\nDes rêves que j'rêvais fort\nPour que tu restes encore\nQuand l'aube nous gardait tous les deux\nEt je reviens bien après l'aurore\nQuand le soleil, monte à Saint-Jean\nJ'voudrais leur dire que je t'aime encore\nToi qui t'en vas tout le temps\nEt je reviens bien après l'aurore\nQuand le soleil, monte à Saint-Jean\nJ'voudrais leur dire que je t'aime encore\nToi qui t'en vas tout le temps\nJ'voudrais leur dire que je t'aime encore\nToi qui t'en vas tout le temps\nParoliers : William Sheller / Muriel Teodori\n";

  const PRINCES_VILLES_PAROLES = "LES PRINCES DES VILLES\nBriller comme une étoile filante\nC'est l'aventure qui les tente\nEt puis cet étrange pouvoir\nQui s'est glissé dans leur regard\nVivre plus vite que les autres\nAvoir un pied dans le futur\nVivre les rêves qui sont les nôtres\nEt obéir à sa nature\nPuisque rien ne dure vraiment\nEt les princes des villes\nN'ont pas besoin d'armure\nDans les grandes voitures\nLes rêves sont faciles\nEt leurs nuits de vinyl\nSont collées sur les murs\nMais rien n'est vraiment sûr\nEt l'avenir fragile\nPour les princes des villes\nDes idées bizarres\nVibrent au rythme des guitares\nDes rock'n'roll stars\nQu'on les adore, qu'on les jalouse\nComme des maîtresses andalouses\nQu'on leur élève des statues\nQu'on les affiche dans les rues\nMais au matin d'un nouveau jour\nQu'on les piétine, qu'on les insulte\nQu'on établisse de nouveaux cultes\nEt qu'on les oublie pour toujours\nPuisque rien ne dure vraiment\nMais les princes des villes\nN'ont pas besoin d'armure\nDans les grandes voitures\nLes rêves sont faciles\nEt leurs nuits de vinyl\nSont collées sur les murs\nMais rien n'est vraiment sûr\nEt l'avenir fragile\nPour les princes des villes\nDes idées bizarres\nVibrent au rythme des guitares\nDes rock'n'roll stars\nDes rêves et des mots\nVibrent au rythme des pianos\nDu rock'n'roll show\nDes idées bizarres\nVibrent au rythme des guitares\nDes rock'n'roll stars\nDes rêves et des mots\nVibrent au rythme des pianos\nDu rock'n'roll show\nDes idées bizarres\nVibrent au rythme des guitares\nDes rock'n'roll stars\nDes rêves et des mots\nVibrent au rythme des pianos\nDu rock'n'roll show\nDes idées bizarres\nVibrent au rythme des guitares\nDes rock'n'roll stars\nDes rêves et des mots\nVibrent au rythme des pianos\nDu rock'n'roll show\nParoliers : Michel Berger\n";

  const MADAME_NATURE_PAROLES = "MADAME NATURE\nLalala, lalala\nLalala, lalalala\nLalala, lalala\nLalala, lalalala\nSur le bord de ma fenêtre\nAccoudé à l'horizon\nJe regarde ma planète\nS'emmêler dans les saisons\nQuel heureux arrangement\nEt capharnaüm unique\nRéglé on ne sait comment\nComme du papier à musique\nSi d'aventure\nJe vous déçois\nMadame Nature\nComme il se doit\nPromis juré\nDe vous à moi\nJe vais changer\nQue vous soyez au moins une fois\nFière de moi\nLalala, lalala\nLalala, lalalala\nPour nos arbres et nos rivières\nNos montagnes et nos banquises\nSi du haut de nos tours de verre\nOn arrêtait les bêtises\nD'un même abracadabra\nRetapons l'astre magique\nRéglé on ne sait pourquoi\nComme du papier à musique\nSi d'aventure\nJe vous déçois\nMadame Nature\nComme il se doit\nPromis juré\nDe vous à moi\nJe vais changer\nQue vous soyez au moins une fois\nFière de moi\nRas-le-pôle nous dit elle\nEden au bout du rouleau\n(Madame Nature, je vais vous aider)\nÀ chasser le naturel\nIl ne revient pas au galop\n(Madame Nature)\nPour ce qu'il reste d'animaux\nDe solennel et de beau\n(Je vais vous aimer)\nEncore ce merle moqueur\nQui m'invite à lever tête\nDélaisser à la bonne heure\nNos portables et tablettes\nCette chanson fait le sermon\nDe veiller au caillou cosmique\nRéglé oui mais jusqu'à quand\nComme du papier à musique\n(Madame Nature)\nComme du papier à musique\n(Je vais vous aimer)\nSi d'aventure\nJe vous déçois\nMadame Nature\nComme il se doit\nPromis juré\nDe vous à moi\nJe vais changer\nQue vous soyez au moins une fois\nFière de moi\nLalala, lalala\nLalala, lalalala\nLalala, lalala\nLalala, lalalala\nParoles et musique : Guillaume Aldebert\n";

    const morceaux = [
    {
      id: 'la-the-nana',
      titre: 'La the nana',
      auteur: 'Léo Ferré',
      tonalite: 'C',
      tempo: 80,
      fichier: 'data/partitions/la_the_nana.js',
      paroles: LA_THE_NANA_PAROLES,
      /* Temps en secondes, calés sur la partition (3 s / mesure, 11 mesures / tour). */
      points: [
        { id: "s1", nom: "Strophe 1", temps: 0 },
        { id: "s2", nom: "Strophe 2", temps: 15 },
        { id: "s3", nom: "Strophe 3", temps: 30 },
        { id: "s4", nom: "Strophe 4", temps: 48 },
        { id: "s5", nom: "Strophe 5", temps: 63 },
        { id: "s6", nom: "Strophe 6", temps: 81 },
        { id: "s7", nom: "Strophe 7", temps: 96 },
        { id: "s8", nom: "Strophe 8", temps: 114 },
        { id: "s9", nom: "Strophe 9", temps: 129 },
        { id: "cadence", nom: "Cadence", temps: 150 },
        { id: "fin", nom: "Fin", temps: 165 }
      ]
    },
    {
      id: 'syracuse',
      titre: 'Syracuse',
      auteur: 'Henri Salvador',
      tonalite: 'Cm',
      tempo: 120,
      fichier: 'data/partitions/syracuse.js',
      paroles: SYRACUSE_PAROLES,
      /* Temps en secondes, calés sur la partition (2 s / mesure à noire = 120, 34 mesures, 1 tour). */
      points: [
        { id: "s1", nom: "Strophe 1", temps: 0 },
        { id: "s2", nom: "Strophe 2", temps: 16 },
        { id: "s3", nom: "Strophe 3", temps: 32 },
        { id: "s4", nom: "Strophe 4", temps: 48 },
        { id: "tenue", nom: "Tenue", temps: 62 },
        { id: "fin", nom: "Fin", temps: 68 }
      ]
    },
    {
      id: 'est-ce-ainsi-que-les-hommes-vivent',
      titre: 'Est-ce ainsi que les hommes vivent',
      auteur: 'Léo Ferré',
      tonalite: 'Fm',
      tempo: 120,
      fichier: 'data/partitions/est_ce_ainsi_que_les_hommes_vivent.js',
      paroles: EST_CE_AINSI_PAROLES,
      /* 4/4 : 2 s / mesure (noire = 120) ; 3/4 à partir de la mesure 9 : 1,5 s / mesure. */
      points: [
        { id: "s1", nom: "Couplet 1", temps: 0.0 },
        { id: "s2", nom: "Couplet 2", temps: 16.0 },
        { id: "s3", nom: "Refrain 1", temps: 32.0 },
        { id: "s4", nom: "Couplet 3", temps: 50.0 },
        { id: "s5", nom: "Couplet 4", temps: 66.0 },
        { id: "s6", nom: "Refrain 2", temps: 82.0 },
        { id: "s7", nom: "Couplet 5", temps: 100.0 },
        { id: "s8", nom: "Couplet 6", temps: 116.0 },
        { id: "s9", nom: "Refrain 3", temps: 132.0 },
        { id: "s10", nom: "Couplet 7", temps: 150.0 },
        { id: "s11", nom: "Refrain 4", temps: 166.0 },
        { id: "s12", nom: "Coda : « Comme des soleils révolus »", temps: 184.0 },
        { id: "fin", nom: "Fin", temps: 188.5 }
      ]
    },
    {
      id: 'les-feuilles-mortes',
      titre: 'Les feuilles mortes',
      auteur: 'Joseph Kosma',
      tonalite: 'F#m',
      tempo: 70,
      fichier: 'data/partitions/les_feuilles_mortes.js',
      paroles: FEUILLES_MORTES_PAROLES,
      /* noire = 70, 4/4 ; couplet 12 mesures, refrain avec reprise (44 mesures entendues). */
      points: [
        { id: "couplet", nom: "Couplet", temps: 0 },
        { id: "refrain", nom: "Refrain", temps: 41 },
        { id: "reprise", nom: "Reprise", temps: 96 },
        { id: "fin", nom: "Fin", temps: 151 }
      ]
    },
    {
      id: 'les-passantes',
      titre: 'Les passantes',
      auteur: 'Georges Brassens',
      tonalite: 'Am',
      tempo: 120,
      fichier: 'data/partitions/les_passantes.js',
      paroles: PASSANTES_PAROLES,
      /* 6/8, noire = 120 (1,5 s / mesure). Intro 2 mesures, puis 7 strophes. */
      points: [
        { id: "s1", nom: "Strophe 1", temps: 0 },
        { id: "s2", nom: "Strophe 2", temps: 27 },
        { id: "s3", nom: "Strophe 3", temps: 51 },
        { id: "s4", nom: "Strophe 4", temps: 75 },
        { id: "s5", nom: "Strophe 5", temps: 99 },
        { id: "s6", nom: "Strophe 6", temps: 123 },
        { id: "s7", nom: "Strophe 7", temps: 147 },
        { id: "fin", nom: "Fin", temps: 173 }
      ]
    },
    {
      id: 'rock-n-dollars',
      titre: "Rock'n'dollars",
      auteur: "William Sheller",
      tonalite: 'Eb',
      tempo: 120,
      fichier: 'data/partitions/rock_n_dollars.js',
      paroles: ROCK_N_DOLLARS_PAROLES,
      points: [
        { id: "s1", nom: "Couplet 1", temps: 0.0 },
        { id: "s2", nom: "Couplet 2", temps: 32.0 },
        { id: "s3", nom: "Pont 1", temps: 64.0 },
        { id: "s4", nom: "Pont 2", temps: 96.0 },
        { id: "s5", nom: "Fin (reprise des mesures 17–20)", temps: 128.0 },
        { id: "fin", nom: "Fin", temps: 136.0 }
      ]
    },
    {
      id: 'l-ile-saint-louis',
      titre: "L'île Saint-Louis",
      auteur: "Léo Ferré",
      tonalite: 'A',
      tempo: 76,
      fichier: 'data/partitions/l_ile_saint_louis.js',
      paroles: ILE_SAINT_LOUIS_PAROLES,
      points: [
        { id: "s1", nom: "Couplet 1", temps: 0.0 },
        { id: "s2", nom: "Couplet 2", temps: 120.0 },
        { id: "s3", nom: "Couplet 3", temps: 240.0 },
        { id: "fin", nom: "Fin", temps: 360.0 }
      ]
    },
    {
      id: 'les-filles-de-l-aurore',
      titre: "Les filles de l'aurore",
      auteur: "William Sheller / Muriel Teodori",
      tonalite: 'Fm',
      tempo: 96,
      fichier: 'data/partitions/les_filles_de_l_aurore.js',
      paroles: FILLES_AURORE_PAROLES,
      points: [
        { id: "s1", nom: "Couplet 1", temps: 0.0 },
        { id: "s2", nom: "Couplet 2", temps: 93.8 },
        { id: "s3", nom: "Couplet 3", temps: 187.5 },
        { id: "s4", nom: "Refrain final", temps: 281.2 },
        { id: "s5", nom: "Fin (dernier vers repris)", temps: 315.0 },
        { id: "fin", nom: "Fin", temps: 333.8 }
      ]
    },
    {
      id: 'les-princes-des-villes',
      titre: 'Les princes des villes',
      auteur: "Michel Berger",
      tonalite: 'Gm',
      tempo: 116,
      fichier: 'data/partitions/les_princes_des_villes.js',
      paroles: PRINCES_VILLES_PAROLES,
      points: [
        { id: "s1", nom: "Couplet 1 (a)", temps: 0.0 },
        { id: "s2", nom: "Couplet 1 (b)", temps: 18.6 },
        { id: "s3", nom: "Refrain 1 (a)", temps: 35.2 },
        { id: "s4", nom: "Refrain 1 (b) et pont", temps: 56.9 },
        { id: "s5", nom: "Couplet 2 (a)", temps: 90.0 },
        { id: "s6", nom: "Couplet 2 (b)", temps: 108.6 },
        { id: "s7", nom: "Refrain 2 (a)", temps: 125.2 },
        { id: "s8", nom: "Refrain 2 (b) et pont", temps: 146.9 },
        { id: "s9", nom: "Coda 1", temps: 177.9 },
        { id: "s10", nom: "Coda 2", temps: 192.4 },
        { id: "s11", nom: "Coda 3", temps: 204.8 },
        { id: "s12", nom: "Coda 4", temps: 217.2 },
        { id: "s13", nom: "Coda 5", temps: 229.7 },
        { id: "s14", nom: "Coda 6", temps: 242.1 },
        { id: "s15", nom: "Coda 7", temps: 254.5 },
        { id: "fin", nom: "Fin", temps: 266.9 }
      ]
    },
    {
      id: 'madame-nature',
      titre: 'Madame Nature',
      auteur: "Guillaume Aldebert",
      tonalite: 'Em',
      tempo: 120,
      fichier: 'data/partitions/madame_nature.js',
      paroles: MADAME_NATURE_PAROLES,
      points: [
        { id: "s1", nom: "Intro, couplet 1, refrain 1 et 1re fin", temps: 0.0 },
        { id: "s2", nom: "Couplet 2, refrain 2, pont, couplet 3 et 2e fin", temps: 72.0 },
        { id: "s3", nom: "Refrain final (D.S.)", temps: 194.0 },
        { id: "s4", nom: "Coda", temps: 216.0 },
        { id: "fin", nom: "Fin", temps: 226.0 }
      ]
    }
  ];

  global.TEC = global.TEC || {};
  global.TEC.RepertoireData = { morceaux: morceaux };
})(typeof globalThis !== 'undefined' ? globalThis : this);
