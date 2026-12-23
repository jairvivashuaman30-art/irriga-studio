import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { VALIDATION_CASES } from '../../data/referenceTables';
import {
  analyzeKostiakovModel,
  processDoubleRingFieldData,
  type DoubleRingReadingInput,
} from '../../engines/infiltration';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

const DEFAULT_DOUBLE_RING: DoubleRingReadingInput[] = [
  { timeAccum_min: 0, levelReading_cm: 20.0 },
  { timeAccum_min: 5, levelReading_cm: 18.7 },
  { timeAccum_min: 10, levelReading_cm: 18.0 },
  { timeAccum_min: 20, levelReading_cm: 17.0 },
  { timeAccum_min: 40, levelReading_cm: 15.4 },
  { timeAccum_min: 60, levelReading_cm: 14.2 },
  { timeAccum_min: 90, levelReading_cm: 12.6 },
  { timeAccum_min: 120, levelReading_cm: 11.2 },
];

export const InfiltrationLab: React.FC<LabComponentProps> = () => {
  const [tab, setTab] = useState<'ring' | 'to'>('ring');

  // Tab A: Double Ring Field Data
  const [readings, setReadings] = useState<DoubleRingReadingInput[]>(DEFAULT_DOUBLE_RING);

  const ringEval = useMemo(() => {
    try {
      return { ok: true as const, res: processDoubleRingFieldData(readings) };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [readings]);

  // Tab B: Kostiakov To Solver
  const c1 = VALIDATION_CASES.infiltracion_kostiakov.caso_1;
  const c2 = VALIDATION_CASES.infiltracion_kostiakov.caso_2;
  const [inputMode, setInputMode] = useState<'AB' | 'ab'>('AB');
  const [A, setA] = useState(c1.A);
  const [B, setB] = useState(c1.B);
  const [a, setSmallA] = useState(c2.a);
  const [b, setSmallB] = useState(c2.b);
  const [LaCm, setLaCm] = useState(c1.La_cm);

  const kostiakovEval = useMemo(() => {
    try {
      return {
        ok: true as const,
        res: analyzeKostiakovModel(
          inputMode === 'AB'
            ? { A: Math.max(0.01, A), B: Math.min(0.99, Math.max(0.05, B)), targetDepth_cm: Math.max(0.1, LaCm) }
            : { a: Math.max(0.1, a), b: Math.min(-0.05, Math.max(-0.95, b)), targetDepth_cm: Math.max(0.1, LaCm) }
        ),
      };
    } catch (err) {
      return { ok: false as const, error: (err as Error).message };
    }
  }, [inputMode, A, B, a, b, LaCm]);

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setTab('ring')}
          className={`rounded-lg px-3.5 py-1.5 transition ${tab === 'ring' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'}`}
        >
          (A) Ensayo de Doble Anillo (Regresión Kostiakov)
        </button>
        <button
          type="button"
          onClick={() => setTab('to')}
          className={`rounded-lg px-3.5 py-1.5 transition ${tab === 'to' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'}`}
        >
          (B) Tiempo de Oportunidad (To) para Lámina La
        </button>
      </div>

      {tab === 'ring' ? (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PresetBar
                presets={[
                  { label: 'Cargar ensayo tipo (suelo franco)', onClick: () => setReadings(DEFAULT_DOUBLE_RING) },
                ]}
              />
              <button
                type="button"
                onClick={() =>
                  setReadings((prev) => {
                    const last = prev[prev.length - 1] ?? { timeAccum_min: 0, levelReading_cm: 20 };
                    return [
                      ...prev,
                      {
                        timeAccum_min: last.timeAccum_min + 30,
                        levelReading_cm: Math.max(0, Number((last.levelReading_cm - 1.0).toFixed(2))),
                      },
                    ];
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-agua px-3 py-1.5 text-xs font-bold text-white dark:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar lectura
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 text-left dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-2 py-1.5">#</th>
                    <th className="px-2 py-1.5">Tiempo acum. (min)</th>
                    <th className="px-2 py-1.5">Lectura regla (cm)</th>
                    <th className="px-2 py-1.5 text-right">Quitar</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.map((r, idx) => (
                    <tr key={idx} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="px-2 py-1 font-mono font-bold">{idx}</td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          value={r.timeAccum_min}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setReadings((prev) => prev.map((it, i) => (i === idx ? { ...it, timeAccum_min: v } : it)));
                          }}
                          className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-600 dark:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <input
                          type="number"
                          step="0.1"
                          value={r.levelReading_cm}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setReadings((prev) => prev.map((it, i) => (i === idx ? { ...it, levelReading_cm: v } : it)));
                          }}
                          className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-600 dark:bg-slate-950"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <button
                          type="button"
                          disabled={readings.length <= 3 || idx === 0}
                          onClick={() => setReadings((prev) => prev.filter((_, i) => i !== idx))}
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

          {ringEval.ok ? (
            <LabResultShell
              title={`Ajuste Kostiakov de Doble Anillo (r² = ${ringEval.res.data.regressionI.r2})`}
              status={ringEval.res.status}
              kpis={[
                { label: 'Lámina I = A·To^B', value: `${ringEval.res.data.analyticalFromI.A.toFixed(3)}·To^${ringEval.res.data.analyticalFromI.B.toFixed(3)}`, sublabel: `r² = ${ringEval.res.data.regressionI.r2}` },
                { label: 'Velocidad VI = a·To^b', value: `${ringEval.res.data.analyticalFromI.a.toFixed(2)}·To^${ringEval.res.data.analyticalFromI.b.toFixed(3)}`, sublabel: 'cm/h' },
                { label: 'Tiempo Básico Tb', value: `${ringEval.res.data.Tb_min} min` },
                { label: 'VI Básica (VIb)', value: `${ringEval.res.data.VIb_mm_h} mm/h`, sublabel: `${ringEval.res.data.VIb_cm_h} cm/h` },
              ]}
              diagnostics={ringEval.res.diagnostics}
              recommendations={ringEval.res.recommendations}
              steps={ringEval.res.steps}
            >
              <div className="h-64 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ringEval.res.data.table} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.35} />
                    <XAxis dataKey="t_acum_min" tick={{ fontSize: 11 }} label={{ value: 'Tiempo acumulado To (min)', position: 'insideBottom', offset: -2, fontSize: 11 }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line yAxisId="left" type="monotone" dataKey="I_acum_cm" name="I acumulada (cm)" stroke="#0f4c5c" strokeWidth={2.5} />
                    <Line yAxisId="right" type="monotone" dataKey="VI_inst_cm_h" name="VI instantánea (cm/h)" stroke="#d97706" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </LabResultShell>
          ) : (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-bold text-rose-900">
              {ringEval.error}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Caso 1 Kostiakov (I = 0.587·To^0.51, La = 8.4 cm)',
                  onClick: () => { setInputMode('AB'); setA(c1.A); setB(c1.B); setLaCm(c1.La_cm); },
                },
                {
                  label: 'Caso 2 Franco (VI = 23·To^-0.52, La = 7.2 cm)',
                  onClick: () => { setInputMode('ab'); setSmallA(c2.a); setSmallB(c2.b); setLaCm(c2.expected_La_cm); },
                },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Ecuación conocida</label>
                <select
                  value={inputMode}
                  onChange={(e) => setInputMode(e.target.value as 'AB' | 'ab')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
                >
                  <option value="AB">Lámina acumulada I = A·To^B</option>
                  <option value="ab">Velocidad VI = a·To^b (integrar)</option>
                </select>
              </div>
              {inputMode === 'AB' ? (
                <>
                  <SafeNumberField label="Coeficiente A" value={A} onChange={setA} step={0.01} min={0.01} />
                  <SafeNumberField label="Exponente B (0..1)" value={B} onChange={setB} step={0.01} min={0.05} max={0.99} />
                </>
              ) : (
                <>
                  <SafeNumberField label="Coeficiente a" value={a} onChange={setSmallA} step={0.5} min={0.1} />
                  <SafeNumberField label="Exponente b (-1..0)" value={b} onChange={setSmallB} step={0.02} min={-0.95} max={-0.05} />
                </>
              )}
              <SafeNumberField label="Lámina objetivo La" value={LaCm} onChange={setLaCm} unit="cm" step={0.2} min={0.1} />
            </div>
          </div>

          {kostiakovEval.ok ? (
            <LabResultShell
              title="Tiempo de Oportunidad (To) y Velocidad Básica (VIb)"
              status={kostiakovEval.res.status}
              kpis={[
                { label: 'Tiempo Oportunidad To', value: `${kostiakovEval.res.data.To_min ?? 0} min`, sublabel: `${kostiakovEval.res.data.To_hours ?? 0} horas`, status: 'optimo' },
                { label: 'VI Básica (VIb)', value: `${kostiakovEval.res.data.VIb_mm_h} mm/h`, sublabel: `${kostiakovEval.res.data.VIb_cm_h} cm/h` },
                { label: 'Tiempo Básico Tb', value: `${kostiakovEval.res.data.Tb_min} min` },
                { label: 'Ecuación I (cm)', value: `${kostiakovEval.res.data.A.toFixed(4)}·To^${kostiakovEval.res.data.B.toFixed(2)}` },
              ]}
              diagnostics={kostiakovEval.res.diagnostics}
              recommendations={kostiakovEval.res.recommendations}
              steps={kostiakovEval.res.steps}
            />
          ) : (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-bold text-rose-900">
              {kostiakovEval.error}
            </div>
          )}
        </>
      )}
    </div>
  );
};
