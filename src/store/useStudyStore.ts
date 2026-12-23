import { useCallback, useEffect, useState } from 'react';
import type {
  ModuleId,
  ModuleProgress,
  PracticeRecord,
  SM2CardState,
  StudyStoreState,
  ThemeMode,
} from '../types/irrigation';

export const STUDY_STORAGE_KEY = 'irrigastudio_study_v1';
const CURRENT_SCHEMA_VERSION = 1;

const MODULE_IDS: ModuleId[] = ['0', 'I', 'II', 'III', 'IV'];

function createEmptyModuleProgress(): ModuleProgress {
  return {
    completedLessons: [],
    exercisesCompleted: 0,
    masteryPct: 0,
    lastVisitedAt: null,
  };
}

export function createInitialStudyState(): StudyStoreState {
  return {
    version: CURRENT_SCHEMA_VERSION,
    theme: 'light',
    modulesProgress: {
      '0': createEmptyModuleProgress(),
      I: createEmptyModuleProgress(),
      II: createEmptyModuleProgress(),
      III: createEmptyModuleProgress(),
      IV: createEmptyModuleProgress(),
    },
    flashcards: {},
    practiceHistory: [],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Pure SuperMemo SM-2 algorithm update for a single flashcard.
 * Quality scale: 0 (total blackout) to 5 (perfect response).
 */
export function calculateSM2NextState(
  prev: SM2CardState | undefined,
  cardId: string,
  quality: 0 | 1 | 2 | 3 | 4 | 5,
  now: Date = new Date()
): SM2CardState {
  const prevReps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;
  const prevEF = prev?.easeFactor ?? 2.5;

  let repetitions: number;
  let intervalDays: number;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions = prevReps + 1;
    if (repetitions === 1) {
      intervalDays = 1;
    } else if (repetitions === 2) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(prevInterval * prevEF);
    }
  }

  const nextEF = Math.max(
    1.3,
    Number((prevEF + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(4))
  );

  const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    cardId,
    repetitions,
    intervalDays,
    easeFactor: nextEF,
    nextReviewDate: nextDate.toISOString(),
    lastQuality: quality,
    lastReviewedAt: now.toISOString(),
  };
}

export function validateBackupPayload(raw: unknown): StudyStoreState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<StudyStoreState>;
  if (candidate.theme !== 'light' && candidate.theme !== 'dark') return null;
  if (!candidate.modulesProgress || typeof candidate.modulesProgress !== 'object') return null;

  const base = createInitialStudyState();
  const modulesProgress = { ...base.modulesProgress };
  for (const modId of MODULE_IDS) {
    const incoming = candidate.modulesProgress[modId];
    if (incoming && typeof incoming === 'object') {
      modulesProgress[modId] = {
        completedLessons: Array.isArray(incoming.completedLessons)
          ? incoming.completedLessons.filter((item): item is string => typeof item === 'string')
          : [],
        exercisesCompleted:
          typeof incoming.exercisesCompleted === 'number' && incoming.exercisesCompleted >= 0
            ? incoming.exercisesCompleted
            : 0,
        masteryPct:
          typeof incoming.masteryPct === 'number'
            ? Math.min(100, Math.max(0, incoming.masteryPct))
            : 0,
        lastVisitedAt: typeof incoming.lastVisitedAt === 'string' ? incoming.lastVisitedAt : null,
      };
    }
  }

  const flashcards: Record<string, SM2CardState> =
    candidate.flashcards && typeof candidate.flashcards === 'object' ? candidate.flashcards : {};

  const practiceHistory: PracticeRecord[] = Array.isArray(candidate.practiceHistory)
    ? candidate.practiceHistory
    : [];

  return {
    version: CURRENT_SCHEMA_VERSION,
    theme: candidate.theme,
    modulesProgress,
    flashcards,
    practiceHistory,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
  };
}

function loadInitialState(): StudyStoreState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialStudyState();
  }
  try {
    const stored = window.localStorage.getItem(STUDY_STORAGE_KEY);
    if (!stored) {
      const prefersDark =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initial = createInitialStudyState();
      initial.theme = prefersDark ? 'dark' : 'light';
      return initial;
    }
    const parsed = JSON.parse(stored);
    return validateBackupPayload(parsed) ?? createInitialStudyState();
  } catch {
    return createInitialStudyState();
  }
}

export function useStudyStore() {
  const [state, setState] = useState<StudyStoreState>(loadInitialState);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', state.theme === 'dark');
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore storage quota errors in private browsing modes
      }
    }
  }, [state]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({
      ...prev,
      theme,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const markModuleVisited = useCallback((moduleId: ModuleId) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      modulesProgress: {
        ...prev.modulesProgress,
        [moduleId]: {
          ...prev.modulesProgress[moduleId],
          lastVisitedAt: now,
        },
      },
      updatedAt: now,
    }));
  }, []);

  const completeLesson = useCallback(
    (moduleId: ModuleId, lessonId: string, totalLessonsInModule = 1) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const mod = prev.modulesProgress[moduleId];
        const lessons = mod.completedLessons.includes(lessonId)
          ? mod.completedLessons
          : [...mod.completedLessons, lessonId];
        const masteryPct = Math.min(
          100,
          Math.round((lessons.length / Math.max(1, totalLessonsInModule)) * 100)
        );
        return {
          ...prev,
          modulesProgress: {
            ...prev.modulesProgress,
            [moduleId]: {
              ...mod,
              completedLessons: lessons,
              masteryPct,
              lastVisitedAt: now,
            },
          },
          updatedAt: now,
        };
      });
    },
    []
  );

  const reviewFlashcard = useCallback((cardId: string, quality: 0 | 1 | 2 | 3 | 4 | 5) => {
    const now = new Date();
    setState((prev) => ({
      ...prev,
      flashcards: {
        ...prev.flashcards,
        [cardId]: calculateSM2NextState(prev.flashcards[cardId], cardId, quality, now),
      },
      updatedAt: now.toISOString(),
    }));
  }, []);

  const getDueFlashcardIds = useCallback(
    (allCardIds: string[], referenceDate: Date = new Date()): string[] => {
      const nowMs = referenceDate.getTime();
      return allCardIds.filter((id) => {
        const card = state.flashcards[id];
        if (!card) return true;
        return new Date(card.nextReviewDate).getTime() <= nowMs;
      });
    },
    [state.flashcards]
  );

  const addPracticeRecord = useCallback((record: Omit<PracticeRecord, 'id' | 'date'>) => {
    const now = new Date().toISOString();
    const newRecord: PracticeRecord = {
      ...record,
      id: `pr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      date: now,
    };
    setState((prev) => {
      const nextModules = { ...prev.modulesProgress };
      if (record.moduleId !== 'GLOBAL') {
        const mod = nextModules[record.moduleId];
        nextModules[record.moduleId] = {
          ...mod,
          exercisesCompleted: mod.exercisesCompleted + 1,
          lastVisitedAt: now,
        };
      }
      return {
        ...prev,
        modulesProgress: nextModules,
        practiceHistory: [newRecord, ...prev.practiceHistory].slice(0, 200),
        updatedAt: now,
      };
    });
  }, []);

  const exportBackup = useCallback((): string => {
    return JSON.stringify(
      {
        app: 'IrrigaStudio',
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2
    );
  }, [state]);

  const importBackup = useCallback((jsonStr: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonStr);
      const rawPayload = parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
      const validated = validateBackupPayload(rawPayload);
      if (!validated) {
        return {
          ok: false,
          error: 'El archivo JSON no tiene una estructura válida de respaldo IrrigaStudio.',
        };
      }
      setState({
        ...validated,
        updatedAt: new Date().toISOString(),
      });
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'No se pudo leer el archivo JSON. Verifica que no esté corrupto.',
      };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...createInitialStudyState(),
      theme: prev.theme,
    }));
  }, []);

  return {
    state,
    theme: state.theme,
    setTheme,
    toggleTheme,
    markModuleVisited,
    completeLesson,
    reviewFlashcard,
    getDueFlashcardIds,
    addPracticeRecord,
    exportBackup,
    importBackup,
    resetProgress,
  };
}
