// Mise en scène 3D de chaque étape d'une simulation (postures, place du SST, caméra, accessoires).
import type { ScenarioOutcome, ScenarioPhase } from '../types';
import type { GestureKind, Pose, SceneState } from './scene';

export interface Staging {
  pose: Pose;
  camera: string;
  phoneUp?: boolean;
  /** Ce que fait le SST ; « proche » par défaut. */
  sst?: string;
  /** Place du témoin ; « loin » par défaut. */
  witness?: string;
  /** Débit du saignement (0 à 1). */
  flow?: number;
  glove?: boolean;
  tourniquet?: boolean;
  /** Machine en marche. */
  machine?: boolean;
}

/** Simulations disponibles en version immersive (maquette). */
export const IMMERSIVE: Record<string, { steps: Record<string, Staging>; endings: Record<ScenarioOutcome, Staging> }> = {
  'sim-etouffement': {
    steps: {
      e1: { pose: 'tousse', camera: 'large', sst: 'loin' },
      e2: { pose: 'penche', camera: 'face' },
      e3: { pose: 'penche', camera: 'face' },
      e4: { pose: 'gorge', camera: 'face' },
      e5: { pose: 'gorge', camera: 'cote', phoneUp: true },
      e6: { pose: 'gorge', camera: 'gestes', phoneUp: true, sst: 'derriere' },
      e7: { pose: 'gorge', camera: 'gestes', phoneUp: true, sst: 'derriere' },
      e8: { pose: 'gorge', camera: 'gestes', phoneUp: true, sst: 'derriere' },
      e9: { pose: 'effondre', camera: 'cote', phoneUp: true },
      e9b: { pose: 'sol', camera: 'au_sol', phoneUp: true, sst: 'genoux' },
      e9c: { pose: 'sol', camera: 'au_sol', phoneUp: true, sst: 'genoux' },
      e10: { pose: 'penche', camera: 'face', phoneUp: true },
      e11: { pose: 'assis', camera: 'cote', phoneUp: true },
      e12: { pose: 'assis', camera: 'large' },
    },
    endings: {
      sauve: { pose: 'assis', camera: 'large' },
      aggrave: { pose: 'assis', camera: 'face' },
      deces: { pose: 'sol', camera: 'au_sol', sst: 'genoux' },
      sur_accident: { pose: 'sol', camera: 'large', sst: 'loin' },
    },
  },
  'sim-saignement': {
    steps: {
      e1: { pose: 'tient_bras', camera: 'large', sst: 'loin', flow: 1, machine: true },
      e2: { pose: 'tient_bras', camera: 'face', flow: 1 },
      e3: { pose: 'tient_bras', camera: 'bras', flow: 1 },
      e3b: { pose: 'tend_bras', camera: 'bras', sst: 'comprime', flow: 0.8 },
      e4: { pose: 'vacille', camera: 'bras', sst: 'comprime', flow: 0.12, glove: true },
      e4b: { pose: 'sol_bras', camera: 'sol', flow: 1, glove: true },
      e5: { pose: 'sol_bras', camera: 'sol', sst: 'comprime_sol', flow: 0.12, glove: true, witness: 'proche' },
      e5b: { pose: 'sol_bras', camera: 'sol', sst: 'telephone', flow: 1, glove: true, witness: 'proche' },
      e6: { pose: 'sol_bras', camera: 'plaie', sst: 'comprime_sol', flow: 0.45, glove: true, witness: 'proche' },
      e6b: { pose: 'sol_bras', camera: 'plaie', sst: 'comprime_sol', flow: 0.7, glove: true, witness: 'proche' },
      e7: { pose: 'sol_bras', camera: 'plaie', sst: 'garrot', glove: true, tourniquet: true, witness: 'proche' },
      e7b: { pose: 'sol_bras', camera: 'plaie', sst: 'garrot', flow: 1, glove: true, tourniquet: true, witness: 'proche' },
      e8: { pose: 'sol_bras', camera: 'sol', sst: 'veille', glove: true, tourniquet: true, witness: 'proche' },
      e9: { pose: 'sol_bras', camera: 'sol', sst: 'veille', glove: true, tourniquet: true, witness: 'proche', phoneUp: true },
    },
    endings: {
      sauve: { pose: 'sol_bras', camera: 'large', sst: 'veille', glove: true, tourniquet: true, witness: 'proche' },
      aggrave: { pose: 'sol_bras', camera: 'sol', sst: 'veille', flow: 0.2, glove: true, witness: 'proche' },
      deces: { pose: 'sol_bras', camera: 'sol', sst: 'veille', glove: true, witness: 'proche' },
      sur_accident: { pose: 'tient_bras', camera: 'large', sst: 'blesse', flow: 1, machine: true },
    },
  },
};

const BY_PHASE: Record<ScenarioPhase, Staging> = {
  proteger: { pose: 'ok', camera: 'large' },
  examiner: { pose: 'ok', camera: 'face' },
  alerter: { pose: 'ok', camera: 'large', phoneUp: true },
  secourir: { pose: 'ok', camera: 'face' },
  surveiller: { pose: 'ok', camera: 'large' },
};

export function stagingFor(scenarioId: string, stepId: string, phase: ScenarioPhase): Staging {
  return IMMERSIVE[scenarioId]?.steps[stepId] ?? BY_PHASE[phase];
}

/** État complet de la scène pour une mise en scène donnée. */
export function sceneState(s: Staging, health: number): SceneState {
  return {
    pose: s.pose,
    camera: s.camera,
    health,
    phoneUp: !!s.phoneUp,
    sst: s.sst ?? 'proche',
    witness: s.witness ?? 'loin',
    flow: s.flow ?? 0,
    glove: !!s.glove,
    tourniquet: !!s.tourniquet,
    machine: !!s.machine,
  };
}

/** Geste du SST décrit par un choix (claques, compressions abdominales), qui fait réagir la victime. */
export function gestureOf(text: string): GestureKind | null {
  const claques = /claque|tape/i.test(text);
  const compressions = /compression/i.test(text) && !/plaie|saign/i.test(text);
  if (claques && compressions) return 'alternance';
  if (claques) return 'claques';
  if (compressions) return 'compressions';
  return null;
}
