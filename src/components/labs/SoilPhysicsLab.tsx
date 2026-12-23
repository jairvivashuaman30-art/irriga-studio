import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CROPS_KC_AND_P, VALIDATION_CASES } from '../../data/referenceTables';
import {
  calculateDepthToTargetAndWetting,
  calculateHydrodynamicSample,
  calculateIrrigationDepth,
} from '../../engines/soilPhysics';
import type { SoilHorizonInput, SoilMoistureBasis } from '../../types/irrigation';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

export const SoilPhysicsLab: React.FC<LabComponentProps> = ({ onOpenTable }) => {
  const [tab, setTab] = useState<'sample' | 'horizons' | 'wetting'>('sample');

  // Tab A: Physical sample (default: Cubo 12 cm CC)
  const cubo = VALIDATION_CASES.cubo_suelo_12cm.inputs;
  const [Msh, setMsh] = useState(cubo.Msh_CC_g);
  const [Mss, setMss] = useState(Number((cubo.Msh_CC_g - cubo.Mw_CC_g).toFixed(2)));
  const [Vt, setVt] = useState(cubo.volumen_cm3);
  const [Dp, setDp] = useState(cubo.Dp);
  const [Zsample, setZsample] = useState(cubo.lado_cm);

  const sampleRes = useMemo(
    () =>
      calculateHydrodynamicSample({
        Msh_g: Math.max(0.1, Msh),
        Mss_g: Math.max(0.1, Mss),
        Vt_cm3: Math.max(0.1, Vt),
        Dp_g_cm3: Math.max(1.5, Dp),
        Z_cm: Math.max(0.1, Zsample),
      }),
    [Msh, Mss, Vt, Dp, Zsample]
  );

  // Tab B: Multi-horizon irrigation depth
  const papa = VALIDATION_CASES.lamina_papa.inputs;
  const [horizons, setHorizons] = useState<SoilHorizonInput[]>([
    {
      name: 'Capa arable (Papa)',
      thickness_cm: papa.prof_cm,
      CC: papa.CC_grav,
      PMP: papa.PMP_grav,
      Da: papa.Da,
      basis: 'gravimetric',
      stoniness_pct: 0,
    },
  ]);
  const [pTable, setPTable] = useState(papa.p);
  const [useFao56Adj, setUseFao56Adj] = useState(false);
  const [etcForP, setEtcForP] = useState(5.0);

  const depthEval = useMemo(() => {
    try {
      const safeHorizons = horizons.map((h) => ({
        ...h,
        thickness_cm: Math.max(1, h.thickness_cm),
        Da: Math.max(0.5, h.Da ?? 1.4),
      }));
      return {
        ok: true as const,
        res: calculateIrrigationDepth({
          horizons: safeHorizons,
          ...(useFao56Adj ? { p_table: pTable, ETc_mm_d: etcForP } : { p: pTable }),
        }),
      };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [horizons, pTable, useFao56Adj, etcForP]);

  const updateHorizon = (idx: number, patch: Partial<SoilHorizonInput>) => {
    setHorizons((prev) => prev.map((h, i) => (i === idx ? { ...h, ...patch } : h)));
  };

  // Tab C: Saturation & Wetting depth after rain
  const [wetBasis, setWetBasis] = useState<SoilMoistureBasis>('gravimetric');
  const [wetCC, setWetCC] = useState(28);
  const [wetCurr, setWetCurr] = useState(20);
  const [wetDa, setWetDa] = useState(1.4);
  const [wetZ, setWetZ] = useState(25);
  const [wetPed, setWetPed] = useState(0);
  const [rainMm, setRainMm] = useState(28);

  const wetRes = useMemo(
    () =>
      calculateDepthToTargetAndWetting({
        basis: wetBasis,
        CC: Math.max(0, wetCC),
        currentMoisture: Math.max(0, wetCurr),
        Z_cm: Math.max(1, wetZ),
        Da: Math.max(0.5, wetDa),
        Dp: 2.65,
        stoniness_pct: Math.min(90, Math.max(0, wetPed)),
        rainOrIrrigation_mm: Math.max(0, rainMm),
      }),
    [wetBasis, wetCC, wetCurr, wetZ, wetDa, wetPed, rainMm]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
        {[
          { id: 'sample', label: '(A) Muestra Física / Cubo Trifásico' },
          { id: 'horizons', label: '(B) Lámina Multi-Horizonte & Umbral p' },
          { id: 'wetting', label: '(C) Saturación y Frente Húmedo (Lluvia)' },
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

      {tab === 'sample' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Cubo 12 cm a CC (curso)',
                  onClick: () => {
                    setMsh(cubo.Msh_CC_g);
                    setMss(Number((cubo.Msh_CC_g - cubo.Mw_CC_g).toFixed(2)));
                    setVt(cubo.volumen_cm3);
                    setDp(cubo.Dp);
                    setZsample(cubo.lado_cm);
                  },
                },
                {
                  label: 'Cubo 12 cm a PMP',
                  onClick: () => {
                    setMsh(cubo.Msh_PMP_g);
                    setMss(Number((cubo.Msh_PMP_g - cubo.Mw_PMP_g).toFixed(2)));
                    setVt(cubo.volumen_cm3);
                    setDp(cubo.Dp);
                    setZsample(cubo.lado_cm);
                  },
                },
                {
                  label: 'Cilindro 230 cm³ a CC (Ej. 6)',
                  onClick: () => {
                    setMsh(366);
                    setMss(300);
                    setVt(230);
                    setDp(2.65);
                    setZsample(70);
                  },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <SafeNumberField label="Masa húmeda Msh" value={Msh} onChange={setMsh} unit="g" step={1} min={0.1} />
              <SafeNumberField label="Masa seca Mss" value={Mss} onChange={setMss} unit="g" step={1} min={0.1} />
              <SafeNumberField label="Volumen total Vt" value={Vt} onChange={setVt} unit="cm³" step={10} min={1} />
              <SafeNumberField label="Densidad part. Dp" value={Dp} onChange={setDp} unit="g/cm³" step={0.01} min={2} max={3} tableTab="hidrodinamica" onOpenTable={onOpenTable} />
              <SafeNumberField label="Profundidad Z" value={Zsample} onChange={setZsample} unit="cm" step={1} min={1} />
            </div>
          </div>

          <LabResultShell
            title="Las 7 Variables Hidrodinámicas del Suelo"
            status={sampleRes.status}
            kpis={[
              { label: 'Humedad θg', value: `${sampleRes.data.theta_g_pct}%`, sublabel: `Mw = ${sampleRes.data.Mw_g} g` },
              { label: 'Densidad Da', value: `${sampleRes.data.Da_g_cm3} g/cm³`, sublabel: `Dp = ${sampleRes.data.Dp_g_cm3}` },
              { label: 'Humedad θv', value: `${sampleRes.data.theta_v_pct}%` },
              { label: 'Porosidad P (=S)', value: `${sampleRes.data.porosity_pct}%`, sublabel: `Se = ${sampleRes.data.degreeOfSaturation_pct}%` },
              { label: 'Espacio Aéreo Ea', value: `${sampleRes.data.Ea_pct}%`, sublabel: sampleRes.data.Ea_pct >= 12 ? 'Óptimo ≥12%' : 'Riesgo anoxia <12%', status: sampleRes.data.Ea_pct >= 12 ? 'optimo' : 'critico' },
              { label: 'Lámina La', value: `${sampleRes.data.La_mm ?? 0} mm`, sublabel: `${sampleRes.data.La_cm ?? 0} cm` },
            ]}
            diagnostics={sampleRes.diagnostics}
            recommendations={sampleRes.recommendations}
            steps={sampleRes.steps}
            debugNotes={sampleRes.debugNotes}
          />
        </>
      )}

      {tab === 'horizons' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Papa (50 cm, p=0.30)',
                  onClick: () => {
                    setHorizons([{ name: 'Horizonte Papa', thickness_cm: 50, CC: 27, PMP: 13, Da: 1.35, basis: 'gravimetric', stoniness_pct: 0 }]);
                    setPTable(0.3);
                    setUseFao56Adj(false);
                  },
                },
                {
                  label: 'Vid 3 Horizontes (0–90 cm, p=0.55)',
                  onClick: () => {
                    setHorizons([
                      { name: 'H1: 0–31 cm', thickness_cm: 31, CC: 39, PMP: 21, Da: 0.93, basis: 'gravimetric', stoniness_pct: 0 },
                      { name: 'H2: 31–50 cm', thickness_cm: 19, CC: 44, PMP: 26, Da: 1.15, basis: 'gravimetric', stoniness_pct: 0 },
                      { name: 'H3: 50–90 cm', thickness_cm: 40, CC: 35, PMP: 23, Da: 1.09, basis: 'gravimetric', stoniness_pct: 0 },
                    ]);
                    setPTable(0.55);
                    setUseFao56Adj(false);
                  },
                },
                {
                  label: 'Predio con pedregosidad 12%/15% (0–90 cm)',
                  onClick: () => {
                    setHorizons([
                      { name: 'H1: 0–40 cm', thickness_cm: 40, CC: 31.4, PMP: 15.7, Da: 1.32, basis: 'gravimetric', stoniness_pct: 12 },
                      { name: 'H2: 40–90 cm', thickness_cm: 50, CC: 28.6, PMP: 14.3, Da: 1.38, basis: 'gravimetric', stoniness_pct: 15 },
                    ]);
                    setPTable(0.4);
                    setUseFao56Adj(false);
                  },
                },
              ]}
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Selector rápido de umbral p (FAO-56)
                </label>
                <select
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (Number.isFinite(val) && val > 0) setPTable(val);
                  }}
                  defaultValue=""
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
                >
                  <option value="">Elegir cultivo...</option>
                  {CROPS_KC_AND_P.umbral_p_y_prof_FAO56.map((c) => {
                    const pv = 'p' in c && c.p !== undefined ? c.p : (c.p_clase_ej ?? 0.4);
                    return (
                      <option key={c.cultivo} value={pv}>
                        {c.cultivo} (p={pv}, Z={c.prof_m[0]}–{c.prof_m[1]} m)
                      </option>
                    );
                  })}
                </select>
              </div>
              <SafeNumberField label="Umbral p (tabla)" value={pTable} onChange={setPTable} step={0.05} min={0.1} max={0.8} tableTab="kc_p" onOpenTable={onOpenTable} />
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  <input type="checkbox" checked={useFao56Adj} onChange={(e) => setUseFao56Adj(e.target.checked)} className="accent-agua" />
                  Ajuste FAO-56 por ETc (mm/d)
                </label>
                <input
                  type="number"
                  step={0.5}
                  disabled={!useFao56Adj}
                  value={etcForP}
                  onChange={(e) => setEtcForP(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold disabled:opacity-50 dark:border-slate-600 dark:bg-slate-950"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-slate-600 dark:text-slate-400">
                  Horizontes del perfil ({horizons.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setHorizons((prev) => [
                      ...prev,
                      { name: `Horizonte ${prev.length + 1}`, thickness_cm: 30, CC: 25, PMP: 12, Da: 1.4, basis: 'gravimetric', stoniness_pct: 0 },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-agua px-2.5 py-1 text-xs font-bold text-white dark:bg-sky-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Agregar horizonte
                </button>
              </div>

              {horizons.map((h, idx) => (
                <div key={idx} className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-7 dark:border-slate-700 dark:bg-slate-800/40">
                  <SafeNumberField label="Espesor Z" value={h.thickness_cm} onChange={(v) => updateHorizon(idx, { thickness_cm: v })} unit="cm" step={5} min={1} />
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">Base</label>
                    <select
                      value={h.basis}
                      onChange={(e) => updateHorizon(idx, { basis: e.target.value as SoilMoistureBasis })}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                    >
                      <option value="gravimetric">Gravimétrica</option>
                      <option value="volumetric">Volumétrica</option>
                    </select>
                  </div>
                  <SafeNumberField label="CC (%)" value={h.CC} onChange={(v) => updateHorizon(idx, { CC: v })} step={0.5} />
                  <SafeNumberField label="PMP (%)" value={h.PMP} onChange={(v) => updateHorizon(idx, { PMP: v })} step={0.5} />
                  <SafeNumberField label="Da" value={h.Da ?? 1.4} onChange={(v) => updateHorizon(idx, { Da: v })} step={0.05} />
                  <SafeNumberField label="Pedreg. %" value={h.stoniness_pct ?? 0} onChange={(v) => updateHorizon(idx, { stoniness_pct: v })} step={1} min={0} max={90} />
                  <div className="flex items-end justify-end">
                    <button
                      type="button"
                      disabled={horizons.length <= 1}
                      onClick={() => setHorizons((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg border border-rose-300 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-40 dark:border-rose-800 dark:text-rose-400"
                      title="Quitar horizonte"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {depthEval.ok ? (
            <LabResultShell
              title={`Lámina de Riego Multi-Horizonte (Z = ${depthEval.res.data.totalDepth_cm} cm)`}
              status={depthEval.res.status}
              kpis={[
                { label: 'Agua Disponible (AD)', value: `${depthEval.res.data.AD_cm} cm`, sublabel: `${depthEval.res.data.AD_mm} mm (${depthEval.res.data.AD_m3_ha} m³/ha)` },
                { label: 'Lámina Riego (Lr)', value: `${depthEval.res.data.Lr_mm} mm`, sublabel: `${depthEval.res.data.Lr_cm} cm`, status: 'optimo' },
                { label: 'Volumen por Hectárea', value: `${depthEval.res.data.Lr_m3_ha} m³/ha` },
                { label: 'Umbral p aplicado', value: `${depthEval.res.data.p_used}`, sublabel: `${(depthEval.res.data.p_used * 100).toFixed(0)}% del AD` },
              ]}
              diagnostics={depthEval.res.diagnostics}
              recommendations={depthEval.res.recommendations}
              steps={depthEval.res.steps}
            />
          ) : (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-bold text-rose-900">
              {depthEval.error}
            </div>
          )}
        </>
      )}

      {tab === 'wetting' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Saturación 25 cm (Ej. 5: Da=1.4, θg=20%)',
                  onClick: () => {
                    setWetBasis('gravimetric');
                    setWetCC(28);
                    setWetCurr(20);
                    setWetDa(1.4);
                    setWetZ(25);
                    setWetPed(0);
                    setRainMm(28);
                  },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Base humedad</label>
                <select
                  value={wetBasis}
                  onChange={(e) => setWetBasis(e.target.value as SoilMoistureBasis)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                >
                  <option value="gravimetric">Gravimétrica (%)</option>
                  <option value="volumetric">Volumétrica (%)</option>
                </select>
              </div>
              <SafeNumberField label="CC (%)" value={wetCC} onChange={setWetCC} step={0.5} />
              <SafeNumberField label="Humedad actual (%)" value={wetCurr} onChange={setWetCurr} step={0.5} />
              <SafeNumberField label="Da" value={wetDa} onChange={setWetDa} unit="g/cm³" step={0.05} />
              <SafeNumberField label="Profundidad Z" value={wetZ} onChange={setWetZ} unit="cm" step={5} />
              <SafeNumberField label="Pedregosidad" value={wetPed} onChange={setWetPed} unit="%" step={1} />
              <SafeNumberField label="Lluvia / Riego aplicado" value={rainMm} onChange={setRainMm} unit="mm" step={2} />
            </div>
          </div>

          <LabResultShell
            title="Lámina a CC, Saturación y Frente de Humedecimiento"
            status={wetRes.status}
            kpis={[
              { label: 'Lámina para CC', value: `${wetRes.data.depthToCC_mm} mm`, sublabel: `${wetRes.data.depthToCC_cm} cm` },
              { label: 'Lámina a Saturación', value: `${wetRes.data.depthToSaturation_cm ?? 0} cm`, sublabel: `${wetRes.data.depthToSaturation_mm ?? 0} mm` },
              { label: 'Frente Húmedo (Z_hum)', value: wetRes.data.wettingFrontDepth_cm !== null ? `${wetRes.data.wettingFrontDepth_cm} cm` : '—', sublabel: `Zona radicular Z = ${wetZ} cm` },
              { label: 'Porosidad P', value: `${wetRes.data.porosity_pct ?? 0}%` },
            ]}
            diagnostics={wetRes.diagnostics}
            recommendations={wetRes.recommendations}
            steps={wetRes.steps}
          />
        </>
      )}
    </div>
  );
};
