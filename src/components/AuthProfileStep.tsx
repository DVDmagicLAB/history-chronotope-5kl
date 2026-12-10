import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  LogIn,
  LogOut,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  BookOpen,
  Clock,
  Lock,
} from 'lucide-react';
import { CloudUserProfile } from '../firebase';

export type ProfileNextDestination = 'exam' | 'theory';

interface AuthProfileStepProps {
  user: User | null;
  authLoading: boolean;
  signingIn: boolean;
  existingProfile: CloudUserProfile | null;
  savingProfile: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onSaveProfileAndContinue: (
    data: { fullName: string; className: string; note: string },
    destination: ProfileNextDestination
  ) => void;
}

const CLASS_SUGGESTIONS = ['5-А', '5-Б', '5-В'];

const STUDENT_ACTION_PLAN = [
  {
    num: '1',
    text: 'Увійди через Google-акаунт і заповни свій профіль (ПІБ та клас).',
  },
  {
    num: '2',
    text: 'За бажанням переглянь Студію теорії — цей крок необов’язковий, його можна пропустити.',
  },
  {
    num: '3',
    text: 'Виконай 12 завдань і натисни «Здати роботу на перевірку».',
  },
  {
    num: '4',
    text: 'Отримай підсумкову 12-бальну оцінку після перевірки відкритих завдань учителем.',
  },
];

export const AuthProfileStep: React.FC<AuthProfileStepProps> = ({
  user,
  authLoading,
  signingIn,
  existingProfile,
  savingProfile,
  onSignInGoogle,
  onSignOut,
  onSaveProfileAndContinue,
}) => {
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('');
  const [validationError, setValidationError] = useState('');
  const [pendingDestination, setPendingDestination] = useState<ProfileNextDestination | null>(null);

  useEffect(() => {
    if (existingProfile) {
      setFullName(existingProfile.fullName || user?.displayName || '');
      setClassName(existingProfile.className || '');
    } else if (user) {
      setFullName((prev) => prev || user.displayName || '');
    }
  }, [existingProfile, user]);

  useEffect(() => {
    if (!savingProfile) {
      setPendingDestination(null);
    }
  }, [savingProfile]);

  const submitForDestination = (destination: ProfileNextDestination) => {
    const trimmedName = fullName.trim();
    const trimmedClass = className.trim();
    if (trimmedName.length < 2) {
      setValidationError('Введіть прізвище та ім’я учня (щонайменше 2 символи).');
      return;
    }
    if (trimmedClass.length < 1) {
      setValidationError('Вкажіть клас або форму навчання.');
      return;
    }
    setValidationError('');
    setPendingDestination(destination);
    onSaveProfileAndContinue(
      {
        fullName: trimmedName,
        className: trimmedClass,
        note: existingProfile?.note || '',
      },
      destination
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitForDestination('exam');
  };

  if (authLoading) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-12 text-center shadow-sm dark:shadow-none">
        <p className="text-sm text-slate-600 dark:text-slate-300">Перевірка авторизації Google...</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200/90 dark:border-[#2B3440] bg-white dark:bg-[#161B22] overflow-hidden shadow-sm dark:shadow-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Column: Concise Action Plan & Conditions Memo */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-gradient-to-br from-[#EEF2FF] via-[#F5F7FF] to-[#ECFDF5] dark:from-[#161B22] dark:via-[#141920] dark:to-[#1C1914] p-7 sm:p-9 lg:p-11 border-b border-slate-200 dark:border-[#2B3440] lg:border-b-0 lg:border-r">
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold text-slate-950 dark:text-[#F3F4F6] leading-[1.16]">
              Семестрова діагностична робота
            </h1>

            <div className="mt-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4338CA] dark:text-[#E0A83B]">
                Короткий план дій для учня
              </p>
              <ol className="mt-3.5 space-y-3">
                {STUDENT_ACTION_PLAN.map((item) => (
                  <li key={item.num} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#4338CA] dark:bg-[#E0A83B] font-mono text-xs font-bold text-white dark:text-[#0E1116] tabular-nums">
                      {item.num}
                    </span>
                    <span className="text-[15px] leading-snug text-slate-800 dark:text-[#E5E7EB]">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-300/60 dark:border-[#2B3440] pt-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-[#9CA3AF]">
              Основні умови
            </p>
            <ul className="mt-3 space-y-2 text-[14px] text-slate-700 dark:text-[#D1D5DB]">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#4338CA] dark:text-[#E0A83B]" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-[#F3F4F6]">45 хвилин</strong> — чернетка зберігається автоматично (доступний режим без таймера для ООП).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-teal-400" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-[#F3F4F6]">1 спроба</strong> — після підтвердження здачі відповіді фіксуються в журналі вчителя.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-[#E0A83B]" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-[#F3F4F6]">Доброчесність</strong> — відповіді формулюються самостійно без вставки тексту, а теорія закривається на час роботи.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Action Panel */}
        <div className="lg:col-span-6 flex flex-col justify-center p-7 sm:p-9 lg:p-11 bg-white dark:bg-[#161B22]">
          {!user ? (
            <div className="max-w-md mx-auto w-full text-center lg:text-left">
              <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
                Крок 1 · Авторизація
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-[#F3F4F6]">
                Увійди через Google-акаунт
              </h2>
              <p className="mt-3 text-[15.5px] text-slate-600 dark:text-[#B4BCC8] leading-relaxed">
                Google-вхід потрібен, щоб зберегти твої відповіді в журналі вчителя та показати остаточну 12-бальну оцінку одразу після перевірки відкритих завдань.
              </p>

              <button
                type="button"
                disabled={signingIn}
                onClick={onSignInGoogle}
                className="mt-7 inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-6 py-3 text-[15px] font-bold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60 whitespace-nowrap shadow-sm"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{signingIn ? 'Виконується вхід...' : 'Увійти через Google'}</span>
              </button>

              <div className="mt-7 flex items-center justify-center lg:justify-start gap-2 border-t border-slate-100 dark:border-[#2B3440] pt-5 text-xs text-slate-500 dark:text-[#9CA3AF]">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Доступ до результатів має лише учень і вчитель курсу</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 max-w-md mx-auto w-full">
              <div>
                <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
                  Крок 1 · Дані учня
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold text-slate-950 dark:text-[#F3F4F6]">
                  Заповни профіль перед початком
                </h2>
              </div>

              {/* Signed-in Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/30 px-4 py-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 min-w-0">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span className="truncate font-medium">{user.email}</span>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Змінити</span>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-sm font-semibold text-slate-700 dark:text-[#D1D5DB] mb-1.5"
                  >
                    Прізвище, ім’я, по батькові (ПІБ) <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    maxLength={160}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Наприклад: Коваленко Софія Олександрівна"
                    className="w-full min-h-[48px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-4 py-2.5 text-base text-slate-900 dark:text-[#F3F4F6] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/20 dark:focus:ring-[#E0A83B]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-classname"
                    className="block text-sm font-semibold text-slate-700 dark:text-[#D1D5DB] mb-1.5"
                  >
                    Клас / форма навчання <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <input
                    id="auth-classname"
                    type="text"
                    required
                    maxLength={80}
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="Наприклад: 5-А"
                    className="w-full min-h-[48px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-4 py-2.5 text-base text-slate-900 dark:text-[#F3F4F6] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/20 dark:focus:ring-[#E0A83B]/20"
                  />
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {CLASS_SUGGESTIONS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setClassName(preset)}
                        className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          className === preset
                            ? 'border-[#4338CA] bg-[#EEF2FF] text-[#4338CA] dark:border-[#E0A83B] dark:bg-[#E0A83B]/15 dark:text-[#E0A83B]'
                            : 'border-slate-200 dark:border-[#2B3440] bg-slate-50 dark:bg-[#1C232D] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {validationError && (
                <p className="text-xs font-medium text-red-700 dark:text-red-400" role="alert">
                  {validationError}
                </p>
              )}

              <div className="space-y-3 border-t border-slate-200 dark:border-[#2B3440] pt-5">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex flex-1 min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60 whitespace-nowrap shadow-sm"
                  >
                    <span>
                      {savingProfile && pendingDestination === 'exam'
                        ? 'Збереження...'
                        : 'Почати роботу'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    disabled={savingProfile}
                    onClick={() => submitForDestination('theory')}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-[#E5E7EB] transition-colors hover:bg-slate-50 dark:hover:bg-[#252E3B] disabled:opacity-60 whitespace-nowrap"
                  >
                    <BookOpen className="h-4 w-4 text-[#4338CA] dark:text-[#E0A83B]" aria-hidden="true" />
                    <span>
                      {savingProfile && pendingDestination === 'theory'
                        ? 'Збереження...'
                        : 'Студія теорії (за бажанням)'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#9CA3AF]">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Дані профілю бачить лише вчитель курсу</span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
