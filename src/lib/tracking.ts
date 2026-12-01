// Suivi des entraînements : regroupe par apprenti les QCM d'entraînement, les simulations et les mises en pratique.
import { resultFor } from './runOps';
import type { PrivateRun, SimResult, Submission, TrainingResult, TrainingVerdict } from './types';

export type TrackKind = 'qcm' | 'simulation' | 'pratique';

export interface TrackEntry {
  kind: TrackKind;
  learnerId: string;
  title: string;
  /** Réussite en pourcentage. */
  percent: number;
  at: number;
  /** Détail affiché sous le titre (score brut, issue, verdict…). */
  detail: string;
  outcome?: SimResult['outcome'];
  verdict?: TrainingVerdict;
}

export interface TrackStats {
  count: number;
  average: number | null;
  best: number | null;
  last: number | null;
}

const OUTCOME_LABEL: Record<SimResult['outcome'], string> = {
  sauve: 'victime sauvée',
  aggrave: 'état aggravé',
  deces: 'décès',
  sur_accident: 'sur-accident',
};
const VERDICT_LABEL: Record<TrainingVerdict, string> = { reussi: 'réussi', partiel: 'partiel', a_retravailler: 'à retravailler' };
const VERDICT_PERCENT: Record<TrainingVerdict, number> = { reussi: 100, partiel: 50, a_retravailler: 0 };

export function qcmEntries(run: PrivateRun, subs: Submission[]): TrackEntry[] {
  return subs.map((s) => {
    const r = resultFor(run, s.answers ?? {}, 'distance', s.submittedAt);
    return {
      kind: 'qcm',
      learnerId: s.learnerId,
      title: run.title,
      percent: r.total ? Math.round((r.score / r.total) * 100) : 0,
      at: s.submittedAt,
      detail: `${r.score}/${r.total} bonnes réponses`,
    };
  });
}

export function simEntries(results: SimResult[]): TrackEntry[] {
  return results.map((r) => ({
    kind: 'simulation',
    learnerId: r.learnerId,
    title: `${r.scenarioTitle}${r.version === '3d' ? ' (3D)' : ''}`,
    percent: r.score,
    at: r.finishedAt,
    detail: `${OUTCOME_LABEL[r.outcome]}${r.analysisTotal ? ` · analyse ${r.analysisOk}/${r.analysisTotal}` : ''}`,
    outcome: r.outcome,
  }));
}

export function practiceEntries(results: TrainingResult[]): TrackEntry[] {
  return results.map((r) => ({
    kind: 'pratique',
    learnerId: r.learnerId,
    title: `Cas ${r.caseTitle}`,
    percent: r.total > 0 ? Math.round((r.checked / r.total) * 100) : VERDICT_PERCENT[r.verdict],
    at: r.at,
    detail: `${VERDICT_LABEL[r.verdict]}${r.total > 0 ? ` · ${r.checked}/${r.total} actions` : ''} · série ${r.series}`,
    verdict: r.verdict,
  }));
}

export function stats(entries: TrackEntry[]): TrackStats {
  if (!entries.length) return { count: 0, average: null, best: null, last: null };
  const sorted = [...entries].sort((a, b) => a.at - b.at);
  return {
    count: entries.length,
    average: Math.round(entries.reduce((s, e) => s + e.percent, 0) / entries.length),
    best: Math.max(...entries.map((e) => e.percent)),
    last: sorted[sorted.length - 1].percent,
  };
}

/** Moyenne générale : moyenne des catégories travaillées (chacune compte pareil). */
export function overall(byKind: Record<TrackKind, TrackStats>): number | null {
  const avgs = Object.values(byKind)
    .map((s) => s.average)
    .filter((a): a is number => a !== null);
  return avgs.length ? Math.round(avgs.reduce((s, a) => s + a, 0) / avgs.length) : null;
}
