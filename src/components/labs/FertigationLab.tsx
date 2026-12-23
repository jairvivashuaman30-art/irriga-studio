import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FERTILIZERS_TABLE, VALIDATION_CASES } from '../../data/referenceTables';
import {
  calculateMaxFertilizerCMA,
  calculateProportionalFertigation,
  calculateQuantitativeFertigation,
  checkChemicalCompatibility,
  type ProportionalNutrient,
  type QuantitativeFertilizerLine,
} from '../../engines/fertigation';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

export const FertigationLab: React.FC<LabComponentProps> = ({ onOpenTable }) => {
  const [tab, setTab] = useState<'prop' | 'quant' | 'cma'>('prop');

  // Tab A: Proportional (default: Caso 1 SK 20 ha)
  const c1 = VALIDATION_CASES.fertirriego_caso1_sk.inputs;
  const [pArea, setPArea] = useState(c1.area_ha);
  const [pHours, setPHours] = useState(c1.horas);
  const [pPs, setPPs] = useState(c1.lamina_mm_h);
  const [pNutr, setPNutr] = useState<ProportionalNutrient>('K');
  const [pConc, setPConc] = useState(c1.K_mEq_L);
  const [pUnit, setPUnit] = useState<'mEq/L' | 'ppm'>('mEq/L');
  const [pFertPct, setPFertPct] = useState(c1.SK_K2O_pct);
  const [pSolPct, setPSolPct] = useState(c1.solubilidad_pct);
  const [pQIny, setPQIny] = useState(c1.Q_iny1_Lh);
  const [pTankL, setPTankL] = useState(10000);

  const propRes = useMemo(
    () =>
      calculateProportionalFertigation({
        area_ha: Math.max(0.1, pArea),
        irrigationHours: Math.max(0.1, pHours),
        applicationRate_mm_h: Math.max(0.1, pPs),
        nutrient: pNutr,
        concentration: Math.max(0.1, pConc),
        unit: pUnit,
        fertilizerNutrientPct: Math.max(1, pFertPct),
        practicalSolubility_pct: Math.max(1, pSolPct),
        injectorFlow_Lh: Math.max(10, pQIny),
        tankCapacity_L: pTankL > 0 ? pTankL : undefined,
      }),
    [pArea, pHours, pPs, pNutr, pConc, pUnit, pFertPct, pSolPct, pQIny, pTankL]
  );

  // Tab B: Quantitative (default: Caso 2 NPK 12 ha)
  const c2 = VALIDATION_CASES.fertirriego_caso2_npk.inputs;
  const [qArea, setQArea] = useState(c2.area_ha);
  const [qIny, setQIny] = useState(c2.Q_iny_Lh);
  const [qTR, setQTR] = useState(2.0);
  const [qTankL, setQTankL] = useState(2000);
  const [items, setItems] = useState<QuantitativeFertilizerLine[]>([
    { name: 'Nitrato de Amonio', fertilizerId: 'na', dose_kg_ha: c2.dosis_kg_ha.N, nutrientPct: c2.fuentes.NA.pct, practicalSolubility_pct: c2.fuentes.NA.sol_pct },
    { name: 'Ácido Fosfórico', fertilizerId: 'af', dose_kg_ha: c2.dosis_kg_ha.P2O5, nutrientPct: c2.fuentes.AF.pct, practicalSolubility_pct: c2.fuentes.AF.sol_pct },
    { name: 'Cloruro de Potasio', fertilizerId: 'ck', dose_kg_ha: c2.dosis_kg_ha.K2O, nutrientPct: c2.fuentes.CK.pct, practicalSolubility_pct: c2.fuentes.CK.sol_pct },
  ]);

  const quantRes = useMemo(
    () =>
      calculateQuantitativeFertigation({
        area_ha: Math.max(0.1, qArea),
        injectorFlow_Lh: Math.max(10, qIny),
        irrigationHours: Math.max(0.1, qTR),
        tankCapacity_L: qTankL > 0 ? qTankL : undefined,
        items: items.map((it) => ({
          ...it,
          nutrientPct: Math.max(1, it.nutrientPct),
          practicalSolubility_pct: Math.max(1, it.practicalSolubility_pct),
        })),
      }),
    [qArea, qIny, qTR, qTankL, items]
  );

  const compatRes = useMemo(
    () => checkChemicalCompatibility(items.map((i) => i.fertilizerId).filter((x): x is string => Boolean(x))),
    [items]
  );

  // Tab C: CMA Salinity
  const [cmaQ, setCmaQ] = useState(500);
  const [cmaCEMax, setCmaCEMax] = useState(2.0);
  const [cmaCEWater, setCmaCEWater] = useState(1.0);
  const cmaRes = useMemo(
    () => calculateMaxFertilizerCMA({ Q_m3: Math.max(1, cmaQ), CE_max_dS_m: cmaCEMax, CE_water_dS_m: cmaCEWater }),
    [cmaQ, cmaCEMax, cmaCEWater]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
        {[
          { id: 'prop', label: '(A) Modo Proporcional (mEq/L o ppm)' },
          { id: 'quant', label: '(B) Modo Cuantitativo (kg/ha) + Tanques A/B/C' },
          { id: 'cma', label: '(C) Límite Salino (CMA)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-lg px-3 py-1.5 transition ${tab === t.id ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'prop' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Caso 1 SK 20 ha — Inyector 5,000 L/h (OK)',
                  onClick: () => {
                    setPArea(20); setPHours(2); setPPs(2.5); setPNutr('K'); setPConc(10); setPUnit('mEq/L');
                    setPFertPct(50); setPSolPct(10); setPQIny(5000); setPTankL(10000);
                  },
                },
                {
                  label: 'Caso 1 SK 20 ha — Inyector 2,000 L/h (¡ALERTA > TR!)',
                  onClick: () => {
                    setPArea(20); setPHours(2); setPPs(2.5); setPNutr('K'); setPConc(10); setPUnit('mEq/L');
                    setPFertPct(50); setPSolPct(10); setPQIny(2000); setPTankL(10000);
                  },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <SafeNumberField label="Área sector" value={pArea} onChange={setPArea} unit="ha" step={1} />
              <SafeNumberField label="Tiempo riego TR" value={pHours} onChange={setPHours} unit="h" step={0.5} />
              <SafeNumberField label="Precipitación Ps" value={pPs} onChange={setPPs} unit="mm/h" step={0.1} />
              <div>
                <label className="mb-1 block text-[11px] font-bold">Nutriente / Unidad</label>
                <div className="grid grid-cols-2 gap-1">
                  <select value={pNutr} onChange={(e) => setPNutr(e.target.value as ProportionalNutrient)} className="rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950">
                    {(['K', 'N', 'P', 'Ca', 'Mg'] as const).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  <select value={pUnit} onChange={(e) => setPUnit(e.target.value as 'mEq/L' | 'ppm')} className="rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950">
                    <option value="mEq/L">mEq/L</option>
                    <option value="ppm">ppm</option>
                  </select>
                </div>
              </div>
              <SafeNumberField label="Concentración" value={pConc} onChange={setPConc} unit={pUnit} step={1} />
              <SafeNumberField label="Riqueza fertilizante" value={pFertPct} onChange={setPFertPct} unit="%" step={1} tableTab="fertilizantes" onOpenTable={onOpenTable} />
              <SafeNumberField label="Solubilidad práctica" value={pSolPct} onChange={setPSolPct} unit="%" step={1} />
              <SafeNumberField label="Caudal inyector" value={pQIny} onChange={setPQIny} unit="L/h" step={200} />
              <SafeNumberField label="Capacidad tanque" value={pTankL} onChange={setPTankL} unit="L" step={500} />
            </div>
          </div>

          <LabResultShell
            title="Fertirriego Proporcional — Dosificación y Tiempo de Inyección"
            status={propRes.status}
            kpis={[
              { label: 'Volumen de Agua', value: `${propRes.data.vol_agua_m3} m³` },
              { label: 'Fertilizante Comercial', value: `${propRes.data.fertilizer_kg} kg`, sublabel: `${propRes.data.totalOxide_kg} kg óxido` },
              { label: 'Vol. Solución Madre', value: `${propRes.data.vol_madre_m3} m³`, sublabel: `${propRes.data.vol_madre_L} L`, status: propRes.data.exceedsTankCapacity ? 'critico' : 'optimo' },
              { label: 'Tiempo Inyección', value: `${propRes.data.injectionTime_h} h`, sublabel: `vs TR = ${pHours} h`, status: propRes.data.exceedsIrrigationTime ? 'critico' : 'optimo' },
            ]}
            diagnostics={propRes.diagnostics}
            recommendations={propRes.recommendations}
            steps={propRes.steps}
          />
        </>
      )}

      {tab === 'quant' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PresetBar
                presets={[
                  {
                    label: 'Caso 2 NPK 12 ha (2-2-5, NA/AF/CK, Venturi 1800 L/h)',
                    onClick: () => {
                      setQArea(12); setQIny(1800); setQTR(2); setQTankL(2000);
                      setItems([
                        { name: 'Nitrato de Amonio', fertilizerId: 'na', dose_kg_ha: 2, nutrientPct: 33, practicalSolubility_pct: 15 },
                        { name: 'Ácido Fosfórico', fertilizerId: 'af', dose_kg_ha: 2, nutrientPct: 61, practicalSolubility_pct: 25 },
                        { name: 'Cloruro de Potasio', fertilizerId: 'ck', dose_kg_ha: 5, nutrientPct: 60, practicalSolubility_pct: 15 },
                      ]);
                    },
                  },
                ]}
              />
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { name: 'Nitrato de Calcio', fertilizerId: 'nca', dose_kg_ha: 2, nutrientPct: 15.5, practicalSolubility_pct: 20 },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg bg-agua px-2.5 py-1.5 text-xs font-bold text-white dark:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar fuente
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <SafeNumberField label="Área" value={qArea} onChange={setQArea} unit="ha" step={1} />
              <SafeNumberField label="Caudal Venturi/Bomba" value={qIny} onChange={setQIny} unit="L/h" step={100} />
              <SafeNumberField label="Tiempo riego TR" value={qTR} onChange={setQTR} unit="h" step={0.5} />
              <SafeNumberField label="Capacidad tanque" value={qTankL} onChange={setQTankL} unit="L" step={200} />
            </div>

            <div className="space-y-2">
              {items.map((it, idx) => (
                <div key={idx} className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-6 dark:border-slate-700 dark:bg-slate-800/40">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[11px] font-bold">Fuente comercial</label>
                    <select
                      value={it.fertilizerId ?? ''}
                      onChange={(e) => {
                        const f = FERTILIZERS_TABLE.find((x) => x.id === e.target.value);
                        if (!f) return;
                        const mainPct = f.N || f.P2O5 || f.K2O || f.CaO || f.MgO || 20;
                        setItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, name: f.nombre, fertilizerId: f.id, nutrientPct: mainPct } : row))
                        );
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                    >
                      {FERTILIZERS_TABLE.map((f) => (
                        <option key={f.id} value={f.id}>{f.nombre} ({f.tanque})</option>
                      ))}
                    </select>
                  </div>
                  <SafeNumberField label="Dosis kg/ha" value={it.dose_kg_ha} onChange={(v) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, dose_kg_ha: v } : r)))} step={0.5} />
                  <SafeNumberField label="Riqueza %" value={it.nutrientPct} onChange={(v) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, nutrientPct: v } : r)))} step={1} />
                  <SafeNumberField label="Solub. %" value={it.practicalSolubility_pct} onChange={(v) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, practicalSolubility_pct: v } : r)))} step={1} />
                  <div className="flex items-end justify-end">
                    <button
                      type="button"
                      disabled={items.length <= 1}
                      onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg border border-rose-300 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <LabResultShell
            title={`Fertirriego Cuantitativo (${qArea} ha) + Verificación Tanques A/B/C`}
            status={quantRes.status === 'critico' || !compatRes.data.isCompatibleInSingleTank ? 'critico' : quantRes.status}
            kpis={[
              { label: 'Total Fertilizantes', value: `${quantRes.data.totalFertilizer_kg} kg` },
              { label: 'Volumen Total Madre', value: `${quantRes.data.totalStockVolume_L} L`, status: quantRes.data.exceedsTankCapacity ? 'critico' : 'optimo' },
              { label: 'Tiempo Inyección', value: `${quantRes.data.injectionTime_h} h`, sublabel: `${quantRes.data.injectionTime_min} min (TR=${qTR} h)`, status: quantRes.data.exceedsIrrigationTime ? 'critico' : 'optimo' },
              { label: 'Compatibilidad', value: compatRes.data.isCompatibleInSingleTank ? 'Compatible' : `${compatRes.data.conflicts.length} conflicto(s)`, sublabel: compatRes.data.isCompatibleInSingleTank ? 'Tanque único OK' : 'Separar en A/B/C', status: compatRes.status },
            ]}
            diagnostics={[...quantRes.diagnostics, ...compatRes.diagnostics]}
            recommendations={[...quantRes.recommendations, ...compatRes.recommendations]}
            steps={quantRes.steps}
            debugNotes={quantRes.debugNotes}
          />
        </>
      )}

      {tab === 'cma' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="grid gap-3 sm:grid-cols-3">
              <SafeNumberField label="Volumen de riego Q" value={cmaQ} onChange={setCmaQ} unit="m³" step={50} min={1} />
              <SafeNumberField label="CE máxima admisible (Cm)" value={cmaCEMax} onChange={setCmaCEMax} unit="dS/m" step={0.1} tableTab="tolerancia" onOpenTable={onOpenTable} />
              <SafeNumberField label="CE agua de riego (Car)" value={cmaCEWater} onChange={setCmaCEWater} unit="dS/m" step={0.1} />
            </div>
          </div>
          <LabResultShell
            title="Cantidad Máxima de Fertilizante por Salinidad (CMA)"
            status={cmaRes.status}
            kpis={[
              { label: 'CMA Permitida', value: `${cmaRes.data.CMA_kg} kg`, status: cmaRes.status },
              { label: 'Incremento Salino ΔC', value: `${cmaRes.data.deltaC_ppm} ppm`, sublabel: 'Ideal 200–400 ppm' },
              { label: 'Cm / Car (g/L)', value: `${cmaRes.data.Cm_g_L} / ${cmaRes.data.Car_g_L}` },
            ]}
            diagnostics={cmaRes.diagnostics}
            recommendations={cmaRes.recommendations}
            steps={cmaRes.steps}
          />
        </>
      )}
    </div>
  );
};
