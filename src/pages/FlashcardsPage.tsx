import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  Flame,
  Layers,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { FLASHCARDS } from '../data/flashcards';
import { calculateSM2NextState } from '../store/useStudyStore';
import { MathFormula } from '../components/ui/MathFormula';
import type { FlashcardItem, FlashcardType, ModuleId, StudyStoreState } from '../types/irrigation';

export interface FlashcardsPageProps {
  storeState: StudyStoreState;
  getDueFlashcardIds: (allCardIds: string[], referenceDate?: Date) => string[];
  onReviewFlashcard: (cardId: string, quality: 0 | 1 | 2 | 3 | 4 | 5) => void;
  onOpenLesson: (unitId: ModuleId, lessonId: string) => void;
}

const UNIT_FILTERS: Array<{ id: 'ALL' | ModuleId; label: string }> = [
  { id: 'ALL', label: 'Todas' },
  { id: '0', label: 'Módulo 0' },
  { id: 'I', label: 'Unidad I' },
  { id: 'II', label: 'Unidad II' },
  { id: 'III', label: 'Unidad III' },
  { id: 'IV', label: 'Unidad IV' },
];

const TYPE_FILTERS: Array<{ id: 'ALL' | FlashcardType; label: string }> = [
  { id: 'ALL', label: 'Todos los tipos' },
  { id: 'concepto', label: 'Concepto' },
  { id: 'formula', label: 'Fórmula' },
  { id: 'umbral', label: 'Umbral' },
  { id: 'conversion', label: 'Conversión' },
];

const TYPE_BADGE: Record<FlashcardType, { label: string; cls: string }> = {
  concepto: {
    label: 'Concepto',
    cls: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
  },
  formula: {
    label: 'Fórmula',
    cls: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200',
  },
  umbral: {
    label: 'Umbral',
    cls: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  },
  conversion: {
    label: 'Conversión',
    cls: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  },
};

function formatIntervalLabel(quality: 1 | 3 | 4 | 5, prevIntervalDays: number): string {
  if (quality === 1) return '<10 min';
  if (prevIntervalDays <= 1) return '1 día';
  return `${prevIntervalDays} días`;
}

export const FlashcardsPage: React.FC<FlashcardsPageProps> = ({
  storeState,
  getDueFlashcardIds,
  onReviewFlashcard,
  onOpenLesson,
}) => {
  const [unitFilter, setUnitFilter] = useState<'ALL' | ModuleId>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | FlashcardType>('ALL');
  const [studyMode, setStudyMode] = useState<'due' | 'free'>('due');
  const [flipped, setFlipped] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionAgainQueue, setSessionAgainQueue] = useState<string[]>([]);
  const [freeOrderSeed, setFreeOrderSeed] = useState(0);
  const [freeIndex, setFreeIndex] = useState(0);

  const allCardIds = useMemo(() => FLASHCARDS.map((c) => c.id), []);
  const dueIdSet = useMemo(
    () => new Set(getDueFlashcardIds(allCardIds)),
    [allCardIds, getDueFlashcardIds]
  );

  // Global deck metrics
  const metrics = useMemo(() => {
    let dueCount = 0;
    let newCount = 0;
    let masteredCount = 0;
    for (const c of FLASHCARDS) {
      const st = storeState.flashcards[c.id];
      if (!st) {
        newCount += 1;
        dueCount += 1;
      } else {
        if (dueIdSet.has(c.id)) dueCount += 1;
        if (st.repetitions >= 2) masteredCount += 1;
      }
    }
    return { total: FLASHCARDS.length, dueCount, newCount, masteredCount };
  }, [dueIdSet, storeState.flashcards]);

  // Filtered pool
  const filteredPool = useMemo(() => {
    const base = FLASHCARDS.filter((c) => {
      if (unitFilter !== 'ALL' && c.unitId !== unitFilter) return false;
      if (typeFilter !== 'ALL' && c.type !== typeFilter) return false;
      return true;
    });

    if (studyMode === 'due') {
      const dueCards = base.filter((c) => dueIdSet.has(c.id));
      // Also include any card pressed "Otra vez" in this session at the back of the queue
      const dueMap = new Map(dueCards.map((c) => [c.id, c]));
      const againCards = sessionAgainQueue
        .map((id) => base.find((c) => c.id === id))
        .filter((c): c is FlashcardItem => c !== undefined && !dueMap.has(c.id));
      return [...dueCards, ...againCards];
    }

    // Free practice mode: deterministic shuffle based on freeOrderSeed
    if (freeOrderSeed === 0) return base;
    const copy = [...base];
    let s = freeOrderSeed * 9301 + 49297;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [unitFilter, typeFilter, studyMode, dueIdSet, sessionAgainQueue, freeOrderSeed]);

  const currentCard: FlashcardItem | null = useMemo(() => {
    if (filteredPool.length === 0) return null;
    if (studyMode === 'due') return filteredPool[0];
    return filteredPool[freeIndex % filteredPool.length];
  }, [filteredPool, studyMode, freeIndex]);

  const currentSM2 = currentCard ? storeState.flashcards[currentCard.id] : undefined;

  const intervalPreviews = useMemo(() => {
    if (!currentCard) {
      return { 1: '<10 min', 3: '1 día', 4: '1 día', 5: '1 día' };
    }
    const q1 = calculateSM2NextState(currentSM2, currentCard.id, 1);
    const q3 = calculateSM2NextState(currentSM2, currentCard.id, 3);
    const q4 = calculateSM2NextState(currentSM2, currentCard.id, 4);
    const q5 = calculateSM2NextState(currentSM2, currentCard.id, 5);
    return {
      1: formatIntervalLabel(1, q1.intervalDays),
      3: formatIntervalLabel(3, q3.intervalDays),
      4: formatIntervalLabel(4, q4.intervalDays),
      5: formatIntervalLabel(5, q5.intervalDays),
    };
  }, [currentCard, currentSM2]);

  const handleRate = useCallback(
    (quality: 1 | 3 | 4 | 5) => {
      if (!currentCard) return;
      onReviewFlashcard(currentCard.id, quality);
      setSessionReviewed((n) => n + 1);
      setFlipped(false);

      if (studyMode === 'due') {
        if (quality === 1) {
          setSessionAgainQueue((prev) => [...prev.filter((id) => id !== currentCard.id), currentCard.id]);
        } else {
          setSessionAgainQueue((prev) => prev.filter((id) => id !== currentCard.id));
        }
      } else {
        setFreeIndex((idx) => idx + 1);
      }
    },
    [currentCard, onReviewFlashcard, studyMode]
  );

  // Reset flip when filters change
  useEffect(() => {
    setFlipped(false);
    setFreeIndex(0);
  }, [unitFilter, typeFilter, studyMode]);

  // Keyboard shortcuts: Space to flip, 1/2/3/4 to rate when flipped
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') {
          e.preventDefault();
          handleRate(1);
        } else if (e.key === '2') {
          e.preventDefault();
          handleRate(3);
        } else if (e.key === '3') {
          e.preventDefault();
          handleRate(4);
        } else if (e.key === '4') {
          e.preventDefault();
          handleRate(5);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, flipped, handleRate]);

  const sessionGoal = 20;
  const sessionPct = Math.min(100, Math.round((sessionReviewed / sessionGoal) * 100));

  return (
    <div className="space-y-5">
      {/* Header & Metrics */}
      <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-agua/10 px-3 py-1 text-xs font-bold text-agua dark:bg-sky-950 dark:text-sky-300">
              <Layers className="h-3.5 w-3.5" />
              Repetición Espaciada SuperMemo SM-2 · {metrics.total} Tarjetas
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Gimnasio de Flashcards AG4023
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Memoriza conceptos, fórmulas KaTeX, umbrales agronómicos y conversiones de campo. Atajos:{' '}
              <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                Espacio
              </kbd>{' '}
              voltear ·{' '}
              <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                1–4
              </kbd>{' '}
              calificar.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
              <div className="font-mono text-lg font-extrabold text-amber-800 dark:text-amber-300">
                {metrics.dueCount}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                Pendientes hoy
              </div>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-center dark:border-sky-900/60 dark:bg-sky-950/30">
              <div className="font-mono text-lg font-extrabold text-agua dark:text-sky-300">
                {metrics.newCount}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-agua/80 dark:text-sky-400">
                Nuevas
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="font-mono text-lg font-extrabold text-cultivo dark:text-emerald-300">
                {metrics.masteredCount}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                Dominadas
              </div>
            </div>
          </div>
        </div>

        {/* Session Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Meta de sesión rápida: <strong>{sessionReviewed}</strong> / {sessionGoal} repasadas hoy
            </span>
            <span className="font-mono font-bold text-agua dark:text-sky-300">{sessionPct}%</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-agua to-emerald-500 transition-all duration-300"
              style={{ width: `${sessionPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Filters Toolbar */}
      <section className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Unit Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {UNIT_FILTERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUnitFilter(u.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  unitFilter === u.id
                    ? 'bg-agua text-white dark:bg-sky-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>

          {/* Mode Toggle + Shuffle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setStudyMode('due')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  studyMode === 'due'
                    ? 'bg-white text-agua shadow-xs dark:bg-slate-900 dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Solo pendientes hoy
              </button>
              <button
                type="button"
                onClick={() => setStudyMode('free')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  studyMode === 'free'
                    ? 'bg-white text-agua shadow-xs dark:bg-slate-900 dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Práctica libre
              </button>
            </div>

            {studyMode === 'free' && (
              <button
                type="button"
                onClick={() => {
                  setFreeOrderSeed((s) => s + 1);
                  setFreeIndex(0);
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-agua dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Barajar
              </button>
            )}
          </div>
        </div>

        {/* Type Pills + Counter */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  typeFilter === t.id
                    ? 'bg-suelo text-white dark:bg-amber-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
            En cola actual: {filteredPool.length} tarjeta(s)
          </span>
        </div>
      </section>

      {/* Active Flashcard Stage */}
      {currentCard ? (
        <section className="mx-auto max-w-3xl">
          <div className="overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-md transition dark:border-slate-700 dark:bg-slate-900">
            {/* Card Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-agua px-2 py-0.5 text-[11px] font-extrabold text-white dark:bg-sky-600">
                  {currentCard.unitId === '0' ? 'Módulo 0' : `Unidad ${currentCard.unitId}`}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold ${TYPE_BADGE[currentCard.type].cls}`}
                >
                  {TYPE_BADGE[currentCard.type].label}
                </span>
                {currentSM2 ? (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Rep: {currentSM2.repetitions} · EF: {currentSM2.easeFactor.toFixed(2)}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-agua dark:text-sky-300">
                    <Sparkles className="h-3 w-3" />
                    Tarjeta nueva
                  </span>
                )}
              </div>
              <span className="font-mono text-[11px] text-slate-400">{currentCard.id}</span>
            </div>

            {/* Front Face */}
            <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                Pregunta / Estímulo Activo
              </div>
              <h2 className="mt-3 text-lg font-extrabold leading-snug text-slate-900 sm:text-xl dark:text-white">
                {currentCard.front}
              </h2>
              {currentCard.frontLatex && (
                <div className="mt-4 flex justify-center overflow-x-auto rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/70">
                  <MathFormula formula={currentCard.frontLatex} display />
                </div>
              )}

              {!flipped && (
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-agua px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-agua-dark dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    <Eye className="h-4 w-4" />
                    Mostrar respuesta (Espacio)
                  </button>
                </div>
              )}
            </div>

            {/* Back Face (Revealed) */}
            {flipped && (
              <div className="border-t-2 border-dashed border-agua/30 bg-sky-50/40 px-6 py-6 sm:px-10 dark:border-sky-800/60 dark:bg-slate-950/60">
                <div className="text-center">
                  <div className="text-[11px] font-extrabold uppercase tracking-widest text-cultivo dark:text-emerald-400">
                    Respuesta Validada
                  </div>
                  <p className="mt-2.5 text-sm font-semibold leading-relaxed text-slate-800 sm:text-base dark:text-slate-100">
                    {currentCard.back}
                  </p>
                  {currentCard.backLatex && (
                    <div className="mt-4 flex justify-center overflow-x-auto rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                      <MathFormula formula={currentCard.backLatex} display />
                    </div>
                  )}
                </div>

                {currentCard.memoryTip && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-left text-xs text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div>
                      <span className="font-extrabold">Clave de memoria / Trampa: </span>
                      {currentCard.memoryTip}
                    </div>
                  </div>
                )}

                {/* SM-2 Rating Buttons */}
                <div className="mt-6">
                  <div className="mb-2 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    ¿Qué tan bien recordaste la respuesta? (El algoritmo SM-2 programa tu próximo repaso)
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => handleRate(1)}
                      className="flex flex-col items-center rounded-xl border border-rose-300 bg-rose-50 px-3 py-2.5 text-rose-900 transition hover:bg-rose-600 hover:text-white dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200 dark:hover:bg-rose-600"
                    >
                      <span className="text-xs font-extrabold">1 · Otra vez</span>
                      <span className="mt-0.5 font-mono text-[11px] opacity-85">
                        {intervalPreviews[1]}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRate(3)}
                      className="flex flex-col items-center rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-amber-900 transition hover:bg-amber-600 hover:text-white dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-600"
                    >
                      <span className="text-xs font-extrabold">2 · Difícil</span>
                      <span className="mt-0.5 font-mono text-[11px] opacity-85">
                        {intervalPreviews[3]}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRate(4)}
                      className="flex flex-col items-center rounded-xl border border-sky-300 bg-sky-50 px-3 py-2.5 text-sky-900 transition hover:bg-agua hover:text-white dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-600"
                    >
                      <span className="text-xs font-extrabold">3 · Bien</span>
                      <span className="mt-0.5 font-mono text-[11px] opacity-85">
                        {intervalPreviews[4]}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRate(5)}
                      className="flex flex-col items-center rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-emerald-900 transition hover:bg-cultivo hover:text-white dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-600"
                    >
                      <span className="text-xs font-extrabold">4 · Fácil</span>
                      <span className="mt-0.5 font-mono text-[11px] opacity-85">
                        {intervalPreviews[5]}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Discreet Lesson Link */}
                <div className="mt-5 flex justify-end border-t border-slate-200 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(currentCard.unitId, currentCard.lessonId)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-agua hover:underline dark:text-sky-300"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Ir a la lección relacionada →
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-2xl rounded-2xl border border-emerald-300 bg-emerald-50/70 p-8 text-center dark:border-emerald-800 dark:bg-emerald-950/30">
          <CheckCircle2 className="mx-auto h-12 w-12 text-cultivo dark:text-emerald-400" />
          <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
            ¡No tienes tarjetas pendientes en este filtro!
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Completaste el repaso programado por SM-2 para la selección actual. Puedes cambiar de unidad o activar el modo de práctica libre para seguir reforzando.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setStudyMode('free')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-agua px-4 py-2.5 text-xs font-extrabold text-white hover:bg-agua-dark dark:bg-sky-600"
            >
              <Shuffle className="h-4 w-4" />
              Cambiar a Práctica Libre
            </button>
            <button
              type="button"
              onClick={() => {
                setUnitFilter('ALL');
                setTypeFilter('ALL');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <RotateCcw className="h-4 w-4" />
              Restablecer filtros
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default FlashcardsPage;
