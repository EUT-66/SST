// Simulation : brûlure au chalumeau sur un chantier (proposition à relire par la formatrice).
import type { Scenario } from '../../lib/types';

export const scenario: Scenario = {
  id: 'sim-brulure',
  title: 'Le chalumeau de Yanis',
  theme: 'brulure',
  tradeIds: [],
  summary: 'Un cri au pied du mur : la manche de Yanis vient de prendre feu et le chalumeau brûle toujours.',
  victimStart: 6,
  start: 'e1',
  steps: [
    {
      id: 'e1',
      phase: 'proteger',
      narration:
        'Chantier d’une maison. Yanis pose au chalumeau la membrane d’étanchéité au pied du mur du sous-sol. Il hurle : sa manche a pris feu, il l’a éteinte en tapant dessus. Le chalumeau est tombé par terre, toujours allumé, la flamme contre un rouleau de membrane qui commence à fumer. La bouteille de gaz est à trois mètres.',
      question: 'Que fais-tu en premier ?',
      choices: [
        {
          text: 'Courir vers Yanis pour voir sa main',
          next: 'e1b',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Tu penses à la victime, c’est normal. Mais le chalumeau continue de chauffer le rouleau : le danger est toujours là. On protège d’abord.',
        },
        {
          text: 'Saisir le chalumeau par la lance pour le relever',
          next: 'fin-surAccident',
          quality: 'dangereux',
          impact: -3,
          feedback: 'La lance est brûlante et la flamme sort juste au bout. Tu te brûles à ton tour. On ne touche pas le chalumeau allumé : on coupe le gaz à la bouteille.',
        },
        {
          text: 'Crier à Yanis de reculer, puis fermer le robinet de la bouteille de gaz',
          next: 'e2',
          quality: 'bon',
          impact: 0,
          feedback: 'Bien joué. Tu supprimes le danger à la source, loin de la flamme, et Yanis s’éloigne. La flamme s’éteint, le rouleau arrête de chauffer.',
        },
      ],
    },
    {
      id: 'e1b',
      phase: 'proteger',
      narration:
        'Pendant que tu regardes la main de Yanis, le rouleau s’enflamme. Une fumée noire et épaisse monte. Le chalumeau souffle toujours. Karim, le chef d’équipe, arrive en courant depuis le camion.',
      question: 'Que fais-tu maintenant ?',
      choices: [
        {
          text: 'Fermer le robinet de la bouteille sans passer près du feu, éloigner Yanis, et demander l’extincteur à Karim',
          next: 'e2',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu te rattrapes bien. Le gaz coupé, le feu n’est plus alimenté. Yanis est loin de la fumée, et Karim éteint le rouleau avec l’extincteur du camion.',
        },
        {
          text: 'Te pencher au-dessus du feu pour tirer la bouteille par son tuyau',
          next: 'fin-surAccident',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Tu passes au-dessus des flammes et de la fumée : c’est toi qui risques de brûler ou de respirer les fumées. Et tirer sur le tuyau peut l’arracher.',
        },
        {
          text: 'Emmener Yanis loin de la fumée et crier à Karim de couper le gaz',
          next: 'e2',
          quality: 'moyen',
          impact: -1,
          feedback: 'Yanis est à l’abri, c’est déjà bien. Mais tu as laissé le gaz ouvert : Karim a dû couper la bouteille à ta place. Le danger se traite le plus tôt possible.',
        },
      ],
    },
    {
      id: 'e2',
      phase: 'examiner',
      narration:
        'Le gaz est coupé. Karim, le chef d’équipe, surveille la zone, l’extincteur à la main. Tu as emmené Yanis à l’écart, près du robinet du bungalow. Il serre son bras droit contre lui et grimace.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Le faire asseoir et courir chercher la trousse de secours',
          next: 'e3',
          quality: 'mauvais',
          impact: -1,
          feedback: 'La trousse peut attendre, et tu perds du temps. Quelques secondes suffisent pour savoir s’il répond, s’il respire et où il a mal. Ensuite, c’est l’eau, tout de suite.',
        },
        {
          text: 'Lui parler : il répond, respire normalement, et a mal à la main et à l’avant-bras droits',
          next: 'e3',
          quality: 'bon',
          impact: 0,
          feedback: 'Exact. Il répond et respire : il n’y a pas d’urgence vitale immédiate. Il se plaint d’une brûlure. Tu sais maintenant quoi faire.',
        },
        {
          text: 'Frotter son bras avec un chiffon pour enlever la suie et mieux voir',
          next: 'e3',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Frotter une peau brûlée l’abîme encore plus et fait très mal. On regarde sans toucher, et on lui demande où il a mal.',
        },
      ],
    },
    {
      id: 'e3',
      phase: 'secourir',
      narration:
        'L’avant-bras de Yanis est rouge vif et la peau gonfle. Sous son gant, sa main le brûle aussi. Il dit que ça brûle de plus en plus. Il y a un robinet juste là, des poches de glace dans la glacière du camion et une trousse de secours.',
      question: 'Quel est le bon geste ?',
      choices: [
        {
          text: 'Mettre des poches de glace sur la brûlure',
          next: 'e3b',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Jamais de glace : le froid intense abîme encore plus la peau brûlée. Il faut de l’eau courante tempérée.',
        },
        {
          text: 'Arroser tout de suite la brûlure à l’eau courante tempérée, à faible pression',
          next: 'e4',
          quality: 'bon',
          impact: 2,
          feedback: 'C’est le bon geste, et le plus tôt possible. L’eau tempérée arrête la brûlure de s’étendre en profondeur et calme la douleur. Au moins 10 minutes, idéalement 20.',
        },
        {
          text: 'Étaler la pommade de la trousse de secours',
          next: 'e3b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Pas de pommade ni de gras sur une brûlure : ça garde la chaleur et gêne les soins à l’hôpital. Le seul geste, c’est l’eau.',
        },
      ],
    },
    {
      id: 'e3b',
      phase: 'secourir',
      narration:
        'Yanis crie encore plus fort. La peau de son avant-bras devient blanchâtre par endroits, la brûlure s’étend vers le coude.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Tout arrêter et passer le bras sous l’eau courante tempérée, sans frotter',
          next: 'e4',
          quality: 'bon',
          impact: 1,
          feedback: 'Bien rattrapé. L’eau tempérée, à faible pression, refroidit la brûlure et rince ce que tu as mis. Il n’est pas trop tard pour limiter les dégâts.',
        },
        {
          text: 'Continuer comme ça, la douleur va finir par passer',
          next: 'fin-retard',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Tu insistes dans l’erreur. La brûlure n’est toujours pas refroidie : elle continue d’agir en profondeur.',
        },
      ],
    },
    {
      id: 'e4',
      phase: 'secourir',
      narration:
        'L’eau coule sur le bras de Yanis. Il a encore son gant et une montre au poignet droit. Sa manche en tissu synthétique a fondu : un morceau colle à la peau de l’avant-bras.',
      question: 'Que fais-tu avec la montre, le gant et la manche ?',
      choices: [
        {
          text: 'Retirer la montre et le gant sous l’eau, laisser le tissu collé et arroser par-dessus',
          next: 'e5',
          quality: 'bon',
          impact: 0,
          feedback: 'Parfait. On retire ce qui ne colle pas avant que ça gonfle, et on laisse en place ce qui colle. L’eau passe à travers le tissu.',
        },
        {
          text: 'Arracher la manche qui colle pour bien dégager la brûlure',
          next: 'fin-arrache',
          quality: 'dangereux',
          impact: -4,
          feedback: 'Le tissu fondu fait corps avec la peau : en tirant, tu arraches la peau avec. On ne retire jamais un vêtement qui colle.',
        },
        {
          text: 'Ne toucher à rien, ni montre ni manche',
          next: 'e5',
          quality: 'moyen',
          impact: -1,
          feedback: 'Prudent pour la manche, mais la montre et le gant qui ne collent pas doivent partir : le bras va gonfler et ils vont serrer.',
        },
      ],
    },
    {
      id: 'e5',
      phase: 'examiner',
      narration:
        'Tu continues d’arroser. Tu vois maintenant de grosses cloques sur le dos de la main et sur l’avant-bras. Ensemble, elles sont bien plus grandes que la moitié de la paume de Yanis. Il dit : « C’est bon, mets-moi un pansement, je finis la journée. »',
      question: 'Cette brûlure est-elle grave ?',
      choices: [
        {
          text: 'Non, il parle et il veut reprendre : c’est une brûlure simple',
          next: 'e5b',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Qu’il parle ne veut pas dire que la brûlure est simple. Regarde la taille des cloques et l’endroit touché.',
        },
        {
          text: 'Oui : cloques plus grandes que la moitié de sa paume, et la main est une zone à risque',
          next: 'e6',
          quality: 'bon',
          impact: 0,
          feedback: 'Exact. Une brûlure est grave si les cloques dépassent la moitié de la paume de la victime, si la peau est détruite en profondeur, ou si elle touche le visage, les mains, les articulations ou les orifices.',
        },
        {
          text: 'On verra si ça empire, en attendant on continue d’arroser',
          next: 'e5b',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Arroser, oui, mais attendre pour décider fait perdre du temps aux secours. Les critères de gravité se voient déjà.',
        },
      ],
    },
    {
      id: 'e5b',
      phase: 'examiner',
      narration:
        'Quelques minutes passent. Les cloques ont encore grossi, Yanis devient pâle et a du mal à bouger les doigts. Il ne parle plus de reprendre le travail.',
      question: 'Et maintenant ?',
      choices: [
        {
          text: 'Reconnaître la brûlure grave et faire alerter les secours, en continuant d’arroser',
          next: 'e6',
          quality: 'bon',
          impact: 0,
          feedback: 'Tu te rattrapes. La taille des cloques et la main touchée en font une brûlure grave : on alerte, et l’eau continue de couler.',
        },
        {
          text: 'Lui faire un pansement serré et le renvoyer chez lui',
          next: 'fin-retard',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Une brûlure grave ne se soigne pas avec un pansement sur le chantier. Il lui faut un avis médical et une prise en charge rapide.',
        },
      ],
    },
    {
      id: 'e6',
      phase: 'alerter',
      narration:
        'Tu tiens toujours le bras de Yanis sous l’eau. Karim est à côté de toi, son téléphone à la main.',
      question: 'Comment fais-tu alerter ?',
      choices: [
        {
          text: 'Arrêter l’eau et emmener Yanis aux urgences dans ta voiture',
          next: 'fin-retard',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Tu arrêtes l’arrosage trop tôt et Yanis voyage sans surveillance ni soins. Ce sont les secours, prévenus par l’alerte, qui décident du transport.',
        },
        {
          text: 'Laisser Yanis arroser seul et appeler toi-même',
          next: 'e7',
          quality: 'moyen',
          impact: -1,
          feedback: 'L’alerte part, mais Yanis, choqué, arrose mal tout seul. Quand quelqu’un est là, on le fait alerter et on reste au geste de secours.',
        },
        {
          text: 'Demander à Karim d’appeler le 15 et lui donner le message complet',
          next: 'e7',
          quality: 'bon',
          impact: 0,
          feedback: 'Très bien. Tu restes au geste, Karim alerte : adresse du chantier, brûlure grave au chalumeau de la main et de l’avant-bras, une victime qui répond et respire, arrosage en cours. Il ne raccroche que quand on le lui dit.',
        },
      ],
    },
    {
      id: 'e7',
      phase: 'alerter',
      narration:
        'Le médecin du 15 a dit de continuer d’arroser et de suivre ses consignes : les secours arrivent. Karim te demande : « Je fais quoi, maintenant ? »',
      question: 'Que lui réponds-tu ?',
      choices: [
        {
          text: 'Aller attendre les secours à l’entrée du chantier pour les guider',
          next: 'e8',
          quality: 'bon',
          impact: 0,
          feedback: 'Oui. Sur un chantier, les secours perdent du temps à trouver la victime. Quelqu’un qui les accueille et les guide, c’est du temps gagné.',
        },
        {
          text: 'Reprendre le chantier, il y a du retard',
          next: 'e8',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Personne n’accueille les secours : ils cherchent l’entrée et perdent de précieuses minutes. Le chantier attendra.',
        },
        {
          text: 'Rappeler le 15 pour demander dans combien de temps ils arrivent',
          next: 'e8',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Ça occupe la ligne pour rien. On rappelle seulement si l’état de la victime change. Mieux vaut aller accueillir les secours.',
        },
      ],
    },
    {
      id: 'e8',
      phase: 'secourir',
      narration:
        'Tu as arrosé longtemps, comme le médecin l’a demandé. Yanis a moins mal. Il regarde une grosse cloque sur sa main et sort son cutter : « Je la perce, elle me gêne. »',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Le laisser faire, ça va le soulager',
          next: 'e9',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Percer une cloque ouvre la porte aux microbes : la brûlure peut s’infecter. Et un cutter de chantier est tout sauf propre.',
        },
        {
          text: 'L’en empêcher, l’allonger et protéger la brûlure avec un linge propre',
          next: 'e9',
          quality: 'bon',
          impact: 1,
          feedback: 'Exact. On ne perce pas les cloques, on n’applique rien. Brûlure grave : on allonge la victime et on protège la brûlure avec un drap propre.',
        },
        {
          text: 'L’allonger et mettre du coton directement sur les cloques',
          next: 'e9',
          quality: 'mauvais',
          impact: -1,
          feedback: 'L’allonger, oui. Mais le coton laisse des fibres qui collent à la brûlure. Il faut un linge ou un drap propre.',
        },
      ],
    },
    {
      id: 'e9',
      phase: 'surveiller',
      narration:
        'Yanis est allongé, la brûlure protégée. Il claque des dents et dit qu’il a froid. Les secours ne sont pas encore là.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'Le couvrir avec une couverture, sans appuyer sur la brûlure, et lui parler',
          next: 'e10',
          quality: 'bon',
          impact: 1,
          feedback: 'Bien. On couvre la victime pour éviter qu’elle se refroidisse, on la réconforte et on surveille qu’elle répond et respire.',
        },
        {
          text: 'Le laisser se reposer et ranger le matériel en attendant',
          next: 'e10',
          quality: 'mauvais',
          impact: -2,
          feedback: 'Tu ne le surveilles plus. Une victime brûlée peut se refroidir ou faire un malaise. Reste près de lui jusqu’à l’arrivée des secours.',
        },
      ],
    },
    {
      id: 'e10',
      phase: 'surveiller',
      narration:
        'Yanis devient pâle, il transpire et dit d’une petite voix : « Je me sens pas bien, j’ai la tête qui tourne. » Il veut se lever pour aller vers le portail.',
      question: 'Que fais-tu ?',
      choices: [
        {
          text: 'L’aider à marcher jusqu’au portail pour gagner du temps',
          next: 'fin-malaise',
          quality: 'dangereux',
          impact: -3,
          feedback: 'Il fait un malaise : debout, il risque de tomber. On ne fait pas marcher une victime qui se sent mal.',
        },
        {
          text: 'Le garder allongé, faire rappeler le 15 pour signaler ce changement, et continuer de surveiller',
          next: 'fin-sauve',
          quality: 'bon',
          impact: 1,
          feedback: 'Parfait. Son état change : on prévient les secours, on le laisse allongé, on le rassure et on surveille sa respiration jusqu’à leur arrivée.',
        },
        {
          text: 'Le garder allongé et le rassurer, sans prévenir le 15 : les secours arrivent',
          next: 'fin-sauve',
          quality: 'mauvais',
          impact: -1,
          feedback: 'Le garder allongé, oui. Mais un changement d’état se signale toujours au 15 : le médecin peut adapter les secours et te donner des consignes. Cette fois, les secours arrivent vite.',
        },
      ],
    },
  ],
  endings: [
    {
      id: 'fin-sauve',
      outcome: 'sauve',
      title: 'Les secours prennent le relais',
      text: 'Karim guide les secours jusqu’à vous. Ils trouvent Yanis allongé, couvert, la brûlure refroidie et protégée. Grâce au gaz coupé, à l’arrosage rapide et à l’alerte bien passée, sa brûlure ne s’est pas étendue. Après des soins, il pourra reprendre le travail.',
    },
    {
      id: 'fin-surAccident',
      outcome: 'sur_accident',
      title: 'Deux brûlés au lieu d’un',
      text: 'En voulant aller trop vite, tu t’es brûlé à ton tour. Karim doit maintenant s’occuper de deux victimes et le feu n’est toujours pas maîtrisé. Avant de secourir, on supprime le danger sans s’exposer : ici, fermer le robinet de la bouteille.',
    },
    {
      id: 'fin-arrache',
      outcome: 'aggrave',
      title: 'La peau est partie avec le tissu',
      text: 'En arrachant la manche fondue, tu as arraché la peau brûlée. La plaie est ouverte, très douloureuse et risque de s’infecter. Yanis aura besoin de soins plus longs. Un vêtement qui colle reste en place : on arrose par-dessus.',
    },
    {
      id: 'fin-retard',
      outcome: 'aggrave',
      title: 'Une brûlure qui s’aggrave',
      text: 'La brûlure n’a pas été bien refroidie ou les secours ont été prévenus trop tard. Elle s’est étendue en profondeur. Yanis devra rester plus longtemps à l’hôpital et gardera peut-être des séquelles à la main. Eau tempérée tout de suite, rien d’autre, et alerte dès qu’elle est grave.',
    },
    {
      id: 'fin-malaise',
      outcome: 'aggrave',
      title: 'Malaise avant l’arrivée des secours',
      text: 'Debout, Yanis a fait un malaise et s’est effondré. Il s’est cogné en tombant, et les secours n’étaient pas prévenus de ce changement. Une victime qui se sent mal reste allongée, et on rappelle le 15 dès que son état change.',
    },
  ],
  analysis: [
    {
      key: 'danger',
      question: 'Quel était le danger ?',
      choices: [
        { text: 'La membrane d’étanchéité', correct: false },
        { text: 'La flamme du chalumeau et les surfaces chaudes', correct: true },
        { text: 'Le mur du sous-sol', correct: false },
      ],
      explanation: 'Le danger, c’est ce qui peut faire mal : ici, la flamme du chalumeau, et tout ce qu’elle chauffe ou enflamme.',
    },
    {
      key: 'situation',
      question: 'Quelle était la situation dangereuse ?',
      choices: [
        { text: 'Yanis travaille au chalumeau, son bras près de la flamme, en vêtements synthétiques', correct: true },
        { text: 'Yanis travaille sur un chantier de maison', correct: false },
        { text: 'Karim est resté au camion', correct: false },
      ],
      explanation: 'La situation dangereuse, c’est la personne exposée au danger : Yanis et son bras tout près de la flamme, avec une manche qui peut s’enflammer et fondre.',
    },
    {
      key: 'evenement',
      question: 'Quel a été l’événement déclencheur ?',
      choices: [
        { text: 'La bouteille de gaz était à trois mètres', correct: false },
        { text: 'Le rouleau de membrane s’est mis à fumer', correct: false },
        { text: 'La flamme a touché sa manche, qui a pris feu', correct: true },
      ],
      explanation: 'L’événement déclencheur, c’est ce qui fait passer de la situation dangereuse à l’accident : la flamme atteint la manche.',
    },
    {
      key: 'dommage',
      question: 'Quel a été le dommage ?',
      choices: [
        { text: 'Un rouleau de membrane abîmé', correct: false },
        { text: 'Une brûlure thermique grave de la main et de l’avant-bras', correct: true },
        { text: 'Une journée de chantier perdue', correct: false },
      ],
      explanation: 'Le dommage, c’est l’atteinte à la santé : une brûlure grave, à cause de la taille des cloques et de la main touchée.',
    },
  ],
};
