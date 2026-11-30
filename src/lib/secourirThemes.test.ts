import { describe, expect, it } from 'vitest';
import { BTP_CASES } from '../data/casesBtp';
import { MIT_CASES } from '../data/casesMit';
import { DEFAULT_QUESTIONS } from '../data/questions';
import { TRAINING_CASES } from '../data/training';
import { caseTheme, questionAllowed, questionThemes } from './secourirThemes';

describe('thèmes de « Secourir »', () => {
  it('chaque cas pratique est rattaché à une situation', () => {
    for (const c of [...MIT_CASES, ...BTP_CASES, ...TRAINING_CASES]) expect(caseTheme(c), `${c.id} : ${c.geste}`).not.toBeNull();
  });
  it('reconnaît les situations des cas', () => {
    expect(caseTheme({ geste: 'Ne répond pas, respire (traumatisme)', title: '' })).toBe('inconscient');
    expect(caseTheme({ geste: 'Dégagement d’urgence et PLS', title: '' })).toBe('inconscient');
    expect(caseTheme({ geste: 'Arrêt cardiaque (électrisation)', title: '' })).toBe('arret');
    expect(caseTheme({ geste: 'Traumatisme du cou (après électrisation)', title: '' })).toBe('traumatisme');
    expect(caseTheme({ geste: 'Saignement abondant et section de doigt', title: '' })).toBe('saignement');
  });
  it('écarte les questions sur la PLS et l’arrêt cardiaque', () => {
    const excluded = ['inconscient', 'arret'] as const;
    const kept = DEFAULT_QUESTIONS.filter((q) => questionAllowed(q, [...excluded]));
    expect(kept.length).toBeLessThan(DEFAULT_QUESTIONS.length);
    for (const q of kept) expect(questionThemes(q).some((t) => (excluded as readonly string[]).includes(t)), q.text).toBe(false);
  });
});
