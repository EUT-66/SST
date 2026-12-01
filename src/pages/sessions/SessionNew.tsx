import clsx from 'clsx';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Check, GraduationCap, Plus, RefreshCcw, Sparkles } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CsvResult } from '../../components/CsvImport';
import LearnerEntry from '../../components/LearnerEntry';
import { errorMessage, Field, PageHeader, Spinner, useFeedback } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { detectSessionTrade, type ImportedLearner } from '../../lib/csv';
import { db } from '../../lib/firebase';
import { fullName, slug, todayIso } from '../../lib/format';
import { addLearners } from '../../lib/sessionOps';
import { FORMATION_LABELS } from '../../lib/sessions';
import type { CasePool, FormationType, Session } from '../../lib/types';

const STEPS = ['Formation et dates', 'Apprentis', 'Métier'];

const FORMATION_CHOICES: { id: FormationType; icon: React.ReactNode; help: string }[] = [
  { id: 'initiale', icon: <GraduationCap className="h-5 w-5" />, help: 'Première certification SST (14 heures).' },
  { id: 'mac', icon: <RefreshCcw className="h-5 w-5" />, help: 'MAC : recyclage des SST déjà certifiés, tous les 24 mois (7 heures).' },
];

export default function SessionNew() {
  const { profile, can } = useAuth();
  const { trades } = useData();
  const { toast } = useFeedback();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState({ title: '', groupName: '', location: '', startDate: todayIso(), endDate: todayIso() });
  const [csv, setCsv] = useState<CsvResult | null>(null);
  const [entered, setEntered] = useState<ImportedLearner[]>([]);
  const onLearners = useCallback((l: ImportedLearner[]) => setEntered(l), []);
  const onCsv = useCallback((c: CsvResult | null) => setCsv(c), []);
  // nouveau métier saisi directement ici (formation hors des métiers prévus)
  const [newTrade, setNewTrade] = useState<{ code: string; label: string } | null>(null);
  const [savingTrade, setSavingTrade] = useState(false);
  const [tradeId, setTradeId] = useState('');
  const [casePool, setCasePool] = useState<CasePool>('both');
  const [formationType, setFormationType] = useState<FormationType>('initiale');

  const datesValid = info.startDate && info.endDate && info.endDate >= info.startDate;
  // recalculé si la liste des métiers arrive après le fichier
  const detected = useMemo(() => (csv ? detectSessionTrade(csv.learners, trades) : null), [csv, trades]);
  const selectedTrade = tradeId || detected?.id || '';

  const goToTrade = () => setStep(2);

  const createTrade = async () => {
    if (!newTrade) return;
    const code = newTrade.code.trim().toUpperCase();
    const label = newTrade.label.trim();
    const id = slug(code || label);
    if (!id || !label) return;
    setSavingTrade(true);
    try {
      if (!trades.some((t) => t.id === id)) await setDoc(doc(db, 'trades', id), { code: code || label.slice(0, 4).toUpperCase(), label, keywords: [], order: trades.length + 1 });
      setTradeId(id);
      setNewTrade(null);
      toast('Métier ajouté');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setSavingTrade(false);
    }
  };

  const create = async () => {
    if (!profile || !selectedTrade) return;
    const tradeId = selectedTrade;
    setBusy(true);
    try {
      const trade = trades.find((t) => t.id === tradeId);
      const group = info.groupName.trim() || entered.find((l) => l.groupName)?.groupName || '';
      const session: Omit<Session, 'id'> = {
        title: info.title.trim() || `${formationType === 'mac' ? 'MAC SST' : 'SST'} ${trade?.code ?? ''} ${group}`.replace(/\s+/g, ' ').trim(),
        trainerId: profile.uid,
        trainerName: fullName(profile),
        tradeId,
        formationType,
        groupName: group,
        location: info.location.trim(),
        startDate: info.startDate,
        endDate: info.endDate,
        status: 'active',
        closedAt: null,
        casePool,
        drawnCaseIds: [],
        drawCounter: 0,
        learnerCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const ref = await addDoc(collection(db, 'sessions'), session);
      if (entered.length) await addLearners(ref.id, entered, tradeId);
      toast('Session créée');
      navigate(`/sessions/${ref.id}`);
    } catch (err) {
      toast(errorMessage(err), 'error');
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <PageHeader back={{ to: '/sessions', label: 'Sessions' }} kicker="Nouvelle session" title="Créer une session de formation" />

      <ol className="mb-8 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-2">
            <span
              className={clsx(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                i < step ? 'bg-sst-600 text-white' : i === step ? 'bg-sst-100 text-sst-800 ring-2 ring-sst-500' : 'bg-slate-100 text-slate-500',
              )}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={clsx('hidden text-sm font-semibold sm:block', i === step ? 'text-ink' : 'text-ink-muted')}>{s}</span>
            {i < STEPS.length - 1 && <span className="h-0.5 flex-1 rounded bg-slate-200" />}
          </li>
        ))}
      </ol>

      <div className="card p-6">
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <p className="label">Type de formation</p>
              <div role="radiogroup" aria-label="Type de formation" className="grid gap-3 sm:grid-cols-2">
                {FORMATION_CHOICES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={formationType === f.id}
                    onClick={() => setFormationType(f.id)}
                    className={clsx(
                      'flex items-start gap-3 rounded-xl border p-4 text-left transition',
                      formationType === f.id ? 'border-sst-500 bg-sst-50 ring-2 ring-sst-200' : 'border-slate-200 hover:border-sst-300',
                    )}
                  >
                    <span className={clsx('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', formationType === f.id ? 'bg-sst-600 text-white' : 'bg-sst-50 text-sst-700')}>{f.icon}</span>
                    <span>
                      <span className="block font-bold">{FORMATION_LABELS[f.id]}</span>
                      <span className="block text-sm text-ink-muted">{f.help}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Du">
                <input className="input" type="date" value={info.startDate} onChange={(e) => setInfo({ ...info, startDate: e.target.value, endDate: e.target.value > info.endDate ? e.target.value : info.endDate })} />
              </Field>
              <Field label="Au">
                <input className="input" type="date" min={info.startDate} value={info.endDate} onChange={(e) => setInfo({ ...info, endDate: e.target.value })} />
              </Field>
            </div>
            <Field label="Intitulé (facultatif)" help={`Laissé vide, il sera composé à partir du métier et du groupe (ex. : ${formationType === 'mac' ? 'MAC SST MIT 2A' : 'SST MIT 1A'}).`}>
              <input className="input" value={info.title} onChange={(e) => setInfo({ ...info, title: e.target.value })} placeholder={formationType === 'mac' ? 'MAC SST – CAP MIT 2e année' : 'SST – CAP MIT 1re année'} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Groupe / classe (facultatif)">
                <input className="input" value={info.groupName} onChange={(e) => setInfo({ ...info, groupName: e.target.value })} />
              </Field>
              <Field label="Lieu (facultatif)">
                <input className="input" value={info.location} onChange={(e) => setInfo({ ...info, location: e.target.value })} />
              </Field>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="section-title mb-1">Apprentis</h2>
            <p className="mb-4 text-sm text-ink-muted">Vous pourrez aussi ajouter, modifier ou réimporter les apprentis plus tard.</p>
            <LearnerEntry onChange={onLearners} onCsv={onCsv} />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="section-title mb-1">Métier de la section</h2>
              {detected ? (
                <p className="flex items-center gap-2 text-sm text-sst-700">
                  <Sparkles className="h-4 w-4" /> Métier détecté dans le fichier : <strong>{detected.label}</strong>
                </p>
              ) : (
                <p className="text-sm text-ink-muted">Le métier n’a pas été détecté dans le fichier : choisissez-le. Il détermine les cas pratiques tirés au sort.</p>
              )}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {trades.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTradeId(t.id)}
                  className={clsx(
                    'flex items-center gap-3 rounded-xl border p-3 text-left transition',
                    selectedTrade === t.id ? 'border-sst-500 bg-sst-50 ring-2 ring-sst-200' : 'border-slate-200 hover:border-sst-300',
                  )}
                >
                  <span className="w-12 shrink-0 rounded-lg bg-sst-600 px-2 py-1 text-center font-display text-xs font-extrabold text-white">{t.code}</span>
                  <span className="text-sm font-semibold">{t.label}</span>
                </button>
              ))}
              {!newTrade && (
                <button
                  type="button"
                  onClick={() => (can('manageTrades') ? setNewTrade({ code: '', label: '' }) : toast('Seule l’administratrice peut ajouter un métier (Paramètres › Métiers).', 'info'))}
                  className="flex items-center gap-3 rounded-xl border border-dashed border-sst-300 p-3 text-left text-sst-800 transition hover:bg-sst-50"
                >
                  <span className="flex w-12 shrink-0 justify-center">
                    <Plus className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold">Autre métier…</span>
                </button>
              )}
            </div>
            {newTrade && (
              <div className="rounded-2xl border border-sst-200 bg-sst-50/50 p-4">
                <p className="mb-3 text-sm font-bold">Nouveau métier</p>
                <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                  <Field label="Code">
                    <input className="input uppercase" maxLength={6} placeholder="ex. TER" value={newTrade.code} onChange={(e) => setNewTrade({ ...newTrade, code: e.target.value })} />
                  </Field>
                  <Field label="Intitulé">
                    <input className="input" placeholder="ex. Agent de service, vendeur, cuisinier…" value={newTrade.label} onChange={(e) => setNewTrade({ ...newTrade, label: e.target.value })} />
                  </Field>
                </div>
                <p className="mt-2 text-xs text-ink-muted">
                  Sans cas pratiques propres à ce métier, le tirage au sort utilise les cas de la vie quotidienne. Vous pourrez créer des cas pour ce métier dans « Cas pratiques ».
                </p>
                <div className="mt-3 flex gap-2">
                  <button type="button" className="btn-primary btn-sm" disabled={!newTrade.label.trim() || savingTrade} onClick={createTrade}>
                    <Check className="h-4 w-4" /> Ajouter ce métier
                  </button>
                  <button type="button" className="btn-ghost btn-sm" onClick={() => setNewTrade(null)}>
                    Annuler
                  </button>
                </div>
              </div>
            )}
            {trades.length === 0 && <p className="text-sm text-amber-700">Aucun métier configuré : demandez à l’administratrice d’installer le contenu par défaut.</p>}
            <Field label="Cas pratiques proposés au tirage au sort">
              <select className="input" value={casePool} onChange={(e) => setCasePool(e.target.value as CasePool)}>
                <option value="both">Cas du métier et cas de la vie quotidienne</option>
                <option value="metier">Uniquement les cas du métier</option>
                <option value="vie_quotidienne">Uniquement les cas de la vie quotidienne</option>
              </select>
            </Field>
          </div>
        )}

        <div className="mt-8 flex justify-between border-t border-slate-100 pt-5">
          <button className="btn-ghost" disabled={step === 0 || busy} onClick={() => setStep(step - 1)}>
            <ArrowLeft className="h-4 w-4" /> Retour
          </button>
          {step === 0 && (
            <button className="btn-primary" disabled={!datesValid} onClick={() => setStep(1)}>
              Continuer <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {step === 1 && (
            <button className="btn-primary" onClick={goToTrade}>
              {entered.length ? `Continuer avec ${entered.length} apprenti(s)` : 'Ajouter les apprentis plus tard'} <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {step === 2 && (
            <button className="btn-primary" disabled={!selectedTrade || busy} onClick={create}>
              {busy ? <Spinner className="h-4 w-4 text-white" /> : <Check className="h-4 w-4" />} Créer la session
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
