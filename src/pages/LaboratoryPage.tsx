import React, { useMemo } from 'react';
import { Calculator, FlaskConical, GraduationCap } from 'lucide-react';
import type {
  LabId,
  LabMode,
  ModuleId,
  PracticeRecord,
  ReferenceTableTabId,
  StudyLesson,
  StudyStoreState,
} from '../types/irrigation';
import { WaterQualityLab } from '../components/labs/WaterQualityLab';
import { SalinityMixLab } from '../components/labs/SalinityMixLab';
import { AcidChlorinationLab } from '../components/labs/AcidChlorinationLab';
import { SoilPhysicsLab } from '../components/labs/SoilPhysicsLab';
import { WaterPotentialLab } from '../components/labs/WaterPotentialLab';
import { InfiltrationLab } from '../components/labs/InfiltrationLab';
import { CropWaterLab } from '../components/labs/CropWaterLab';
import { UniformityBulbLab } from '../components/labs/UniformityBulbLab';
import { SchedulingRLAFLab } from '../components/labs/SchedulingRLAFLab';
import { FertigationLab } from '../components/labs/FertigationLab';
import { GuidedPracticeRunner } from '../components/labs/shared/GuidedPracticeRunner';

export interface LabCatalogItem {
  id: LabId;
  unitId: Exclude<ModuleId, '0'>;
  unitLabel: string;
  title: string;
  shortTitle: string;
  engineFile: string;
  quickTableTab: ReferenceTableTabId;
}

export const LABS_CATALOG: LabCatalogItem[] = [
  { id: 'water-quality', unitId: 'I', unitLabel: 'Unidad I', title: 'Calidad de Agua (USSL, FAO-29, Suárez e ISL)', shortTitle: '1. Calidad de Agua', engineFile: 'waterQuality.ts', quickTableTab: 'fao29' },
  { id: 'salinity-mix', unitId: 'II', unitLabel: 'Unidad II', title: 'Fracción de Lavado (FL) y Mezcla de Aguas', shortTitle: '2. FL y Mezcla de Aguas', engineFile: 'salinityControl.ts', quickTableTab: 'tolerancia' },
  { id: 'acid-chlorination', unitId: 'II', unitLabel: 'Unidad II', title: 'Acidificación (H₃PO₄ PE=98) y Cloración Fe', shortTitle: '3. Ácidos y Cloración', engineFile: 'salinityControl.ts', quickTableTab: 'fertilizantes' },
  { id: 'uniformity-bulb', unitId: 'II', unitLabel: 'Unidad II', title: 'Emisores (Q=Khˣ), Uniformidad CU y Bulbo', shortTitle: '8. Uniformidad y Bulbo', engineFile: 'uniformityBulb.ts', quickTableTab: 'emisores' },
  { id: 'soil-physics', unitId: 'III', unitLabel: 'Unidad III', title: 'Física del Suelo, Horizontes y Lámina Lr', shortTitle: '4. Física del Suelo', engineFile: 'soilPhysics.ts', quickTableTab: 'hidrodinamica' },
  { id: 'water-potential', unitId: 'III', unitLabel: 'Unidad III', title: 'Potencial Hídrico, Tensiómetros y Ladera', shortTitle: '5. Tensiómetros y Ψw', engineFile: 'waterPotential.ts', quickTableTab: 'hidrodinamica' },
  { id: 'infiltration', unitId: 'III', unitLabel: 'Unidad III', title: 'Infiltración Kostiakov y Doble Anillo', shortTitle: '6. Infiltración Kostiakov', engineFile: 'infiltration.ts', quickTableTab: 'hidrodinamica' },
  { id: 'crop-water', unitId: 'IV', unitLabel: 'Unidad IV', title: 'Necesidades Hídricas (Tanque A, PM FAO-56, ETc)', shortTitle: '7. ET₀ y Demanda ETc', engineFile: 'cropWater.ts', quickTableTab: 'tanqueA' },
  { id: 'scheduling-rlaf', unitId: 'IV', unitLabel: 'Unidad IV', title: 'Programación de Riego Localizado (RLAF)', shortTitle: '9. Programación RLAF', engineFile: 'scheduling.ts', quickTableTab: 'ea_rlaf' },
  { id: 'fertigation', unitId: 'IV', unitLabel: 'Unidad IV', title: 'Fertirriego (CMA, Proporcional, Cuantitativo A/B/C)', shortTitle: '10. Fertirriego A/B/C', engineFile: 'fertigation.ts', quickTableTab: 'fertilizantes' },
];

export function getLabForLesson(lesson: StudyLesson): LabId {
  if (lesson.moduleId === 'I') return 'water-quality';
  if (lesson.moduleId === 'II') {
    if (lesson.id === 'u2-l1' || lesson.id === 'u2-l2') return 'salinity-mix';
    if (lesson.id === 'u2-l3') return 'acid-chlorination';
    return 'uniformity-bulb';
  }
  if (lesson.moduleId === 'III') {
    if (lesson.id === 'u3-l6') return 'water-potential';
    if (lesson.id === 'u3-l7') return 'infiltration';
    return 'soil-physics';
  }
  if (lesson.moduleId === 'IV') {
    if (lesson.id === 'u4-l1' || lesson.id === 'u4-l2') return 'crop-water';
    if (lesson.id === 'u4-l3' || lesson.id === 'u4-l4') return 'scheduling-rlaf';
    return 'fertigation';
  }
  // Module 0 -> soil physics or water quality
  return lesson.id === 'm0-l5' ? 'water-potential' : 'water-quality';
}

export interface LaboratoryPageProps {
  activeLabId: LabId;
  mode: LabMode;
  storeState: StudyStoreState;
  onSelectLab: (labId: LabId) => void;
  onChangeMode: (mode: LabMode) => void;
  onOpenQuickTable: (tab: ReferenceTableTabId) => void;
  onRecordPractice: (record: Omit<PracticeRecord, 'id' | 'date'>) => void;
}

export const LaboratoryPage: React.FC<LaboratoryPageProps> = ({
  activeLabId,
  mode,
  storeState,
  onSelectLab,
  onChangeMode,
  onOpenQuickTable,
  onRecordPractice,
}) => {
  const activeLab = LABS_CATALOG.find((l) => l.id === activeLabId) ?? LABS_CATALOG[0];

  const solvedByLab = useMemo(() => {
    const counts: Partial<Record<LabId, number>> = {};
    for (const r of storeState.practiceHistory) {
      if (r.labId) {
        counts[r.labId] = (counts[r.labId] ?? 0) + 1;
      }
    }
    return counts;
  }, [storeState.practiceHistory]);

  const groupedUnits: Array<{ unitId: Exclude<ModuleId, '0'>; title: string }> = [
    { unitId: 'I', title: 'Unidad I — Agua' },
    { unitId: 'II', title: 'Unidad II — Salinidad & RLAF' },
    { unitId: 'III', title: 'Unidad III — Suelo & Infiltración' },
    { unitId: 'IV', title: 'Unidad IV — ETc & Fertirriego' },
  ];

  const renderActiveCalculator = () => {
    switch (activeLab.id) {
      case 'water-quality':
        return <WaterQualityLab onOpenTable={onOpenQuickTable} />;
      case 'salinity-mix':
        return <SalinityMixLab onOpenTable={onOpenQuickTable} />;
      case 'acid-chlorination':
        return <AcidChlorinationLab onOpenTable={onOpenQuickTable} />;
      case 'soil-physics':
        return <SoilPhysicsLab onOpenTable={onOpenQuickTable} />;
      case 'water-potential':
        return <WaterPotentialLab onOpenTable={onOpenQuickTable} />;
      case 'infiltration':
        return <InfiltrationLab onOpenTable={onOpenQuickTable} />;
      case 'crop-water':
        return <CropWaterLab onOpenTable={onOpenQuickTable} />;
      case 'uniformity-bulb':
        return <UniformityBulbLab onOpenTable={onOpenQuickTable} />;
      case 'scheduling-rlaf':
        return <SchedulingRLAFLab onOpenTable={onOpenQuickTable} />;
      case 'fertigation':
        return <FertigationLab onOpenTable={onOpenQuickTable} />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Prominent Dual Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-300 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-agua/15 text-agua dark:bg-sky-500/20 dark:text-sky-300">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wide text-agua dark:text-sky-300">
              <span>{activeLab.unitLabel}</span>
              <span>·</span>
              <span className="font-mono text-slate-500">{activeLab.engineFile}</span>
            </div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {activeLab.title}
            </h1>
          </div>
        </div>

        {/* Dual Mode Switch */}
        <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-extrabold dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => onChangeMode('calculator')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
              mode === 'calculator'
                ? 'bg-agua text-white shadow-xs dark:bg-sky-600'
                : 'text-slate-700 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Calculator className="h-4 w-4" />
            Modo Calculadora de Campo
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('practice')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
              mode === 'practice'
                ? 'bg-cultivo text-white shadow-xs dark:bg-emerald-600'
                : 'text-slate-700 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            Modo Práctica Guiada
          </button>
        </div>
      </div>

      {/* Main Split: 10-Lab Selector Sidebar + Workspace */}
      <div className="grid gap-5 xl:grid-cols-[260px_1fr]">
        <aside className="rounded-2xl border border-slate-300 bg-white p-3.5 shadow-sm xl:sticky xl:top-20 xl:self-start dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            10 Laboratorios (Unidades I–IV)
          </div>
          <div className="space-y-3">
            {groupedUnits.map((g) => (
              <div key={g.unitId}>
                <div className="mb-1 px-2 text-[10px] font-extrabold uppercase tracking-wider text-agua dark:text-sky-400">
                  {g.title}
                </div>
                <div className="space-y-1">
                  {LABS_CATALOG.filter((l) => l.unitId === g.unitId).map((lab) => {
                    const active = lab.id === activeLab.id;
                    const count = solvedByLab[lab.id] ?? 0;
                    return (
                      <button
                        key={lab.id}
                        type="button"
                        onClick={() => onSelectLab(lab.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition ${
                          active
                            ? 'bg-agua text-white shadow-xs dark:bg-sky-600'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate">{lab.shortTitle}</span>
                        {count > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                              active
                                ? 'bg-white/20 text-white'
                                : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}
                            title={`${count} ejercicio(s) resuelto(s)`}
                          >
                            {count}✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section>
          {mode === 'calculator' ? (
            renderActiveCalculator()
          ) : (
            <GuidedPracticeRunner
              labId={activeLab.id}
              quickTableTab={activeLab.quickTableTab}
              onOpenQuickTable={onOpenQuickTable}
              onRecordPractice={onRecordPractice}
            />
          )}
        </section>
      </div>
    </div>
  );
};

export default LaboratoryPage;
