import {
  StudentAnswers,
  AutoGradeSummary,
  createEmptyAnswers,
  gradeAuto,
  computeSubmissionChecksum,
} from '../data/diagnosticData';
import { IntegrityReport } from '../firebase';

export interface StudentBackupFilePayload {
  schemaVersion: string;
  source?: 'student_backup' | 'submitted_copy';
  exportedAt: string;
  student: {
    uid?: string;
    email?: string;
    name: string;
    school: string;
    date: string;
    note: string;
    oopNoTimer: boolean;
  };
  answers: StudentAnswers;
  autoSummary: AutoGradeSummary;
  integrity?: IntegrityReport | null;
  checksum: string;
}

export interface ParsedStudentBackup {
  uid: string;
  email: string;
  fullName: string;
  className: string;
  note: string;
  oopNoTimer: boolean;
  answers: StudentAnswers;
  integrity?: IntegrityReport;
  checksumValid: boolean;
}

export type ParseBackupResult =
  | { ok: true; data: ParsedStudentBackup }
  | { ok: false; error: string };

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

function simpleShortHash(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function buildStudentBackupPayload(params: {
  uid?: string;
  email?: string;
  fullName: string;
  className: string;
  date?: string;
  note?: string;
  oopNoTimer: boolean;
  answers: StudentAnswers;
  integrity?: IntegrityReport | null;
  source?: 'student_backup' | 'submitted_copy';
}): StudentBackupFilePayload {
  const safeName = String(params.fullName || '').trim() || 'Учень 5 класу';
  const safeSchool = String(params.className || '').trim() || '5 клас';
  const safeDate = params.date || new Date().toISOString().slice(0, 10);
  const safeNote = String(params.note || '').trim();

  return {
    schemaVersion: '1.1',
    source: params.source ?? 'student_backup',
    exportedAt: new Date().toISOString(),
    student: {
      ...(params.uid ? { uid: params.uid } : {}),
      ...(params.email ? { email: params.email } : {}),
      name: safeName,
      school: safeSchool,
      date: safeDate,
      note: safeNote,
      oopNoTimer: Boolean(params.oopNoTimer),
    },
    answers: params.answers,
    autoSummary: gradeAuto(params.answers),
    integrity: params.integrity ?? null,
    checksum: computeSubmissionChecksum(params.answers, safeName),
  };
}

export function downloadStudentBackupJson(
  payload: StudentBackupFilePayload,
  prefix = 'rezerv_5kl'
): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const safeName = payload.student.name
    .replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  const datePart = (payload.student.date || new Date().toISOString().slice(0, 10)).replace(
    /[^0-9-]/g,
    ''
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${prefix}_${safeName || 'uchen'}_${datePart}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function normalizeIntegrityFromBackup(raw: unknown): IntegrityReport | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  return {
    pledgeAccepted: Boolean(obj.pledgeAccepted),
    pledgeAcceptedAt: typeof obj.pledgeAcceptedAt === 'string' ? obj.pledgeAcceptedAt.slice(0, 40) : '',
    tabSwitches: typeof obj.tabSwitches === 'number' && Number.isFinite(obj.tabSwitches) ? Math.max(0, Math.min(500, Math.floor(obj.tabSwitches))) : 0,
    awaySeconds: typeof obj.awaySeconds === 'number' && Number.isFinite(obj.awaySeconds) ? Math.max(0, Math.min(86400, Math.floor(obj.awaySeconds))) : 0,
    pasteAttempts: typeof obj.pasteAttempts === 'number' && Number.isFinite(obj.pasteAttempts) ? Math.max(0, Math.min(500, Math.floor(obj.pasteAttempts))) : 0,
    theoryLocked: Boolean(obj.theoryLocked),
    shuffleSeed: typeof obj.shuffleSeed === 'string' ? obj.shuffleSeed.slice(0, 32) : '',
  };
}

export function parseStudentBackupJson(rawText: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Файл не є коректним JSON.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Невірний формат файлу резервної копії.' };
  }

  const root = parsed as Record<string, unknown>;
  const rawStudent = root.student;
  const rawAnswers = root.answers;

  if (!rawStudent || typeof rawStudent !== 'object' || !rawAnswers || typeof rawAnswers !== 'object') {
    return {
      ok: false,
      error: 'У файлі відсутні обов’язкові розділи «student» або «answers».',
    };
  }

  const st = rawStudent as Record<string, unknown>;
  const rawName = typeof st.name === 'string' ? st.name.trim() : '';
  const fullName = rawName.length >= 2 ? rawName.slice(0, 160) : 'Учень (резервна копія)';
  const rawSchool = typeof st.school === 'string' ? st.school.trim() : '';
  const className = rawSchool.length >= 1 ? rawSchool.slice(0, 80) : '5 клас';

  const mergedAnswers: StudentAnswers = {
    ...createEmptyAnswers(),
    ...(rawAnswers as Partial<StudentAnswers>),
  };

  const expectedChecksum = computeSubmissionChecksum(rawAnswers as StudentAnswers, rawName);
  const checksumValid =
    typeof root.checksum === 'string' && root.checksum.trim() !== ''
      ? root.checksum.trim() === expectedChecksum
      : false;

  const rawUid = typeof st.uid === 'string' ? st.uid.trim() : '';
  const exportedAt = typeof root.exportedAt === 'string' ? root.exportedAt : new Date().toISOString();
  const uid = VALID_ID_RE.test(rawUid)
    ? rawUid
    : `backup_${simpleShortHash(`${fullName}|${className}|${exportedAt}|${JSON.stringify(mergedAnswers)}`)}`;

  const rawEmail = typeof st.email === 'string' ? st.email.trim() : '';
  const email = rawEmail.length >= 3 && rawEmail.length <= 254 ? rawEmail : 'backup@offline.local';

  const baseNote = typeof st.note === 'string' ? st.note.trim() : '';
  const backupTag = checksumValid
    ? 'Імпортовано з резервної копії JSON'
    : 'Імпортовано з резервної копії JSON (контрольна сума не збіглася)';
  const combinedNote = baseNote ? `${baseNote} · ${backupTag}` : backupTag;

  return {
    ok: true,
    data: {
      uid,
      email,
      fullName,
      className,
      note: combinedNote.slice(0, 240),
      oopNoTimer: Boolean(st.oopNoTimer),
      answers: mergedAnswers,
      integrity: normalizeIntegrityFromBackup(root.integrity),
      checksumValid,
    },
  };
}
