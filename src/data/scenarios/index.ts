// Simulations d'intervention à jouer seul sur téléphone (page publique /simulations).
import type { Scenario } from '../../lib/types';

const modules = import.meta.glob<{ scenario: Scenario }>(['./*.ts', '!./index.ts', '!./*.test.ts'], { eager: true });

export const SCENARIOS: Scenario[] = Object.entries(modules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, m]) => m.scenario);
