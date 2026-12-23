import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Play,
  RotateCcw,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { CLINICAL_CASES } from '../data/cases';
import { QUIZ_BANK } from '../data/quizBank';
import { MathFormula } from '../components/ui/MathFormula';
import type {
  ClinicalCase,
  LabId,
  LabMode,
  ModuleId,
  PracticeRecord,
  QuizQuestion,
  StudyStoreState,
} from '../types/irrigation';

export interface CasesAndExamPageProps {
  storeState: StudyStoreState;
  initialTab?: 'cases' | 'exam';
  initialCaseId?: string;
  onRecordPractice: (record: Omit<PracticeRecord, 'id' | 'date'>) => void;
  onOpenLesson: (unitId: ModuleId, lessonId: string) => void;
  onOpenLab: (labId: LabId, mode?: LabMode) => void;
}

const ALL_UNITS: ModuleId[] = ['0', 'I', 'II', 'III', 'IV'];

const UNIT_NAMES: Record<ModuleId, string> = {
  '0': 'Módulo 0 · Contexto Perú',
  I: 'Unidad I · Calidad del Agua',
  II: 'Unidad II · Salinidad y Emisores',
  III: 'Unidad III · Suelo e Infiltración',
  IV: 'Unidad IV · ETc, RLAF y Fertirriego',
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const CasesAndExamPage: React.FC<CasesAndExamPageProps> = ({
  storeState,
  initialTab = 'cases',
  initialCaseId,
  onRecordPractice,
  onOpenLesson,
  onOpenLab,
}) => {
  const [activeTab, setActiveTab] = useState<'cases' | 'exam'>(initialTab);

  // --- CASES STATE ---
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    initialCaseId ?? CLINICAL_CASES[0].id
  );
  const [caseAnswers, setCaseAnswers] = useState<Record<string, number>>({});
  const [caseNotes, setCaseNotes] = useState<string>('');
  const [caseSubmitted, setCaseSubmitted] = useState<boolean>(false);
  const [caseStartedAt, setCaseStartedAt] = useState<number>(() => Date.now());

  useEffect(() => {
    if (initialCaseId) {
      setSelectedCaseId(initialCaseId);
      setActiveTab('cases');
      setCaseAnswers({});
      setCaseNotes('');
      setCaseSubmitted(false);
      setCaseStartedAt(Date.now());
    }
  }, [initialCaseId]);

  const activeCase: ClinicalCase = useMemo(
    () => CLINICAL_CASES.find((c) => c.id === selectedCaseId) ?? CLINICAL_CASES[0],
    [selectedCaseId]
  );

  const completedCaseIds = useMemo(() => {
    const set = new Set<string>();
    for (const r of storeState.practiceHistory) {
      if (r.type === 'caso' && r.caseId) set.add(r.caseId);
    }
    return set;
  }, [storeState.practiceHistory]);

  const handleSelectCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setCaseAnswers({});
    setCaseNotes('');
    setCaseSubmitted(false);
    setCaseStartedAt(Date.now());
  };

  const handleSubmitCase = () => {
    const score = activeCase.questions.reduce(
      (acc, q) => acc + (caseAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const durationSec = Math.max(1, Math.round((Date.now() - caseStartedAt) / 1000));
    setCaseSubmitted(true);
    onRecordPractice({
      type: 'caso',
      moduleId: activeCase.unitId,
      caseId: activeCase.id,
      title: `${activeCase.code}: ${activeCase.title}`,
      score,
      maxScore: activeCase.questions.length,
      durationSec,
      notes: caseNotes.trim() || undefined,
    });
  };

  // --- EXAM SIMULATOR STATE ---
  const [examMode, setExamMode] = useState<'parcial' | 'final'>('final');
  const [examUnit, setExamUnit] = useState<ModuleId>('I');
  const [useTimer, setUseTimer] = useState<boolean>(true);

  const [examPhase, setExamPhase] = useState<'setup' | 'running' | 'results'>('setup');
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [examIndex, setExamIndex] = useState<number>(0);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examStartedAt, setExamStartedAt] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const examHistory = useMemo(
    () => storeState.practiceHistory.filter((r) => r.type === 'simulacro'),
    [storeState.practiceHistory]
  );

  const startExam = () => {
    let selected: QuizQuestion[] = [];
    if (examMode === 'parcial') {
      const pool = QUIZ_BANK.filter((q) => q.unitId === examUnit);
      selected = shuffleArray(pool).slice(0, 15);
    } else {
      // 30 balanced questions: 6 per unit across the 5 units
      const chunks = ALL_UNITS.flatMap((u) =>
        shuffleArray(QUIZ_BANK.filter((q) => q.unitId === u)).slice(0, 6)
      );
      selected = shuffleArray(chunks);
    }
    setExamQuestions(selected);
    setExamAnswers({});
    setExamIndex(0);
    setExamStartedAt(Date.now());
    setSecondsLeft(examMode === 'parcial' ? 20 * 60 : 40 * 60);
    setExamPhase('running');
  };

  const finishExam = useCallback(() => {
    if (examPhase !== 'running') return;
    const score = examQuestions.reduce(
      (acc, q) => acc + (examAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const durationSec = Math.max(1, Math.round((Date.now() - examStartedAt) / 1000));
    const grade20 = ((score / Math.max(1, examQuestions.length)) * 20).toFixed(2);
    onRecordPractice({
      type: 'simulacro',
      moduleId: examMode === 'parcial' ? examUnit : 'GLOBAL',
      title:
        examMode === 'parcial'
          ? `Parcial ${examUnit === '0' ? 'Módulo 0' : `Unidad ${examUnit}`} (Nota ${grade20}/20)`
          : `Examen Final Integrador AG4023 (Nota ${grade20}/20)`,
      score,
      maxScore: examQuestions.length,
      durationSec,
    });
    setExamPhase('results');
  }, [examAnswers, examMode, examPhase, examQuestions, examStartedAt, examUnit, onRecordPractice]);

  useEffect(() => {
    if (examPhase !== 'running' || !useTimer) return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examPhase, useTimer, secondsLeft, finishExam]);

  const examResults = useMemo(() => {
    if (examQuestions.length === 0) return null;
    const total = examQuestions.length;
    let correct = 0;
    const byUnit: Record<ModuleId, { correct: number; total: number }> = {
      '0': { correct: 0, total: 0 },
      I: { correct: 0, total: 0 },
      II: { correct: 0, total: 0 },
      III: { correct: 0, total: 0 },
      IV: { correct: 0, total: 0 },
    };

    for (const q of examQuestions) {
      byUnit[q.unitId].total += 1;
      if (examAnswers[q.id] === q.correctIndex) {
        correct += 1;
        byUnit[q.unitId].correct += 1;
      }
    }
    const pct = Math.round((correct / total) * 100);
    const grade20 = Number(((correct / total) * 20).toFixed(2));
    return { total, correct, pct, grade20, byUnit };
  }, [examAnswers, examQuestions]);

  const allCaseQuestionsAnswered = activeCase.questions.every(
    (q) => caseAnswers[q.id] !== undefined
  );

  return (
    <div className="space-y-5">
      {/* Top Header + Mode Tabs */}
      <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-suelo/10 px-3 py-1 text-xs font-bold text-suelo dark:bg-amber-950/60 dark:text-amber-300">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Evaluación Clínica y Académica · Escala Peruana sobre 20
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Casos Clínicos de Campo y Simulacro de Examen
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Resuelve los 12 escenarios agronómicos reales del curso o ponte a prueba con el banco verificado de {QUIZ_BANK.length} preguntas.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('cases')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                activeTab === 'cases'
                  ? 'bg-agua text-white shadow-xs dark:bg-sky-600'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <Stethoscope className="h-4 w-4" />
              Casos de Campo ({completedCaseIds.size}/{CLINICAL_CASES.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('exam')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                activeTab === 'exam'
                  ? 'bg-agua text-white shadow-xs dark:bg-sky-600'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <Award className="h-4 w-4" />
              Simulacro de Examen ({QUIZ_BANK.length})
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: CLINICAL FIELD CASES */}
      {activeTab === 'cases' && (
        <div className="grid gap-5 lg:grid-cols-[310px_1fr]">
          {/* Case Selector Sidebar */}
          <aside className="space-y-2 rounded-2xl border border-slate-300 bg-white p-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="px-1 pb-1 text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              12 Casos Integradores AG4023
            </div>
            <div className="space-y-1.5">
              {CLINICAL_CASES.map((c) => {
                const selected = c.id === activeCase.id;
                const done = completedCaseIds.has(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCase(c.id)}
                    className={`flex w-full items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                      selected
                        ? 'border-agua bg-agua/10 dark:border-sky-500 dark:bg-sky-950/50'
                        : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] font-extrabold text-agua dark:text-sky-300">
                          {c.code}
                        </span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.2 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                          {c.unitId === '0' ? 'M0' : `U${c.unitId}`}
                        </span>
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-xs font-bold text-slate-900 dark:text-white">
                        {c.title}
                      </div>
                    </div>
                    {done && (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cultivo dark:text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Case Workspace */}
          <article className="space-y-5 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
            <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-agua/10 px-3 py-1 text-xs font-extrabold text-agua dark:bg-sky-950 dark:text-sky-300">
                  {activeCase.code} · {UNIT_NAMES[activeCase.unitId]}
                </span>
                {completedCaseIds.has(activeCase.id) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Caso resuelto
                  </span>
                )}
              </div>
              <h2 className="mt-2.5 text-xl font-extrabold text-slate-900 dark:text-white">
                {activeCase.title}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-suelo dark:text-amber-300">
                {activeCase.subtitle}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {activeCase.context}
              </p>
            </div>

            {/* Field Data Table */}
            <div>
              <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Datos de Campo / Laboratorio
              </h3>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {activeCase.fieldData.map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {row.label}
                    </div>
                    <div className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-white">
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Diagnostic Decisions */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-agua dark:text-sky-300">
                Decisiones Diagnósticas ({activeCase.questions.length})
              </h3>
              {activeCase.questions.map((q, qIdx) => {
                const chosen = caseAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30"
                  >
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, idx) => {
                        const isSelected = chosen === idx;
                        const isCorrect = idx === q.correctIndex;
                        let style =
                          'border-slate-300 bg-white text-slate-800 hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                        if (caseSubmitted) {
                          if (isCorrect) {
                            style =
                              'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-200';
                          } else if (isSelected && !isCorrect) {
                            style =
                              'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-200';
                          }
                        } else if (isSelected) {
                          style =
                            'border-agua bg-agua/10 text-agua dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-200';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={caseSubmitted}
                            onClick={() =>
                              setCaseAnswers((prev) => ({
                                ...prev,
                                [q.id]: idx,
                              }))
                            }
                            className={`flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${style}`}
                          >
                            <span className="mt-0.5 font-mono font-extrabold">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {caseSubmitted && isCorrect && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                            {caseSubmitted && isSelected && !isCorrect && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {caseSubmitted && (
                      <div className="mt-3 rounded-lg bg-white p-3 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <strong className="text-agua dark:text-sky-300">Fundamento: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Optional Field Notes */}
            <div>
              <label
                htmlFor="case-notes"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                Justificación propia / notas de campo (opcional, se guarda en tu historial):
              </label>
              <textarea
                id="case-notes"
                rows={2}
                disabled={caseSubmitted}
                value={caseNotes}
                onChange={(e) => setCaseNotes(e.target.value)}
                placeholder="Resume tu criterio agronómico antes de revelar la rúbrica modelo..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-agua focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            {!caseSubmitted ? (
              <button
                type="button"
                disabled={!allCaseQuestionsAnswered}
                onClick={handleSubmitCase}
                className="inline-flex items-center gap-2 rounded-xl bg-agua px-5 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-agua-dark disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                <CheckCircle2 className="h-4 w-4" />
                Evaluar Caso y Revelar Rúbrica Modelo
              </button>
            ) : (
              <div className="space-y-4 rounded-2xl border-2 border-cultivo/40 bg-emerald-50/50 p-5 dark:border-emerald-800 dark:bg-emerald-950/20">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-cultivo dark:text-emerald-300">
                    Rúbrica Técnica Modelo — {activeCase.code}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleSelectCase(activeCase.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-agua dark:text-slate-400"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reintentar caso
                  </button>
                </div>

                <div className="space-y-2.5 text-xs text-slate-800 dark:text-slate-200">
                  <div>
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      Decisión óptima:{' '}
                    </span>
                    {activeCase.rubric.optimalDecision}
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      Base físico-química y agronómica:{' '}
                    </span>
                    {activeCase.rubric.scientificBasis}
                  </div>
                  <div>
                    <div className="font-extrabold text-rose-700 dark:text-rose-300">
                      Errores comunes a evitar:
                    </div>
                    <ul className="mt-1 space-y-1 pl-4">
                      {activeCase.rubric.commonErrors.map((err) => (
                        <li key={err} className="list-disc">
                          {err}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-emerald-200 pt-3 dark:border-emerald-900">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(activeCase.unitId, activeCase.lessonId)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-agua px-3.5 py-2 text-xs font-bold text-white hover:bg-agua-dark dark:bg-sky-600"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Repasar lección teórica →
                  </button>
                  {activeCase.labId && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(activeCase.labId!, 'calculator')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-suelo bg-suelo/10 px-3.5 py-2 text-xs font-bold text-suelo hover:bg-suelo hover:text-white dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      Comprobar en Laboratorio →
                    </button>
                  )}
                </div>
              </div>
            )}
          </article>
        </div>
      )}

      {/* TAB 2: EXAM SIMULATOR */}
      {activeTab === 'exam' && (
        <div className="space-y-5">
          {/* SETUP PHASE */}
          {examPhase === 'setup' && (
            <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <section className="space-y-5 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Configurar Simulacro de Examen AG4023
                </h2>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setExamMode('final')}
                    className={`rounded-2xl border-2 p-4 text-left transition ${
                      examMode === 'final'
                        ? 'border-agua bg-agua/5 dark:border-sky-500 dark:bg-sky-950/40'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-extrabold uppercase text-agua dark:text-sky-300">
                      Modo Integrador
                    </div>
                    <div className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                      Examen Final Completo
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      30 preguntas balanceadas (6 por cada módulo 0–IV). Cronómetro sugerido: 40 min.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExamMode('parcial')}
                    className={`rounded-2xl border-2 p-4 text-left transition ${
                      examMode === 'parcial'
                        ? 'border-agua bg-agua/5 dark:border-sky-500 dark:bg-sky-950/40'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-extrabold uppercase text-suelo dark:text-amber-300">
                      Modo Enfocado
                    </div>
                    <div className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                      Examen Parcial por Unidad
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      15 preguntas aleatorias de la unidad que elijas. Cronómetro sugerido: 20 min.
                    </p>
                  </button>
                </div>

                {examMode === 'parcial' && (
                  <div>
                    <div className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                      Selecciona el módulo a evaluar:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ALL_UNITS.map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setExamUnit(u)}
                          className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                            examUnit === u
                              ? 'bg-agua text-white dark:bg-sky-600'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {u === '0' ? 'Módulo 0' : `Unidad ${u}`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={useTimer}
                    onChange={(e) => setUseTimer(e.target.checked)}
                    className="h-4 w-4 rounded accent-agua"
                  />
                  <Clock className="h-4 w-4 text-agua dark:text-sky-400" />
                  Activar cronómetro ({examMode === 'parcial' ? '20 minutos' : '40 minutos'})
                </label>

                <button
                  type="button"
                  onClick={startExam}
                  className="inline-flex items-center gap-2 rounded-xl bg-agua px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-agua-dark dark:bg-sky-600 dark:hover:bg-sky-500"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Iniciar Simulacro Ahora
                </button>
              </section>

              {/* Recent Exam History */}
              <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Historial de Simulacros ({examHistory.length})
                </h3>
                {examHistory.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Aún no registras simulacros. Tus notas sobre 20 y evolución quedarán guardadas aquí y en tu respaldo JSON.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {examHistory.slice(0, 8).map((rec) => {
                      const grade20 = ((rec.score / Math.max(1, rec.maxScore)) * 20).toFixed(2);
                      const passed = Number(grade20) >= 11;
                      return (
                        <div
                          key={rec.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/50"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {rec.title}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {new Date(rec.date).toLocaleDateString('es-PE')} · {rec.score}/{rec.maxScore} aciertos
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-lg px-2 py-1 font-mono text-xs font-extrabold ${
                              passed
                                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {grade20}/20
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* RUNNING PHASE */}
          {examPhase === 'running' && examQuestions[examIndex] && (
            <section className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
              {/* Top Exam Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                <div>
                  <div className="text-xs font-extrabold text-agua dark:text-sky-300">
                    Pregunta {examIndex + 1} de {examQuestions.length} ·{' '}
                    {examQuestions[examIndex].unitId === '0'
                      ? 'Módulo 0'
                      : `Unidad ${examQuestions[examIndex].unitId}`}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Respondidas: {Object.keys(examAnswers).length} / {examQuestions.length}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {useTimer && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-xs font-extrabold ${
                        secondsLeft < 180
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {formatSeconds(secondsLeft)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={finishExam}
                    className="rounded-xl bg-cultivo px-4 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                  >
                    Finalizar y Calificar
                  </button>
                </div>
              </div>

              {/* Question Body */}
              {(() => {
                const q = examQuestions[examIndex];
                const chosen = examAnswers[q.id];
                return (
                  <div className="space-y-4 py-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {q.category}
                      </span>
                    </div>
                    <h2 className="text-base font-extrabold leading-snug text-slate-900 sm:text-lg dark:text-white">
                      {q.question}
                    </h2>
                    {q.formulaLatex && (
                      <div className="overflow-x-auto rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
                        <MathFormula formula={q.formulaLatex} display />
                      </div>
                    )}

                    <div className="space-y-2">
                      {q.options.map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setExamAnswers((prev) => ({
                              ...prev,
                              [q.id]: idx,
                            }))
                          }
                          className={`flex w-full items-start gap-2.5 rounded-xl border-2 px-4 py-3 text-left text-xs font-bold transition sm:text-sm ${
                            chosen === idx
                              ? 'border-agua bg-agua/10 text-agua dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-200'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                          }`}
                        >
                          <span className="font-mono font-extrabold">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Prev / Next Controls */}
              <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  disabled={examIndex === 0}
                  onClick={() => setExamIndex((i) => Math.max(0, i - 1))}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (examIndex < examQuestions.length - 1) {
                      setExamIndex((i) => i + 1);
                    } else {
                      finishExam();
                    }
                  }}
                  className="rounded-xl bg-agua px-4 py-2 text-xs font-extrabold text-white hover:bg-agua-dark dark:bg-sky-600"
                >
                  {examIndex < examQuestions.length - 1 ? 'Siguiente →' : 'Entregar Examen'}
                </button>
              </div>

              {/* Question Navigator Grid */}
              <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
                {examQuestions.map((q, idx) => {
                  const answered = examAnswers[q.id] !== undefined;
                  const current = idx === examIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setExamIndex(idx)}
                      className={`h-7 w-7 rounded-lg font-mono text-[11px] font-bold transition ${
                        current
                          ? 'bg-agua text-white ring-2 ring-agua/40 dark:bg-sky-500'
                          : answered
                            ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* RESULTS PHASE */}
          {examPhase === 'results' && examResults && (
            <div className="space-y-5">
              {/* Score Summary & Gap Map */}
              <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
                <section className="flex flex-col items-center justify-center rounded-2xl border-2 border-agua/30 bg-white p-6 text-center shadow-sm dark:border-sky-800 dark:bg-slate-900">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    Calificación Universitaria (Sobre 20)
                  </div>
                  <div
                    className={`mt-2 font-mono text-5xl font-black ${
                      examResults.grade20 >= 14
                        ? 'text-cultivo dark:text-emerald-400'
                        : examResults.grade20 >= 11
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {examResults.grade20.toFixed(2)}
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-300">
                    {examResults.correct} / {examResults.total} aciertos ({examResults.pct}%)
                  </div>
                  <span
                    className={`mt-3 rounded-full px-3 py-1 text-xs font-extrabold ${
                      examResults.grade20 >= 14
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                        : examResults.grade20 >= 11
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300'
                    }`}
                  >
                    {examResults.grade20 >= 14
                      ? 'Dominio Destacado'
                      : examResults.grade20 >= 11
                        ? 'Aprobado · Reforzar brechas'
                        : 'Necesita repaso dirigido'}
                  </span>

                  <button
                    type="button"
                    onClick={() => setExamPhase('setup')}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-agua px-4 py-2.5 text-xs font-extrabold text-white hover:bg-agua-dark dark:bg-sky-600"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Nuevo Simulacro
                  </button>
                </section>

                {/* Gap Map by Unit */}
                <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-suelo dark:text-amber-400" />
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Mapa de Brechas por Unidad
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Prioriza tu repaso en los módulos con porcentaje más bajo:
                  </p>
                  <div className="mt-4 space-y-3">
                    {ALL_UNITS.filter((u) => examResults.byUnit[u].total > 0).map((u) => {
                      const row = examResults.byUnit[u];
                      const uPct = Math.round((row.correct / row.total) * 100);
                      const barColor =
                        uPct >= 75
                          ? 'bg-emerald-500'
                          : uPct >= 55
                            ? 'bg-amber-500'
                            : 'bg-rose-500';
                      return (
                        <div key={u}>
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-800 dark:text-slate-200">
                              {UNIT_NAMES[u]}
                            </span>
                            <span className="font-mono text-slate-700 dark:text-slate-300">
                              {row.correct}/{row.total} ({uPct}%)
                            </span>
                          </div>
                          <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${uPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Full Question-by-Question Review */}
              <section className="space-y-3 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Revisión Detallada Pregunta por Pregunta
                </h3>
                <div className="space-y-3">
                  {examQuestions.map((q, idx) => {
                    const userAns = examAnswers[q.id];
                    const isRight = userAns === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl border p-4 ${
                          isRight
                            ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20'
                            : 'border-rose-300 bg-rose-50/40 dark:border-rose-900 dark:bg-rose-950/20'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {idx + 1}. {q.question}
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              isRight
                                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-200'
                                : 'bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-200'
                            }`}
                          >
                            {isRight ? 'Correcta' : userAns === undefined ? 'Sin responder' : 'Incorrecta'}
                          </span>
                        </div>
                        {q.formulaLatex && (
                          <div className="mt-2 overflow-x-auto">
                            <MathFormula formula={q.formulaLatex} />
                          </div>
                        )}
                        <div className="mt-2 space-y-1 text-xs">
                          {userAns !== undefined && !isRight && (
                            <div className="text-rose-800 dark:text-rose-300">
                              <strong>Tu respuesta:</strong> {q.options[userAns]}
                            </div>
                          )}
                          <div className="text-emerald-900 dark:text-emerald-300">
                            <strong>Respuesta correcta:</strong> {q.options[q.correctIndex]}
                          </div>
                          <p className="pt-1 text-slate-700 dark:text-slate-300">
                            {q.explanation}
                          </p>
                        </div>
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onOpenLesson(q.unitId, q.lessonId)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-agua hover:underline dark:text-sky-300"
                          >
                            <BookOpen className="h-3 w-3" />
                            Repasar lección →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CasesAndExamPage;
