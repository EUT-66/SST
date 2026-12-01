// Scores des simulations jouées sur téléphone, rattachés à la session et à l'apprenti.
import { signInAnonymously } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { accessCode, newId } from './format';
import { learnerLabel } from './runOps';
import type { Learner, PublicSims, ScenarioOutcome, Session } from './types';

/** Crée (ou met à jour avec la liste des apprentis) l'accès aux simulations de la session ; renvoie son code. */
export async function ensureSimAccess(session: Session, learners: Learner[], ownerId: string): Promise<string> {
  const present = learners.filter((l) => !l.absent);
  const list = present.map((l) => ({ id: l.id, label: learnerLabel(l) }));
  const now = Date.now();
  if (session.simCode) {
    await updateDoc(doc(db, 'publicSims', session.simCode), { learners: list, learnerIds: list.map((l) => l.id), open: true, updatedAt: now });
    return session.simCode;
  }
  let code = accessCode(7);
  if ((await getDoc(doc(db, 'publicSims', code))).exists()) code = accessCode(8);
  const access: PublicSims = { code, sessionId: session.id, ownerId, open: true, learners: list, learnerIds: list.map((l) => l.id), createdAt: now, updatedAt: now };
  await setDoc(doc(db, 'publicSims', code), access);
  await updateDoc(doc(db, 'sessions', session.id), { simCode: code });
  return code;
}

// ------------------------------------------------------------ côté apprenti (téléphone)

const KEY = (code: string) => `sst-sims-${code}`;

export function readSimIdentity(code: string): { learnerId: string; label: string } | null {
  try {
    return JSON.parse(localStorage.getItem(KEY(code)) ?? 'null');
  } catch {
    return null;
  }
}

export function writeSimIdentity(code: string, who: { learnerId: string; label: string } | null) {
  try {
    if (who) localStorage.setItem(KEY(code), JSON.stringify(who));
    else localStorage.removeItem(KEY(code));
  } catch {
    // stockage indisponible : l'apprenti devra choisir son nom à chaque fois
  }
}

export async function loadSimAccess(code: string): Promise<PublicSims | null> {
  if (!auth.currentUser) await signInAnonymously(auth);
  const snap = await getDoc(doc(db, 'publicSims', code));
  return snap.exists() ? (snap.data() as PublicSims) : null;
}

/** Envoie le résultat d'une simulation terminée ; renvoie l'identifiant pour y ajouter l'analyse ensuite. */
export async function sendSimResult(
  code: string,
  who: { learnerId: string; label: string },
  r: { scenarioId: string; scenarioTitle: string; score: number; outcome: ScenarioOutcome; version: '2d' | '3d' },
): Promise<string> {
  if (!auth.currentUser) await signInAnonymously(auth);
  const id = newId('s');
  await setDoc(doc(db, 'publicSims', code, 'results', id), { ...r, learnerId: who.learnerId, label: who.label, uid: auth.currentUser!.uid, finishedAt: Date.now() });
  return id;
}

export async function sendSimAnalysis(code: string, id: string, ok: number, total: number) {
  await updateDoc(doc(db, 'publicSims', code, 'results', id), { analysisOk: ok, analysisTotal: total });
}
