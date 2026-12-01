import { describe, expect, it } from 'vitest';
import { overall, practiceEntries, simEntries, stats } from './tracking';

describe('suivi des entraînements', () => {
  it('calcule moyenne, meilleur et dernier score', () => {
    const s = stats(
      simEntries([
        { id: 'a', learnerId: 'l', label: '', uid: '', scenarioId: 's', scenarioTitle: 'S', score: 40, outcome: 'aggrave', version: '2d', finishedAt: 1 },
        { id: 'b', learnerId: 'l', label: '', uid: '', scenarioId: 's', scenarioTitle: 'S', score: 100, outcome: 'sauve', version: '3d', finishedAt: 3 },
        { id: 'c', learnerId: 'l', label: '', uid: '', scenarioId: 's', scenarioTitle: 'S', score: 70, outcome: 'sauve', version: '2d', finishedAt: 2 },
      ]),
    );
    expect(s).toEqual({ count: 3, average: 70, best: 100, last: 100 });
    expect(stats([])).toEqual({ count: 0, average: null, best: null, last: null });
  });

  it('note une mise en pratique par ses actions, sinon par le verdict', () => {
    const [a, b] = practiceEntries([
      { id: '1-l', learnerId: 'l', caseId: 'c', caseTitle: 'X', series: 1, checked: 3, total: 4, verdict: 'partiel', at: 1 },
      { id: '2-l', learnerId: 'l', caseId: 'c', caseTitle: 'X', series: 2, checked: 0, total: 0, verdict: 'reussi', at: 2 },
    ]);
    expect(a.percent).toBe(75);
    expect(b.percent).toBe(100);
  });

  it('moyenne générale sur les seules catégories travaillées', () => {
    const none = { count: 0, average: null, best: null, last: null };
    expect(overall({ qcm: { ...none, count: 1, average: 80 }, simulation: { ...none, count: 2, average: 60 }, pratique: none })).toBe(70);
    expect(overall({ qcm: none, simulation: none, pratique: none })).toBeNull();
  });
});
