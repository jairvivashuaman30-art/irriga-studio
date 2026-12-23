import React, { useMemo, useState } from 'react';
import { Droplets, Info } from 'lucide-react';
import { VALIDATION_CASES } from '../../data/referenceTables';
import { evaluateWaterQuality } from '../../engines/waterQuality';
import type { StatusLevel } from '../../types/irrigation';

interface WaterPreset {
  id: string;
  label: string;
  ce: number;
  ras: number;
  note: string;
}

const PRESETS: WaterPreset[] = [
  {
    id: 'pozo',
    label: 'Agua de Pozo (Curso U1)',
    ce: VALIDATION_CASES.agua_pozo_unidad1.inputs.CE,
    ras: VALIDATION_CASES.agua_pozo_unidad1.expected.RAS,
    note: 'CE=3.80, RAS=6.27 → Salinidad severa, pero infiltración NINGUNA por efecto floculante.',
  },
  {
    id: 'canal',
    label: 'Agua Superficial Canal',
    ce: VALIDATION_CASES.mezcla_aguas_maiz.agua1_superficial.CE,
    ras: 0.44,
    note: 'CE=0.35, RAS=0.44 → Baja salinidad, pero moderada infiltración si es muy pura (<0.7).',
  },
  {
    id: 'mezcla',
    label: 'Mezcla 63/37 Maíz',
    ce: 1.67,
    ras: 8.55,
    note: 'CE=1.67, RAS=8.55 → En zona ligera-moderada de infiltración y manejable para maíz.',
  },
  {
    id: 'pura_sodica',
    label: 'Agua Diluida Sódica',
    ce: 0.3,
    ras: 10,
    note: 'CE=0.30, RAS=10 → Severa pérdida de infiltración por ausencia de sales floculantes.',
  },
];

function badgeClass(s: StatusLevel): string {
  if (s === 'optimo')
    return 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
  if (s === 'alerta')
    return 'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  return 'bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
}

export const WaterQualityDiagramVisualizer: React.FC = () => {
  const [ce, setCe] = useState<number>(3.8);
  const [ras, setRas] = useState<number>(6.27);
  const [mode, setMode] = useState<'fao29' | 'ussl'>('fao29');

  // Synthesize consistent ion profile for exact (CE, RAS) to feed real waterQuality engine
  const evaluation = useMemo(() => {
    const Ca = 4;
    const Mg = 4;
    const Na = ras * Math.sqrt((Ca + Mg) / 2); // Exact RAS match
    const totalCat = Ca + Mg + Na;
    return evaluateWaterQuality({
      pH: 7.4,
      CE: ce,
      Ca,
      Mg,
      K: 0.1,
      Na,
      NO3: 0,
      CO3: 0,
      HCO3: Math.min(4, totalCat * 0.25),
      SO4: Math.min(3, totalCat * 0.25),
      Cl: Math.max(0.5, totalCat * 0.5),
      B: 0.3,
    });
  }, [ce, ras]);

  // SVG coordinate helpers: width=440, height=260, plot x: 52..420, y: 20..220
  const plotL = 52;
  const plotR = 420;
  const plotT = 20;
  const plotB = 220;
  const plotW = plotR - plotL;
  const plotH = plotB - plotT;

  const mapX = (ceVal: number) => plotL + (Math.min(6, Math.max(0, ceVal)) / 6) * plotW;
  const mapY = (rasVal: number) => plotB - (Math.min(30, Math.max(0, rasVal)) / 30) * plotH;

  // FAO-29 Infiltration boundary curves (CE vs RAS): upward-right slope (more CE needed at higher RAS)
  const faoSeverePoly = [
    `${mapX(0)},${mapY(0)}`,
    `${mapX(0.2)},${mapY(0)}`,
    `${mapX(0.2)},${mapY(3)}`,
    `${mapX(0.3)},${mapY(6)}`,
    `${mapX(0.5)},${mapY(12)}`,
    `${mapX(1.3)},${mapY(20)}`,
    `${mapX(2.9)},${mapY(30)}`,
    `${mapX(0)},${mapY(30)}`,
  ].join(' ');

  const faoModeratePoly = [
    `${mapX(0.2)},${mapY(0)}`,
    `${mapX(0.7)},${mapY(0)}`,
    `${mapX(0.7)},${mapY(3)}`,
    `${mapX(1.2)},${mapY(6)}`,
    `${mapX(1.9)},${mapY(12)}`,
    `${mapX(2.9)},${mapY(20)}`,
    `${mapX(5.0)},${mapY(30)}`,
    `${mapX(2.9)},${mapY(30)}`,
    `${mapX(1.3)},${mapY(20)}`,
    `${mapX(0.5)},${mapY(12)}`,
    `${mapX(0.3)},${mapY(6)}`,
    `${mapX(0.2)},${mapY(3)}`,
  ].join(' ');

  const faoNonePoly = [
    `${mapX(0.7)},${mapY(0)}`,
    `${mapX(6)},${mapY(0)}`,
    `${mapX(6)},${mapY(30)}`,
    `${mapX(5.0)},${mapY(30)}`,
    `${mapX(2.9)},${mapY(20)}`,
    `${mapX(1.9)},${mapY(12)}`,
    `${mapX(1.2)},${mapY(6)}`,
    `${mapX(0.7)},${mapY(3)}`,
  ].join(' ');

  const ptX = mapX(ce);
  const ptY = mapY(ras);

  return (
    <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agua/15 text-agua dark:bg-sky-500/20 dark:text-sky-300">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Visualizador 3: Calidad de Agua — FAO-29 vs. USSL 1954
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Conectado a <code className="font-mono">waterQuality.ts</code> · Contrasta el efecto floculante de las sales
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMode('fao29')}
            className={`rounded-lg px-3 py-1 transition ${
              mode === 'fao29' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            FAO-29 Infiltración
          </button>
          <button
            type="button"
            onClick={() => setMode('ussl')}
            className={`rounded-lg px-3 py-1 transition ${
              mode === 'ussl' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            USSL 1954 (C–S)
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="mb-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setCe(p.ce);
              setRas(p.ras);
            }}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-agua dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* Interactive SVG Diagram */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <svg viewBox="0 0 440 258" className="w-full" role="img" aria-label="Diagrama FAO-29 y USSL">
            {mode === 'fao29' ? (
              <g>
                <polygon points={faoSeverePoly} fill="#f43f5e" fillOpacity="0.28" />
                <polygon points={faoModeratePoly} fill="#f59e0b" fillOpacity="0.28" />
                <polygon points={faoNonePoly} fill="#10b981" fillOpacity="0.24" />
                <text x={mapX(0.42)} y={mapY(24)} className="fill-rose-800 text-[10px] font-bold dark:fill-rose-300">
                  Severa
                </text>
                <text x={mapX(1.6)} y={mapY(19)} className="fill-amber-900 text-[10px] font-bold dark:fill-amber-300">
                  Ligera–Mod.
                </text>
                <text x={mapX(4.1)} y={mapY(8)} className="fill-emerald-900 text-[11px] font-bold dark:fill-emerald-300">
                  Sin reducción de
                </text>
                <text x={mapX(4.1)} y={mapY(5)} className="fill-emerald-900 text-[11px] font-bold dark:fill-emerald-300">
                  infiltración
                </text>
              </g>
            ) : (
              <g>
                {/* USSL C1-C4 vertical strips */}
                <rect x={mapX(0)} y={plotT} width={mapX(0.25) - mapX(0)} height={plotH} fill="#10b981" fillOpacity="0.2" />
                <rect x={mapX(0.25)} y={plotT} width={mapX(0.75) - mapX(0.25)} height={plotH} fill="#0ea5e9" fillOpacity="0.18" />
                <rect x={mapX(0.75)} y={plotT} width={mapX(2.25) - mapX(0.75)} height={plotH} fill="#f59e0b" fillOpacity="0.2" />
                <rect x={mapX(2.25)} y={plotT} width={mapX(6) - mapX(2.25)} height={plotH} fill="#f43f5e" fillOpacity="0.2" />

                {/* Reference S1-S4 bands + illustrative downward Richards slope */}
                {[10, 18, 26].map((sVal, idx) => (
                  <g key={sVal}>
                    <line
                      x1={plotL}
                      y1={mapY(sVal)}
                      x2={plotR}
                      y2={mapY(Math.max(2, sVal - 6))}
                      stroke="#64748b"
                      strokeDasharray="4 3"
                      strokeWidth="1.2"
                    />
                    <text x={plotR - 24} y={mapY(Math.max(3, sVal - 5)) - 3} className="fill-slate-700 text-[10px] font-bold dark:fill-slate-300">
                      S{idx + 1}/S{idx + 2}
                    </text>
                  </g>
                ))}
                <text x={mapX(0.12)} y={plotT + 14} textAnchor="middle" className="fill-slate-800 text-[9px] font-bold dark:fill-slate-200">C1</text>
                <text x={mapX(0.5)} y={plotT + 14} textAnchor="middle" className="fill-slate-800 text-[10px] font-bold dark:fill-slate-200">C2</text>
                <text x={mapX(1.5)} y={plotT + 14} textAnchor="middle" className="fill-slate-800 text-[10px] font-bold dark:fill-slate-200">C3</text>
                <text x={mapX(4.1)} y={plotT + 14} textAnchor="middle" className="fill-slate-800 text-[11px] font-bold dark:fill-slate-200">C4</text>
              </g>
            )}

            {/* Axes */}
            <line x1={plotL} y1={plotB} x2={plotR} y2={plotB} stroke="#475569" strokeWidth="1.5" />
            <line x1={plotL} y1={plotT} x2={plotL} y2={plotB} stroke="#475569" strokeWidth="1.5" />

            {/* Ticks X (CEa) */}
            {[0, 1, 2, 3, 4, 5, 6].map((v) => (
              <g key={v}>
                <line x1={mapX(v)} y1={plotB} x2={mapX(v)} y2={plotB + 4} stroke="#475569" />
                <text x={mapX(v)} y={plotB + 16} textAnchor="middle" className="fill-slate-600 text-[10px] dark:fill-slate-400">
                  {v}
                </text>
              </g>
            ))}
            {/* Ticks Y (RAS) */}
            {[0, 6, 12, 18, 24, 30].map((v) => (
              <g key={v}>
                <line x1={plotL - 4} y1={mapY(v)} x2={plotL} y2={mapY(v)} stroke="#475569" />
                <text x={plotL - 8} y={mapY(v) + 3} textAnchor="end" className="fill-slate-600 text-[10px] dark:fill-slate-400">
                  {v}
                </text>
              </g>
            ))}

            <text x={(plotL + plotR) / 2} y={252} textAnchor="middle" className="fill-slate-700 text-[11px] font-semibold dark:fill-slate-300">
              Conductividad Eléctrica CEa (dS/m)
            </text>
            <text
              x={16}
              y={(plotT + plotB) / 2}
              textAnchor="middle"
              transform={`rotate(-90 16 ${(plotT + plotB) / 2})`}
              className="fill-slate-700 text-[11px] font-semibold dark:fill-slate-300"
            >
              RAS / RAS°
            </text>

            {/* Active sample marker */}
            <circle cx={ptX} cy={ptY} r="7" fill="#0f4c5c" stroke="#ffffff" strokeWidth="2.5" />
            <circle cx={ptX} cy={ptY} r="12" fill="none" stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
        </div>

        {/* Sliders & Live Engine Diagnosis */}
        <div className="space-y-3.5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
            <div className="flex justify-between text-xs font-semibold">
              <span>Salinidad CEa (dS/m)</span>
              <span className="font-mono text-agua dark:text-sky-300">{ce.toFixed(2)} dS/m</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={6.0}
              step={0.05}
              value={ce}
              onChange={(e) => setCe(Number(e.target.value))}
              className="mt-2 w-full accent-agua"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
            <div className="flex justify-between text-xs font-semibold">
              <span>Sodicidad RAS</span>
              <span className="font-mono text-suelo dark:text-amber-300">{ras.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={0.25}
              value={ras}
              onChange={(e) => setRas(Number(e.target.value))}
              className="mt-2 w-full accent-suelo"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className={`rounded-xl border p-2.5 text-xs ${badgeClass(evaluation.data.fao29.infiltracion.status)}`}>
              <div className="font-bold uppercase tracking-wide opacity-80">FAO-29 Infiltración</div>
              <div className="mt-0.5 text-sm font-extrabold">
                {evaluation.data.fao29.infiltracion.restriction}
              </div>
            </div>
            <div className={`rounded-xl border p-2.5 text-xs ${badgeClass(evaluation.data.fao29.salinidad.status)}`}>
              <div className="font-bold uppercase tracking-wide opacity-80">FAO-29 Salinidad</div>
              <div className="mt-0.5 text-sm font-extrabold">
                {evaluation.data.fao29.salinidad.restriction}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-600 dark:text-slate-400">Clase USSL (1954):</span>
              <span className="rounded-md bg-agua/10 px-2 py-0.5 font-mono font-bold text-agua dark:bg-sky-950 dark:text-sky-300">
                {evaluation.data.ussl.code}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="font-semibold text-slate-600 dark:text-slate-400">Potencial osmótico Ψo:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {evaluation.data.psi_o_bar.toFixed(2)} bar
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-950 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <p>
              <strong>Efecto floculante de las sales:</strong> en FAO-29 las fronteras suben hacia la derecha porque a mayor CEa las sales floculan las arcillas y reducen el riesgo de sellado, exactamente al revés de la pendiente descendente del diagrama USSL 1954.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WaterQualityDiagramVisualizer;
