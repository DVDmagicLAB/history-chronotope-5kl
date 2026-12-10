import React, { useState } from 'react';
import { Lock, Unlock, ShieldCheck, BookOpen } from 'lucide-react';
import {
  SPECIFICATION_ROWS,
  CONVERSION_SCALE,
  GRADING_RULES,
  AUTO_KEYS_REFERENCE,
  OPEN_RUBRICS,
  rawTo12,
} from '../data/diagnosticData';

interface MethodologyViewProps {
  isTeacherUnlocked: boolean;
  onRequestUnlock: () => void;
}

type MethodTab = 'normative' | 'spec' | 'scale' | 'keys';

export const MethodologyView: React.FC<MethodologyViewProps> = ({
  isTeacherUnlocked,
  onRequestUnlock,
}) => {
  const [activeTab, setActiveTab] = useState<MethodTab>('normative');
  const [simRawScore, setSimRawScore] = useState<number>(29);

  const simResult = rawTo12(simRawScore);
  const simPct = Math.round((simRawScore / 36) * 1000) / 10;

  return (
    <div className="space-y-6">
      {/* Header & Sub-Navigation */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              І семестр 2026/2027 н.р. · Підручник І. Я. Щупака, О. В. Бурлаки, І. О. Піскарьової, А. Л. Посунька (2022)
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">
              Методичний комплект і критерії оцінювання
            </h1>
          </div>
          <span className="font-mono text-xs text-slate-600">
            Накази МОН № 722 · № 1427 · № 1213
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'normative', label: 'Нормативна база та регламент' },
              { id: 'spec', label: 'Специфікація та 6 правил' },
              { id: 'scale', label: 'Шкала 36 → 12 балів' },
              { id: 'keys', label: 'Еталонні ключі та зразки' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-[#1D4ED8] shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: Нормативна база */}
      {activeTab === 'normative' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-900">
              <BookOpen className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
              <h2 className="text-lg font-semibold">Нормативно-методичні засади оцінювання екстернів (2026/2027 н.р.)</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="font-mono text-xs font-semibold text-[#1D4ED8]">Наказ МОН № 1213 (05.09.2025)</p>
                <h3 className="mt-1 text-sm font-semibold text-slate-900 font-sans">Положення про екстернат</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Чинний із 28.10.2025. Заклад може проводити семестрове оцінювання рішенням атестаційної комісії із фіксацією в протоколі та журналі. Діє захисна норма щодо непереведення на очну форму для учнів за кордоном, на ТОТ або за станом здоров’я.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="font-mono text-xs font-semibold text-[#1D4ED8]">Накази МОН № 722 та № 1427 (2026)</p>
                <h3 className="mt-1 text-sm font-semibold text-slate-900 font-sans">Єдина оцінка й каркас ГР1–ГР3</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Із 1 вересня 2026 р. скасовано обов’язкові окремі стовпці й індекси ГР у журналі: виставляється одна загальна семестрова оцінка за 12-бальною шкалою. Водночас ГР1, ГР2 і ГР3 залишаються дидактичним каркасом для діагностичного профілю.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <p className="font-mono text-xs font-semibold text-[#1D4ED8]">Статус роботи та адаптації ООП</p>
                <h3 className="mt-1 text-sm font-semibold text-slate-900 font-sans">Підсумкова функція й інклюзія</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  На відміну від вхідної формувальної діагностики, семестрова діагностична робота для екстерна виконує функцію підсумкової. Для учнів з ООП застосовуються адаптації за ІПР (зняття таймера, усна бесіда замість мініесе).
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 text-sm text-slate-700 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 font-sans">Практичні застереження перед упровадженням</h3>
              <p>
                <strong className="text-slate-900">1. Відповідність підручнику:</strong> Якщо заклад працює за іншим підручником 5 класу (наприклад, Т. Бакки чи В. Власова), окремі фактологічні приклади (параметри карти Г. де Боплана або Межиріцької карти) варто звірити з робочою програмою школи, хоча очікувані результати залишаються спільними.
              </p>
              <p>
                <strong className="text-slate-900">2. Приватність і верифікація самостійності:</strong> Застосунок працює повністю локально без передачі даних дитини на сторонні сервери. PIN-код комісії виконує роль організаційного розмежування інтерфейсу, а самостійність виконання комісія верифікує через аналіз відкритих завдань № 8, 11, 12 та, за потреби, коротке усне уточнення.
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Покроковий регламент проведення оцінювання</h2>
            <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  step: '01',
                  title: 'Підготовка та публікація',
                  body: 'Змініть за потреби PIN-код у режимі комісії, вивантажте автономний файл diagnostic_5kl_externat.html або надайте посилання на вебзастосунок у Google Classroom / Microsoft Teams.',
                },
                {
                  step: '02',
                  title: 'Виконання роботи екстерном',
                  body: 'Учень заповнює картку ідентифікації та виконує 12 завдань (для ООП активується опція «Без таймера»). Відповіді автозберігаються в браузері. Після завершення учень завантажує JSON і надсилає вчителю.',
                },
                {
                  step: '03',
                  title: 'Комісійна перевірка та верифікація',
                  body: 'Учитель входить у режим комісії за PIN-кодом, завантажує JSON учня, перевіряє цілісність контрольної суми та відмічає виконані індикатори у трьох рубриках (№ 8, 11, 12).',
                },
                {
                  step: '04',
                  title: 'Документація та зворотний зв’язок',
                  body: 'Комісія друкує або зберігає PDF-протокол із підписами, вносить єдину 12-бальну оцінку до журналу (наказ № 1427) та передає батькам діагностичний профіль за ГР1–ГР3.',
                },
              ].map((item) => (
                <li key={item.step} className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                  <span className="font-mono text-xs font-semibold text-[#1D4ED8]">{item.step}.</span>
                  <h3 className="mt-0.5 text-sm font-semibold text-slate-900 font-sans">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.body}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      {/* TAB 2: Специфікація та 6 правил */}
      {activeTab === 'spec' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Специфікація семестрової діагностичної роботи</h2>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                ГР1: 12 · ГР2: 12 · ГР3: 12 · Разом: 36 б.
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                    <th className="px-3 py-2.5">№</th>
                    <th className="px-3 py-2.5">Блок / ГР</th>
                    <th className="px-3 py-2.5">Розділ і параграфи</th>
                    <th className="px-3 py-2.5">Тип завдання</th>
                    <th className="px-3 py-2.5">Форма перевірки</th>
                    <th className="px-3 py-2.5 text-right">Макс. бал</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SPECIFICATION_ROWS.map((r) => (
                    <tr key={r.num} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2.5 font-mono font-semibold text-slate-900 tabular-nums">{r.num}</td>
                      <td className="px-3 py-2.5 text-slate-700 whitespace-nowrap">{r.block}</td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{r.section}</td>
                      <td className="px-3 py-2.5 text-slate-900">{r.type}</td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{r.mode}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">{r.max}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold text-slate-900">
                    <td className="px-3 py-2.5" colSpan={2}>Разом</td>
                    <td className="px-3 py-2.5 text-xs font-normal text-slate-600">Розділ І: 18 · ІІ: 14 · І+ІІ: 4</td>
                    <td className="px-3 py-2.5 text-xs font-normal text-slate-600">9 структурованих + 3 відкритих</td>
                    <td className="px-3 py-2.5 text-xs font-mono text-slate-700">24 авто / 12 ручна</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#1D4ED8]">36</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Шість регламентних правил оцінювання</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {GRADING_RULES.map((rule, idx) => (
                <div key={rule.title} className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                  <h3 className="text-sm font-semibold text-slate-900 font-sans">
                    <span className="font-mono text-[#1D4ED8] mr-1.5">0{idx + 1}.</span>
                    {rule.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{rule.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Шкала 36 -> 12 балів */}
      {activeTab === 'scale' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Інтерактивний конвертер 36 → 12 балів</h2>
              <span className="font-mono text-xs text-slate-600">
                G = max(1, ⌊(S / 36) · 12 + 0,5⌋)
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label htmlFor="raw-score-slider" className="text-sm font-medium text-slate-800">
                  Набрані сирі бали (S):{' '}
                  <strong className="font-mono text-base text-[#1D4ED8] tabular-nums">{simRawScore} / 36</strong>
                </label>
                <span className="font-mono text-xs text-slate-600 tabular-nums">
                  Виконання: {simPct}%
                </span>
              </div>
              <input
                id="raw-score-slider"
                type="range"
                min={0}
                max={36}
                step={1}
                value={simRawScore}
                onChange={(e) => setSimRawScore(Number(e.target.value))}
                className="w-full accent-[#1D4ED8] cursor-pointer"
              />
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4 border-t border-slate-200 pt-4">
                <div>
                  <span className="text-xs text-slate-500">Підсумкова 12-бальна оцінка</span>
                  <div className="font-mono text-3xl font-bold text-emerald-700 tabular-nums">
                    {simResult.grade} балів{' '}
                    <span className="text-base font-sans font-semibold text-slate-700">
                      ({simResult.level} рівень)
                    </span>
                  </div>
                </div>
                <p className="max-w-xl text-xs sm:text-sm text-slate-600">{simResult.descriptor}</p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Повна таблиця відповідності та дескриптори компетентностей
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                    <th className="px-3 py-2.5">Рівень</th>
                    <th className="px-3 py-2.5 text-center">Оцінка</th>
                    <th className="px-3 py-2.5 text-center">Сирі бали</th>
                    <th className="px-3 py-2.5 text-center">%</th>
                    <th className="px-3 py-2.5">Узагальнений дескриптор компетентностей</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CONVERSION_SCALE.map((row) => (
                    <tr
                      key={row.grade}
                      className={simResult.grade === row.grade ? 'bg-[#EFF6FF]/80' : 'hover:bg-slate-50/70'}
                    >
                      <td className="px-3 py-2.5 text-xs font-medium text-slate-700 whitespace-nowrap">{row.level}</td>
                      <td className="px-3 py-2.5 text-center font-mono font-bold text-slate-900 tabular-nums">{row.grade}</td>
                      <td className="px-3 py-2.5 text-center font-mono text-slate-700 tabular-nums">{row.range}</td>
                      <td className="px-3 py-2.5 text-center font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">{row.pct}</td>
                      <td className="px-3 py-2.5 text-xs sm:text-sm text-slate-700">{row.descriptor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Еталонні ключі (PIN-protected) */}
      {activeTab === 'keys' && (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          {!isTeacherUnlocked ? (
            <div className="py-10 text-center max-w-md mx-auto">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">
                Еталонні ключі та зразки відповідей захищено PIN-кодом
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Щоб учні випадково не бачили правильні відповіді під час виконання роботи, перегляд ключів доступний після підтвердження ролі вчителя / члена комісії.
              </p>
              <button
                type="button"
                onClick={onRequestUnlock}
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
              >
                <Unlock className="h-4 w-4" aria-hidden="true" />
                <span>Відкрити ключі за PIN-кодом комісії</span>
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="text-lg font-semibold text-slate-900">
                    1. Ключі до автоматично перевірюваних завдань (24 бали)
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Доступ комісії підтверджено</span>
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                        <th className="px-3 py-2.5">Завдання</th>
                        <th className="px-3 py-2.5 text-center">Бал</th>
                        <th className="px-3 py-2.5">Еталонна відповідь</th>
                        <th className="px-3 py-2.5">Методичне обґрунтування</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {AUTO_KEYS_REFERENCE.map((item) => (
                        <tr key={item.task} className="hover:bg-slate-50/70">
                          <td className="px-3 py-2.5 font-mono font-semibold text-slate-900 whitespace-nowrap">{item.task}</td>
                          <td className="px-3 py-2.5 text-center font-mono text-slate-700 tabular-nums">{item.max}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-900">{item.key}</td>
                          <td className="px-3 py-2.5 text-xs sm:text-sm text-slate-600">{item.rationale}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">
                  2. Еталонні зразки відкритих відповідей (12 балів)
                </h2>
                <div className="space-y-4">
                  {OPEN_RUBRICS.map((rubric) => (
                    <div key={rubric.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 font-sans">{rubric.title}</h3>
                        <span className="font-mono text-xs text-slate-500">4 бали · {rubric.gr}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-800 leading-relaxed">{rubric.model}</p>
                      <p className="mt-2 text-xs text-slate-600">{rubric.acceptableRange}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
