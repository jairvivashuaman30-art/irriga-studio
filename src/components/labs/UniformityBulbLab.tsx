import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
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
import { BULB_FIELD_TEST_ORANGE, VALIDATION_CASES } from '../../data/referenceTables';
import {
  calculateEmitterHydraulics,
  calculateWetBulb,
  evaluateUniformity,
} from '../../engines/uniformityBulb';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

export const UniformityBulbLab: React.FC<LabComponentProps> = ({ onOpenTable }) => {
  const [tab, setTab] = useState<'cu' | 'hydraulics' | 'bulb'>('cu');

  // Tab A: Hydraulics Q = K * h^x
  const [K, setK] = useState(0.632);
  const [x, setX] = useState(0.5);
  const [hBase, setHBase] = useState(10);
  const [deltaHPct, setDeltaHPct] = useState(20);

  const hydRes = useMemo(
    () =>
      calculateEmitterHydraulics({
        K: Math.max(0.05, K),
        x: Math.min(1, Math.max(0, x)),
        h_base: Math.max(0.5, hBase),
        deltaH_pct: deltaHPct,
      }),
    [K, x, hBase, deltaHPct]
  );

  const pqCurveData = useMemo(() => {
    const qBase = Math.max(0.05, K) * Math.pow(Math.max(0.5, hBase), Math.min(1, Math.max(0, x)));
    return [4, 6, 8, 10, 12, 15, 20, 25, 30].map((h) => ({
      h,
      emisorActual: Number((Math.max(0.05, K) * Math.pow(h, Math.min(1, Math.max(0, x)))).toFixed(2)),
      turbulento: Number(((qBase / Math.sqrt(hBase)) * Math.sqrt(h)).toFixed(2)),
      autocompensante: Number(qBase.toFixed(2)),
    }));
  }, [K, x, hBase]);

  // Tab B: Uniformity Audit (default: 32 Dripnet 2 L/h, 3 min)
  const drip32 = VALIDATION_CASES.uniformidad_32_dripnet;
  const sub16 = VALIDATION_CASES.uniformidad_16_subsector;
  const [inputMode, setInputMode] = useState<'ml' | 'lh'>('ml');
  const [rawValues, setRawValues] = useState(drip32.aforos_ml.join(', '));
  const [timeMin, setTimeMin] = useState(drip32.tiempo_min);
  const [qNom, setQNom] = useState(drip32.Q_nominal_Lh);

  const cuEval = useMemo(() => {
    const nums = rawValues
      .split(/[\s,;]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length < 4) {
      return { ok: false as const, error: 'Ingresa al menos 4 aforos positivos separados por coma o espacio.' };
    }
    try {
      return {
        ok: true as const,
        res: evaluateUniformity(
          inputMode === 'ml'
            ? { aforos_ml: nums, tiempo_min: Math.max(0.5, timeMin), Q_nominal_Lh: qNom > 0 ? qNom : undefined }
            : { flows_Lh: nums, Q_nominal_Lh: qNom > 0 ? qNom : undefined }
        ),
      };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [rawValues, inputMode, timeMin, qNom]);

  // Tab C: Wet Bulb
  const [kellerTex, setKellerTex] = useState<'ligera' | 'media' | 'pesada'>('media');
  const [kellerProf, setKellerProf] = useState<'homogeneo' | 'estratificado' | 'en_capas'>('estratificado');
  const [karmeliTex, setKarmeliTex] = useState<'fina' | 'moderada_fina' | 'media' | 'moderada_gruesa' | 'gruesa'>('media');
  const [qBulb, setQBulb] = useState(4.0);
  const [prM, setPrM] = useState(1.1);
  const [vibMmH, setVibMmH] = useState(15);
  const [sgM, setSgM] = useState(0.5);

  const bulbRes = useMemo(
    () =>
      calculateWetBulb({
        kellerTexture: kellerTex,
        kellerProfile: kellerProf,
        karmeliTexture: karmeliTex,
        q_Lh: Math.max(0.5, qBulb),
        rootDepth_m: Math.max(0.2, prM),
        VIb_mm_h: Math.max(1, vibMmH),
        emitterSpacing_Sg_m: Math.max(0.1, sgM),
        fieldPoints: BULB_FIELD_TEST_ORANGE,
      }),
    [kellerTex, kellerProf, karmeliTex, qBulb, prM, vibMmH, sgM]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
        {[
          { id: 'cu', label: '(A) Auditoría Uniformidad (16/32 puntos)' },
          { id: 'hydraulics', label: '(B) Hidráulica del Emisor (Q=Khˣ)' },
          { id: 'bulb', label: '(C) Bulbo Húmedo y Calicata' },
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

      {tab === 'cu' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: '32 goteros Dripnet 2 L/h (3 min — Práctica 4)',
                  onClick: () => {
                    setInputMode('ml');
                    setRawValues(drip32.aforos_ml.join(', '));
                    setTimeMin(drip32.tiempo_min);
                    setQNom(drip32.Q_nominal_Lh);
                  },
                },
                {
                  label: '16 emisores subsector (L/h)',
                  onClick: () => {
                    setInputMode('lh');
                    setRawValues(sub16.matriz_Lh.flat().join(', '));
                    setQNom(1.0);
                  },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Unidad de ingreso</label>
                <select
                  value={inputMode}
                  onChange={(e) => setInputMode(e.target.value as 'ml' | 'lh')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                >
                  <option value="ml">Volúmenes aforados (mL en t min)</option>
                  <option value="lh">Caudales directos (L/h)</option>
                </select>
              </div>
              {inputMode === 'ml' && (
                <SafeNumberField label="Tiempo de aforo" value={timeMin} onChange={setTimeMin} unit="min" step={0.5} min={0.5} />
              )}
              <SafeNumberField label="Q nominal fabricante" value={qNom} onChange={setQNom} unit="L/h" step={0.2} min={0} tableTab="emisores" onOpenTable={onOpenTable} />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Lista de aforos ({inputMode === 'ml' ? 'mL' : 'L/h'} separados por coma o espacio)
              </label>
              <textarea
                rows={3}
                value={rawValues}
                onChange={(e) => setRawValues(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-2.5 font-mono text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {cuEval.ok ? (
            <LabResultShell
              title={`Auditoría de Uniformidad (${cuEval.res.data.N} emisores)`}
              status={cuEval.res.status}
              kpis={[
                { label: 'CU (%)', value: `${cuEval.res.data.CU_pct}%`, sublabel: cuEval.res.data.CU_class, status: cuEval.res.data.CU_pct >= 80 ? 'optimo' : cuEval.res.data.CU_pct >= 70 ? 'alerta' : 'critico' },
                { label: 'Q Promedio', value: `${cuEval.res.data.Q_prom_Lh} L/h`, sublabel: `Q25% = ${cuEval.res.data.Q25_Lh} L/h` },
                { label: 'DE / CV%', value: `${cuEval.res.data.DE} / ${cuEval.res.data.CV_pct}%`, sublabel: cuEval.res.data.CV_class },
                { label: 'Desv. vs Nominal', value: cuEval.res.data.deviationFromNominal_pct !== null ? `${cuEval.res.data.deviationFromNominal_pct}%` : '—', sublabel: qNom > 0 ? `Qnom = ${qNom} L/h` : '' },
              ]}
              diagnostics={cuEval.res.diagnostics}
              recommendations={cuEval.res.recommendations}
              steps={cuEval.res.steps}
            >
              <div className="h-60 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={cuEval.res.data.flows_Lh.map((q, i) => ({ emisor: `E${i + 1}`, Q: q }))}
                    margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.35} />
                    <XAxis dataKey="emisor" tick={{ fontSize: 9 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <ReferenceLine y={cuEval.res.data.Q_prom_Lh} stroke="#0f4c5c" strokeDasharray="4 4" label={{ value: 'Qprom', fontSize: 10 }} />
                    {qNom > 0 && <ReferenceLine y={qNom} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'Qnom', fontSize: 10 }} />}
                    <Bar dataKey="Q" name="Caudal (L/h)" fill="#0ea5e9" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </LabResultShell>
          ) : (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-bold text-rose-900">
              {cuEval.error}
            </div>
          )}
        </>
      )}

      {tab === 'hydraulics' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                { label: 'Turbulento / Cinta (x=0.50, Q≈2 L/h a 10 mca)', onClick: () => { setK(0.632); setX(0.5); setHBase(10); setDeltaHPct(20); } },
                { label: 'Autocompensante Unyram (x=0.00, 2 L/h)', onClick: () => { setK(2.0); setX(0.0); setHBase(10); setDeltaHPct(20); } },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-4">
              <SafeNumberField label="Coeficiente K" value={K} onChange={setK} step={0.05} min={0.05} />
              <SafeNumberField label="Exponente x (0..1)" value={x} onChange={setX} step={0.05} min={0} max={1} tableTab="emisores" onOpenTable={onOpenTable} />
              <SafeNumberField label="Presión base h₁" value={hBase} onChange={setHBase} unit="mca" step={1} min={1} />
              <SafeNumberField label="Variación presión Δh" value={deltaHPct} onChange={setDeltaHPct} unit="%" step={5} min={-50} max={100} />
            </div>
          </div>

          <LabResultShell
            title={`Curva Hidráulica del Emisor (${hydRes.data.regime})`}
            status={hydRes.status}
            kpis={[
              { label: 'Caudal Q₁ (base)', value: `${hydRes.data.Q_base_Lh} L/h`, sublabel: `a h₁ = ${hBase} mca` },
              { label: 'Caudal Q₂', value: `${hydRes.data.Q_varied_Lh ?? 0} L/h`, sublabel: `a h₂ = ${hydRes.data.h_varied ?? 0} mca` },
              { label: 'Variación ΔQ (%)', value: `${hydRes.data.deltaQ_pct ?? 0}%`, status: hydRes.status },
            ]}
            diagnostics={hydRes.diagnostics}
            recommendations={hydRes.recommendations}
            steps={hydRes.steps}
          >
            <div className="h-60 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={pqCurveData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.35} />
                  <XAxis dataKey="h" tick={{ fontSize: 11 }} label={{ value: 'Presión h (mca)', position: 'insideBottom', offset: -2, fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="emisorActual" name={`Emisor actual (x=${x})`} stroke="#0f4c5c" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="turbulento" name="Ref. Laberinto (x=0.5)" stroke="#d97706" strokeDasharray="4 4" strokeWidth={2} />
                  <Line type="monotone" dataKey="autocompensante" name="Ref. PC Ideal (x=0)" stroke="#15803d" strokeDasharray="4 4" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </LabResultShell>
        </>
      )}

      {tab === 'bulb' && (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Calicata Naranja (pr=1.10 m, q=4 L/h)',
                  onClick: () => { setKellerTex('media'); setKellerProf('estratificado'); setKarmeliTex('media'); setQBulb(4); setPrM(1.1); setVibMmH(15); setSgM(0.5); },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Textura Keller / Karmeli</label>
                <select
                  value={karmeliTex}
                  onChange={(e) => {
                    const v = e.target.value as typeof karmeliTex;
                    setKarmeliTex(v);
                    setKellerTex(v.includes('fina') ? 'pesada' : v === 'media' ? 'media' : 'ligera');
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                >
                  <option value="fina">Fina (Arcillosa)</option>
                  <option value="moderada_fina">Moderadamente fina</option>
                  <option value="media">Media (Franca)</option>
                  <option value="moderada_gruesa">Moderadamente gruesa</option>
                  <option value="gruesa">Gruesa (Arenosa)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Perfil Keller (1978)</label>
                <select
                  value={kellerProf}
                  onChange={(e) => setKellerProf(e.target.value as typeof kellerProf)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                >
                  <option value="homogeneo">Homogéneo</option>
                  <option value="estratificado">Estratificado</option>
                  <option value="en_capas">En capas</option>
                </select>
              </div>
              <SafeNumberField label="Caudal gotero q" value={qBulb} onChange={setQBulb} unit="L/h" step={0.5} min={0.5} />
              <SafeNumberField label="Profundidad pr" value={prM} onChange={setPrM} unit="m" step={0.1} min={0.2} />
              <SafeNumberField label="VIb (Zazueta)" value={vibMmH} onChange={setVibMmH} unit="mm/h" step={2} min={1} />
              <SafeNumberField label="Espac. emisores Sg" value={sgM} onChange={setSgM} unit="m" step={0.05} min={0.1} tableTab="emisores" onOpenTable={onOpenTable} />
            </div>
          </div>

          <LabResultShell
            title="Estimación de Bulbo Húmedo (Keller, Karmeli, Zazueta y Calicata)"
            status={bulbRes.status}
            kpis={[
              { label: 'Keller (1978)', value: `${bulbRes.data.keller_Dh_m ?? 0} m` },
              { label: 'Karmeli–Peri–Todes', value: `${bulbRes.data.karmeli_Dh_m ?? 0} m` },
              { label: 'Zazueta (1992)', value: `${bulbRes.data.zazueta_Dh_m ?? 0} m` },
              { label: 'Traslape / Calicata', value: `${bulbRes.data.overlap_pct ?? 0}%`, sublabel: bulbRes.data.fieldValidation?.recommendedPoint ? `Calicata V=${bulbRes.data.fieldValidation.recommendedPoint.V_L} L (Dh=${bulbRes.data.fieldValidation.recommendedPoint.Dh_m} m)` : '' },
            ]}
            diagnostics={bulbRes.diagnostics}
            recommendations={bulbRes.recommendations}
            steps={bulbRes.steps}
          />
        </>
      )}
    </div>
  );
};
