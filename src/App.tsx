/**
 * © 2026 Автор проєкту «Історичний хронотоп» (dvdaydenko@gmail.com).
 * Усі права захищено (All Rights Reserved).
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { LogIn, LogOut, Sun, Moon, Lock } from 'lucide-react';
import {
  auth,
  googleProvider,
  isTeacherAdmin,
  describeFirestoreError,
  CloudUserProfile,
  CloudSubmission,
  IntegrityReport,
  fetchUserProfile,
  saveUserProfile,
  fetchStudentSubmission,
  submitStudentWorkToFirestore,
} from './firebase';
import {
  StudentProfile,
  StudentAnswers,
  createDefaultStudent,
  createEmptyAnswers,
  calculateProgress,
} from './data/diagnosticData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProfileStep, ProfileNextDestination } from './components/AuthProfileStep';
import { SemesterTheoryStep } from './components/SemesterTheoryStep';
import { StudentWorkView } from './components/StudentWorkView';
import { StudentSubmissionStatus } from './components/StudentSubmissionStatus';
import { CloudTeacherDashboard } from './components/CloudTeacherDashboard';
import { LegacyArchiveContainer } from './components/LegacyArchiveContainer';
import {
  ConfirmModal,
  IntegrityPledgeModal,
  ToastBanner,
  ToastMessage,
} from './components/ModalsAndToast';
import { computeShuffleSeed, getInitialQ2Order } from './utils/examIntegrity';
import { buildStudentBackupPayload, downloadStudentBackupJson } from './utils/backupJson';
import { LICENSE_INFO } from './data/licenseInfo';

type MainTab = 'student' | 'teacher';
type StudentStage = 'auth' | 'theory' | 'exam' | 'status';
type ThemeMode = 'light' | 'dark';

interface SessionIntegrityState {
  examLocked: boolean;
  pledgeAccepted: boolean;
  pledgeAcceptedAt: string;
  tabSwitches: number;
  awaySeconds: number;
  pasteAttempts: number;
}

function createInitialIntegrityState(): SessionIntegrityState {
  return {
    examLocked: false,
    pledgeAccepted: false,
    pledgeAcceptedAt: '',
    tabSwitches: 0,
    awaySeconds: 0,
    pasteAttempts: 0,
  };
}

const DRAFT_STORAGE_PREFIX = 'externat_cloud_draft_5kl_';
const THEME_STORAGE_KEY = 'chronotope_theme_v1';
const DEFAULT_EXAM_SECONDS = 45 * 60;

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

function isArchiveRequestedFromUrl(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'archive' || window.location.hash === '#archive';
  } catch {
    return false;
  }
}

function countCompletedTasks(
  a: StudentAnswers,
  initialQ2Order: readonly string[] = ['A', 'B', 'C', 'D']
): number {
  let done = 0;
  if (a.q1a && a.q1b) done++;
  if (a.q2.length === 4 && a.q2.join('') !== initialQ2Order.join('')) done++;
  if (a.q3_1 && a.q3_2 && a.q3_formula && a.q3_num.trim()) done++;
  if (a.q4_1 && a.q4_2 && a.q4_3) done++;
  if (a.q5a && a.q5b) done++;
  if (a.q6_1 && a.q6_2 && a.q6_3) done++;
  if (a.q7_1 && a.q7_2 && a.q7_3) done++;
  if (a.q8.trim().length >= 20) done++;
  if (a.q9.length === 2) done++;
  if (a.q10.length === 2) done++;
  if (a.q11.trim().length >= 20) done++;
  if (a.q12.trim().length >= 20) done++;
  return done;
}

function MainAppContent() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [archiveMode, setArchiveMode] = useState<boolean>(isArchiveRequestedFromUrl);
  const [mainTab, setMainTab] = useState<MainTab>('student');
  const [studentStage, setStudentStage] = useState<StudentStage>('auth');

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [signingIn, setSigningIn] = useState<boolean>(false);

  // Cloud Student data
  const [cloudProfile, setCloudProfile] = useState<CloudUserProfile | null>(null);
  const [cloudSubmission, setCloudSubmission] = useState<CloudSubmission | null>(null);
  const [loadingStudentData, setLoadingStudentData] = useState<boolean>(false);
  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [submittingWork, setSubmittingWork] = useState<boolean>(false);
  const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(null);
  const [refreshingStatus, setRefreshingStatus] = useState<boolean>(false);

  // Local Exam Draft state (stored per UID in localStorage)
  const [answers, setAnswers] = useState<StudentAnswers>(createEmptyAnswers);
  const [oopNoTimer, setOopNoTimer] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(DEFAULT_EXAM_SECONDS);
  const [savedLabel, setSavedLabel] = useState<string>('Чернетку збережено локально');

  // Academic Integrity session state (quietly persisted per UID)
  const [integrity, setIntegrity] = useState<SessionIntegrityState>(createInitialIntegrityState);
  const integrityRef = useRef<SessionIntegrityState>(integrity);
  const awayStartRef = useRef<number | null>(null);

  // Modals & Toasts
  const [pledgeModalOpen, setPledgeModalOpen] = useState<boolean>(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState<boolean>(false);
  const [confirmResetDraftOpen, setConfirmResetDraftOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  // Listen to browser hash/history changes for ?mode=archive
  useEffect(() => {
    const syncArchive = () => setArchiveMode(isArchiveRequestedFromUrl());
    window.addEventListener('hashchange', syncArchive);
    window.addEventListener('popstate', syncArchive);
    return () => {
      window.removeEventListener('hashchange', syncArchive);
      window.removeEventListener('popstate', syncArchive);
    };
  }, []);

  // Load local draft (including remaining timer & academic integrity session state) for a specific user UID
  const restoreLocalDraft = useCallback((uid: string): SessionIntegrityState => {
    const fallbackQ2 = getInitialQ2Order(uid);
    const emptyInt = createInitialIntegrityState();
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_PREFIX + uid);
      if (!raw) {
        setAnswers({ ...createEmptyAnswers(), q2: fallbackQ2 });
        setOopNoTimer(false);
        setTimerSeconds(DEFAULT_EXAM_SECONDS);
        integrityRef.current = emptyInt;
        setIntegrity(emptyInt);
        return emptyInt;
      }
      const parsed = JSON.parse(raw) as {
        answers?: Partial<StudentAnswers>;
        oopNoTimer?: boolean;
        timerSeconds?: number;
        examLocked?: boolean;
        pledgeAccepted?: boolean;
        pledgeAcceptedAt?: string;
        tabSwitches?: number;
        awaySeconds?: number;
        pasteAttempts?: number;
      };
      if (parsed.answers) {
        setAnswers({
          ...createEmptyAnswers(),
          ...parsed.answers,
          q2:
            Array.isArray(parsed.answers.q2) && parsed.answers.q2.length === 4
              ? parsed.answers.q2
              : fallbackQ2,
          q9: Array.isArray(parsed.answers.q9) ? parsed.answers.q9 : [],
          q10: Array.isArray(parsed.answers.q10) ? parsed.answers.q10 : [],
        });
      } else {
        setAnswers({ ...createEmptyAnswers(), q2: fallbackQ2 });
      }
      setOopNoTimer(Boolean(parsed.oopNoTimer));
      if (
        typeof parsed.timerSeconds === 'number' &&
        Number.isFinite(parsed.timerSeconds) &&
        parsed.timerSeconds >= 0 &&
        parsed.timerSeconds <= DEFAULT_EXAM_SECONDS
      ) {
        setTimerSeconds(Math.floor(parsed.timerSeconds));
      } else {
        setTimerSeconds(DEFAULT_EXAM_SECONDS);
      }

      const restoredInt: SessionIntegrityState = {
        examLocked: Boolean(parsed.examLocked),
        pledgeAccepted: Boolean(parsed.pledgeAccepted),
        pledgeAcceptedAt:
          typeof parsed.pledgeAcceptedAt === 'string' ? parsed.pledgeAcceptedAt.slice(0, 40) : '',
        tabSwitches:
          typeof parsed.tabSwitches === 'number' && Number.isFinite(parsed.tabSwitches)
            ? Math.max(0, Math.min(500, Math.floor(parsed.tabSwitches)))
            : 0,
        awaySeconds:
          typeof parsed.awaySeconds === 'number' && Number.isFinite(parsed.awaySeconds)
            ? Math.max(0, Math.min(86400, Math.floor(parsed.awaySeconds)))
            : 0,
        pasteAttempts:
          typeof parsed.pasteAttempts === 'number' && Number.isFinite(parsed.pasteAttempts)
            ? Math.max(0, Math.min(500, Math.floor(parsed.pasteAttempts)))
            : 0,
      };
      integrityRef.current = restoredInt;
      setIntegrity(restoredInt);
      setSavedLabel('Чернетку відновлено локально');
      return restoredInt;
    } catch {
      setAnswers({ ...createEmptyAnswers(), q2: fallbackQ2 });
      setTimerSeconds(DEFAULT_EXAM_SECONDS);
      integrityRef.current = emptyInt;
      setIntegrity(emptyInt);
      return emptyInt;
    }
  }, []);

  const persistLocalDraft = useCallback(
    (
      uid: string,
      nextAnswers: StudentAnswers,
      nextOop: boolean,
      nextTimer: number,
      overrideIntegrity?: SessionIntegrityState
    ) => {
      const intState = overrideIntegrity ?? integrityRef.current;
      try {
        localStorage.setItem(
          DRAFT_STORAGE_PREFIX + uid,
          JSON.stringify({
            answers: nextAnswers,
            oopNoTimer: nextOop,
            timerSeconds: nextTimer,
            examLocked: intState.examLocked,
            pledgeAccepted: intState.pledgeAccepted,
            pledgeAcceptedAt: intState.pledgeAcceptedAt,
            tabSwitches: intState.tabSwitches,
            awaySeconds: intState.awaySeconds,
            pasteAttempts: intState.pasteAttempts,
          })
        );
        setSavedLabel('Чернетку збережено локально');
      } catch {
        // ignore quota errors
      }
    },
    []
  );

  const patchLocalIntegrityStorage = useCallback((uid: string, nextInt: SessionIntegrityState) => {
    try {
      const key = DRAFT_STORAGE_PREFIX + uid;
      const raw = localStorage.getItem(key);
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      localStorage.setItem(
        key,
        JSON.stringify({
          ...parsed,
          examLocked: nextInt.examLocked,
          pledgeAccepted: nextInt.pledgeAccepted,
          pledgeAcceptedAt: nextInt.pledgeAcceptedAt,
          tabSwitches: nextInt.tabSwitches,
          awaySeconds: nextInt.awaySeconds,
          pasteAttempts: nextInt.pasteAttempts,
        })
      );
    } catch {
      // ignore
    }
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);

      if (!nextUser) {
        setCloudProfile(null);
        setCloudSubmission(null);
        const emptyInt = createInitialIntegrityState();
        integrityRef.current = emptyInt;
        setIntegrity(emptyInt);
        setPledgeModalOpen(false);
        setStudentStage('auth');
        return;
      }

      const restoredInt = restoreLocalDraft(nextUser.uid);
      setLoadingStudentData(true);
      try {
        const [profile, sub] = await Promise.all([
          fetchUserProfile(nextUser.uid),
          fetchStudentSubmission(nextUser.uid),
        ]);
        setCloudProfile(profile);
        setCloudSubmission(sub);
        if (sub) {
          const unlocked = createInitialIntegrityState();
          integrityRef.current = unlocked;
          setIntegrity(unlocked);
          setStudentStage('status');
        } else if (profile && restoredInt.examLocked) {
          setStudentStage('exam');
        } else {
          setStudentStage('auth');
        }
      } catch {
        notify('error', 'Не вдалося завантажити дані профілю з сервера.');
      } finally {
        setLoadingStudentData(false);
      }
    });
    return unsub;
  }, [notify, restoreLocalDraft]);

  const canAccessTeacherTab = !user || isTeacherAdmin(user);

  // Immediately return authenticated non-teacher users to the student workspace
  useEffect(() => {
    if (user && !isTeacherAdmin(user) && mainTab === 'teacher') {
      setMainTab('student');
    }
  }, [user, mainTab]);

  // Exam timer runs only while on Step 3 (exam) and not in OOP no-timer mode
  useEffect(() => {
    if (studentStage !== 'exam' || mainTab !== 'student' || oopNoTimer) return;
    const id = setInterval(() => {
      setTimerSeconds((prev) => {
        const next = prev > 0 ? prev - 1 : 0;
        if (user && next % 10 === 0) {
          try {
            const key = DRAFT_STORAGE_PREFIX + user.uid;
            const raw = localStorage.getItem(key);
            const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
            localStorage.setItem(key, JSON.stringify({ ...parsed, timerSeconds: next }));
          } catch {
            // ignore
          }
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [studentStage, mainTab, oopNoTimer, user]);

  // Quiet tab-focus & away-time logger (active ONLY during exam; never shows scary alerts to student)
  useEffect(() => {
    if (mainTab !== 'student' || studentStage !== 'exam' || !user || cloudSubmission) {
      awayStartRef.current = null;
      return;
    }

    const uid = user.uid;

    const markAway = () => {
      if (awayStartRef.current === null) {
        awayStartRef.current = Date.now();
      }
    };

    const markReturned = () => {
      if (awayStartRef.current === null) return;
      const elapsedSec = Math.round((Date.now() - awayStartRef.current) / 1000);
      awayStartRef.current = null;
      if (elapsedSec < 2) return;

      const cur = integrityRef.current;
      const nextInt: SessionIntegrityState = {
        ...cur,
        tabSwitches: Math.min(500, cur.tabSwitches + 1),
        awaySeconds: Math.min(86400, cur.awaySeconds + elapsedSec),
      };
      integrityRef.current = nextInt;
      setIntegrity(nextInt);
      patchLocalIntegrityStorage(uid, nextInt);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        markAway();
      } else {
        markReturned();
      }
    };

    const handleWindowBlur = () => {
      markAway();
    };

    const handleWindowFocus = () => {
      if (!document.hidden) {
        markReturned();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      awayStartRef.current = null;
    };
  }, [mainTab, studentStage, user, cloudSubmission, patchLocalIntegrityStorage]);

  const handleSignInGoogle = async () => {
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      notify('success', 'Успішний вхід через Google-акаунт.');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/unauthorized-domain') {
        notify(
          'error',
          'Цей домен ще не додано в Firebase Authorized domains. Перевірте Крок 4 інструкції розгортання.'
        );
      } else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        notify(
          'error',
          'Не вдалося виконати вхід через Google. Дозвольте спливаючі вікна й спробуйте ще раз.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCloudProfile(null);
      setCloudSubmission(null);
      setSubmitErrorMessage(null);
      setStudentStage('auth');
      notify('info', 'Ви вийшли з Google-акаунту.');
    } catch {
      notify('error', 'Помилка під час виходу з акаунту.');
    }
  };

  const handleSaveProfileAndContinue = async (
    data: {
      fullName: string;
      className: string;
      note: string;
    },
    destination: ProfileNextDestination = 'exam'
  ) => {
    if (!user || !user.email) return;
    setSavingProfile(true);
    try {
      const saved = await saveUserProfile(
        user.uid,
        user.email,
        data.fullName,
        data.className,
        data.note,
        Boolean(cloudProfile)
      );
      setCloudProfile(saved);
      if (destination === 'theory') {
        setStudentStage('theory');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (integrityRef.current.examLocked || integrityRef.current.pledgeAccepted) {
        setStudentStage('exam');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setPledgeModalOpen(true);
      }
    } catch {
      notify('error', 'Не вдалося зберегти профіль. Перевірте підключення та спробуйте ще раз.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdateAnswers = (patch: Partial<StudentAnswers>) => {
    setAnswers((prev) => {
      const next = { ...prev, ...patch };
      if (user) persistLocalDraft(user.uid, next, oopNoTimer, timerSeconds);
      return next;
    });
  };

  const handleUpdateStudentPartial = (patch: Partial<StudentProfile>) => {
    if (patch.oopNoTimer !== undefined) {
      setOopNoTimer(patch.oopNoTimer);
      if (user) persistLocalDraft(user.uid, answers, patch.oopNoTimer, timerSeconds);
    }
  };

  const handlePasteBlocked = useCallback(() => {
    if (!user) return;
    const cur = integrityRef.current;
    const nextInt: SessionIntegrityState = {
      ...cur,
      pasteAttempts: Math.min(500, cur.pasteAttempts + 1),
    };
    integrityRef.current = nextInt;
    setIntegrity(nextInt);
    patchLocalIntegrityStorage(user.uid, nextInt);
  }, [user, patchLocalIntegrityStorage]);

  const handleAcceptPledgeAndStart = () => {
    if (!user) return;
    const cur = integrityRef.current;
    const nextInt: SessionIntegrityState = {
      ...cur,
      examLocked: true,
      pledgeAccepted: true,
      pledgeAcceptedAt: cur.pledgeAcceptedAt || new Date().toISOString(),
    };
    integrityRef.current = nextInt;
    setIntegrity(nextInt);
    persistLocalDraft(user.uid, answers, oopNoTimer, timerSeconds, nextInt);
    setPledgeModalOpen(false);
    setStudentStage('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetDraft = () => {
    const freshAnswers: StudentAnswers = {
      ...createEmptyAnswers(),
      q2: getInitialQ2Order(user?.uid),
    };
    setAnswers(freshAnswers);
    setOopNoTimer(false);
    setTimerSeconds(DEFAULT_EXAM_SECONDS);
    setSavedLabel('Чернетку очищено');
    if (user) {
      // Preserve academic integrity lock and counters across draft clears
      persistLocalDraft(user.uid, freshAnswers, false, DEFAULT_EXAM_SECONDS, integrityRef.current);
    }
    setConfirmResetDraftOpen(false);
    notify('info', 'Чернетку відповідей очищено.');
  };

  const handleConfirmCloudSubmit = async () => {
    setConfirmSubmitOpen(false);
    if (!user || !user.email) {
      notify('error', 'Сесія Google неактивна. Увійдіть повторно, щоб здати роботу.');
      return;
    }
    if (!cloudProfile) {
      notify('error', 'Спочатку збережіть профіль учня на Кроці 1.');
      setStudentStage('auth');
      return;
    }

    setSubmittingWork(true);
    setSubmitErrorMessage(null);
    try {
      const existing = await fetchStudentSubmission(user.uid);
      if (existing) {
        setCloudSubmission(existing);
        setSubmitErrorMessage(null);
        const unlocked = createInitialIntegrityState();
        integrityRef.current = unlocked;
        setIntegrity(unlocked);
        setStudentStage('status');
        try {
          localStorage.removeItem(DRAFT_STORAGE_PREFIX + user.uid);
        } catch {
          // ignore
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        notify('info', 'Роботу вже було здано раніше — відкрито ваш збережений результат.');
        return;
      }

      const curInt = integrityRef.current;
      const integrityPayload: IntegrityReport = {
        pledgeAccepted: curInt.pledgeAccepted,
        pledgeAcceptedAt: curInt.pledgeAcceptedAt,
        tabSwitches: curInt.tabSwitches,
        awaySeconds: curInt.awaySeconds,
        pasteAttempts: curInt.pasteAttempts,
        theoryLocked: curInt.examLocked,
        shuffleSeed: computeShuffleSeed(user.uid),
      };
      const submitted = await submitStudentWorkToFirestore(
        user.uid,
        user.email,
        {
          fullName: cloudProfile.fullName,
          className: cloudProfile.className,
          note: cloudProfile.note,
        },
        answers,
        oopNoTimer,
        integrityPayload
      );
      setCloudSubmission(submitted);
      setSubmitErrorMessage(null);
      const unlocked = createInitialIntegrityState();
      integrityRef.current = unlocked;
      setIntegrity(unlocked);
      setStudentStage('status');
      try {
        localStorage.removeItem(DRAFT_STORAGE_PREFIX + user.uid);
      } catch {
        // ignore
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify('success', 'Роботу успішно здано та записано в журнал вчителя!');
    } catch (err) {
      const friendlyError = describeFirestoreError(
        err,
        'Не вдалося здати роботу. Перевірте інтернет-з’єднання та спробуйте ще раз.'
      );
      setSubmitErrorMessage(friendlyError);
      notify('error', friendlyError);
    } finally {
      setSubmittingWork(false);
    }
  };

  const handleRefreshStudentStatus = async () => {
    if (!user) return;
    setRefreshingStatus(true);
    try {
      const fresh = await fetchStudentSubmission(user.uid);
      setCloudSubmission(fresh);
      if (!fresh) {
        const cleanInt = createInitialIntegrityState();
        integrityRef.current = cleanInt;
        setIntegrity(cleanInt);
        setAnswers({ ...createEmptyAnswers(), q2: getInitialQ2Order(user.uid) });
        setTimerSeconds(DEFAULT_EXAM_SECONDS);
        try {
          localStorage.removeItem(DRAFT_STORAGE_PREFIX + user.uid);
        } catch {
          // ignore
        }
        setStudentStage(cloudProfile ? 'theory' : 'auth');
        notify('info', 'Учитель скинув попередню спробу — ви можете пройти роботу заново.');
      } else if (fresh.status === 'graded') {
        notify('success', `Оцінка комісії оновлена: ${fresh.finalGrade} балів (${fresh.finalLevel} рівень).`);
      } else {
        notify('info', 'Статус оновлено: робота ще очікує перевірки відкритих завдань.');
      }
    } catch {
      notify('error', 'Не вдалося оновити статус перевірки.');
    } finally {
      setRefreshingStatus(false);
    }
  };

  const handleDownloadCurrentExamBackup = () => {
    const curInt = integrityRef.current;
    const integrityPayload: IntegrityReport = {
      pledgeAccepted: curInt.pledgeAccepted,
      pledgeAcceptedAt: curInt.pledgeAcceptedAt,
      tabSwitches: curInt.tabSwitches,
      awaySeconds: curInt.awaySeconds,
      pasteAttempts: curInt.pasteAttempts,
      theoryLocked: curInt.examLocked,
      shuffleSeed: computeShuffleSeed(user?.uid),
    };
    const payload = buildStudentBackupPayload({
      uid: user?.uid,
      email: user?.email || undefined,
      fullName: cloudProfile?.fullName || user?.displayName || 'Учень 5 класу',
      className: cloudProfile?.className || '5 клас',
      note: cloudProfile?.note || '',
      oopNoTimer,
      answers,
      integrity: integrityPayload,
      source: 'student_backup',
    });
    downloadStudentBackupJson(payload, 'rezerv_5kl');
    notify(
      'success',
      'Резервну копію відповідей (JSON) збережено на пристрій. За потреби передай цей файл учителю.'
    );
  };

  const handleDownloadBackupCopy = () => {
    if (!cloudSubmission) return;
    const payload = buildStudentBackupPayload({
      uid: cloudSubmission.uid,
      email: cloudSubmission.email,
      fullName: cloudSubmission.fullName,
      className: cloudSubmission.className,
      date: cloudSubmission.submittedAt?.toDate
        ? cloudSubmission.submittedAt.toDate().toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      note: cloudSubmission.note,
      oopNoTimer: cloudSubmission.oopNoTimer,
      answers: cloudSubmission.answers,
      integrity: cloudSubmission.integrity ?? null,
      source: 'submitted_copy',
    });
    downloadStudentBackupJson(payload, 'externat_5kl');
  };

  const enterArchiveMode = () => {
    setArchiveMode(true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('mode', 'archive');
      window.history.pushState({}, '', url.toString());
    } catch {
      // ignore
    }
  };

  const exitArchiveMode = () => {
    setArchiveMode(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('mode');
      url.hash = '';
      window.history.pushState({}, '', url.toString());
    } catch {
      // ignore
    }
  };

  // Hidden Archive Container (previous full 4-module offline version)
  if (archiveMode) {
    return <LegacyArchiveContainer onExitArchive={exitArchiveMode} />;
  }

  const studentProfileBridge: StudentProfile = {
    ...createDefaultStudent(),
    name: cloudProfile?.fullName || user?.displayName || '',
    school: cloudProfile?.className || '',
    note: cloudProfile?.note || '',
    oopNoTimer,
  };

  const stageLabels: { id: StudentStage; num: string; label: string }[] = [
    { id: 'auth', num: '1', label: 'Авторизація і профіль' },
    { id: 'theory', num: '2', label: 'Студія теорії (за бажанням)' },
    { id: 'exam', num: '3', label: 'Діагностична робота' },
    { id: 'status', num: '4', label: 'Результат здачі' },
  ];

  const canNavigateToStage = (target: StudentStage): boolean => {
    if (loadingStudentData || !user) return false;
    if (cloudSubmission) {
      return target === 'theory' || target === 'status';
    }
    if (!cloudProfile) {
      return target === 'auth';
    }
    if (integrity.examLocked) {
      return target === 'exam';
    }
    return target === 'auth' || target === 'theory' || target === 'exam';
  };

  const handleStageSelect = (target: StudentStage) => {
    if (!canNavigateToStage(target) || target === studentStage) return;
    if (target === 'exam' && !integrity.examLocked && !integrity.pledgeAccepted) {
      setPledgeModalOpen(true);
      return;
    }
    setStudentStage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const initialQ2Order = getInitialQ2Order(user?.uid);
  const completedTasks = countCompletedTasks(answers, initialQ2Order);
  const completionPct = calculateProgress(answers, initialQ2Order);
  const missingTasks = Math.max(0, 12 - completedTasks);
  const hasAnyTouchedAnswer = Boolean(
    answers.q1a ||
      answers.q1b ||
      answers.q2.join('') !== initialQ2Order.join('') ||
      answers.q3_1 ||
      answers.q3_2 ||
      answers.q3_formula ||
      answers.q3_num.trim() ||
      answers.q4_1 ||
      answers.q4_2 ||
      answers.q4_3 ||
      answers.q5a ||
      answers.q5b ||
      answers.q6_1 ||
      answers.q6_2 ||
      answers.q6_3 ||
      answers.q7_1 ||
      answers.q7_2 ||
      answers.q7_3 ||
      answers.q8.trim() ||
      answers.q9.length > 0 ||
      answers.q10.length > 0 ||
      answers.q11.trim() ||
      answers.q12.trim()
  );

  const isCompletelyEmpty = !hasAnyTouchedAnswer;
  const submitModalTitle = isCompletelyEmpty
    ? 'Увага: робота порожня! Усе одно здати?'
    : completedTasks === 0
    ? 'Увага: жодне завдання ще не завершено!'
    : missingTasks > 0
    ? 'Здати незавершену роботу?'
    : 'Здати діагностичну роботу?';

  const submitWarningMessage = isCompletelyEmpty
    ? 'Ти ще не заповнив(ла) жодного з 12 завдань (0%). Якщо підтвердиш здачу зараз, у журнал вчителя буде передано порожній бланк (0 автобалів) без можливості повторної спроби. Повернутися до завдань чи все одно здати?'
    : completedTasks === 0
    ? 'Жодне з 12 завдань ще не заповнено повністю (0%). Якщо підтвердиш здачу зараз, роботу буде зафіксовано в журналі вчителя без можливості редагування (1 спроба).'
    : missingTasks > 0
    ? `Заповнено ${completedTasks} із 12 завдань (${completionPct}%). Незаповнених завдань: ${missingTasks}. Після підтвердження відповіді буде зафіксовано в журналі вчителя без можливості редагування (1 спроба).`
    : `Усі 12 завдань заповнено (${completionPct}%). Після підтвердження відповіді будуть зафіксовані в журналі вчителя — змінити їх після відправки буде неможливо.`;

  const submitConfirmLabel = isCompletelyEmpty
    ? 'Так, здати порожню роботу'
    : completedTasks === 0
    ? 'Усе одно здати'
    : 'Підтвердити та здати';

  const submitCancelLabel = missingTasks > 0 ? 'Повернутися до завдань' : 'Скасувати';

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#0F172A] dark:bg-[#0E1116] dark:text-[#F3F4F6] flex flex-col transition-colors duration-200">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="border-b border-slate-200 dark:border-[#2B3440] bg-white/95 dark:bg-[#161B22]/95 backdrop-blur-sm no-print">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setMainTab('student')}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-950 dark:text-[#F3F4F6] whitespace-nowrap shrink-0 hover:text-[#4338CA] dark:hover:text-[#E0A83B] transition-colors"
          >
            Історичний хронотоп
          </button>

          {/* Zone 2: Clean single-line tabs */}
          <nav
            aria-label="Основна навігація"
            className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-slate-600 dark:text-[#9CA3AF]"
          >
            <button
              type="button"
              onClick={() => setMainTab('student')}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                mainTab === 'student'
                  ? 'text-[#4338CA] dark:text-[#E0A83B] font-semibold'
                  : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Діагностика учня
              {mainTab === 'student' && (
                <span className="absolute right-0 -bottom-[15px] left-0 h-0.5 bg-[#4338CA] dark:bg-[#E0A83B]" />
              )}
            </button>

            {canAccessTeacherTab && (
              <button
                type="button"
                onClick={() => setMainTab('teacher')}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  mainTab === 'teacher'
                    ? 'text-[#4338CA] dark:text-[#E0A83B] font-semibold'
                    : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                Панель вчителя
                {mainTab === 'teacher' && (
                  <span className="absolute right-0 -bottom-[15px] left-0 h-0.5 bg-[#4338CA] dark:bg-[#E0A83B]" />
                )}
              </button>
            )}
          </nav>

          {/* Zone 3: Single auth action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-[#252E3B] whitespace-nowrap shrink-0"
                title={user.email || ''}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Вийти</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleSignInGoogle}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-3.5 sm:px-4 py-2 text-xs font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Увійти Google</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Workspace Utility Strip: Stepper + Dual Theme Switcher (outside top bar) */}
      <div className="border-b border-slate-200/70 dark:border-[#2B3440]/80 bg-white/60 dark:bg-[#12161D] no-print">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {mainTab === 'student' || !canAccessTeacherTab ? (
            <nav
              aria-label="Етапи проходження"
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-[#9CA3AF]"
            >
              {stageLabels.map((st, idx) => {
                const active = studentStage === st.id;
                const clickable = canNavigateToStage(st.id) && !active;
                const isLockedTheory =
                  !cloudSubmission && integrity.examLocked && st.id === 'theory';
                return (
                  <React.Fragment key={st.id}>
                    {idx > 0 && (
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                        /
                      </span>
                    )}
                    {clickable ? (
                      <button
                        type="button"
                        onClick={() => handleStageSelect(st.id)}
                        className="text-slate-600 dark:text-slate-300 hover:text-[#4338CA] dark:hover:text-[#E0A83B] transition-colors whitespace-nowrap"
                      >
                        <span className="font-mono mr-1">{st.num}.</span>
                        {st.label}
                      </button>
                    ) : (
                      <span
                        aria-current={active ? 'step' : undefined}
                        title={
                          isLockedTheory
                            ? 'Студія теорії зачинена на час виконання роботи та відкриється після здачі'
                            : undefined
                        }
                        className={
                          active
                            ? 'font-semibold text-[#4338CA] dark:text-[#E0A83B] whitespace-nowrap'
                            : 'inline-flex items-center gap-1 text-slate-400 dark:text-slate-500 whitespace-nowrap'
                        }
                      >
                        {isLockedTheory && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
                        <span className="font-mono">{st.num}.</span>
                        <span>{st.label}</span>
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          ) : (
            <span className="text-xs text-slate-500 dark:text-[#9CA3AF]">
              Кабінет адміністратора курсу · 5 клас, І семестр
            </span>
          )}

          {/* Dual Theme Switcher (Vibrant Educational Light <-> Dark Graphite-Gold) */}
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#0E1116] p-0.5 border border-slate-200 dark:border-[#2B3440]">
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-white text-[#4338CA] shadow-xs'
                  : 'text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Світла</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-[#1C232D] text-[#E0A83B] shadow-xs'
                  : 'text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Темна</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {mainTab === 'student' || !canAccessTeacherTab ? (
          <div className="space-y-6">
            {loadingStudentData ? (
              <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-10 text-center">
                <p className="text-sm text-slate-600 dark:text-[#9CA3AF]">Завантаження профілю та статусу роботи...</p>
              </section>
            ) : studentStage === 'auth' ? (
              <AuthProfileStep
                user={user}
                authLoading={authLoading}
                signingIn={signingIn}
                existingProfile={cloudProfile}
                savingProfile={savingProfile}
                onSignInGoogle={handleSignInGoogle}
                onSignOut={handleSignOut}
                onSaveProfileAndContinue={handleSaveProfileAndContinue}
              />
            ) : studentStage === 'theory' && (cloudProfile || cloudSubmission) ? (
              <SemesterTheoryStep
                studentName={cloudProfile?.fullName || cloudSubmission?.fullName || ''}
                className={cloudProfile?.className || cloudSubmission?.className || ''}
                alreadySubmitted={Boolean(cloudSubmission)}
                onBackToProfile={() => {
                  if (cloudSubmission) setStudentStage('status');
                  else setStudentStage('auth');
                }}
                onStartExam={() => {
                  if (cloudSubmission) {
                    setStudentStage('status');
                  } else if (integrity.examLocked || integrity.pledgeAccepted) {
                    setStudentStage('exam');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    setPledgeModalOpen(true);
                  }
                }}
              />
            ) : studentStage === 'exam' && user && cloudProfile && !cloudSubmission ? (
              <StudentWorkView
                student={studentProfileBridge}
                answers={answers}
                timerSeconds={timerSeconds}
                savedLabel={savedLabel}
                preliminaryResult={null}
                cloudMode={{
                  uid: user.uid,
                  email: user.email || '',
                  submitting: submittingWork,
                  theoryLocked: integrity.examLocked,
                  submitErrorMessage,
                  onBackToTheory: () => {
                    if (integrity.examLocked) return;
                    setStudentStage('theory');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  },
                  onRequestCloudSubmit: () => setConfirmSubmitOpen(true),
                  onDownloadBackup: handleDownloadCurrentExamBackup,
                  onRetryCloudSubmit: () => void handleConfirmCloudSubmit(),
                  onPasteBlocked: handlePasteBlocked,
                }}
                onUpdateStudent={handleUpdateStudentPartial}
                onUpdateAnswers={handleUpdateAnswers}
                onRequestReset={() => setConfirmResetDraftOpen(true)}
                onFinishWork={() => setConfirmSubmitOpen(true)}
                onExportJSON={handleDownloadBackupCopy}
                onNotify={notify}
              />
            ) : cloudSubmission ? (
              <StudentSubmissionStatus
                submission={cloudSubmission}
                refreshing={refreshingStatus}
                onRefreshStatus={handleRefreshStudentStatus}
                onOpenTheory={() => {
                  setStudentStage('theory');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onDownloadCopy={handleDownloadBackupCopy}
              />
            ) : (
              <AuthProfileStep
                user={user}
                authLoading={authLoading}
                signingIn={signingIn}
                existingProfile={cloudProfile}
                savingProfile={savingProfile}
                onSignInGoogle={handleSignInGoogle}
                onSignOut={handleSignOut}
                onSaveProfileAndContinue={handleSaveProfileAndContinue}
              />
            )}
          </div>
        ) : (
          <CloudTeacherDashboard
            user={user}
            authLoading={authLoading}
            signingIn={signingIn}
            onSignInGoogle={handleSignInGoogle}
            onSignOut={handleSignOut}
            onOpenArchive={enterArchiveMode}
            onBackToStudent={() => setMainTab('student')}
            onSubmissionUpdated={(updated) => {
              if (user && updated.uid === user.uid) {
                setCloudSubmission(updated);
              }
            }}
            onSubmissionDeleted={(deletedUid) => {
              if (user && deletedUid === user.uid) {
                setCloudSubmission(null);
                const cleanInt = createInitialIntegrityState();
                integrityRef.current = cleanInt;
                setIntegrity(cleanInt);
                setAnswers({ ...createEmptyAnswers(), q2: getInitialQ2Order(user.uid) });
                setTimerSeconds(DEFAULT_EXAM_SECONDS);
                try {
                  localStorage.removeItem(DRAFT_STORAGE_PREFIX + user.uid);
                } catch {
                  // ignore
                }
                setStudentStage(cloudProfile ? 'theory' : 'auth');
              }
            }}
            onNotify={notify}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] py-5 no-print">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs text-slate-500 dark:text-[#9CA3AF] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p>
              5 клас · Вступ до історії України та громадянської освіти (І семестр 2026/2027 н.р.)
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {LICENSE_INFO.shortFooterNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex w-fit items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-[#4338CA] dark:hover:text-[#E0A83B] transition-colors shrink-0"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{theme === 'dark' ? 'Перемкнути на світлу освітню тему' : 'Перемкнути на темну графітову тему'}</span>
          </button>
        </div>
      </footer>

      {/* Academic Integrity Pledge Modal before starting the exam */}
      <IntegrityPledgeModal
        isOpen={pledgeModalOpen}
        studentName={cloudProfile?.fullName || user?.displayName || ''}
        cancelLabel={studentStage === 'theory' ? 'Ще повторити теорію' : 'Повернутися'}
        onAcceptAndStart={handleAcceptPledgeAndStart}
        onClose={() => setPledgeModalOpen(false)}
      />

      {/* Confirm Cloud Submission Modal */}
      <ConfirmModal
        isOpen={confirmSubmitOpen}
        title={submitModalTitle}
        message={submitWarningMessage}
        confirmLabel={submitConfirmLabel}
        cancelLabel={submitCancelLabel}
        onConfirm={handleConfirmCloudSubmit}
        onClose={() => setConfirmSubmitOpen(false)}
      />

      {/* Confirm Draft Clear Modal */}
      <ConfirmModal
        isOpen={confirmResetDraftOpen}
        title="Очистити чернетку відповідей?"
        message="Усі незавершені відповіді на поточному екрані буде очищено. Ви зможете заповнити їх заново перед здачею."
        confirmLabel="Очистити чернетку"
        onConfirm={handleResetDraft}
        onClose={() => setConfirmResetDraftOpen(false)}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainAppContent />
    </ErrorBoundary>
  );
}
