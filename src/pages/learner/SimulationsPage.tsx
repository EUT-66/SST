import clsx from 'clsx';
import { ArrowRight, Box, CheckCircle2, HeartPulse, Play, Send, UserRound } from 'lucide-react';
import { IMMERSIVE } from '../../lib/immersive/staging';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SCENARIOS } from '../../data/scenarios';
import { SECOURIR_THEMES, type SecourirTheme } from '../../lib/secourirThemes';
import { loadSimAccess, readSimIdentity, writeSimIdentity } from '../../lib/simResults';
import type { PublicSims } from '../../lib/types';
import { readBest } from './SimulationPlayer';

const themeLabel = Object.fromEntries(SECOURIR_THEMES.map((t) => [t.id, t.label]));

/** Page publique : liste des simulations, filtrées par métier et situations déjà vues (paramètres du lien). */
export default function SimulationsPage() {
  const [params] = useSearchParams();
  const trade = params.get('metier') ?? '';
  const excluded = (params.get('exclure') ?? '').split(',').filter(Boolean) as SecourirTheme[];
  const list = useMemo(
    () => SCENARIOS.filter((s) => (!trade || s.tradeIds.length === 0 || s.tradeIds.includes(trade)) && !excluded.includes(s.theme)),
    [trade, excluded],
  );
  const query = params.toString();
  // lien de la session (paramètre s) : l'apprenti choisit son nom, ses scores remontent au formateur
  const code = params.get('s') ?? '';
  const [access, setAccess] = useState<PublicSims | null | 'loading'>(code ? 'loading' : null);
  const [who, setWho] = useState(() => (code ? readSimIdentity(code) : null));
  const [anonymous, setAnonymous] = useState(false);
  useEffect(() => {
    if (!code) return;
    loadSimAccess(code)
      .then((a) => setAccess(a))
      .catch(() => setAccess(null));
  }, [code]);
  const choose = (w: { learnerId: string; label: string } | null) => {
    writeSimIdentity(code, w);
    setWho(w);
  };
  const tracked = !!code && access !== 'loading' && !!access?.open;
  const mustChoose = tracked && !who && !anonymous;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sst-600 via-sst-700 to-sst-900 px-4 py-6">
      <div className="mx-auto mb-6 flex max-w-2xl items-center gap-2 text-white">
        <HeartPulse className="h-7 w-7" />
        <span className="font-display text-lg font-extrabold">Mon espace SST</span>
      </div>
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
        <h1 className="font-display text-2xl font-extrabold">Simulations d’intervention</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Tu es le SST. À chaque étape, fais le bon choix : chacun peut sauver la victime… ou aggraver son état. Entraîne-toi autant que tu veux.
        </p>
        {code && access === 'loading' && <p className="mt-4 text-sm text-ink-muted">Connexion à ta session…</p>}
        {code && access !== 'loading' && !tracked && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Ce lien de session n’est plus actif : tu peux t’entraîner, mais tes résultats ne seront pas envoyés.</p>
        )}
        {mustChoose && typeof access === 'object' && access && (
          <div className="mt-5">
            <p className="font-bold">Qui es-tu ?</p>
            <p className="text-sm text-ink-muted">Tes scores seront envoyés à ton formateur.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {access.learners.map((l) => (
                <button key={l.id} className="rounded-2xl border-2 border-slate-200 p-3 text-left font-semibold transition hover:border-sst-400" onClick={() => choose({ learnerId: l.id, label: l.label })}>
                  {l.label}
                </button>
              ))}
            </div>
            <button className="mt-3 text-sm text-ink-muted underline" onClick={() => setAnonymous(true)}>
              Je ne suis pas dans la liste : jouer sans envoyer mes résultats
            </button>
          </div>
        )}
        {tracked && who && (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-sst-50 p-3 text-sm text-sst-900">
            <UserRound className="h-4 w-4 shrink-0" />
            <span className="flex-1">
              <b>{who.label}</b> · <Send className="inline h-3.5 w-3.5" /> tes scores sont envoyés à ton formateur
            </span>
            <button className="font-semibold underline" onClick={() => choose(null)}>
              Changer
            </button>
          </p>
        )}
        {!mustChoose && (
        <ul className="mt-6 space-y-3">
          {list.map((s) => {
            const best = readBest(s.id);
            return (
              <li key={s.id}>
                <Link to={`/simulations/${s.id}${query ? `?${query}` : ''}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-sst-400 hover:bg-sst-50">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sst-600 text-white">
                    <Play className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{s.title}</span>
                    <span className="block text-sm text-ink-muted">{s.summary}</span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      <span className="badge-green">{themeLabel[s.theme]}</span>
                      {best && (
                        <span className={clsx(best.outcome === 'sauve' ? 'badge-blue' : 'badge-amber', 'gap-1')}>
                          <CheckCircle2 className="h-3 w-3" /> Déjà jouée : {best.score} %
                        </span>
                      )}
                    </span>
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 text-sst-600" />
                </Link>
                {s.id in IMMERSIVE && (
                  <Link to={`/simulations/${s.id}/3d${query ? `?${query}` : ''}`} className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-sst-800 px-4 py-2 text-sm font-bold text-white">
                    <Box className="h-4 w-4" /> Version 3D immersive (essai)
                  </Link>
                )}
              </li>
            );
          })}
          {list.length === 0 && <p className="text-sm text-ink-muted">Aucune simulation pour l’instant.</p>}
        </ul>
        )}
      </div>
    </div>
  );
}
