// Déroulé d'une simulation : étape en cours, état de la victime, choix faits.
import type { ChoiceQuality, Scenario, ScenarioChoice, ScenarioEnding, ScenarioStep } from './types';

export interface PlayState {
  at: string;
  /** État de la victime, de 0 (critique) à 10 (bien). */
  health: number;
  history: { stepId: string; choice: ScenarioChoice }[];
}

export const startPlay = (s: Scenario): PlayState => ({ at: s.start, health: s.victimStart, history: [] });

export function currentStep(s: Scenario, p: PlayState): ScenarioStep | null {
  return s.steps.find((x) => x.id === p.at) ?? null;
}

export function currentEnding(s: Scenario, p: PlayState): ScenarioEnding | null {
  return s.endings.find((x) => x.id === p.at) ?? null;
}

export function choose(p: PlayState, stepId: string, choice: ScenarioChoice): PlayState {
  return { at: choice.next, health: Math.max(0, Math.min(10, p.health + choice.impact)), history: [...p.history, { stepId, choice }] };
}

export const QUALITY: Record<ChoiceQuality, { label: string; tone: string }> = {
  bon: { label: 'Bon réflexe', tone: 'green' },
  moyen: { label: 'Pas idéal', tone: 'blue' },
  mauvais: { label: 'Erreur', tone: 'amber' },
  dangereux: { label: 'Danger !', tone: 'red' },
};

/** Score sur 100 : part des bons choix, moins les erreurs graves. */
export function playScore(p: PlayState): number {
  if (!p.history.length) return 0;
  const pts: Record<ChoiceQuality, number> = { bon: 1, moyen: 0.5, mauvais: 0, dangereux: 0 };
  return Math.round((p.history.reduce((n, h) => n + pts[h.choice.quality], 0) / p.history.length) * 100);
}
