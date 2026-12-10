import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, User } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  collection,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  StudentAnswers,
  RubricMarks,
  gradeAuto,
  rawTo12,
  createEmptyRubricMarks,
} from './data/diagnosticData';

export const ADMIN_EMAIL = 'dvdaydenko@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function isTeacherAdmin(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function describeFirestoreError(error: unknown, fallbackMessage: string): string {
  const raw = error instanceof Error ? error.message : String(error || '');
  let innerMsg = raw;
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (typeof parsed.error === 'string' && parsed.error.trim()) {
      innerMsg = parsed.error;
    }
  } catch {
    // not JSON-wrapped
  }

  const lower = innerMsg.toLowerCase();
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return 'Сервер відхилив запис (недостатньо прав або застаріла сесія). Оновіть сторінку, увійдіть повторно та спробуйте ще раз.';
  }
  if (lower.includes('offline') || lower.includes('unavailable') || lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Немає зв’язку із сервером. Перевірте інтернет — ваші відповіді збережено локально, спробуйте здати ще раз.';
  }
  if (lower.includes('quota') || lower.includes('resource-exhausted')) {
    return 'Перевищено ліміт запитів до хмарної бази. Спробуйте трохи пізніше або зверніться до вчителя.';
  }
  if (lower.includes('unauthenticated')) {
    return 'Сесія входу Google завершилася. Увійдіть повторно та натисніть «Здати роботу».';
  }
  return fallbackMessage;
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface CloudUserProfile {
  uid: string;
  email: string;
  fullName: string;
  className: string;
  note: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface IntegrityReport {
  pledgeAccepted: boolean;
  pledgeAcceptedAt: string;
  tabSwitches: number;
  awaySeconds: number;
  pasteAttempts: number;
  theoryLocked: boolean;
  shuffleSeed: string;
}

export interface CloudSubmission {
  uid: string;
  email: string;
  fullName: string;
  className: string;
  note: string;
  oopNoTimer: boolean;
  answers: StudentAnswers;
  autoSummary: {
    gr1: number;
    gr2: number;
    gr3: number;
    totalAuto: number;
  };
  status: 'submitted' | 'graded';
  submittedAt?: Timestamp;
  rubricMarks: RubricMarks;
  openPoints: number;
  finalRaw: number;
  finalGrade: number;
  finalLevel: string;
  teacherComment: string;
  gradedAt?: Timestamp;
  integrity?: IntegrityReport;
}

const VALID_OPTION_LETTERS = new Set(['A', 'B', 'C', 'D']);

function sanitizeString(value: string, maxLen: number): string {
  return String(value || '').trim().slice(0, maxLen);
}

function sanitizeAnswersForFirestore(raw: StudentAnswers): StudentAnswers {
  const safeQ2 =
    Array.isArray(raw.q2) &&
    raw.q2.length === 4 &&
    raw.q2.every((v) => VALID_OPTION_LETTERS.has(v))
      ? [...raw.q2]
      : ['A', 'B', 'C', 'D'];

  const safeQ9 = Array.isArray(raw.q9)
    ? raw.q9.filter((v) => VALID_OPTION_LETTERS.has(v)).slice(0, 2)
    : [];

  const safeQ10 = Array.isArray(raw.q10)
    ? raw.q10.filter((v) => VALID_OPTION_LETTERS.has(v)).slice(0, 2)
    : [];

  return {
    q1a: sanitizeString(raw.q1a, 4),
    q1b: sanitizeString(raw.q1b, 4),
    q2: safeQ2,
    q3_1: sanitizeString(raw.q3_1, 16),
    q3_2: sanitizeString(raw.q3_2, 16),
    q3_formula: sanitizeString(raw.q3_formula, 24),
    q3_num: sanitizeString(raw.q3_num, 16),
    q4_1: sanitizeString(raw.q4_1, 4),
    q4_2: sanitizeString(raw.q4_2, 4),
    q4_3: sanitizeString(raw.q4_3, 4),
    q5a: sanitizeString(raw.q5a, 4),
    q5b: sanitizeString(raw.q5b, 4),
    q6_1: sanitizeString(raw.q6_1, 4),
    q6_2: sanitizeString(raw.q6_2, 4),
    q6_3: sanitizeString(raw.q6_3, 4),
    q7_1: sanitizeString(raw.q7_1, 16),
    q7_2: sanitizeString(raw.q7_2, 16),
    q7_3: sanitizeString(raw.q7_3, 16),
    q8: sanitizeString(raw.q8, 4000),
    q9: safeQ9,
    q10: safeQ10,
    q11: sanitizeString(raw.q11, 4000),
    q12: sanitizeString(raw.q12, 4000),
  };
}

export async function fetchUserProfile(uid: string): Promise<CloudUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as CloudUserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  uid: string,
  email: string,
  fullName: string,
  className: string,
  note: string,
  hasExistingProfile: boolean
): Promise<CloudUserProfile> {
  const path = `users/${uid}`;
  const rawName = sanitizeString(fullName, 160);
  const cleanName = rawName.length >= 2 ? rawName : sanitizeString(auth.currentUser?.displayName || 'Учень', 160);
  const rawClass = sanitizeString(className, 80);
  const cleanClass = rawClass.length >= 1 ? rawClass : '5 клас';
  const cleanNote = sanitizeString(note, 240);
  const cleanEmail = sanitizeString(auth.currentUser?.email || email, 254);

  let operation: OperationType = hasExistingProfile ? OperationType.UPDATE : OperationType.CREATE;
  try {
    const ref = doc(db, 'users', uid);
    const existingSnap = await getDoc(ref);
    const existsInCloud = existingSnap.exists();
    operation = existsInCloud ? OperationType.UPDATE : OperationType.CREATE;

    if (existsInCloud) {
      await updateDoc(ref, {
        fullName: cleanName,
        className: cleanClass,
        note: cleanNote,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        email: cleanEmail,
        fullName: cleanName,
        className: cleanClass,
        note: cleanNote,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    const fresh = await getDoc(ref);
    return (fresh.data() as CloudUserProfile) || {
      uid,
      email: cleanEmail,
      fullName: cleanName,
      className: cleanClass,
      note: cleanNote,
    };
  } catch (error) {
    handleFirestoreError(error, operation, path);
  }
}

export async function fetchStudentSubmission(uid: string): Promise<CloudSubmission | null> {
  const path = `submissions/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'submissions', uid));
    if (!snap.exists()) return null;
    return snap.data() as CloudSubmission;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Math.floor(val)));
}

function sanitizeIntegrityForFirestore(raw?: IntegrityReport): IntegrityReport | undefined {
  if (!raw) return undefined;
  return {
    pledgeAccepted: Boolean(raw.pledgeAccepted),
    pledgeAcceptedAt: sanitizeString(raw.pledgeAcceptedAt, 40),
    tabSwitches: clampInt(raw.tabSwitches, 0, 500),
    awaySeconds: clampInt(raw.awaySeconds, 0, 86400),
    pasteAttempts: clampInt(raw.pasteAttempts, 0, 500),
    theoryLocked: Boolean(raw.theoryLocked),
    shuffleSeed: sanitizeString(raw.shuffleSeed, 32),
  };
}

export async function submitStudentWorkToFirestore(
  uid: string,
  email: string,
  profile: { fullName: string; className: string; note: string },
  rawAnswers: StudentAnswers,
  oopNoTimer: boolean,
  rawIntegrity?: IntegrityReport
): Promise<CloudSubmission> {
  const path = `submissions/${uid}`;
  const answers = sanitizeAnswersForFirestore(rawAnswers);
  const graded = gradeAuto(answers);
  const gr1 = clampInt(graded.gr1, 0, 12);
  const gr2 = clampInt(graded.gr2, 0, 8);
  const gr3 = clampInt(graded.gr3, 0, 4);
  const totalAuto = gr1 + gr2 + gr3;
  const autoSummary = { gr1, gr2, gr3, totalAuto };
  const cleanIntegrity = sanitizeIntegrityForFirestore(rawIntegrity);

  const rawName = sanitizeString(profile.fullName || auth.currentUser?.displayName || '', 160);
  const cleanName = rawName.length >= 2 ? rawName : 'Учень 5 класу';
  const rawClass = sanitizeString(profile.className || '', 80);
  const cleanClass = rawClass.length >= 1 ? rawClass : '5 клас';
  const cleanEmail = sanitizeString(auth.currentUser?.email || email, 254);

  const payload = {
    uid,
    email: cleanEmail,
    fullName: cleanName,
    className: cleanClass,
    note: sanitizeString(profile.note, 240),
    oopNoTimer: Boolean(oopNoTimer),
    answers,
    autoSummary,
    status: 'submitted' as const,
    submittedAt: serverTimestamp(),
    rubricMarks: createEmptyRubricMarks(),
    openPoints: 0,
    finalRaw: totalAuto,
    finalGrade: 0,
    finalLevel: 'На перевірці',
    teacherComment: '',
    ...(cleanIntegrity ? { integrity: cleanIntegrity } : {}),
  };

  try {
    const ref = doc(db, 'submissions', uid);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      return existingSnap.data() as CloudSubmission;
    }
    await setDoc(ref, payload);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as CloudSubmission;
    }
    return {
      ...payload,
      submittedAt: Timestamp.now(),
    } as CloudSubmission;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listAllSubmissionsForTeacher(): Promise<CloudSubmission[]> {
  const path = 'submissions';
  try {
    const q = query(collection(db, 'submissions'), orderBy('submittedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CloudSubmission);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTeacherGrading(
  uid: string,
  rubricMarks: RubricMarks,
  teacherComment: string,
  totalAuto: number
): Promise<CloudSubmission> {
  const path = `submissions/${uid}`;
  const openPoints =
    Object.values(rubricMarks.q8).filter(Boolean).length +
    Object.values(rubricMarks.q11).filter(Boolean).length +
    Object.values(rubricMarks.q12).filter(Boolean).length;
  const finalRaw = Math.min(36, Math.max(0, totalAuto + openPoints));
  const conv = rawTo12(finalRaw);

  try {
    const ref = doc(db, 'submissions', uid);
    await updateDoc(ref, {
      status: 'graded',
      rubricMarks,
      openPoints,
      finalRaw,
      finalGrade: conv.grade,
      finalLevel: sanitizeString(conv.level, 40),
      teacherComment: sanitizeString(teacherComment, 1500),
      gradedAt: serverTimestamp(),
    });
    const snap = await getDoc(ref);
    return snap.data() as CloudSubmission;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSubmissionForTeacher(uid: string): Promise<void> {
  const path = `submissions/${uid}`;
  try {
    await deleteDoc(doc(db, 'submissions', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importBackupSubmissionForTeacher(input: {
  uid: string;
  email: string;
  fullName: string;
  className: string;
  note: string;
  oopNoTimer: boolean;
  answers: StudentAnswers;
  integrity?: IntegrityReport;
}): Promise<{ submission: CloudSubmission; status: 'imported' | 'duplicate' }> {
  const safeUid = sanitizeString(input.uid, 128).replace(/[^a-zA-Z0-9_-]/g, '_');
  const docId = safeUid.length >= 1 ? safeUid : `backup_${Date.now()}`;
  const path = `submissions/${docId}`;

  const answers = sanitizeAnswersForFirestore(input.answers);
  const graded = gradeAuto(answers);
  const gr1 = clampInt(graded.gr1, 0, 12);
  const gr2 = clampInt(graded.gr2, 0, 8);
  const gr3 = clampInt(graded.gr3, 0, 4);
  const totalAuto = gr1 + gr2 + gr3;
  const autoSummary = { gr1, gr2, gr3, totalAuto };
  const cleanIntegrity = sanitizeIntegrityForFirestore(input.integrity);

  const rawName = sanitizeString(input.fullName, 160);
  const cleanName = rawName.length >= 2 ? rawName : 'Учень (резервна копія)';
  const rawClass = sanitizeString(input.className, 80);
  const cleanClass = rawClass.length >= 1 ? rawClass : '5 клас';
  const rawEmail = sanitizeString(input.email, 254);
  const cleanEmail = rawEmail.length >= 3 ? rawEmail : 'backup@offline.local';

  const payload = {
    uid: docId,
    email: cleanEmail,
    fullName: cleanName,
    className: cleanClass,
    note: sanitizeString(input.note, 240),
    oopNoTimer: Boolean(input.oopNoTimer),
    answers,
    autoSummary,
    status: 'submitted' as const,
    submittedAt: serverTimestamp(),
    rubricMarks: createEmptyRubricMarks(),
    openPoints: 0,
    finalRaw: totalAuto,
    finalGrade: 0,
    finalLevel: 'На перевірці',
    teacherComment: '',
    ...(cleanIntegrity ? { integrity: cleanIntegrity } : {}),
  };

  try {
    const ref = doc(db, 'submissions', docId);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      return {
        submission: existingSnap.data() as CloudSubmission,
        status: 'duplicate',
      };
    }
    await setDoc(ref, payload);
    const snap = await getDoc(ref);
    const saved = snap.exists()
      ? (snap.data() as CloudSubmission)
      : ({ ...payload, submittedAt: Timestamp.now() } as CloudSubmission);
    return { submission: saved, status: 'imported' };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
