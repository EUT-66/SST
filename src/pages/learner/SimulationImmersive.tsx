import clsx from 'clsx';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Compass, Hand } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SCENARIOS } from '../../data/scenarios';
import { createScene, type ImmersiveScene } from '../../lib/immersive/scene';
import { IMMERSIVE, isPhysicalAction, stagingFor } from '../../lib/immersive/staging';
import { choose, currentEnding, currentStep, QUALITY, startPlay, type PlayState } from '../../lib/scenarioEngine';
import type { ScenarioChoice } from '../../lib/types';
import { Ending, Gauge, Phases } from './SimulationPlayer';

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
    sceneRef.current?.setState({ pose: staging.pose, camera: staging.camera, health: play.health, phoneUp: !!staging.phoneUp });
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
    if (isPhysicalAction(c.text)) sceneRef.current?.bump();
  };
  const next = () => {
    if (!pending || !step) return;
    setPlay(choose(play, step.id, pending));
    setPending(null);
    setOpen(true);
  };
  const toggleGyro = async () => setGyro(await (sceneRef.current?.setGyro(!gyro) ?? Promise.resolve(false)));

  return (
    <div className="fixed inset-0 overflow-hidden bg-sky-200">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />
      {!webgl && <p className="absolute inset-x-4 top-24 rounded-xl bg-white p-4 text-sm">La 3D n’est pas disponible sur cet appareil : jouez la version classique.</p>}

      <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent p-3 text-white">
        <div className="mx-auto flex max-w-2xl items-center gap-2">
          <Link to={back} className="flex items-center gap-1 text-sm font-semibold">
            <ArrowLeft className="h-4 w-4" /> Simulations
          </Link>
          <span className="ml-auto truncate text-sm font-bold">{scenario.title} · 3D</span>
          <button onClick={toggleGyro} className={clsx('flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold', gyro ? 'bg-white text-sst-800' : 'bg-white/20')}>
            <Compass className="h-4 w-4" /> 360°
          </button>
        </div>
        <div className="mx-auto mt-2 max-w-2xl rounded-xl bg-white/90 px-3 pt-2 text-ink">
          <Gauge health={play.health} />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 max-h-[62vh] overflow-y-auto">
        <div className="mx-auto max-w-2xl rounded-t-3xl bg-white/95 p-4 shadow-2xl backdrop-blur">
          {step && (
            <>
              <button className="mb-2 flex w-full items-center justify-between text-left" onClick={() => setOpen(!open)}>
                <span className="text-xs font-bold uppercase tracking-widest text-sst-700">{open ? 'Masquer pour regarder la scène' : 'Afficher la question'}</span>
                {open ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
              </button>
              {open && (
                <>
                  <Phases current={step.phase} />
                  <p className="text-[15px] leading-relaxed">{step.narration}</p>
                  <p className="mt-3 font-display text-lg font-extrabold">{step.question}</p>
                  {!pending ? (
                    <div className="mt-2 space-y-2">
                      {step.choices.map((c, i) => (
                        <button key={i} type="button" onClick={() => pick(c)} className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-left font-semibold transition hover:border-sst-400">
                          {c.text}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className={clsx('mt-2 rounded-2xl border-2 p-3', TONE[QUALITY[pending.quality].tone])}>
                      <p className="text-xs font-bold uppercase tracking-widest">{QUALITY[pending.quality].label}</p>
                      <p className="mt-1 text-sm">{pending.feedback}</p>
                      <button className="btn-primary mt-3 w-full" onClick={next}>
                        Continuer <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  <p className="mt-3 flex items-center gap-1 text-[11px] text-ink-muted">
                    <Hand className="h-3.5 w-3.5" /> Glisse le doigt sur la scène pour regarder autour, pince pour zoomer.
                  </p>
                </>
              )}
            </>
          )}
          {ending && (
            <Ending scenarioId={scenario.id} play={play} outcome={ending.outcome} title={ending.title} text={ending.text} onRestart={() => setPlay(startPlay(scenario))} back={back} />
          )}
        </div>
      </div>
    </div>
  );
}
