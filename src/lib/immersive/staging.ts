// Mise en scène 3D de chaque étape d'une simulation (posture de la victime, place de la caméra).
import type { ScenarioOutcome, ScenarioPhase } from '../types';
import type { CameraSpot, Pose } from './scene';

export interface Staging {
  pose: Pose;
  camera: CameraSpot;
  phoneUp?: boolean;
}

/** Simulations disponibles en version immersive (maquette). */
export const IMMERSIVE: Record<string, { steps: Record<string, Staging>; endings: Record<ScenarioOutcome, Staging> }> = {
  'sim-etouffement': {
    steps: {
      e1: { pose: 'tousse', camera: 'large' },
      e2: { pose: 'penche', camera: 'face' },
      e3: { pose: 'penche', camera: 'face' },
      e4: { pose: 'gorge', camera: 'face' },
      e5: { pose: 'gorge', camera: 'cote', phoneUp: true },
      e6: { pose: 'gorge', camera: 'derriere', phoneUp: true },
      e7: { pose: 'gorge', camera: 'derriere', phoneUp: true },
      e8: { pose: 'gorge', camera: 'derriere', phoneUp: true },
      e9: { pose: 'effondre', camera: 'cote', phoneUp: true },
      e9b: { pose: 'sol', camera: 'au_sol', phoneUp: true },
      e9c: { pose: 'sol', camera: 'au_sol', phoneUp: true },
      e10: { pose: 'penche', camera: 'face', phoneUp: true },
      e11: { pose: 'assis', camera: 'cote', phoneUp: true },
      e12: { pose: 'assis', camera: 'large' },
    },
    endings: {
      sauve: { pose: 'assis', camera: 'large' },
      aggrave: { pose: 'assis', camera: 'face' },
      deces: { pose: 'sol', camera: 'au_sol' },
      sur_accident: { pose: 'sol', camera: 'large' },
    },
  },
};

const BY_PHASE: Record<ScenarioPhase, Staging> = {
  proteger: { pose: 'ok', camera: 'large' },
  examiner: { pose: 'ok', camera: 'face' },
  alerter: { pose: 'ok', camera: 'cote', phoneUp: true },
  secourir: { pose: 'ok', camera: 'face' },
  surveiller: { pose: 'ok', camera: 'large' },
};

export function stagingFor(scenarioId: string, stepId: string, phase: ScenarioPhase): Staging {
  return IMMERSIVE[scenarioId]?.steps[stepId] ?? BY_PHASE[phase];
}

/** Gestes qui font réagir la victime (claques, compressions). */
export const isPhysicalAction = (text: string) => /claque|compression|tape/i.test(text);
