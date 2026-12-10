import React, { useState, useEffect, useRef } from 'react';
import { Lock, AlertTriangle, CheckCircle2, Info, X, ShieldCheck } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'info' | 'success' | 'warning' | 'error';
  text: string;
}

interface PinModalProps {
  isOpen: boolean;
  expectedPin: string;
  title?: string;
  description?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  expectedPin,
  title = 'Вхід до режиму комісії',
  description = 'Введіть код доступу вчителя / голови атестаційної комісії (за замовчуванням: 2026).',
  onSuccess,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === expectedPin) {
      setError('');
      onSuccess();
    } else {
      setError('Неправильний код доступу. Перевірте PIN-код та спробуйте ще раз.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-[#4338CA] dark:text-[#E0A83B] shrink-0" aria-hidden="true" />
            <h2 id="pin-modal-title" className="text-lg font-semibold text-slate-900 dark:text-[#F3F4F6]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-[#1C232D] hover:text-slate-800 dark:hover:text-white"
            aria-label="Закрити"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-[#9CA3AF]">{description}</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="teacher-pin-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              PIN-код доступу
            </label>
            <input
              ref={inputRef}
              id="teacher-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="Введіть PIN-код"
              className="w-full rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-3.5 py-2.5 font-mono text-base tracking-widest text-slate-900 dark:text-[#F3F4F6] focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/20 dark:focus:ring-[#E0A83B]/20"
            />
            {error && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400" role="alert">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-[#252E3B] whitespace-nowrap"
            >
              Скасувати
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-4 py-2 text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] whitespace-nowrap"
            >
              Увійти
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Очистити',
  cancelLabel = 'Скасувати',
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-red-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="confirm-modal-title" className="text-lg font-semibold text-slate-900 dark:text-[#F3F4F6]">
              {title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-[#252E3B] whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-red-600 dark:bg-[#E0A83B] px-4 py-2 text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-red-700 dark:hover:bg-[#F0B94E] whitespace-nowrap"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface IntegrityPledgeModalProps {
  isOpen: boolean;
  studentName: string;
  cancelLabel?: string;
  onAcceptAndStart: () => void;
  onClose: () => void;
}

export const IntegrityPledgeModal: React.FC<IntegrityPledgeModalProps> = ({
  isOpen,
  studentName,
  cancelLabel = 'Повернутися',
  onAcceptAndStart,
  onClose,
}) => {
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setChecked(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 px-4 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pledge-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 sm:p-7 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4338CA] dark:bg-[#E0A83B]/15 dark:text-[#E0A83B]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
                Перед стартом роботи
              </p>
              <h2
                id="pledge-modal-title"
                className="font-display text-xl font-bold text-slate-950 dark:text-[#F3F4F6]"
              >
                Обіцянка дослідника історії
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-[#1C232D] hover:text-slate-800 dark:hover:text-white"
            aria-label="Закрити"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-[15.5px] leading-relaxed text-slate-700 dark:text-[#E5E7EB]">
          <strong className="font-bold text-slate-950 dark:text-[#F3F4F6]">{studentName || 'Учню / ученице'}</strong>, ти переходиш до семестрової діагностичної роботи (12 завдань). Щоб твоя оцінка справді відображала твої знання, підтвердь три прості правила чесної роботи:
        </p>

        <ul className="mt-4 space-y-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4 text-[15px] leading-relaxed text-slate-800 dark:text-[#E5E7EB]">
          <li>
            <strong className="text-[#4338CA] dark:text-[#E0A83B]">1.</strong> Я виконую завдання самостійно, без підказок сторонніх, списування та чат-ботів.
          </li>
          <li>
            <strong className="text-[#4338CA] dark:text-[#E0A83B]">2.</strong> У відкритих завданнях (№ 8, 11, 12) я формулюю відповідь власними словами — вставка скопійованого тексту вимкнена.
          </li>
          <li>
            <strong className="text-[#4338CA] dark:text-[#E0A83B]">3.</strong> На час виконання роботи доступ до Студії теорії та шпаргалки буде зачинений і знову відкриється після здачі.
          </li>
        </ul>

        <label className="mt-5 flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-[#CBD5E1] dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-4 py-3 text-[15.5px] font-semibold text-slate-900 dark:text-[#F3F4F6] select-none transition-colors hover:border-[#4338CA] dark:hover:border-[#E0A83B]">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="h-5 w-5 shrink-0 rounded border-slate-300 dark:border-[#2B3440] accent-[#4338CA] dark:accent-[#E0A83B]"
          />
          <span>Обіцяю виконувати діагностичну роботу чесно й самостійно</span>
        </label>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2 text-[15px] font-semibold text-slate-700 dark:text-[#E5E7EB] transition-colors hover:bg-slate-50 dark:hover:bg-[#252E3B] whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={!checked}
            onClick={onAcceptAndStart}
            className="min-h-[44px] rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-5 py-2 text-[15px] font-bold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shadow-sm"
          >
            Розпочати роботу
          </button>
        </div>
      </div>
    </div>
  );
};

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const styles = {
    info: 'border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#161B22] text-slate-800 dark:text-[#F3F4F6]',
    success: 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/90 text-emerald-900 dark:text-emerald-200',
    warning: 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/90 text-amber-900 dark:text-amber-200',
    error: 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/90 text-red-900 dark:text-red-200',
  }[toast.type];

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'warning' || toast.type === 'error'
      ? AlertTriangle
      : Info;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 max-w-md no-print"
      role="status"
      aria-live="polite"
    >
      <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${styles}`}>
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="text-sm font-medium leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-2 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
          aria-label="Закрити сповіщення"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
