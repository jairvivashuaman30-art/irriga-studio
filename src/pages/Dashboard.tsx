import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookA,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Cpu,
  FlaskConical,
  GraduationCap,
  Layers,
  Play,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { ALL_LESSONS, STUDY_UNITS, SYLLABUS_METADATA } from '../data/units';
import { FLASHCARDS } from '../data/flashcards';
import { CLINICAL_CASES } from '../data/cases';
import { QUIZ_BANK } from '../data/quizBank';
import { GLOSSARY_ENTRIES } from '../data/glossary';
import { VISUALIZERS_CATALOG } from '../components/visualizers/VisualizerEmbed';
import { LABS_CATALOG } from './LaboratoryPage';
import type {
  AppRoute,
  LabId,
  LabMode,
  ModuleId,
  StudyStoreState,
  VisualizerId,
} from '../types/irrigation';

export interface DashboardProps {
  storeState: StudyStoreState;
  dueFlashcardsCount: number;
  onOpenUnit: (unitId: ModuleId, lessonId?: string) => void;
  onOpenVisualizer: (vizId: VisualizerId) => void;
  onOpenLab: (labId: LabId, mode?: LabMode) => void;
  onNavigate: (route: AppRoute) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  storeState,
  dueFlashcardsCount,
  onOpenUnit,
  onOpenVisualizer,
  onOpenLab,
  onNavigate,
}) => {
  const [syllabusOpen, setSyllabusOpen] = useState(false);

  const totalLessons = ALL_LESSONS.length;
  const completedCount = useMemo(() => {
    return STUDY_UNITS.reduce(
      (acc, u) => acc + (storeState.modulesProgress[u.id]?.completedLessons.length ?? 0),
      0
    );
  }, [storeState.modulesProgress]);

  const practiceStats = useMemo(() => {
    const records = storeState.practiceHistory;
    const labRecords = records.filter((r) => r.type === 'practica');
    const totalAttempts = labRecords.length;
    const totalScore = labRecords.reduce((acc, r) => acc + r.score, 0);
    const totalMax = labRecords.reduce((acc, r) => acc + r.maxScore, 0);
    const accuracyPct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

    const completedCases = new Set(
      records.filter((r) => r.type === 'caso' && r.caseId).map((r) => r.caseId)
    ).size;

    const examRecords = records.filter((r) => r.type === 'simulacro');
    const latestExam = examRecords[0] ?? null;
    const latestGrade20 = latestExam
      ? ((latestExam.score / Math.max(1, latestExam.maxScore)) * 20).toFixed(2)
      : null;

    const masteredCards = FLASHCARDS.filter(
      (c) => (storeState.flashcards[c.id]?.repetitions ?? 0) >= 2
    ).length;

    return {
      totalAttempts,
      totalScore,
      totalMax,
      accuracyPct,
      completedCases,
      examCount: examRecords.length,
      latestGrade20,
      masteredCards,
    };
  }, [storeState.practiceHistory, storeState.flashcards]);

  const globalPct = Math.round((completedCount / Math.max(1, totalLessons)) * 100);

  // Determine "Continuar donde lo dejaste": first incomplete lesson in most recently visited unit (or global first incomplete)
  const resumeTarget = useMemo(() => {
    const visitedUnits = [...STUDY_UNITS]
      .filter((u) => storeState.modulesProgress[u.id]?.lastVisitedAt)
      .sort((a, b) =>
        (storeState.modulesProgress[b.id].lastVisitedAt ?? '').localeCompare(
          storeState.modulesProgress[a.id].lastVisitedAt ?? ''
        )
      );

    for (const u of [...visitedUnits, ...STUDY_UNITS]) {
      const done = new Set(storeState.modulesProgress[u.id]?.completedLessons ?? []);
      const next = u.lessons.find((l) => !done.has(l.id));
      if (next) return { unit: u, lesson: next };
    }
    return { unit: STUDY_UNITS[0], lesson: STUDY_UNITS[0].lessons[0] };
  }, [storeState.modulesProgress]);

  return (
    <div className="space-y-6">
      {/* Hero / Global Progress Card */}
      <section className="rounded-2xl border border-agua/25 bg-gradient-to-br from-agua to-agua-dark p-6 text-white shadow-md dark:border-sky-800 dark:from-slate-900 dark:to-agua-dark">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-sky-100">
              <GraduationCap className="h-3.5 w-3.5" />
              {SYLLABUS_METADATA.code} · {SYLLABUS_METADATA.courseName}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Panel de Repaso Activo
            </h1>
            <p className="mt-1.5 text-sm text-sky-100/90">
              Domina la química del agua, control de salinidad, física del suelo, infiltración, ETc, programación RLAF y fertirriego con motores matemáticos validados.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenUnit(resumeTarget.unit.id, resumeTarget.lesson.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-extrabold text-agua shadow-sm transition hover:bg-sky-50"
          >
            <Play className="h-4 w-4 fill-current" />
            Continuar donde lo dejaste
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-100">
            <span>
              Progreso global del curso: <strong>{completedCount}</strong> / {totalLessons} lecciones dominadas
            </span>
            <span className="font-mono text-sm font-extrabold">{globalPct}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${globalPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-sky-100/80">
            Siguiente sugerida: <strong>{resumeTarget.unit.code}</strong> — {resumeTarget.lesson.title}
          </p>
        </div>
      </section>

      {/* Active Recall & Assessment Cockpit (Phase 4) */}
      <section className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('flashcards')}
          className="flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-4 text-left shadow-sm transition hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-500"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <Layers className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
              {dueFlashcardsCount} hoy
            </span>
          </div>
          <div className="mt-3">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              Flashcards SM-2
            </div>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
              {practiceStats.masteredCards}/{FLASHCARDS.length} dominadas · Repetición espaciada
            </p>
          </div>
          <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-agua dark:text-sky-300">
            Repasar ahora <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('exam')}
          className="flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-4 text-left shadow-sm transition hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-500"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-agua dark:bg-sky-950 dark:text-sky-300">
              <Stethoscope className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-agua dark:bg-sky-950 dark:text-sky-300">
              {practiceStats.completedCases}/{CLINICAL_CASES.length}
            </span>
          </div>
          <div className="mt-3">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              Casos Clínicos de Campo
            </div>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
              Cuestionario 1, Majes, Pozo, Dripnet y Fertirriego
            </p>
          </div>
          <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-agua dark:text-sky-300">
            Resolver casos <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('exam')}
          className="flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-4 text-left shadow-sm transition hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-500"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-cultivo dark:bg-emerald-950 dark:text-emerald-300">
              <Award className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
              {practiceStats.latestGrade20 ? `${practiceStats.latestGrade20}/20` : `${QUIZ_BANK.length} preg.`}
            </span>
          </div>
          <div className="mt-3">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              Simulacro de Examen
            </div>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
              {practiceStats.examCount > 0
                ? `${practiceStats.examCount} simulacro(s) · Mapa de brechas`
                : 'Parcial (15) o Final Integrador (30) sobre 20'}
            </p>
          </div>
          <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-agua dark:text-sky-300">
            Iniciar simulacro <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('glossary')}
          className="flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-4 text-left shadow-sm transition hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-500"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <BookA className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {GLOSSARY_ENTRIES.length} térm.
            </span>
          </div>
          <div className="mt-3">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              Glosario Técnico A–Z
            </div>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
              Definiciones, símbolos KaTeX y enlaces a labs
            </p>
          </div>
          <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-agua dark:text-sky-300">
            Explorar glosario <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>
      </section>

      {/* 5 Modules Grid (0 - IV) */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Ruta de Estudio por Módulos (0 – IV)
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {totalLessons} lecciones estructuradas
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {STUDY_UNITS.map((unit) => {
            const doneLessons = storeState.modulesProgress[unit.id]?.completedLessons ?? [];
            const pct = Math.round((doneLessons.length / Math.max(1, unit.lessons.length)) * 100);
            const accentBar =
              unit.accent === 'agua'
                ? 'bg-agua dark:bg-sky-500'
                : unit.accent === 'suelo'
                  ? 'bg-suelo dark:bg-amber-500'
                  : 'bg-cultivo dark:bg-emerald-500';
            const accentText =
              unit.accent === 'agua'
                ? 'text-agua dark:text-sky-300'
                : unit.accent === 'suelo'
                  ? 'text-suelo dark:text-amber-300'
                  : 'text-cultivo dark:text-emerald-300';

            return (
              <div
                key={unit.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-4 shadow-sm transition hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-extrabold uppercase tracking-wide ${accentText}`}>
                      {unit.code} · {unit.weeks}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {doneLessons.length}/{unit.lessons.length}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
                    {unit.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{unit.outcome}</p>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className={`h-full rounded-full ${accentBar}`} style={{ width: `${pct}%` }} />
                  </div>

                  <div className="mt-3 space-y-1">
                    {unit.associatedPractices.map((p) => (
                      <div key={p} className="text-[11px] text-slate-500 dark:text-slate-400">
                        • {p}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenUnit(unit.id)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 transition hover:border-agua hover:bg-agua hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:bg-sky-600"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Entrar al módulo
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Access to the 5 Interactive Visualizers + 9 Engines Status */}
      <section className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-agua dark:text-sky-400" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Los 5 Visualizadores Interactivos
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('visualizers')}
              className="text-xs font-bold text-agua hover:underline dark:text-sky-400"
            >
              Ver galería completa →
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {VISUALIZERS_CATALOG.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onOpenVisualizer(v.id)}
                className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-left transition hover:border-agua hover:bg-agua/5 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-sky-400"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-agua dark:text-sky-300">
                    {v.unitLabel}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">{v.engineLabel}</span>
                </div>
                <div className="mt-1 text-xs font-bold text-slate-900 dark:text-white">{v.title}</div>
                <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">{v.description}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-cultivo dark:text-emerald-400" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Laboratorio Dual (10 Herramientas)
                </h2>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                {practiceStats.totalAttempts} prácticas · {practiceStats.accuracyPct}%
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {practiceStats.totalAttempts > 0
                ? `Has registrado ${practiceStats.totalAttempts} ejercicio(s) guiado(s) (${practiceStats.totalScore}/${practiceStats.totalMax} aciertos). Lanza cualquier calculadora o práctica:`
                : 'Cada laboratorio cuenta con Modo Calculadora de Campo + Modo Práctica Guiada con generación aleatoria:'}
            </p>
            <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {LABS_CATALOG.slice(0, 6).map((lab) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => onOpenLab(lab.id, 'calculator')}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11px] font-bold text-slate-800 transition hover:border-agua hover:bg-agua/5 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                >
                  <span className="truncate">{lab.shortTitle}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-agua dark:text-sky-400" />
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-agua px-3 py-2 text-xs font-bold text-white transition hover:bg-agua-dark dark:bg-sky-600"
            >
              <Cpu className="h-3.5 w-3.5" />
              Abrir Laboratorio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tables')}
              className="rounded-xl bg-suelo/10 px-3 py-2 text-xs font-bold text-suelo transition hover:bg-suelo hover:text-white dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-600 dark:hover:text-white"
            >
              Tablas del Curso →
            </button>
          </div>
        </div>
      </section>

      {/* Collapsible Syllabus Summary AG4023 */}
      <section className="rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setSyllabusOpen((o) => !o)}
          className="flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Resumen Oficial del Sílabo {SYLLABUS_METADATA.code} ({SYLLABUS_METADATA.credits} créditos · {SYLLABUS_METADATA.hoursTheory}T / {SYLLABUS_METADATA.hoursPractice}P)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Competencias por unidad, calendario de las 8 prácticas de campo y bibliografía oficial UNALM
            </p>
          </div>
          {syllabusOpen ? (
            <ChevronUp className="h-5 w-5 text-slate-500" />
          ) : (
            <ChevronDown className="h-5 w-5 text-slate-500" />
          )}
        </button>

        {syllabusOpen && (
          <div className="space-y-4 border-t border-slate-200 px-5 py-4 text-xs dark:border-slate-800">
            <p className="text-slate-700 dark:text-slate-300">
              <strong>Sumilla:</strong> {SYLLABUS_METADATA.summary}
            </p>
            <p className="text-slate-600 dark:text-slate-400">
              <strong>Docentes del sílabo:</strong> {SYLLABUS_METADATA.instructors.join(' · ')} |{' '}
              <strong>Requisito:</strong> {SYLLABUS_METADATA.prerequisite}
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="mb-2 font-bold uppercase tracking-wide text-agua dark:text-sky-300">
                  Logros por Unidad
                </h3>
                <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                  {SYLLABUS_METADATA.competencies.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-2 font-bold uppercase tracking-wide text-suelo dark:text-amber-300">
                  Calendario de las 8 Prácticas de Campo
                </h3>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                  {SYLLABUS_METADATA.practicesSchedule.map((p) => (
                    <li key={p.number}>
                      <strong>P{p.number} ({p.week}):</strong> {p.title}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="mb-1.5 font-bold uppercase tracking-wide text-cultivo dark:text-emerald-300">
                Bibliografía Oficial del Curso ({SYLLABUS_METADATA.bibliography.length} referencias)
              </h3>
              <ul className="grid gap-1 text-[11px] text-slate-600 sm:grid-cols-2 dark:text-slate-400">
                {SYLLABUS_METADATA.bibliography.map((b) => (
                  <li key={b}>• {b}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
