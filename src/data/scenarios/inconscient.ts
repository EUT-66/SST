// Simulation : Malaise dans le garage (proposition à relire par la formatrice).
import type { Scenario } from '../../lib/types';

export const scenario: Scenario = {
  id: 'sim-inconscient',
  title: 'Malaise dans le garage',
  theme: 'inconscient',
  tradeIds: [],
  summary: 'Inès sort du garage en courant : Yanis est par terre et ne lui répond plus.',
  victimStart: 4,
  start: 'e1',
  steps: [
    {
      id: 'e1',
      phase: 'proteger',
      narration:
        'Rénovation d’un garage, porte basculante à moitié fermée. Inès, l’apprentie, sort en courant : « Yanis ne me répond plus ! » Depuis la porte, tu vois un groupe électrogène qui tourne juste à l’entrée. Ça sent fort les gaz d’échappement. Yanis est allongé par terre à 3 mètres, un escabeau à côté de lui.',
      question: 'Que fais-tu en premier ?',
      choices: [
        { text: 'Courir vers Yanis pour le secouer', next: 'fin-surAccident', quality: 'dangereux', impact: -3, feedback: 'Le gaz d’échappement contient du monoxyde de carbone : il ne se voit pas, il ne se sent pas, et il endort. Si tu fonces dedans, tu peux tomber à côté de Yanis.' },
        { text: 'Ouvrir grand la porte et couper le groupe électrogène à l’entrée', next: 'e2', quality: 'bon', impact: 0, feedback: 'Bien. Tu supprimes la source du danger sans entrer dans le garage, et tu fais entrer l’air.' },
        { text: 'Crier à Yanis de sortir, depuis la porte', next: 'e1b', quality: 'mauvais', impact: -1, feedback: 'Il ne répond déjà plus à Inès : il ne sortira pas seul. Et pendant ce temps, le moteur continue de remplir le garage de gaz.' },
      ],
    },
    {
      id: 'e1b',
      phase: 'proteger',
      narration: 'Yanis ne bouge pas. Le moteur tourne toujours, le garage se remplit de fumée bleutée. Inès tousse à côté de toi.',
      question: 'Que fais-tu maintenant ?',
      choices: [
        { text: 'Entrer le chercher, le moteur en marche', next: 'fin-surAccident', quality: 'dangereux', impact: -3, feedback: 'Tant que le moteur tourne, l’air du garage est toxique. Tu risques de devenir la deuxième victime.' },
        { text: 'Ouvrir la porte en grand et couper le groupe électrogène', next: 'e2', quality: 'bon', impact: 0, feedback: 'Oui : d’abord supprimer le danger, depuis l’entrée, sans risque pour toi.' },
      ],
    },
    {
      id: 'e2',
      phase: 'proteger',
      narration:
        'Le moteur est coupé, la porte est grande ouverte. Mais l’air du garage sent encore fort l’échappement, et ça va mettre du temps à s’aérer. Yanis est bien visible, à 3 mètres, rien ne gêne le passage.',
      question: 'Que fais-tu ?',
      choices: [
        { text: 'L’examiner sur place, dans le garage', next: 'e2b', quality: 'mauvais', impact: -2, feedback: 'L’air est encore toxique : Yanis continue à respirer le gaz, et toi aussi.' },
        { text: 'Entrer avec un masque anti-poussière pour rester plus longtemps', next: 'fin-surAccident', quality: 'dangereux', impact: -3, feedback: 'Un masque anti-poussière ne filtre pas les gaz. Il te donne une fausse impression de sécurité.' },
        { text: 'Dégagement d’urgence : le tirer vite dehors, à l’air libre', next: 'e3', quality: 'bon', impact: 1, feedback: 'C’est le bon cas : danger réel, immédiat, qui menace sa vie, et Yanis est visible, facile à atteindre, rien ne gêne. Tu le sors sans t’attarder.' },
      ],
    },
    {
      id: 'e2b',
      phase: 'proteger',
      narration: 'Tu t’accroupis près de Yanis. Au bout de quelques secondes, tu as mal à la tête et tout tourne un peu.',
      question: 'Que fais-tu ?',
      choices: [
        { text: 'Le tirer tout de suite dehors, à l’air libre', next: 'e3', quality: 'bon', impact: 0, feedback: 'Bon réflexe : ce mal de tête est un signal d’alarme. Dehors, vous respirez enfin de l’air propre, toi et lui.' },
        { text: 'Rester encore un peu pour bien l’examiner', next: 'fin-surAccident', quality: 'dangereux', impact: -3, feedback: 'Mal de tête et vertiges : le gaz agit déjà sur toi. Il faut sortir tout de suite.' },
      ],
    },
    {
      id: 'e3',
      phase: 'examiner',
      narration: 'Yanis est allongé sur le dos, dehors, au grand air. Tu ne vois aucun saignement. Il ne fait aucun bruit d’étouffement, il ne bouge pas.',
      question: 'Comment vérifies-tu s’il répond ?',
      choices: [
        { text: 'Lui verser de l’eau froide sur le visage', next: 'e4', quality: 'mauvais', impact: -1, feedback: 'Ça ne sert à rien et ça peut le gêner pour respirer. Une question simple et un ordre simple suffisent.' },
        { text: 'Lui parler : « Tu m’entends ? Serre-moi la main, ouvre les yeux »', next: 'e4', quality: 'bon', impact: 0, feedback: 'Exactement : des questions et des ordres simples, en lui prenant les mains.' },
        { text: 'Le gifler pour le réveiller', next: 'e4', quality: 'mauvais', impact: -1, feedback: 'On ne frappe pas une victime. Lui parler et lui demander de serrer ta main suffit.' },
      ],
    },
    {
      id: 'e4',
      phase: 'examiner',
      narration: 'Yanis ne répond pas. Il ne serre pas ta main, il n’ouvre pas les yeux.',
      question: 'Que fais-tu maintenant ?',
      choices: [
        { text: 'Chercher son pouls au poignet', next: 'e5', quality: 'mauvais', impact: -1, feedback: 'Le SST ne cherche pas le pouls : c’est long et peu fiable. La question est : respire-t-il ?' },
        { text: 'Basculer sa tête en arrière, élever le menton, puis regarder, écouter, sentir 10 secondes', next: 'e5', quality: 'bon', impact: 0, feedback: 'Parfait. Tu libères les voies aériennes, puis tu vérifies la respiration 10 secondes au maximum.' },
        { text: 'Regarder sa poitrine une bonne minute, sans toucher sa tête', next: 'e5', quality: 'mauvais', impact: -1, feedback: 'Sans basculer la tête, la langue peut bloquer le passage de l’air. Et une minute, c’est trop long : 10 secondes au plus.' },
      ],
    },
    {
      id: 'e5',
      phase: 'examiner',
      narration: 'Son ventre et sa poitrine se soulèvent, tu entends et tu sens son souffle sur ta joue : Yanis respire. Mais tu repenses à l’escabeau, juste à côté de lui.',
      question: 'Avant de le mettre en position, que fais-tu ?',
      choices: [
        { text: 'Demander à Inès s’il est tombé ou s’il s’est cogné', next: 'e6', quality: 'bon', impact: 0, feedback: 'Très bien. Après une chute, pas de PLS : on le laisse sur le dos, voies aériennes libres. Il faut donc savoir.' },
        { text: 'Le mettre en PLS tout de suite, sans poser de question', next: 'e6', quality: 'mauvais', impact: -1, feedback: 'Attention au piège : un escabeau à côté, c’est peut-être une chute. Si Yanis était tombé, le tourner pourrait aggraver une blessure du dos ou du cou. Il faut d’abord savoir.' },
        { text: 'Le laisser comme ça et attendre qu’il se réveille', next: 'e6', quality: 'mauvais', impact: -2, feedback: 'Sur le dos, sans personne pour lui tenir la tête, sa langue ou un vomissement peuvent lui boucher la gorge. Il faut agir.' },
      ],
    },
    {
      id: 'e6',
      phase: 'secourir',
      narration:
        'Inès est sûre d’elle : « Il était descendu de l’escabeau. Il m’a dit qu’il avait mal à la tête et envie de vomir. Il s’est assis contre le mur, puis il s’est allongé tout doucement. Il ne s’est pas cogné. » Ce n’est donc pas une chute : c’est le gaz qui lui a fait perdre connaissance.',
      question: 'Que fais-tu pour Yanis ?',
      choices: [
        { text: 'L’asseoir contre le mur et lui faire boire de l’eau', next: 'e6b', quality: 'dangereux', impact: -3, feedback: 'Il ne répond pas : il ne peut pas avaler. L’eau peut partir dans ses poumons, et assis, sa tête tombe en avant et bloque sa respiration.' },
        { text: 'Le laisser sur le dos, tête basculée en arrière', next: 'e7', quality: 'moyen', impact: -1, feedback: 'C’est la position pour une victime tombée ou quand on ne sait pas ce qui s’est passé. Ici, on sait : c’est un malaise, la PLS le protège mieux s’il vomit.' },
        { text: 'Le mettre en position latérale de sécurité (PLS)', next: 'e7', quality: 'bon', impact: 1, feedback: 'Oui : il ne répond pas, il respire, et ce n’est pas un traumatisme. Sur le côté, la langue ne bloque pas la gorge et un vomissement s’écoule dehors.' },
      ],
    },
    {
      id: 'e6b',
      phase: 'secourir',
      narration: 'Assis, Yanis glisse. Sa tête tombe sur sa poitrine, l’eau coule de sa bouche et il fait un drôle de bruit de ronflement.',
      question: 'Que fais-tu ?',
      choices: [
        { text: 'Continuer à lui donner à boire pour le réveiller', next: 'fin-deces', quality: 'dangereux', impact: -4, feedback: 'Ce ronflement montre que l’air passe mal. Lui donner encore à boire, c’est boucher ses voies respiratoires.' },
        { text: 'L’allonger sur le dos, basculer la tête, puis le mettre en PLS', next: 'e7', quality: 'bon', impact: 1, feedback: 'Bien rattrapé. Tu rouvres le passage de l’air, et sur le côté, l’eau et un éventuel vomissement s’écoulent par la bouche.' },
      ],
    },
    {
      id: 'e7',
      phase: 'alerter',
      narration: 'Yanis est en PLS, il respire. Inès est à côté de toi, son téléphone à la main.',
      question: 'Comment fais-tu alerter ?',
      choices: [
        { text: 'Inès envoie un message au chef de chantier et attend sa réponse', next: 'e8', quality: 'mauvais', impact: -2, feedback: 'On prévient le chef, mais après les secours. Attendre une réponse, c’est perdre de précieuses minutes.' },
        { text: 'Inès appelle le 18 et dit juste : « Venez vite, un malaise ! »', next: 'e8', quality: 'moyen', impact: -1, feedback: 'Le bon réflexe, mais le message est trop court : les secours doivent savoir où, quoi, combien, dans quel état, ce qui a été fait.' },
        { text: 'Inès appelle le 15 et tu lui dictes le message complet', next: 'e8', quality: 'bon', impact: 0, feedback: 'Parfait : l’adresse du chantier, un malaise après des gaz d’échappement dans un garage, une victime, qui ne répond pas mais respire, mise en PLS. Et elle ne raccroche pas la première.' },
      ],
    },
    {
      id: 'e8',
      phase: 'surveiller',
      narration: 'Les secours sont en route. Yanis est toujours en PLS, il respire doucement.',
      question: 'Que fais-tu en attendant les secours ?',
      choices: [
        { text: 'Aller avec Inès au portail pour guider les secours', next: 'e10', quality: 'mauvais', impact: -2, feedback: 'Tu laisses Yanis seul : personne ne voit si sa respiration change. Une seule personne va au-devant des secours, l’autre reste près de la victime.' },
        { text: 'Rester près de lui, le couvrir, regarder sa respiration sans arrêt ; Inès va au portail accueillir les secours', next: 'e9', quality: 'bon', impact: 1, feedback: 'Exactement. La surveillance doit être permanente, et quelqu’un guide les secours jusqu’à vous.' },
        { text: 'Vérifier sa respiration toutes les cinq minutes en téléphonant au chef', next: 'e9', quality: 'moyen', impact: -1, feedback: 'Prévenir le chef, d’accord, mais pas en surveillant de loin : sa respiration peut s’arrêter à tout moment. Il faut le regarder en permanence.' },
      ],
    },
    {
      id: 'e9',
      phase: 'surveiller',
      narration: 'Quelques minutes plus tard, Yanis gémit et bouge un peu la main. Il ouvre à moitié les yeux, mais ne dit rien de clair.',
      question: 'Que fais-tu ?',
      choices: [
        { text: 'Le laisser en PLS, lui parler, le rassurer et continuer à surveiller', next: 'fin-sauve', quality: 'bon', impact: 1, feedback: 'Très bien. Il n’est pas encore bien réveillé : il reste sur le côté, couvert, et tu ne le quittes pas des yeux.' },
        { text: 'L’asseoir et lui donner un verre d’eau', next: 'fin-fausseRoute', quality: 'mauvais', impact: -2, feedback: 'Il est encore à moitié inconscient : il avale mal et peut vomir. On ne donne rien à boire.' },
      ],
    },
    {
      id: 'e10',
      phase: 'secourir',
      narration: 'Quand tu reviens, Yanis ne bouge plus du tout. Tu le remets sur le dos, tu bascules sa tête : pendant 10 secondes, rien. Ni souffle, ni mouvement de la poitrine. Il ne respire plus.',
      question: 'Que fais-tu ?',
      choices: [
        { text: 'Le remettre en PLS et attendre les secours', next: 'fin-deces', quality: 'dangereux', impact: -4, feedback: 'La PLS, c’est pour une victime qui respire. Sans respiration, sans massage, le cerveau meurt en quelques minutes.' },
        { text: 'Masser tout de suite, seul, sans rien demander à Inès', next: 'e11', quality: 'mauvais', impact: -1, feedback: 'Masser vite, c’est essentiel. Mais il fallait faire prévenir les secours du changement et faire apporter le défibrillateur. Heureusement, Inès y pense seule : du temps est perdu pour le DAE.' },
        { text: 'Inès rappelle les secours et va chercher le défibrillateur ; tu commences 30 compressions et 2 insufflations', next: 'e11', quality: 'bon', impact: 1, feedback: 'Exactement : faire alerter, faire apporter le DAE, et masser sans attendre.' },
      ],
    },
    {
      id: 'e11',
      phase: 'secourir',
      narration: 'Tu masses depuis un moment, tu es essoufflé. Inès arrive en courant avec le défibrillateur du chantier.',
      question: 'Que fais-tu ?',
      choices: [
        { text: 'Arrêter le massage pour te reposer en attendant les secours', next: 'fin-deces', quality: 'dangereux', impact: -4, feedback: 'Sans massage, le sang ne circule plus du tout. On s’arrête seulement quand les secours prennent le relais, ou si la victime se remet à respirer.' },
        { text: 'Allumer le DAE, coller les électrodes et suivre ses consignes, en arrêtant le massage le moins possible', next: 'fin-aggrave', quality: 'bon', impact: 1, feedback: 'Parfait. Le DAE analyse le cœur et dit quoi faire. Si Inès est formée, vous pouvez vous relayer au massage.' },
      ],
    },
  ],
  endings: [
    {
      id: 'fin-sauve',
      outcome: 'sauve',
      title: 'Yanis se réveille',
      text: 'Inès guide les secours jusqu’à vous. Ils donnent de l’oxygène à Yanis et l’emmènent à l’hôpital pour soigner l’intoxication. Il a été sorti vite du gaz, mis sur le côté et surveillé sans relâche : il se réveille dans l’ambulance. Les pompiers aèrent le garage avant que quiconque y retourne.',
    },
    {
      id: 'fin-aggrave',
      outcome: 'aggrave',
      title: 'Il repart, mais de loin',
      text: 'Les secours prennent le relais du massage et du DAE. Le cœur de Yanis repart, et il est emmené en réanimation. Ton massage et le défibrillateur lui ont donné une chance. Mais personne ne l’a vu s’arrêter de respirer : il est resté plusieurs minutes sans oxygène, et des séquelles sont possibles. Une victime qui ne répond pas ne se laisse jamais seule.',
    },
    {
      id: 'fin-fausseRoute',
      outcome: 'aggrave',
      title: 'L’eau est partie dans les poumons',
      text: 'À moitié réveillé, Yanis avale de travers, tousse et vomit. Une partie passe dans ses poumons. Les secours l’emmènent à l’hôpital : en plus de l’intoxication, il a une infection des poumons à soigner. Tant qu’une victime n’est pas bien réveillée, elle reste en PLS et on ne lui donne rien à boire.',
    },
    {
      id: 'fin-deces',
      outcome: 'deces',
      title: 'Les secours arrivent trop tard',
      text: 'Quand les secours arrivent, Yanis ne respire plus depuis plusieurs minutes. Ils tentent la réanimation, sans succès. Une victime qui ne répond pas doit garder les voies aériennes libres, et si elle ne respire plus : massage et défibrillateur, sans attendre.',
    },
    {
      id: 'fin-surAccident',
      outcome: 'sur_accident',
      title: 'Deux victimes au lieu d’une',
      text: 'Dans le garage, la tête te tourne, tes jambes deviennent molles et tu t’effondres à côté de Yanis. Inès doit appeler les secours pour deux personnes, et les pompiers doivent entrer avec des appareils respiratoires. Le monoxyde de carbone ne se voit pas et ne se sent pas : on supprime le danger avant d’entrer.',
    },
  ],
  analysis: [
    {
      key: 'danger',
      question: 'Quel était le danger ?',
      choices: [
        { text: 'L’escabeau', correct: false },
        { text: 'Le gaz d’échappement (monoxyde de carbone) du groupe électrogène', correct: true },
        { text: 'La porte basculante', correct: false },
      ],
      explanation: 'Le danger, c’est ce qui peut faire du mal : ici, le monoxyde de carbone rejeté par le moteur, un gaz invisible et sans odeur qui empêche le sang de transporter l’oxygène.',
    },
    {
      key: 'situation',
      question: 'Quelle était la situation dangereuse ?',
      choices: [
        { text: 'Yanis travaillait sur un escabeau', correct: false },
        { text: 'Yanis travaillait seul le soir', correct: false },
        { text: 'Yanis travaillait dans un garage presque fermé, avec un moteur thermique qui tournait à l’intérieur', correct: true },
      ],
      explanation: 'La situation dangereuse, c’est quand une personne est exposée au danger : un moteur thermique dans un local mal aéré, et quelqu’un qui travaille dedans.',
    },
    {
      key: 'evenement',
      question: 'Quel a été l’événement déclencheur ?',
      choices: [
        { text: 'Yanis a respiré le gaz qui s’est accumulé dans le garage', correct: true },
        { text: 'Yanis est tombé de l’escabeau', correct: false },
        { text: 'Inès est sortie du garage', correct: false },
      ],
      explanation: 'Le gaz s’est accumulé et Yanis l’a respiré pendant qu’il travaillait. Il n’est pas tombé : Inès l’a vu s’asseoir puis s’allonger.',
    },
    {
      key: 'dommage',
      question: 'Quel a été le dommage ?',
      choices: [
        { text: 'Une fracture du poignet', correct: false },
        { text: 'Une intoxication : Yanis a perdu connaissance', correct: true },
        { text: 'Une brûlure au contact du moteur', correct: false },
      ],
      explanation: 'Le dommage, c’est l’atteinte à la santé : une intoxication au monoxyde de carbone qui a fait perdre connaissance à Yanis. Prévention : jamais de moteur thermique dans un local fermé.',
    },
  ],
};
