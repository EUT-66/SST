import clsx from 'clsx';
import { AlertTriangle, ArrowLeft, ArrowRight, BellRing, CheckCircle2, HeartPulse, RotateCcw, Search, ShieldCheck, Stethoscope, Eye } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SCENARIOS } from '../../data/scenarios';
import { choose, currentEnding, currentStep, playScore, QUALITY, startPlay, type PlayState } from '../../lib/scenarioEngine';
import { readSimIdentity, sendSimAnalysis, sendSimResult } from '../../lib/simResults';
import type { ScenarioChoice, ScenarioOutcome, ScenarioPhase } from '../../lib/types';

const PHASES: { id: ScenarioPhase; label: string; icon: ReactNode }[] = [
  { id: 'proteger', label: 'Protéger', icon: <ShieldCheck className="h-4 w-4" /> },
  { id: 'examiner', label: 'Examiner', icon: <Search className="h-4 w-4" /> },
  { id: 'alerter', label: 'Alerter', icon: <BellRing className="h-4 w-4" /> },
  { id: 'secourir', label: 'Secourir', icon: <Stethoscope className="h-4 w-4" /> },
  { id: 'surveiller', label: 'Surveiller', icon: <Eye className="h-4 w-4" /> },
];

const OUTCOME: Record<ScenarioOutcome, { label: string; box: string }> = {
  sauve: { label: 'Victime prise en charge', box: 'bg-sst-600 text-white' },
  aggrave: { label: 'État aggravé', box: 'bg-amber-500 text-white' },
  deces: { label: 'La victime n’a pas survécu', box: 'bg-slate-800 text-white' },
  sur_accident: { label: 'Sur-accident', box: 'bg-red-600 text-white' },
};

const TONE: Record<string, string> = {
  green: 'border-sst-300 bg-sst-50 text-sst-900',
  blue: 'border-sky-300 bg-sky-50 text-sky-900',
  amber: 'border-amber-300 bg-amber-50 text-amber-900',
  red: 'border-red-300 bg-red-50 text-red-900',
};

// meilleur résultat de chaque simulation, gardé sur le téléphone
const BEST_KEY = 'sst-simulations';
export function readBest(id: string): { score: number; outcome: ScenarioOutcome } | null {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}')[id] ?? null;
  } catch {
    return null;
  }
}
function saveBest(id: string, score: number, outcome: ScenarioOutcome) {
  try {
    const all = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}');
    if (!all[id] || all[id].score <= score) all[id] = { score, outcome };
    localStorage.setItem(BEST_KEY, JSON.stringify(all));
  } catch {
    // stockage indisponible (navigation privée) : on joue sans mémoriser
  }
}

/** Simulation d'intervention jouée seul sur téléphone : choix successifs, état de la victime, fin, analyse. */
export default function SimulationPlayer() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const scenario = SCENARIOS.find((s) => s.id === id);
  const [play, setPlay] = useState<PlayState | null>(() => (scenario ? startPlay(scenario) : null));
  const [pending, setPending] = useState<ScenarioChoice | null>(null);
  const back = `/simulations${params.toString() ? `?${params}` : ''}`;

  if (!scenario || !play) {
    return (
      <Shell back={back}>
        <p className="text-center">Simulation introuvable.</p>
      </Shell>
    );
  }

  const step = currentStep(scenario, play);
  const ending = currentEnding(scenario, play);

  const pick = (c: ScenarioChoice) => setPending(c);
  const next = () => {
    if (!pending || !step) return;
    const after = choose(play, step.id, pending);
    setPlay(after);
    setPending(null);
    const end = currentEnding(scenario, after);
    if (end) saveBest(scenario.id, playScore(after), end.outcome);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const restart = () => {
    setPlay(startPlay(scenario));
    setPending(null);
  };

  return (
    <Shell back={back} title={scenario.title}>
      <Gauge health={play.health} />
      {step && (
        <>
          <Phases current={step.phase} />
          <div className="rounded-2xl bg-slate-50 p-4 text-[15px] leading-relaxed">{step.narration}</div>
          <p className="mt-5 font-display text-lg font-extrabold">{step.question}</p>
          {!pending ? (
            <div className="mt-3 space-y-2">
              {step.choices.map((c, i) => (
                <button key={i} type="button" onClick={() => pick(c)} className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-left font-semibold transition hover:border-sst-400 active:scale-[0.99]">
                  {c.text}
                </button>
              ))}
            </div>
          ) : (
            <div className={clsx('mt-3 rounded-2xl border-2 p-4', TONE[QUALITY[pending.quality].tone])}>
              <p className="text-xs font-bold uppercase tracking-widest">{QUALITY[pending.quality].label}</p>
              <p className="mt-1 font-semibold">« {pending.text} »</p>
              <p className="mt-2 text-sm">{pending.feedback}</p>
              <button className="btn-primary mt-4 w-full" onClick={next}>
                Continuer <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
      {ending && <Ending scenarioId={scenario.id} play={play} outcome={ending.outcome} title={ending.title} text={ending.text} onRestart={restart} back={back} version="2d" />}
    </Shell>
  );
}

export function Ending({
  scenarioId,
  play,
  outcome,
  title,
  text,
  onRestart,
  back,
  version,
}: {
  scenarioId: string;
  play: PlayState;
  outcome: ScenarioOutcome;
  title: string;
  text: string;
  onRestart: () => void;
  back: string;
  version: '2d' | '3d';
}) {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const [params] = useSearchParams();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const score = playScore(play);
  const analysisDone = Object.keys(answers).length === scenario.analysis.length;
  const analysisOk = scenario.analysis.filter((a) => a.choices[answers[a.key]]?.correct).length;
  const errors = play.history.filter((h) => h.choice.quality !== 'bon');

  // lien de session : le score part chez le formateur dès la fin, l'analyse quand elle est terminée
  const code = params.get('s') ?? '';
  const [sent, setSent] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const resultId = useRef<string | null>(null);
  const send = async () => {
    const who = code ? readSimIdentity(code) : null;
    if (!who || resultId.current) return;
    setSent('sending');
    try {
      resultId.current = await sendSimResult(code, who, { scenarioId, scenarioTitle: scenario.title, score, outcome, version });
      setSent('ok');
    } catch {
      setSent('error');
    }
  };
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (analysisDone && resultId.current) void sendSimAnalysis(code, resultId.current, analysisOk, scenario.analysis.length).catch(() => undefined);
  }, [analysisDone, analysisOk, code, scenario.analysis.length, sent]);

  return (
    <div>
      <div className={clsx('rounded-2xl p-5 text-center', OUTCOME[outcome].box)}>
        <p className="text-xs font-bold uppercase tracking-widest opacity-90">{OUTCOME[outcome].label}</p>
        <h2 className="mt-1 font-display text-2xl font-extrabold !text-inherit">{title}</h2>
        <p className="mt-2 text-sm opacity-95">{text}</p>
        <p className="mt-4 font-display text-3xl font-extrabold">{score} %</p>
        <p className="text-xs opacity-90">de bonnes décisions</p>
      </div>
      {sent === 'ok' && (
        <p className="mt-2 flex items-center justify-center gap-1 text-xs font-semibold text-sst-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> Résultat envoyé à ton formateur
        </p>
      )}
      {sent === 'error' && (
        <p className="mt-2 text-center text-xs text-red-700">
          L’envoi du résultat a échoué.{' '}
          <button className="font-semibold underline" onClick={send}>
            Réessayer
          </button>
        </p>
      )}

      {errors.length > 0 && (
        <div className="mt-5">
          <p className="font-bold">À retenir</p>
          <ul className="mt-2 space-y-2">
            {errors.map((h, i) => (
              <li key={i} className={clsx('rounded-xl border p-3 text-sm', TONE[QUALITY[h.choice.quality].tone])}>
                <span className="font-semibold">« {h.choice.text} »</span> — {h.choice.feedback}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6">
        <p className="font-display text-lg font-extrabold">Analyse de la situation</p>
        <p className="text-sm text-ink-muted">Pour éviter que ça recommence, retrouve le processus d’apparition du dommage.</p>
        <div className="mt-3 space-y-4">
          {scenario.analysis.map((a) => {
            const chosen = answers[a.key];
            return (
              <div key={a.key} className="rounded-2xl border border-slate-200 p-4">
                <p className="font-semibold">{a.question}</p>
                <div className="mt-2 space-y-1.5">
                  {a.choices.map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      disabled={chosen !== undefined}
                      onClick={() => setAnswers({ ...answers, [a.key]: i })}
                      className={clsx(
                        'w-full rounded-xl border px-3 py-2 text-left text-sm transition',
                        chosen === undefined && 'border-slate-200 hover:border-sst-400',
                        chosen !== undefined && c.correct && 'border-sst-400 bg-sst-50 font-semibold',
                        chosen === i && !c.correct && 'border-red-300 bg-red-50 line-through',
                        chosen !== undefined && chosen !== i && !c.correct && 'border-slate-100 opacity-60',
                      )}
                    >
                      {c.text}
                    </button>
                  ))}
                </div>
                {chosen !== undefined && <p className="mt-2 text-sm text-ink-soft">{a.explanation}</p>}
              </div>
            );
          })}
        </div>
        {analysisDone && (
          <p className="mt-4 rounded-xl bg-sst-50 p-3 text-center font-semibold text-sst-800">
            Analyse : {analysisOk}/{scenario.analysis.length} bonnes réponses
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <button className="btn-secondary" onClick={onRestart}>
          <RotateCcw className="h-4 w-4" /> Rejouer
        </button>
        <Link to={back} className="btn-primary">
          Autres simulations <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export function Gauge({ health }: { health: number }) {
  const color = health >= 7 ? 'bg-sst-500' : health >= 4 ? 'bg-amber-500' : 'bg-red-600';
  const label = health >= 7 ? 'stable' : health >= 4 ? 'préoccupant' : health > 0 ? 'grave' : 'critique';
  return (
    <div className="mb-4">
      <div className="mb-1 flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-1">
          <HeartPulse className="h-4 w-4 text-red-500" /> État de la victime
        </span>
        <span className={clsx(health < 4 && 'text-red-700')}>
          {health < 4 && <AlertTriangle className="mr-1 inline h-3.5 w-3.5" />}
          {label}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100" role="meter" aria-valuemin={0} aria-valuemax={10} aria-valuenow={health} aria-label="État de la victime">
        <div className={clsx('h-full rounded-full transition-all duration-700', color)} style={{ width: `${Math.max(4, health * 10)}%` }} />
      </div>
    </div>
  );
}

export function Phases({ current }: { current: ScenarioPhase }) {
  const idx = PHASES.findIndex((p) => p.id === current);
  return (
    <ol className="mb-4 flex gap-1">
      {PHASES.map((p, i) => (
        <li
          key={p.id}
          className={clsx(
            'flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold',
            i === idx ? 'bg-sst-600 text-white' : i < idx ? 'bg-sst-100 text-sst-800' : 'bg-slate-100 text-slate-400',
          )}
        >
          {p.icon}
          <span className="hidden sm:inline">{p.label}</span>
        </li>
      ))}
    </ol>
  );
}

export function Shell({ children, back, title }: { children: ReactNode; back: string; title?: string }) {
  const header = useMemo(() => title, [title]);
  return (
    <div className="min-h-screen bg-gradient-to-br from-sst-600 via-sst-700 to-sst-900 px-3 py-4 sm:px-4 sm:py-6">
      <div className="mx-auto mb-4 flex max-w-2xl items-center gap-2 text-white">
        <Link to={back} className="flex items-center gap-1 text-sm font-semibold text-sst-100 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Simulations
        </Link>
        {header && <span className="ml-auto truncate font-display font-extrabold">{header}</span>}
      </div>
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-5 shadow-2xl sm:p-7">{children}</div>
    </div>
  );
}
