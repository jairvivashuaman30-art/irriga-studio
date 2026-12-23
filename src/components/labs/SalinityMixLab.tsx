import React, { useMemo, useState } from 'react';
import { CROP_SALT_TOLERANCE_FAO29, VALIDATION_CASES } from '../../data/referenceTables';
import { calculateLeachingFraction, calculateWaterBlending } from '../../engines/salinityControl';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

export const SalinityMixLab: React.FC<LabComponentProps> = ({ onOpenTable }) => {
  const [tab, setTab] = useState<'fl' | 'blend'>('fl');

  // Tab A: Leaching Fraction
  const [cropIdx, setCropIdx] = useState(0); // Maíz
  const [yieldGoal, setYieldGoal] = useState<'100' | '90'>('90');
  const [method, setMethod] = useState<'gravedad' | 'goteo'>('gravedad');
  const [CEa, setCEa] = useState(3.2);
  const [ETc, setETc] = useState(600);
  const [useSlideFormula, setUseSlideFormula] = useState(false);

  const selectedCrop = CROP_SALT_TOLERANCE_FAO29[cropIdx] ?? CROP_SALT_TOLERANCE_FAO29[0];
  const targetCEe = yieldGoal === '100' ? selectedCrop.CEe_100 : selectedCrop.CEe_90;

  const flEval = useMemo(() => {
    try {
      return {
        ok: true as const,
        res: calculateLeachingFraction({
          CEa_dS_m: Math.max(0.05, CEa),
          CEe_target_dS_m: targetCEe,
          CEe_0_max_dS_m: selectedCrop.CEe_0_max,
          method,
          ETc_mm: Math.max(0, ETc),
          useSimplifiedSlideFormula: useSlideFormula,
        }),
      };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [CEa, targetCEe, selectedCrop.CEe_0_max, method, ETc, useSlideFormula]);

  // Tab B: Water Blending
  const maizCase = VALIDATION_CASES.mezcla_aguas_maiz;
  const [blendMode, setBlendMode] = useState<'targetCEe' | 'targetCEm' | 'proportion'>('targetCEe');
  const [w1, setW1] = useState({ ...maizCase.agua1_superficial });
  const [w2, setW2] = useState({ ...maizCase.agua2_subterranea });
  const [blendTargetCEe, setBlendTargetCEe] = useState(maizCase.CEe_90);
  const [blendTargetCEm, setBlendTargetCEm] = useState(1.66);
  const [blendP1Pct, setBlendP1Pct] = useState(63);
  const [blendETc, setBlendETc] = useState(maizCase.ETc_mm);

  const blendEval = useMemo(() => {
    try {
      return {
        ok: true as const,
        res: calculateWaterBlending({
          agua1: w1,
          agua2: w2,
          ...(blendMode === 'proportion'
            ? { P1: Math.min(1, Math.max(0, blendP1Pct / 100)) }
            : blendMode === 'targetCEm'
              ? { targetCEm_dS_m: blendTargetCEm }
              : { targetCEe_dS_m: blendTargetCEe }),
          ETc_mm: blendETc,
        }),
      };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [w1, w2, blendMode, blendP1Pct, blendTargetCEm, blendTargetCEe, blendETc]);

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setTab('fl')}
          className={`rounded-lg px-3.5 py-1.5 transition ${tab === 'fl' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'}`}
        >
          (A) Fracción de Lavado (FL y LA)
        </button>
        <button
          type="button"
          onClick={() => setTab('blend')}
          className={`rounded-lg px-3.5 py-1.5 transition ${tab === 'blend' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'}`}
        >
          (B) Mezcla de 2 Aguas (CEm y RAS)
        </button>
      </div>

      {tab === 'fl' ? (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Maíz por surcos (CE 3.2, 90%, ETc 600)',
                  onClick: () => {
                    setCropIdx(0);
                    setYieldGoal('90');
                    setMethod('gravedad');
                    setCEa(3.2);
                    setETc(600);
                    setUseSlideFormula(false);
                  },
                },
                {
                  label: 'Maíz por surcos (meta 100% — impráctico)',
                  onClick: () => {
                    setCropIdx(0);
                    setYieldGoal('100');
                    setMethod('gravedad');
                    setCEa(3.2);
                    setETc(600);
                  },
                },
                {
                  label: 'Maíz RLAF / Goteo (max CEe = 10)',
                  onClick: () => {
                    setCropIdx(0);
                    setMethod('goteo');
                    setCEa(3.2);
                    setETc(600);
                    setUseSlideFormula(false);
                  },
                },
              ]}
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Cultivo (FAO-29)
                </label>
                <select
                  value={cropIdx}
                  onChange={(e) => setCropIdx(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
                >
                  {CROP_SALT_TOLERANCE_FAO29.map((c, idx) => (
                    <option key={c.cultivo} value={idx}>
                      {c.cultivo} (100%={c.CEe_100}, máx={c.CEe_0_max})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Método de Riego
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as 'gravedad' | 'goteo')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
                >
                  <option value="gravedad">Superficie / Aspersión (Rhoades)</option>
                  <option value="goteo">Goteo / RLAF (2·max CEe)</option>
                </select>
              </div>

              <SafeNumberField label="CEa agua" value={CEa} onChange={setCEa} unit="dS/m" step={0.1} min={0.05} tableTab="tolerancia" onOpenTable={onOpenTable} />
              <SafeNumberField label="ETc estacional" value={ETc} onChange={setETc} unit="mm" step={20} min={0} />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-600 dark:text-slate-400">Meta de rendimiento:</span>
                {(['100', '90'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setYieldGoal(g)}
                    className={`rounded-lg border px-2.5 py-1 font-bold ${
                      yieldGoal === g
                        ? 'border-agua bg-agua text-white dark:bg-sky-600'
                        : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    {g}% (CEe={g === '100' ? selectedCrop.CEe_100 : selectedCrop.CEe_90})
                  </button>
                ))}
              </div>

              {method === 'goteo' && (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 font-semibold text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  <input
                    type="checkbox"
                    checked={useSlideFormula}
                    onChange={(e) => setUseSlideFormula(e.target.checked)}
                    className="accent-amber-600"
                  />
                  Comparar con modo didáctico simplificado (CEa / 2·CEe)
                </label>
              )}
            </div>
          </div>

          {flEval.ok ? (
            <LabResultShell
              title={`Fracción de Lavado — ${selectedCrop.cultivo} (${method})`}
              status={flEval.res.status}
              kpis={[
                { label: 'Fracción Lavado (FL)', value: `${flEval.res.data.FL_pct}%`, sublabel: `FL = ${flEval.res.data.FL}`, status: flEval.res.status },
                { label: 'Lámina Ajustada (LA)', value: flEval.res.data.LA_mm !== null ? `${flEval.res.data.LA_mm} mm` : '—', sublabel: flEval.res.data.LA_mm !== null ? `${(flEval.res.data.LA_mm * 10).toFixed(0)} m³/ha` : '' },
                { label: 'Lámina extra lavado', value: flEval.res.data.leachingDepth_mm !== null ? `${flEval.res.data.leachingDepth_mm} mm` : '—' },
                { label: 'CEe meta / max(CEe)', value: `${targetCEe} / ${selectedCrop.CEe_0_max}`, sublabel: 'dS/m' },
              ]}
              diagnostics={flEval.res.diagnostics}
              recommendations={flEval.res.recommendations}
              steps={flEval.res.steps}
              debugNotes={flEval.res.debugNotes}
            />
          ) : (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-bold text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
              {flEval.error}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Mezcla Canal + Pozo Maíz (90%)',
                  onClick: () => {
                    setW1({ ...maizCase.agua1_superficial });
                    setW2({ ...maizCase.agua2_subterranea });
                    setBlendMode('targetCEe');
                    setBlendTargetCEe(maizCase.CEe_90);
                    setBlendETc(maizCase.ETc_mm);
                  },
                },
                {
                  label: 'Misma mezcla con CEm=1.66 (redondeo clase)',
                  onClick: () => {
                    setW1({ ...maizCase.agua1_superficial });
                    setW2({ ...maizCase.agua2_subterranea });
                    setBlendMode('targetCEm');
                    setBlendTargetCEm(1.66);
                  },
                },
              ]}
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Modo de cálculo
                </label>
                <select
                  value={blendMode}
                  onChange={(e) => setBlendMode(e.target.value as typeof blendMode)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
                >
                  <option value="targetCEe">Despejar P₁/P₂ desde CEe (Maas & Hoffman)</option>
                  <option value="targetCEm">Despejar P₁/P₂ desde CEm objetivo</option>
                  <option value="proportion">Calcular CEm dada proporción P₁ (%)</option>
                </select>
              </div>
              {blendMode === 'targetCEe' && (
                <SafeNumberField label="CEe objetivo cultivo" value={blendTargetCEe} onChange={setBlendTargetCEe} unit="dS/m" step={0.1} tableTab="tolerancia" onOpenTable={onOpenTable} />
              )}
              {blendMode === 'targetCEm' && (
                <SafeNumberField label="CEm objetivo mezcla" value={blendTargetCEm} onChange={setBlendTargetCEm} unit="dS/m" step={0.05} />
              )}
              {blendMode === 'proportion' && (
                <SafeNumberField label="Proporción Agua 1 (P₁)" value={blendP1Pct} onChange={setBlendP1Pct} unit="%" step={1} min={0} max={100} />
              )}
              <SafeNumberField label="ETc (para FL/LA)" value={blendETc} onChange={setBlendETc} unit="mm" step={50} min={0} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                { title: 'Agua 1 (Buena calidad / Canal)', state: w1, setter: setW1 },
                { title: 'Agua 2 (Salina / Pozo)', state: w2, setter: setW2 },
              ].map(({ title, state, setter }) => (
                <div key={title} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40">
                  <div className="mb-2 text-xs font-extrabold text-agua dark:text-sky-300">{title}</div>
                  <div className="grid grid-cols-3 gap-2">
                    <SafeNumberField label="CE" value={state.CE} onChange={(v) => setter({ ...state, CE: v })} unit="dS/m" />
                    <SafeNumberField label="Ca" value={state.Ca} onChange={(v) => setter({ ...state, Ca: v })} />
                    <SafeNumberField label="Mg" value={state.Mg} onChange={(v) => setter({ ...state, Mg: v })} />
                    <SafeNumberField label="Na" value={state.Na} onChange={(v) => setter({ ...state, Na: v })} />
                    <SafeNumberField label="Cl" value={state.Cl} onChange={(v) => setter({ ...state, Cl: v })} />
                    <SafeNumberField label="B (mg/L)" value={state.B ?? 0} onChange={(v) => setter({ ...state, B: v })} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {blendEval.ok ? (
            <LabResultShell
              title="Resultado de Mezcla de 2 Aguas y Recálculo Iónico"
              status={blendEval.res.status}
              kpis={[
                { label: 'Proporción P₁ / P₂', value: `${blendEval.res.data.P1_pct}% / ${blendEval.res.data.P2_pct}%`, sublabel: 'Agua 1 / Agua 2' },
                { label: 'CEm Resultante', value: `${blendEval.res.data.CEm} dS/m` },
                { label: 'RAS Mezcla', value: `${blendEval.res.data.RAS_mezcla}`, sublabel: `Desde ${blendEval.res.data.RAS_agua2} en Agua 2` },
                { label: 'Boro / Cl Mezcla', value: `${blendEval.res.data.mixedWater.B} / ${blendEval.res.data.mixedWater.Cl}`, sublabel: 'mg/L B · mEq/L Cl' },
              ]}
              diagnostics={blendEval.res.diagnostics}
              recommendations={blendEval.res.recommendations}
              steps={blendEval.res.steps}
            />
          ) : (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-bold text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
              {blendEval.error}
            </div>
          )}
        </>
      )}
    </div>
  );
};
