import React, { useState, useEffect } from 'react';
import {
  Globe,
  Copy,
  Check,
  ShieldAlert,
  CheckCircle2,
  Terminal,
  ExternalLink,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase';

const CHECKLIST_STORAGE_KEY = 'chronotope_gh_deploy_checklist_v1';

interface ChecklistStep {
  id: string;
  title: string;
  detail: string;
}

const DEPLOY_CHECKLIST: ChecklistStep[] = [
  {
    id: 'repo',
    title: '1. Завантажено код у репозиторій GitHub (гілка main)',
    detail: 'Включно з .github/workflows/deploy-pages.yml, .npmrc, firebase-applet-config.json та src/assets/images/.',
  },
  {
    id: 'pages',
    title: '2. Увімкнено GitHub Pages → Source: GitHub Actions',
    detail: 'Settings → Pages → Source: GitHub Actions. Якщо перший push був раніше — натисни Re-run all jobs у вкладці Actions.',
  },
  {
    id: 'dns',
    title: '3. Додано DNS-запис CNAME у реєстратора домену',
    detail: 'Піддомен скеровано на <username>.github.io, у GitHub Pages збережено Custom domain та увімкнено Enforce HTTPS.',
  },
  {
    id: 'firebase',
    title: '4. Додано піддомен у Firebase Authorized domains',
    detail: 'Firebase Console → проєкт gen-lang-client-0382963347 → Authentication → Settings → Authorized domains.',
  },
  {
    id: 'verify',
    title: '5. Перевірено Google-вхід, теорію, здачу роботи та ?mode=archive',
    detail: 'У режимі інкогніто відкрито https://<ваш-піддомен>/ і успішно протестовано вхід учня та вчителя.',
  },
];

export const GitHubDeployGuidePanel: React.FC = () => {
  const [githubUser, setGithubUser] = useState('your-username');
  const [repoName, setRepoName] = useState('history-chronotope-5kl');
  const [subdomain, setSubdomain] = useState('history.yourschool.ua');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (raw) setCheckedSteps(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      // ignore
    }
  }, []);

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const cleanUser = githubUser.trim() || 'your-username';
  const cleanRepo = repoName.trim() || 'history-chronotope-5kl';
  const cleanSub = subdomain.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '') || 'history.yourschool.ua';
  const hostPrefix = cleanSub.includes('.') ? cleanSub.split('.')[0] : cleanSub;
  const targetHost = `${cleanUser}.github.io`;

  const gitCommands = `git init\ngit add .\ngit commit -m "Deploy History Chronotope 5kl"\ngit branch -M main\ngit remote add origin https://github.com/${cleanUser}/${cleanRepo}.git\ngit push -u origin main`;

  const doneCount = DEPLOY_CHECKLIST.filter((s) => checkedSteps[s.id]).length;

  return (
    <div className="space-y-6">
      {/* Intro & Live Configurator */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-[#2B3440] pb-4">
          <div>
            <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
              GitHub Pages + CNAME + Firebase Auth · також у файлі DEPLOY_GITHUB.md
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-950 dark:text-[#F3F4F6]">
              Розгортання на GitHub Pages із прив’язкою до піддомену
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-[#9CA3AF]">
              Уведи свої дані нижче — шаблони Git-команд, DNS-запису CNAME та списку доменів для Firebase згенеруються автоматично.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
            Готовність: {doneCount} / {DEPLOY_CHECKLIST.length}
          </span>
        </div>

        {/* Interactive Inputs */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="gh-user" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Логін GitHub (username)
            </label>
            <input
              id="gh-user"
              type="text"
              value={githubUser}
              onChange={(e) => setGithubUser(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-3.5 py-2 font-mono text-xs sm:text-sm text-slate-900 dark:text-[#F3F4F6] focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="gh-repo" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Назва репозиторію
            </label>
            <input
              id="gh-repo"
              type="text"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-3.5 py-2 font-mono text-xs sm:text-sm text-slate-900 dark:text-[#F3F4F6] focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="gh-sub" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Бажаний піддомен (без https://)
            </label>
            <input
              id="gh-sub"
              type="text"
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] px-3.5 py-2 font-mono text-xs sm:text-sm text-slate-900 dark:text-[#F3F4F6] focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Step-by-Step Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card 1: Git Push & Actions */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-slate-950 dark:text-[#F3F4F6]">
              <Terminal className="h-4 w-4 text-[#4338CA] dark:text-[#E0A83B]" aria-hidden="true" />
              <h3 className="text-base font-semibold font-sans">Крок 1–2. Публікація на GitHub та GitHub Pages</h3>
            </div>
            <button
              type="button"
              onClick={() => void copyText('git', gitCommands)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#2B3440] bg-slate-50 dark:bg-[#1C232D] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#4338CA] dark:hover:border-[#E0A83B] whitespace-nowrap"
            >
              {copiedId === 'git' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId === 'git' ? 'Скопійовано' : 'Копіювати'}</span>
            </button>
          </div>

          <pre className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#2B3440] bg-slate-950 p-4 font-mono text-xs text-slate-100 leading-relaxed">
            <code>{gitCommands}</code>
          </pre>

          <p className="text-xs text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
            У репозиторії відкрий <strong className="text-slate-900 dark:text-slate-100">Settings → Pages → Build and deployment → Source</strong> та обери <strong className="text-slate-900 dark:text-slate-100">GitHub Actions</strong>. Якщо перший push зроблено до цього — відкрий вкладку <strong className="text-slate-900 dark:text-slate-100">Actions</strong> і натисни <strong className="text-slate-900 dark:text-slate-100">Re-run all jobs</strong>. Збірка використовує відносний шлях <code className="font-mono text-[#4338CA] dark:text-[#E0A83B]">./</code>, тому сайт і всі ілюстрації працюють одразу й на <code className="font-mono">github.io/{cleanRepo}/</code>, і на власному піддомені без додаткових налаштувань.
          </p>
        </section>

        {/* Card 2: DNS CNAME & Subdomain */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-slate-950 dark:text-[#F3F4F6]">
              <Globe className="h-4 w-4 text-emerald-600 dark:text-teal-400" aria-hidden="true" />
              <h3 className="text-base font-semibold font-sans">Крок 3. Прив’язка піддомену (DNS CNAME)</h3>
            </div>
            <button
              type="button"
              onClick={() => void copyText('target', targetHost)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#2B3440] bg-slate-50 dark:bg-[#1C232D] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#4338CA] dark:hover:border-[#E0A83B] whitespace-nowrap"
            >
              {copiedId === 'target' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId === 'target' ? 'Скопійовано' : 'Копіювати Target'}</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#2B3440]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#2B3440] bg-slate-50 dark:bg-[#1C232D] text-slate-600 dark:text-slate-300">
                  <th className="px-3 py-2 font-semibold">Тип</th>
                  <th className="px-3 py-2 font-semibold">Host / Ім’я</th>
                  <th className="px-3 py-2 font-semibold">Target / Значення</th>
                </tr>
              </thead>
              <tbody className="font-mono text-slate-900 dark:text-[#F3F4F6]">
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-[#4338CA] dark:text-[#E0A83B]">CNAME</td>
                  <td className="px-3 py-2.5">{hostPrefix}</td>
                  <td className="px-3 py-2.5">{targetHost}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-slate-50 dark:bg-[#1C232D] p-3.5 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span>
                Файл <code className="font-mono font-semibold">public/CNAME</code> (або <code className="font-mono font-semibold">CNAME</code> у корені):
              </span>
              <button
                type="button"
                onClick={() => void copyText('cname', cleanSub)}
                className="font-semibold text-[#4338CA] dark:text-[#E0A83B] hover:underline whitespace-nowrap"
              >
                {copiedId === 'cname' ? 'Скопійовано!' : 'Копіювати'}
              </button>
            </div>
            <code className="block rounded-lg bg-white dark:bg-[#0E1116] border border-slate-200 dark:border-[#2B3440] px-3 py-2 font-mono font-semibold text-slate-900 dark:text-[#F3F4F6]">
              {cleanSub}
            </code>
            <p className="text-[11px] text-slate-500 dark:text-[#9CA3AF]">
              Далі в GitHub → Settings → Pages → Custom domain введи <strong>{cleanSub}</strong> та увімкни <strong>Enforce HTTPS</strong>. У Cloudflare тимчасово вимкни проксі (DNS only) до видачі SSL.
            </p>
          </div>
        </section>
      </div>

      {/* Critical Step 4: Firebase Authorized Domains */}
      <section className="rounded-2xl border border-amber-200 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/20 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-700 dark:text-[#E0A83B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-base font-semibold text-slate-950 dark:text-[#F3F4F6] font-sans">
                Крок 4 (Обов’язково!). Дозволені домени у Firebase для збереження входу Google
              </h3>
              <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Щоб Google-авторизація та запис результатів у Firestore працювали на новому піддомені без помилки <code className="font-mono text-xs">auth/unauthorized-domain</code>, відкрий Firebase Console (проєкт <strong className="font-mono">gen-lang-client-0382963347</strong>) → <strong>Authentication → Settings → Authorized domains</strong> і додай обидва рядки:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[cleanSub, targetHost].map((dom) => (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => void copyText(dom, dom)}
                    className="inline-flex items-center gap-2 rounded-lg border border-amber-300 dark:border-amber-700/70 bg-white dark:bg-[#161B22] px-3 py-1.5 font-mono text-xs font-semibold text-slate-900 dark:text-[#F3F4F6] hover:border-[#4338CA] dark:hover:border-[#E0A83B]"
                  >
                    <span>{dom}</span>
                    {copiedId === dom ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-400" />
                    )}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-600 dark:text-[#9CA3AF]">
                Адміністратор бази Firestore: <span className="font-mono font-semibold">{ADMIN_EMAIL}</span> · Архівна версія на новому піддомені працюватиме за адресою <span className="font-mono">https://{cleanSub}/?mode=archive</span>.
              </p>
            </div>
          </div>

          <a
            href="https://console.firebase.google.com/project/gen-lang-client-0382963347/authentication/settings"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-700 dark:bg-[#E0A83B] px-4 py-2 text-xs font-semibold text-white dark:text-[#0E1116] hover:bg-amber-800 dark:hover:bg-[#F0B94E] whitespace-nowrap shrink-0"
          >
            <span>Відкрити Firebase Console</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Interactive Launch Checklist */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6">
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#2B3440] pb-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-950 dark:text-[#F3F4F6] font-sans">
            Інтерактивний чекліст запуску
          </h3>
        </div>
        <div className="mt-4 space-y-2.5">
          {DEPLOY_CHECKLIST.map((item) => {
            const done = Boolean(checkedSteps[item.id]);
            return (
              <label
                key={item.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  done
                    ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-[#2B3440] bg-slate-50/50 dark:bg-[#1C232D]/60 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggleStep(item.id)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                />
                <div>
                  <div
                    className={`text-sm font-semibold ${
                      done
                        ? 'text-emerald-900 dark:text-emerald-200 line-through'
                        : 'text-slate-900 dark:text-[#F3F4F6]'
                    }`}
                  >
                    {item.title}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-[#9CA3AF]">{item.detail}</p>
                </div>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
};
