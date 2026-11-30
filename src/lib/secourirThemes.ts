// Situations de la partie « Secourir » : pour n'entraîner les apprentis que sur ce qui a déjà été vu.
import type { PracticalCase, Question } from './types';

export type SecourirTheme = 'saignement' | 'etouffement' | 'malaise' | 'brulure' | 'traumatisme' | 'plaie' | 'inconscient' | 'arret';

export const SECOURIR_THEMES: { id: SecourirTheme; label: string }[] = [
  { id: 'saignement', label: 'Saignement abondant' },
  { id: 'etouffement', label: 'Étouffement' },
  { id: 'malaise', label: 'Malaise' },
  { id: 'brulure', label: 'Brûlures' },
  { id: 'traumatisme', label: 'Traumatismes' },
  { id: 'plaie', label: 'Plaies' },
  { id: 'inconscient', label: 'Ne répond pas, respire (PLS)' },
  { id: 'arret', label: 'Arrêt cardiaque (RCP, DAE)' },
];

// ordre important : le premier motif reconnu donne le thème d'un cas
const CASE_RULES: [SecourirTheme, RegExp][] = [
  ['arret', /arr[êe]t cardiaque|ne respire pas|r[ée]animation|d[ée]fibrillat/i],
  ['inconscient', /\bPLS\b|ne r[ée]pond pas|inconscien|d[ée]gagement d.urgence/i],
  ['etouffement', /[ée]touff|obstruction/i],
  ['saignement', /saign|garrot|h[ée]morrag/i],
  ['brulure', /br[ûu]l|gelure/i],
  ['plaie', /plaie|[œo]eil|section|corps [ée]tranger|morsure/i],
  ['traumatisme', /traumat|fracture|entorse|dos\b|cou\b|membre|jambe|pied|poignet|[ée]paule|t[êe]te/i],
  ['malaise', /malaise|intoxication|chaleur|asthme|allerg|diab[ée]t|AVC|vasculaire|poitrine/i],
];

/** Situation travaillée par un cas pratique, d'après le geste annoncé (à défaut, le titre puis la victime). */
export function caseTheme(c: Pick<PracticalCase, 'geste' | 'title'> & { victime?: string }): SecourirTheme | null {
  for (const text of [c.geste, c.title, c.victime ?? '']) for (const [theme, re] of CASE_RULES) if (re.test(text)) return theme;
  return null;
}

// pour les questions : tous les thèmes évoqués (une question peut en toucher plusieurs)
const QUESTION_RULES: [SecourirTheme, RegExp][] = [
  ['arret', /arr[êe]t cardiaque|ne respire (pas|plus)|compressions? thoraciques?|massage cardiaque|insufflation|d[ée]fibrillat|\bDAE\b|r[ée]animation/i],
  ['inconscient', /\bPLS\b|position lat[ée]rale|ne r[ée]pond pas|inconscien|lib[ée]rer les voies a[ée]riennes|bascul/i],
  ['etouffement', /[ée]touff|obstruction|claques? dans le dos|compressions? abdominales?/i],
  ['saignement', /saign|garrot|h[ée]morrag|compression (directe|manuelle)|pansement compressif/i],
  ['brulure', /br[ûu]l/i],
  ['plaie', /plaie|corps [ée]tranger/i],
  ['traumatisme', /traumat|fracture|entorse|rachis|membre|immobilis/i],
  ['malaise', /malaise|douleur (dans|de) la poitrine|sucre|diab[ée]t|AVC/i],
];

/** Situations abordées par une question d'examen ou de secours (énoncé, bonnes réponses, explication). */
export function questionThemes(q: Pick<Question, 'text' | 'choices' | 'explanation'> & { theme?: Question['theme'] }): SecourirTheme[] {
  if (q.theme && q.theme !== 'secourir' && q.theme !== 'examiner') return [];
  const text = [q.text, ...q.choices.filter((c) => c.correct).map((c) => c.text), q.explanation ?? ''].join(' ');
  return QUESTION_RULES.filter(([, re]) => re.test(text)).map(([t]) => t);
}

/** Exclut ce qui touche une situation pas encore vue. */
export const caseAllowed = (c: Pick<PracticalCase, 'geste' | 'title' | 'victime'>, excluded: SecourirTheme[]) => {
  const t = caseTheme(c);
  return !t || !excluded.includes(t);
};
export const questionAllowed = (q: Pick<Question, 'text' | 'choices' | 'explanation' | 'theme'>, excluded: SecourirTheme[]) =>
  !questionThemes(q).some((t) => excluded.includes(t));
