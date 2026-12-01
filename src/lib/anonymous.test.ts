import { describe, expect, it } from 'vitest';
import { anonymousLearners, manualLearners } from '../components/LearnerEntry';
import { compareLearners, isPlaceholderName, listName, shortName } from './format';

describe('apprentis anonymes et saisis à la main', () => {
  it('numérote les apprentis anonymes et les affiche « Apprenti n »', () => {
    const list = anonymousLearners(3, 9);
    expect(list.map(listName)).toEqual(['Apprenti 9', 'Apprenti 10', 'Apprenti 11']);
    expect(list.every(isPlaceholderName)).toBe(true);
    expect(shortName(list[0])).toBe('Apprenti 9');
    // tri dans l'ordre des numéros
    expect([...list].reverse().sort(compareLearners).map(listName)).toEqual(['Apprenti 9', 'Apprenti 10', 'Apprenti 11']);
  });

  it('un vrai nom reste affiché comme avant', () => {
    const l = { lastName: 'DUPONT', firstName: 'Léa' };
    expect(isPlaceholderName(l)).toBe(false);
    expect(shortName(l)).toBe('Léa D.');
    expect(listName(l)).toBe('DUPONT Léa');
    expect(isPlaceholderName({ lastName: 'Martin', firstName: 'Apprenti' })).toBe(false);
  });

  it('ignore les lignes vides de la saisie manuelle et met le nom en majuscules', () => {
    expect(
      manualLearners([
        { lastName: 'dupont', firstName: ' Léa ', birthDate: '2008-02-01' },
        { lastName: '', firstName: '', birthDate: '' },
        { lastName: 'Ali', firstName: '', birthDate: '' },
      ]),
    ).toEqual([
      { lastName: 'DUPONT', firstName: 'Léa', birthDate: '2008-02-01', source: 'manuel' },
      { lastName: 'ALI', firstName: '', source: 'manuel' },
    ]);
  });
});
