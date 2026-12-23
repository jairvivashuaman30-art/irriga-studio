import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Database,
  FlaskConical,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { STUDY_UNITS, getUnitById } from '../data/units';
import { MathFormula } from '../components/ui/MathFormula';
import { VisualizerEmbed } from '../components/visualizers/VisualizerEmbed';
import { getLabForLesson } from './LaboratoryPage';
import type {
  LabId,
  LabMode,
  ModuleId,
  ReferenceTableTabId,
  StatusLevel,
  StudyLesson,
  StudyStoreState,
} from '../types/irrigation';

export interface StudyRoutePageProps {
  selectedUnitId: ModuleId;
  selectedLessonId: string;
  storeState: StudyStoreState;
  onSelectUnit: (unitId: ModuleId) => void;
  onSelectLesson: (unitId: ModuleId, lessonId: string) => void;
  onCompleteLesson: (unitId: ModuleId, lessonId: string, totalLessons: number) => void;
  onMarkVisited: (unitId: ModuleId) => void;
  onOpenQuickTable: (tab: ReferenceTableTabId) => void;
  onOpenLab: (labId: LabId, mode?: LabMode) => void;
}

function thresholdBadgeClass(status: StatusLevel): string {
  if (status === 'optimo')
    return 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200';
  if (status === 'alerta')
    return 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200';
  return 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200';
}

export const StudyRoutePage: React.FC<StudyRoutePageProps> = ({
  selectedUnitId,
  selectedLessonId,
  storeState,
  onSelectUnit,
  onSelectLesson,
  onCompleteLesson,
  onMarkVisited,
  onOpenQuickTable,
  onOpenLab,
}) => {
  const unit = getUnitById(selectedUnitId);
  const lesson: StudyLesson =
    unit.lessons.find((l) => l.id === selectedLessonId) ?? unit.lessons[0];

  const [debugOpen, setDebugOpen] = useState(true);
  const [modernOpen, setModernOpen] = useState(false);
  const [exampleOpen, setExampleOpen] = useState(true);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    onMarkVisited(unit.id);
  }, [unit.id, onMarkVisited]);

  useEffect(() => {
    setDebugOpen(true);
    setModernOpen(false);
    setExampleOpen(true);
    setAnswers({});
  }, [lesson.id]);

  const completedSet = new Set(storeState.modulesProgress[unit.id]?.completedLessons ?? []);
  const isMastered = completedSet.has(lesson.id);

  const currentIndex = unit.lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIndex > 0 ? unit.lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < unit.lessons.length - 1
      ? unit.lessons[currentIndex + 1]
      : null;

  return (
    <div className="space-y-5">
      {/* Unit Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {STUDY_UNITS.map((u) => {
          const active = u.id === unit.id;
          const done = storeState.modulesProgress[u.id]?.completedLessons.length ?? 0;
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => onSelectUnit(u.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                active
                  ? 'border-agua bg-agua text-white shadow-sm dark:border-sky-400 dark:bg-sky-600'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <span>{u.code}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {done}/{u.lessons.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split: Lesson Index Sidebar + Active Lesson Reader */}
      <div className="grid gap-5 lg:grid-cols-[270px_1fr]">
        {/* Lesson List for Active Unit */}
        <aside className="rounded-2xl border border-slate-300 bg-white p-3.5 shadow-sm lg:sticky lg:top-20 lg:self-start dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-3 border-b border-slate-200 pb-2.5 dark:border-slate-800">
            <div className="text-[11px] font-extrabold uppercase tracking-wide text-agua dark:text-sky-300">
              {unit.code} · {unit.weeks}
            </div>
            <h2 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">{unit.shortTitle}</h2>
          </div>

          <nav className="space-y-1.5" aria-label="Lecciones del módulo">
            {unit.lessons.map((l) => {
              const active = l.id === lesson.id;
              const done = completedSet.has(l.id);
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onSelectLesson(unit.id, l.id)}
                  className={`flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                    active
                      ? 'bg-agua/10 font-bold text-agua dark:bg-sky-950/70 dark:text-sky-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-slate-400 font-mono text-[10px]">
                      {l.order}
                    </span>
                  )}
                  <span className="line-clamp-2">{l.title}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Lesson Content Article */}
        <article className="space-y-5">
          {/* Header */}
          <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-agua/10 px-2.5 py-0.5 text-agua dark:bg-sky-950 dark:text-sky-300">
                  {unit.code} · Lección {lesson.order} de {unit.lessons.length}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" /> ~{lesson.durationMin} min
                </span>
                {isMastered && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Dominada
                  </span>
                )}
              </div>

              {lesson.quickTableKey && (
                <button
                  type="button"
                  onClick={() => onOpenQuickTable(lesson.quickTableKey!)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-suelo/40 bg-suelo-50 px-3 py-1.5 text-xs font-bold text-suelo transition hover:bg-suelo hover:text-white dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-600 dark:hover:text-white"
                >
                  <Database className="h-3.5 w-3.5" />
                  Abrir tabla de referencia
                </button>
              )}
            </div>

            <h1 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
              {lesson.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{lesson.subtitle}</p>
          </div>

          {/* 1. Core Idea */}
          <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-agua dark:text-sky-300">
              <BookMarked className="h-4 w-4" />
              1. Idea Central
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {lesson.coreIdea.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {lesson.keyPoints && lesson.keyPoints.length > 0 && (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {lesson.keyPoints.map((kp) => (
                  <div
                    key={kp.title}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/50"
                  >
                    <div className="font-bold text-slate-900 dark:text-white">{kp.title}</div>
                    <p className="mt-1 text-slate-700 dark:text-slate-300">{kp.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. Formulas & Variables */}
          {lesson.formulas && lesson.formulas.length > 0 && (
            <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-agua dark:text-sky-300">
                2. Fórmulas y Variables Clave
              </h2>
              <div className="space-y-4">
                {lesson.formulas.map((f) => (
                  <div
                    key={f.label}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950"
                  >
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">{f.label}</div>
                    <MathFormula formula={f.formula} display className="my-2" />
                    <div className="mt-2 grid gap-1.5 border-t border-slate-200 pt-2.5 text-xs sm:grid-cols-2 dark:border-slate-800">
                      {f.variables.map((v) => (
                        <div key={v.symbol} className="flex items-baseline gap-1.5">
                          <MathFormula formula={v.symbol} className="font-bold text-agua dark:text-sky-300" />
                          <span className="text-slate-700 dark:text-slate-300">
                            : {v.meaning}{' '}
                            {v.unit && (
                              <span className="font-mono text-[11px] text-slate-500">[{v.unit}]</span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. Thresholds & Memory Cards */}
          {lesson.thresholds && lesson.thresholds.length > 0 && (
            <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-suelo dark:text-amber-300">
                3. Umbrales y Datos de Memoria (Semáforo Agronómico)
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {lesson.thresholds.map((t) => (
                  <div key={t.label} className={`rounded-xl border p-3 text-xs ${thresholdBadgeClass(t.status)}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{t.label}</span>
                      <span className="rounded-md bg-white/70 px-2 py-0.5 font-mono text-[11px] font-extrabold text-slate-900 dark:bg-black/30 dark:text-white">
                        {t.range}
                      </span>
                    </div>
                    <p className="mt-1 opacity-90">{t.meaning}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Common Pitfall */}
          <section className="rounded-2xl border border-rose-300 bg-rose-50/70 p-4 text-xs text-rose-950 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
            <div className="flex items-center gap-2 text-sm font-extrabold text-rose-800 dark:text-rose-300">
              <ShieldAlert className="h-4 w-4" />
              Error Típico / Trampa de Examen o Campo: {lesson.commonPitfall.title}
            </div>
            <p className="mt-1.5 leading-relaxed">{lesson.commonPitfall.explanation}</p>
            <p className="mt-2 rounded-lg bg-white/70 px-3 py-2 font-semibold text-rose-900 dark:bg-black/25 dark:text-rose-100">
              Cómo evitarlo: {lesson.commonPitfall.howToAvoid}
            </p>
          </section>

          {/* 5. Worked Example */}
          {lesson.workedExample && (
            <section className="rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setExampleOpen((o) => !o)}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left"
              >
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <Lightbulb className="h-4 w-4 text-suelo dark:text-amber-400" />
                  Ejemplo Numérico Resuelto: {lesson.workedExample.title}
                </div>
                {exampleOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {exampleOpen && (
                <div className="space-y-3 border-t border-slate-200 px-5 py-4 text-xs dark:border-slate-800">
                  <p className="font-medium text-slate-700 dark:text-slate-300">
                    {lesson.workedExample.statement}
                  </p>
                  <div className="space-y-2">
                    {lesson.workedExample.steps.map((s, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/40"
                      >
                        <div className="font-bold text-slate-900 dark:text-white">
                          Paso {idx + 1}: {s.step}
                        </div>
                        {s.formula && <MathFormula formula={s.formula} className="my-1" />}
                        <div className="text-slate-600 dark:text-slate-400">{s.calculation}</div>
                        <div className="mt-1 font-mono font-bold text-agua dark:text-sky-300">
                          → {s.result}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200">
                    Conclusión: {lesson.workedExample.conclusion}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 6a. Technical Debug Note (Amber Collapsible) */}
          {lesson.debugNote && (
            <section className="rounded-2xl border border-amber-400 bg-amber-50/90 dark:border-amber-700 dark:bg-amber-950/30">
              <button
                type="button"
                onClick={() => setDebugOpen((o) => !o)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-amber-950 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  Nota de Depuración Técnica — {lesson.debugNote.title}
                </div>
                {debugOpen ? <ChevronUp className="h-4 w-4 text-amber-700" /> : <ChevronDown className="h-4 w-4 text-amber-700" />}
              </button>
              {debugOpen && (
                <div className="space-y-1.5 border-t border-amber-300/70 px-4 py-3 text-xs text-amber-950 dark:border-amber-800 dark:text-amber-100">
                  <p>
                    <strong>En diapositiva original:</strong> {lesson.debugNote.slideText}
                  </p>
                  <p>
                    <strong>Corrección obligatoria en IrrigaStudio:</strong> {lesson.debugNote.correction}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* 6b. Modern Field Bridge (Emerald/Cyan Collapsible) */}
          {lesson.modernBridge && (
            <section className="rounded-2xl border border-emerald-400/70 bg-gradient-to-r from-emerald-50 to-sky-50 dark:border-emerald-800 dark:from-emerald-950/30 dark:to-sky-950/30">
              <button
                type="button"
                onClick={() => setModernOpen((o) => !o)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-emerald-900 dark:text-emerald-300">
                  <Wrench className="h-4 w-4" />
                  Puente a Campo Actual — {lesson.modernBridge.title}
                </div>
                {modernOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {modernOpen && (
                <div className="space-y-2 border-t border-emerald-300/60 px-4 py-3 text-xs text-slate-800 dark:border-emerald-900 dark:text-slate-200">
                  <p>{lesson.modernBridge.content}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {lesson.modernBridge.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-cultivo shadow-sm dark:bg-slate-900 dark:text-emerald-300"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 7. Embedded Interactive Visualizer */}
          {lesson.visualizerId && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-agua dark:text-sky-300">
                <Sparkles className="h-4 w-4" />
                Simulador Interactivo Integrado
              </div>
              <VisualizerEmbed id={lesson.visualizerId} />
            </section>
          )}

          {/* 8. Active Micro-Check + Mark as Mastered */}
          <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-cultivo dark:text-emerald-400">
              Micro-Chequeo Activo
            </h2>
            <div className="space-y-4">
              {lesson.microChecks.map((q) => {
                const chosen = answers[q.id];
                const answered = chosen !== undefined;
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-800/40">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{q.question}</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, idx) => {
                        let btnStyle =
                          'border-slate-300 bg-white text-slate-800 hover:border-agua dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200';
                        if (answered) {
                          if (idx === q.correctIndex) {
                            btnStyle =
                              'border-emerald-500 bg-emerald-100 text-emerald-950 font-bold dark:border-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-200';
                          } else if (idx === chosen) {
                            btnStyle =
                              'border-rose-500 bg-rose-100 text-rose-950 dark:border-rose-700 dark:bg-rose-950/70 dark:text-rose-200';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className={`rounded-xl border px-3 py-2 text-left text-xs transition ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div
                        className={`mt-3 rounded-lg p-2.5 text-xs ${
                          isCorrect
                            ? 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-200'
                            : 'bg-rose-100 text-rose-950 dark:bg-rose-950/60 dark:text-rose-200'
                        }`}
                      >
                        <strong>{isCorrect ? '¡Correcto!' : 'Revisa este punto:'}</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer Actions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="flex gap-2">
                {prevLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(unit.id, prevLesson.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Anterior
                  </button>
                )}
                {nextLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(unit.id, nextLesson.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Siguiente
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => onCompleteLesson(unit.id, lesson.id, unit.lessons.length)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                  isMastered
                    ? 'bg-emerald-600 text-white'
                    : 'bg-agua text-white hover:bg-agua-dark dark:bg-sky-600 dark:hover:bg-sky-500'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isMastered ? 'Lección dominada ✓' : 'Marcar lección como dominada'}
              </button>
            </div>

            {/* Direct Connection to Matching Dual Laboratory */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-agua/25 bg-agua/5 px-4 py-3 dark:border-sky-800 dark:bg-sky-950/30">
              <div className="flex items-center gap-2 text-xs font-bold text-agua dark:text-sky-300">
                <FlaskConical className="h-4 w-4 shrink-0" />
                <span>¿Listo para aplicar esta lección con datos reales o ejercicios guiados?</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenLab(getLabForLesson(lesson), 'calculator')}
                  className="rounded-lg border border-agua bg-white px-3 py-1.5 text-xs font-extrabold text-agua transition hover:bg-agua hover:text-white dark:border-sky-500 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-sky-600 dark:hover:text-white"
                >
                  Abrir Calculadora →
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLab(getLabForLesson(lesson), 'practice')}
                  className="rounded-lg bg-cultivo px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  Practicar en el Laboratorio →
                </button>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};

export default StudyRoutePage;
