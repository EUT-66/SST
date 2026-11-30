import { describe, expect, it } from 'vitest';
import { SECOURIR_THEMES } from '../../lib/secourirThemes';
import { DEFAULT_TRADES } from '../trades';
import { SCENARIOS } from './index';

const tradeIds = new Set(DEFAULT_TRADES.map((t) => t.id));
const themes = new Set(SECOURIR_THEMES.map((t) => t.id));
const PHASES = ['proteger', 'examiner', 'alerter', 'secourir', 'surveiller'];

describe('simulations', () => {
  it('ont des identifiants uniques', () => {
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length);
  });

  for (const s of SCENARIOS) {
    it(`${s.id} : graphe complet, jouable jusqu’au bout`, () => {
      expect(s.id.startsWith('sim-'), s.id).toBe(true);
      expect(themes.has(s.theme), s.theme).toBe(true);
      for (const t of s.tradeIds) expect(tradeIds.has(t), t).toBe(true);
      expect(s.victimStart).toBeGreaterThanOrEqual(1);
      expect(s.victimStart).toBeLessThanOrEqual(10);
      const steps = new Map(s.steps.map((x) => [x.id, x]));
      const endings = new Map(s.endings.map((x) => [x.id, x]));
      expect(steps.size + endings.size, 'ids uniques').toBe(s.steps.length + s.endings.length);
      expect(steps.has(s.start), 'début').toBe(true);
      expect(s.steps.length, 'au moins 6 étapes').toBeGreaterThanOrEqual(6);
      for (const st of s.steps) {
        expect(PHASES.includes(st.phase), `${st.id} phase`).toBe(true);
        expect(st.choices.length, `${st.id} : 2 à 4 choix`).toBeGreaterThanOrEqual(2);
        expect(st.choices.length).toBeLessThanOrEqual(4);
        expect(st.choices.some((c) => c.quality === 'bon'), `${st.id} : un bon choix`).toBe(true);
        for (const c of st.choices) {
          expect(steps.has(c.next) || endings.has(c.next), `${st.id} → ${c.next}`).toBe(true);
          expect(c.impact).toBeGreaterThanOrEqual(-4);
          expect(c.impact).toBeLessThanOrEqual(2);
          expect(c.feedback.trim().length, `${st.id} feedback`).toBeGreaterThan(10);
        }
      }
      // toutes les étapes sont atteignables, et de chacune on peut finir
      const seen = new Set<string>();
      const stack = [s.start];
      while (stack.length) {
        const id = stack.pop()!;
        if (seen.has(id)) continue;
        seen.add(id);
        steps.get(id)?.choices.forEach((c) => stack.push(c.next));
      }
      for (const id of steps.keys()) expect(seen.has(id), `étape ${id} jamais atteinte`).toBe(true);
      const canEnd = new Set(endings.keys());
      for (let changed = true; changed; ) {
        changed = false;
        for (const st of s.steps) if (!canEnd.has(st.id) && st.choices.some((c) => canEnd.has(c.next))) (canEnd.add(st.id), (changed = true));
      }
      for (const id of steps.keys()) expect(canEnd.has(id), `étape ${id} sans issue`).toBe(true);
      // le bon chemin mène à la victime sauvée
      let id = s.start;
      for (let i = 0; i < 40 && steps.has(id); i++) id = steps.get(id)!.choices.find((c) => c.quality === 'bon')!.next;
      expect(endings.get(id)?.outcome, 'le chemin des bons choix sauve la victime').toBe('sauve');
      expect(s.endings.some((e) => e.outcome === 'deces' || e.outcome === 'aggrave' || e.outcome === 'sur_accident'), 'au moins une mauvaise fin').toBe(true);
      // analyse : danger, situation, événement, dommage
      expect(s.analysis.map((a) => a.key).sort()).toEqual(['danger', 'dommage', 'evenement', 'situation']);
      for (const a of s.analysis) expect(a.choices.filter((c) => c.correct), `${a.key} : une seule bonne réponse`).toHaveLength(1);
      // typographie
      const text = JSON.stringify(s);
      expect(/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/.test(text), 'apostrophe droite').toBe(false);
      expect(text).not.toMatch(/undefined|TODO/);
    });
  }
});
