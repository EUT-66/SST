// Simulation : malaise en montant des sacs de ciment (proposition à relire par la formatrice).
import type { Scenario } from '../../lib/types';

export const scenario: Scenario = {
  id: 'sim-malaise',
  title: 'Douleur dans l’escalier',
  theme: 'malaise',
  tradeIds: [],
  summary: 'Karim monte des sacs de ciment au 3e étage. Au palier, il s’arrête, la main sur la poitrine.',
  victimStart: 6,
  start: 'e1',
  steps: [
    {
      id: 'e1',
      phase: 'proteger',
      narration:
        'Immeuble en rénovation, pas d’ascenseur. Karim, ton collègue, monte des sacs de ciment au 3e étage depuis ce matin. Au palier du 2e, il s’arrête, un sac sur l’épaule. Il se tient à la rampe, la main sur la poitrine. Il est tout pâle.',
      question: 'Que fais-tu en premier ?',
      choices: [
        {
          text: 'Tu lui prends le sac pour qu’il finisse de monter à vide',
          next: 'e-marche',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Monter un étage, même sans charge, c’est encore un effort. Une personne qui fait un malaise ne doit plus faire d’effort du tout.',
        },
        {
          text: 'Tu lui fais poser le sac et s’asseoir sur la marche, dos au mur',
          next: 'e2',
          quality: 'bon',
          impact: 1,
          feedback: 'Bien. Tu supprimes l’effort et le risque de chute dans l’escalier. Assis, dos au mur, il ne peut pas tomber dans les marches.',
        },
        {
          text: 'Tu montes chercher le chef au 3e en le laissant debout',
          next: 'e2',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Debout, avec un sac sur l’épaule, en haut des marches : s’il perd l’équilibre, il chute dans l’escalier. On l’installe d’abord, on ne le laisse pas seul. Heureusement, il s’est assis tout seul en t’attendant.',
        },
      ],
    },
    {
      id: 'e-marche',
      phase: 'secourir',
      narration:
        'Karim fait quelques pas sur les marches. Il blêmit encore, il souffle fort et s’accroche à la rampe à deux mains. « Ça serre de plus en plus… »',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu le portes sur ton dos pour aller plus vite',
          next: 'fin-surAccident',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Porter un adulte dans un escalier, c’est la chute assurée pour vous deux. Et pour lui, être bougé reste un effort.',
        },
        {
          text: 'Stop : tu le fais asseoir tout de suite, là où il est, dos au mur',
          next: 'e4',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu te rattrapes. Dès qu’une personne fait un malaise, on arrête tout effort : on la met au repos sur place.',
        },
        {
          text: 'Tu le soutiens pour qu’il continue : ce n’est plus très loin',
          next: 'fin-deces',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Chaque marche demande au cœur de travailler plus. Faire marcher une personne qui a mal dans la poitrine peut provoquer un arrêt cardiaque.',
        },
      ],
    },
    {
      id: 'e2',
      phase: 'examiner',
      narration:
        'Karim est assis sur la marche. Il ne saigne pas. Il ne s’étouffe pas. Il te regarde et respire vite.',
      question: 'Que fais-tu maintenant ?',
      choices: [
        {
          text: 'Tu le mets en position latérale de sécurité',
          next: 'e3',
          quality: 'mauvais',
          impact: -1,
          feedback: 'La PLS, c’est pour une victime qui ne répond pas et qui respire. Karim est conscient : on lui parle d’abord.',
        },
        {
          text: 'Tu lui demandes ce qu’il ressent et où il a mal',
          next: 'e3',
          quality: 'bon',
          impact: 0,
          feedback: 'Oui. Il ne saigne pas, il ne s’étouffe pas : tu vérifies s’il répond et de quoi il se plaint.',
        },
        {
          text: 'Tu lui dis de souffler un coup : « Ça va passer »',
          next: 'e3',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Tu ne sais pas encore ce qu’il a. Avant de le rassurer, il faut savoir de quoi il se plaint.',
        },
      ],
    },
    {
      id: 'e3',
      phase: 'secourir',
      narration:
        'Karim parle par petites phrases : « Ça me serre dans la poitrine, comme un étau… Ça descend dans le bras gauche. » Il transpire à grosses gouttes. Il dit qu’il respire mieux assis.',
      question: 'Comment l’installes-tu ?',
      choices: [
        {
          text: 'Tu l’aides à descendre jusqu’au camion pour qu’il soit mieux',
          next: 'e-marche',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Descendre deux étages, c’est un effort. Douleur dans la poitrine : on ne fait pas marcher la victime, on la laisse au repos là où elle est.',
        },
        {
          text: 'Tu l’allonges à plat sur le palier, même s’il dit mieux respirer assis',
          next: 'e4',
          quality: 'moyen',
          impact: -1,
          feedback: 'Le repos, c’est bien. Mais quand la victime a du mal à respirer, on la laisse assise, dans la position où elle se sent le mieux.',
        },
        {
          text: 'Tu le laisses assis, tu desserres sa ceinture et son col, tu le rassures',
          next: 'e4',
          quality: 'bon',
          impact: 1,
          feedback: 'Parfait. Repos complet, position où il se sent le mieux, vêtements desserrés. Tu lui parles calmement : ça le rassure.',
        },
      ],
    },
    {
      id: 'e4',
      phase: 'secourir',
      narration: 'Karim est assis, au calme. Il a toujours mal. Bruno, un autre collègue, arrive dans l’escalier.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu appelles les secours tout de suite, assis à côté de lui',
          next: 'e5',
          quality: 'bon',
          impact: 0,
          feedback: 'Oui. Douleur dans la poitrine, c’est un signe d’alerte : on appelle tout de suite. Les questions (âge, depuis quand, traitement…), tu les poses pendant l’appel.',
        },
        {
          text: 'Tu attends un quart d’heure pour voir si ça passe',
          next: 'e-attente',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Une douleur dans la poitrine, c’est un signe d’alerte. On n’attend pas que ça passe : on demande un avis médical sans tarder.',
        },
        {
          text: 'Avant d’appeler, tu lui poses toutes les questions : âge, depuis quand, traitement, maladie',
          next: 'e5',
          quality: 'moyen',
          impact: -1,
          feedback: 'Ces questions sont utiles, mais une douleur dans la poitrine ne peut pas attendre : on appelle tout de suite et on questionne pendant l’appel.',
        },
      ],
    },
    {
      id: 'e-attente',
      phase: 'surveiller',
      narration:
        'Dix minutes passent. La douleur ne part pas. Karim est gris, couvert de sueur, il dit qu’il a envie de vomir.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu le ramènes chez lui en voiture pour qu’il se repose',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Dans une voiture, personne ne peut l’aider si son état s’aggrave. Seul un médecin décide de ce qu’il faut faire.',
        },
        {
          text: 'Tu appelles les secours maintenant, sans attendre plus',
          next: 'e5',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu te rattrapes. Son état empire : il faut un avis médical tout de suite.',
        },
      ],
    },
    {
      id: 'e5',
      phase: 'alerter',
      narration:
        'Tu sors ton téléphone. Karim est assis à côté de toi, il a toujours mal.',
      question: 'Qui appelles-tu ?',
      choices: [
        {
          text: 'Son médecin traitant',
          next: 'e6',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Son médecin n’est peut-être pas joignable et ne peut pas envoyer d’équipe. Tu perds du temps avant de composer le 15.',
        },
        {
          text: 'Le 15',
          next: 'e6',
          quality: 'bon',
          impact: 0,
          feedback: 'Oui. Le 15, c’est le SAMU : un médecin te donne un avis et décide des secours à envoyer.',
        },
        {
          text: 'Le 112',
          next: 'e6',
          quality: 'moyen',
          impact: 0,
          feedback: 'Le 112 marche, mais pour un malaise, le 15 te met directement en lien avec un médecin.',
        },
      ],
    },
    {
      id: 'e6',
      phase: 'alerter',
      narration: 'Un médecin du SAMU te répond. Karim est à côté de toi : il peut répondre à ses questions.',
      question: 'Que lui dis-tu ?',
      choices: [
        {
          text: '« Venez vite, mon collègue fait une crise cardiaque ! » puis tu raccroches',
          next: 'e7',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Sans adresse, sans détails, les secours ne peuvent pas s’organiser. Ils devront te rappeler. Et on ne raccroche jamais le premier.',
        },
        {
          text: 'Le message complet, puis tu raccroches dès qu’il dit qu’il envoie une équipe',
          next: 'e7',
          quality: 'moyen',
          impact: -1,
          feedback: 'Le message est bon, mais c’est le médecin qui raccroche le premier. Il avait encore des consignes à te donner.',
        },
        {
          text: 'L’adresse et l’étage, ce qui se passe, ce que tu as fait ; tu fais répondre Karim à ses questions et tu attends qu’il raccroche',
          next: 'e7',
          quality: 'bon',
          impact: 0,
          feedback: 'Parfait : le lieu, ce qui s’est passé, une victime, son état, ce que tu as déjà fait. Ses réponses (âge, depuis quand, traitement) aident le médecin. Tu ne raccroches pas le premier.',
        },
      ],
    },
    {
      id: 'e7',
      phase: 'secourir',
      narration:
        'Karim a 54 ans. Ça a commencé en montant, c’est la première fois. Il prend un médicament pour la tension. Le médecin te dit : « Il reste assis au repos, il ne bouge pas. On envoie une équipe. Rappelle-moi si ça change. » Bruno sort une boîte de sa poche : « J’ai de l’aspirine, ça peut l’aider, non ? »',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu donnes un cachet d’aspirine à Karim',
          next: 'e-medoc',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Un SST ne donne jamais un médicament de sa propre initiative. Tu ne connais pas ses allergies ni son traitement : seul le médecin décide.',
        },
        {
          text: 'Tu ne donnes rien et tu fais ce que dit le médecin ; s’il le faut, tu le rappelles',
          next: 'e8',
          quality: 'bon',
          impact: 0,
          feedback: 'Bien. On applique les consignes du 15, rien de plus. Une question sur un médicament ? C’est au médecin du 15 qu’on la pose.',
        },
        {
          text: 'Tu lui donnes un soda bien sucré pour le requinquer',
          next: 'e8',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Il ne t’a rien demandé, et le médecin n’a rien dit de tel. On applique les consignes du 15, sans rien ajouter.',
        },
      ],
    },
    {
      id: 'e-medoc',
      phase: 'secourir',
      narration:
        'Tu tends le cachet à Karim. Il hésite : « J’ai déjà mon traitement pour la tension… Tu es sûr que je peux mélanger ? » Tu n’en sais rien.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu insistes : « C’est de l’aspirine, ça ne peut pas faire de mal »',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Tu ne sais pas comment ce cachet agit avec son traitement. Un médicament donné au hasard peut aggraver son état.',
        },
        {
          text: 'Tu reprends le cachet et tu rappelles le 15 pour poser la question',
          next: 'e8',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu te rattrapes. Le médecin connaît maintenant son traitement : c’est lui qui décide.',
        },
      ],
    },
    {
      id: 'e8',
      phase: 'surveiller',
      narration:
        'Vingt minutes ont passé. Karim a moins mal. « C’est bon, ça va mieux. Il faut que je monte les derniers sacs, le plaquiste les attend. »',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu le laisses reprendre, mais seulement les petits sacs',
          next: 'e-reprise',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Même s’il se sent mieux, la douleur peut revenir à tout effort. Il ne reprend pas le travail : il attend les secours, au repos.',
        },
        {
          text: 'Il reste assis au repos ; tu restes avec lui, tu le couvres, tu lui parles et tu surveilles',
          next: 'e9',
          quality: 'bon',
          impact: 1,
          feedback: 'Oui. Aller mieux ne veut pas dire être guéri. Tu le gardes au repos, tu surveilles comment il parle et respire, et tu rappelles le 15 si ça change.',
        },
        {
          text: 'Tu le laisses rentrer chez lui en voiture, puisque ça va mieux',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Le médecin a dit qu’il reste au repos et qu’une équipe arrive. Si la douleur revient au volant, c’est l’accident.',
        },
      ],
    },
    {
      id: 'e-reprise',
      phase: 'surveiller',
      narration:
        'Karim soulève un sac. Il le lâche aussitôt et se plie en deux. La douleur revient, plus forte. Il est gris et respire vite.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu lui donnes de l’eau et tu attends que ça repasse',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Son état s’aggrave : le médecin doit le savoir tout de suite. Attendre, c’est perdre un temps précieux.',
        },
        {
          text: 'Tu le fais asseoir aussitôt et tu rappelles le 15 pour dire que ça s’aggrave',
          next: 'e9',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu te rattrapes. Repos immédiat, et tu préviens le médecin : il peut adapter les secours.',
        },
      ],
    },
    {
      id: 'e9',
      phase: 'alerter',
      narration: 'Tu entends une sirène dans la rue. Tu es au 2e étage avec Karim. Bruno est à côté de toi.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tu fais descendre Karim pour qu’ils l’embarquent plus vite',
          next: 'fin-aggrave',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Encore un effort, juste avant l’arrivée des secours. Ce sont eux qui viennent à la victime, pas l’inverse.',
        },
        {
          text: 'Tu envoies Bruno au-devant d’eux, et tu lui dis de dégager l’escalier',
          next: 'fin-sauve',
          quality: 'bon',
          impact: 0,
          feedback: 'Parfait. Les secours trouvent tout de suite le bon étage, sans obstacle. Et toi, tu restes près de Karim.',
        },
        {
          text: 'Tu descends les accueillir toi-même et tu laisses Karim seul',
          next: 'fin-sauve',
          quality: 'moyen',
          impact: -1,
          feedback: 'Accueillir les secours, c’est bien. Mais Karim reste seul pendant ce temps : envoie plutôt Bruno.',
        },
      ],
    },
  ],
  endings: [
    {
      id: 'fin-sauve',
      outcome: 'sauve',
      title: 'Les secours prennent le relais',
      text:
        'L’équipe arrive au 2e étage sans perdre une minute. Ils examinent Karim, assis au calme, et l’emmènent à l’hôpital. Son cœur souffrait. Le repos immédiat et l’appel rapide au 15 lui ont évité le pire.',
    },
    {
      id: 'fin-aggrave',
      outcome: 'aggrave',
      title: 'Son état s’est aggravé',
      text:
        'Karim a fait des efforts ou a attendu trop longtemps sans avis médical. Quand les secours le prennent en charge, son cœur a beaucoup souffert. Il s’en sortira, mais avec des séquelles. Douleur dans la poitrine : repos, 15, et on applique les consignes.',
    },
    {
      id: 'fin-deces',
      outcome: 'deces',
      title: 'Son cœur a lâché',
      text:
        'Dans l’escalier, Karim s’effondre. Il ne répond plus et ne respire plus. Malgré le massage cardiaque et le défibrillateur, les secours ne pourront pas le sauver. Un malaise avec douleur dans la poitrine, c’est repos complet, sans un pas de plus.',
    },
    {
      id: 'fin-surAccident',
      outcome: 'sur_accident',
      title: 'La chute à deux',
      text:
        'Avec Karim sur le dos, tu rates une marche. Vous dévalez l’escalier ensemble. Te voilà blessé à ton tour, et Karim aussi. On ne transporte pas une victime : on la met au repos sur place.',
    },
  ],
  analysis: [
    {
      key: 'danger',
      question: 'Quel était le danger ?',
      choices: [
        { text: 'Le ciment, un produit irritant', correct: false },
        { text: 'Le port de charges lourdes, un effort physique intense', correct: true },
        { text: 'Le bruit du chantier', correct: false },
      ],
      explanation: 'Le danger, c’est ce qui peut faire mal : ici, l’effort de porter des charges lourdes, étage après étage.',
    },
    {
      key: 'situation',
      question: 'Quelle était la situation dangereuse ?',
      choices: [
        { text: 'Karim monte seul des sacs de ciment à l’épaule, dans l’escalier, depuis le matin', correct: true },
        { text: 'Karim prend un médicament pour la tension', correct: false },
        { text: 'L’immeuble est en rénovation', correct: false },
      ],
      explanation: 'La situation dangereuse, c’est Karim exposé au danger : il porte des charges lourdes dans l’escalier, sans aide ni monte-charge.',
    },
    {
      key: 'evenement',
      question: 'Quel a été l’événement déclencheur ?',
      choices: [
        { text: 'Bruno arrive dans l’escalier', correct: false },
        { text: 'Karim pose son sac sur le palier', correct: false },
        { text: 'L’effort de la montée provoque une douleur dans la poitrine', correct: true },
      ],
      explanation: 'L’événement, c’est ce qui fait basculer : pendant l’effort, le cœur de Karim ne suit plus et la douleur apparaît.',
    },
    {
      key: 'dommage',
      question: 'Quel a été le dommage ?',
      choices: [
        { text: 'Un mal de dos', correct: false },
        { text: 'Un malaise avec douleur dans la poitrine, d’origine cardiaque', correct: true },
        { text: 'Une chute dans l’escalier', correct: false },
      ],
      explanation: 'Le dommage, c’est la conséquence pour Karim : un malaise cardiaque, qui peut aller jusqu’à l’arrêt du cœur.',
    },
  ],
};
