import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  LogIn,
  LogOut,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  BookOpen,
  ClipboardCheck,
  UserCheck,
} from 'lucide-react';
import { CloudUserProfile } from '../firebase';

interface AuthProfileStepProps {
  user: User | null;
  authLoading: boolean;
  signingIn: boolean;
  existingProfile: CloudUserProfile | null;
  savingProfile: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onSaveProfileAndContinue: (data: { fullName: string; className: string; note: string }) => void;
}

const CLASS_SUGGESTIONS = ['5-А', '5-Б', '5-В'];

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

  useEffect(() => {
    if (existingProfile) {
      setFullName(existingProfile.fullName || user?.displayName || '');
      setClassName(existingProfile.className || '');
    } else if (user) {
      setFullName((prev) => prev || user.displayName || '');
    }
  }, [existingProfile, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    onSaveProfileAndContinue({
      fullName: trimmedName,
      className: trimmedClass,
      note: existingProfile?.note || '',
    });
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
        {/* Left Column: Vibrant Educational Light / Rich Graphite-Gold Dark Hero Panel */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-gradient-to-br from-[#EEF2FF] via-[#F5F7FF] to-[#ECFDF5] dark:from-[#161B22] dark:via-[#141920] dark:to-[#1C1914] p-7 sm:p-9 lg:p-11 border-b border-slate-200 dark:border-[#2B3440] lg:border-b-0 lg:border-r">
          <div>
            <p className="text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
              Вступ до історії України та громадянської освіти · 5 клас · І семестр 2026/2027
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-semibold text-slate-950 dark:text-[#F3F4F6] leading-[1.16]">
              Семестрова діагностична робота
            </h1>
            <p className="mt-4 text-base text-slate-700 dark:text-[#D1D5DB] leading-relaxed">
              Пройди шлях дослідника історії за три зрозумілі кроки: увійди через Google, повтори матеріал у новій інтерактивній студії теорії (§ 1–14) та виконай 12 завдань із миттєвою фіксацією результату в журналі вчителя.
            </p>
          </div>

          <div className="mt-8 space-y-3.5 border-t border-slate-300/60 dark:border-[#2B3440] pt-6">
            <div className="flex items-start gap-3.5 rounded-xl bg-white/85 dark:bg-[#1C232D] border border-indigo-200/70 dark:border-[#2B3440] p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4338CA]/10 text-[#4338CA] dark:bg-[#E0A83B]/15 dark:text-[#E0A83B]">
                <UserCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-[15px] font-semibold text-slate-900 dark:text-[#F3F4F6]">
                  1. Профіль учня та вхід Google
                </p>
                <p className="mt-0.5 text-[14px] text-slate-600 dark:text-[#B4BCC8]">
                  Закріплює роботу за тобою й відкриває доступ до оцінки комісії.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl bg-white/85 dark:bg-[#1C232D] border border-emerald-200/70 dark:border-[#2B3440] p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600/10 text-emerald-700 dark:bg-teal-400/15 dark:text-teal-300">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-[15px] font-semibold text-slate-900 dark:text-[#F3F4F6]">
                  2. Інтерактивна студія теорії
                </p>
                <p className="mt-0.5 text-[14px] text-slate-600 dark:text-[#B4BCC8]">
                  5 коротких уроків з ілюстраціями, міні-перевірками, словником і шпаргалкою.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl bg-white/85 dark:bg-[#1C232D] border border-amber-200/70 dark:border-[#2B3440] p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:bg-[#E0A83B]/15 dark:text-[#E0A83B]">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-[15px] font-semibold text-slate-900 dark:text-[#F3F4F6]">
                  3. Діагностична робота (12 завдань)
                </p>
                <p className="mt-0.5 text-[14px] text-slate-600 dark:text-[#B4BCC8]">
                  36 сирих балів → 12-бальна шкала · чернетка зберігається автоматично.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Action Panel */}
        <div className="lg:col-span-6 flex flex-col justify-center p-7 sm:p-9 lg:p-11 bg-white dark:bg-[#161B22]">
          {!user ? (
            <div className="max-w-md mx-auto w-full text-center lg:text-left">
              <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
                Крок 1 із 3 · Авторизація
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
                  Крок 1 із 3 · Дані учня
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

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-[#2B3440] pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#9CA3AF]">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Дані бачить лише вчитель</span>
                </span>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60 whitespace-nowrap shadow-sm"
                >
                  <span>{savingProfile ? 'Збереження...' : 'Далі: Студія теорії'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
