import clsx from 'clsx';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Compass, Hand, HeartPulse } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SCENARIOS } from '../../data/scenarios';
import { createScene, type ImmersiveScene } from '../../lib/immersive/scene';
import { gestureOf, IMMERSIVE, stagingFor } from '../../lib/immersive/staging';
import { choose, currentEnding, currentStep, QUALITY, startPlay, type PlayState } from '../../lib/scenarioEngine';
import type { ScenarioChoice, ScenarioPhase } from '../../lib/types';
import { Ending } from './SimulationPlayer';

const PHASE_LABEL: Record<ScenarioPhase, string> = {
  proteger: 'Protéger',
  examiner: 'Examiner',
  alerter: 'Alerter',
  secourir: 'Secourir',
  surveiller: 'Surveiller',
};

const TONE: Record<string, string> = {
  green: 'border-sst-300 bg-sst-50 text-sst-900',
  blue: 'border-sky-300 bg-sky-50 text-sky-900',
  amber: 'border-amber-300 bg-amber-50 text-amber-900',
  red: 'border-red-300 bg-red-50 text-red-900',
};

/**
 * Maquette « réalité virtuelle » : la simulation se joue dans une scène 3D du chantier.
 * On regarde autour en glissant le doigt, ou en bougeant le téléphone (mode 360°).
 */
export default function SimulationImmersive() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const scenario = SCENARIOS.find((s) => s.id === id);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ImmersiveScene | null>(null);
  const [play, setPlay] = useState<PlayState | null>(() => (scenario ? startPlay(scenario) : null));
  const [pending, setPending] = useState<ScenarioChoice | null>(null);
  const [open, setOpen] = useState(true);
  const [gyro, setGyro] = useState(false);
  const [fullText, setFullText] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const back = `/simulations${params.toString() ? `?${params}` : ''}`;

  useEffect(() => {
    if (!canvasRef.current) return;
    try {
      sceneRef.current = createScene(canvasRef.current);
    } catch {
      setWebgl(false);
    }
    return () => sceneRef.current?.dispose();
  }, []);

  const step = scenario && play ? currentStep(scenario, play) : null;
  const ending = scenario && play ? currentEnding(scenario, play) : null;

  // la scène suit l'étape : posture de la victime, couleur du visage, place de la caméra
  useEffect(() => {
    if (!scenario || !play) return;
    const staging = step
      ? stagingFor(scenario.id, step.id, step.phase)
      : (IMMERSIVE[scenario.id]?.endings[ending!.outcome] ?? { pose: 'ok', camera: 'large' });
    sceneRef.current?.setState({ pose: staging.pose, camera: staging.camera, health: play.health, phoneUp: !!staging.phoneUp, sst: staging.sst ?? 'proche' });
  }, [scenario, play, step, ending]);

  if (!scenario || !play) {
    return (
      <div className="p-8 text-center">
        Simulation introuvable. <Link to={back}>Retour</Link>
      </div>
    );
  }

  const pick = (c: ScenarioChoice) => {
    setPending(c);
    const gesture = gestureOf(c.text);
    if (gesture) sceneRef.current?.bump(gesture);
  };
  const next = () => {
    if (!pending || !step) return;
    setPlay(choose(play, step.id, pending));
    setPending(null);
    setOpen(true);
    setFullText(false);
  };
  const toggleGyro = async () => setGyro(await (sceneRef.current?.setGyro(!gyro) ?? Promise.resolve(false)));

  const color = play.health >= 7 ? 'bg-sst-500' : play.health >= 4 ? 'bg-amber-500' : 'bg-red-600';

  return (
    <div className="fixed inset-0 overflow-hidden bg-sky-200">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />
      {!webgl && <p className="absolute inset-x-4 top-24 rounded-xl bg-white p-4 text-sm">La 3D n’est pas disponible sur cet appareil : jouez la version classique.</p>}

      {/* barre du haut, fine : retour, état de la victime, 360° */}
      <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/45 to-transparent px-3 pb-6 pt-2 text-white">
        <div className="pointer-events-auto mx-auto flex max-w-2xl items-center gap-2">
          <Link to={back} className="flex items-center gap-1 text-sm font-semibold" aria-label="Retour aux simulations">
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Simulations</span>
          </Link>
          <div className="flex flex-1 items-center gap-1.5" role="meter" aria-valuemin={0} aria-valuemax={10} aria-valuenow={play.health} aria-label="État de la victime">
            <HeartPulse className="h-4 w-4 shrink-0 text-red-300" />
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/30">
              <div className={clsx('h-full rounded-full transition-all duration-700', color)} style={{ width: `${Math.max(4, play.health * 10)}%` }} />
            </div>
          </div>
          <button onClick={toggleGyro} className={clsx('flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold', gyro ? 'bg-white text-sst-800' : 'bg-white/20')}>
            <Compass className="h-4 w-4" /> 360°
          </button>
        </div>
        {/* narration en sous-titre, comme au cinéma */}
        {step && !ending && (
          <button
            type="button"
            onClick={() => setFullText(!fullText)}
            className="pointer-events-auto mx-auto mt-2 block max-w-2xl rounded-xl bg-black/55 landscape:ml-0 landscape:mr-[23rem] px-3 py-1.5 text-left text-[13px] leading-snug backdrop-blur-sm"
          >
            <span className={clsx(!fullText && 'line-clamp-3')}>{step.narration}</span>
          </button>
        )}
      </div>

      {/* question : panneau compact en bas (portrait) ou sur le côté (paysage) */}
      {step && (
        <div className="absolute inset-x-0 bottom-0 landscape:inset-x-auto landscape:bottom-2 landscape:right-2 landscape:top-14 landscape:w-[22rem]">
          {!open ? (
            <button onClick={() => setOpen(true)} className="mx-auto mb-3 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-sst-800 shadow-xl landscape:mr-0">
              <ChevronUp className="h-4 w-4" /> {pending ? 'Voir la réponse' : `Que fais-tu ? (${step.choices.length} choix)`}
            </button>
          ) : (
            <div className="mx-auto max-h-[42vh] max-w-2xl overflow-y-auto rounded-t-2xl bg-white/92 px-3 pb-3 pt-2 shadow-2xl backdrop-blur landscape:max-h-full landscape:rounded-2xl">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 rounded-md bg-sst-600 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">{PHASE_LABEL[step.phase]}</span>
                <p className="flex-1 text-sm font-extrabold leading-snug">{step.question}</p>
                <button onClick={() => setOpen(false)} className="-mr-1 shrink-0 rounded-full p-1 text-ink-muted hover:bg-slate-100" aria-label="Masquer pour regarder la scène">
                  <ChevronDown className="h-5 w-5" />
                </button>
              </div>
              {!pending ? (
                <div className="mt-2 space-y-1.5">
                  {step.choices.map((c, i) => (
                    <button key={i} type="button" onClick={() => pick(c)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-[13px] font-semibold leading-snug transition hover:border-sst-400 active:scale-[0.99]">
                      {c.text}
                    </button>
                  ))}
                </div>
              ) : (
                <div className={clsx('mt-2 rounded-xl border-2 p-2.5', TONE[QUALITY[pending.quality].tone])}>
                  <p className="text-[11px] font-bold uppercase tracking-widest">{QUALITY[pending.quality].label}</p>
                  <p className="mt-0.5 text-[13px] leading-snug">{pending.feedback}</p>
                  <button className="btn-primary mt-2 w-full !py-2" onClick={next}>
                    Continuer <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* fin : bilan en plein panneau, la scène reste visible au-dessus */}
      {ending && (
        <div className="absolute inset-x-0 bottom-0 max-h-[58vh] overflow-y-auto landscape:inset-y-2 landscape:left-auto landscape:right-2 landscape:max-h-none landscape:w-[26rem]">
          <div className="mx-auto max-w-2xl rounded-t-3xl bg-white/95 p-4 shadow-2xl backdrop-blur landscape:rounded-3xl">
            <Ending scenarioId={scenario.id} play={play} outcome={ending.outcome} title={ending.title} text={ending.text} onRestart={() => setPlay(startPlay(scenario))} back={back} />
          </div>
        </div>
      )}

      {step && play.history.length === 0 && !pending && (
        <p className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto flex w-fit items-center gap-1 rounded-full bg-black/45 px-3 py-1 text-[11px] text-white">
          <Hand className="h-3.5 w-3.5" /> Glisse le doigt pour regarder autour
        </p>
      )}
    </div>
  );
}
