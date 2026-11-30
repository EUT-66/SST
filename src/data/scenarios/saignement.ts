// Simulation : coupure à la scie circulaire, saignement abondant (proposition à relire par la formatrice).
import type { Scenario } from '../../lib/types';

export const scenario: Scenario = {
  id: 'sim-saignement',
  title: 'Coupure à la scie circulaire',
  theme: 'saignement',
  tradeIds: [],
  summary: 'Un cri derrière les coffrages : Yanis se tient le bras, et le sang coule vite. Chaque seconde compte.',
  victimStart: 5,
  start: 'e1',
  steps: [
    {
      id: 'e1',
      phase: 'proteger',
      narration:
        'Fin de matinée sur le chantier. Un cri près de la scie circulaire sur table. Yanis, ton collègue, recule en se tenant l’avant-bras. La lame tourne encore, à côté de la planche coincée.',
      question: 'Que fais-tu en premier ?',
      choices: [
        {
          text: 'Je tends le bras par-dessus la table pour dégager la planche coincée.',
          next: 'fin-surAccident',
          quality: 'dangereux',
          impact: -3,
          feedback: 'La lame tourne toujours. Tu mets ta main au même endroit que Yanis : c’est le sur-accident assuré.',
        },
        {
          text: 'J’appuie sur l’arrêt d’urgence de la scie, puis je vais vers Yanis.',
          next: 'e2',
          quality: 'bon',
          impact: 0,
          feedback: 'Bien. Le danger persistant, c’est la lame. Tu la coupes en quelques secondes, sans risque : la zone est sûre pour vous deux.',
        },
        {
          text: 'Je cours vers Yanis et je l’emmène loin de la scie.',
          next: 'e2',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Yanis s’est déjà écarté de la lame. Le déplacer n’était pas utile et la scie reste dangereuse pour les autres. Arrêter la machine était plus simple et plus sûr.',
        },
      ],
    },
    {
      id: 'e2',
      phase: 'examiner',
      narration:
        'Yanis est debout, blanc comme un linge. Le sang coule en flot entre ses doigts et forme une flaque sur la dalle. Il te dit : « J’ai glissé, ça saigne trop ! »',
      question: 'Que constates-tu en premier ?',
      choices: [
        {
          text: 'Il saigne abondamment : il faut arrêter le sang tout de suite.',
          next: 'e3',
          quality: 'bon',
          impact: 0,
          feedback: 'Exactement. « Saigne-t-il abondamment ? », c’est la première question de l’examen. Un saignement abondant passe avant tout le reste.',
        },
        {
          text: 'Je vérifie d’abord s’il respire bien.',
          next: 'e3',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Il te parle : il respire. La première question de l’examen, c’est « saigne-t-il abondamment ? ». Ici la réponse est oui, et il faut agir tout de suite.',
        },
        {
          text: 'Je pars chercher la trousse de secours au bungalow.',
          next: 'e3',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Pendant ce temps, Yanis perd beaucoup de sang. On comprime d’abord avec ce qu’on a sous la main, et on fait apporter la trousse par quelqu’un.',
        },
      ],
    },
    {
      id: 'e3',
      phase: 'secourir',
      narration:
        'Tu es face à Yanis. Le sang gicle d’une entaille profonde au milieu de l’avant-bras. Dans ta poche : un gant jetable. Sur l’établi : un chiffon propre.',
      question: 'Comment arrêtes-tu le saignement ?',
      choices: [
        {
          text: 'Je pose le chiffon sur la plaie, sans trop appuyer pour ne pas lui faire mal.',
          next: 'e3b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Un chiffon posé ne suffit pas. Pour arrêter le sang, il faut appuyer fort, directement sur la plaie.',
        },
        {
          text: 'J’appuie fort sur la plaie à mains nues, sans perdre une seconde.',
          next: 'e4',
          quality: 'moyen',
          impact: 0,
          feedback: 'Le geste freine le sang, c’est l’essentiel. Mais le gant était dans ta poche : protège ta main si possible, et lave-toi les mains après.',
        },
        {
          text: 'Je serre fort le haut de son bras, loin de la plaie.',
          next: 'e3b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Appuyer loin de la plaie n’arrête pas le sang. La compression se fait directement sur l’endroit qui saigne.',
        },
        {
          text: 'J’enfile le gant et j’appuie fort avec la paume, directement sur la plaie.',
          next: 'e4',
          quality: 'bon',
          impact: 1,
          feedback: 'C’est le bon geste : compression directe, forte, avec la main protégée. Le flot de sang ralentit.',
        },
      ],
    },
    {
      id: 'e3b',
      phase: 'secourir',
      narration:
        'Le sang continue de couler sur la dalle : ton geste ne l’arrête pas. Yanis pâlit encore et ses jambes tremblent. « Ça ne s’arrête pas… »',
      question: 'Que fais-tu maintenant ?',
      choices: [
        {
          text: 'Je garde ma position, ça va bien finir par s’arrêter.',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Ce que tu fais n’arrête rien. Yanis perd trop de sang en attendant : son état s’aggrave vite.',
        },
        {
          text: 'Je pars chercher un pansement dans la trousse.',
          next: 'e3b',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Pendant ce temps, le sang coule sans rien pour l’arrêter. D’abord ta main sur la plaie, le matériel viendra après.',
        },
        {
          text: 'J’enfile le gant et j’appuie fort avec la paume, directement sur la plaie.',
          next: 'e4',
          quality: 'bon',
          impact: 1,
          feedback: 'Tu as corrigé ton geste : une compression forte, directement sur la plaie. Le saignement ralentit.',
        },
      ],
    },
    {
      id: 'e4',
      phase: 'secourir',
      narration:
        'Ta main appuie fort sur la plaie. Yanis vacille : « La tête me tourne… Je vais aller m’asseoir au bungalow. »',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Je l’assois sur un tréteau à côté.',
          next: 'e4b',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Assis sur un tréteau, il peut encore tomber. Quand on saigne abondamment, on allonge la victime.',
        },
        {
          text: 'Je le laisse marcher jusqu’au bungalow, en le tenant.',
          next: 'e4b',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Debout, avec tout ce sang perdu, il risque de faire un malaise. Et en marchant, ta compression ne tient pas. On allonge la victime sur place.',
        },
        {
          text: 'Je l’aide à s’allonger par terre, sans relâcher la compression.',
          next: 'e5',
          quality: 'bon',
          impact: 1,
          feedback: 'Parfait. Allongé, il ne risque plus de tomber et il supporte mieux la perte de sang. Ta main n’a pas quitté la plaie.',
        },
      ],
    },
    {
      id: 'e4b',
      phase: 'secourir',
      narration:
        'D’un coup, les jambes de Yanis lâchent et il glisse au sol. Ta main a quitté la plaie : le sang gicle de nouveau. Il ouvre les yeux, très pâle.',
      question: 'Vite, que fais-tu ?',
      choices: [
        {
          text: 'Je le relève pour l’emmener à l’abri.',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Il vient de faire un malaise et saigne sans compression. Le relever, c’est le faire retomber et perdre encore plus de sang.',
        },
        {
          text: 'Je recomprime tout de suite, fort, et je le laisse allongé.',
          next: 'e5',
          quality: 'bon',
          impact: 1,
          feedback: 'Bon rattrapage : compression immédiate et victime allongée. C’est ce qu’il fallait faire dès le début.',
        },
        {
          text: 'Je cours chercher un pansement dans la trousse.',
          next: 'e5',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Pendant que tu cours, le sang coule sans rien pour l’arrêter. À ton retour, tu comprimes enfin, mais il a encore perdu du sang. D’abord ta main, ensuite le matériel.',
        },
      ],
    },
    {
      id: 'e5',
      phase: 'alerter',
      narration:
        'Yanis est au sol, ta main appuie toujours sur la plaie. Mélissa, la cheffe d’équipe, arrive en courant, son téléphone à la main.',
      question: 'Comment fais-tu pour l’alerte ?',
      choices: [
        {
          text: 'Je lâche la plaie une minute pour appeler moi-même les secours.',
          next: 'e5b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Si tu lâches, le saignement reprend. Quelqu’un est là pour alerter : tu fais alerter et tu gardes la compression.',
        },
        {
          text: 'Je crie à Mélissa : « Appelle les secours, vite ! »',
          next: 'e6',
          quality: 'moyen',
          impact: -1,
          feedback: 'L’alerte part, mais sans consignes. Mélissa risque d’oublier une info importante pour les secours.',
        },
        {
          text: 'Je demande à Mélissa d’appeler le 15 et je lui dis quoi dire.',
          next: 'e6',
          quality: 'bon',
          impact: 0,
          feedback: 'Très bien. Tu lui donnes le message : le lieu, ce qui s’est passé, une victime, son état, ce que tu fais. Elle ne raccroche pas la première et revient te confirmer.',
        },
      ],
    },
    {
      id: 'e5b',
      phase: 'alerter',
      narration:
        'Tu as le SAMU au téléphone. Mais sans ta main, le sang coule de nouveau sur la dalle. Yanis gémit, de plus en plus pâle. Mélissa est juste à côté.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Je demande à Yanis d’appuyer lui-même pendant que je finis l’appel.',
          next: 'e6',
          quality: 'moyen',
          impact: -1,
          feedback: 'Faire comprimer la victime, c’est possible. Mais Yanis faiblit et appuie mal. Mélissa pouvait prendre le téléphone.',
        },
        {
          text: 'Je passe le téléphone à Mélissa et je recomprime fort la plaie.',
          next: 'e6',
          quality: 'bon',
          impact: 1,
          feedback: 'Bon réflexe : Mélissa continue l’appel et suit les consignes du médecin, toi tu arrêtes le sang.',
        },
        {
          text: 'Je finis tranquillement l’appel, je comprimerai après.',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Pendant tout l’appel, Yanis saigne sans rien pour l’arrêter. Le saignement abondant ne peut pas attendre.',
        },
      ],
    },
    {
      id: 'e6',
      phase: 'secourir',
      narration:
        'Tu appuies de toutes tes forces depuis un moment. Pourtant, le sang continue de couler entre tes doigts. Mélissa revient : « Les secours arrivent. Je t’ai rapporté la trousse, il y a un garrot dedans. »',
      question: 'La compression ne marche pas. Que fais-tu ?',
      choices: [
        {
          text: 'Je pose le garrot quelques centimètres au-dessus de la plaie et je serre jusqu’à l’arrêt du sang.',
          next: 'e7',
          quality: 'bon',
          impact: 2,
          feedback: 'C’est ça. Compression inefficace sur un membre : garrot, entre la plaie et le cœur, serré jusqu’à ce que le sang s’arrête.',
        },
        {
          text: 'Je continue juste à comprimer en attendant les secours.',
          next: 'e6b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Ta compression est bien faite, mais elle ne suffit pas. Quand la compression est inefficace, on passe au garrot.',
        },
        {
          text: 'Je pose le garrot sur le poignet, sous la plaie.',
          next: 'e6b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Le sang arrive du cœur, donc d’au-dessus de la plaie. Un garrot posé en dessous ne l’arrête pas.',
        },
      ],
    },
    {
      id: 'e6b',
      phase: 'secourir',
      narration:
        'Le sang coule toujours. Yanis a les lèvres grises, il dit qu’il a froid et il répond de plus en plus lentement.',
      question: 'Dernière chance : que fais-tu ?',
      choices: [
        {
          text: 'J’attends, les secours vont bientôt arriver.',
          next: 'fin-deces',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Yanis a déjà perdu beaucoup de sang. Attendre sans arrêter le saignement, c’est le laisser se vider.',
        },
        {
          text: 'Je pose le garrot au-dessus de la plaie, côté épaule, et je serre jusqu’à l’arrêt du sang.',
          next: 'e7',
          quality: 'bon',
          impact: 1,
          feedback: 'Bon rattrapage. Le garrot, bien placé au-dessus de la plaie et bien serré, arrête enfin le saignement.',
        },
      ],
    },
    {
      id: 'e7',
      phase: 'secourir',
      narration: 'Le garrot est serré. Le sang ne coule plus. Yanis souffle : « Ça serre fort, ça fait mal… »',
      question: 'Et maintenant ?',
      choices: [
        {
          text: 'Je note l’heure de pose et je laisse le garrot bien visible.',
          next: 'e8',
          quality: 'bon',
          impact: 0,
          feedback: 'Parfait. Les secours doivent savoir depuis quand le garrot est posé, et le voir tout de suite. Tu n’y touches plus.',
        },
        {
          text: 'Je le desserre un peu pour qu’il ait moins mal.',
          next: 'e7b',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Un garrot ne se desserre jamais. Seuls les secours y touchent. Tu comprends sa douleur, mais tu le rassures sans desserrer.',
        },
        {
          text: 'Je cache le bras sous ma veste pour qu’il ne voie pas le sang.',
          next: 'e8',
          quality: 'mauvais',
          impact: -1,
          feedback: 'L’intention est gentille, mais le garrot doit rester visible. Et tu n’as pas noté l’heure de pose pour les secours.',
        },
      ],
    },
    {
      id: 'e7b',
      phase: 'secourir',
      narration: 'Dès que tu desserres, le sang gicle de nouveau. Yanis ferme les yeux à moitié.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Je resserre jusqu’à l’arrêt du sang, je note l’heure et je n’y touche plus.',
          next: 'e8',
          quality: 'bon',
          impact: 1,
          feedback: 'Tu as rattrapé ton erreur. Le garrot reste serré et visible, et les secours sauront depuis quand il est posé.',
        },
        {
          text: 'J’enlève le garrot et je recomprime à la main.',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'La compression à la main ne marchait déjà pas. Sans garrot, Yanis recommence à perdre beaucoup de sang.',
        },
        {
          text: 'Je laisse comme ça, le sang va bien finir par s’arrêter.',
          next: 'fin-deces',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Un saignement de cette force ne s’arrête pas tout seul. Il fallait resserrer immédiatement.',
        },
      ],
    },
    {
      id: 'e8',
      phase: 'surveiller',
      narration: 'Yanis est allongé, le saignement est arrêté. Il tremble : « J’ai froid… et j’ai soif. »',
      question: 'Que fais-tu en attendant les secours ?',
      choices: [
        {
          text: 'Je lui donne un peu d’eau de ma gourde.',
          next: 'e9',
          quality: 'mauvais',
          impact: -1,
          feedback: 'On ne donne rien à boire : il sera peut-être opéré. Explique-lui pourquoi et suis les conseils des secours.',
        },
        {
          text: 'Je retourne ranger la scie pendant qu’il se repose.',
          next: 'e9',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Ton rôle, c’est de rester près de Yanis jusqu’aux secours. Son état peut changer d’une minute à l’autre.',
        },
        {
          text: 'Je le couvre sans cacher le garrot, je lui parle et je le surveille.',
          next: 'e9',
          quality: 'bon',
          impact: 1,
          feedback: 'Très bien. Tu le protèges du froid, tu le rassures, et tu surveilles qu’il répond, qu’il respire et que le sang ne coule plus. Si son état change, on rappelle les secours.',
        },
      ],
    },
    {
      id: 'e9',
      phase: 'alerter',
      narration: 'Tu entends une sirène au loin. Le chantier est grand, avec des engins devant le portail.',
      question: 'Comment aides-tu les secours à arriver vite ?',
      choices: [
        {
          text: 'J’enlève le garrot pour que les secours voient bien la plaie.',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Surtout pas ! Le sang gicle de nouveau aussitôt. Le garrot, seuls les secours y touchent.',
        },
        {
          text: 'Je ne fais rien de spécial, ils vont bien nous trouver.',
          next: 'fin-sauve',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Les secours perdent du temps à chercher le blessé sur le chantier. Il faut toujours envoyer quelqu’un à leur rencontre.',
        },
        {
          text: 'Je demande à Mélissa d’aller au portail pour les guider jusqu’ici.',
          next: 'fin-sauve',
          quality: 'bon',
          impact: 1,
          feedback: 'Bien joué. Quelqu’un accueille les secours et leur ouvre le chemin, pendant que tu restes près de Yanis.',
        },
      ],
    },
  ],
  endings: [
    {
      id: 'fin-sauve',
      outcome: 'sauve',
      title: 'Les secours prennent le relais',
      text: 'Les secours arrivent près de Yanis. Tu leur dis ce que tu as fait et depuis quand le garrot est posé. Ils le prennent en charge et l’emmènent à l’hôpital. Grâce à ton action rapide, il a gardé assez de sang : il s’en sortira.',
    },
    {
      id: 'fin-aggrave',
      outcome: 'aggrave',
      title: 'Trop de sang perdu',
      text: 'Le saignement n’a pas été arrêté assez vite. Quand les secours arrivent, Yanis est inconscient et en état de choc. Il est transporté en urgence, dans un état grave. Retiens : comprimer fort et tout de suite, allonger, et garrot si la compression ne suffit pas.',
    },
    {
      id: 'fin-deces',
      outcome: 'deces',
      title: 'Le saignement ne s’est pas arrêté',
      text: 'Yanis a perdu trop de sang. Malgré les efforts des secours, il ne peut pas être sauvé. Un saignement abondant peut tuer en quelques minutes : quand la compression ne suffit pas, le garrot doit être posé sans attendre, et ne jamais être desserré.',
    },
    {
      id: 'fin-surAccident',
      outcome: 'sur_accident',
      title: 'Deux blessés au lieu d’un',
      text: 'Ta main a touché la lame encore en rotation. Te voilà blessé à ton tour, et personne ne peut s’occuper de Yanis. Avant d’approcher, on supprime le danger : ici, un simple appui sur l’arrêt d’urgence suffisait.',
    },
  ],
  analysis: [
    {
      key: 'danger',
      question: 'Quel était le danger ?',
      choices: [
        { text: 'La poussière de bois.', correct: false },
        { text: 'La lame de la scie circulaire en rotation.', correct: true },
        { text: 'Le bruit de la machine.', correct: false },
      ],
      explanation: 'Le danger, c’est ce qui peut blesser : ici, la lame qui tourne. La poussière et le bruit sont aussi des risques, mais ils n’ont pas causé cet accident.',
    },
    {
      key: 'situation',
      question: 'Quelle était la situation dangereuse ?',
      choices: [
        { text: 'Yanis range les tréteaux loin de la scie arrêtée.', correct: false },
        { text: 'Mélissa passe dans l’allée avec son téléphone.', correct: false },
        { text: 'Yanis pousse une planche avec les mains tout près de la lame.', correct: true },
      ],
      explanation: 'La situation dangereuse, c’est quand une personne se trouve exposée au danger : les mains de Yanis près de la lame en marche.',
    },
    {
      key: 'evenement',
      question: 'Quel a été l’événement déclencheur ?',
      choices: [
        { text: 'La planche se coince et sa main glisse vers la lame.', correct: true },
        { text: 'La scie tombe en panne.', correct: false },
        { text: 'Mélissa appelle Yanis depuis le bungalow.', correct: false },
      ],
      explanation: 'L’événement, c’est ce qui fait passer de la situation dangereuse à l’accident : la planche coince, la main part vers la lame.',
    },
    {
      key: 'dommage',
      question: 'Quel a été le dommage ?',
      choices: [
        { text: 'Une entorse du poignet.', correct: false },
        { text: 'Une brûlure de la main.', correct: false },
        { text: 'Une coupure profonde de l’avant-bras qui saigne abondamment.', correct: true },
      ],
      explanation: 'Le dommage, c’est la blessure : une coupure profonde avec un saignement abondant, qui menace la vie si on n’agit pas vite.',
    },
  ],
};
