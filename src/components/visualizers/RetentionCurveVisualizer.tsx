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
import { Activity, AlertTriangle, Gauge } from 'lucide-react';
import {
  CHARACTERISTIC_CURVE_EXAMPLE,
  CHARACTERISTIC_CURVE_TEXTURES,
  PORE_CLASSIFICATION_SANDOVAL2012,
} from '../../data/referenceTables';
import { convertPressure } from '../../engines/unitConverter';
import { classifyTensiometerTension } from '../../engines/waterPotential';

// Build smooth texture curves anchored strictly on the course CC (0.3 bar) & PMP (15 bar) values
function buildTextureTheta(bar: number, ccVol: number, pmpVol: number, satVol: number): number {
  if (bar <= 0.01) return satVol;
  const logB = Math.log10(Math.max(0.01, bar));
  const logSat = Math.log10(0.01);
  const logCC = Math.log10(0.3);
  const logPMP = Math.log10(15.0);

  if (bar <= 0.3) {
    const t = (logB - logSat) / (logCC - logSat);
    return Number((satVol + t * (ccVol - satVol)).toFixed(2));
  }
  const t = Math.min(1, (logB - logCC) / (logPMP - logCC));
  return Number((ccVol + t * (pmpVol - ccVol)).toFixed(2));
}

function getWaterRegime(bar: number): { label: string; colorClass: string } {
  if (bar < 0.3) {
    return { label: 'Exceso (0 – 0.3 bar): falta de oxígeno', colorClass: 'text-rose-700 dark:text-rose-300' };
  }
  if (bar <= 1.0) {
    return { label: 'Óptimo (0.3 – 1.0 bar): máxima producción', colorClass: 'text-emerald-700 dark:text-emerald-300' };
  }
  if (bar <= 2.0) {
    return { label: 'Limitado (1.0 – 2.0 bar): inicio de estrés', colorClass: 'text-amber-700 dark:text-amber-300' };
  }
  if (bar <= 5.0) {
    return { label: 'Crítico (2.0 – 5.0 bar): estrés evidente', colorClass: 'text-amber-800 dark:text-amber-300' };
  }
  if (bar <= 15.0) {
    return { label: 'Dañino (5.0 – 15.0 bar): estrés severo', colorClass: 'text-rose-700 dark:text-rose-300' };
  }
  return { label: 'Letal (> 15 bar): supera PMP', colorClass: 'text-rose-800 dark:text-rose-300' };
}

function getActivePoreClass(hPa: number) {
  if (hPa <= 60) return PORE_CLASSIFICATION_SANDOVAL2012[0];
  if (hPa <= 330) return PORE_CLASSIFICATION_SANDOVAL2012[1];
  if (hPa <= 15430) return PORE_CLASSIFICATION_SANDOVAL2012[2];
  return PORE_CLASSIFICATION_SANDOVAL2012[3];
}

export const RetentionCurveVisualizer: React.FC = () => {
  const [xAxisMode, setXAxisMode] = useState<'pF' | 'bar'>('pF');
  const [suctionBar, setSuctionBar] = useState<number>(0.33);

  const chartData = useMemo(() => {
    const tex = CHARACTERISTIC_CURVE_TEXTURES;
    return CHARACTERISTIC_CURVE_EXAMPLE.map((pt) => ({
      bar: pt.bar,
      pF: pt.pF,
      curso: pt.theta_v_pct,
      arenosa: buildTextureTheta(pt.bar, tex.arenosa.CC_vol_pct, tex.arenosa.PMP_vol_pct, 38),
      franca: buildTextureTheta(pt.bar, tex.franca.CC_vol_pct, tex.franca.PMP_vol_pct, 47),
      franco_arcillosa: buildTextureTheta(
        pt.bar,
        tex.franco_arcillosa.CC_vol_pct,
        tex.franco_arcillosa.PMP_vol_pct,
        49
      ),
      arcillosa: buildTextureTheta(pt.bar, tex.arcillosa.CC_vol_pct, tex.arcillosa.PMP_vol_pct, 53),
    }));
  }, []);

  const pressureConv = useMemo(() => convertPressure(suctionBar, 'bar'), [suctionBar]);
  const { cbar, hPa, pF } = pressureConv.data.all;
  const tensStatus = useMemo(() => classifyTensiometerTension(cbar), [cbar]);
  const poreClass = useMemo(() => getActivePoreClass(hPa), [hPa]);
  const regime = useMemo(() => getWaterRegime(suctionBar), [suctionBar]);
  const cavitates = cbar > 80;

  // Logarithmic slider 0..100 mapped cleanly from 0.01 bar to 15 bar
  const sliderPos = useMemo(() => {
    if (suctionBar <= 0.01) return 0;
    const minL = Math.log10(0.01);
    const maxL = Math.log10(15);
    return Math.round(((Math.log10(suctionBar) - minL) / (maxL - minL)) * 100);
  }, [suctionBar]);

  const handleSliderChange = (pos: number) => {
    if (pos <= 0) {
      setSuctionBar(0);
      return;
    }
    const minL = Math.log10(0.01);
    const maxL = Math.log10(15);
    const val = Math.pow(10, minL + (pos / 100) * (maxL - minL));
    setSuctionBar(Number(val.toFixed(val < 1 ? 2 : 1)));
  };

  return (
    <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agua/15 text-agua dark:bg-sky-500/20 dark:text-sky-300">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Visualizador 2: Curva Característica de Humedad (Ψm vs. θv)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Conectado a <code className="font-mono">unitConverter.ts</code> y{' '}
              <code className="font-mono">waterPotential.ts</code>
            </p>
          </div>
        </div>

        {/* X Axis Toggle */}
        <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setXAxisMode('pF')}
            className={`rounded-lg px-3 py-1 transition ${
              xAxisMode === 'pF'
                ? 'bg-agua text-white dark:bg-sky-600'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            Escala Log (pF)
          </button>
          <button
            type="button"
            onClick={() => setXAxisMode('bar')}
            className={`rounded-lg px-3 py-1 transition ${
              xAxisMode === 'bar'
                ? 'bg-agua text-white dark:bg-sky-600'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            Lineal (bar)
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="h-72 w-full rounded-xl border border-slate-200 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-950/70">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.35} />
            <XAxis
              dataKey={xAxisMode}
              type="number"
              domain={xAxisMode === 'pF' ? [0, 4.3] : [0, 15]}
              tick={{ fontSize: 11 }}
              label={{
                value: xAxisMode === 'pF' ? 'Succión (pF = log₁₀ hPa)' : 'Succión Ψm (bar)',
                position: 'insideBottom',
                offset: -4,
                fontSize: 11,
              }}
            />
            <YAxis
              domain={[0, 56]}
              tick={{ fontSize: 11 }}
              label={{ value: 'θv (%)', angle: -90, position: 'insideLeft', fontSize: 11 }}
            />
            <Tooltip
              formatter={(value: number) => [`${value}%`, 'θv']}
              labelFormatter={(l) => (xAxisMode === 'pF' ? `pF = ${l}` : `Ψm = ${l} bar`)}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <ReferenceLine
              x={xAxisMode === 'pF' ? 2.5 : 0.33}
              stroke="#10b981"
              strokeDasharray="4 4"
              label={{ value: 'CC', position: 'top', fontSize: 10, fill: '#10b981' }}
            />
            <ReferenceLine
              x={xAxisMode === 'pF' ? 4.2 : 15}
              stroke="#f43f5e"
              strokeDasharray="4 4"
              label={{ value: 'PMP', position: 'top', fontSize: 10, fill: '#f43f5e' }}
            />
            <ReferenceLine
              x={xAxisMode === 'pF' ? pF : suctionBar}
              stroke="#0ea5e9"
              strokeWidth={2}
            />
            <Line type="monotone" dataKey="arcillosa" name="Arcillosa" stroke="#7c3aed" strokeWidth={2} dot={{ r: 2 }} />
            <Line type="monotone" dataKey="franco_arcillosa" name="Franco Arcillosa" stroke="#b45309" strokeWidth={2} dot={{ r: 2 }} />
            <Line type="monotone" dataKey="franca" name="Franca" stroke="#15803d" strokeWidth={2.5} dot={{ r: 2 }} />
            <Line type="monotone" dataKey="curso" name="Ejemplo Curso" stroke="#0f4c5c" strokeWidth={2.5} strokeDasharray="5 3" dot={{ r: 3 }} />
            <Line type="monotone" dataKey="arenosa" name="Arenosa" stroke="#d97706" strokeWidth={2} dot={{ r: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Suction Slider + Quick Milestone Buttons */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <Gauge className="h-4 w-4 text-agua dark:text-sky-400" />
            Explorar succión matricial (Ψm):{' '}
            <span className="font-mono text-sm text-agua dark:text-sky-300">
              {suctionBar} bar = {cbar.toFixed(0)} cb = pF {pF.toFixed(2)}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Sat (0)', v: 0 },
              { label: 'PDR (0.06)', v: 0.06 },
              { label: 'CC (0.33)', v: 0.33 },
              { label: 'Límite Tens. (0.8)', v: 0.8 },
              { label: 'Estrés (3.0)', v: 3.0 },
              { label: 'PMP (15)', v: 15 },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => setSuctionBar(b.v)}
                className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-agua dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={sliderPos}
          onChange={(e) => handleSliderChange(Number(e.target.value))}
          className="mt-2.5 w-full accent-agua"
        />
      </div>

      {/* Live Diagnostics Cards */}
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
          <div className="text-[11px] font-bold uppercase text-slate-500">Poros activos (Sandoval 2012)</div>
          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{poreClass.tipo}</div>
          <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Ø {poreClass.diametro_um} µm · {poreClass.tension_hPa} hPa (pF {poreClass.pF})
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
          <div className="text-[11px] font-bold uppercase text-slate-500">Régimen Hídrico (Módulo 0)</div>
          <div className={`mt-1 text-sm font-bold ${regime.colorClass}`}>{regime.label}</div>
          <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            hPa = {hPa.toFixed(0)} · kPa = {cbar.toFixed(1)}
          </div>
        </div>

        <div
          className={`rounded-xl border p-3 ${
            cavitates
              ? 'border-rose-400 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50'
              : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
            <span>Lectura Tensiómetro</span>
            {cavitates && <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />}
          </div>
          <div className="mt-1 font-mono text-sm font-extrabold text-slate-900 dark:text-white">
            {cbar.toFixed(1)} cbar
          </div>
          <div className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
            {cavitates
              ? 'CAVITACIÓN (>80 cb): entra aire a la cápsula; usar sensores FDR/TDR.'
              : tensStatus.band}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RetentionCurveVisualizer;
