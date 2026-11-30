// Simulation : arrêt cardiaque après une électrisation (proposition à relire par la formatrice).
import type { Scenario } from '../../lib/types';

export const scenario: Scenario = {
  id: 'sim-arret',
  title: 'Il ne respire plus',
  theme: 'arret',
  tradeIds: [],
  summary: 'Un cri près du coffret électrique, puis plus rien : Karim est au sol et chaque seconde compte.',
  victimStart: 2,
  start: 'e1',
  steps: [
    {
      id: 'e1',
      phase: 'proteger',
      narration:
        'Il a plu toute la nuit sur le chantier. Les pieds dans une flaque, Karim branche la bétonnière sur le coffret électrique avec une vieille rallonge, écrasée par une brouette. Tu es à deux pas du coffret. Un cri : il s’effondre dans la flaque, la main encore sur la rallonge, là où la gaine est ouverte.',
      question: 'Que fais-tu en premier ?',
      choices: [
        {
          text: 'Je l’attrape par le bras pour le décoller du câble',
          next: 'fin-surAccident',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Karim est peut-être encore sous tension. En le touchant, le courant passe aussi par toi. Toujours couper le courant avant de toucher la victime.',
        },
        {
          text: 'Je coupe le courant au coffret (arrêt d’urgence) sans toucher Karim',
          next: 'e2',
          quality: 'bon',
          impact: 0,
          feedback: 'C’est ça. Le danger électrique est toujours là : tu le supprimes en coupant le courant, sans jamais toucher Karim ni le câble avant.',
        },
        {
          text: 'Je cours au bungalow chercher le chef de chantier',
          next: 'e2',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Le chef revient avec toi et coupe le courant, mais une minute précieuse est perdue. Le coffret était à deux pas : tu pouvais couper le courant tout de suite, sans risque.',
        },
      ],
    },
    {
      id: 'e2',
      phase: 'examiner',
      narration:
        'Le courant est coupé : le voyant du coffret est éteint, la bétonnière s’est arrêtée. Karim est allongé sur le côté, immobile. Il ne saigne pas et ne fait aucun bruit d’étouffement. Paul, son collègue, SST lui aussi, arrive en courant.',
      question: 'Que fais-tu maintenant ?',
      choices: [
        {
          text: 'Je le mets tout de suite en PLS',
          next: 'e3',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Trop tôt : tu ne sais pas encore s’il répond, ni s’il respire. La PLS n’est que pour une victime qui ne répond pas mais qui respire.',
        },
        {
          text: 'Je lui parle fort et lui demande de serrer mes mains',
          next: 'e3',
          quality: 'bon',
          impact: 0,
          feedback: 'Bien. Pas de saignement abondant, il ne s’étouffe pas : tu vérifies maintenant s’il répond, dans l’ordre de l’examen.',
        },
        {
          text: 'Je regarde d’abord la brûlure sur sa main',
          next: 'e3',
          quality: 'moyen',
          impact: -1,
          feedback: 'La brûlure compte, mais elle n’est pas ce qui menace sa vie tout de suite. Vérifie d’abord s’il répond et s’il respire.',
        },
      ],
    },
    {
      id: 'e3',
      phase: 'examiner',
      narration: 'Karim ne réagit pas. Il ne répond pas, il ne serre pas tes mains. Ses lèvres sont grises.',
      question: 'Comment vérifies-tu s’il respire ?',
      choices: [
        {
          text: 'Je cherche son pouls au poignet',
          next: 'e4',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Le SST ne cherche pas le pouls : c’est long et peu fiable. Il regarde si la victime respire.',
        },
        {
          text: 'Je le mets sur le dos, je bascule sa tête en arrière, j’élève son menton, puis je regarde, écoute et sens 10 secondes au plus',
          next: 'e4',
          quality: 'bon',
          impact: 0,
          feedback: 'Parfait. Sur le dos, voies aériennes libérées : tu peux voir si son ventre et sa poitrine se soulèvent, entendre et sentir son souffle.',
        },
        {
          text: 'Je le secoue et j’attends qu’il se réveille',
          next: 'e4',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Il ne répond déjà pas : attendre ne sert à rien. Il faut savoir tout de suite s’il respire.',
        },
      ],
    },
    {
      id: 'e4',
      phase: 'alerter',
      narration:
        'Rien ne bouge. Sa poitrine ne se soulève pas, tu ne sens aucun souffle sur ta joue. Karim ne respire pas. Paul est à côté de toi, téléphone en main. Léa, la conductrice d’engin, arrive aussi.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Paul appelle le 15 et on attend les secours : on n’ose pas le toucher',
          next: 'e4b',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Sans massage, le cerveau de Karim ne reçoit plus d’oxygène. Chaque minute sans compressions fait baisser ses chances. Masser et faire apporter le DAE, c’est justement le rôle du SST.',
        },
        {
          text: 'J’envoie Léa chercher le DAE, j’appelle moi-même le 15 et je masserai après l’appel',
          next: 'e5',
          quality: 'mauvais',
          impact: -2,
          feedback: 'L’alerte est indispensable, mais Paul était là, téléphone en main. Fais alerter et commence à masser tout de suite : c’est autant de temps gagné.',
        },
        {
          text: '« Paul, appelle le 15, donne l’adresse : il ne respire plus après une électrisation. Léa, rapporte le DAE du bungalow ! » Et je masse',
          next: 'e5',
          quality: 'bon',
          impact: 0,
          feedback: 'Exactement. Tu fais alerter, tu fais apporter le DAE et tu commences tout de suite la réanimation. Paul donne le lieu, ce qui s’est passé, l’état de Karim, ce que vous faites, et il ne raccroche pas le premier.',
        },
      ],
    },
    {
      id: 'e4b',
      phase: 'secourir',
      narration:
        'Paul a appelé le 15. Le médecin au téléphone demande : « Est-ce que quelqu’un masse ? » Personne. Karim est toujours immobile, de plus en plus gris.',
      question: 'Que fais-tu maintenant ?',
      choices: [
        {
          text: 'Je commence tout de suite les compressions et j’envoie Léa chercher le DAE',
          next: 'e5',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu te rattrapes. Il n’est jamais trop tard pour commencer : sans toi, ses chances sont nulles.',
        },
        {
          text: 'On continue d’attendre, les secours vont arriver',
          next: 'fin-deces',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Les secours mettent plusieurs minutes à arriver. Sans massage ni défibrillateur pendant tout ce temps, le cœur ne repart presque jamais.',
        },
      ],
    },
    {
      id: 'e5',
      phase: 'secourir',
      narration: 'Karim est sur le dos, sur le sol dur. Tu te mets à genoux à côté de lui.',
      question: 'Comment fais-tu les compressions ?',
      choices: [
        {
          text: 'D’une seule main, doucement, pour ne pas lui casser de côtes',
          next: 'e6',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Doucement, le sang ne circule pas. Il faut appuyer fort, les deux mains au milieu de la poitrine. Une côte qui casse se soigne, un cœur arrêté non.',
        },
        {
          text: 'Mains l’une sur l’autre au milieu de la poitrine, bras tendus, j’appuie fort et vite : 30 compressions, puis 2 insufflations, et je recommence',
          next: 'e6',
          quality: 'bon',
          impact: 1,
          feedback: 'C’est le bon geste : 30 compressions à un rythme de 100 à 120 par minute, 2 insufflations, et tu enchaînes les cycles sans t’arrêter.',
        },
        {
          text: 'Je fais seulement du bouche-à-bouche',
          next: 'e6',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Souffler sans masser ne suffit pas : c’est le massage qui fait circuler le sang jusqu’au cerveau. Les compressions passent en premier.',
        },
      ],
    },
    {
      id: 'e6',
      phase: 'secourir',
      narration:
        'Tu en es à ton deuxième cycle quand Léa arrive en courant avec la mallette du défibrillateur. Le torse de Karim est trempé par la flaque.',
      question: 'Que faites-vous ?',
      choices: [
        {
          text: 'Je continue de masser pendant que Léa allume le DAE, sèche son torse et colle les électrodes comme sur le dessin',
          next: 'e7',
          quality: 'bon',
          impact: 1,
          feedback: 'Parfait. Le DAE se met en place dès qu’il arrive, et le massage ne s’arrête pas pendant ce temps. Il suffit de suivre ce que dit l’appareil.',
        },
        {
          text: 'J’arrête de masser et on lit ensemble la notice du DAE',
          next: 'e6b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Pas besoin de notice : une fois allumé, le DAE parle et explique tout. Et chaque pause dans le massage fait chuter la circulation du sang.',
        },
        {
          text: 'Je finis d’abord 5 cycles, on posera le DAE ensuite',
          next: 'e7',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Le DAE doit être mis en œuvre le plus tôt possible. Plus le choc arrive tôt, plus le cœur a de chances de repartir.',
        },
      ],
    },
    {
      id: 'e6b',
      phase: 'secourir',
      narration:
        'Vous cherchez dans les pages de la notice. Une longue minute passe. Personne ne masse. Karim est de plus en plus gris.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'On cherche encore comment on branche les électrodes',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Pendant tout ce temps, le cerveau de Karim est resté sans oxygène. Le massage ne doit presque jamais s’arrêter.',
        },
        {
          text: 'Je reprends tout de suite les compressions et Léa allume le DAE : il va nous guider',
          next: 'e7',
          quality: 'bon',
          impact: 0,
          feedback: 'Bon réflexe. Tu relances la circulation sans attendre, et le DAE allumé dit à Léa quoi faire, étape par étape.',
        },
      ],
    },
    {
      id: 'e7',
      phase: 'secourir',
      narration: 'Les électrodes sont collées. Le DAE annonce d’une voix forte : « Analyse en cours. Ne touchez pas le patient. »',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Je continue de masser, il ne faut jamais s’arrêter',
          next: 'e7b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Pendant l’analyse, le DAE « écoute » le cœur. Si tu bouges Karim, il ne peut pas savoir si un choc est nécessaire.',
        },
        {
          text: 'J’enlève mes mains et je dis à tous : « On ne touche plus ! »',
          next: 'e8',
          quality: 'bon',
          impact: 0,
          feedback: 'Oui. Personne ne touche Karim pendant l’analyse : le DAE doit pouvoir lire le rythme du cœur sans être gêné.',
        },
      ],
    },
    {
      id: 'e7b',
      phase: 'secourir',
      narration: 'Le DAE répète : « Mouvement détecté. Ne touchez pas le patient. » L’analyse n’avance pas.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Je lâche tout de suite et je fais reculer tout le monde',
          next: 'e8',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu te rattrapes vite. Le DAE peut enfin analyser le cœur de Karim.',
        },
        {
          text: 'Je continue, l’appareil doit être en panne',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Le DAE n’est pas en panne : il ne peut pas analyser tant qu’on touche la victime. Le choc qui aurait pu sauver Karim arrive beaucoup trop tard.',
        },
      ],
    },
    {
      id: 'e8',
      phase: 'secourir',
      narration:
        'Le DAE annonce : « Choc recommandé. Écartez-vous du patient. Appuyez sur le bouton orange. » Paul, inquiet, a posé la main sur l’épaule de Karim.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'J’appuie tout de suite sur le bouton',
          next: 'e9',
          quality: 'dangereux',
          impact: -2,
          feedback: 'Paul sursaute et lâche Karim : il a reçu une partie de la décharge. Avant d’appuyer, on vérifie toujours que plus personne ne touche la victime.',
        },
        {
          text: 'Je n’ose pas appuyer, j’attends les pompiers',
          next: 'e9',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Paul retire sa main, mais tu hésites. Le DAE répète sa consigne et tu finis par appuyer : des secondes précieuses perdues. S’il demande un choc, c’est qu’il en faut un : suis ses instructions.',
        },
        {
          text: '« Paul, lâche-le ! » Je vérifie que personne ne touche Karim, puis j’appuie',
          next: 'e9',
          quality: 'bon',
          impact: 2,
          feedback: 'Parfait. Personne ne touche, tu délivres le choc. Tu as suivi les instructions du DAE sans hésiter.',
        },
      ],
    },
    {
      id: 'e9',
      phase: 'secourir',
      narration: 'Le corps de Karim sursaute. Le DAE annonce : « Choc délivré. Commencez la réanimation. » Karim ne bouge toujours pas.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Je reprends tout de suite 30 compressions et 2 insufflations, électrodes en place et DAE allumé',
          next: 'e10',
          quality: 'bon',
          impact: 1,
          feedback: 'Exactement. Après le choc, le cœur a besoin du massage. Le DAE reste branché : il refera une analyse tout seul.',
        },
        {
          text: 'Je le mets en PLS : le choc a dû faire repartir son cœur',
          next: 'fin-deces',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Karim ne respire toujours pas. En PLS, personne ne masse plus : le peu de chances qu’il avait disparaît. On suit le DAE et on continue la réanimation.',
        },
        {
          text: 'Je décolle les électrodes, le choc est fait',
          next: 'e10',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Les électrodes restent collées et le DAE allumé jusqu’à l’arrivée des secours : il refera des analyses et pourra donner un autre choc.',
        },
      ],
    },
    {
      id: 'e10',
      phase: 'secourir',
      narration:
        'Tu masses depuis un moment. Tes bras brûlent, tes compressions deviennent moins fortes. Paul se met à genoux en face de toi.',
      question: 'Que faites-vous ?',
      choices: [
        {
          text: 'On arrête : ça fait longtemps, ça ne marche pas',
          next: 'fin-deces',
          quality: 'dangereux',
          impact: -4,
          feedback: 'On ne s’arrête jamais de soi-même. La réanimation continue jusqu’à ce que les secours prennent le relais.',
        },
        {
          text: 'Paul prend le relais vite, et on change toutes les 2 minutes en suivant le DAE',
          next: 'e11',
          quality: 'bon',
          impact: 1,
          feedback: 'Bien. À deux, vous vous relayez toutes les 2 minutes, en changeant vite : le massage reste efficace sans longue pause.',
        },
        {
          text: 'Je fais une pause pour souffler, Paul reprendra quand il sera prêt',
          next: 'e11',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Pendant ta pause, plus personne ne masse. Le relais doit se faire en quelques secondes, sans temps mort.',
        },
      ],
    },
    {
      id: 'e11',
      phase: 'alerter',
      narration: 'Au loin, tu entends une sirène. Le chantier est grand, avec deux portails, et l’entrée est encombrée par une livraison.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Personne n’y va, ils vont bien nous trouver',
          next: 'e12',
          quality: 'moyen',
          impact: -1,
          feedback: 'Les secours risquent de chercher le bon portail et de perdre du temps. Quelqu’un doit aller les accueillir.',
        },
        {
          text: 'On arrête tous les deux pour aller leur faire signe',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Le massage ne doit pas s’arrêter. Il fallait envoyer quelqu’un d’autre au-devant des secours.',
        },
        {
          text: 'J’envoie Léa au portail pour guider les secours, Paul et moi on continue',
          next: 'e12',
          quality: 'bon',
          impact: 0,
          feedback: 'C’est ça : une personne va au-devant des secours et les guide au plus près de la victime, pendant que la réanimation continue.',
        },
      ],
    },
    {
      id: 'e12',
      phase: 'surveiller',
      narration: 'Les pompiers arrivent avec Léa. Leur chef te dit : « Continuez, on s’installe. »',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Je m’arrête dès qu’ils entrent, ils sont là maintenant',
          next: 'fin-sauve',
          quality: 'moyen',
          impact: -1,
          feedback: 'On continue jusqu’à ce que les secours prennent vraiment le relais et disent d’arrêter. Quelques secondes sans massage comptent aussi.',
        },
        {
          text: 'Je continue jusqu’à ce qu’ils prennent le relais, puis je leur dis : électrisation, courant coupé, heure de l’arrêt, un choc donné',
          next: 'fin-sauve',
          quality: 'bon',
          impact: 1,
          feedback: 'Parfait. Tu continues jusqu’au relais et tu transmets ce que tu sais : ces informations aident les secours à soigner Karim.',
        },
      ],
    },
  ],
  endings: [
    {
      id: 'fin-sauve',
      outcome: 'sauve',
      title: 'Le cœur de Karim repart',
      text: 'Les pompiers poursuivent la réanimation avec leur matériel, et le cœur de Karim repart. Il est transporté à l’hôpital. Le courant coupé, le massage et le DAE posé au plus tôt lui ont donné toutes ses chances.',
    },
    {
      id: 'fin-aggrave',
      outcome: 'aggrave',
      title: 'Trop longtemps sans massage',
      text: 'Les secours font repartir le cœur de Karim, mais son cerveau est resté trop longtemps sans oxygène. Il gardera peut-être des séquelles graves. Le massage presque sans pause et le DAE au plus tôt font toute la différence.',
    },
    {
      id: 'fin-deces',
      outcome: 'deces',
      title: 'Karim ne s’en sort pas',
      text: 'Malgré les efforts des secours, le cœur de Karim ne repart pas. Sans massage et sans défibrillateur, ses chances baissent à chaque minute. Ce qui sauve, c’est la chaîne : alerter, masser, défibriller, jusqu’à l’arrivée des secours.',
    },
    {
      id: 'fin-surAccident',
      outcome: 'sur_accident',
      title: 'Deux victimes au lieu d’une',
      text: 'En touchant Karim encore sous tension, tu reçois toi aussi une décharge et tu t’effondres. Il y a maintenant deux victimes, et Paul doit tout gérer seul. Face à un danger électrique : on coupe le courant avant de toucher.',
    },
  ],
  analysis: [
    {
      key: 'danger',
      question: 'Quel était le danger ?',
      choices: [
        { text: 'La bétonnière', correct: false },
        { text: 'Le courant électrique dans la rallonge', correct: true },
        { text: 'La pluie', correct: false },
      ],
      explanation: 'Le danger, c’est ce qui peut faire mal : ici, le courant électrique qui passait dans la rallonge.',
    },
    {
      key: 'situation',
      question: 'Quelle était la situation dangereuse ?',
      choices: [
        { text: 'Karim branche une rallonge à la gaine ouverte, les pieds dans une flaque', correct: true },
        { text: 'Karim travaille sur un chantier sous la pluie', correct: false },
        { text: 'Karim s’effondre dans la flaque', correct: false },
      ],
      explanation: 'La situation dangereuse, c’est quand une personne est exposée au danger : Karim manipule une rallonge abîmée, sur un sol mouillé.',
    },
    {
      key: 'evenement',
      question: 'Quel a été l’événement déclencheur ?',
      choices: [
        { text: 'La brouette a écrasé la rallonge', correct: false },
        { text: 'Il a plu toute la nuit', correct: false },
        { text: 'La main de Karim touche le fil à nu de la rallonge', correct: true },
      ],
      explanation: 'L’événement, c’est le moment où le danger atteint la personne : sa main entre en contact avec le fil à nu et le courant le traverse.',
    },
    {
      key: 'dommage',
      question: 'Quel a été le dommage ?',
      choices: [
        { text: 'Une rallonge à jeter', correct: false },
        { text: 'Une électrisation avec un arrêt cardiaque', correct: true },
        { text: 'Une chute dans la flaque', correct: false },
      ],
      explanation: 'Le dommage, c’est l’atteinte à la santé : le courant a provoqué un arrêt du cœur, et une brûlure à la main.',
    },
  ],
};
