import React, { useMemo, useState } from 'react';
import { AlertTriangle, Box, CheckCircle2, Wind } from 'lucide-react';
import { calculateHydrodynamicSample } from '../../engines/soilPhysics';
import { MathFormula } from '../ui/MathFormula';

interface CubePreset {
  id: string;
  label: string;
  theta_g: number;
  Da: number;
  Dp: number;
  note: string;
}

const PRESETS: CubePreset[] = [
  {
    id: 'curso12',
    label: 'Cubo del curso (12 cm a CC)',
    theta_g: 18.65,
    Da: 1.48,
    Dp: 2.65,
    note: 'Mss=2557.44 g, θv=27.6%, P=44.15%, Ea=16.55%',
  },
  {
    id: 'arenoso',
    label: 'Arenoso (curso)',
    theta_g: 5.5,
    Da: 1.65,
    Dp: 2.65,
    note: 'Alta fase sólida (62%), baja retención de agua, gran aireación',
  },
  {
    id: 'franco',
    label: 'Franco (curso)',
    theta_g: 19.5,
    Da: 1.42,
    Dp: 2.65,
    note: 'Equilibrio óptimo entre agua disponible y aireación (>12%)',
  },
  {
    id: 'arcilloso',
    label: 'Arcilloso húmedo (anoxia)',
    theta_g: 36.5,
    Da: 1.26,
    Dp: 2.65,
    note: 'Alta retención de agua pero Ea < 12% → riesgo de asfixia radicular',
  },
];

export const SoilPhaseCubeVisualizer: React.FC = () => {
  const [theta_g, setThetaG] = useState<number>(18.65);
  const [Da, setDa] = useState<number>(1.48);
  const [Dp, setDp] = useState<number>(2.65);

  const sampleResult = useMemo(() => {
    const Vt_cm3 = 1728; // 12 x 12 x 12 cm cube
    const Mss_g = Da * Vt_cm3;
    const Msh_g = Mss_g * (1 + theta_g / 100);
    return calculateHydrodynamicSample({
      Msh_g,
      Mss_g,
      Vt_cm3,
      Dp_g_cm3: Dp,
      Z_cm: 12,
    });
  }, [theta_g, Da, Dp]);

  const { theta_v_pct, porosity_pct, Ea_pct, La_mm } = sampleResult.data;
  const solidsPct = Math.max(0, Math.min(100, 100 - porosity_pct));
  const clampedWaterPct = Math.max(0, Math.min(porosity_pct, theta_v_pct));
  const clampedAirPct = Math.max(0, porosity_pct - clampedWaterPct);
  const isOverSaturated = theta_v_pct > porosity_pct;
  const isAnoxia = Ea_pct < 12;

  // Isometric cube geometry (height = 180px split proportionally bottom-to-top: Solids -> Water -> Air)
  const totalH = 180;
  const hSolids = (solidsPct / 100) * totalH;
  const hWater = (clampedWaterPct / 100) * totalH;
  const hAir = Math.max(0, totalH - hSolids - hWater);

  const baseBottomY = 232;
  const ySolidsTop = baseBottomY - hSolids;
  const yWaterTop = ySolidsTop - hWater;
  const yAirTop = yWaterTop - hAir;

  const drawLayer = (yTop: number, yBot: number, front: string, side: string, topFace: string, showTop: boolean) => {
    if (yBot - yTop < 0.8) return null;
    // Front face x: 50..170, Right face x: 170..235 (offset dx=65, dy=-32)
    return (
      <g>
        <polygon points={`50,${yTop} 170,${yTop} 170,${yBot} 50,${yBot}`} fill={front} />
        <polygon
          points={`170,${yTop} 235,${yTop - 32} 235,${yBot - 32} 170,${yBot}`}
          fill={side}
        />
        {showTop && (
          <polygon
            points={`50,${yTop} 115,${yTop - 32} 235,${yTop - 32} 170,${yTop}`}
            fill={topFace}
          />
        )}
      </g>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-suelo/15 text-suelo dark:bg-amber-500/20 dark:text-amber-300">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Visualizador 1: Cubo Trifásico del Suelo (Unidad III)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Conectado a <code className="font-mono">soilPhysics.ts</code> · Porosidad{' '}
              <MathFormula formula="P=(1-D_a/D_p)\times 100" className="text-xs" />
            </p>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div className="mb-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setThetaG(p.theta_g);
              setDa(p.Da);
              setDp(p.Dp);
            }}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-agua hover:bg-agua/5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-400"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
        {/* Proportional 3D SVG Phase Cube */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <svg viewBox="0 0 295 255" className="h-60 w-full max-w-[295px]" role="img" aria-label="Cubo trifásico del suelo">
            {/* Solids (bottom) */}
            {drawLayer(ySolidsTop, baseBottomY, '#b45309', '#92400e', '#d97706', hWater < 0.8 && hAir < 0.8)}
            {/* Water (middle) */}
            {drawLayer(yWaterTop, ySolidsTop, '#0284c7', '#0369a1', '#38bdf8', hAir < 0.8)}
            {/* Air (top) */}
            {drawLayer(yAirTop, yWaterTop, '#cbd5e1', '#94a3b8', '#e2e8f0', true)}

            {/* Outer cube wireframe */}
            <polygon
              points="50,52 170,52 170,232 50,232"
              fill="none"
              stroke="#0f172a"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            <polygon
              points="170,52 235,20 235,200 170,232"
              fill="none"
              stroke="#0f172a"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            <polygon
              points="50,52 115,20 235,20 170,52"
              fill="none"
              stroke="#0f172a"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />

            {/* Percentage labels */}
            {hAir > 18 && (
              <text x="110" y={(yAirTop + yWaterTop) / 2 + 4} textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                Aire {clampedAirPct.toFixed(1)}%
              </text>
            )}
            {hWater > 18 && (
              <text x="110" y={(yWaterTop + ySolidsTop) / 2 + 4} textAnchor="middle" className="fill-white text-[11px] font-bold">
                Agua {clampedWaterPct.toFixed(1)}%
              </text>
            )}
            {hSolids > 20 && (
              <text x="110" y={(ySolidsTop + baseBottomY) / 2 + 4} textAnchor="middle" className="fill-white text-[11px] font-bold">
                Sólidos {solidsPct.toFixed(1)}%
              </text>
            )}
          </svg>

          <div className="mt-1 flex flex-wrap justify-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-suelo dark:text-amber-400">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#b45309]" /> Sólidos
            </span>
            <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#0284c7]" /> Agua (θv)
            </span>
            <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" /> Aire (Ea)
            </span>
          </div>
        </div>

        {/* Sliders and Live Readouts */}
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Humedad θg (%)</span>
                <span className="font-mono text-agua dark:text-sky-300">{theta_g.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={45}
                step={0.5}
                value={theta_g}
                onChange={(e) => setThetaG(Number(e.target.value))}
                className="mt-2 w-full accent-agua"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Densidad Da (g/cm³)</span>
                <span className="font-mono text-suelo dark:text-amber-300">{Da.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.95}
                max={1.85}
                step={0.01}
                value={Da}
                onChange={(e) => setDa(Number(e.target.value))}
                className="mt-2 w-full accent-suelo"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Densidad Dp (g/cm³)</span>
                <span className="font-mono text-slate-700 dark:text-slate-200">{Dp.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={2.4}
                max={2.8}
                step={0.01}
                value={Dp}
                onChange={(e) => setDp(Number(e.target.value))}
                className="mt-2 w-full accent-slate-600"
              />
            </div>
          </div>

          {/* KPI Readouts */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Humedad θv</div>
              <div className="mt-0.5 font-mono text-xl font-extrabold text-sky-700 dark:text-sky-400">
                {theta_v_pct.toFixed(2)}%
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Porosidad P</div>
              <div className="mt-0.5 font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                {porosity_pct.toFixed(2)}%
              </div>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isAnoxia
                  ? 'border-rose-400 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50'
                  : 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
              }`}
            >
              <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                Espacio Aéreo Ea
              </div>
              <div
                className={`mt-0.5 font-mono text-xl font-extrabold ${
                  isAnoxia ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {Ea_pct.toFixed(2)}%
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Lámina (Z=12cm)</div>
              <div className="mt-0.5 font-mono text-xl font-extrabold text-agua dark:text-sky-300">
                {La_mm?.toFixed(1)} mm
              </div>
            </div>
          </div>

          {/* Anoxia / Oversaturation Alert */}
          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
              isAnoxia
                ? 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                : 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
            }`}
          >
            {isAnoxia ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            <div>
              <div className="flex items-center gap-1.5 font-bold">
                <Wind className="h-3.5 w-3.5" />
                {isOverSaturated
                  ? 'SOBRESATURACIÓN FÍSICA (θv > P): agua libre excede el espacio poroso'
                  : isAnoxia
                    ? 'ALERTA DE ANOXIA RADICULAR (Ea < 12%)'
                    : 'AIREACIÓN RADICULAR ÓPTIMA (Ea ≥ 12%)'}
              </div>
              <p className="mt-0.5">{sampleResult.recommendations[0]}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoilPhaseCubeVisualizer;
