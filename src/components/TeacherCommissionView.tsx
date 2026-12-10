import React, { useState } from 'react';
import {
  Upload,
  FileCheck2,
  Printer,
  Settings2,
  Download,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  MinusCircle,
} from 'lucide-react';
import {
  SubmissionPayload,
  RubricMarks,
  OPEN_RUBRICS,
  gradeAuto,
  rawTo12,
  computeSubmissionChecksum,
  createEmptyRubricMarks,
} from '../data/diagnosticData';
import { generateStandaloneHtml } from '../utils/standaloneHtmlGenerator';
import { LICENSE_INFO } from '../data/licenseInfo';

interface TeacherCommissionViewProps {
  currentPin: string;
  submission: SubmissionPayload | null;
  rubricMarks: RubricMarks;
  onChangePin: (newPin: string) => void;
  onLoadSubmission: (sub: SubmissionPayload, resetRubrics?: boolean) => void;
  onLoadCurrentSession: () => void;
  onToggleRubric: (qid: 'q8' | 'q11' | 'q12', ckey: 'c1' | 'c2' | 'c3' | 'c4', checked: boolean) => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

export const TeacherCommissionView: React.FC<TeacherCommissionViewProps> = ({
  currentPin,
  submission,
  rubricMarks,
  onChangePin,
  onLoadSubmission,
  onLoadCurrentSession,
  onToggleRubric,
  onNotify,
}) => {
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [pinDraft, setPinDraft] = useState(currentPin);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '')) as SubmissionPayload;
        if (!parsed.answers || !parsed.student) {
          throw new Error('Некоректна структура JSON');
        }
        const expected = computeSubmissionChecksum(parsed.answers, parsed.student.name || '');
        const integrityOk = !parsed.checksum || parsed.checksum === expected;
        onLoadSubmission({ ...parsed, _integrityOk: integrityOk }, true);
        onNotify(
          integrityOk ? 'success' : 'warning',
          integrityOk
            ? `Завантажено роботу учня: ${parsed.student.name || 'Без імені'} (контрольна сума підтверджена).`
            : 'Файл завантажено, але контрольна сума не збігається — перевірте достовірність відповідей.'
        );
      } catch {
        onNotify(
          'error',
          'Не вдалося прочитати JSON-файл. Переконайтеся, що це файл результатів діагностичної роботи.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinDraft.trim();
    if (cleaned.length < 4 || cleaned.length > 12) {
      onNotify('warning', 'PIN-код повинен містити від 4 до 12 символів.');
      return;
    }
    onChangePin(cleaned);
    onNotify('success', `PIN-код доступу комісії оновлено. Новий PIN автоматично вбудується при завантаженні автономного HTML.`);
  };

  const handleDownloadStandaloneHtml = () => {
    const html = generateStandaloneHtml(currentPin);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'diagnostic_5kl_externat.html';
    a.click();
    URL.revokeObjectURL(url);
    onNotify(
      'success',
      `Автономний файл diagnostic_5kl_externat.html завантажено (вбудований PIN комісії: ${currentPin}).`
    );
  };

  const auto = submission ? gradeAuto(submission.answers) : null;
  const openQ8 = Object.values(rubricMarks.q8).filter(Boolean).length;
  const openQ11 = Object.values(rubricMarks.q11).filter(Boolean).length;
  const openQ12 = Object.values(rubricMarks.q12).filter(Boolean).length;

  const gr1 = auto ? auto.gr1 : 0;
  const gr2 = auto ? auto.gr2 + openQ8 : 0;
  const gr3 = auto ? auto.gr3 + openQ11 + openQ12 : 0;
  const totalRaw = gr1 + gr2 + gr3;
  const conv = rawTo12(totalRaw);
  const pct = Math.round((totalRaw / 36) * 100);

  const openPtsMap: Record<'q8' | 'q11' | 'q12', number> = {
    q8: openQ8,
    q11: openQ11,
    q12: openQ12,
  };

  const getFeedbackTip = (label: string, score: number) => {
    if (score >= 10) return `${label}: високий рівень сформованості вмінь, системне застосування знань.`;
    if (score >= 7) return `${label}: достатній рівень, рекомендовано закріпити окремі деталі в ІІ семестрі.`;
    if (score >= 4) return `${label}: середній рівень, потребує додаткового тренування типових завдань.`;
    return `${label}: початковий рівень, рекомендовано індивідуальну консультацію й повторення базових тем.`;
  };

  return (
    <div className="space-y-6">
      {/* Teacher Control Toolbar */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 no-print">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Режим атестаційної комісії · Переведення 36 → 12 балів (накази МОН № 722, № 1427)
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">
              Панель перевірки та оформлення протоколу
            </h1>
          </div>
          <span className="font-mono text-xs text-slate-600">Активний PIN: ••••</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Завантажити JSON екстерна</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            type="button"
            onClick={onLoadCurrentSession}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
            <span>Перевірити поточний бланк</span>
          </button>

          <button
            type="button"
            disabled={!submission}
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Друк / Зберегти Протокол PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAdminPanel((v) => !v)}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
              showAdminPanel
                ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
            }`}
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            <span>PIN і автономний HTML</span>
          </button>
        </div>

        {/* Collapsible Admin Panel: Custom PIN & Standalone Offline HTML Generator */}
        {showAdminPanel && (
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 md:grid-cols-2">
            <form onSubmit={handleSavePin} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-slate-900">
                <KeyRound className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <h2 className="text-sm font-semibold font-sans">Зміна PIN-коду комісії</h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Збережеться локально у браузері та підставиться у згенерований автономний HTML-файл.
              </p>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={pinDraft}
                  onChange={(e) => setPinDraft(e.target.value)}
                  placeholder="Наприклад: 2027"
                  aria-label="Новий PIN-код комісії"
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                >
                  Зберегти PIN
                </button>
              </div>
            </form>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-slate-900">
                  <Download className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <h2 className="text-sm font-semibold font-sans">Генератор автономного офлайн-файлу</h2>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Завантажте однофайловий <span className="font-mono">diagnostic_5kl_externat.html</span> без зовнішніх залежностей (з вашим PIN-кодом <span className="font-mono font-semibold text-slate-800">{currentPin}</span>) для Google Classroom, Teams або роботи без інтернету.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadStandaloneHtml}
                className="mt-3 inline-flex min-h-[40px] w-fit items-center gap-2 rounded-lg border border-emerald-700 bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Завантажити diagnostic_5kl_externat.html</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Empty State when no submission loaded */}
      {!submission ? (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center no-print">
          <h2 className="text-lg font-semibold text-slate-900">Робота екстерна ще не завантажена</h2>
          <p className="mt-1.5 mx-auto max-w-lg text-sm text-slate-600">
            Завантажте JSON-файл, отриманий від учня, або натисніть «Перевірити поточний бланк», щоб протестувати автоматичне оцінювання, рубрики відкритих завдань і друкований протокол.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Обрати JSON-файл</span>
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={onLoadCurrentSession}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>Перевірити поточний бланк</span>
            </button>
          </div>
        </section>
      ) : (
        /* ==================== PROTOCOL REPORT AREA ==================== */
        <div className="space-y-6">
          {/* Summary & Auto Table Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 print-card">
            <div className="border-b border-slate-200 pb-4">
              <p className="text-xs font-medium text-slate-500">
                Інтегрований курс «Вступ до історії України та громадянської освіти» · І семестр 2026/2027 н.р.
              </p>
              <h2 className="mt-1 text-xl font-semibold text-slate-900">
                Протокол результатів семестрової діагностичної роботи (5 клас, екстернат)
              </h2>
            </div>

            {/* Metadata Grid */}
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div>
                <span className="text-slate-500">Учень / учениця: </span>
                <strong className="font-semibold text-slate-900">
                  {submission.student.name || 'Не вказано'}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Клас / форма: </span>
                <span className="text-slate-900">
                  {submission.student.school || '5 клас (екстернат)'}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Дата виконання: </span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {submission.student.date || '—'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-slate-500">Примітка / Цілісність:</span>
                <span className="text-slate-800">{submission.student.note || 'Без приміток'}</span>
                <span className="text-slate-300">·</span>
                {submission._integrityOk !== false ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>JSON цілісний</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    <span>Контрольна сума не збігається</span>
                  </span>
                )}
              </div>
            </div>

            {/* 5-KPI Summary Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 text-center">
                <div className="font-mono text-2xl font-bold text-emerald-800 tabular-nums">
                  {conv.grade} б.
                </div>
                <div className="mt-0.5 text-xs font-medium text-emerald-900">
                  Оцінка ({conv.level})
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-center">
                <div className="font-mono text-2xl font-bold text-[#1D4ED8] tabular-nums">
                  {totalRaw} / 36
                </div>
                <div className="mt-0.5 text-xs text-slate-600">Сирі бали ({pct}%)</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-center">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {gr1} / 12
                </div>
                <div className="mt-0.5 text-xs text-slate-600">ГР1: Час і простір</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-center">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {gr2} / 12
                </div>
                <div className="mt-0.5 text-xs text-slate-600">ГР2: Джерела</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-center">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {gr3} / 12
                </div>
                <div className="mt-0.5 text-xs text-slate-600">ГР3: Громадянськість</div>
              </div>
            </div>

            {/* Diagnostic Profile Bars (ГР1-ГР3) */}
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50/60 p-4 print-avoid-break">
              <h3 className="text-xs font-semibold text-slate-900 font-sans mb-3">
                Діагностичний профіль для зворотного зв’язку (ГР1–ГР3)
              </h3>
              <div className="space-y-3">
                {[
                  { code: 'ГР1', label: 'Історичний час, простір і взаємозв’язки', score: gr1, barClass: 'bg-[#1D4ED8]' },
                  { code: 'ГР2', label: 'Робота з джерелами та критичне мислення', score: gr2, barClass: 'bg-teal-600' },
                  { code: 'ГР3', label: 'Громадянська позиція та культура дослідження', score: gr3, barClass: 'bg-amber-600' },
                ].map((item) => {
                  const widthPct = Math.round((item.score / 12) * 100);
                  return (
                    <div key={item.code}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-800">
                          <strong className="font-mono">{item.code}</strong> · {item.label}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {item.score} / 12 ({widthPct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div className={`h-full rounded-full ${item.barClass}`} style={{ width: `${widthPct}%` }} />
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600">{getFeedbackTip(item.code, item.score)}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 1. Auto-graded table */}
            <div className="mt-6">
              <h3 className="text-base font-semibold text-slate-900 font-sans mb-3">
                1. Деталізація автоматично перевірених завдань (макс. 24 б.)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                      <th className="px-3 py-2">№</th>
                      <th className="px-3 py-2">ГР</th>
                      <th className="px-3 py-2">Відповідь екстерна</th>
                      <th className="px-3 py-2">Еталон</th>
                      <th className="px-3 py-2 text-right">Бали</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auto?.rows.map((r) => {
                      const isFull = r.pts === r.max;
                      const isPart = r.pts > 0 && r.pts < r.max;
                      return (
                        <tr key={r.id}>
                          <td className="px-3 py-2 font-mono font-semibold text-slate-900 whitespace-nowrap">{r.id}</td>
                          <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{r.gr}</td>
                          <td className="px-3 py-2 text-slate-900">{r.got}</td>
                          <td className="px-3 py-2 text-slate-600">{r.key}</td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                isFull
                                  ? 'text-emerald-700'
                                  : isPart
                                  ? 'text-amber-700'
                                  : 'text-red-700'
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

          {/* 2. Open Grading Rubrics */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 print-card">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-slate-900 font-sans">
                2. Комісійна перевірка відкритих завдань за рубриками (макс. 12 б.)
              </h3>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                Нараховано за відкриту частину: {openQ8 + openQ11 + openQ12} / 12 б.
              </span>
            </div>

            <div className="space-y-6">
              {OPEN_RUBRICS.map((item) => (
                <div
                  key={item.id}
                  className="border-b border-slate-200 pb-6 last:border-b-0 last:pb-0 print-avoid-break"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900 font-sans">
                      {item.title} · {item.gr}
                    </h4>
                    <span className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">
                      {openPtsMap[item.id]} / 4 б.
                    </span>
                  </div>

                  <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 whitespace-pre-wrap">
                    {submission.answers[item.id]?.trim() || '(Відповідь не надано)'}
                  </div>

                  <p className="mt-2 text-xs text-slate-600 leading-relaxed no-print">
                    <strong className="text-slate-800">Еталонний орієнтир:</strong> {item.model}
                  </p>

                  <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/60 p-4">
                    <p className="text-xs font-semibold text-amber-900 mb-2">
                      Критерії нарахування балів (відмітьте виконані індикатори):
                    </p>
                    <div className="space-y-2">
                      {item.criteria.map((crit) => {
                        const isChecked = rubricMarks[item.id][crit.key];
                        return (
                          <label
                            key={crit.key}
                            className="flex min-h-[36px] cursor-pointer items-start gap-2.5 text-sm text-slate-800"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => onToggleRubric(item.id, crit.key, e.target.checked)}
                              className="mt-0.5 h-4 w-4 rounded border-amber-400 text-[#1D4ED8] focus:ring-[#1D4ED8]"
                            />
                            <span>{crit.text}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Commission Decision & Signatures (Ready for Print) */}
          <section className="rounded-xl border border-slate-300 bg-white p-6 print-card print-avoid-break">
            <h3 className="text-base font-semibold text-slate-900 font-sans">
              3. Рішення атестаційної комісії
            </h3>
            <p className="mt-2 text-sm text-slate-800 leading-relaxed">
              За результатами семестрової діагностичної роботи з інтегрованого курсу «Вступ до історії України та громадянської освіти» (Розділи І–ІІ, І семестр 2026/2027 н.р.) виставити до журналу єдину семестрову оцінку{' '}
              <strong className="font-mono text-base text-slate-950">{conv.grade} балів</strong> (
              <strong className="text-slate-950">{conv.level.toLowerCase()}</strong> рівень навчальних досягнень;{' '}
              <span className="font-mono tabular-nums">{totalRaw}</span> із 36 сирих балів,{' '}
              <span className="font-mono tabular-nums">{pct}%</span>).
            </p>
            <p className="mt-1.5 text-xs text-slate-600">{conv.descriptor}</p>

            <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-slate-200 pt-5 text-sm text-slate-800 sm:grid-cols-2">
              <div>Голова комісії: _______________________ / _________________ /</div>
              <div>Член комісії (вчитель): ________________ / _________________ /</div>
              <div>Член комісії: ________________________ / _________________ /</div>
              <div>Дата засідання: «____» _____________________ 202__ р.</div>
            </div>
            <p className="mt-5 border-t border-slate-200/80 pt-3 text-[11px] leading-relaxed text-slate-500">
              {LICENSE_INFO.protocolNotice}
            </p>
          </section>
        </div>
      )}
    </div>
  );
};

export { createEmptyRubricMarks };
