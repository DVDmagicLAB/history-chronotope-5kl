import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Download, Printer, FileEdit } from 'lucide-react';
import {
  StudentProfile,
  StudentAnswers,
  AutoGradeSummary,
  SubmissionPayload,
  RubricMarks,
  STORAGE_KEY,
  TEACHER_PIN_STORAGE_KEY,
  DEFAULT_TEACHER_PIN,
  createDefaultStudent,
  createEmptyAnswers,
  createEmptyRubricMarks,
  gradeAuto,
  computeSubmissionChecksum,
} from '../data/diagnosticData';
import { StudentWorkView } from './StudentWorkView';
import { TimelineExplorerView } from './TimelineExplorerView';
import { MethodologyView } from './MethodologyView';
import { TeacherCommissionView } from './TeacherCommissionView';
import { PinModal, ConfirmModal, ToastBanner, ToastMessage } from './ModalsAndToast';
import { LICENSE_INFO } from '../data/licenseInfo';

type LegacyTab = 'student' | 'timeline' | 'methodology' | 'teacher';

interface LegacyArchiveContainerProps {
  onExitArchive: () => void;
}

export const LegacyArchiveContainer: React.FC<LegacyArchiveContainerProps> = ({
  onExitArchive,
}) => {
  const [activeTab, setActiveTab] = useState<LegacyTab>('methodology');
  const [student, setStudent] = useState<StudentProfile>(createDefaultStudent);
  const [answers, setAnswers] = useState<StudentAnswers>(createEmptyAnswers);
  const [timerSeconds, setTimerSeconds] = useState<number>(45 * 60);
  const [savedLabel, setSavedLabel] = useState<string>('Автозбереження активне');
  const [preliminaryResult, setPreliminaryResult] = useState<AutoGradeSummary | null>(null);

  const [teacherPin, setTeacherPin] = useState<string>(() => {
    try {
      return localStorage.getItem(TEACHER_PIN_STORAGE_KEY) || DEFAULT_TEACHER_PIN;
    } catch {
      return DEFAULT_TEACHER_PIN;
    }
  });
  const [isTeacherUnlocked, setIsTeacherUnlocked] = useState<boolean>(false);
  const [pinModalOpen, setPinModalOpen] = useState<boolean>(false);
  const [pinSuccessTarget, setPinSuccessTarget] = useState<'teacher' | 'keys'>('teacher');
  const [teacherSubmission, setTeacherSubmission] = useState<SubmissionPayload | null>(null);
  const [rubricMarks, setRubricMarks] = useState<RubricMarks>(createEmptyRubricMarks);

  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SubmissionPayload>;
      if (parsed.student) {
        setStudent({ ...createDefaultStudent(), ...parsed.student });
      }
      if (parsed.answers) {
        setAnswers({
          ...createEmptyAnswers(),
          ...parsed.answers,
          q2:
            Array.isArray(parsed.answers.q2) && parsed.answers.q2.length === 4
              ? parsed.answers.q2
              : ['A', 'B', 'C', 'D'],
          q9: Array.isArray(parsed.answers.q9) ? parsed.answers.q9 : [],
          q10: Array.isArray(parsed.answers.q10) ? parsed.answers.q10 : [],
        });
      }
      setSavedLabel('Відновлено з локального сховища');
    } catch {
      // ignore
    }
  }, []);

  const persistNow = useCallback((nextStudent: StudentProfile, nextAnswers: StudentAnswers) => {
    try {
      const payload: SubmissionPayload = {
        schemaVersion: '1.0',
        exportedAt: new Date().toISOString(),
        student: nextStudent,
        answers: nextAnswers,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setSavedLabel('Збережено локально');
    } catch {
      // ignore
    }
  }, []);

  const handleUpdateStudent = useCallback(
    (patch: Partial<StudentProfile>) => {
      setStudent((prev) => {
        const next = { ...prev, ...patch };
        persistNow(next, answers);
        return next;
      });
    },
    [answers, persistNow]
  );

  const handleUpdateAnswers = useCallback(
    (patch: Partial<StudentAnswers>) => {
      setAnswers((prev) => {
        const next = { ...prev, ...patch };
        persistNow(student, next);
        return next;
      });
    },
    [student, persistNow]
  );

  useEffect(() => {
    if (activeTab !== 'student' || student.oopNoTimer) return;
    const id = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [activeTab, student.oopNoTimer]);

  const handleConfirmReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setStudent(createDefaultStudent());
    setAnswers(createEmptyAnswers());
    setTimerSeconds(45 * 60);
    setPreliminaryResult(null);
    setSavedLabel('Бланк очищено');
    setResetModalOpen(false);
    notify('info', 'Усі відповіді на локальному бланку очищено.');
  };

  const handleFinishWork = () => {
    if (!student.name.trim()) {
      notify('warning', 'Будь ласка, вкажи ПІБ учня перед завершенням.');
      return;
    }
    const summary = gradeAuto(answers);
    setPreliminaryResult(summary);
    notify('success', `Автоматичну частину перевірено: ${summary.totalAuto} із 24 балів.`);
  };

  const handleExportJSON = () => {
    if (!student.name.trim()) {
      notify('warning', 'Вкажи ПІБ учня перед завантаженням JSON-файлу.');
      return;
    }
    const autoSummary = gradeAuto(answers);
    const payload: SubmissionPayload = {
      schemaVersion: '1.0',
      exportedAt: new Date().toISOString(),
      student,
      answers,
      autoSummary,
      checksum: computeSubmissionChecksum(answers, student.name.trim()),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const safeName = student.name
      .trim()
      .replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ0-9]/g, '_')
      .slice(0, 32);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `externat_5kl_${safeName || 'uchen'}_${student.date || '2026'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('success', 'JSON-файл завантажено.');
  };

  const handleSelectNav = (tab: LegacyTab) => {
    if (tab === 'teacher' && !isTeacherUnlocked) {
      setPinSuccessTarget('teacher');
      setPinModalOpen(true);
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePinSuccess = () => {
    setIsTeacherUnlocked(true);
    setPinModalOpen(false);
    if (pinSuccessTarget === 'teacher') {
      setActiveTab('teacher');
      notify('success', 'Офлайн-режим комісії відкрито.');
    } else {
      notify('success', 'Доступ до еталонних ключів відкрито.');
    }
  };

  const handleChangePin = (newPin: string) => {
    setTeacherPin(newPin);
    try {
      localStorage.setItem(TEACHER_PIN_STORAGE_KEY, newPin);
    } catch {
      // ignore
    }
  };

  const handleLoadCurrentSessionToTeacher = () => {
    const currentSub: SubmissionPayload = {
      schemaVersion: '1.0',
      exportedAt: new Date().toISOString(),
      student,
      answers,
      autoSummary: gradeAuto(answers),
      checksum: computeSubmissionChecksum(answers, student.name.trim()),
      _integrityOk: true,
    };
    setTeacherSubmission(currentSub);
    setRubricMarks(createEmptyRubricMarks());
    notify('info', 'Завантажено поточну локальну сесію.');
  };

  const handleLoadSubmission = (sub: SubmissionPayload, resetRubrics = false) => {
    setTeacherSubmission(sub);
    if (resetRubrics) setRubricMarks(createEmptyRubricMarks());
  };

  const handleToggleRubric = (
    qid: 'q8' | 'q11' | 'q12',
    ckey: 'c1' | 'c2' | 'c3' | 'c4',
    checked: boolean
  ) => {
    setRubricMarks((prev) => ({
      ...prev,
      [qid]: { ...prev[qid], [ckey]: checked },
    }));
  };

  const navItems: { id: LegacyTab; label: string }[] = [
    { id: 'methodology', label: 'Методичка' },
    { id: 'timeline', label: 'Шкала часу' },
    { id: 'student', label: 'Локальний бланк' },
    { id: 'teacher', label: 'Офлайн-комісія' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0F172A] flex flex-col">
      {/* Subtle Archive Return Bar */}
      <div className="border-b border-amber-200 bg-amber-50/80 px-4 py-2 text-xs text-amber-900 no-print">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 sm:px-2">
          <span>
            Архівний контейнер · Повна автономна офлайн-версія, методичний комплект і генератор HTML
          </span>
          <button
            type="button"
            onClick={onExitArchive}
            className="inline-flex items-center gap-1.5 font-semibold text-amber-950 hover:underline whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Повернутися до основної версії</span>
          </button>
        </div>
      </div>

      {/* Legacy 3-Zone Header */}
      <header className="border-b border-slate-200 bg-white no-print">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => handleSelectNav('methodology')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#1D4ED8] transition-colors"
          >
            Історичний хронотоп
          </button>

          <nav
            aria-label="Навігація архівної версії"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#1D4ED8] font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute right-0 -bottom-[15px] left-0 h-0.5 bg-[#1D4ED8]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            {activeTab === 'student' ? (
              <button
                type="button"
                onClick={handleExportJSON}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Завантажити JSON</span>
              </button>
            ) : activeTab === 'teacher' ? (
              <button
                type="button"
                disabled={!teacherSubmission}
                onClick={() => window.print()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Друк PDF</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectNav('student')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
              >
                <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                <span>До бланку</span>
              </button>
            )}
          </div>
        </div>

        <nav className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                  : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'student' && (
          <StudentWorkView
            student={student}
            answers={answers}
            timerSeconds={timerSeconds}
            savedLabel={savedLabel}
            preliminaryResult={preliminaryResult}
            onUpdateStudent={handleUpdateStudent}
            onUpdateAnswers={handleUpdateAnswers}
            onRequestReset={() => setResetModalOpen(true)}
            onFinishWork={handleFinishWork}
            onExportJSON={handleExportJSON}
            onNotify={notify}
          />
        )}
        {activeTab === 'timeline' && <TimelineExplorerView />}
        {activeTab === 'methodology' && (
          <MethodologyView
            isTeacherUnlocked={isTeacherUnlocked}
            onRequestUnlock={() => {
              setPinSuccessTarget('keys');
              setPinModalOpen(true);
            }}
          />
        )}
        {activeTab === 'teacher' && (
          <TeacherCommissionView
            currentPin={teacherPin}
            submission={teacherSubmission}
            rubricMarks={rubricMarks}
            onChangePin={handleChangePin}
            onLoadSubmission={handleLoadSubmission}
            onLoadCurrentSession={handleLoadCurrentSessionToTeacher}
            onToggleRubric={handleToggleRubric}
            onNotify={notify}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 no-print">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6">
          <span>Архівний режим · 5 клас, І семестр</span>
          <span className="text-[11px] text-slate-400">{LICENSE_INFO.shortFooterNotice}</span>
        </div>
      </footer>

      <PinModal
        isOpen={pinModalOpen}
        expectedPin={teacherPin}
        title={
          pinSuccessTarget === 'teacher'
            ? 'Вхід до офлайн-режиму комісії'
            : 'Доступ до еталонних ключів'
        }
        description="Введіть PIN-код учителя (за замовчуванням: 2026)."
        onSuccess={handlePinSuccess}
        onClose={() => setPinModalOpen(false)}
      />

      <ConfirmModal
        isOpen={resetModalOpen}
        title="Очистити локальний бланк?"
        message="Усі локально збережені відповіді в архівному бланку буде видалено."
        confirmLabel="Очистити"
        onConfirm={handleConfirmReset}
        onClose={() => setResetModalOpen(false)}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};
