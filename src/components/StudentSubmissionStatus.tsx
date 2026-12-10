import React from 'react';
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  BookOpen,
  Download,
  Award,
  MessageSquareText,
} from 'lucide-react';
import { CloudSubmission } from '../firebase';
import { rawTo12 } from '../data/diagnosticData';

interface StudentSubmissionStatusProps {
  submission: CloudSubmission;
  refreshing: boolean;
  onRefreshStatus: () => void;
  onOpenTheory: () => void;
  onDownloadCopy: () => void;
}

function formatTimestamp(ts?: { toDate?: () => Date }): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Щойно';
  const d = ts.toDate();
  return d.toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const StudentSubmissionStatus: React.FC<StudentSubmissionStatusProps> = ({
  submission,
  refreshing,
  onRefreshStatus,
  onOpenTheory,
  onDownloadCopy,
}) => {
  const isGraded = submission.status === 'graded';
  const openQ8 = Object.values(submission.rubricMarks?.q8 || {}).filter(Boolean).length;
  const openQ11 = Object.values(submission.rubricMarks?.q11 || {}).filter(Boolean).length;
  const openQ12 = Object.values(submission.rubricMarks?.q12 || {}).filter(Boolean).length;

  const gr1 = submission.autoSummary.gr1;
  const gr2 = submission.autoSummary.gr2 + (isGraded ? openQ8 : 0);
  const gr3 = submission.autoSummary.gr3 + (isGraded ? openQ11 + openQ12 : 0);
  const conv = rawTo12(submission.finalRaw);
  const pct = Math.round((submission.finalRaw / 36) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 sm:p-8 shadow-sm dark:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-[#2B3440] pb-5">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-[#9CA3AF]">
              {submission.fullName} · {submission.className} · {submission.email}
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-[#F3F4F6]">
              {isGraded ? 'Діагностичну роботу перевірено комісією' : 'Діагностичну роботу успішно здано'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-[#9CA3AF]">
              Здано:{' '}
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">
                {formatTimestamp(submission.submittedAt)}
              </span>
              {isGraded && submission.gradedAt && (
                <>
                  {' · '}Оцінено:{' '}
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">
                    {formatTimestamp(submission.gradedAt)}
                  </span>
                </>
              )}
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
              isGraded
                ? 'border-emerald-200 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                : 'border-amber-200 dark:border-[#E0A83B]/50 bg-amber-50 dark:bg-[#E0A83B]/10 text-amber-800 dark:text-[#E0A83B]'
            }`}
          >
            {isGraded ? (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Перевірено вчителем</span>
              </>
            ) : (
              <>
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>Очікує перевірки відкритих завдань</span>
              </>
            )}
          </div>
        </div>

        {isGraded ? (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-700/70 bg-emerald-50/80 dark:bg-emerald-950/30 p-5 text-center sm:col-span-1">
                <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span>Семестрова оцінка</span>
                </div>
                <div className="mt-2 font-mono text-4xl font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                  {submission.finalGrade}
                  <span className="text-lg font-medium text-emerald-700 dark:text-emerald-400"> / 12</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  {submission.finalLevel} рівень
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-5 sm:col-span-2 flex flex-col justify-between">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Загальний результат</span>
                  <span className="font-mono text-lg font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
                    {submission.finalRaw} / 36 сирих балів ({pct}%)
                  </span>
                </div>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-[#B5BEC9] leading-relaxed">
                  {conv.descriptor}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-200 dark:border-[#2B3440] pt-3 font-mono text-xs text-slate-600 dark:text-[#9CA3AF] tabular-nums">
                  <span>Автоперевірка: {submission.autoSummary.totalAuto} / 24</span>
                  <span>·</span>
                  <span>Відкриті (№ 8, 11, 12): {submission.openPoints} / 12</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D]/70 p-5 space-y-3.5">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F3F4F6] font-sans">
                Діагностичний профіль за групами результатів (ГР1–ГР3)
              </h2>
              {[
                {
                  code: 'ГР1',
                  label: 'Історичний час, простір і взаємозв’язки',
                  score: gr1,
                  barClass: 'bg-[#4338CA] dark:bg-[#E0A83B]',
                },
                {
                  code: 'ГР2',
                  label: 'Робота з історичною інформацією та джерелами',
                  score: gr2,
                  barClass: 'bg-emerald-600 dark:bg-teal-400',
                },
                {
                  code: 'ГР3',
                  label: 'Громадянська позиція та культура дослідження',
                  score: gr3,
                  barClass: 'bg-amber-600 dark:bg-amber-400',
                },
              ].map((row) => {
                const widthPct = Math.round((row.score / 12) * 100);
                return (
                  <div key={row.code}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-700 dark:text-slate-300">
                        <strong className="font-mono text-slate-950 dark:text-[#F3F4F6]">{row.code}</strong> · {row.label}
                      </span>
                      <span className="font-mono font-semibold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                        {row.score} / 12 ({widthPct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#0E1116]">
                      <div className={`h-full rounded-full ${row.barClass}`} style={{ width: `${widthPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {submission.teacherComment && (
              <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-[#E0A83B]">
                  <MessageSquareText className="h-4 w-4 text-[#4338CA] dark:text-[#E0A83B]" aria-hidden="true" />
                  <span>Коментар вчителя / атестаційної комісії</span>
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {submission.teacherComment}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Твої відповіді на всі 12 завдань надійно збережено в журналі вчителя. Дев’ять структурованих завдань перевірено автоматично, а три відкриті завдання (№ 8, 11 та 12 — до 12 додаткових балів) оцінить вчитель. Після перевірки остаточна 12-бальна оцінка з’явиться на цій сторінці.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-indigo-200 dark:border-[#E0A83B]/40 bg-[#EEF2FF]/70 dark:bg-[#E0A83B]/10 p-4 text-center">
                <div className="font-mono text-2xl font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
                  {submission.autoSummary.totalAuto} / 24
                </div>
                <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">Автоперевірка</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4 text-center">
                <div className="font-mono text-2xl font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                  {submission.autoSummary.gr1} / 12
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-[#9CA3AF]">ГР1: Час і простір</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4 text-center">
                <div className="font-mono text-2xl font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                  {submission.autoSummary.gr2} / 8
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-[#9CA3AF]">ГР2 (авточастина)</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4 text-center">
                <div className="font-mono text-2xl font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                  {submission.autoSummary.gr3} / 4
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-[#9CA3AF]">ГР3 (авточастина)</div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-[#2B3440] pt-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={refreshing}
              onClick={onRefreshStatus}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{refreshing ? 'Оновлення...' : 'Оновити статус перевірки'}</span>
            </button>
            <button
              type="button"
              onClick={onDownloadCopy}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-[#252E3B] whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Копія відповідей (JSON)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenTheory}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#4338CA] dark:text-[#E0A83B] hover:underline whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Повторити теорію І семестру</span>
          </button>
        </div>
      </section>
    </div>
  );
};
