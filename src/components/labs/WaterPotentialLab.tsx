import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { VALIDATION_CASES } from '../../data/referenceTables';
import {
  analyzeTwoTensiometersFlow,
  calculateSlopeEquilibrium,
  correctTensiometerReading,
  generateHydrostaticProfile,
} from '../../engines/waterPotential';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

export const WaterPotentialLab: React.FC<LabComponentProps> = () => {
  const [tab, setTab] = useState<'tensiometer' | 'slope' | 'profile'>('tensiometer');

  // Tab A: Field Tensiometer
  const [lvac, setLvac] = useState(12);
  const [zg, setZg] = useState(20);
  const [zc, setZc] = useState(50);

  const tensRes = useMemo(
    () => correctTensiometerReading({ vacuumReading_cb: Math.max(0, lvac), Zg_cm: zg, Zc_cm: zc }),
    [lvac, zg, zc]
  );

  // Tab B: Two Tensiometers Flow & Slope Equilibrium
  const ladera = VALIDATION_CASES.tensiometros_ladera.inputs;
  const [t1, setT1] = useState(ladera.T1_cb);
  const [t2, setT2] = useState(ladera.T2_cb);
  const [slopePct, setSlopePct] = useState(ladera.pendiente_pct);
  const [zA, setZA] = useState(30);
  const [zB, setZB] = useState(60);

  const slopeRes = useMemo(
    () =>
      calculateSlopeEquilibrium({
        T1_cb: Math.max(0, t1),
        T2_cb: Math.max(0, t2),
        pendiente_pct: Math.max(0.5, slopePct),
      }),
    [t1, t2, slopePct]
  );

  const flowRes = useMemo(
    () =>
      analyzeTwoTensiometersFlow({
        pointA: { label: `T1 (${zA} cm)`, depth_cm: zA, tension_cb: t1 },
        pointB: { label: `T2 (${zB} cm)`, depth_cm: zB, tension_cb: t2 },
      }),
    [zA, zB, t1, t2]
  );

  // Tab C: Hydrostatic Equilibrium Profile
  const [nfDepth, setNfDepth] = useState(80);
  const profileRes = useMemo(
    () => generateHydrostaticProfile(Math.max(5, nfDepth), [0, 30, 60, 80, 110, 150]),
    [nfDepth]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
        {[
          { id: 'tensiometer', label: '(A) Tensiómetro en Campo' },
          { id: 'slope', label: '(B) Flujo y Ladera con Pendiente %' },
          { id: 'profile', label: '(C) Perfil con Nivel Freático' },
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

      {tab === 'tensiometer' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                { label: 'Ejemplo curso: 12 cb (Zg=20, Zc=50)', onClick: () => { setLvac(12); setZg(20); setZc(50); } },
                { label: 'Riego óptimo: 24 cb (Zg=15, Zc=45)', onClick: () => { setLvac(24); setZg(15); setZc(45); } },
                { label: 'Estrés / Cavitación: 85 cb', onClick: () => { setLvac(85); setZg(20); setZc(30); } },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <SafeNumberField label="Lectura vacuómetro (L_vac)" value={lvac} onChange={setLvac} unit="cb" step={1} min={0} />
              <SafeNumberField label="Altura vacuómetro (Zg)" value={zg} onChange={setZg} unit="cm" step={5} min={0} />
              <SafeNumberField label="Profundidad cápsula (Zc)" value={zc} onChange={setZc} unit="cm" step={5} min={0} />
            </div>
          </div>

          <LabResultShell
            title="Corrección de Lectura de Tensiómetro"
            status={tensRes.status}
            kpis={[
              { label: 'Ψt Corregido (cm)', value: `${tensRes.data.psi_m_cm} cm`, sublabel: `Columna +${tensRes.data.columnCorrection_cm} cm` },
              { label: 'Tensión Real (cb)', value: `${tensRes.data.tension_cb} cb`, sublabel: `${tensRes.data.psi_m_bar} bar`, status: tensRes.status },
              { label: 'Semáforo Agronómico', value: tensRes.data.tension_cb > 70 ? 'Estrés' : tensRes.data.tension_cb >= 30 ? 'Iniciar riego' : tensRes.data.tension_cb > 10 ? 'Óptimo' : 'Saturado', status: tensRes.status },
            ]}
            diagnostics={tensRes.diagnostics}
            recommendations={tensRes.recommendations}
            steps={tensRes.steps}
          />
        </>
      )}

      {tab === 'slope' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Ladera 30% del curso (T1=45 cb, T2=35 cb)',
                  onClick: () => { setT1(45); setT2(35); setSlopePct(30); setZA(30); setZB(60); },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <SafeNumberField label="Tensiómetro T₁ (arriba)" value={t1} onChange={setT1} unit="cb" step={1} min={0} />
              <SafeNumberField label="Tensiómetro T₂ (abajo)" value={t2} onChange={setT2} unit="cb" step={1} min={0} />
              <SafeNumberField label="Pendiente ladera" value={slopePct} onChange={setSlopePct} unit="%" step={1} min={1} />
              <SafeNumberField label="Prof. T₁ (flujo vertical)" value={zA} onChange={setZA} unit="cm" step={5} min={0} />
              <SafeNumberField label="Prof. T₂ (flujo vertical)" value={zB} onChange={setZB} unit="cm" step={5} min={0} />
            </div>
          </div>

          <LabResultShell
            title="Equilibrio en Ladera y Dirección de Flujo Vertical"
            status="optimo"
            kpis={[
              { label: 'Desnivel equilibrio Δh', value: `${slopeRes.data.delta_h_cm} cm` },
              { label: 'Distancia Horizontal', value: `${slopeRes.data.D_horiz_cm} cm`, sublabel: `${slopeRes.data.D_horiz_m} m` },
              { label: 'Distancia Inclinada (d)', value: `${slopeRes.data.d_inclinada_cm} cm`, sublabel: `${slopeRes.data.d_inclinada_m} m` },
              { label: 'Flujo Vertical (zA vs zB)', value: flowRes.data.direction === 'A_to_B' ? 'Descendente' : flowRes.data.direction === 'B_to_A' ? 'Ascendente' : 'Equilibrio', sublabel: `ΔΨw = ${flowRes.data.deltaPsi_cm} cm` },
            ]}
            diagnostics={[...slopeRes.diagnostics, ...flowRes.diagnostics]}
            recommendations={[...slopeRes.recommendations, ...flowRes.recommendations]}
            steps={[...slopeRes.steps, ...flowRes.steps]}
          />
        </>
      )}

      {tab === 'profile' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                { label: 'Nivel freático a 80 cm (Ejercicio 10)', onClick: () => setNfDepth(80) },
                { label: 'Nivel freático somero (40 cm)', onClick: () => setNfDepth(40) },
              ]}
            />
            <div className="max-w-xs">
              <SafeNumberField label="Profundidad Nivel Freático (Z_NF)" value={nfDepth} onChange={setNfDepth} unit="cm" step={5} min={10} max={200} />
            </div>
          </div>

          <LabResultShell
            title={`Perfil en Equilibrio Hidrostático (Ψw = ${profileRes.data.psi_w_constant_cm} cm constante)`}
            status={profileRes.status}
            kpis={[
              { label: 'Nivel Freático', value: `${profileRes.data.waterTableDepth_cm} cm`, status: profileRes.status },
              { label: 'Potencial Total Ψw', value: `${profileRes.data.psi_w_constant_cm} cm`, sublabel: 'Constante en todo el perfil' },
              { label: 'Ψm en superficie (z=0)', value: `${profileRes.data.psi_w_constant_cm} cm` },
            ]}
            diagnostics={profileRes.diagnostics}
            recommendations={profileRes.recommendations}
            steps={profileRes.steps}
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="h-64 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={profileRes.data.rows} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.35} />
                    <XAxis dataKey="depth_cm" tick={{ fontSize: 11 }} label={{ value: 'Profundidad z (cm)', position: 'insideBottom', offset: -2, fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <ReferenceLine x={nfDepth} stroke="#0ea5e9" strokeDasharray="4 4" label={{ value: 'NF', position: 'top', fontSize: 10 }} />
                    <Line type="monotone" dataKey="psi_g_cm" name="Ψg (cm)" stroke="#b45309" strokeWidth={2} />
                    <Line type="monotone" dataKey="psi_m_cm" name="Ψm (cm)" stroke="#0f4c5c" strokeWidth={2} />
                    <Line type="monotone" dataKey="psi_p_cm" name="Ψp (cm)" stroke="#0ea5e9" strokeWidth={2} />
                    <Line type="monotone" dataKey="psi_w_cm" name="Ψw Total" stroke="#15803d" strokeWidth={2.5} strokeDasharray="5 3" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <table className="w-full border-collapse text-right font-mono text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-2 py-1.5 text-left font-sans">z (cm)</th>
                      <th className="px-2 py-1.5 font-sans">Ψg</th>
                      <th className="px-2 py-1.5 font-sans">Ψm</th>
                      <th className="px-2 py-1.5 font-sans">Ψp</th>
                      <th className="px-2 py-1.5 font-sans">Ψw</th>
                      <th className="px-2 py-1.5 text-left font-sans">Zona</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profileRes.data.rows.map((r) => (
                      <tr key={r.depth_cm} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="px-2 py-1 text-left font-bold">{r.depth_cm}</td>
                        <td className="px-2 py-1">{r.psi_g_cm}</td>
                        <td className="px-2 py-1">{r.psi_m_cm}</td>
                        <td className="px-2 py-1">{r.psi_p_cm}</td>
                        <td className="px-2 py-1 font-bold text-cultivo dark:text-emerald-400">{r.psi_w_cm}</td>
                        <td className="px-2 py-1 text-left font-sans text-[11px]">{r.zone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </LabResultShell>
        </>
      )}
    </div>
  );
};
