import React, { useState } from 'react';
import { ArrowLeftRight, Calendar, Compass, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  TIMELINE_EVENTS,
  TimelineEvent,
  getCenturyInfo,
  calculateYearDistance,
} from '../data/diagnosticData';

// Maps a historical year to a visual percentage position [6..94] on the axis
// with clear visual spacing on both sides of the BCE/CE boundary (at 34%).
function yearToAxisPercent(year: number, era: 'BCE' | 'CE'): number {
  const boundaryX = 34;
  if (era === 'BCE') {
    const clamped = Math.min(1000, Math.max(1, year));
    // 1000 BCE -> 6%, 1 BCE -> 33.5%
    return boundaryX - 0.5 - (clamped / 1000) * (boundaryX - 6.5);
  }
  const clamped = Math.min(2100, Math.max(1, year));
  // 1 CE -> 34.5%, 2100 CE -> 94%
  return boundaryX + 0.5 + (clamped / 2100) * (94 - (boundaryX + 0.5));
}

export const TimelineExplorerView: React.FC = () => {
  const [dateA, setDateA] = useState<{ year: number; era: 'BCE' | 'CE'; label: string }>({
    year: 753,
    era: 'BCE',
    label: 'Заснування Рима',
  });
  const [dateB, setDateB] = useState<{ year: number; era: 'BCE' | 'CE'; label: string }>({
    year: 2026,
    era: 'CE',
    label: 'Опорний 2026 рік',
  });
  const [activeSlot, setActiveSlot] = useState<'A' | 'B'>('A');
  const [selectedEventId, setSelectedEventId] = useState<string>('rome');

  const centuryA = getCenturyInfo(dateA.year, dateA.era);
  const centuryB = getCenturyInfo(dateB.year, dateB.era);
  const calc = calculateYearDistance(dateA.year, dateA.era, dateB.year, dateB.era);

  const posA = yearToAxisPercent(dateA.year, dateA.era);
  const posB = yearToAxisPercent(dateB.year, dateB.era);
  const spanLeft = Math.min(posA, posB);
  const spanWidth = Math.max(0.8, Math.abs(posB - posA));

  const handleSelectAnchor = (ev: TimelineEvent) => {
    setSelectedEventId(ev.id);
    if (activeSlot === 'A') {
      setDateA({ year: ev.year, era: ev.era, label: ev.shortTitle });
      setActiveSlot('B');
    } else {
      setDateB({ year: ev.year, era: ev.era, label: ev.shortTitle });
      setActiveSlot('A');
    }
  };

  const applyPreset = (
    a: { year: number; era: 'BCE' | 'CE'; label: string },
    b: { year: number; era: 'BCE' | 'CE'; label: string },
    focusId: string
  ) => {
    setDateA(a);
    setDateB(b);
    setSelectedEventId(focusId);
  };

  const selectedEvent = TIMELINE_EVENTS.find((e) => e.id === selectedEventId) ?? TIMELINE_EVENTS[0];

  return (
    <div className="space-y-6">
      {/* Header & Quick Presets */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              ГР1 · Візуалізація опорних дат та перевірка «пастки нульового року»
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">
              Інтерактивна хронологічна шкала
            </h1>
          </div>
          <span className="font-mono text-xs text-slate-600 tabular-nums">
            Опорна межа: 1 р. до н.е. → 1 р. н.е.
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-600 mr-1">Швидкі сценарії перевірки:</span>
          <button
            type="button"
            onClick={() =>
              applyPreset(
                { year: 753, era: 'BCE', label: 'Заснування Рима' },
                { year: 2026, era: 'CE', label: 'Опорний 2026 рік' },
                'rome'
              )
            }
            className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            Задача 3.3: 753 р. до н.е. → 2026 р.
          </button>
          <button
            type="button"
            onClick={() =>
              applyPreset(
                { year: 753, era: 'BCE', label: 'Заснування Рима' },
                { year: 484, era: 'BCE', label: 'Доба Геродота' },
                'herodotus'
              )
            }
            className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            Обидві до н.е.: 753 → 484 р. до н.е.
          </button>
          <button
            type="button"
            onClick={() =>
              applyPreset(
                { year: 1582, era: 'CE', label: 'Григоріанський календар' },
                { year: 1700, era: 'CE', label: 'Межовий 1700 рік' },
                'year_1700'
              )
            }
            className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            Століття 3.1–3.2: 1582 та 1700 рр.
          </button>
          <button
            type="button"
            onClick={() =>
              applyPreset(
                { year: 150, era: 'CE', label: 'Карта Птолемея' },
                { year: 1651, era: 'CE', label: '«Опис України» Боплана' },
                'beauplan'
              )
            }
            className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            Картографія: 150 р. → 1651 р.
          </button>
        </div>
      </section>

      {/* Zone 1: Interactive Timeline Visual Stage */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-slate-900 font-sans">
            Вісь історичного часу (натисніть на подію, щоб призначити для Точки {activeSlot})
          </h2>
          <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveSlot('A')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeSlot === 'A'
                  ? 'bg-white text-[#1D4ED8] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Обирати Точку А
            </button>
            <button
              type="button"
              onClick={() => setActiveSlot('B')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeSlot === 'B'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Обирати Точку Б
            </button>
          </div>
        </div>

        {/* Visual Axis */}
        <div className="overflow-x-auto pb-2">
          <div className="relative min-w-[680px] rounded-xl border border-slate-200 bg-slate-50/70 px-4 pt-12 pb-14">
            {/* Era Zone Labels */}
            <div className="pointer-events-none absolute top-3 left-6 text-xs font-semibold text-amber-800">
              До нашої ери (зворотний відлік ←)
            </div>
            <div className="pointer-events-none absolute top-3 left-[36%] text-xs font-semibold text-[#1D4ED8]">
              Наша ера (прямий відлік →)
            </div>

            {/* Era Boundary Vertical Line */}
            <div
              className="pointer-events-none absolute top-9 bottom-9 border-l-2 border-dashed border-amber-500"
              style={{ left: '34%' }}
            >
              <span className="absolute -bottom-7 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] font-semibold text-amber-800">
                Межа ер (0 р. немає)
              </span>
            </div>

            {/* Main Horizontal Baseline */}
            <div className="relative mt-6 h-1.5 w-full rounded-full bg-slate-200">
              {/* Highlighted Distance Span */}
              <div
                className="absolute top-0 h-1.5 rounded-full bg-[#1D4ED8]/80 transition-all duration-200"
                style={{ left: `${spanLeft}%`, width: `${spanWidth}%` }}
              />

              {/* Marker A */}
              <div
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-200"
                style={{ left: `${posA}%` }}
              >
                <div className="flex flex-col items-center">
                  <span className="-mt-11 mb-2 whitespace-nowrap rounded bg-[#1D4ED8] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    А: {dateA.year} {dateA.era === 'BCE' ? 'до н.е.' : 'н.е.'}
                  </span>
                  <span className="h-4 w-4 rounded-full border-2 border-white bg-[#1D4ED8] shadow-sm" />
                </div>
              </div>

              {/* Marker B */}
              <div
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-200"
                style={{ left: `${posB}%` }}
              >
                <div className="flex flex-col items-center">
                  <span className="mt-7 whitespace-nowrap rounded bg-emerald-700 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    Б: {dateB.year} {dateB.era === 'BCE' ? 'до н.е.' : 'н.е.'}
                  </span>
                  <span className="absolute top-0 h-4 w-4 rounded-full border-2 border-white bg-emerald-700 shadow-sm" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Anchor Event Buttons Grid */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {TIMELINE_EVENTS.map((ev) => {
            const isA = dateA.year === ev.year && dateA.era === ev.era;
            const isB = dateB.year === ev.year && dateB.era === ev.era;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => handleSelectAnchor(ev)}
                className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                  isA
                    ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                    : isB
                    ? 'border-emerald-600 bg-emerald-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {ev.label}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {isA ? 'Точка А' : isB ? 'Точка Б' : ev.taskRef}
                  </span>
                </div>
                <span className="mt-0.5 text-xs font-medium text-slate-700 line-clamp-1">
                  {ev.shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Context Note for Selected Event */}
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <strong className="font-semibold text-slate-900">
              {selectedEvent.label} — {selectedEvent.shortTitle}
            </strong>
            <span className="font-mono text-xs text-slate-500">{selectedEvent.taskRef}</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">{selectedEvent.description}</p>
        </div>
      </section>

      {/* Zone 2: Two-Column Control & Calculation Deck */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: Custom Inputs */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-900 mb-4">
              <Calendar className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
              <h2 className="text-base font-semibold font-sans">Задайте будь-які дві дати</h2>
            </div>

            <div className="space-y-4">
              {/* Date A */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                <label htmlFor="calc-year-a" className="block text-xs font-semibold text-[#1D4ED8] mb-2">
                  Точка А {dateA.label ? `· ${dateA.label}` : ''}
                </label>
                <div className="flex gap-2">
                  <input
                    id="calc-year-a"
                    type="number"
                    min={1}
                    max={9999}
                    value={dateA.year}
                    onChange={(e) =>
                      setDateA({
                        ...dateA,
                        year: Math.max(1, Number(e.target.value) || 1),
                        label: 'Власна дата',
                      })
                    }
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDateA({ ...dateA, era: 'BCE' })}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        dateA.era === 'BCE' ? 'bg-amber-100 text-amber-900' : 'text-slate-600'
                      }`}
                    >
                      до н.е.
                    </button>
                    <button
                      type="button"
                      onClick={() => setDateA({ ...dateA, era: 'CE' })}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        dateA.era === 'CE' ? 'bg-[#EFF6FF] text-[#1D4ED8]' : 'text-slate-600'
                      }`}
                    >
                      н.е.
                    </button>
                  </div>
                </div>
                <p className="mt-2 font-mono text-xs text-slate-600">
                  Століття: <strong className="text-slate-900">{centuryA.fullLabel}</strong> ({centuryA.rangeText})
                </p>
              </div>

              {/* Date B */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                <label htmlFor="calc-year-b" className="block text-xs font-semibold text-emerald-700 mb-2">
                  Точка Б {dateB.label ? `· ${dateB.label}` : ''}
                </label>
                <div className="flex gap-2">
                  <input
                    id="calc-year-b"
                    type="number"
                    min={1}
                    max={9999}
                    value={dateB.year}
                    onChange={(e) =>
                      setDateB({
                        ...dateB,
                        year: Math.max(1, Number(e.target.value) || 1),
                        label: 'Власна дата',
                      })
                    }
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDateB({ ...dateB, era: 'BCE' })}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        dateB.era === 'BCE' ? 'bg-amber-100 text-amber-900' : 'text-slate-600'
                      }`}
                    >
                      до н.е.
                    </button>
                    <button
                      type="button"
                      onClick={() => setDateB({ ...dateB, era: 'CE' })}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        dateB.era === 'CE' ? 'bg-emerald-100 text-emerald-900' : 'text-slate-600'
                      }`}
                    >
                      н.е.
                    </button>
                  </div>
                </div>
                <p className="mt-2 font-mono text-xs text-slate-600">
                  Століття: <strong className="text-slate-900">{centuryB.fullLabel}</strong> ({centuryB.rangeText})
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const prevA = dateA;
              setDateA(dateB);
              setDateB(prevA);
            }}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Поміняти місцями Точку А і Точку Б</span>
          </button>
        </div>

        {/* Right: Formula & Pedagogical Result */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-900">
                <Compass className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <h2 className="text-base font-semibold font-sans">Розрахунок відстані у роках</h2>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  calc.crossesBoundary ? 'text-amber-800' : 'text-emerald-700'
                }`}
              >
                {calc.crossesBoundary ? (
                  <>
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Перехід через межу ер (−1 рік)</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>У межах однієї ери</span>
                  </>
                )}
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
              <p className="text-xs font-medium text-slate-500">Точна формула обчислення</p>
              <div className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {calc.formula}
              </div>
              <p className="mt-2 font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums">
                Відстань між подіями: {calc.distance} повних років
              </p>
            </div>

            <p className="mt-4 text-sm text-slate-700 leading-relaxed">{calc.explanation}</p>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4">
            <h3 className="text-xs font-semibold text-slate-900 font-sans">
              Пам’ятка для 5 класу: межа століть на прикладі 1700 року
            </h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Кожне століття нашої ери починається з <span className="font-mono font-semibold">..01</span> року та завершується круглою сотнею <span className="font-mono font-semibold">..00</span>. Тому <span className="font-mono font-semibold">1700 рік</span> завершує <strong className="text-slate-800">XVII століття (1601–1700 рр.)</strong> і належить до його другої половини (1651–1700), а XVIII століття починається лише з 1701 року.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
