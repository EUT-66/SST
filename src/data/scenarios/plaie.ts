// Simulation : Le rejet de la scie (proposition à relire par la formatrice).
import type { Scenario } from '../../lib/types';

export const scenario: Scenario = {
  id: 'sim-plaie',
  title: 'Le rejet de la scie',
  theme: 'plaie',
  tradeIds: [],
  summary: 'Un morceau de bois part de la scie à table et se plante dans le ventre de Mathis. La lame tourne encore.',
  victimStart: 6,
  start: 'e1',
  steps: [
    {
      id: 'e1',
      phase: 'proteger',
      narration:
        'Sur le chantier, Mathis recoupe une petite cale sur la scie circulaire à table, debout dans l’axe de la lame, sans poussoir. Un claquement : la lame attrape la cale et la renvoie vers lui. Mathis recule en criant, un morceau de bois pointu planté dans le ventre. Il est debout, juste à côté de la table, et la lame tourne toujours.',
      question: 'Que fais-tu en premier ?',
      choices: [
        {
          text: 'Tu enlèves vite les chutes de bois restées près de la lame',
          next: 'fin-surAccident',
          quality: 'dangereux',
          impact: -3,
          feedback: 'La lame tourne encore. Mettre la main près d’elle, c’est risquer de te faire happer. On supprime d’abord le danger.',
        },
        {
          text: 'Tu appuies sur le bouton d’arrêt d’urgence de la scie',
          next: 'e2',
          quality: 'bon',
          impact: 0,
          feedback: 'Bien. Le bouton d’arrêt d’urgence est fait pour ça : en une seconde, le danger est supprimé, sans te mettre en risque.',
        },
        {
          text: 'Tu cours couper le courant au coffret électrique du chantier',
          next: 'e2',
          quality: 'moyen',
          impact: -1,
          feedback: 'Couper le courant arrête bien la scie, mais le coffret est loin et Mathis reste seul. L’arrêt d’urgence, juste à côté de toi, est plus rapide.',
        },
        {
          text: 'Tu tires Mathis par le bras pour l’éloigner de la scie',
          next: 'e2',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Le dégagement d’urgence, c’est quand on ne peut pas supprimer le danger. Ici, un bouton suffit. En le tirant, tu fais bouger le bois planté dans son ventre.',
        },
      ],
    },
    {
      id: 'e2',
      phase: 'examiner',
      narration:
        'La scie s’arrête. Mathis est plié en deux, les mains de chaque côté du morceau de bois, long comme un doigt. Son tee-shirt est taché de rouge autour.',
      question: 'Que vérifies-tu en premier ?',
      choices: [
        {
          text: 'Tu cours chercher la trousse de secours au bungalow',
          next: 'e3',
          quality: 'moyen',
          impact: -1,
          feedback: 'La trousse peut servir, mais d’abord on examine la victime. Quelques secondes suffisent pour savoir si sa vie est menacée.',
        },
        {
          text: 'Tu lui prends le pouls au poignet',
          next: 'e3',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Prendre le pouls ne fait pas partie de l’examen du SST. Tu perds du temps. On suit l’ordre de l’aide-mémoire.',
        },
        {
          text: 'Tu regardes s’il saigne abondamment',
          next: 'e3',
          quality: 'bon',
          impact: 0,
          feedback: 'Oui. C’est la première question de l’examen : un saignement abondant passe avant tout le reste.',
        },
      ],
    },
    {
      id: 'e3',
      phase: 'examiner',
      narration:
        'Le sang suinte un peu autour du bois, mais ça ne coule pas et il n’y a pas de flaque. Mathis respire vite et te répond : « J’ai trop mal ! Enlève-le, s’il te plaît ! »',
      question: 'Il te supplie de retirer le morceau de bois. Que fais-tu ?',
      choices: [
        {
          text: 'Tu tires doucement sur le bois pour le soulager',
          next: 'e3b',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Il ne faut jamais retirer un corps étranger. Il bouche peut-être un vaisseau : en l’enlevant, tu peux déclencher un gros saignement.',
        },
        {
          text: 'Tu casses le bout qui dépasse pour qu’il gêne moins',
          next: 'e4',
          quality: 'mauvais',
          impact: -2,
          feedback: 'En cassant le bois, tu le fais bouger dans la plaie et tu abîmes ce qu’il y a dessous. On n’y touche pas du tout.',
        },
        {
          text: 'Tu refuses calmement et tu lui demandes de ne pas y toucher',
          next: 'e4',
          quality: 'bon',
          impact: 1,
          feedback: 'Exact. On ne retire jamais un corps étranger. Expliquer pourquoi l’aide à accepter : le bois limite peut-être le saignement.',
        },
        {
          text: 'Tu le laisses le retirer lui-même, c’est son choix',
          next: 'e3b',
          quality: 'dangereux',
          impact: -4,
          feedback: 'La douleur le pousse à faire une erreur grave. C’est à toi de le protéger : on ne retire pas un corps étranger, même la victime.',
        },
      ],
    },
    {
      id: 'e3b',
      phase: 'secourir',
      narration:
        'Le bois est sorti. Aussitôt, le sang coule fort de la plaie et goutte sur le sol. Mathis devient pâle et vacille.',
      question: 'Il saigne abondamment. Que fais-tu ?',
      choices: [
        {
          text: 'Tu cherches un garrot dans la trousse',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Un garrot se pose sur un bras ou une jambe, jamais sur le ventre. Pendant que tu cherches, le sang continue de couler.',
        },
        {
          text: 'Tu remets le morceau de bois dans la plaie',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Surtout pas : tu ajoutes une nouvelle blessure et tu n’arrêtes pas le saignement. Il faut comprimer.',
        },
        {
          text: 'Tu appuies fort sur la plaie avec ta paume, protégée si possible, et tu l’allonges',
          next: 'e3c',
          quality: 'bon',
          impact: 1,
          feedback: 'C’est le bon réflexe : compression directe, tout de suite, et victime allongée. Sous ta main, le sang s’arrête.',
        },
      ],
    },
    {
      id: 'e3c',
      phase: 'alerter',
      narration:
        'Tu comprimes, Mathis est allongé. Sous ta main, ça ne coule plus. Yanis, ton collègue, arrive en courant, son téléphone à la main.',
      question: 'Comment fais-tu pour l’alerte ?',
      choices: [
        {
          text: 'Tu lâches la plaie pour appeler toi-même',
          next: 'e3d',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Dès que tu lâches, ça saigne de nouveau. Tu reprends vite la compression, mais Mathis a encore perdu du sang. Quand quelqu’un est là, tu fais alerter et tu gardes la compression.',
        },
        {
          text: 'Tu fais appeler le 15 par Yanis et tu continues d’appuyer',
          next: 'e3d',
          quality: 'bon',
          impact: 0,
          feedback: 'Parfait : Yanis alerte, toi tu comprimes. Il donne le lieu, ce qui s’est passé, le nombre de victimes, l’état de Mathis et ce que tu fais. Il ne raccroche pas le premier.',
        },
      ],
    },
    {
      id: 'e3d',
      phase: 'surveiller',
      narration:
        'Les secours sont en route. Mathis est blanc, il tremble et dit qu’il a soif. Yanis demande : « Je vais ouvrir le portail ? »',
      question: 'Que fais-tu en attendant les secours ?',
      choices: [
        {
          text: 'Tu gardes la compression, tu le fais couvrir, tu lui parles, et Yanis va ouvrir',
          next: 'fin-justesse',
          quality: 'bon',
          impact: 1,
          feedback: 'Oui : la compression ne s’arrête pas avant les secours. Tu couvres, tu rassures, et quelqu’un guide les secours.',
        },
        {
          text: 'Tu lui donnes un peu d’eau pour le calmer',
          next: 'fin-justesse',
          quality: 'mauvais',
          impact: -1,
          feedback: 'On ne donne pas à boire à une victime blessée au ventre. Il pourrait devoir être opéré.',
        },
        {
          text: 'Tu lâches la compression pour aller toi-même ouvrir le portail',
          next: 'fin-deces',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Sans compression, le saignement reprend aussitôt. C’est Yanis qui doit y aller, pas toi.',
        },
      ],
    },
    {
      id: 'e4',
      phase: 'secourir',
      narration:
        'Mathis a compris, il n’y touche plus. Il est toujours debout, plié en deux, et ses jambes tremblent.',
      question: 'Comment l’installes-tu ?',
      choices: [
        {
          text: 'Tu l’assois contre la pile de bastaings',
          next: 'e5',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Assis, c’est la position d’une plaie au thorax. Pour une plaie au ventre, on l’allonge sur le dos, jambes fléchies, pour relâcher les muscles du ventre.',
        },
        {
          text: 'Tu l’emmènes à pied au bungalow pour qu’il s’allonge au chaud',
          next: 'e4b',
          quality: 'dangereux',
          impact: -3,
          feedback: 'On ne fait pas marcher une victime qui a une plaie grave : il peut faire un malaise, et le bois bouge à chaque pas.',
        },
        {
          text: 'Tu l’allonges sur le dos, jambes fléchies, sans toucher au bois',
          next: 'e5',
          quality: 'bon',
          impact: 1,
          feedback: 'C’est la position d’attente pour une plaie de l’abdomen : à plat dos, jambes fléchies. Le ventre se relâche et la douleur diminue.',
        },
        {
          text: 'Tu le mets en position latérale de sécurité',
          next: 'e5',
          quality: 'mauvais',
          impact: -2,
          feedback: 'La PLS, c’est pour une victime qui ne répond pas et qui respire. Mathis te parle. En plus, sur le côté, le bois peut bouger.',
        },
      ],
    },
    {
      id: 'e4b',
      phase: 'secourir',
      narration:
        'Mathis se met debout et fait quelques pas. D’un coup, il devient tout blanc, ses jambes lâchent et il s’accroche à ton épaule.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu le remets debout et vous continuez, c’est bientôt fini',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Il fait un malaise. S’il tombe, il peut se cogner et le bois peut s’enfoncer. Il faut l’allonger tout de suite.',
        },
        {
          text: 'Tu l’assois sur un seau retourné',
          next: 'e5',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Assis sur un seau, il peut tomber, et ce n’est pas la bonne position. Pour une plaie au ventre : allongé, jambes fléchies.',
        },
        {
          text: 'Tu l’accompagnes au sol, sur le dos, jambes fléchies, sans toucher au bois',
          next: 'e5',
          quality: 'bon',
          impact: 1,
          feedback: 'Bien rattrapé. Allongé, jambes fléchies, il ne risque plus de tomber et son ventre se relâche.',
        },
      ],
    },
    {
      id: 'e5',
      phase: 'alerter',
      narration:
        'Mathis est allongé par terre. Il a mal et il a peur. Yanis, ton collègue, arrive en courant, son téléphone à la main.',
      question: 'Qui prévient les secours, et qui appeler ?',
      choices: [
        {
          text: 'Tu demandes à Yanis d’appeler le 15 pendant que tu restes avec Mathis',
          next: 'e6',
          quality: 'bon',
          impact: 0,
          feedback: 'Oui. Tu fais alerter par la personne présente et tu restes près de la victime. Le 15, c’est le SAMU ; le 18 ou le 112 conviennent aussi.',
        },
        {
          text: 'Tu appelles d’abord le chef de chantier pour savoir quoi faire',
          next: 'e6',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Tu perds du temps. Une plaie grave, ce sont les secours qu’on appelle d’abord. Le chef sera prévenu ensuite.',
        },
        {
          text: 'Vous attendez un peu, ça saigne peu, ça va peut-être passer',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Un objet planté dans le ventre, c’est une plaie grave, même si ça saigne peu. Il faut alerter tout de suite.',
        },
      ],
    },
    {
      id: 'e6',
      phase: 'alerter',
      narration: 'Yanis a le SAMU au bout du fil. Il te regarde : « Qu’est-ce que je leur dis ? »',
      question: 'Quel message lui fais-tu passer ?',
      choices: [
        {
          text: '« Mon collègue est blessé, venez vite ! », puis il raccroche',
          next: 'e7',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Trop court : les secours ne savent ni où aller, ni quoi apporter. Et on ne raccroche jamais le premier.',
        },
        {
          text: 'Le lieu et l’accès, ce qui s’est passé, un blessé conscient, bois planté dans le ventre, ce que vous avez fait',
          next: 'e7',
          quality: 'bon',
          impact: 0,
          feedback: 'Message complet : le lieu, ce qui s’est passé, le nombre de victimes, son état et ce que vous avez fait. Yanis attend qu’on lui dise de raccrocher.',
        },
        {
          text: 'Il demande au médecin si on peut retirer le bois',
          next: 'e7',
          quality: 'moyen',
          impact: -1,
          feedback: 'Le médecin répondra non. Mieux vaut d’abord donner le message complet : le lieu, ce qui s’est passé, l’état de Mathis et ce que vous avez fait.',
        },
      ],
    },
    {
      id: 'e7',
      phase: 'alerter',
      narration:
        'Le médecin a envoyé les pompiers. Le chantier est grand, entouré de barrières, et le portail est fermé à clé.',
      question: 'Comment les secours vont-ils trouver Mathis ?',
      choices: [
        {
          text: 'Ils ont l’adresse, ils se débrouilleront',
          next: 'e8',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Portail fermé, chantier grand : ils vont perdre de précieuses minutes. Quelqu’un doit aller les accueillir.',
        },
        {
          text: 'Tu y vas toi-même et tu laisses Mathis seul',
          next: 'e8',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Mathis ne doit pas rester seul : il pourrait bouger ou faire un malaise. Yanis peut y aller à ta place.',
        },
        {
          text: 'Yanis ouvre le portail et guide les secours jusqu’à vous',
          next: 'e8',
          quality: 'bon',
          impact: 0,
          feedback: 'Exact. On envoie quelqu’un au-devant des secours et on leur ouvre le chemin jusqu’à la victime.',
        },
      ],
    },
    {
      id: 'e8',
      phase: 'surveiller',
      narration: 'Mathis tremble. « J’ai froid… et j’ai soif. Donne-moi ma bouteille. Et laisse-moi me lever, j’en peux plus d’être par terre. »',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu le couvres, tu ne lui donnes pas à boire, tu lui parles et tu le rassures',
          next: 'e9',
          quality: 'bon',
          impact: 1,
          feedback: 'Oui : couvrir, réconforter, garder la position. Pas de boisson, car il sera peut-être opéré.',
        },
        {
          text: 'Tu le laisses se relever, s’il se sent mieux',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Il doit garder la position d’attente jusqu’aux secours. Debout, il fait un malaise, tombe, et le bois bouge dans son ventre.',
        },
        {
          text: 'Tu lui donnes quelques gorgées d’eau',
          next: 'e9',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Avec une plaie au ventre, on ne donne rien à boire. Il pourrait devoir être opéré.',
        },
      ],
    },
    {
      id: 'e9',
      phase: 'surveiller',
      narration:
        'Les minutes passent. Mathis parle moins, il répond plus lentement et il est de plus en plus pâle. Les sirènes ne sont pas encore là.',
      question: 'Son état change. Que fais-tu ?',
      choices: [
        {
          text: 'Tu le tournes sur le côté pour qu’il soit mieux',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Il répond encore : pas de PLS. En le tournant, tu fais bouger le bois dans son ventre. Il garde la position d’attente.',
        },
        {
          text: 'Tu le secoues pour le garder bien réveillé',
          next: 'fin-sauve',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Le secouer fait bouger le bois et lui fait mal. Parle-lui, pose-lui des questions : ça suffit pour vérifier qu’il répond.',
        },
        {
          text: 'Tu lui parles, tu vérifies qu’il répond et respire, et Yanis rappelle le 15 pour signaler le changement',
          next: 'fin-sauve',
          quality: 'bon',
          impact: 0,
          feedback: 'C’est ça, surveiller : tu observes et tu préviens les secours si l’état change. Ils pourront adapter leurs moyens.',
        },
      ],
    },
  ],
  endings: [
    {
      id: 'fin-sauve',
      outcome: 'sauve',
      title: 'Les secours prennent le relais',
      text: 'Les pompiers arrivent, guidés par Yanis. Mathis est allongé, couvert, le bois toujours en place. Le SMUR le prend en charge et c’est au bloc opératoire qu’on retire le morceau de bois. Grâce à toi, il n’a pas perdu de sang inutilement : il s’en sortira.',
    },
    {
      id: 'fin-justesse',
      outcome: 'sauve',
      title: 'Sauvé, mais de justesse',
      text: 'Les secours arrivent alors que tu comprimes toujours la plaie. Mathis a perdu beaucoup de sang quand le bois est sorti, mais ta compression l’a arrêté. Il est opéré en urgence et s’en sortira. Retiens bien : un corps étranger, on le laisse en place.',
    },
    {
      id: 'fin-aggrave',
      outcome: 'aggrave',
      title: 'L’état de Mathis s’aggrave',
      text: 'Le temps perdu et les gestes inadaptés ont fait bouger la blessure ou laissé couler le sang. Quand les secours arrivent, Mathis est très affaibli. Il est transporté en urgence, dans un état bien plus grave qu’au départ.',
    },
    {
      id: 'fin-deces',
      outcome: 'deces',
      title: 'Le saignement n’a pas été arrêté',
      text: 'Sans compression, le sang a coulé pendant de longues minutes. Malgré l’arrivée des secours, Mathis n’a pas survécu. Un saignement abondant, on le comprime sans jamais lâcher jusqu’à l’arrivée des secours.',
    },
    {
      id: 'fin-surAccident',
      outcome: 'sur_accident',
      title: 'Deux blessés au lieu d’un',
      text: 'Ta manche s’est prise dans la lame : ta main est gravement coupée. Il y a maintenant deux blessés et personne pour s’occuper d’eux. Avant de secourir, on protège : ici, un simple bouton d’arrêt d’urgence suffisait.',
    },
  ],
  analysis: [
    {
      key: 'danger',
      question: 'Quel était le danger ?',
      choices: [
        { text: 'Le bruit de la scie', correct: false },
        { text: 'La lame de la scie en rotation', correct: true },
        { text: 'La pile de bastaings', correct: false },
      ],
      explanation: 'Le danger, c’est ce qui peut blesser : la lame qui tourne peut couper ou projeter les pièces de bois.',
    },
    {
      key: 'situation',
      question: 'Quelle était la situation dangereuse ?',
      choices: [
        { text: 'Mathis porte du bois sur le chantier', correct: false },
        { text: 'La scie est installée dehors', correct: false },
        { text: 'Mathis coupe une petite cale, debout dans l’axe de la lame, sans poussoir', correct: true },
      ],
      explanation: 'La situation dangereuse, c’est Mathis exposé au danger : il se tient pile dans la trajectoire d’une pièce qui serait renvoyée par la lame.',
    },
    {
      key: 'evenement',
      question: 'Quel a été l’événement déclencheur ?',
      choices: [
        { text: 'La lame attrape la cale et la renvoie vers Mathis', correct: true },
        { text: 'Mathis appuie sur l’arrêt d’urgence', correct: false },
        { text: 'La scie tombe de la table', correct: false },
      ],
      explanation: 'L’événement, c’est ce qui transforme la situation dangereuse en accident : le rejet de la pièce par la lame.',
    },
    {
      key: 'dommage',
      question: 'Quel a été le dommage ?',
      choices: [
        { text: 'Une coupure au doigt', correct: false },
        { text: 'Une plaie grave du ventre, avec un morceau de bois planté', correct: true },
        { text: 'Une brûlure de la main', correct: false },
      ],
      explanation: 'Le dommage, c’est la blessure : une plaie de l’abdomen avec un corps étranger. C’est une plaie grave, même si elle saigne peu.',
    },
  ],
};
