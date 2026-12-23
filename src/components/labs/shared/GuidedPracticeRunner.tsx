import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  HelpCircle,
  RefreshCw,
  Send,
  XCircle,
} from 'lucide-react';
import {
  evaluatePracticeAnswer,
  generateExercise,
} from '../../../engines/exerciseGenerator';
import type {
  LabId,
  ModuleId,
  PracticeAnswerEvaluation,
  PracticeExercise,
  PracticeRecord,
  ReferenceTableTabId,
} from '../../../types/irrigation';
import { MathFormula } from '../../ui/MathFormula';

const UNIT_MAP: Record<PracticeExercise['unitId'], ModuleId> = {
  '0': '0',
  '1': 'I',
  '2': 'II',
  '3': 'III',
  '4': 'IV',
};

export interface GuidedPracticeRunnerProps {
  labId: LabId;
  quickTableTab?: ReferenceTableTabId;
  onOpenQuickTable: (tab: ReferenceTableTabId) => void;
  onRecordPractice: (record: Omit<PracticeRecord, 'id' | 'date'>) => void;
}

export const GuidedPracticeRunner: React.FC<GuidedPracticeRunnerProps> = ({
  labId,
  quickTableTab,
  onOpenQuickTable,
  onRecordPractice,
}) => {
  const [exercise, setExercise] = useState<PracticeExercise>(() => generateExercise(labId));
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [hintsShown, setHintsShown] = useState<number>(0);
  const [evaluations, setEvaluations] = useState<Record<string, PracticeAnswerEvaluation> | null>(
    null
  );
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());

  useEffect(() => {
    setExercise(generateExercise(labId));
    setInputs({});
    setHintsShown(0);
    setEvaluations(null);
    setStartedAt(Date.now());
  }, [labId]);

  const handleNewExercise = () => {
    setExercise(generateExercise(labId));
    setInputs({});
    setHintsShown(0);
    setEvaluations(null);
    setStartedAt(Date.now());
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const nextEval: Record<string, PracticeAnswerEvaluation> = {};
    let score = 0;

    for (const q of exercise.questions) {
      const raw = (inputs[q.key] ?? '').replace(',', '.').trim();
      const parsed = raw === '' ? Number.NaN : Number(raw);
      const ev = evaluatePracticeAnswer(parsed, q.expectedValue, q.tolerancePct);
      nextEval[q.key] = ev;
      if (ev.isCorrect) score += 1;
    }

    setEvaluations(nextEval);

    const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    onRecordPractice({
      type: 'practica',
      moduleId: UNIT_MAP[exercise.unitId],
      labId,
      title: exercise.title,
      score,
      maxScore: exercise.questions.length,
      durationSec,
    });
  };

  const totalCorrect = evaluations
    ? Object.values(evaluations).filter((e) => e.isCorrect).length
    : 0;

  return (
    <div className="space-y-5">
      {/* Exercise Card */}
      <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-full bg-cultivo/15 px-2.5 py-0.5 text-[11px] font-extrabold text-cultivo dark:bg-emerald-950 dark:text-emerald-300">
              Modo Práctica Guiada · Unidad {UNIT_MAP[exercise.unitId]}
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
              {exercise.title}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickTableTab && (
              <button
                type="button"
                onClick={() => onOpenQuickTable(quickTableTab)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-suelo/40 bg-suelo-50 px-3 py-1.5 text-xs font-bold text-suelo hover:bg-suelo hover:text-white dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
              >
                <Database className="h-3.5 w-3.5" />
                Consultar tabla
              </button>
            )}
            <button
              type="button"
              onClick={handleNewExercise}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:border-agua dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Generar nuevo ejercicio
            </button>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          {exercise.statement}
        </p>

        {/* Given Data Chips */}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {exercise.givenData.map((d) => (
            <div
              key={d.label}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800/50"
            >
              <div className="font-semibold text-slate-500 dark:text-slate-400">{d.label}</div>
              <div className="mt-0.5 font-mono font-bold text-slate-900 dark:text-white">
                {d.value} {d.unit ?? ''}
              </div>
            </div>
          ))}
        </div>

        {/* Progressive Hints */}
        <div className="mt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={hintsShown >= exercise.hints.length}
              onClick={() => setHintsShown((h) => Math.min(exercise.hints.length, h + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 transition hover:bg-amber-100 disabled:opacity-50 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Pedir pista ({hintsShown}/{exercise.hints.length})
            </button>
          </div>
          {hintsShown > 0 && (
            <div className="mt-2.5 space-y-1.5 rounded-xl border border-amber-300 bg-amber-50/70 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
              {exercise.hints.slice(0, hintsShown).map((hint, idx) => (
                <p key={idx}>
                  <strong>Pista {idx + 1}:</strong> {hint}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Answer Form */}
        <form onSubmit={handleCheck} className="mt-5 space-y-3">
          {exercise.questions.map((q) => {
            const ev = evaluations?.[q.key];
            return (
              <div
                key={q.key}
                className={`rounded-xl border p-3.5 ${
                  ev
                    ? ev.isCorrect
                      ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-700 dark:bg-emerald-950/30'
                      : 'border-rose-400 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/30'
                    : 'border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={`ans-${q.key}`} className="text-xs font-bold text-slate-900 dark:text-white">
                    {q.prompt} <span className="font-mono text-agua dark:text-sky-300">[{q.unit}]</span>
                  </label>
                  <span className="text-[11px] text-slate-500">Tolerancia ±{q.tolerancePct}%</span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <input
                    id={`ans-${q.key}`}
                    type="number"
                    step="any"
                    value={inputs[q.key] ?? ''}
                    onChange={(e) => setInputs((prev) => ({ ...prev, [q.key]: e.target.value }))}
                    placeholder={`Ingresa valor en ${q.unit}`}
                    className="w-full max-w-xs rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-slate-900 focus:border-agua focus:outline-none dark:border-slate-600 dark:bg-slate-950 dark:text-white"
                  />
                  {ev && (
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {ev.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-800 dark:text-emerald-300">
                            ¡Correcto! Esperado: {ev.expectedValue} {q.unit} (error {ev.errorPct}%)
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                          <span className="text-rose-800 dark:text-rose-300">
                            Esperado: {ev.expectedValue} {q.unit} (error {Number.isFinite(ev.errorPct) ? `${ev.errorPct}%` : 'sin dato'})
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-agua px-5 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-agua-dark dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              <Send className="h-4 w-4" />
              Comprobar respuesta
            </button>
            {evaluations && (
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                Resultado registrado: {totalCorrect} / {exercise.questions.length} aciertos
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Unlocked Full KaTeX Step-by-Step Resolution */}
      {evaluations && (
        <div className="rounded-2xl border border-emerald-300 bg-white p-5 shadow-sm dark:border-emerald-800 dark:bg-slate-900">
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-cultivo dark:text-emerald-400">
            Resolución Completa Paso a Paso (KaTeX)
          </h3>
          <p className="mt-1 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200">
            Interpretación agronómica: {exercise.takeaway}
          </p>
          <div className="mt-3 space-y-2.5 text-xs">
            {exercise.solutionSteps.map((s, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950"
              >
                <div className="font-bold text-slate-900 dark:text-white">
                  {idx + 1}. {s.label}
                </div>
                {s.formula && <MathFormula formula={s.formula} className="my-1" />}
                {s.substitution && (
                  <div className="text-slate-600 dark:text-slate-400">
                    <MathFormula formula={s.substitution} className="text-[11px]" />
                  </div>
                )}
                <div className="mt-1 font-mono font-bold text-agua dark:text-sky-300">
                  → {s.result}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
