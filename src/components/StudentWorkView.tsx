import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Clock,
  CheckCircle2,
  Download,
  RotateCcw,
  ClipboardCheck,
  Send,
  ArrowLeft,
  Type,
  Lock,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  StudentProfile,
  StudentAnswers,
  AutoGradeSummary,
  Q2_ITEMS,
  Q3_1_OPTIONS,
  Q3_2_OPTIONS,
  Q3_FORMULA_OPTIONS,
  Q4_OPTIONS,
  Q6_OPTIONS,
  Q7_OPTIONS,
  countWordsAndSentences,
  calculateProgress,
} from '../data/diagnosticData';
import {
  getInitialQ2Order,
  shuffleLabeledChoices,
  shuffleSelectOptions,
  stripQ2LeadingLetter,
} from '../utils/examIntegrity';

export type ExamFontScale = 'compact' | 'comfort' | 'large';

const EXAM_FONT_SCALE_KEY = 'chronotope_exam_font_scale_v1';

const readInitialFontScale = (): ExamFontScale => {
  try {
    const saved = localStorage.getItem(EXAM_FONT_SCALE_KEY);
    if (saved === 'compact' || saved === 'comfort' || saved === 'large') {
      return saved;
    }
  } catch {
    // Ignore storage read restrictions
  }
  return 'comfort';
};

export interface CloudExamModeConfig {
  uid: string;
  email: string;
  submitting: boolean;
  theoryLocked: boolean;
  submitErrorMessage?: string | null;
  onBackToTheory: () => void;
  onRequestCloudSubmit: () => void;
  onDownloadBackup: () => void;
  onRetryCloudSubmit?: () => void;
  onPasteBlocked?: () => void;
}

interface StudentWorkViewProps {
  student: StudentProfile;
  answers: StudentAnswers;
  timerSeconds: number;
  savedLabel: string;
  preliminaryResult: AutoGradeSummary | null;
  cloudMode?: CloudExamModeConfig;
  onUpdateStudent: (patch: Partial<StudentProfile>) => void;
  onUpdateAnswers: (patch: Partial<StudentAnswers>) => void;
  onRequestReset: () => void;
  onFinishWork: () => void;
  onExportJSON: () => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

const Q1A_BASE = [
  { val: 'A', label: 'А) Юліанський календар' },
  { val: 'B', label: 'Б) Григоріанський календар' },
  { val: 'C', label: 'В) Давньоєгипетський календар' },
  { val: 'D', label: 'Г) Мусульманський календар' },
];

const Q1B_BASE = [
  { val: 'A', label: 'А) 753 р. до н.е.' },
  { val: 'B', label: 'Б) 484 р. до н.е.' },
  { val: 'C', label: 'В) 150 р. н.е.' },
  { val: 'D', label: 'Г) 476 р. н.е.' },
];

const Q5A_BASE = [
  { val: 'A', label: 'А) Археологічна культура' },
  { val: 'B', label: 'Б) Культурний шар' },
  { val: 'C', label: 'В) Писемний архів' },
  { val: 'D', label: 'Г) Хронологічна таблиця' },
];

const Q5B_BASE = [
  { val: 'A', label: 'А) Вікентій Хвойка' },
  { val: 'B', label: 'Б) Клавдій Птолемей' },
  { val: 'C', label: 'В) Абрагам Ортелій' },
  { val: 'D', label: 'Г) Йоганн-Баптист Гоманн' },
];

const Q9_BASE = [
  {
    val: 'A',
    label:
      'А) Родинні фотографії, листи й спогади старших поколінь є цінними історичними джерелами, що зберігають живу пам’ять про побут і події минулого.',
  },
  {
    val: 'B',
    label:
      'Б) Історія України вивчає лише вчинки правителів і полководців, тому історія звичайних родин не має жодного значення.',
  },
  {
    val: 'C',
    label:
      'В) Дослідження родинної та краєзнавчої історії виховує повагу до Малої Батьківщини й допомагає усвідомити себе частиною українського суспільства.',
  },
  {
    val: 'D',
    label:
      'Г) Родинні усні спогади завжди абсолютно точні, тому їх ніколи не потрібно перевіряти чи зіставляти з іншими джерелами.',
  },
];

const Q10_BASE = [
  {
    val: 'A',
    label:
      'А) Оформити легенду карти, зафарбовувати території кольоровими олівцями блідим тоном і підписувати назви акуратними друкованими літерами.',
  },
  {
    val: 'B',
    label: 'Б) Обвести кордони України товстим фломастером і пропустити легенду, щоб заощадити час.',
  },
  {
    val: 'C',
    label:
      'В) Працювати послідовно після вивчення параграфа й атласу, перевіряючи наприкінці назву карти, кордони та відповідність умовних позначень.',
  },
  {
    val: 'D',
    label: 'Г) Переписати з атласу всі наявні географічні назви, навіть якщо вони не стосуються завдання.',
  },
];

const cardClass =
  'rounded-2xl border border-[#E2E8F0] dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-5 sm:p-7 shadow-sm dark:shadow-none transition-colors';

const inputClass =
  'exam-input w-full min-h-[48px] rounded-xl border border-[#CBD5E1] dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-4 py-2.5 text-slate-900 dark:text-[#F3F4F6] placeholder:text-slate-400 dark:placeholder:text-[#7B8594] focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/20 dark:focus:ring-[#E0A83B]/25 transition-colors';

const selectClass =
  'exam-input w-full min-h-[48px] rounded-xl border border-[#CBD5E1] dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-4 py-2.5 text-slate-900 dark:text-[#F3F4F6] focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/20 dark:focus:ring-[#E0A83B]/25 transition-colors';

const textareaClass =
  'exam-input mt-4 w-full rounded-xl border border-[#CBD5E1] dark:border-[#2B3440] bg-white dark:bg-[#0E1116] p-4 text-slate-900 dark:text-[#F3F4F6] placeholder:text-slate-400 dark:placeholder:text-[#7B8594] focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/20 dark:focus:ring-[#E0A83B]/25 transition-colors';

const optionCardClass = (active: boolean) =>
  `exam-option flex min-h-[52px] cursor-pointer items-center gap-3.5 rounded-xl border px-4 py-3 transition-colors select-none ${
    active
      ? 'border-[#4338CA] dark:border-[#E0A83B] bg-[#EEF2FF] dark:bg-[#E0A83B]/15 text-slate-950 dark:text-[#F9FAFB] font-semibold'
      : 'border-[#E2E8F0] dark:border-[#2B3440] bg-white dark:bg-[#0E1116] text-slate-800 dark:text-[#E5E7EB] hover:border-[#A5B4FC] dark:hover:border-[#E0A83B]/60 hover:bg-[#F6F7FB] dark:hover:bg-[#1C232D]'
  }`;

const multiOptionCardClass = (checked: boolean) =>
  `exam-option flex min-h-[54px] cursor-pointer items-start gap-3.5 rounded-xl border px-4 py-3.5 transition-colors select-none ${
    checked
      ? 'border-[#4338CA] dark:border-[#E0A83B] bg-[#EEF2FF] dark:bg-[#E0A83B]/15 text-slate-950 dark:text-[#F9FAFB] font-semibold'
      : 'border-[#E2E8F0] dark:border-[#2B3440] bg-white dark:bg-[#0E1116] text-slate-800 dark:text-[#E5E7EB] hover:border-[#A5B4FC] dark:hover:border-[#E0A83B]/60 hover:bg-[#F6F7FB] dark:hover:bg-[#1C232D]'
  }`;

const FONT_SCALE_OPTIONS: { id: ExamFontScale; short: string; label: string }[] = [
  { id: 'compact', short: 'А-', label: 'Компактний розмір тексту (15px)' },
  { id: 'comfort', short: 'А', label: 'Комфортний розмір тексту (16–18px)' },
  { id: 'large', short: 'А+', label: 'Великий розмір тексту для легкого читання / ООП (19–20px)' },
];

export const StudentWorkView: React.FC<StudentWorkViewProps> = ({
  student,
  answers,
  timerSeconds,
  savedLabel,
  preliminaryResult,
  cloudMode,
  onUpdateStudent,
  onUpdateAnswers,
  onRequestReset,
  onFinishWork,
  onExportJSON,
  onNotify,
}) => {
  const resultRef = useRef<HTMLDivElement>(null);
  const [fontScale, setFontScale] = useState<ExamFontScale>(readInitialFontScale);
  const shuffleUid = cloudMode?.uid;
  const initialQ2Order = useMemo(() => getInitialQ2Order(shuffleUid), [shuffleUid]);
  const progress = calculateProgress(answers, initialQ2Order);

  const q1aOptions = useMemo(() => shuffleLabeledChoices(Q1A_BASE, shuffleUid, 'q1a'), [shuffleUid]);
  const q1bOptions = useMemo(() => shuffleLabeledChoices(Q1B_BASE, shuffleUid, 'q1b'), [shuffleUid]);
  const q3_1Options = useMemo(() => shuffleSelectOptions(Q3_1_OPTIONS, shuffleUid, 'q3_1', false), [shuffleUid]);
  const q3_2Options = useMemo(() => shuffleSelectOptions(Q3_2_OPTIONS, shuffleUid, 'q3_2', false), [shuffleUid]);
  const q3FormulaOptions = useMemo(
    () => shuffleSelectOptions(Q3_FORMULA_OPTIONS, shuffleUid, 'q3_formula', false),
    [shuffleUid]
  );
  const q4Options = useMemo(() => shuffleSelectOptions(Q4_OPTIONS, shuffleUid, 'q4', true), [shuffleUid]);
  const q5aOptions = useMemo(() => shuffleLabeledChoices(Q5A_BASE, shuffleUid, 'q5a'), [shuffleUid]);
  const q5bOptions = useMemo(() => shuffleLabeledChoices(Q5B_BASE, shuffleUid, 'q5b'), [shuffleUid]);
  const q6Options = useMemo(() => shuffleSelectOptions(Q6_OPTIONS, shuffleUid, 'q6', true), [shuffleUid]);
  const q7Options = useMemo(() => shuffleSelectOptions(Q7_OPTIONS, shuffleUid, 'q7', false), [shuffleUid]);
  const q9Options = useMemo(() => shuffleLabeledChoices(Q9_BASE, shuffleUid, 'q9'), [shuffleUid]);
  const q10Options = useMemo(() => shuffleLabeledChoices(Q10_BASE, shuffleUid, 'q10'), [shuffleUid]);

  useEffect(() => {
    try {
      localStorage.setItem(EXAM_FONT_SCALE_KEY, fontScale);
    } catch {
      // Ignore storage write restrictions
    }
  }, [fontScale]);

  const minutes = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const seconds = String(timerSeconds % 60).padStart(2, '0');

  const moveQ2 = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= answers.q2.length) return;
    const next = [...answers.q2];
    [next[idx], next[target]] = [next[target], next[idx]];
    onUpdateAnswers({ q2: next });
  };

  const toggleMultiCheck = (field: 'q9' | 'q10', val: string) => {
    const current = answers[field];
    if (current.includes(val)) {
      onUpdateAnswers({ [field]: current.filter((v) => v !== val) });
      return;
    }
    if (current.length >= 2) {
      onNotify(
        'warning',
        'У цьому завданні потрібно обрати рівно 2 варіанти. Зніміть один із попередніх, щоб змінити вибір.'
      );
      return;
    }
    onUpdateAnswers({ [field]: [...current, val].sort() });
  };

  const handleOpenPasteOrDrop = (e: React.ClipboardEvent<HTMLTextAreaElement> | React.DragEvent<HTMLTextAreaElement>) => {
    if (!cloudMode) return;
    e.preventDefault();
    cloudMode.onPasteBlocked?.();
    onNotify(
      'info',
      'Напиши відповідь власними словами — вставка скопійованого тексту у відкритих завданнях вимкнена.'
    );
  };

  const handlePromptCopy = (e: React.ClipboardEvent) => {
    if (!cloudMode) return;
    e.preventDefault();
  };

  const handleFinishClick = () => {
    onFinishWork();
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  const q8Counts = countWordsAndSentences(answers.q8);
  const q11Counts = countWordsAndSentences(answers.q11);
  const q12Counts = countWordsAndSentences(answers.q12);
  const promptProtectClass = cloudMode ? 'select-none' : '';

  return (
    <div className="exam-sheet space-y-7" data-exam-scale={fontScale}>
      {/* Compact Workspace Status Strip */}
      <section className="rounded-2xl border border-[#E2E8F0] dark:border-[#2B3440] bg-white dark:bg-[#161B22] px-5 py-4 shadow-sm dark:shadow-none no-print transition-colors">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-slate-600 dark:text-[#B4BCC8]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669] dark:text-[#2DD4BF]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{savedLabel}</span>
            </span>
            <span className="text-slate-300 dark:text-[#2B3440]" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-sm tabular-nums text-slate-800 dark:text-[#F3F4F6]">
              <Clock className="h-4 w-4 text-slate-500 dark:text-[#9CA3AF] shrink-0" aria-hidden="true" />
              {student.oopNoTimer ? (
                <span>Без таймера (адаптація ООП)</span>
              ) : timerSeconds > 0 ? (
                <span>Рекомендований час: {minutes}:{seconds}</span>
              ) : (
                <span className="text-[#D97706] dark:text-[#FBBF24] font-semibold">
                  45 хв завершено (можна спокійно дописати)
                </span>
              )}
            </span>
            <span className="text-slate-300 dark:text-[#2B3440]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-sm tabular-nums text-slate-700 dark:text-[#D1D5DB]">
              Заповнено: <strong className="text-slate-900 dark:text-[#F3F4F6]">{progress}%</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {/* Exam Text Size Switcher */}
            <div
              className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#0E1116] p-1"
              role="group"
              aria-label="Розмір тексту діагностичної роботи"
            >
              <span className="inline-flex items-center gap-1 pl-2 pr-1 text-xs font-semibold text-slate-500 dark:text-[#9CA3AF] whitespace-nowrap">
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Шрифт</span>
              </span>
              {FONT_SCALE_OPTIONS.map((opt) => {
                const active = fontScale === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFontScale(opt.id)}
                    aria-pressed={active}
                    title={opt.label}
                    className={`min-h-[34px] min-w-[36px] rounded-lg px-2.5 font-display text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#4338CA] dark:bg-[#E0A83B] text-white dark:text-[#0E1116] shadow-xs'
                        : 'text-slate-600 dark:text-[#B4BCC8] hover:bg-white dark:hover:bg-[#1C232D] hover:text-slate-900 dark:hover:text-[#F3F4F6]'
                    }`}
                  >
                    {opt.short}
                  </button>
                );
              })}
            </div>

            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-[#D1D5DB] select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={student.oopNoTimer}
                onChange={(e) => onUpdateStudent({ oopNoTimer: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 dark:border-[#2B3440] accent-[#4338CA] dark:accent-[#E0A83B]"
              />
              <span>Без таймера (ООП)</span>
            </label>

            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-400 transition-colors hover:border-red-300 dark:hover:border-red-500/60 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Очистити бланк</span>
            </button>
          </div>
        </div>

        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#1C232D]" aria-hidden="true">
          <div
            className="h-full rounded-full bg-[#4338CA] dark:bg-[#E0A83B] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      {/* Identification Card */}
      <section className={cardClass}>
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2E8F0] dark:border-[#2B3440] pb-4">
          <div>
            <p className="exam-meta font-medium text-slate-500 dark:text-[#B4BCC8]">
              Вступ до історії України та громадянської освіти · 5 клас · І семестр 2026/2027 н.р.
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-[#F3F4F6]">
              Семестрова діагностична робота (екстернат)
            </h1>
          </div>
          <div className="exam-meta font-mono text-slate-600 dark:text-[#B4BCC8] tabular-nums">
            12 завдань · 36 сирих балів → 12-бальна шкала
          </div>
        </div>

        {cloudMode ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] px-4 py-3.5 text-[15px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-700 dark:text-[#E5E7EB]">
              <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">{student.name}</strong>
              <span className="text-slate-300 dark:text-[#2B3440]">·</span>
              <span>{student.school}</span>
              <span className="text-slate-300 dark:text-[#2B3440]">·</span>
              <span className="font-mono text-xs text-slate-500 dark:text-[#B4BCC8]">{cloudMode.email}</span>
              {student.note && (
                <>
                  <span className="text-slate-300 dark:text-[#2B3440]">·</span>
                  <span className="text-xs text-slate-600 dark:text-[#B4BCC8]">{student.note}</span>
                </>
              )}
            </div>
            {cloudMode.theoryLocked ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-[#9CA3AF] whitespace-nowrap">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Теорія зачинена на час роботи</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={cloudMode.onBackToTheory}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4338CA] dark:text-[#E0A83B] hover:underline whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Повернутися до теорії</span>
              </button>
            )}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="stName"
                className="exam-meta block font-semibold text-slate-700 dark:text-[#D1D5DB] mb-1.5"
              >
                Прізвище, ім’я, по батькові учня / учениці <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                id="stName"
                type="text"
                value={student.name}
                onChange={(e) => onUpdateStudent({ name: e.target.value })}
                placeholder="Наприклад: Коваленко Софія Олександрівна"
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="stSchool"
                className="exam-meta block font-semibold text-slate-700 dark:text-[#D1D5DB] mb-1.5"
              >
                Заклад освіти / Клас
              </label>
              <input
                id="stSchool"
                type="text"
                value={student.school}
                onChange={(e) => onUpdateStudent({ school: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="stDate"
                className="exam-meta block font-semibold text-slate-700 dark:text-[#D1D5DB] mb-1.5"
              >
                Дата виконання
              </label>
              <input
                id="stDate"
                type="date"
                value={student.date}
                onChange={(e) => onUpdateStudent({ date: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label
                htmlFor="stNote"
                className="exam-meta block font-semibold text-slate-700 dark:text-[#D1D5DB] mb-1.5"
              >
                Примітка (за потреби: ІНП / за кордоном / ООП)
              </label>
              <input
                id="stNote"
                type="text"
                value={student.note}
                onChange={(e) => onUpdateStudent({ note: e.target.value })}
                placeholder="Необов’язково"
                className={inputClass}
              />
            </div>
          </div>
        )}

        <div className="exam-body mt-5 rounded-xl bg-[#F6F7FB] dark:bg-[#1C232D] px-5 py-4 text-slate-700 dark:text-[#E5E7EB] border border-[#E2E8F0] dark:border-[#2B3440]">
          <p className="max-w-[74ch]">
            <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">Інструкція:</strong> Робота охоплює Вступ (§ 1), Розділ І «Науки, що вивчають минуле» (§ 2–7) та Розділ ІІ «Історичний час і простір» (§ 8–14) підручника І. Щупака та ін. (2022). У задачах із лічби часу опорним роком вважай{' '}
            <span className="font-mono font-semibold text-[#4338CA] dark:text-[#E0A83B]">2026 р.</span> і пам’ятай, що між 1 р. до н.е. та 1 р. н.е. немає нульового року. Відкриті завдання (№ 8, 11, 12) виконуй розгорнуто, повними реченнями, власними словами.
          </p>
        </div>
      </section>

      {/* ==================== БЛОК А (ГР1) ==================== */}
      <div className="pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#CBD5E1] dark:border-[#2B3440] pb-3">
          <div>
            <p className="exam-meta font-mono font-semibold text-[#4338CA] dark:text-[#E0A83B]">Блок А · ГР1</p>
            <h2 className="exam-block-title mt-1 text-slate-900 dark:text-[#F3F4F6]">
              Орієнтуюся в історичному часі та просторі
            </h2>
          </div>
          <p className="exam-meta text-slate-600 dark:text-[#B4BCC8] font-mono tabular-nums">
            Розділ ІІ (§ 8–13) · 4 завдання · 12 балів (автоперевірка)
          </p>
        </div>
      </div>

      {/* Завдання 1 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#4338CA] dark:text-[#E0A83B]">Завдання 1.</span> Обери по одній правильній відповіді у кожному підпитанні
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            2 бали · ГР1
          </span>
        </div>

        <div className="mt-5 space-y-6">
          <div>
            <p className={`exam-body max-w-[72ch] font-medium text-slate-900 dark:text-[#F3F4F6] ${promptProtectClass}`}>
              <span className="font-bold text-[#4338CA] dark:text-[#E0A83B]">1а (1 б.).</span> Який календар, запроваджений Папою Римським Григорієм XIII у 1582 році, є основою сучасного міжнародного літочислення?
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {q1aOptions.map((opt) => (
                <label key={opt.val} className={optionCardClass(answers.q1a === opt.val)}>
                  <input
                    type="radio"
                    name="q1a"
                    value={opt.val}
                    checked={answers.q1a === opt.val}
                    onChange={() => onUpdateAnswers({ q1a: opt.val })}
                    className="h-[18px] w-[18px] shrink-0 accent-[#4338CA] dark:accent-[#E0A83B]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] dark:border-[#2B3440] pt-5">
            <p className={`exam-body max-w-[72ch] font-medium text-slate-900 dark:text-[#F3F4F6] ${promptProtectClass}`}>
              <span className="font-bold text-[#4338CA] dark:text-[#E0A83B]">1б (1 б.).</span> Яка з наведених історичних дат є найдавнішою (відбулася раніше за інші)?
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {q1bOptions.map((opt) => (
                <label key={opt.val} className={optionCardClass(answers.q1b === opt.val)}>
                  <input
                    type="radio"
                    name="q1b"
                    value={opt.val}
                    checked={answers.q1b === opt.val}
                    onChange={() => onUpdateAnswers({ q1b: opt.val })}
                    className="h-[18px] w-[18px] shrink-0 accent-[#4338CA] dark:accent-[#E0A83B]"
                  />
                  <span className="font-mono tabular-nums">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Завдання 2 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#4338CA] dark:text-[#E0A83B]">Завдання 2.</span> Розташуй історичні події у хронологічній послідовності — від найдавнішої (1) до найновішої (4)
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            3 бали · ГР1
          </span>
        </div>
        <p className={`exam-meta mt-1.5 text-slate-600 dark:text-[#B4BCC8] ${promptProtectClass}`}>
          Використовуй кнопки переміщення праворуч, щоб вибудувати картки у правильному порядку.
        </p>

        <div className="mt-4 space-y-3">
          {answers.q2.map((key, idx) => (
            <div
              key={key}
              className="flex items-center justify-between gap-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] px-4 py-3.5"
            >
              <div className={`flex items-center gap-3.5 min-w-0 ${promptProtectClass}`}>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4338CA] dark:bg-[#E0A83B] font-mono text-sm font-bold text-white dark:text-[#0E1116] tabular-nums">
                  {idx + 1}
                </span>
                <span className="exam-option font-medium text-slate-900 dark:text-[#F3F4F6]">
                  {shuffleUid ? stripQ2LeadingLetter(Q2_ITEMS[key]) : Q2_ITEMS[key]}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => moveQ2(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Перемістити вгору"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5E1] dark:border-[#2B3440] bg-white dark:bg-[#0E1116] text-slate-700 dark:text-[#E5E7EB] transition-colors hover:border-[#4338CA] dark:hover:border-[#E0A83B] hover:text-[#4338CA] dark:hover:text-[#E0A83B] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveQ2(idx, 1)}
                  disabled={idx === answers.q2.length - 1}
                  aria-label="Перемістити вниз"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5E1] dark:border-[#2B3440] bg-white dark:bg-[#0E1116] text-slate-700 dark:text-[#E5E7EB] transition-colors hover:border-[#4338CA] dark:hover:border-[#E0A83B] hover:text-[#4338CA] dark:hover:text-[#E0A83B] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* Завдання 3 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#4338CA] dark:text-[#E0A83B]">Завдання 3.</span> Визначення століть та хронологічна задача через межу ер
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            4 бали · ГР1
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="q3_1" className={`exam-body block font-medium text-slate-900 dark:text-[#F3F4F6] mb-2 ${promptProtectClass}`}>
              <span className="font-bold text-[#4338CA] dark:text-[#E0A83B]">3.1 (1 б.).</span> 1700 рік — це яке століття та яка його половина?
            </label>
            <select
              id="q3_1"
              value={answers.q3_1}
              onChange={(e) => onUpdateAnswers({ q3_1: e.target.value })}
              className={selectClass}
            >
              {q3_1Options.map((o) => (
                <option key={o.val} value={o.val} className="bg-white dark:bg-[#0E1116] text-slate-900 dark:text-[#F3F4F6]">
                  {o.text}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="q3_2" className={`exam-body block font-medium text-slate-900 dark:text-[#F3F4F6] mb-2 ${promptProtectClass}`}>
              <span className="font-bold text-[#4338CA] dark:text-[#E0A83B]">3.2 (1 б.).</span> 1582 рік — це яке століття та яка його половина?
            </label>
            <select
              id="q3_2"
              value={answers.q3_2}
              onChange={(e) => onUpdateAnswers({ q3_2: e.target.value })}
              className={selectClass}
            >
              {q3_2Options.map((o) => (
                <option key={o.val} value={o.val} className="bg-white dark:bg-[#0E1116] text-slate-900 dark:text-[#F3F4F6]">
                  {o.text}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 border-t border-[#E2E8F0] dark:border-[#2B3440] pt-5">
          <p className={`exam-body max-w-[72ch] text-slate-900 dark:text-[#F3F4F6] ${promptProtectClass}`}>
            <strong className="font-bold text-[#4338CA] dark:text-[#E0A83B]">3.3 (2 б.). Задача:</strong> Традиційною датою заснування Рима вважають{' '}
            <span className="font-mono font-semibold">753 р. до н.е.</span> Скільки повних років минуло від цієї події до{' '}
            <span className="font-mono font-semibold">2026 р. н.е.</span>?
          </p>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="q3_formula"
                className={`exam-meta block font-semibold text-slate-700 dark:text-[#D1D5DB] mb-2 ${promptProtectClass}`}
              >
                Обери правильний вираз (формулу) для обчислення (1 б.)
              </label>
              <select
                id="q3_formula"
                value={answers.q3_formula}
                onChange={(e) => onUpdateAnswers({ q3_formula: e.target.value })}
                className={selectClass}
              >
                {q3FormulaOptions.map((o) => (
                  <option key={o.val} value={o.val} className="bg-white dark:bg-[#0E1116] text-slate-900 dark:text-[#F3F4F6]">
                    {o.text}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="q3_num"
                className={`exam-meta block font-semibold text-slate-700 dark:text-[#D1D5DB] mb-2 ${promptProtectClass}`}
              >
                Введи точну відповідь числом (кількість років, 1 б.)
              </label>
              <input
                id="q3_num"
                type="number"
                inputMode="numeric"
                value={answers.q3_num}
                onChange={(e) => onUpdateAnswers({ q3_num: e.target.value })}
                placeholder="Наприклад: 2500"
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>
          </div>
        </div>
      </article>

      {/* Завдання 4 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#4338CA] dark:text-[#E0A83B]">Завдання 4.</span> Установи відповідність між картографічною пам’яткою чи поняттям та правильною характеристикою
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            3 бали · ГР1
          </span>
        </div>
        <p className={`exam-meta mt-1.5 text-slate-600 dark:text-[#B4BCC8] ${promptProtectClass}`}>
          Один варіант характеристики є зайвим.
        </p>

        <div className="mt-4 divide-y divide-[#E2E8F0] dark:divide-[#2B3440]">
          {[
            { id: 'q4_1' as const, num: '1', label: 'Найдавніша карта на теренах України (Межиріцька стоянка на Черкащині)' },
            { id: 'q4_2' as const, num: '2', label: '«Генеральна карта України» Гійома Левассера де Боплана' },
            { id: 'q4_3' as const, num: '3', label: 'Легенда історичної карти' },
          ].map((row) => (
            <div key={row.id} className="grid grid-cols-1 items-center gap-3.5 py-4 md:grid-cols-12">
              <label htmlFor={row.id} className={`exam-body font-medium text-slate-900 dark:text-[#F3F4F6] md:col-span-5 ${promptProtectClass}`}>
                <span className="font-mono font-bold text-[#4338CA] dark:text-[#E0A83B] mr-2">{row.num}.</span>
                {row.label}
              </label>
              <div className="md:col-span-7">
                <select
                  id={row.id}
                  value={answers[row.id]}
                  onChange={(e) => onUpdateAnswers({ [row.id]: e.target.value })}
                  className={selectClass}
                >
                  {q4Options.map((o) => (
                    <option key={o.val} value={o.val} className="bg-white dark:bg-[#0E1116] text-slate-900 dark:text-[#F3F4F6]">
                      {o.text}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* ==================== БЛОК Б (ГР2) ==================== */}
      <div className="pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#CBD5E1] dark:border-[#2B3440] pb-3">
          <div>
            <p className="exam-meta font-mono font-semibold text-[#059669] dark:text-[#2DD4BF]">Блок Б · ГР2</p>
            <h2 className="exam-block-title mt-1 text-slate-900 dark:text-[#F3F4F6]">
              Працюю з історичною інформацією та джерелами
            </h2>
          </div>
          <p className="exam-meta text-slate-600 dark:text-[#B4BCC8] font-mono tabular-nums">
            Розділ І (§ 3–6) · 4 завдання · 12 балів (8 авто + 4 комісія)
          </p>
        </div>
      </div>

      {/* Завдання 5 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#059669] dark:text-[#2DD4BF]">Завдання 5.</span> Обери по одній правильній відповіді у кожному підпитанні
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            2 бали · ГР2
          </span>
        </div>

        <div className="mt-5 space-y-6">
          <div>
            <p className={`exam-body max-w-[72ch] font-medium text-slate-900 dark:text-[#F3F4F6] ${promptProtectClass}`}>
              <span className="font-bold text-[#059669] dark:text-[#2DD4BF]">5а (1 б.).</span> Як археологи називають шари землі, що містять суміш ґрунту з рештками матеріальної культури давніх людей?
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {q5aOptions.map((opt) => (
                <label key={opt.val} className={optionCardClass(answers.q5a === opt.val)}>
                  <input
                    type="radio"
                    name="q5a"
                    value={opt.val}
                    checked={answers.q5a === opt.val}
                    onChange={() => onUpdateAnswers({ q5a: opt.val })}
                    className="h-[18px] w-[18px] shrink-0 accent-[#4338CA] dark:accent-[#E0A83B]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] dark:border-[#2B3440] pt-5">
            <p className={`exam-body max-w-[72ch] font-medium text-slate-900 dark:text-[#F3F4F6] ${promptProtectClass}`}>
              <span className="font-bold text-[#059669] dark:text-[#2DD4BF]">5б (1 б.).</span> Хто з українських археологів наприкінці ХІХ століття відкрив і дослідив поселення трипільської культури біля с. Трипілля на Київщині?
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {q5bOptions.map((opt) => (
                <label key={opt.val} className={optionCardClass(answers.q5b === opt.val)}>
                  <input
                    type="radio"
                    name="q5b"
                    value={opt.val}
                    checked={answers.q5b === opt.val}
                    onChange={() => onUpdateAnswers({ q5b: opt.val })}
                    className="h-[18px] w-[18px] shrink-0 accent-[#4338CA] dark:accent-[#E0A83B]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Завдання 6 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#059669] dark:text-[#2DD4BF]">Завдання 6.</span> Установи відповідність між допоміжною історичною дисципліною та предметом її дослідження
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            3 бали · ГР2
          </span>
        </div>
        <p className={`exam-meta mt-1.5 text-slate-600 dark:text-[#B4BCC8] ${promptProtectClass}`}>
          Один варіант є зайвим.
        </p>

        <div className="mt-4 divide-y divide-[#E2E8F0] dark:divide-[#2B3440]">
          {[
            { id: 'q6_1' as const, num: '1', label: 'Нумізматика' },
            { id: 'q6_2' as const, num: '2', label: 'Геральдика' },
            { id: 'q6_3' as const, num: '3', label: 'Сфрагістика' },
          ].map((row) => (
            <div key={row.id} className="grid grid-cols-1 items-center gap-3.5 py-4 md:grid-cols-12">
              <label htmlFor={row.id} className={`exam-body font-semibold text-slate-900 dark:text-[#F3F4F6] md:col-span-4 ${promptProtectClass}`}>
                <span className="font-mono font-bold text-[#059669] dark:text-[#2DD4BF] mr-2">{row.num}.</span>
                {row.label}
              </label>
              <div className="md:col-span-8">
                <select
                  id={row.id}
                  value={answers[row.id]}
                  onChange={(e) => onUpdateAnswers({ [row.id]: e.target.value })}
                  className={selectClass}
                >
                  {q6Options.map((o) => (
                    <option key={o.val} value={o.val} className="bg-white dark:bg-[#0E1116] text-slate-900 dark:text-[#F3F4F6]">
                      {o.text}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* Завдання 7 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#059669] dark:text-[#2DD4BF]">Завдання 7.</span> Визнач, до якого виду історичних джерел належить кожен із трьох прикладів
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            3 бали · ГР2
          </span>
        </div>

        <div className="mt-4 divide-y divide-[#E2E8F0] dark:divide-[#2B3440]">
          {[
            { id: 'q7_1' as const, num: '1', label: 'Розписна глиняна посудина трипільської культури' },
            { id: 'q7_2' as const, num: '2', label: 'Українська народна дума «В Цареграді на риночку»' },
            { id: 'q7_3' as const, num: '3', label: 'Світлина чернігівських вишивальниць 1914 року' },
          ].map((row) => (
            <div key={row.id} className="grid grid-cols-1 items-center gap-3.5 py-4 md:grid-cols-12">
              <label htmlFor={row.id} className={`exam-body font-medium text-slate-900 dark:text-[#F3F4F6] md:col-span-7 ${promptProtectClass}`}>
                <span className="font-mono font-bold text-[#059669] dark:text-[#2DD4BF] mr-2">{row.num}.</span>
                {row.label}
              </label>
              <div className="md:col-span-5">
                <select
                  id={row.id}
                  value={answers[row.id]}
                  onChange={(e) => onUpdateAnswers({ [row.id]: e.target.value })}
                  className={selectClass}
                >
                  {q7Options.map((o) => (
                    <option key={o.val} value={o.val} className="bg-white dark:bg-[#0E1116] text-slate-900 dark:text-[#F3F4F6]">
                      {o.text}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* Завдання 8 */}
      <article className={cardClass}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`} onCopy={handlePromptCopy}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#059669] dark:text-[#2DD4BF]">Завдання 8.</span> Критичний аналіз медіаповідомлення
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            4 бали · ГР2 · Перевіряє комісія
          </span>
        </div>

        <blockquote
          onCopy={handlePromptCopy}
          className={`exam-body mt-4 rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] px-5 py-4 italic text-slate-800 dark:text-[#F3F4F6] ${promptProtectClass}`}
        >
          <p className="max-w-[70ch]">
            «Сенсація! Щойно в Карпатах знайшли давню дерев’яну табличку, яка на 100% доводить, що трипільці у 3500 р. до н.е. мали власну абетку та друкували паперові книжки. Науковці нібито приховують це відкриття, а сам оригінал таблички вже безслідно зник».
          </p>
        </blockquote>

        <p
          onCopy={handlePromptCopy}
          className={`exam-body max-w-[72ch] mt-4 text-slate-700 dark:text-[#E5E7EB] ${promptProtectClass}`}
        >
          Виконай три кроки аналізу: <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(1)</strong> Визнач, це історичний факт чи фейк, і сформулюй, що таке «фейк» (1 б.).{' '}
          <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(2)</strong> Наведи дві конкретні ознаки, які викликають сумнів у достовірності повідомлення (2 б.).{' '}
          <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(3)</strong> Запропонуй один надійний спосіб перевірити подібну новину (1 б.).
        </p>

        <textarea
          id="q8"
          rows={5}
          value={answers.q8}
          onChange={(e) => onUpdateAnswers({ q8: e.target.value })}
          onPaste={handleOpenPasteOrDrop}
          onDrop={handleOpenPasteOrDrop}
          placeholder="Запиши свою відповідь повними реченнями власними словами..."
          className={textareaClass}
        />
        <div className="exam-meta mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-slate-500 dark:text-[#B4BCC8] tabular-nums">
          <span>
            Слів: {q8Counts.words} · Речень: {q8Counts.sentences}
          </span>
          <span>Орієнтовний обсяг: 3–5 речень</span>
        </div>
      </article>

      {/* ==================== БЛОК В (ГР3) ==================== */}
      <div className="pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#CBD5E1] dark:border-[#2B3440] pb-3">
          <div>
            <p className="exam-meta font-mono font-semibold text-[#D97706] dark:text-[#FBBF24]">Блок В · ГР3</p>
            <h2 className="exam-block-title mt-1 text-slate-900 dark:text-[#F3F4F6]">
              Виявляю громадянську позицію та культуру дослідження
            </h2>
          </div>
          <p className="exam-meta text-slate-600 dark:text-[#B4BCC8] font-mono tabular-nums">
            Інтеграція Розділів І–ІІ · 4 завдання · 12 балів (4 авто + 8 комісія)
          </p>
        </div>
      </div>

      {/* Завдання 9 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#D97706] dark:text-[#FBBF24]">Завдання 9.</span> Обери ДВА твердження, які правильно пояснюють, чому історія людини та родини є важливою частиною історії України
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            2 бали · ГР3 · Обрано {answers.q9.length} / 2
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {q9Options.map((opt) => {
            const checked = answers.q9.includes(opt.val);
            return (
              <label key={opt.val} className={multiOptionCardClass(checked)}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleMultiCheck('q9', opt.val)}
                  className="mt-1 h-[18px] w-[18px] shrink-0 rounded border-slate-300 dark:border-[#2B3440] accent-[#4338CA] dark:accent-[#E0A83B]"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </article>

      {/* Завдання 10 */}
      <article className={cardClass} onCopy={handlePromptCopy}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#D97706] dark:text-[#FBBF24]">Завдання 10.</span> Уяви, що ти готуєш контурну карту України для підсумкового оцінювання. Обери ДВІ дії, які відповідають правилам роботи з контурною картою
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            2 бали · ГР3 · Обрано {answers.q10.length} / 2
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {q10Options.map((opt) => {
            const checked = answers.q10.includes(opt.val);
            return (
              <label key={opt.val} className={multiOptionCardClass(checked)}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleMultiCheck('q10', opt.val)}
                  className="mt-1 h-[18px] w-[18px] shrink-0 rounded border-slate-300 dark:border-[#2B3440] accent-[#4338CA] dark:accent-[#E0A83B]"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </article>

      {/* Завдання 11 */}
      <article className={cardClass}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`} onCopy={handlePromptCopy}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#D97706] dark:text-[#FBBF24]">Завдання 11.</span> Ситуаційний кейс: охорона археологічної спадщини
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            4 бали · ГР3 · Перевіряє комісія
          </span>
        </div>

        <blockquote
          onCopy={handlePromptCopy}
          className={`exam-body mt-4 rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] px-5 py-4 italic text-slate-800 dark:text-[#F3F4F6] ${promptProtectClass}`}
        >
          <p className="max-w-[70ch]">
            Під час земляних робіт на околиці твого населеного пункту знайшли фрагменти давньої розписної глиняної посудини та кілька старовинних монет. Знайомий пропонує нікому не розповідати про знахідку, викопати все самотужки лопатою і продати речі на інтернет-аукціоні.
          </p>
        </blockquote>

        <p
          onCopy={handlePromptCopy}
          className={`exam-body max-w-[72ch] mt-4 text-slate-700 dark:text-[#E5E7EB] ${promptProtectClass}`}
        >
          Дай аргументовану відповідь на три запитання: <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(1)</strong> Як ти оцінюєш цю пропозицію з погляду поваги до культурної спадщини України? (1 б.){' '}
          <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(2)</strong> Поясни, чому самовільне вилучення знахідок із культурного шару без участі археологів завдає непоправної шкоди історичній науці (2 б.).{' '}
          <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(3)</strong> Опиши правильний алгоритм твоїх громадянських дій у цій ситуації (1 б.).
        </p>

        <textarea
          id="q11"
          rows={5}
          value={answers.q11}
          onChange={(e) => onUpdateAnswers({ q11: e.target.value })}
          onPaste={handleOpenPasteOrDrop}
          onDrop={handleOpenPasteOrDrop}
          placeholder="Запиши свою відповідь власними словами..."
          className={textareaClass}
        />
        <div className="exam-meta mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-slate-500 dark:text-[#B4BCC8] tabular-nums">
          <span>
            Слів: {q11Counts.words} · Речень: {q11Counts.sentences}
          </span>
          <span>Орієнтовний обсяг: 3–5 речень</span>
        </div>
      </article>

      {/* Завдання 12 */}
      <article className={cardClass}>
        <div className={`flex flex-wrap items-baseline justify-between gap-2 ${promptProtectClass}`} onCopy={handlePromptCopy}>
          <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
            <span className="text-[#D97706] dark:text-[#FBBF24]">Завдання 12.</span> Мініесе «Як моя родинна або краєзнавча історія поєднує час і простір?»
          </h3>
          <span className="exam-meta font-mono font-medium text-slate-500 dark:text-[#B4BCC8] tabular-nums whitespace-nowrap">
            4 бали · ГР3 · Інтегроване · Перевіряє комісія
          </span>
        </div>

        <p
          onCopy={handlePromptCopy}
          className={`exam-body max-w-[72ch] mt-3.5 text-slate-700 dark:text-[#E5E7EB] ${promptProtectClass}`}
        >
          Напиши коротку зв’язну відповідь (<strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">4–6 речень</strong>). У тексті обов’язково: <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(1)</strong> назви одну реальну подію чи пам’ятку з історії твоєї родини, рідного краю або України; <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(2)</strong> зазнач її час (рік і століття) та простір (населений пункт чи регіон); <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(3)</strong> укажи одне історичне джерело та його вид, із якого про неї можна дізнатися; <strong className="font-bold text-slate-900 dark:text-[#F3F4F6]">(4)</strong> зроби висновок, чому важливо берегти цю пам’ять для майбутніх поколінь.
        </p>

        <textarea
          id="q12"
          rows={6}
          value={answers.q12}
          onChange={(e) => onUpdateAnswers({ q12: e.target.value })}
          onPaste={handleOpenPasteOrDrop}
          onDrop={handleOpenPasteOrDrop}
          placeholder="Напиши мініесе власними словами (4–6 зв’язних речень)..."
          className={textareaClass}
        />
        <div className="exam-meta mt-2 flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
          <span
            className={
              q12Counts.sentences >= 4 && q12Counts.sentences <= 6
                ? 'font-semibold text-[#059669] dark:text-[#2DD4BF]'
                : 'text-slate-500 dark:text-[#B4BCC8]'
            }
          >
            Слів: {q12Counts.words} · Речень: {q12Counts.sentences}
            {q12Counts.sentences >= 4 && q12Counts.sentences <= 6 ? ' (відповідає вимозі 4–6 речень)' : ''}
          </span>
          <span className="text-slate-500 dark:text-[#B4BCC8]">Вимога: 4–6 речень</span>
        </div>
      </article>

      {/* Completion Panel */}
      <section className="rounded-2xl border border-[#E2E8F0] dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-5 sm:p-7 shadow-sm dark:shadow-none no-print transition-colors">
        {cloudMode ? (
          <div className="space-y-5">
            {cloudMode.submitErrorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 dark:border-amber-700/80 bg-amber-50/90 dark:bg-amber-950/35 p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-[#E0A83B]"
                    aria-hidden="true"
                  />
                  <div className="space-y-2 flex-1 min-w-0">
                    <h4 className="font-display text-base font-bold text-slate-950 dark:text-[#F3F4F6]">
                      Хмарна здача не спрацювала — збережи резервну копію
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                      {cloudMode.submitErrorMessage} Твої відповіді залишаються збереженими у браузері. Завантаж резервну копію JSON і передай цей файл учителю (у месенджер, пошту або Classroom), або спробуй надіслати роботу ще раз.
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
                      <button
                        type="button"
                        onClick={cloudMode.onDownloadBackup}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 dark:bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-800 dark:hover:bg-emerald-500 whitespace-nowrap shadow-xs"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Завантажити резервну копію (JSON)</span>
                      </button>
                      <button
                        type="button"
                        disabled={cloudMode.submitting}
                        onClick={cloudMode.onRetryCloudSubmit ?? cloudMode.onRequestCloudSubmit}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2 text-sm font-semibold text-slate-800 dark:text-[#F3F4F6] transition-colors hover:bg-slate-50 dark:hover:bg-[#252E3B] disabled:opacity-60 whitespace-nowrap"
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${cloudMode.submitting ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{cloudMode.submitting ? 'Повторна спроба...' : 'Спробувати здати ще раз'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">Готово до здачі роботи?</h3>
                <p className="exam-body mt-1 max-w-[64ch] text-slate-600 dark:text-[#B4BCC8]">
                  Перевір усі 12 завдань перед відправкою. Після здачі результати автоматично запишуться в журнал вчителя (1 спроба). За потреби можеш зберегти резервну копію відповідей у файл JSON.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {!cloudMode.theoryLocked && (
                  <button
                    type="button"
                    onClick={cloudMode.onBackToTheory}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#CBD5E1] dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2 text-[15px] font-semibold text-slate-700 dark:text-[#E5E7EB] transition-colors hover:bg-[#F6F7FB] dark:hover:bg-[#232C38] whitespace-nowrap"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>До теорії</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={cloudMode.onDownloadBackup}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#CBD5E1] dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2.5 text-[15px] font-semibold text-slate-800 dark:text-[#E5E7EB] transition-colors hover:border-[#4338CA] dark:hover:border-[#E0A83B] hover:bg-[#F6F7FB] dark:hover:bg-[#232C38] whitespace-nowrap"
                >
                  <Download className="h-4 w-4 text-[#4338CA] dark:text-[#E0A83B]" aria-hidden="true" />
                  <span>Резервна копія (JSON)</span>
                </button>
                <button
                  type="button"
                  disabled={cloudMode.submitting}
                  onClick={cloudMode.onRequestCloudSubmit}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-5 py-2.5 text-[15px] font-bold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#D49B2A] disabled:opacity-60 whitespace-nowrap"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{cloudMode.submitting ? 'Надсилання...' : 'Здати роботу на перевірку'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
                Завершення та передача на перевірку
              </h3>
              <p className="exam-body mt-1 max-w-[64ch] text-slate-600 dark:text-[#B4BCC8]">
                Перевір заповнення усіх 12 завдань, переглянь попередній авторезультат і завантаж JSON-файл для вчителя.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleFinishClick}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-4 py-2 text-[15px] font-bold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#D49B2A] whitespace-nowrap"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>Завершити й показати результат</span>
              </button>
              <button
                type="button"
                onClick={onExportJSON}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#059669] dark:border-[#2DD4BF] bg-[#059669] dark:bg-[#2DD4BF] px-4 py-2 text-[15px] font-bold text-white dark:text-[#0E1116] transition-colors hover:bg-[#047857] dark:hover:bg-[#14B8A6] whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Завантажити JSON для вчителя</span>
              </button>
            </div>
          </div>
        )}

        {preliminaryResult && (
          <div ref={resultRef} className="mt-6 border-t border-[#E2E8F0] dark:border-[#2B3440] pt-5">
            <h4 className="exam-task-title text-slate-900 dark:text-[#F3F4F6]">
              Попередній підсумок (автоматична частина — 9 завдань)
            </h4>
            <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4 text-center">
                <div className="font-mono text-2xl font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
                  {preliminaryResult.totalAuto} / 24
                </div>
                <div className="exam-meta mt-1 text-slate-600 dark:text-[#B4BCC8]">Автоперевірка разом</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4 text-center">
                <div className="font-mono text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tabular-nums">
                  {preliminaryResult.gr1} / 12
                </div>
                <div className="exam-meta mt-1 text-slate-600 dark:text-[#B4BCC8]">ГР1: Час і простір</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4 text-center">
                <div className="font-mono text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tabular-nums">
                  {preliminaryResult.gr2} / 8
                </div>
                <div className="exam-meta mt-1 text-slate-600 dark:text-[#B4BCC8]">ГР2 (авточастина)</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4 text-center">
                <div className="font-mono text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tabular-nums">
                  {preliminaryResult.gr3} / 4
                </div>
                <div className="exam-meta mt-1 text-slate-600 dark:text-[#B4BCC8]">ГР3 (авточастина)</div>
              </div>
            </div>
            <p className="exam-body mt-4 max-w-[72ch] text-slate-600 dark:text-[#B4BCC8]">
              Остаточну 12-бальну семестрову оцінку виставляє атестаційна комісія після перевірки відкритих завдань № 8, 11 та 12 (ще до 12 сирих балів). Не забудь завантажити JSON-файл і надіслати його вчителю.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
