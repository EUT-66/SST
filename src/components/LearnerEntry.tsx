import clsx from 'clsx';
import { FileSpreadsheet, Keyboard, Plus, ShieldCheck, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import CsvImport, { type CsvResult } from './CsvImport';
import { placeholderLearner } from '../lib/format';
import type { ImportedLearner } from '../lib/csv';

export type EntryMode = 'csv' | 'manuel' | 'anonyme';

const MODES: { id: EntryMode; label: string; icon: React.ReactNode }[] = [
  { id: 'csv', label: 'Fichier CSV', icon: <FileSpreadsheet className="h-4 w-4" /> },
  { id: 'manuel', label: 'Saisie manuelle', icon: <Keyboard className="h-4 w-4" /> },
  { id: 'anonyme', label: 'Apprentis anonymes', icon: <ShieldCheck className="h-4 w-4" /> },
];

type Row = { lastName: string; firstName: string; birthDate: string };
const emptyRow = (): Row => ({ lastName: '', firstName: '', birthDate: '' });

/** Liste des apprentis saisis à la main (lignes vides ignorées). */
export function manualLearners(rows: Row[]): ImportedLearner[] {
  return rows
    .filter((r) => r.lastName.trim() || r.firstName.trim())
    .map((r) => ({
      lastName: r.lastName.trim().toLocaleUpperCase('fr-FR'),
      firstName: r.firstName.trim(),
      ...(r.birthDate ? { birthDate: r.birthDate } : {}),
      source: 'manuel' as const,
    }));
}

/** « Apprenti 1 » à « Apprenti n » (à partir de « start »). */
export function anonymousLearners(count: number, start = 1): ImportedLearner[] {
  return Array.from({ length: Math.max(0, count) }, (_, i) => ({ ...placeholderLearner(start + i), source: 'manuel' as const }));
}

/**
 * Trois façons d'ajouter les apprentis : fichier CSV (Netyparéo), saisie des noms à la main,
 * ou apprentis anonymes numérotés (RGPD : les noms sont complétés plus tard, ou à la main sur les grilles).
 */
export default function LearnerEntry({ onChange, onCsv }: { onChange: (learners: ImportedLearner[]) => void; onCsv?: (csv: CsvResult | null) => void }) {
  const [mode, setMode] = useState<EntryMode>('csv');
  const [csv, setCsv] = useState<CsvResult | null>(null);
  const [rows, setRows] = useState<Row[]>([emptyRow(), emptyRow(), emptyRow()]);
  const [count, setCount] = useState(12);
  const lastInput = useRef<HTMLInputElement>(null);
  const [focusLast, setFocusLast] = useState(false);

  const learners = useMemo(() => {
    if (mode === 'csv') return csv?.learners ?? [];
    if (mode === 'manuel') return manualLearners(rows);
    return anonymousLearners(count);
  }, [mode, csv, rows, count]);
  useEffect(() => onChange(learners), [learners, onChange]);
  useEffect(() => onCsv?.(mode === 'csv' ? csv : null), [mode, csv, onCsv]);
  useEffect(() => {
    if (focusLast) {
      lastInput.current?.focus();
      setFocusLast(false);
    }
  }, [focusLast, rows.length]);

  const setRow = (i: number, patch: Partial<Row>) => setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const addRow = () => {
    setRows([...rows, emptyRow()]);
    setFocusLast(true);
  };

  return (
    <div>
      <div role="tablist" aria-label="Ajout des apprentis" className="mb-4 flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
            className={clsx('flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition', mode === m.id ? 'border-sst-600 bg-sst-600 text-white' : 'border-slate-200 hover:border-sst-300')}
          >
            {m.icon} {m.label}
          </button>
        ))}
      </div>

      {mode === 'csv' && (
        <>
          <p className="mb-4 text-sm text-ink-muted">Exportez la liste du groupe depuis Netyparéo au format CSV.</p>
          <CsvImport onChange={setCsv} />
        </>
      )}

      {mode === 'manuel' && (
        <div>
          <p className="mb-3 text-sm text-ink-muted">Saisissez les apprentis un par un. La date de naissance est facultative (elle figure sur la grille de certification).</p>
          <div className="space-y-2">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[1fr_1fr_10rem_auto]">
                <input className="input" placeholder="NOM" aria-label={`Nom de l’apprenti ${i + 1}`} value={r.lastName} onChange={(e) => setRow(i, { lastName: e.target.value })} ref={i === rows.length - 1 ? lastInput : undefined} />
                <input
                  className="input"
                  placeholder="Prénom"
                  aria-label={`Prénom de l’apprenti ${i + 1}`}
                  value={r.firstName}
                  onChange={(e) => setRow(i, { firstName: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && i === rows.length - 1) {
                      e.preventDefault();
                      addRow();
                    }
                  }}
                />
                <input className="input hidden sm:block" type="date" aria-label={`Date de naissance de l’apprenti ${i + 1}`} value={r.birthDate} onChange={(e) => setRow(i, { birthDate: e.target.value })} />
                <button type="button" className="btn-ghost btn-sm" aria-label={`Retirer la ligne ${i + 1}`} onClick={() => setRows(rows.length > 1 ? rows.filter((_, k) => k !== i) : [emptyRow()])}>
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="btn-ghost btn-sm mt-2" onClick={addRow}>
            <Plus className="h-4 w-4" /> Ajouter une ligne
          </button>
        </div>
      )}

      {mode === 'anonyme' && (
        <div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="label">Nombre d’apprentis</span>
              <input className="input w-28" type="number" min={1} max={60} value={count} onChange={(e) => setCount(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} />
            </label>
            <p className="pb-2 text-sm text-ink-muted">
              Apprenti 1, Apprenti 2… Apprenti {count}
            </p>
          </div>
          <div className="mt-4 rounded-2xl bg-sst-50 p-4 text-sm text-sst-900">
            <p className="flex items-center gap-2 font-bold">
              <ShieldCheck className="h-4 w-4" /> Aucune donnée personnelle enregistrée
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Les apprentis apparaissent sous « Apprenti 1 », « Apprenti 2 »… dans l’appli (roue, QCM, simulations).</li>
              <li>Sur les grilles PDF, le nom et le prénom restent vides : vous les complétez à la main.</li>
              <li>Vous pouvez aussi saisir les vrais noms plus tard dans l’onglet « Apprentis ».</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
