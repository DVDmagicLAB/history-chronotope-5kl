import React, { useState } from 'react';
import { Layers, AlertTriangle, CheckCircle2, Compass, Clock } from 'lucide-react';

// ============================================================================
// 1. Інтерактивна стратиграфія «Культурний шар» (Розділ І, § 5)
// ============================================================================
interface StrataLayer {
  id: string;
  depthLabel: string;
  title: string;
  period: string;
  swatchClass: string;
  finds: string;
  explanation: string;
}

const STRATA_LAYERS: StrataLayer[] = [
  {
    id: 'modern',
    depthLabel: '0,0 – 0,4 м',
    title: 'Сучасний шар ґрунту',
    period: 'ХХ – ХХІ ст.',
    swatchClass: 'bg-slate-200 border-slate-400 text-slate-900 dark:bg-slate-700 dark:border-slate-500 dark:text-slate-100',
    finds: 'Сучасні речі, уламки цегли, монети останніх десятиліть.',
    explanation: 'Найвищий шар формується останнім, тому містить наймолодші предмети.',
  },
  {
    id: 'cossack',
    depthLabel: '0,4 – 1,1 м',
    title: 'Козацька доба',
    period: 'XVI – XVIII ст.',
    swatchClass: 'bg-stone-300 border-stone-500 text-stone-900 dark:bg-stone-700 dark:border-stone-500 dark:text-stone-100',
    finds: 'Глиняні люльки, козацька зброя, монети XVII ст., фрагменти кахлів.',
    explanation: 'Цей горизонт відповідає часу створення «Генеральної карти України» Г. де Боплана (XVII ст.).',
  },
  {
    id: 'kyivan',
    depthLabel: '1,1 – 2,0 м',
    title: 'Доба Русі-України',
    period: 'IX – XIII ст.',
    swatchClass: 'bg-indigo-100 border-indigo-400 text-indigo-950 dark:bg-indigo-950/70 dark:border-indigo-500/60 dark:text-indigo-200',
    finds: 'Скляні браслети, срібники, князівські свинцеві печатки, залізні ключі.',
    explanation: 'Поруч із писемними літописами речові знахідки дозволяють точно відтворити побут середньовічних міст.',
  },
  {
    id: 'trypillia',
    depthLabel: '2,0 – 3,2 м',
    title: 'Трипільська культура',
    period: '3900 – 2700 рр. до н.е.',
    swatchClass: 'bg-amber-200 border-amber-600 text-amber-950 dark:bg-[#E0A83B]/25 dark:border-[#E0A83B] dark:text-[#FDE68A]',
    finds: 'Розписний глиняний посуд зі спіральним орнаментом, глиняні фігурки, крем’яні серпи.',
    explanation: 'Відкрита В. Хвойкою наприкінці ХІХ ст. Трипільці не мали писемності, тому культурний шар — єдине джерело датування.',
  },
  {
    id: 'bedrock',
    depthLabel: 'нижче 3,2 м',
    title: 'Материк (природний ґрунт)',
    period: 'Без слідів людини',
    swatchClass: 'bg-slate-100 border-slate-300 text-slate-600 dark:bg-[#0E1116] dark:border-[#2B3440] dark:text-slate-400',
    finds: 'Чистий природний пісок або глина без решток діяльності людини.',
    explanation: 'Слугує нижньою межею археологічного розкопу: глибше культурного шару вже немає.',
  },
];

export const CulturalLayerDiagram: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('trypillia');
  const [disturbed, setDisturbed] = useState<boolean>(false);

  const activeLayer = STRATA_LAYERS.find((l) => l.id === selectedId) ?? STRATA_LAYERS[3];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D]/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#2B3440] pb-3.5">
        <div>
          <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-teal-300">
            Інтерактивна схема · § 5
          </p>
          <h4 className="mt-0.5 font-display text-base sm:text-lg font-semibold text-slate-950 dark:text-[#F3F4F6]">
            Стратиграфія культурного шару: що глибше — то давніше
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setDisturbed((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            disturbed
              ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/60'
              : 'border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#161B22] text-slate-700 dark:text-slate-200 hover:border-amber-500 dark:hover:border-[#E0A83B]'
          }`}
        >
          {disturbed ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Повернути науковий розкоп</span>
            </>
          ) : (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-[#E0A83B]" aria-hidden="true" />
              <span>Симулювати «чорну археологію»</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="space-y-2" role="listbox" aria-label="Шари археологічного розкопу">
            {STRATA_LAYERS.map((layer, index) => {
              const isSelected = layer.id === selectedId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(layer.id)}
                  className={`relative flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left transition-all ${
                    disturbed && index < 4
                      ? 'border-dashed border-red-300 dark:border-red-700/80 bg-red-50/50 dark:bg-red-950/20 opacity-90'
                      : isSelected
                        ? 'border-emerald-600 dark:border-[#E0A83B] bg-white dark:bg-[#161B22] ring-2 ring-emerald-600/15 dark:ring-[#E0A83B]/20'
                        : 'border-slate-200 dark:border-[#2B3440] bg-white/90 dark:bg-[#161B22]/80 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-7 w-7 shrink-0 rounded-lg border flex items-center justify-center font-mono text-xs font-bold tabular-nums ${
                        disturbed && index < 4
                          ? 'bg-red-100 border-red-300 text-red-800 dark:bg-red-950 dark:border-red-700 dark:text-red-300'
                          : layer.swatchClass
                      }`}
                    >
                      {disturbed && index < 4 ? '?' : index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-[#F3F4F6] truncate">
                        {layer.title}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-[#9CA3AF] tabular-nums">
                        {disturbed && index < 4 ? 'Шари перемішані — контекст втрачено' : layer.period}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-[#9CA3AF] tabular-nums shrink-0">
                    {layer.depthLabel}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11px] text-slate-500 dark:text-[#9CA3AF]">
            Натисни на будь-який шар, щоб дослідити його вік і типові знахідки.
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-5">
          {disturbed ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold">Наслідки грабіжницьких розкопок</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Коли «чорні археологи» викопують річ без фіксації глибини та сусідніх предметів, культурний шар руйнується назавжди.
              </p>
              <div className="rounded-xl border border-red-200 dark:border-red-800/70 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-900 dark:text-red-200 leading-relaxed">
                <strong>Втрата наукової цінності:</strong> окрема монета чи уламок посуду поза шаром втрачає зв’язок із добою — історики вже не можуть точно датувати поселення.
              </div>
              <p className="text-xs text-slate-600 dark:text-[#9CA3AF]">
                Правильна дія при знахідці: не викопувати річ, а повідомити музей, археологів або місцеву владу.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 dark:border-[#2B3440] pb-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-teal-300">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{activeLayer.depthLabel}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-slate-700 dark:text-[#E0A83B] tabular-nums">
                  {activeLayer.period}
                </span>
              </div>
              <h5 className="font-display text-base sm:text-lg font-semibold text-slate-950 dark:text-[#F3F4F6]">
                {activeLayer.title}
              </h5>
              <div className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed space-y-2.5">
                <p>
                  <strong className="text-slate-950 dark:text-[#F3F4F6]">Типові знахідки:</strong> {activeLayer.finds}
                </p>
                <p>
                  <strong className="text-slate-950 dark:text-[#F3F4F6]">Значення для історика:</strong> {activeLayer.explanation}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. Інтерактивна схема «Науки-помічниці історії» (Розділ І, § 4)
// ============================================================================
interface AuxScience {
  id: string;
  name: string;
  focus: string;
  examExample: string;
  hint: string;
}

const AUX_SCIENCES: AuxScience[] = [
  {
    id: 'numismatics',
    name: 'Нумізматика',
    focus: 'Давні монети, металеві гроші та медалі',
    examExample: 'Срібники Володимира Великого, римські денарії, знайдені на теренах України.',
    hint: 'Не плутай із боністикою: нумізматика — метал (монети), а боністика — паперові гроші.',
  },
  {
    id: 'heraldry',
    name: 'Геральдика',
    focus: 'Герби держав, міст, земель і шляхетських родів',
    examExample: 'Тризуб як Державний Герб України, герб Києва із зображенням Архистратига Михаїла.',
    hint: 'Ключовий орієнтир: герби та символічні кольори на щиті.',
  },
  {
    id: 'sphragistics',
    name: 'Сфрагістика',
    focus: 'Стародавні печатки, відбитки на воску та металі',
    examExample: 'Свинцеві вислі печатки руських князів, якими скріплювали грамоти й угоди.',
    hint: 'Печатка підтверджувала справжність документа — саме її досліджує сфрагістика.',
  },
  {
    id: 'bonistics',
    name: 'Боністика',
    focus: 'Паперові грошові знаки та банкноти',
    examExample: 'Перші українські карбованці й гривні доби Української революції (1917–1921 рр.).',
    hint: 'Доповнює нумізматику, вивчаючи саме паперові гроші (бони).',
  },
  {
    id: 'chronology',
    name: 'Хронологія',
    focus: 'Вимірювання історичного часу, календарі та ери',
    examExample: 'Переведення дат у століття, порівняння подій до н.е. та н.е., григоріанський календар.',
    hint: '«Хронос» у перекладі з грецької означає «час».',
  },
];

export const AuxiliarySciencesExplorer: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('numismatics');
  const current = AUX_SCIENCES.find((s) => s.id === selectedId) ?? AUX_SCIENCES[0];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D]/70 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 dark:border-[#2B3440] pb-3.5">
        <div>
          <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-teal-300">
            Інтерактивний довідник · § 4
          </p>
          <h4 className="mt-0.5 font-display text-base sm:text-lg font-semibold text-slate-950 dark:text-[#F3F4F6]">
            Науки-помічниці історії: обери дисципліну
          </h4>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-[#9CA3AF]">5 дисциплін</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Допоміжні історичні дисципліни">
        {AUX_SCIENCES.map((sci) => {
          const active = sci.id === selectedId;
          return (
            <button
              key={sci.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(sci.id)}
              className={`min-h-[40px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white dark:border-[#E0A83B] dark:bg-[#E0A83B] dark:text-[#0E1116]'
                  : 'border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] text-slate-700 dark:text-slate-200 hover:border-emerald-400 dark:hover:border-[#E0A83B]/70'
              }`}
            >
              {sci.name}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-5 sm:grid-cols-3">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-[#9CA3AF]">Що вивчає</p>
          <p className="mt-1.5 text-sm font-semibold text-slate-950 dark:text-[#F3F4F6]">{current.focus}</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-[#9CA3AF]">Історичний приклад</p>
          <p className="mt-1.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
            {current.examExample}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-emerald-700 dark:text-[#E0A83B]">Підказка до тесту</p>
          <p className="mt-1.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
            {current.hint}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. Інтерактивна «Лінія часу, століття та пастка нульового року» (Розділ ІІ, § 8–11)
// ============================================================================
interface TimelinePreset {
  id: string;
  year: number;
  era: 'bce' | 'ce';
  label: string;
  century: string;
  half: string;
  event: string;
  posPct: number;
}

const TIMELINE_PRESETS: TimelinePreset[] = [
  {
    id: 'rome',
    year: 753,
    era: 'bce',
    label: '753 р. до н.е.',
    century: 'VIII ст. до н.е.',
    half: 'Перша половина до н.е. (зворотний відлік: 800–751)',
    event: 'Традиційна дата заснування Рима',
    posPct: 10,
  },
  {
    id: 'herodotus',
    year: 484,
    era: 'bce',
    label: '484 р. до н.е.',
    century: 'V ст. до н.е.',
    half: 'Перша половина до н.е. (500–451)',
    event: 'Народження Геродота — «батька історії»',
    posPct: 26,
  },
  {
    id: 'ptolemy',
    year: 150,
    era: 'ce',
    label: 'бл. 150 р. н.е.',
    century: 'II ст. н.е.',
    half: 'Перша половина (101–150)',
    event: 'Карта світу Клавдія Птолемея',
    posPct: 58,
  },
  {
    id: 'fallrome',
    year: 476,
    era: 'ce',
    label: '476 р. н.е.',
    century: 'V ст. н.е.',
    half: 'Друга половина (451–500)',
    event: 'Падіння Західної Римської імперії (межа Античності й Середньовіччя)',
    posPct: 68,
  },
  {
    id: 'gregorian',
    year: 1582,
    era: 'ce',
    label: '1582 р.',
    century: 'XVI ст.',
    half: 'Друга половина (1551–1600)',
    event: 'Запровадження григоріанського календаря Папою Григорієм XIII',
    posPct: 82,
  },
  {
    id: 'y1700',
    year: 1700,
    era: 'ce',
    label: '1700 р.',
    century: 'XVII ст.',
    half: 'Друга половина (останній рік XVII ст.!)',
    event: 'Межовий рік: століття закінчується на ..00',
    posPct: 93,
  },
];

export const ChronologyVisualDiagram: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('gregorian');
  const [bceSample, setBceSample] = useState<number>(484);
  const [ceSample, setCeSample] = useState<number>(2026);

  const selected = TIMELINE_PRESETS.find((p) => p.id === activeId) ?? TIMELINE_PRESETS[4];
  const distanceNoZero = bceSample + ceSample - 1;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D]/70 p-5 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 dark:border-[#2B3440] pb-3.5">
        <div>
          <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
            Інтерактивна шкала часу · § 8–11
          </p>
          <h4 className="mt-0.5 font-display text-base sm:text-lg font-semibold text-slate-950 dark:text-[#F3F4F6]">
            Зворотний відлік до н.е., межа ер і правило століть
          </h4>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-[#9CA3AF]">
          Між 1 до н.е. та 1 н.е. немає 0-го року
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-[#9CA3AF] mb-2">
          <span>← До н.е. (числа зменшуються)</span>
          <span className="text-[#4338CA] dark:text-[#E0A83B]">Межа ер (немає 0)</span>
          <span>Наша ера (числа зростають) →</span>
        </div>

        <div className="relative py-5">
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#2B3440] relative">
            <div className="absolute inset-y-0 left-0 w-[47%] rounded-l-full bg-amber-400/90 dark:bg-[#E0A83B]/80" />
            <div className="absolute inset-y-0 left-[47%] right-0 rounded-r-full bg-[#4338CA]/80 dark:bg-teal-400/75" />
            <div
              className="absolute top-1/2 left-[47%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              aria-hidden="true"
            >
              <div className="h-5 w-0.5 bg-slate-900 dark:bg-[#F3F4F6]" />
              <span className="mt-1 whitespace-nowrap font-mono text-[10px] font-bold text-slate-800 dark:text-[#F3F4F6]">
                1 до н.е. | 1 н.е.
              </span>
            </div>
          </div>

          {TIMELINE_PRESETS.map((pt) => {
            const isSelected = pt.id === activeId;
            return (
              <button
                key={pt.id}
                type="button"
                onClick={() => setActiveId(pt.id)}
                style={{ left: `${pt.posPct}%` }}
                className={`absolute top-5 -translate-x-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 transition-transform ${
                  isSelected
                    ? 'scale-125 border-[#4338CA] dark:border-[#E0A83B] bg-white dark:bg-[#0E1116] ring-4 ring-[#4338CA]/20 dark:ring-[#E0A83B]/25 z-10'
                    : pt.era === 'bce'
                      ? 'border-amber-700 dark:border-[#E0A83B] bg-amber-100 dark:bg-amber-950 hover:scale-110'
                      : 'border-[#4338CA] dark:border-teal-400 bg-indigo-100 dark:bg-teal-950 hover:scale-110'
                }`}
                aria-label={`${pt.label}: ${pt.event}`}
                title={`${pt.label} — ${pt.event}`}
              />
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {TIMELINE_PRESETS.map((pt) => (
            <button
              key={pt.id}
              type="button"
              onClick={() => setActiveId(pt.id)}
              className={`min-h-[34px] rounded-lg border px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                pt.id === activeId
                  ? 'border-[#4338CA] bg-[#EEF2FF] text-[#4338CA] font-semibold dark:border-[#E0A83B] dark:bg-[#E0A83B]/15 dark:text-[#E0A83B]'
                  : 'border-slate-200 dark:border-[#2B3440] bg-slate-50 dark:bg-[#1C232D] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500'
              }`}
            >
              {pt.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 dark:border-[#2B3440] pt-4 sm:grid-cols-3 text-xs">
          <div>
            <span className="text-slate-500 dark:text-[#9CA3AF]">Обрана дата:</span>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
              {selected.label}
            </div>
            <div className="mt-0.5 text-slate-600 dark:text-slate-300">{selected.event}</div>
          </div>
          <div>
            <span className="text-slate-500 dark:text-[#9CA3AF]">Століття:</span>
            <div className="mt-0.5 font-mono text-sm font-bold text-[#4338CA] dark:text-[#E0A83B]">
              {selected.century}
            </div>
          </div>
          <div>
            <span className="text-slate-500 dark:text-[#9CA3AF]">Половина століття:</span>
            <div className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">{selected.half}</div>
          </div>
        </div>
      </div>

      {/* Zero-Year Trap Interactive Verifier */}
      <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-[#F3F4F6]">
            <Clock className="h-4 w-4 text-[#4338CA] dark:text-[#E0A83B]" aria-hidden="true" />
            <span>Тренажер формули через межу ер («пастка нульового року»)</span>
          </div>
          <span className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
            (до н.е.) + (н.е.) − 1
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3 items-end">
          <div>
            <label htmlFor="theory-bce-input" className="block text-[11px] font-medium text-slate-600 dark:text-[#9CA3AF] mb-1">
              Рік до н.е.
            </label>
            <input
              id="theory-bce-input"
              type="number"
              min={1}
              max={5000}
              value={bceSample}
              onChange={(e) => setBceSample(Math.max(1, Math.min(5000, Number(e.target.value) || 1)))}
              className="w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-3 py-1.5 font-mono text-sm text-slate-900 dark:text-[#F3F4F6] tabular-nums focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="theory-ce-input" className="block text-[11px] font-medium text-slate-600 dark:text-[#9CA3AF] mb-1">
              Рік н.е.
            </label>
            <input
              id="theory-ce-input"
              type="number"
              min={1}
              max={2100}
              value={ceSample}
              onChange={(e) => setCeSample(Math.max(1, Math.min(2100, Number(e.target.value) || 1)))}
              className="w-full min-h-[40px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-3 py-1.5 font-mono text-sm text-slate-900 dark:text-[#F3F4F6] tabular-nums focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none"
            />
          </div>
          <div className="rounded-xl border border-indigo-200 dark:border-[#E0A83B]/40 bg-[#EEF2FF] dark:bg-[#E0A83B]/10 px-3.5 py-2 text-center">
            <div className="text-[11px] text-slate-600 dark:text-[#B5BEC9]">Відстань між подіями</div>
            <div className="font-mono text-base font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
              {bceSample} + {ceSample} − 1 = {distanceNoZero} р.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. Компонент безпечного відображення ілюстрації (Zero-Broken-Image Policy)
// ============================================================================
interface ArchivalIllustrationProps {
  src: string;
  alt: string;
  caption: string;
  figureNumber: string;
  aspectClass?: string;
}

export const ArchivalIllustration: React.FC<ArchivalIllustrationProps> = ({
  src,
  alt,
  caption,
  figureNumber,
  aspectClass = 'aspect-[16/9]',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="overflow-hidden rounded-xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22]">
      <div className={`relative w-full overflow-hidden bg-slate-100 dark:bg-[#0E1116] ${aspectClass}`}>
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#161B22] dark:to-[#1C232D] p-6 text-center text-slate-600 dark:text-slate-300">
            <Compass className="h-8 w-8 text-slate-400 dark:text-[#E0A83B]" aria-hidden="true" />
            <p className="mt-2 font-display text-sm font-semibold text-slate-800 dark:text-[#F3F4F6]">
              {figureNumber}
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-[#9CA3AF]">{alt}</p>
          </div>
        )}
      </div>
      <figcaption className="border-t border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D]/80 px-4 py-2.5 text-xs text-slate-600 dark:text-[#B5BEC9]">
        <strong className="font-mono font-semibold text-slate-900 dark:text-[#E0A83B] mr-1.5">
          {figureNumber}
        </strong>
        {caption}
      </figcaption>
    </figure>
  );
};
