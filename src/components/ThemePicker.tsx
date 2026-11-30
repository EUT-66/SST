import clsx from 'clsx';
import { SECOURIR_THEMES, type SecourirTheme } from '../lib/secourirThemes';

/** Choix des situations « Secourir » déjà vues : les autres sont écartées de l'entraînement. */
export default function ThemePicker({ excluded, onToggle, disabled }: { excluded: SecourirTheme[]; onToggle: (theme: SecourirTheme) => void; disabled?: boolean }) {
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {SECOURIR_THEMES.map((t) => {
          const on = !excluded.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              disabled={disabled}
              aria-pressed={on}
              onClick={() => onToggle(t.id)}
              className={clsx(
                'rounded-full border px-3 py-1 text-xs font-semibold transition',
                on ? 'border-sst-500 bg-sst-600 text-white' : 'border-slate-200 bg-white text-ink-muted line-through',
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      <p className="mt-1 text-xs text-ink-muted">Cliquez sur une situation pas encore vue pour l’écarter (barrée), et à nouveau pour la remettre.</p>
    </div>
  );
}
