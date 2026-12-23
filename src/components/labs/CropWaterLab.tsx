import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CLASS_A_PAN_30DAYS_EXAMPLE,
  CLIMATE_LIMA_LA_MOLINA,
  CROPS_KC_AND_P,
} from '../../data/referenceTables';
import {
  calculateClassAPanET0,
  calculateCropWaterDemand,
  calculateEffectivePrecipitation,
  calculatePenmanMonteithFAO56,
  type CropStageDemandInput,
} from '../../engines/cropWater';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

export const CropWaterLab: React.FC<LabComponentProps> = ({ onOpenTable }) => {
  const [tab, setTab] = useState<'pan' | 'pm' | 'stages'>('stages');

  // Tab A: Class A Pan
  const [use30Days, setUse30Days] = useState(true);
  const [manualEpan, setManualEpan] = useState(6.1);
  const [panCase, setPanCase] = useState<'caso_A_cultivada' | 'caso_B_barbecho'>('caso_A_cultivada');
  const [windMs, setWindMs] = useState(3.0);
  const [fetchM, setFetchM] = useState(10);
  const [rhPct, setRhPct] = useState(50);

  const panRes = useMemo(
    () =>
      calculateClassAPanET0({
        readings: use30Days
          ? CLASS_A_PAN_30DAYS_EXAMPLE
          : [{ dia: 1, altura_mm: 205, reposicion_mm: null, lluvia_mm: 0, Eo_mm: Math.max(0.1, manualEpan) }],
        caseType: panCase,
        wind_m_s: Math.max(0, windMs),
        fetchDistance_m: fetchM,
        RH_pct: Math.min(100, Math.max(5, rhPct)),
      }),
    [use30Days, manualEpan, panCase, windMs, fetchM, rhPct]
  );

  // Tab B: Penman-Monteith FAO-56 + Effective Precipitation
  const [tMax, setTMax] = useState(28.4);
  const [tMin, setTMin] = useState(17.3);
  const [rhMean, setRhMean] = useState(84);
  const [u2, setU2] = useState(2.0);
  const [rn, setRn] = useState(13.5);
  const [altM, setAltM] = useState(CLIMATE_LIMA_LA_MOLINA.altitud_msnm);
  const [ptMonth, setPtMonth] = useState(50);

  const pmRes = useMemo(
    () =>
      calculatePenmanMonteithFAO56({
        Tmax_C: tMax,
        Tmin_C: tMin,
        RHmean_pct: Math.min(100, Math.max(5, rhMean)),
        u2_m_s: Math.max(0, u2),
        Rn_MJ_m2_d: Math.max(0, rn),
        altitude_m: Math.max(0, altM),
      }),
    [tMax, tMin, rhMean, u2, rn, altM]
  );

  const peRes = useMemo(() => calculateEffectivePrecipitation(Math.max(0, ptMonth)), [ptMonth]);

  // Tab C: Crop Water Demand by Stages (default: Maíz Morado Lima = 408.27 mm)
  const [stages, setStages] = useState<CropStageDemandInput[]>(() =>
    CROPS_KC_AND_P.maiz_morado_lima.map((s) => ({ ...s }))
  );

  const demandRes = useMemo(() => calculateCropWaterDemand(stages), [stages]);

  const loadQuinuaPreset = () => {
    const eto = [2.24, 2.8, 3.12, 3.42, 3.71];
    setStages(
      CROPS_KC_AND_P.quinua.map((s, i) => ({
        etapa: `Etapa ${i + 1}`,
        dias: s.dias,
        Kc: s.Kc,
        ETo_mes: eto[i] ?? 3.0,
      }))
    );
  };

  const loadVidPreset = () => {
    const eto = [2.24, 2.8, 3.12, 3.42, 3.71, 3.95, 2.4];
    setStages(
      CROPS_KC_AND_P.vid_etapas.map((s, i) => ({
        etapa: s.etapa,
        dias: s.dias,
        Kc: s.Kc,
        ETo_mes: eto[i] ?? 3.0,
      }))
    );
  };

  const loadPaltoPreset = () => {
    setStages(
      CLIMATE_LIMA_LA_MOLINA.meses.map((m) => ({
        etapa: m.mes,
        dias: 30,
        Kc: CROPS_KC_AND_P.palto_mensual[m.mes as keyof typeof CROPS_KC_AND_P.palto_mensual],
        ETo_mes: m.ETo,
      }))
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
        {[
          { id: 'stages', label: '(A) Demanda por Etapas Fenológicas (ETc)' },
          { id: 'pan', label: '(B) Tanque Evaporímetro Clase A (Kp)' },
          { id: 'pm', label: '(C) Penman–Monteith FAO-56 y Pe' },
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

      {tab === 'stages' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PresetBar
                presets={[
                  {
                    label: 'Maíz Morado Lima (408.27 mm)',
                    onClick: () => setStages(CROPS_KC_AND_P.maiz_morado_lima.map((s) => ({ ...s }))),
                  },
                  { label: 'Quinua (5 etapas)', onClick: loadQuinuaPreset },
                  { label: 'Vid (7 etapas)', onClick: loadVidPreset },
                  { label: 'Palto Anual Lima (12 meses)', onClick: loadPaltoPreset },
                ]}
              />
              <button
                type="button"
                onClick={() =>
                  setStages((prev) => [...prev, { etapa: `Etapa ${prev.length + 1}`, dias: 25, Kc: 0.9, ETo_mes: 3.0 }])
                }
                className="inline-flex items-center gap-1 rounded-lg bg-agua px-2.5 py-1.5 text-xs font-bold text-white dark:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar etapa
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 text-left dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-2 py-1.5">Etapa</th>
                    <th className="px-2 py-1.5">Días</th>
                    <th className="px-2 py-1.5">Kc</th>
                    <th className="px-2 py-1.5">ET₀ (mm/d)</th>
                    <th className="px-2 py-1.5 text-right">Quitar</th>
                  </tr>
                </thead>
                <tbody>
                  {stages.map((s, idx) => (
                    <tr key={idx} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="px-2 py-1">
                        <input
                          type="text"
                          value={s.etapa}
                          onChange={(e) =>
                            setStages((prev) => prev.map((it, i) => (i === idx ? { ...it, etapa: e.target.value } : it)))
                          }
                          className="w-44 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          value={s.dias}
                          onChange={(e) =>
                            setStages((prev) => prev.map((it, i) => (i === idx ? { ...it, dias: Math.max(0, Number(e.target.value) || 0) } : it)))
                          }
                          className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-600 dark:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          step="0.05"
                          value={s.Kc}
                          onChange={(e) =>
                            setStages((prev) => prev.map((it, i) => (i === idx ? { ...it, Kc: Math.max(0, Number(e.target.value) || 0) } : it)))
                          }
                          className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-600 dark:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          step="0.1"
                          value={s.ETo_mes}
                          onChange={(e) =>
                            setStages((prev) => prev.map((it, i) => (i === idx ? { ...it, ETo_mes: Math.max(0, Number(e.target.value) || 0) } : it)))
                          }
                          className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-600 dark:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <button
                          type="button"
                          disabled={stages.length <= 1}
                          onClick={() => setStages((prev) => prev.filter((_, i) => i !== idx))}
                          className="rounded p-1 text-rose-600 hover:bg-rose-50 disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <LabResultShell
            title={`Demanda Hídrica del Ciclo (${demandRes.data.totalDays} días)`}
            status={demandRes.status}
            kpis={[
              { label: 'Demanda Total Neta', value: `${demandRes.data.totalNetDemand_mm} mm`, status: 'optimo' },
              { label: 'Volumen por Hectárea', value: `${demandRes.data.totalVolume_m3_ha} m³/ha` },
              { label: 'Pico Diario (Diseño)', value: `${demandRes.data.peakETc_mm_d} mm/d`, sublabel: demandRes.data.peakStage },
              { label: 'Duración Total', value: `${demandRes.data.totalDays} días` },
            ]}
            diagnostics={demandRes.diagnostics}
            recommendations={demandRes.recommendations}
            steps={demandRes.steps}
          >
            <div className="h-64 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={demandRes.data.stages} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.35} />
                  <XAxis dataKey="etapa" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar yAxisId="left" dataKey="lamina_neta_mm" name="Lámina etapa (mm)" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="acumulado_mm" name="Acumulado (mm)" stroke="#0f4c5c" strokeWidth={2.5} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </LabResultShell>
        </>
      )}

      {tab === 'pan' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Tanque Clase A 30 días curso (Caso A, 10 m, HR 50%)',
                  onClick: () => { setUse30Days(true); setPanCase('caso_A_cultivada'); setWindMs(3.0); setFetchM(10); setRhPct(50); },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Entorno (FAO-24)</label>
                <select
                  value={panCase}
                  onChange={(e) => setPanCase(e.target.value as typeof panCase)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                >
                  <option value="caso_A_cultivada">Caso A (Cultivo verde)</option>
                  <option value="caso_B_barbecho">Caso B (Suelo barbecho)</option>
                </select>
              </div>
              <SafeNumberField label="Viento u₂" value={windMs} onChange={setWindMs} unit="m/s" step={0.5} min={0} tableTab="tanqueA" onOpenTable={onOpenTable} />
              <div>
                <label className="mb-1 block text-[11px] font-bold">Distancia barlovento</label>
                <select
                  value={fetchM}
                  onChange={(e) => setFetchM(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                >
                  {[1, 10, 100, 1000].map((d) => (
                    <option key={d} value={d}>{d} m</option>
                  ))}
                </select>
              </div>
              <SafeNumberField label="Humedad Relativa" value={rhPct} onChange={setRhPct} unit="%" step={5} min={10} max={100} />
              {!use30Days && (
                <SafeNumberField label="Epan manual" value={manualEpan} onChange={setManualEpan} unit="mm/d" step={0.2} min={0.1} />
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={use30Days} onChange={(e) => setUse30Days(e.target.checked)} className="accent-agua" />
              Usar dataset real de 30 días del curso (incluye reposiciones a 205 mm y lluvia de 21 mm el día 13)
            </label>
          </div>

          <LabResultShell
            title="Balance Diario del Tanque Evaporímetro Clase A"
            status={panRes.status}
            kpis={[
              { label: 'Coeficiente Kp', value: `${panRes.data.Kp}`, sublabel: `${panCase === 'caso_A_cultivada' ? 'Caso A' : 'Caso B'} · ${panRes.data.windClass}` },
              { label: 'Epan Promedio', value: `${panRes.data.Epan_avg_mm_d} mm/d`, sublabel: `Total: ${panRes.data.Epan_total_mm} mm` },
              { label: 'ET₀ Estimada', value: `${panRes.data.ET0_avg_mm_d} mm/d`, status: 'optimo' },
            ]}
            diagnostics={panRes.diagnostics}
            recommendations={panRes.recommendations}
            steps={panRes.steps}
          />
        </>
      )}

      {tab === 'pm' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Lima La Molina (Enero: Tmax 28.4, Tmin 17.3, HR 84%)',
                  onClick: () => { setTMax(28.4); setTMin(17.3); setRhMean(84); setU2(2.0); setRn(13.5); setAltM(238); },
                },
                {
                  label: 'Lima La Molina (Julio: Tmax 19.4, Tmin 12.3, HR 88%)',
                  onClick: () => { setTMax(19.4); setTMin(12.3); setRhMean(88); setU2(1.5); setRn(7.2); setAltM(238); },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-7">
              <SafeNumberField label="Tmax" value={tMax} onChange={setTMax} unit="°C" step={0.5} tableTab="climaLima" onOpenTable={onOpenTable} />
              <SafeNumberField label="Tmin" value={tMin} onChange={setTMin} unit="°C" step={0.5} />
              <SafeNumberField label="HR media" value={rhMean} onChange={setRhMean} unit="%" step={2} min={10} max={100} />
              <SafeNumberField label="Viento u₂" value={u2} onChange={setU2} unit="m/s" step={0.2} min={0} />
              <SafeNumberField label="Rad. neta Rn" value={rn} onChange={setRn} unit="MJ/m²/d" step={0.5} min={0} />
              <SafeNumberField label="Altitud" value={altM} onChange={setAltM} unit="msnm" step={50} min={0} />
              <SafeNumberField label="Lluvia mes Pt" value={ptMonth} onChange={setPtMonth} unit="mm" step={5} min={0} />
            </div>
          </div>

          <LabResultShell
            title="Penman–Monteith FAO-56 Diario y Precipitación Efectiva (Pe)"
            status={pmRes.status}
            kpis={[
              { label: 'ET₀ FAO-56', value: `${pmRes.data.ET0_mm_d} mm/d`, status: 'optimo' },
              { label: 'Radiat. / Aerodin.', value: `${pmRes.data.radiationTerm} / ${pmRes.data.aerodynamicTerm}`, sublabel: 'mm/d (viento sube ET₀)' },
              { label: 'Pe USDA SCS', value: `${peRes.data.Pe_USDA_SCS_mm} mm/mes`, sublabel: `Para Pt = ${ptMonth} mm` },
              { label: 'Pe FAO Fiable', value: `${peRes.data.Pe_FAO_fiable_mm} mm/mes`, sublabel: `DPV = ${pmRes.data.vpd_kPa} kPa` },
            ]}
            diagnostics={[...pmRes.diagnostics, ...peRes.diagnostics]}
            recommendations={[...pmRes.recommendations, ...peRes.recommendations]}
            steps={[...pmRes.steps, ...peRes.steps]}
          />
        </>
      )}
    </div>
  );
};
