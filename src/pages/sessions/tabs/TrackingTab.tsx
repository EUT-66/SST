import clsx from 'clsx';
import { collection, getDocs } from 'firebase/firestore';
import { ChevronDown, ChevronRight, Dumbbell, Gamepad2, ListChecks, RefreshCw, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { EmptyState, errorMessage, Spinner } from '../../../components/ui';
import { useCollection } from '../../../hooks/useFirestore';
import { db } from '../../../lib/firebase';
import { frDateTime } from '../../../lib/format';
import { overall, practiceEntries, qcmEntries, simEntries, stats, type TrackEntry, type TrackKind, type TrackStats } from '../../../lib/tracking';
import type { SimResult, Submission, TrainingResult } from '../../../lib/types';
import type { SessionBundle } from '../SessionDetail';

const KINDS: { id: TrackKind; label: string; icon: ReactNode }[] = [
  { id: 'qcm', label: 'QCM d’entraînement', icon: <ListChecks className="h-4 w-4" /> },
  { id: 'simulation', label: 'Simulations', icon: <Gamepad2 className="h-4 w-4" /> },
  { id: 'pratique', label: 'Mises en pratique', icon: <Dumbbell className="h-4 w-4" /> },
];

const tone = (p: number | null) => (p === null ? 'text-ink-muted' : p >= 80 ? 'text-sst-700' : p >= 50 ? 'text-amber-700' : 'text-red-700');
const bar = (p: number) => (p >= 80 ? 'bg-sst-500' : p >= 50 ? 'bg-amber-500' : 'bg-red-500');

/** Suivi des entraînements : scores de chaque apprenti en QCM d'entraînement, simulations et mises en pratique. */
export default function TrackingTab({ session, learners, runs, evaluations }: SessionBundle) {
  const practice = useCollection<TrainingResult>(`sessions/${session.id}/trainingResults`);
  const [remote, setRemote] = useState<{ qcm: TrackEntry[]; sims: TrackEntry[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  // copies de QCM d'entraînement et scores des simulations : lus à la demande (pas d'écoute en continu)
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const training = runs.filter((r) => r.type === 'entrainement' && r.code);
      const qcm = (
        await Promise.all(
          training.map(async (run) => {
            const snap = await getDocs(collection(db, 'publicRuns', run.code, 'submissions'));
            return qcmEntries(run, snap.docs.map((d) => ({ ...(d.data() as Submission), id: d.id })));
          }),
        )
      ).flat();
      const sims = session.simCode
        ? simEntries((await getDocs(collection(db, 'publicSims', session.simCode, 'results'))).docs.map((d) => ({ ...(d.data() as SimResult), id: d.id })))
        : [];
      setRemote({ qcm, sims });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [runs, session.simCode]);
  useEffect(() => {
    void load();
  }, [load]);

  const byLearner = useMemo(() => {
    const all = [...(remote?.qcm ?? []), ...(remote?.sims ?? []), ...practiceEntries(practice.data)];
    return Object.fromEntries(
      learners.map((l) => {
        const mine = all.filter((e) => e.learnerId === l.id).sort((a, b) => b.at - a.at);
        const byKind = Object.fromEntries(KINDS.map((k) => [k.id, stats(mine.filter((e) => e.kind === k.id))])) as Record<TrackKind, TrackStats>;
        return [l.id, { entries: mine, byKind, overall: overall(byKind) }];
      }),
    );
  }, [learners, remote, practice.data]);

  const group = useMemo(() => {
    const byKind = Object.fromEntries(
      KINDS.map((k) => [k.id, stats(Object.values(byLearner).flatMap((x) => x.entries.filter((e) => e.kind === k.id)))]),
    ) as Record<TrackKind, TrackStats>;
    return byKind;
  }, [byLearner]);

  if (!learners.length) return <EmptyState icon={<TrendingUp />} title="Aucun apprenti">Ajoutez des apprentis pour suivre leurs entraînements.</EmptyState>;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <p className="flex-1 text-sm text-ink-muted">
          Scores des entraînements, sans effet sur la certification. Les simulations remontent quand les apprentis jouent avec le QR code de la page
          Entraînement ; les mises en pratique, quand vous enregistrez le résultat depuis la fiche du cas.
        </p>
        <button className="btn-secondary btn-sm" onClick={load} disabled={loading}>
          {loading ? <Spinner className="h-4 w-4" /> : <RefreshCw className="h-4 w-4" />} Actualiser
        </button>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">Lecture impossible : {error}</p>}

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {KINDS.map((k) => (
          <div key={k.id} className="card p-4">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ink-muted">
              {k.icon} {k.label}
            </p>
            <p className={clsx('mt-1 font-display text-2xl font-extrabold', tone(group[k.id].average))}>{group[k.id].average === null ? '–' : `${group[k.id].average} %`}</p>
            <p className="text-xs text-ink-muted">moyenne du groupe · {group[k.id].count} essai(s)</p>
          </div>
        ))}
      </div>

      <ul className="space-y-2">
        {learners.map((l) => {
          const data = byLearner[l.id];
          const isOpen = open === l.id;
          const evalQcm = evaluations[l.id]?.qcm;
          return (
            <li key={l.id} className="card overflow-hidden">
              <button className="flex w-full flex-wrap items-center gap-3 p-4 text-left" onClick={() => setOpen(isOpen ? null : l.id)} aria-expanded={isOpen}>
                {isOpen ? <ChevronDown className="h-5 w-5 shrink-0 text-ink-muted" /> : <ChevronRight className="h-5 w-5 shrink-0 text-ink-muted" />}
                <span className="min-w-[10rem] flex-1 font-bold">
                  {l.lastName.toUpperCase()} {l.firstName}
                  {l.absent && <span className="badge-gray ml-2">absent</span>}
                </span>
                {KINDS.map((k) => {
                  const s = data.byKind[k.id];
                  return (
                    <span key={k.id} className="flex w-28 items-center gap-1.5 text-sm" title={`${k.label} : ${s.count} essai(s)`}>
                      <span className="text-ink-muted">{k.icon}</span>
                      <span className={clsx('font-bold', tone(s.average))}>{s.average === null ? '–' : `${s.average} %`}</span>
                      {s.count > 0 && <span className="text-xs text-ink-muted">×{s.count}</span>}
                    </span>
                  );
                })}
                <span className={clsx('w-16 text-right font-display text-lg font-extrabold', tone(data.overall))} title="Moyenne générale des entraînements">
                  {data.overall === null ? '–' : `${data.overall} %`}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/60 p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {KINDS.map((k) => {
                      const s = data.byKind[k.id];
                      return (
                        <div key={k.id} className="rounded-xl bg-white p-3 text-sm">
                          <p className="flex items-center gap-1.5 font-semibold">
                            {k.icon} {k.label}
                          </p>
                          {s.count ? (
                            <p className="mt-1 text-ink-soft">
                              Moyenne <b>{s.average} %</b> · meilleur {s.best} % · dernier {s.last} % · {s.count} essai(s)
                            </p>
                          ) : (
                            <p className="mt-1 text-ink-muted">Pas encore d’essai</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {evalQcm && (
                    <p className="mt-3 text-sm text-ink-soft">
                      QCM d’évaluation (certification) : <b>{evalQcm.score}/{evalQcm.total}</b> ({Math.round((evalQcm.score / Math.max(1, evalQcm.total)) * 100)} %)
                    </p>
                  )}
                  {data.entries.length > 0 && (
                    <ol className="mt-3 space-y-1.5">
                      {data.entries.map((e, i) => (
                        <li key={i} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 text-sm">
                          <span className="text-ink-muted">{KINDS.find((k) => k.id === e.kind)!.icon}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold">{e.title}</span>
                            <span className="block text-xs text-ink-muted">
                              {frDateTime(e.at)} · {e.detail}
                            </span>
                          </span>
                          <span className="hidden w-24 sm:block">
                            <span className="block h-2 overflow-hidden rounded-full bg-slate-100">
                              <span className={clsx('block h-full rounded-full', bar(e.percent))} style={{ width: `${Math.max(3, e.percent)}%` }} />
                            </span>
                          </span>
                          <span className={clsx('w-12 text-right font-bold', tone(e.percent))}>{e.percent} %</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
