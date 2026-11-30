// Simulation : Chute de l’escabeau (proposition à relire par la formatrice).
import type { Scenario } from '../../lib/types';

export const scenario: Scenario = {
  id: 'sim-traumatisme',
  title: 'Chute de l’escabeau',
  theme: 'traumatisme',
  tradeIds: [],
  summary: 'Malik est tombé de son escabeau. Il parle, il veut se relever… et toi, tu fais quoi ?',
  victimStart: 6,
  start: 'e1',
  steps: [
    {
      id: 'e1',
      phase: 'proteger',
      narration:
        'Hall d’un immeuble en rénovation. Un grand bruit : Malik, qui perçait au plafond, est tombé de son escabeau. Il est allongé sur le dos et gémit. L’escabeau est resté penché contre la rampe, juste au-dessus de lui.',
      question: 'Que fais-tu en premier ?',
      choices: [
        {
          text: 'Te glisser sous l’escabeau pour aller vite vers Malik',
          next: 'fin-surAccident',
          quality: 'dangereux',
          impact: -3,
          feedback: 'L’escabeau penché peut tomber à tout moment, sur toi et sur Malik. On supprime d’abord le danger, sinon on fait une deuxième victime.',
        },
        {
          text: 'Retirer l’escabeau et le poser plus loin, sans toucher Malik',
          next: 'e2',
          quality: 'bon',
          impact: 0,
          feedback: 'Bien vu : l’escabeau était un danger persistant. Tu le supprimes sans risque, et tu ne bouges pas la victime.',
        },
        {
          text: 'Appeler les collègues et attendre qu’ils arrivent',
          next: 'e2',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Prévenir les autres est utile, mais tu perds du temps. Tu pouvais retirer l’escabeau toi-même, tout de suite et sans risque.',
        },
      ],
    },
    {
      id: 'e2',
      phase: 'examiner',
      narration:
        'Malik a les yeux ouverts. Il dit : « Mon dos… et mon cou, ça fait mal. » Tu ne vois pas de sang par terre.',
      question: 'Comment l’examines-tu ?',
      choices: [
        {
          text: 'Lui demander de tourner la tête pour voir s’il peut',
          next: 'e2b',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Jamais ! Une douleur au cou après une chute peut cacher une lésion de la colonne. Chaque mouvement de la tête peut aggraver.',
        },
        {
          text: 'Passer ta main sous sa nuque pour sentir si quelque chose est cassé',
          next: 'e3',
          quality: 'mauvais',
          impact: -2,
          feedback: 'En glissant ta main, tu bouges sa tête. Ce n’est pas au SST de chercher une fracture : on lui demande où il a mal, sans le toucher.',
        },
        {
          text: 'Vérifier qu’il ne saigne pas, qu’il respire bien, et lui demander où il a mal, sans le bouger',
          next: 'e3',
          quality: 'bon',
          impact: 0,
          feedback: 'C’est l’ordre de l’aide-mémoire : saignement, étouffement, puis tu le questionnes. Il répond et se plaint du dos et du cou.',
        },
      ],
    },
    {
      id: 'e2b',
      phase: 'secourir',
      narration:
        'Malik tourne la tête et pousse un cri. « Ça me pique dans les doigts… » Il veut recommencer pour te montrer.',
      question: 'Que fais-tu maintenant ?',
      choices: [
        {
          text: 'Lui dire de recommencer doucement, pour voir',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Les picotements dans les doigts sont un signe d’alerte : la moelle épinière est peut-être touchée. Chaque mouvement peut l’aggraver.',
        },
        {
          text: 'Remettre sa tête bien droite avec tes mains',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'On ne replace pas la tête : on la maintient dans la position où on la trouve. Avec des picotements dans les doigts, la bouger, même pour la redresser, peut abîmer la moelle épinière.',
        },
        {
          text: 'Lui dire de ne plus bouger et lui tenir la tête à deux mains, là où elle est',
          next: 'e3',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu rattrapes bien ton erreur. Tu stabilises la tête dans la position où elle se trouve, sans tirer ni la remettre droite.',
        },
      ],
    },
    {
      id: 'e3',
      phase: 'secourir',
      narration:
        'Malik s’agite : « C’est rien, aide-moi à me lever. Le chef va râler si je reste par terre. » Il commence à pousser sur ses coudes.',
      question: 'Comment réagis-tu ?',
      choices: [
        {
          text: 'Lui demander de rester allongé sans bouger la tête, lui expliquer pourquoi et le rassurer',
          next: 'e4',
          quality: 'bon',
          impact: 1,
          feedback: 'Bravo. Tu lui demandes de ne pas bouger, surtout la tête, avec calme et fermeté. Il se sent écouté et accepte de rester allongé.',
        },
        {
          text: 'L’aider à s’asseoir contre le mur, il sera mieux',
          next: 'e3b',
          quality: 'dangereux',
          impact: -3,
          feedback: 'S’asseoir, c’est plier et tourner le dos et le cou. Avec une colonne peut-être blessée, c’est exactement ce qu’il faut éviter.',
        },
        {
          text: 'Le relever à deux et le porter jusqu’au camion pour l’emmener aux urgences',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'On ne transporte jamais une victime de chute soi-même. Les secours ont le matériel pour la déplacer sans bouger la colonne.',
        },
      ],
    },
    {
      id: 'e3b',
      phase: 'secourir',
      narration:
        'À moitié assis, Malik devient tout blanc. Il crie : « Mon cou ! J’ai des fourmis dans les mains ! »',
      question: 'Il est entre assis et couché. Que fais-tu ?',
      choices: [
        {
          text: 'Finir de l’asseoir, ça va passer',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Les fourmis dans les mains montrent que la moelle épinière souffre. Continuer à le bouger peut le rendre paralysé.',
        },
        {
          text: 'Tout arrêter, lui dire de ne plus bouger et tenir sa tête à deux mains dans cette position',
          next: 'e4',
          quality: 'bon',
          impact: 0,
          feedback: 'Bon réflexe : on arrête tout mouvement et on stabilise la tête là où elle est. Les secours feront le reste avec leur matériel.',
        },
        {
          text: 'Le lâcher pour qu’il se recouche tout seul',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'S’il retombe ou se tord pour se recoucher, sa colonne bouge encore. Il fallait arrêter tout mouvement et maintenir la tête.',
        },
      ],
    },
    {
      id: 'e4',
      phase: 'alerter',
      narration:
        'Inès, la plaquiste, arrive en courant. Toi, tu es à genoux près de la tête de Malik.',
      question: 'Comment fais-tu alerter les secours ?',
      choices: [
        {
          text: 'Envoyer Inès chercher le chef de chantier pour qu’il décide',
          next: 'e5',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Le chef peut être prévenu, mais l’alerte ne doit pas attendre. Inès doit d’abord appeler les secours.',
        },
        {
          text: 'Appeler toi-même le 15 et demander à Inès de rester près de Malik',
          next: 'e5',
          quality: 'moyen',
          impact: -1,
          feedback: 'L’alerte part, mais c’est toi qui sais quoi faire pour Malik. Inès peut appeler pendant que tu restes près de lui. Tu lui passes le téléphone.',
        },
        {
          text: 'Demander à Inès d’appeler le 15 (ou le 112), ici, près de toi',
          next: 'e5',
          quality: 'bon',
          impact: 0,
          feedback: 'Parfait : tu restes avec Malik, Inès alerte. À côté de toi, tu peux l’aider pour le message et tu sais que l’alerte est bien donnée.',
        },
      ],
    },
    {
      id: 'e5',
      phase: 'alerter',
      narration:
        'Inès a le 15 au téléphone, à côté de toi. Elle panique : « Qu’est-ce que je leur dis ? »',
      question: 'Quel message lui dictes-tu ?',
      choices: [
        {
          text: 'L’adresse et le hall, une chute d’escabeau, un blessé qui parle et a mal au dos et au cou, qu’on ne bouge pas. Puis attendre qu’on lui dise de raccrocher',
          next: 'e6',
          quality: 'bon',
          impact: 0,
          feedback: 'Message complet : le lieu, ce qui s’est passé, le nombre de victimes, son état et ce que tu fais déjà. Le médecin peut envoyer les bons moyens.',
        },
        {
          text: '« Venez vite, un gars est tombé ! » puis raccrocher',
          next: 'e6',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Sans adresse ni état de la victime, les secours perdent du temps. Et on ne raccroche jamais le premier.',
        },
        {
          text: '« Il est tombé, mais il parle, ce n’est sûrement pas grave »',
          next: 'e6',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Ce n’est pas à toi de juger la gravité. Donne les faits : chute, douleur au dos et au cou. C’est ce qui alerte le médecin.',
        },
      ],
    },
    {
      id: 'e6',
      phase: 'secourir',
      narration:
        'Les secours sont en route. Malik a peur : il cherche ton regard et sa tête bouge un peu.',
      question: 'Que fais-tu en attendant ?',
      choices: [
        {
          text: 'Glisser ton blouson roulé sous sa tête, pour qu’il soit mieux',
          next: 'e7',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Pour glisser le blouson, il faut soulever la tête : c’est un mouvement de trop. On laisse la tête là où elle est.',
        },
        {
          text: 'Te placer derrière sa tête et la maintenir à deux mains, là où elle est',
          next: 'e7',
          quality: 'bon',
          impact: 1,
          feedback: 'C’est le bon geste. Tes mains bloquent la tête sans tirer. Tu lui demandes de te regarder sans tourner la tête.',
        },
        {
          text: 'Le tourner sur le côté pour qu’il soit plus à l’aise',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Le tourner fait bouger toute la colonne. Après une chute, on ne mobilise pas la victime.',
        },
      ],
    },
    {
      id: 'e7',
      phase: 'surveiller',
      narration:
        'Malik a la bouche sèche : « J’ai soif… » Inès lui tend sa bouteille d’eau.',
      question: 'Que dis-tu à Inès ?',
      choices: [
        {
          text: '« Vas-y, juste quelques gorgées »',
          next: 'e8',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Pour boire, il doit lever la tête. Et s’il vomit ou perd connaissance, il peut s’étouffer. On ne donne pas à boire à un blessé.',
        },
        {
          text: '« Donne-lui plutôt un cachet pour la douleur »',
          next: 'e8',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Le SST ne donne pas de médicament de lui-même. Il faudrait aussi le faire boire, donc lui bouger la tête.',
        },
        {
          text: '« Non, on ne lui donne rien à boire. » Et tu expliques à Malik pourquoi, en le rassurant',
          next: 'e8',
          quality: 'bon',
          impact: 0,
          feedback: 'Bien. Pas d’eau, pas de médicament. Tu lui parles calmement : il comprend et reste tranquille.',
        },
      ],
    },
    {
      id: 'e8',
      phase: 'surveiller',
      narration:
        'Malik tremble un peu. Le sol du hall est froid. Tu tiens toujours sa tête.',
      question: 'Que demandes-tu à Inès ?',
      choices: [
        {
          text: 'De le couvrir sans le bouger, puis d’aller ouvrir la porte et guider les secours jusqu’au hall',
          next: 'e9',
          quality: 'bon',
          impact: 1,
          feedback: 'Parfait : couvrir sans soulever, et envoyer quelqu’un au-devant des secours pour qu’ils arrivent vite jusqu’à la victime.',
        },
        {
          text: 'De glisser une couverture sous lui en le soulevant un peu',
          next: 'e9',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Soulever Malik, même un peu, fait bouger sa colonne. On le couvre par-dessus, c’est tout.',
        },
        {
          text: 'De continuer son travail, tu gères',
          next: 'e9',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Tu ne peux pas tout faire en tenant sa tête. Inès peut le couvrir et accueillir les secours : c’est précieux.',
        },
      ],
    },
    {
      id: 'e9',
      phase: 'surveiller',
      narration:
        'Malik parle de moins en moins. Ses yeux se ferment. Tu l’appelles : il ne répond plus.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Le mettre tout de suite en PLS',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'La PLS, c’est quand l’origine n’est pas traumatique. Ici, il est tombé : le retourner fait bouger sa colonne.',
        },
        {
          text: 'Le laisser se reposer, il doit être fatigué',
          next: 'fin-deces',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Il ne répond plus : sa vie est peut-être menacée. Il faut vérifier tout de suite qu’il respire.',
        },
        {
          text: 'Sans lâcher la tête, regarder, écouter et sentir s’il respire',
          next: 'e10',
          quality: 'bon',
          impact: 0,
          feedback: 'Bon réflexe : une victime qui ne répond pas, on vérifie sa respiration. Tu gardes la tête dans l’axe.',
        },
      ],
    },
    {
      id: 'e10',
      phase: 'secourir',
      narration:
        'Son ventre et sa poitrine se soulèvent. Tu sens son souffle sur ta joue. Malik respire, mais ne répond pas.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Commencer les compressions thoraciques',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Il respire : pas de massage cardiaque. Les compressions sont pour une victime qui ne respire pas.',
        },
        {
          text: 'Le mettre en PLS, puisqu’il ne répond pas et respire',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Il ne répond pas et respire, mais il est tombé : c’est traumatique. On le laisse sur le dos et on garde les voies aériennes libres.',
        },
        {
          text: 'Le laisser sur le dos, voies aériennes libres, tête maintenue, et faire rappeler le 15 par Inès pour dire qu’il a perdu connaissance',
          next: 'e11',
          quality: 'bon',
          impact: 1,
          feedback: 'Exactement : origine traumatique, donc sur le dos, voies aériennes libres. Et les secours doivent savoir que son état change.',
        },
      ],
    },
    {
      id: 'e11',
      phase: 'surveiller',
      narration:
        'Tu surveilles sa respiration sans arrêt. Des sirènes. Inès fait entrer les pompiers dans le hall.',
      question: 'Que fais-tu quand ils arrivent ?',
      choices: [
        {
          text: 'Garder la tête jusqu’à ce qu’un pompier prenne le relais, et raconter : la chute, les douleurs, la perte de connaissance',
          next: 'fin-sauve',
          quality: 'bon',
          impact: 1,
          feedback: 'Parfait. Tu passes le relais sans lâcher la tête, et tes infos aident les secours à comprendre ce qui s’est passé.',
        },
        {
          text: 'Lâcher la tête et te reculer pour leur laisser la place',
          next: 'fin-sauve',
          quality: 'moyen',
          impact: -1,
          feedback: 'Ton intention est bonne, mais lâcher d’un coup laisse la tête sans maintien. Attends qu’un secouriste prenne le relais.',
        },
      ],
    },
  ],
  endings: [
    {
      id: 'fin-sauve',
      outcome: 'sauve',
      title: 'Les secours prennent le relais',
      text: 'Un pompier remplace tes mains. Ils posent un collier cervical et glissent Malik sur un matelas qui l’immobilise de la tête aux pieds. À l’hôpital, on trouve une vertèbre du cou abîmée et un choc à la tête, qui explique sa perte de connaissance. Parce qu’il est resté immobile jusqu’aux secours, sa moelle épinière est protégée : avec des soins, il va récupérer.',
    },
    {
      id: 'fin-aggrave',
      outcome: 'aggrave',
      title: 'Un mouvement de trop',
      text: 'Malik avait une vertèbre cassée. En le bougeant, l’os a pu toucher la moelle épinière. Il ne sent plus bien ses jambes et risque de garder des séquelles toute sa vie. Après une chute : on ne le relève pas, on ne le tourne pas, on maintient la tête.',
    },
    {
      id: 'fin-deces',
      outcome: 'deces',
      title: 'Personne n’a surveillé',
      text: 'Allongé sur le dos sans connaissance, Malik n’a plus respiré correctement, et personne ne l’a vu. Quand les secours arrivent, il ne respire plus. Ils ne peuvent pas le ranimer. Une victime qui ne répond plus, on vérifie toujours sa respiration.',
    },
    {
      id: 'fin-surAccident',
      outcome: 'sur_accident',
      title: 'Deux blessés au lieu d’un',
      text: 'En te glissant dessous, tu cognes l’escabeau. Il bascule et tombe sur ta tête et sur les jambes de Malik. Inès doit maintenant gérer deux blessés. Avant d’approcher : on repère et on supprime le danger.',
    },
  ],
  analysis: [
    {
      key: 'danger',
      question: 'Quel était le danger ?',
      choices: [
        { text: 'Le perforateur', correct: false },
        { text: 'La hauteur, qui expose à une chute', correct: true },
        { text: 'Le bruit du chantier', correct: false },
      ],
      explanation: 'Le danger, c’est ce qui peut blesser : ici, travailler en hauteur, avec le risque de tomber.',
    },
    {
      key: 'situation',
      question: 'Quelle était la situation dangereuse ?',
      choices: [
        { text: 'Inès travaillait dans la pièce d’à côté', correct: false },
        { text: 'Malik perçait au plafond, en haut d’un escabeau, les bras levés', correct: true },
        { text: 'Le hall de l’immeuble était froid', correct: false },
      ],
      explanation: 'La situation dangereuse, c’est quand une personne est exposée au danger : Malik en hauteur, en équilibre précaire pour atteindre le plafond.',
    },
    {
      key: 'evenement',
      question: 'Quel a été l’événement déclencheur ?',
      choices: [
        { text: 'Malik a perdu l’équilibre et est tombé de l’escabeau', correct: true },
        { text: 'Malik a eu soif', correct: false },
        { text: 'Malik a perdu connaissance', correct: false },
      ],
      explanation: 'L’événement déclencheur, c’est ce qui transforme la situation dangereuse en accident : la perte d’équilibre et la chute.',
    },
    {
      key: 'dommage',
      question: 'Quel a été le dommage ?',
      choices: [
        { text: 'Un escabeau abîmé', correct: false },
        { text: 'Un retard sur le chantier', correct: false },
        { text: 'Un traumatisme du cou, du dos et de la tête', correct: true },
      ],
      explanation: 'Le dommage, c’est l’atteinte à la santé : un traumatisme de la colonne et un choc à la tête. Une plateforme avec garde-corps aurait évité la chute.',
    },
  ],
};
