import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Droplet, Grid3X3, RotateCcw } from 'lucide-react';
import { BULB_FIELD_TEST_ORANGE, VALIDATION_CASES } from '../../data/referenceTables';
import { calculateWetBulb, evaluateUniformity } from '../../engines/uniformityBulb';

type KarmeliTexture = 'fina' | 'moderada_fina' | 'media' | 'moderada_gruesa' | 'gruesa';

const TEXTURE_LABELS: Record<KarmeliTexture, { label: string; keller: 'pesada' | 'media' | 'ligera' }> = {
  fina: { label: 'Fina (Arcillosa)', keller: 'pesada' },
  moderada_fina: { label: 'Moderadamente fina', keller: 'pesada' },
  media: { label: 'Media (Franca)', keller: 'media' },
  moderada_gruesa: { label: 'Moderadamente gruesa', keller: 'ligera' },
  gruesa: { label: 'Gruesa (Arenosa)', keller: 'ligera' },
};

const COURSE_MATRIX_16 = VALIDATION_CASES.uniformidad_16_subsector.matriz_Lh;

export const WettingBulbAndCUVisualizer: React.FC = () => {
  const [tab, setTab] = useState<'bulb' | 'cu'>('bulb');

  // Wet Bulb state
  const [texture, setTexture] = useState<KarmeliTexture>('media');
  const [qLh, setQLh] = useState<number>(4.0);
  const [sgM, setSgM] = useState<number>(0.75);
  const [prM, setPrM] = useState<number>(0.8);

  const bulbResult = useMemo(
    () =>
      calculateWetBulb({
        karmeliTexture: texture,
        kellerTexture: TEXTURE_LABELS[texture].keller,
        kellerProfile: 'homogeneo',
        q_Lh: qLh,
        rootDepth_m: prM,
        emitterSpacing_Sg_m: sgM,
      }),
    [texture, qLh, prM, sgM]
  );

  // Orange field pit verification reference
  const orangePit = useMemo(
    () =>
      calculateWetBulb({
        rootDepth_m: 1.1,
        fieldPoints: BULB_FIELD_TEST_ORANGE,
      }),
    []
  );

  // 4x4 CU Heatmap state
  const [grid, setGrid] = useState<number[][]>(() => COURSE_MATRIX_16.map((row) => [...row]));

  const cuResult = useMemo(() => evaluateUniformity({ flows_Lh: grid }), [grid]);

  // Identify the 4 lowest cells (lowest 25%) for highlighting
  const lowestIndices = useMemo(() => {
    const flat = grid.flatMap((row, r) => row.map((val, c) => ({ key: `${r}-${c}`, val })));
    flat.sort((a, b) => a.val - b.val);
    return new Set(flat.slice(0, 4).map((x) => x.key));
  }, [grid]);

  const updateCell = (r: number, c: number, raw: string) => {
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0) return;
    setGrid((prev) => prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? num : v)) : row)));
  };

  const loadCourseMatrix = () => {
    setGrid(COURSE_MATRIX_16.map((row) => [...row]));
  };

  const simulateClogged = () => {
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[0][3] = 0.25;
      next[3][2] = 0.35;
      return next;
    });
  };

  // SVG wet bulb geometry
  const dh = bulbResult.data.karmeli_Dh_m ?? 1.0;
  const pxPerM = 120;
  const centerX = 220;
  const dx = (sgM * pxPerM) / 2;
  const x1 = centerX - dx;
  const x2 = centerX + dx;
  const rx = (dh * pxPerM) / 2;
  const ry = Math.min(130, prM * 1.05 * pxPerM * 0.72);
  const surfaceY = 44;
  const minPrY = surfaceY + 0.9 * prM * pxPerM * 0.72;
  const maxPrY = surfaceY + 1.2 * prM * pxPerM * 0.72;
  const overlaps = bulbResult.data.formsContinuousStrip === true;

  return (
    <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agua/15 text-agua dark:bg-sky-500/20 dark:text-sky-300">
            {tab === 'bulb' ? <Droplet className="h-5 w-5" /> : <Grid3X3 className="h-5 w-5" />}
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Visualizador 4: Bulbo Húmedo y Mapa de Uniformidad 4×4 (Unidad II)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Conectado a <code className="font-mono">uniformityBulb.ts</code> (Karmeli–Peri–Todes, Keller, CU/DE/CV%)
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setTab('bulb')}
            className={`rounded-lg px-3 py-1 transition ${
              tab === 'bulb' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            Bulbo Húmedo (Dh)
          </button>
          <button
            type="button"
            onClick={() => setTab('cu')}
            className={`rounded-lg px-3 py-1 transition ${
              tab === 'cu' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            Mapa 4×4 (CU)
          </button>
        </div>
      </div>

      {tab === 'bulb' ? (
        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          {/* SVG Adjacent Wetting Bulbs */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <svg viewBox="0 0 440 235" className="w-full" role="img" aria-label="Diagrama de 2 bulbos húmedos adyacentes">
              {/* Soil background */}
              <rect x="0" y={surfaceY} width="440" height={235 - surfaceY} fill="#d97706" fillOpacity="0.12" />
              {/* Target depth band 0.9*pr .. 1.2*pr */}
              <rect
                x="0"
                y={Math.min(220, minPrY)}
                width="440"
                height={Math.max(4, Math.min(230, maxPrY) - Math.min(220, minPrY))}
                fill="#22c55e"
                fillOpacity="0.18"
              />
              <line x1="0" y1={Math.min(220, minPrY)} x2="440" y2={Math.min(220, minPrY)} stroke="#15803d" strokeDasharray="4 3" strokeWidth="1" />
              <line x1="0" y1={Math.min(230, maxPrY)} x2="440" y2={Math.min(230, maxPrY)} stroke="#15803d" strokeDasharray="4 3" strokeWidth="1" />
              <text x="8" y={Math.min(216, minPrY - 3)} className="fill-emerald-800 text-[9px] font-bold dark:fill-emerald-300">
                Zona objetivo 0.9·pr ({(0.9 * prM).toFixed(2)} m) – 1.2·pr ({(1.2 * prM).toFixed(2)} m)
              </text>

              {/* Wetting bulbs */}
              <ellipse cx={x1} cy={surfaceY + ry * 0.55} rx={rx} ry={ry * 0.65} fill="#0ea5e9" fillOpacity="0.45" stroke="#0284c7" strokeWidth="1.5" />
              <ellipse cx={x2} cy={surfaceY + ry * 0.55} rx={rx} ry={ry * 0.65} fill="#0ea5e9" fillOpacity="0.45" stroke="#0284c7" strokeWidth="1.5" />

              {/* Lateral line & 2 emitters */}
              <line x1="15" y1={surfaceY} x2="425" y2={surfaceY} stroke="#0f172a" strokeWidth="3" />
              <circle cx={x1} cy={surfaceY} r="5" fill="#0f4c5c" stroke="#fff" strokeWidth="1.5" />
              <circle cx={x2} cy={surfaceY} r="5" fill="#0f4c5c" stroke="#fff" strokeWidth="1.5" />

              {/* Sg dimension line */}
              <line x1={x1} y1="22" x2={x2} y2="22" stroke="#0f4c5c" strokeWidth="1.5" />
              <text x={centerX} y="16" textAnchor="middle" className="fill-slate-800 text-[10px] font-bold dark:fill-slate-200">
                Sg = {sgM.toFixed(2)} m
              </text>

              {/* Dh dimension on left bulb */}
              <line x1={x1 - rx} y1={surfaceY + ry * 0.55} x2={x1 + rx} y2={surfaceY + ry * 0.55} stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x={x1} y={surfaceY + ry * 0.55 - 4} textAnchor="middle" className="fill-white text-[10px] font-extrabold">
                Dh = {dh.toFixed(2)} m
              </text>

              {/* Overlap or dry zone callout */}
              {!overlaps && (
                <text x={centerX} y={surfaceY + 42} textAnchor="middle" className="fill-rose-700 text-[10px] font-extrabold dark:fill-rose-300">
                  ZONA SECA
                </text>
              )}
            </svg>
          </div>

          {/* Controls & Live Output */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Textura del suelo (Karmeli–Peri–Todes / Keller)
              </label>
              <select
                value={texture}
                onChange={(e) => setTexture(e.target.value as KarmeliTexture)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
              >
                {Object.entries(TEXTURE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span>Caudal q</span>
                  <span className="font-mono">{qLh.toFixed(1)} L/h</span>
                </div>
                <input type="range" min={1} max={12} step={0.5} value={qLh} onChange={(e) => setQLh(Number(e.target.value))} className="mt-1.5 w-full accent-agua" />
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span>Espac. Sg</span>
                  <span className="font-mono">{sgM.toFixed(2)} m</span>
                </div>
                <input type="range" min={0.2} max={1.8} step={0.05} value={sgM} onChange={(e) => setSgM(Number(e.target.value))} className="mt-1.5 w-full accent-suelo" />
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span>Raíces pr</span>
                  <span className="font-mono">{prM.toFixed(2)} m</span>
                </div>
                <input type="range" min={0.3} max={1.4} step={0.05} value={prM} onChange={(e) => setPrM(Number(e.target.value))} className="mt-1.5 w-full accent-cultivo" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-950">
                <div className="text-[10px] font-bold uppercase text-slate-500">Karmeli Dh</div>
                <div className="mt-0.5 font-mono text-base font-extrabold text-agua dark:text-sky-300">
                  {bulbResult.data.karmeli_Dh_m?.toFixed(2)} m
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-950">
                <div className="text-[10px] font-bold uppercase text-slate-500">Keller (4 L/h)</div>
                <div className="mt-0.5 font-mono text-base font-extrabold text-slate-900 dark:text-white">
                  {bulbResult.data.keller_Dh_m?.toFixed(2)} m
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-950">
                <div className="text-[10px] font-bold uppercase text-slate-500">Traslape</div>
                <div
                  className={`mt-0.5 font-mono text-base font-extrabold ${
                    overlaps ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {bulbResult.data.overlap_pct?.toFixed(1)}%
                </div>
              </div>
            </div>

            <div
              className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                overlaps
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              {overlaps ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <div>
                <strong>{overlaps ? 'Franja húmeda continua:' : 'Bulbos aislados (zona seca intermedia):'}</strong>{' '}
                {overlaps
                  ? `Dh (${dh.toFixed(2)} m) supera Sg (${sgM.toFixed(2)} m) con ${bulbResult.data.overlap_pct?.toFixed(1)}% de traslape.`
                  : `Reduce Sg por debajo de ${dh.toFixed(2)} m si buscas traslape continuo.`}
                {orangePit.data.fieldValidation?.recommendedPoint && (
                  <div className="mt-1 opacity-85">
                    Ref. calicata naranja (pr=1.10 m): V = {orangePit.data.fieldValidation.recommendedPoint.V_L} L (p ={' '}
                    {orangePit.data.fieldValidation.recommendedPoint.p_m} m, Dh ={' '}
                    {orangePit.data.fieldValidation.recommendedPoint.Dh_m} m).
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 4x4 CU Heatmap Tab */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Edita cualquier caudal (L/h) en la grilla 4 laterales × 4 posiciones. Los <strong>4 goteros del 25% más bajo</strong> se resaltan en rojo/ámbar.
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadCourseMatrix}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:border-agua dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Cargar subsector del curso
              </button>
              <button
                type="button"
                onClick={simulateClogged}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Simular 2 goteros tapados
              </button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <table className="w-full border-separate border-spacing-2 text-center text-xs">
                <thead>
                  <tr className="text-slate-500">
                    <th className="text-left font-semibold">Lateral</th>
                    <th>Inicio</th>
                    <th>1/3</th>
                    <th>2/3</th>
                    <th>Final</th>
                  </tr>
                </thead>
                <tbody>
                  {grid.map((row, r) => (
                    <tr key={r}>
                      <td className="text-left font-semibold text-slate-700 dark:text-slate-300">
                        Lat. {r + 1}
                      </td>
                      {row.map((val, c) => {
                        const isLow = lowestIndices.has(`${r}-${c}`);
                        const ratio = cuResult.data.Q_prom_Lh > 0 ? val / cuResult.data.Q_prom_Lh : 1;
                        const cellColor = isLow
                          ? 'border-rose-400 bg-rose-100 text-rose-950 dark:border-rose-700 dark:bg-rose-950/70 dark:text-rose-200'
                          : ratio >= 1.03
                            ? 'border-sky-300 bg-sky-100 text-sky-950 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200'
                            : 'border-emerald-300 bg-emerald-100 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200';
                        return (
                          <td key={c}>
                            <input
                              type="number"
                              step="0.05"
                              min="0"
                              value={val}
                              onChange={(e) => updateCell(r, c, e.target.value)}
                              className={`w-16 rounded-lg border px-2 py-1.5 text-center font-mono text-xs font-bold focus:outline-none focus:ring-2 focus:ring-agua/30 ${cellColor}`}
                              aria-label={`Lateral ${r + 1}, emisor ${c + 1}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
                  <div className="text-[11px] font-bold uppercase text-slate-500">CU (%)</div>
                  <div
                    className={`mt-0.5 font-mono text-2xl font-extrabold ${
                      cuResult.data.CU_pct >= 80
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : cuResult.data.CU_pct >= 70
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {cuResult.data.CU_pct.toFixed(2)}%
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">{cuResult.data.CU_class}</div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
                  <div className="text-[11px] font-bold uppercase text-slate-500">CV (%) / DE</div>
                  <div className="mt-0.5 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                    {cuResult.data.CV_pct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    DE = {cuResult.data.DE.toFixed(3)} L/h
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Q promedio (100%)</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-agua dark:text-sky-300">
                    {cuResult.data.Q_prom_Lh.toFixed(3)} L/h
                  </div>
                </div>

                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-900 dark:bg-rose-950/30">
                  <div className="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-300">Q 25% más bajo</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-rose-900 dark:text-rose-200">
                    {cuResult.data.Q25_Lh.toFixed(3)} L/h
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
                <strong>Recomendación operativa:</strong> {cuResult.recommendations[0]}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WettingBulbAndCUVisualizer;
