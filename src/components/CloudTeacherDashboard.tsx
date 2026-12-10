import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User } from 'firebase/auth';
import {
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Search,
  Printer,
  ArrowLeft,
  Save,
  Trash2,
  Download,
  Upload,
  Archive,
  CheckCircle2,
  Clock,
  MinusCircle,
  XCircle,
  Globe,
  ClipboardList,
} from 'lucide-react';
import {
  CloudSubmission,
  ADMIN_EMAIL,
  isTeacherAdmin,
  listAllSubmissionsForTeacher,
  saveTeacherGrading,
  deleteSubmissionForTeacher,
  importBackupSubmissionForTeacher,
  describeFirestoreError,
} from '../firebase';
import {
  RubricMarks,
  OPEN_RUBRICS,
  gradeAuto,
  rawTo12,
  createEmptyRubricMarks,
} from '../data/diagnosticData';
import { ConfirmModal } from './ModalsAndToast';
import { GitHubDeployGuidePanel } from './GitHubDeployGuidePanel';
import { formatAwayDuration } from '../utils/examIntegrity';
import {
  buildStudentBackupPayload,
  downloadStudentBackupJson,
  parseStudentBackupJson,
} from '../utils/backupJson';
import { LICENSE_INFO } from '../data/licenseInfo';

interface CloudTeacherDashboardProps {
  user: User | null;
  authLoading: boolean;
  signingIn: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onOpenArchive: () => void;
  onBackToStudent: () => void;
  onSubmissionUpdated?: (sub: CloudSubmission) => void;
  onSubmissionDeleted?: (uid: string) => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

type TeacherSectionTab = 'journal' | 'deploy';

function formatDateShort(ts?: { toDate?: () => Date }): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  return ts.toDate().toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatIsoTimeShort(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const CloudTeacherDashboard: React.FC<CloudTeacherDashboardProps> = ({
  user,
  authLoading,
  signingIn,
  onSignInGoogle,
  onSignOut,
  onOpenArchive,
  onBackToStudent,
  onSubmissionUpdated,
  onSubmissionDeleted,
  onNotify,
}) => {
  const [sectionTab, setSectionTab] = useState<TeacherSectionTab>('journal');
  const [submissions, setSubmissions] = useState<CloudSubmission[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'submitted' | 'graded'>('all');

  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [rubricMarks, setRubricMarks] = useState<RubricMarks>(createEmptyRubricMarks());
  const [teacherComment, setTeacherComment] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);
  const [importingBackup, setImportingBackup] = useState(false);
  const [deleteTargetUid, setDeleteTargetUid] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = isTeacherAdmin(user);

  const loadList = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingList(true);
    try {
      const items = await listAllSubmissionsForTeacher();
      setSubmissions(items);
    } catch {
      onNotify('error', 'Не вдалося завантажити журнал робіт із бази даних.');
    } finally {
      setLoadingList(false);
    }
  }, [isAdmin, onNotify]);

  useEffect(() => {
    if (isAdmin) {
      void loadList();
    }
  }, [isAdmin, loadList]);

  const selectedSub = submissions.find((s) => s.uid === selectedUid) ?? null;

  const openSubmissionDetail = (sub: CloudSubmission) => {
    setSelectedUid(sub.uid);
    setRubricMarks(sub.rubricMarks || createEmptyRubricMarks());
    setTeacherComment(sub.teacherComment || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleRubric = (
    qid: 'q8' | 'q11' | 'q12',
    ckey: 'c1' | 'c2' | 'c3' | 'c4',
    checked: boolean
  ) => {
    setRubricMarks((prev) => ({
      ...prev,
      [qid]: {
        ...prev[qid],
        [ckey]: checked,
      },
    }));
  };

  const handleSaveGrade = async () => {
    if (!selectedSub) return;
    setSavingGrade(true);
    try {
      const updated = await saveTeacherGrading(
        selectedSub.uid,
        rubricMarks,
        teacherComment,
        selectedSub.autoSummary.totalAuto
      );
      setSubmissions((prev) => prev.map((s) => (s.uid === updated.uid ? updated : s)));
      onSubmissionUpdated?.(updated);
      onNotify(
        'success',
        `Оцінку для ${updated.fullName} збережено: ${updated.finalGrade} балів (${updated.finalLevel} рівень).`
      );
    } catch {
      onNotify('error', 'Помилка збереження оцінки у Firestore.');
    } finally {
      setSavingGrade(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetUid) return;
    const deletedUid = deleteTargetUid;
    const targetName = submissions.find((s) => s.uid === deletedUid)?.fullName || 'учня';
    try {
      await deleteSubmissionForTeacher(deletedUid);
      setSubmissions((prev) => prev.filter((s) => s.uid !== deletedUid));
      if (selectedUid === deletedUid) setSelectedUid(null);
      setDeleteTargetUid(null);
      onSubmissionDeleted?.(deletedUid);
      onNotify('info', `Запис роботи (${targetName}) видалено. Учень тепер зможе пройти роботу заново.`);
    } catch {
      onNotify('error', 'Не вдалося видалити запис.');
    }
  };

  const handleDownloadStudentJson = (sub: CloudSubmission) => {
    const payload = buildStudentBackupPayload({
      uid: sub.uid,
      email: sub.email,
      fullName: sub.fullName,
      className: sub.className,
      date: sub.submittedAt?.toDate ? sub.submittedAt.toDate().toISOString().slice(0, 10) : '',
      note: sub.note,
      oopNoTimer: sub.oopNoTimer,
      answers: sub.answers,
      integrity: sub.integrity ?? null,
      source: 'submitted_copy',
    });
    downloadStudentBackupJson(payload, 'externat_5kl');
  };

  const handleImportJsonFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setImportingBackup(true);
    let importedCount = 0;
    let duplicateCount = 0;
    let invalidCount = 0;
    let checksumWarnCount = 0;
    let firstError = '';
    const newlyImported: CloudSubmission[] = [];

    try {
      for (const file of files) {
        let text = '';
        try {
          text = await file.text();
        } catch {
          invalidCount++;
          continue;
        }
        const parsed = parseStudentBackupJson(text);
        if (!parsed.ok) {
          invalidCount++;
          if (!firstError) firstError = `${file.name}: ${parsed.error}`;
          continue;
        }
        try {
          const result = await importBackupSubmissionForTeacher(parsed.data);
          if (result.status === 'duplicate') {
            duplicateCount++;
          } else {
            importedCount++;
            if (!parsed.data.checksumValid) checksumWarnCount++;
            newlyImported.push(result.submission);
          }
        } catch (err) {
          invalidCount++;
          if (!firstError) {
            firstError = describeFirestoreError(
              err,
              `${file.name}: не вдалося записати резервну копію в базу даних.`
            );
          }
        }
      }

      if (newlyImported.length > 0) {
        setSubmissions((prev) => {
          const existingIds = new Set(newlyImported.map((n) => n.uid));
          return [...newlyImported, ...prev.filter((item) => !existingIds.has(item.uid))];
        });
        if (newlyImported.length === 1 && files.length === 1) {
          openSubmissionDetail(newlyImported[0]);
        }
      }

      if (importedCount > 0) {
        const parts = [`Імпортовано в журнал: ${importedCount}`];
        if (duplicateCount > 0) parts.push(`пропущено дублікатів: ${duplicateCount}`);
        if (invalidCount > 0) parts.push(`помилкових файлів: ${invalidCount}`);
        if (checksumWarnCount > 0) {
          parts.push(`увага: у ${checksumWarnCount} файл. не збіглася контрольна сума`);
        }
        onNotify(checksumWarnCount > 0 ? 'warning' : 'success', `${parts.join(' · ')}.`);
      } else if (duplicateCount > 0 && invalidCount === 0) {
        onNotify(
          'info',
          `Робота вже є в журналі (пропущено дублікатів: ${duplicateCount}). Щоб завантажити повторно, спершу скиньте попередню спробу.`
        );
      } else {
        onNotify('error', firstError || 'Не вдалося імпортувати вибраний файл JSON.');
      }
    } finally {
      setImportingBackup(false);
    }
  };

  // ==================== AUTH GATES ====================
  if (authLoading) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-10 text-center">
        <p className="text-sm text-slate-600 dark:text-[#9CA3AF]">Перевірка прав доступу...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-8 text-center shadow-sm dark:shadow-none">
        <h1 className="text-2xl font-semibold text-slate-950 dark:text-[#F3F4F6]">Панель для вчителя</h1>
        <p className="mt-2.5 text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
          Увійдіть через Google-акаунт адміністратора курсу, щоб переглядати журнал зданих робіт, оцінювати відкриті завдання, друкувати протоколи та налаштувати розгортання на GitHub Pages.
        </p>
        <button
          type="button"
          disabled={signingIn}
          onClick={onSignInGoogle}
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-6 py-2.5 text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          <span>{signingIn ? 'Вхід...' : 'Увійти через Google'}</span>
        </button>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-8 text-center shadow-sm dark:shadow-none">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-[#E0A83B]">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-slate-950 dark:text-[#F3F4F6]">Доступ обмежено</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
          Ви увійшли як <strong className="text-slate-900 dark:text-[#F3F4F6]">{user.email}</strong>. Панель вчителя доступна виключно для Google-акаунту адміністратора (<span className="font-mono text-xs">{ADMIN_EMAIL}</span>).
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#252E3B]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Змінити Google-акаунт</span>
          </button>
          <button
            type="button"
            onClick={onBackToStudent}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-4 py-2 text-sm font-semibold text-white dark:text-[#0E1116] hover:bg-[#3730A3] dark:hover:bg-[#F0B94E]"
          >
            <span>До режиму учня</span>
          </button>
        </div>
      </section>
    );
  }

  // ==================== DETAIL GRADING VIEW ====================
  if (selectedSub) {
    const auto = gradeAuto(selectedSub.answers);
    const openQ8 = Object.values(rubricMarks.q8).filter(Boolean).length;
    const openQ11 = Object.values(rubricMarks.q11).filter(Boolean).length;
    const openQ12 = Object.values(rubricMarks.q12).filter(Boolean).length;
    const openTotal = openQ8 + openQ11 + openQ12;

    const gr1 = auto.gr1;
    const gr2 = auto.gr2 + openQ8;
    const gr3 = auto.gr3 + openQ11 + openQ12;
    const totalRaw = gr1 + gr2 + gr3;
    const conv = rawTo12(totalRaw);
    const pct = Math.round((totalRaw / 36) * 100);

    const openPtsMap: Record<'q8' | 'q11' | 'q12', number> = {
      q8: openQ8,
      q11: openQ11,
      q12: openQ12,
    };

    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-4 flex flex-wrap items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={() => setSelectedUid(null)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#252E3B] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>До журналу робіт</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={savingGrade}
              onClick={handleSaveGrade}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-4 py-2 text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60 whitespace-nowrap"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{savingGrade ? 'Збереження...' : 'Зберегти оцінку в базі'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-emerald-700 dark:bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Друк / PDF Протокол</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadStudentJson(selectedSub)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#252E3B] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setDeleteTargetUid(selectedSub.uid)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-800/70 bg-white dark:bg-[#1C232D] px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 whitespace-nowrap"
              title="Видалити спробу (дозволити учневі здати повторно)"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Скинути спробу</span>
            </button>
          </div>
        </section>

        {/* Printable Protocol Summary */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 print-card">
          <div className="border-b border-slate-200 dark:border-[#2B3440] pb-4">
            <p className="text-xs font-medium text-slate-500 dark:text-[#9CA3AF]">
              Інтегрований курс «Вступ до історії України та громадянської освіти» · І семестр 2026/2027 н.р.
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950 dark:text-[#F3F4F6]">
              Протокол результатів семестрової діагностичної роботи (5 клас)
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div>
              <span className="text-slate-500 dark:text-[#9CA3AF]">Учень / учениця: </span>
              <strong className="font-semibold text-slate-950 dark:text-[#F3F4F6]">{selectedSub.fullName}</strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-[#9CA3AF]">Клас / форма: </span>
              <span className="text-slate-900 dark:text-slate-200">{selectedSub.className}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-[#9CA3AF]">Google-акаунт: </span>
              <span className="font-mono text-xs text-slate-800 dark:text-slate-300">{selectedSub.email}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-[#9CA3AF]">Дата здачі: </span>
              <span className="font-mono text-xs text-slate-900 dark:text-slate-200 tabular-nums">
                {formatDateShort(selectedSub.submittedAt)}
              </span>
              {selectedSub.note && (
                <span className="text-slate-600 dark:text-[#9CA3AF]"> · {selectedSub.note}</span>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-700/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 text-center">
              <div className="font-mono text-2xl font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                {conv.grade} б.
              </div>
              <div className="mt-0.5 text-xs font-medium text-emerald-900 dark:text-emerald-200">
                Оцінка ({conv.level})
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-3.5 text-center">
              <div className="font-mono text-2xl font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
                {totalRaw} / 36
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-[#9CA3AF]">Сирі бали ({pct}%)</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-3.5 text-center">
              <div className="font-mono text-xl font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                {gr1} / 12
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-[#9CA3AF]">ГР1: Час і простір</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-3.5 text-center">
              <div className="font-mono text-xl font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                {gr2} / 12
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-[#9CA3AF]">ГР2: Джерела</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-3.5 text-center">
              <div className="font-mono text-xl font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                {gr3} / 12
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-[#9CA3AF]">ГР3: Громадянськість</div>
            </div>
          </div>

          {/* Academic Integrity Summary (visible to teacher & in A4 protocol) */}
          <div className="mt-5 rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-[#F3F4F6]">
                <ShieldCheck className="h-4 w-4 text-[#4338CA] dark:text-[#E0A83B] shrink-0" aria-hidden="true" />
                <span>Показники академічної доброчесності</span>
              </div>
              {selectedSub.integrity?.shuffleSeed && (
                <span className="font-mono text-[11px] text-slate-500 dark:text-[#9CA3AF]">
                  Варіант перемішування: {selectedSub.integrity.shuffleSeed}
                </span>
              )}
            </div>

            {selectedSub.integrity ? (
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-200/80 dark:border-[#2B3440] pt-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <div className="text-slate-500 dark:text-[#9CA3AF]">Декларація дослідника</div>
                  <div className="mt-0.5 font-semibold text-slate-900 dark:text-[#F3F4F6]">
                    {selectedSub.integrity.pledgeAccepted ? (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        Підтверджено ({formatIsoTimeShort(selectedSub.integrity.pledgeAcceptedAt)})
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">Не зафіксовано</span>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-slate-500 dark:text-[#9CA3AF]">Виходи з вкладки (&ge; 2 с)</div>
                  <div
                    className={`mt-0.5 font-mono font-semibold tabular-nums ${
                      selectedSub.integrity.tabSwitches === 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-[#E0A83B]'
                    }`}
                  >
                    {selectedSub.integrity.tabSwitches} вих. · поза вікном:{' '}
                    {formatAwayDuration(selectedSub.integrity.awaySeconds)}
                  </div>
                </div>

                <div>
                  <div className="text-slate-500 dark:text-[#9CA3AF]">Спроби вставки (№ 8, 11, 12)</div>
                  <div
                    className={`mt-0.5 font-mono font-semibold tabular-nums ${
                      selectedSub.integrity.pasteAttempts === 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-[#E0A83B]'
                    }`}
                  >
                    {selectedSub.integrity.pasteAttempts === 0
                      ? '0 (не зафіксовано)'
                      : `${selectedSub.integrity.pasteAttempts} заблоковано`}
                  </div>
                </div>

                <div>
                  <div className="text-slate-500 dark:text-[#9CA3AF]">Захист бланку</div>
                  <div className="mt-0.5 font-semibold text-slate-900 dark:text-[#F3F4F6]">
                    {selectedSub.integrity.theoryLocked
                      ? 'Теорія зачинена під час роботи'
                      : 'Стандартний режим'}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-[#9CA3AF]">
                Дані доброчесності для цієї роботи не фіксувалися (роботу здано до оновлення системи).
              </p>
            )}
          </div>

          <div className="mt-6">
            <h3 className="text-base font-semibold text-slate-950 dark:text-[#F3F4F6] font-sans mb-3">
              1. Автоматично перевірені завдання (макс. 24 б.)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#2B3440] bg-slate-50 dark:bg-[#1C232D] text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <th className="px-3 py-2">№</th>
                    <th className="px-3 py-2">ГР</th>
                    <th className="px-3 py-2">Відповідь учня</th>
                    <th className="px-3 py-2">Еталон</th>
                    <th className="px-3 py-2 text-right">Бали</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#2B3440]">
                  {auto.rows.map((r) => {
                    const isFull = r.pts === r.max;
                    const isPart = r.pts > 0 && r.pts < r.max;
                    return (
                      <tr key={r.id}>
                        <td className="px-3 py-2 font-mono font-semibold text-slate-900 dark:text-[#F3F4F6] whitespace-nowrap">{r.id}</td>
                        <td className="px-3 py-2 text-slate-600 dark:text-[#9CA3AF] whitespace-nowrap">{r.gr}</td>
                        <td className="px-3 py-2 text-slate-900 dark:text-slate-200">{r.got}</td>
                        <td className="px-3 py-2 text-slate-600 dark:text-[#9CA3AF]">{r.key}</td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isFull
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : isPart
                                  ? 'text-amber-700 dark:text-[#E0A83B]'
                                  : 'text-red-700 dark:text-red-400'
                            }`}
                          >
                            {isFull ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : isPart ? (
                              <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {r.pts} / {r.max}
                            </span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Open Grading Rubrics */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 print-card">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h3 className="text-base font-semibold text-slate-950 dark:text-[#F3F4F6] font-sans">
              2. Комісійна перевірка відкритих завдань (макс. 12 б.)
            </h3>
            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-[#E0A83B] tabular-nums">
              Нараховано: {openTotal} / 12 б.
            </span>
          </div>

          <div className="space-y-6">
            {OPEN_RUBRICS.map((item) => (
              <div
                key={item.id}
                className="border-b border-slate-200 dark:border-[#2B3440] pb-6 last:border-b-0 last:pb-0 print-avoid-break"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-950 dark:text-[#F3F4F6] font-sans">
                    {item.title} · {item.gr}
                  </h4>
                  <span className="font-mono text-sm font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
                    {openPtsMap[item.id]} / 4 б.
                  </span>
                </div>

                <div className="mt-2.5 rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#0E1116] px-4 py-3 text-sm text-slate-900 dark:text-slate-200 whitespace-pre-wrap">
                  {selectedSub.answers[item.id]?.trim() || '(Відповідь не надано)'}
                </div>

                <p className="mt-2 text-xs text-slate-600 dark:text-[#9CA3AF] leading-relaxed no-print">
                  <strong className="text-slate-800 dark:text-slate-200">Еталон:</strong> {item.model}
                </p>

                <div className="mt-3 rounded-xl border border-amber-200 dark:border-amber-700/60 bg-amber-50/60 dark:bg-amber-950/20 p-4">
                  <p className="text-xs font-semibold text-amber-900 dark:text-[#E0A83B] mb-2">
                    Критерії оцінювання (відмітьте виконані пункти):
                  </p>
                  <div className="space-y-2">
                    {item.criteria.map((crit) => (
                      <label
                        key={crit.key}
                        className="flex min-h-[36px] cursor-pointer items-start gap-2.5 text-sm text-slate-800 dark:text-slate-200"
                      >
                        <input
                          type="checkbox"
                          checked={rubricMarks[item.id][crit.key]}
                          onChange={(e) => handleToggleRubric(item.id, crit.key, e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-amber-400 text-[#4338CA] focus:ring-[#4338CA]"
                        />
                        <span>{crit.text}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-slate-200 dark:border-[#2B3440] pt-5 no-print">
            <label htmlFor="teacher-comment" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Коментар і рекомендації для учня та батьків (побачить учень на своєму екрані після збереження)
            </label>
            <textarea
              id="teacher-comment"
              rows={3}
              maxLength={1500}
              value={teacherComment}
              onChange={(e) => setTeacherComment(e.target.value)}
              placeholder="Наприклад: Добре орієнтуєшся у джерелах та межі ер. У ІІ семестрі варто більше уваги приділити аргументації у мініесе."
              className="w-full rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] p-3 text-sm text-slate-900 dark:text-[#F3F4F6] placeholder:text-slate-400 focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/20 dark:focus:ring-[#E0A83B]/20"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={savingGrade}
                onClick={handleSaveGrade}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-5 py-2 text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{savingGrade ? 'Збереження...' : 'Зберегти оцінку та оновити статус учня'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Printable Commission Decision */}
        <section className="rounded-2xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 print-card print-avoid-break">
          <h3 className="text-base font-semibold text-slate-950 dark:text-[#F3F4F6] font-sans">
            3. Рішення атестаційної комісії
          </h3>
          <p className="mt-2 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            За результатами семестрової діагностичної роботи з інтегрованого курсу «Вступ до історії України та громадянської освіти» (Розділи І–ІІ, І семестр 2026/2027 н.р.) виставити оцінку{' '}
            <strong className="font-mono text-base text-slate-950 dark:text-[#E0A83B]">{conv.grade} балів</strong> (
            <strong className="text-slate-950 dark:text-[#F3F4F6]">{conv.level.toLowerCase()}</strong> рівень;{' '}
            <span className="font-mono tabular-nums">{totalRaw}</span> із 36 сирих балів,{' '}
            <span className="font-mono tabular-nums">{pct}%</span>).
          </p>
          {teacherComment.trim() && (
            <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
              <strong>Рекомендації:</strong> {teacherComment.trim()}
            </p>
          )}
          <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-slate-200 dark:border-[#2B3440] pt-5 text-sm text-slate-800 dark:text-slate-300 sm:grid-cols-2">
            <div>Голова комісії: _______________________ / _________________ /</div>
            <div>Член комісії (вчитель): ________________ / _________________ /</div>
            <div>Член комісії: ________________________ / _________________ /</div>
            <div>Дата засідання: «____» _____________________ 202__ р.</div>
          </div>
          <p className="mt-5 border-t border-slate-200/80 dark:border-[#2B3440] pt-3 text-[11px] leading-relaxed text-slate-500 dark:text-[#9CA3AF]">
            {LICENSE_INFO.protocolNotice}
          </p>
        </section>

        <ConfirmModal
          isOpen={Boolean(deleteTargetUid)}
          title="Скинути спробу учня?"
          message="Запис про здачу роботи буде видалено з бази даних, після чого учень зможе зайти й пройти діагностичну роботу повторно."
          confirmLabel="Видалити запис"
          onConfirm={handleConfirmDelete}
          onClose={() => setDeleteTargetUid(null)}
        />
      </div>
    );
  }

  // ==================== JOURNAL / DEPLOY SHELL ====================
  const filtered = submissions.filter((sub) => {
    if (statusFilter !== 'all' && sub.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      sub.fullName.toLowerCase().includes(q) ||
      sub.className.toLowerCase().includes(q) ||
      sub.email.toLowerCase().includes(q)
    );
  });

  const pendingCount = submissions.filter((s) => s.status === 'submitted').length;
  const gradedSubs = submissions.filter((s) => s.status === 'graded');
  const avgGrade =
    gradedSubs.length > 0
      ? (gradedSubs.reduce((acc, s) => acc + s.finalGrade, 0) / gradedSubs.length).toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      {/* Teacher Header & Sub-Tabs */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 shadow-sm dark:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-[#2B3440] pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-[#9CA3AF]">
              Адміністратор: {user.email} · 5 клас, І семестр
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-[#F3F4F6]">
              Панель для вчителя
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {sectionTab === 'journal' && (
              <>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".json,application/json"
                  multiple
                  onChange={(e) => void handleImportJsonFiles(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={importingBackup}
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60 whitespace-nowrap"
                  title="Завантажити резервні JSON-файли учнів та зберегти їх у журнал"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{importingBackup ? 'Імпорт...' : 'Імпортувати JSON-копію'}</span>
                </button>
                <button
                  type="button"
                  disabled={loadingList}
                  onClick={() => void loadList()}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors hover:border-[#4338CA] dark:hover:border-[#E0A83B] disabled:opacity-60 whitespace-nowrap"
                >
                  <RefreshCw className={`h-4 w-4 ${loadingList ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Оновити журнал</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenArchive}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors hover:border-slate-300 dark:hover:border-slate-500 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
              title="Відкрити збережену автономну версію, шкалу часу, методичку та генератор HTML"
            >
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Архівна версія / Методичка</span>
            </button>
          </div>
        </div>

        {/* Sub-Tabs: Journal vs GitHub Deploy Guide */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-[#0E1116] p-1 border border-slate-200/70 dark:border-[#2B3440]">
            <button
              type="button"
              onClick={() => setSectionTab('journal')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                sectionTab === 'journal'
                  ? 'bg-white dark:bg-[#1C232D] text-[#4338CA] dark:text-[#E0A83B] shadow-xs'
                  : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Журнал робіт ({submissions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSectionTab('deploy')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                sectionTab === 'deploy'
                  ? 'bg-white dark:bg-[#1C232D] text-[#4338CA] dark:text-[#E0A83B] shadow-xs'
                  : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Розгортання (GitHub + піддомен)</span>
            </button>
          </div>
        </div>

        {sectionTab === 'journal' && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4">
              <div className="font-mono text-2xl font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                {submissions.length}
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-[#9CA3AF]">Усього здано робіт</div>
            </div>
            <div className="rounded-xl border border-amber-200 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/25 p-4">
              <div className="font-mono text-2xl font-bold text-amber-800 dark:text-[#E0A83B] tabular-nums">
                {pendingCount}
              </div>
              <div className="mt-0.5 text-xs text-amber-900 dark:text-amber-200">Очікують перевірки</div>
            </div>
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/25 p-4">
              <div className="font-mono text-2xl font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                {gradedSubs.length}
              </div>
              <div className="mt-0.5 text-xs text-emerald-900 dark:text-emerald-200">Перевірено комісією</div>
            </div>
            <div className="rounded-xl border border-indigo-200 dark:border-[#E0A83B]/40 bg-[#EEF2FF]/70 dark:bg-[#E0A83B]/10 p-4">
              <div className="font-mono text-2xl font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
                {avgGrade}
              </div>
              <div className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">Середній бал (із 12)</div>
            </div>
          </div>
        )}
      </section>

      {sectionTab === 'deploy' ? (
        <GitHubDeployGuidePanel />
      ) : (
        <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 shadow-sm dark:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Пошук за ПІБ, класом або email..."
                className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] py-2 pr-3.5 pl-10 text-sm text-slate-900 dark:text-[#F3F4F6] placeholder:text-slate-400 focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-[#0E1116] p-1 border border-slate-200/70 dark:border-[#2B3440]">
              {(
                [
                  { id: 'all', label: `Усі (${submissions.length})` },
                  { id: 'submitted', label: `На перевірці (${pendingCount})` },
                  { id: 'graded', label: `Перевірені (${gradedSubs.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    statusFilter === f.id
                      ? 'bg-white dark:bg-[#1C232D] text-[#4338CA] dark:text-[#E0A83B] shadow-xs'
                      : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {loadingList ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-[#9CA3AF]">
              Завантаження журналу робіт...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-[#2B3440] py-12 px-4 text-center">
              <p className="text-sm font-medium text-slate-800 dark:text-[#F3F4F6]">
                {submissions.length === 0
                  ? 'Поки що немає жодної зданої роботи.'
                  : 'За обраним фільтром або пошуком робіт не знайдено.'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#9CA3AF]">
                Щойно учень пройде діагностику й натисне «Здати роботу на перевірку», його результат з’явиться тут автоматично.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#2B3440] bg-slate-50 dark:bg-[#1C232D] text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <th className="px-3 py-2.5">Учень / учениця</th>
                    <th className="px-3 py-2.5">Клас</th>
                    <th className="px-3 py-2.5">Здано</th>
                    <th className="px-3 py-2.5 text-center">Автобали</th>
                    <th className="px-3 py-2.5">Самостійність</th>
                    <th className="px-3 py-2.5">Статус</th>
                    <th className="px-3 py-2.5 text-center">Оцінка</th>
                    <th className="px-3 py-2.5 text-right">Дія</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#2B3440]">
                  {filtered.map((sub) => {
                    const intg = sub.integrity;
                    return (
                      <tr key={sub.uid} className="hover:bg-slate-50/70 dark:hover:bg-[#1C232D]/60">
                        <td className="px-3 py-3">
                          <div className="font-semibold text-slate-950 dark:text-[#F3F4F6]">{sub.fullName}</div>
                          <div className="font-mono text-[11px] text-slate-500 dark:text-[#9CA3AF]">{sub.email}</div>
                        </td>
                        <td className="px-3 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">{sub.className}</td>
                        <td className="px-3 py-3 font-mono text-xs text-slate-600 dark:text-[#9CA3AF] tabular-nums whitespace-nowrap">
                          {formatDateShort(sub.submittedAt)}
                        </td>
                        <td className="px-3 py-3 text-center font-mono font-semibold text-slate-950 dark:text-[#F3F4F6] tabular-nums whitespace-nowrap">
                          {sub.autoSummary.totalAuto} / 24
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {!intg ? (
                            <span className="text-xs text-slate-400 dark:text-slate-600">—</span>
                          ) : intg.tabSwitches === 0 && intg.pasteAttempts === 0 ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Спокійно</span>
                            </span>
                          ) : (
                            <span
                              className="font-mono text-xs font-medium text-amber-700 dark:text-[#E0A83B] tabular-nums"
                              title={`Виходів із вкладки: ${intg.tabSwitches}, час поза вікном: ${formatAwayDuration(intg.awaySeconds)}, заблоковано вставок: ${intg.pasteAttempts}`}
                            >
                              {intg.tabSwitches} вих. · {formatAwayDuration(intg.awaySeconds)}
                              {intg.pasteAttempts > 0 ? ` · ${intg.pasteAttempts} вст.` : ''}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {sub.status === 'graded' ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Перевірено</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-[#E0A83B]">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>На перевірці</span>
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-center font-mono font-bold tabular-nums whitespace-nowrap">
                          {sub.status === 'graded' ? (
                            <span className="text-emerald-700 dark:text-emerald-400">{sub.finalGrade} / 12</span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-600">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openSubmissionDetail(sub)}
                            className="rounded-lg border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-3 py-1.5 text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B] transition-colors hover:border-[#4338CA] dark:hover:border-[#E0A83B] hover:bg-[#EEF2FF] dark:hover:bg-[#E0A83B]/15"
                          >
                            {sub.status === 'graded' ? 'Переглянути' : 'Перевірити'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
