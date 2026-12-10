import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Сталася неочікувана помилка інтерфейсу.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayText = 'Виникла технічна помилка під час роботи з даними.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error && String(parsed.error).toLowerCase().includes('permission')) {
          displayText =
            'Недостатньо прав доступу для виконання цієї операції. Перевірте, що ви увійшли під правильним Google-акаунтом.';
        } else if (parsed?.error) {
          displayText = String(parsed.error);
        }
      } catch {
        if (this.state.message) displayText = this.state.message;
      }

      return (
        <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#0E1116] flex items-center justify-center px-4">
          <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-400">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-xl font-semibold text-slate-900 dark:text-[#F3F4F6]">
              Помилка завантаження даних
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-[#9CA3AF]">{displayText}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-4 py-2 text-sm font-semibold text-white dark:text-[#0E1116] hover:bg-[#3730A3] dark:hover:bg-[#F0B94E]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Оновити сторінку</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
