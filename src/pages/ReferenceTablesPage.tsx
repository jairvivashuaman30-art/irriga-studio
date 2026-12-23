import React, { useEffect, useMemo, useState } from 'react';
import { Database, Search } from 'lucide-react';
import {
  ACIDS_NEUTRALIZATION_TABLE,
  APPLICATION_EFFICIENCY_EA_RLAF,
  BORON_SENSITIVITY_CROPS,
  BULB_FIELD_TEST_ORANGE,
  CHARACTERISTIC_CURVE_EXAMPLE,
  CLASS_A_PAN_30DAYS_EXAMPLE,
  CLASS_A_PAN_KP_FAO24,
  CLIMATE_LIMA_LA_MOLINA,
  COMPATIBILITY_MATRIX,
  CROP_SALT_TOLERANCE_FAO29,
  CROPS_KC_AND_P,
  EMITTER_EXPONENTS_PIZARRO1996,
  FAO29_INFILTRATION_MATRIX,
  FAO29_WATER_QUALITY,
  FERTILIZERS_TABLE,
  KARMELI_PERI_TODES_DH,
  KELLER_1978_DH,
  LANGELIER_PHC,
  NUTRIENT_DISTRIBUTION_PCT,
  NUTRIENT_EFFICIENCY_PCT,
  PORE_CLASSIFICATION_SANDOVAL2012,
  SOIL_TEXTURE_HYDRODYNAMICS,
  SUAREZ_CA_CERO,
} from '../data/referenceTables';
import type { ReferenceTableTabId } from '../types/irrigation';

export const TABLE_TABS: Array<{ id: ReferenceTableTabId; label: string; unit: string }> = [
  { id: 'suarez', label: 'Suárez Ca°', unit: 'U1' },
  { id: 'langelier', label: 'Langelier pHc', unit: 'U1' },
  { id: 'fao29', label: 'FAO-29 / USSL', unit: 'U1' },
  { id: 'boro', label: 'Boro Cultivos', unit: 'U1' },
  { id: 'tolerancia', label: 'Tolerancia Salina', unit: 'U2' },
  { id: 'hidrodinamica', label: 'Hidrodinámica & Poros', unit: 'U3' },
  { id: 'tanqueA', label: 'Tanque Clase A Kp', unit: 'U4' },
  { id: 'climaLima', label: 'Clima Lima', unit: 'U4' },
  { id: 'kc_p', label: 'Kc y Umbral p', unit: 'U4' },
  { id: 'ea_rlaf', label: 'Eficiencia Ea RLAF', unit: 'U4' },
  { id: 'emisores', label: 'Emisores & Bulbo', unit: 'U2' },
  { id: 'fertilizantes', label: 'Fertilizantes & Ácidos', unit: 'U4' },
];

export interface ReferenceTablesPageProps {
  initialTab?: ReferenceTableTabId;
  compact?: boolean;
}

export const ReferenceTablesPage: React.FC<ReferenceTablesPageProps> = ({
  initialTab = 'fao29',
  compact = false,
}) => {
  const [activeTab, setActiveTab] = useState<ReferenceTableTabId>(initialTab);
  const [query, setQuery] = useState('');
  const [panCase, setPanCase] = useState<'caso_A_cultivada' | 'caso_B_barbecho'>('caso_A_cultivada');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const q = query.trim().toLowerCase();

  const filteredSalt = useMemo(
    () => CROP_SALT_TOLERANCE_FAO29.filter((r) => !q || r.cultivo.toLowerCase().includes(q)),
    [q]
  );

  const filteredFerts = useMemo(
    () => FERTILIZERS_TABLE.filter((f) => !q || f.nombre.toLowerCase().includes(q) || f.id.includes(q)),
    [q]
  );

  const filteredP = useMemo(
    () => CROPS_KC_AND_P.umbral_p_y_prof_FAO56.filter((c) => !q || c.cultivo.toLowerCase().includes(q)),
    [q]
  );

  const filteredFruits = useMemo(
    () => CROPS_KC_AND_P.frutales_FAO56_curso.filter((c) => !q || c.cultivo.toLowerCase().includes(q)),
    [q]
  );

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-suelo/15 text-suelo dark:bg-amber-500/20 dark:text-amber-300">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Tablas de Referencia del Curso (AG4023)
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                100% de las tablas exactas de <code className="font-mono">data_tablas_exactas.json</code> con correcciones técnicas validadas
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar cultivo o fertilizante..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-agua focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {TABLE_TABS.map((t) => {
          const active = t.id === activeTab;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-agua bg-agua text-white shadow-sm dark:border-sky-400 dark:bg-sky-600'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`rounded px-1 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {t.unit}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table Content Card */}
      <div className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {activeTab === 'suarez' && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {SUAREZ_CA_CERO.descripcion}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Filas: relación HCO₃⁻/Ca²⁺ ({SUAREZ_CA_CERO.hco3_ca_rows.length} valores) · Columnas: CEa en dS/m ({SUAREZ_CA_CERO.ce_cols.length} valores).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <th className="sticky left-0 bg-slate-100 px-2 py-1.5 text-left font-sans font-bold dark:bg-slate-800">
                      HCO₃/Ca \ CEa
                    </th>
                    {SUAREZ_CA_CERO.ce_cols.map((c) => (
                      <th key={c} className="px-2 py-1.5 font-bold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SUAREZ_CA_CERO.hco3_ca_rows.map((rowKey, rIdx) => (
                    <tr key={rowKey} className="border-b border-slate-200/70 hover:bg-sky-50/60 dark:border-slate-800 dark:hover:bg-sky-950/30">
                      <td className="sticky left-0 bg-white px-2 py-1 text-left font-bold text-agua dark:bg-slate-900 dark:text-sky-300">
                        {rowKey}
                      </td>
                      {SUAREZ_CA_CERO.values[rIdx].map((v, cIdx) => (
                        <td key={cIdx} className="px-2 py-1">
                          {v.toFixed(2)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'langelier' && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{LANGELIER_PHC.descripcion}</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-3 py-2 text-left font-sans">Concentración (mEq/L)</th>
                    <th className="px-3 py-2 font-sans">(pK₂ − pKc) [Ca+Mg+Na]</th>
                    <th className="px-3 py-2 font-sans">pCa [Ca]</th>
                    <th className="px-3 py-2 font-sans">p(Alk) [CO₃+HCO₃]</th>
                  </tr>
                </thead>
                <tbody>
                  {LANGELIER_PHC.concentracion_meq_l.map((conc, i) => (
                    <tr key={conc} className="border-b border-slate-200/70 dark:border-slate-800">
                      <td className="px-3 py-1 text-left font-bold text-agua dark:text-sky-300">{conc}</td>
                      <td className="px-3 py-1">{LANGELIER_PHC.pK2_pKc[i].toFixed(1)}</td>
                      <td className="px-3 py-1">{LANGELIER_PHC.pCa[i].toFixed(1)}</td>
                      <td className="px-3 py-1">{LANGELIER_PHC.pAlk[i].toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'fao29' && (
          <div className="space-y-5 text-xs">
            <div>
              <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                Directrices FAO-29 (Ayers & Westcot, 1985) — Infiltración Conjunta (RAS × CEa)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-3 py-2">Rango RAS</th>
                      <th className="px-3 py-2 text-emerald-700 dark:text-emerald-400">Ninguna (CEa dS/m)</th>
                      <th className="px-3 py-2 text-amber-700 dark:text-amber-400">Ligera a moderada</th>
                      <th className="px-3 py-2 text-rose-700 dark:text-rose-400">Severa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FAO29_INFILTRATION_MATRIX.map((b) => (
                      <tr key={`${b.ras_min}-${b.ras_max}`} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="px-3 py-1.5 font-mono font-bold">{b.ras_min} – {b.ras_max}</td>
                        <td className="px-3 py-1.5 font-mono">&gt; {b.ninguna_ce_gt}</td>
                        <td className="px-3 py-1.5 font-mono">{b.moderada_ce_range[0]} – {b.moderada_ce_range[1]}</td>
                        <td className="px-3 py-1.5 font-mono">&lt; {b.severa_ce_lt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <h3 className="mb-2 font-bold">Salinidad, Toxicidad y Varios (FAO-29)</h3>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                  <li><strong>CEa (dS/m):</strong> &lt;0.7 | 0.7–3.0 | &gt;3.0</li>
                  <li><strong>STD (mg/L):</strong> &lt;450 | 450–2000 | &gt;2000</li>
                  <li><strong>Na superficie (RAS):</strong> &lt;3 | 3–9 | &gt;9 (Aspersión: &lt;3 | &gt;3 mEq/L)</li>
                  <li><strong>Cl superficie (mEq/L):</strong> &lt;4 | 4–10 | &gt;10 (Aspersión: &lt;3 | &gt;3)</li>
                  <li><strong>Boro (mg/L):</strong> &lt;0.7 | 0.7–3.0 | &gt;3.0</li>
                  <li><strong>NO₃-N (mg/L):</strong> &lt;5.0 | 5.0–30.0 | &gt;30.0</li>
                  <li><strong>HCO₃⁻ aspersión (mEq/L):</strong> &lt;1.5 | 1.5–8.5 | &gt;8.5 · <strong>pH normal:</strong> 6.5–8.4</li>
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <h3 className="mb-2 font-bold">USSL 1954, Salinidad Potencial (SP) y CSR (Eaton)</h3>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                  <li><strong>USSL C (dS/m):</strong> C1 &lt;0.25 | C2 0.25–0.75 | C3 0.75–2.25 | C4 &gt;2.25</li>
                  <li><strong>USSL S (RAS ref.):</strong> S1 &lt;10 | S2 10–18 | S3 18–26 | S4 &gt;26</li>
                  <li><strong>SP (mEq/L):</strong> Buena {FAO29_WATER_QUALITY.salinidad_potencial_SP_meq_L.buena} | Condicionada {FAO29_WATER_QUALITY.salinidad_potencial_SP_meq_L.condicionada} | No recom. {FAO29_WATER_QUALITY.salinidad_potencial_SP_meq_L.no_recomendable}</li>
                  <li><strong>CSR Eaton (mEq/L):</strong> Ninguno <strong>&lt;0</strong> | Bajo 0–1.25 | Medio 1.25–2.50 | Alto &gt;2.50</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'boro' && (
          <div className="overflow-x-auto">
            <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
              Sensibilidad de Cultivos al Boro en el Agua de Riego (mg/L)
            </h2>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                  <th className="px-3 py-2">Categoría</th>
                  <th className="px-3 py-2">Rango (mg/L)</th>
                  <th className="px-3 py-2">Cultivos de referencia</th>
                </tr>
              </thead>
              <tbody>
                {BORON_SENSITIVITY_CROPS.map((r) => (
                  <tr key={r.categoria} className="border-b border-slate-200 dark:border-slate-800">
                    <td className="px-3 py-2 font-bold">{r.categoria}</td>
                    <td className="px-3 py-2 font-mono">{r.rango_mg_L}</td>
                    <td className="px-3 py-2">{r.cultivos.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'tolerancia' && (
          <div className="overflow-x-auto">
            <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
              Tolerancia de Cultivos a la Salinidad (CEe en dS/m — FAO-29 / Maas & Hoffman)
            </h2>
            <table className="w-full border-collapse text-right font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                  <th className="px-3 py-2 text-left font-sans">Cultivo</th>
                  <th className="px-3 py-2 font-sans">100%</th>
                  <th className="px-3 py-2 font-sans">90%</th>
                  <th className="px-3 py-2 font-sans">75%</th>
                  <th className="px-3 py-2 font-sans">50%</th>
                  <th className="px-3 py-2 font-sans text-agua dark:text-sky-300">0% (max CEe)</th>
                </tr>
              </thead>
              <tbody>
                {filteredSalt.map((r) => (
                  <tr key={r.cultivo} className="border-b border-slate-200 dark:border-slate-800">
                    <td className="px-3 py-1.5 text-left font-sans font-semibold">{r.cultivo}</td>
                    <td className="px-3 py-1.5">{r.CEe_100.toFixed(1)}</td>
                    <td className="px-3 py-1.5">{r.CEe_90.toFixed(1)}</td>
                    <td className="px-3 py-1.5">{r.CEe_75.toFixed(1)}</td>
                    <td className="px-3 py-1.5">{r.CEe_50.toFixed(1)}</td>
                    <td className="px-3 py-1.5 font-bold text-agua dark:text-sky-300">{r.CEe_0_max.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'hidrodinamica' && (
          <div className="space-y-5">
            <div className="overflow-x-auto">
              <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                Constantes Hidrodinámicas Referenciales por Textura + VIb Brouwer (1988)
              </h2>
              <table className="w-full border-collapse text-right font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-2.5 py-2 text-left font-sans">Textura</th>
                    <th className="px-2.5 py-2 font-sans">Poros. (%)</th>
                    <th className="px-2.5 py-2 font-sans">Da (g/cm³)</th>
                    <th className="px-2.5 py-2 font-sans">CC grav (%)</th>
                    <th className="px-2.5 py-2 font-sans">PMP grav (%)</th>
                    <th className="px-2.5 py-2 font-sans">AD (mm/m)</th>
                    <th className="px-2.5 py-2 font-sans">VIb (mm/h)</th>
                  </tr>
                </thead>
                <tbody>
                  {SOIL_TEXTURE_HYDRODYNAMICS.map((r) => (
                    <tr key={r.textura} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="px-2.5 py-1.5 text-left font-sans font-bold">{r.textura}</td>
                      <td className="px-2.5 py-1.5">{r.porosidad_pct} ({r.porosidad_rango[0]}–{r.porosidad_rango[1]})</td>
                      <td className="px-2.5 py-1.5">{r.Da_g_cm3.toFixed(2)}</td>
                      <td className="px-2.5 py-1.5">{r.CC_grav_pct}</td>
                      <td className="px-2.5 py-1.5">{r.PMP_grav_pct}</td>
                      <td className="px-2.5 py-1.5 font-bold">{r.agua_aprovechable_mm_m}</td>
                      <td className="px-2.5 py-1.5">{r.VIb_Brouwer_mm_h}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="overflow-x-auto">
                <h3 className="mb-1.5 text-xs font-bold uppercase text-slate-600 dark:text-slate-400">
                  Clasificación de Poros (Sandoval et al., 2012)
                </h3>
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-2 py-1.5">Tipo</th>
                      <th className="px-2 py-1.5">Ø (µm)</th>
                      <th className="px-2 py-1.5">hPa</th>
                      <th className="px-2 py-1.5">pF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PORE_CLASSIFICATION_SANDOVAL2012.map((p) => (
                      <tr key={p.tipo} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="px-2 py-1 font-semibold">{p.tipo}</td>
                        <td className="px-2 py-1 font-mono">{p.diametro_um}</td>
                        <td className="px-2 py-1 font-mono">{p.tension_hPa}</td>
                        <td className="px-2 py-1 font-mono">{p.pF}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto">
                <h3 className="mb-1.5 text-xs font-bold uppercase text-slate-600 dark:text-slate-400">
                  Curva Característica Ejemplo del Curso
                </h3>
                <table className="w-full border-collapse text-right font-mono text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-2 py-1.5">bar</th>
                      <th className="px-2 py-1.5">hPa</th>
                      <th className="px-2 py-1.5">pF</th>
                      <th className="px-2 py-1.5">θv (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CHARACTERISTIC_CURVE_EXAMPLE.map((c) => (
                      <tr key={c.bar} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="px-2 py-1">{c.bar}</td>
                        <td className="px-2 py-1">{c.hPa}</td>
                        <td className="px-2 py-1">{c.pF.toFixed(1)}</td>
                        <td className="px-2 py-1 font-bold">{c.theta_v_pct.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tanqueA' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Coeficiente Kp del Tanque Evaporímetro Clase A (FAO-24)
              </h2>
              <div className="inline-flex rounded-lg border border-slate-300 p-0.5 text-xs font-semibold dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setPanCase('caso_A_cultivada')}
                  className={`rounded-md px-2.5 py-1 ${panCase === 'caso_A_cultivada' ? 'bg-agua text-white' : ''}`}
                >
                  Caso A (Cultivada)
                </button>
                <button
                  type="button"
                  onClick={() => setPanCase('caso_B_barbecho')}
                  className={`rounded-md px-2.5 py-1 ${panCase === 'caso_B_barbecho' ? 'bg-suelo text-white' : ''}`}
                >
                  Caso B (Barbecho)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-2 py-1.5 text-left font-sans">Viento (m/s)</th>
                    <th className="px-2 py-1.5 font-sans">Dist. (m)</th>
                    <th className="px-2 py-1.5 font-sans">HR &lt;40%</th>
                    <th className="px-2 py-1.5 font-sans">HR 40–70%</th>
                    <th className="px-2 py-1.5 font-sans">HR &gt;70%</th>
                  </tr>
                </thead>
                <tbody>
                  {CLASS_A_PAN_KP_FAO24.viento_clases.flatMap((vc) =>
                    (['1', '10', '100', '1000'] as const).map((dist, dIdx) => {
                      const vals = CLASS_A_PAN_KP_FAO24[panCase][vc][dist];
                      return (
                        <tr key={`${vc}-${dist}`} className="border-b border-slate-200 dark:border-slate-800">
                          <td className="px-2 py-1 text-left font-sans font-semibold">{dIdx === 0 ? vc : ''}</td>
                          <td className="px-2 py-1">{dist}</td>
                          <td className="px-2 py-1">{vals[0].toFixed(2)}</td>
                          <td className="px-2 py-1 font-bold">{vals[1].toFixed(2)}</td>
                          <td className="px-2 py-1">{vals[2].toFixed(2)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              Dataset de lecturas incluido: {CLASS_A_PAN_30DAYS_EXAMPLE.length} días completos (con reposiciones a 205 mm y lluvia de 21 mm el día 13).
            </p>
          </div>
        )}

        {activeTab === 'climaLima' && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Clima Lima — Estación La Molina ({CLIMATE_LIMA_LA_MOLINA.latitud}, {CLIMATE_LIMA_LA_MOLINA.longitud}, {CLIMATE_LIMA_LA_MOLINA.altitud_msnm} msnm)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-3 py-2 text-left font-sans">Mes</th>
                    <th className="px-3 py-2 font-sans">Tmax (°C)</th>
                    <th className="px-3 py-2 font-sans">Tmin (°C)</th>
                    <th className="px-3 py-2 font-sans">HR (%)</th>
                    <th className="px-3 py-2 font-sans text-agua dark:text-sky-300">ET₀ (mm/d)</th>
                  </tr>
                </thead>
                <tbody>
                  {CLIMATE_LIMA_LA_MOLINA.meses.map((m) => (
                    <tr key={m.mes} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="px-3 py-1.5 text-left font-sans font-bold">{m.mes}</td>
                      <td className="px-3 py-1.5">{m.Tmax.toFixed(1)}</td>
                      <td className="px-3 py-1.5">{m.Tmin.toFixed(1)}</td>
                      <td className="px-3 py-1.5">{m.HR}</td>
                      <td className="px-3 py-1.5 font-bold text-agua dark:text-sky-300">{m.ETo.toFixed(2)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold dark:bg-slate-800">
                    <td className="px-3 py-1.5 text-left font-sans">Media Anual</td>
                    <td className="px-3 py-1.5">{CLIMATE_LIMA_LA_MOLINA.media_anual.Tmax}</td>
                    <td className="px-3 py-1.5">{CLIMATE_LIMA_LA_MOLINA.media_anual.Tmin}</td>
                    <td className="px-3 py-1.5">{CLIMATE_LIMA_LA_MOLINA.media_anual.HR}</td>
                    <td className="px-3 py-1.5">{CLIMATE_LIMA_LA_MOLINA.media_anual.ETo}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'kc_p' && (
          <div className="space-y-5">
            <div className="overflow-x-auto">
              <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                Umbral de Agotamiento (p) y Profundidad Radicular (FAO-56)
              </h2>
              <table className="w-full border-collapse text-right font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-3 py-1.5 text-left font-sans">Cultivo</th>
                    <th className="px-3 py-1.5 font-sans">Prof. Raíces (m)</th>
                    <th className="px-3 py-1.5 font-sans">Umbral p</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredP.map((c) => (
                    <tr key={c.cultivo} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="px-3 py-1 text-left font-sans font-semibold">{c.cultivo}</td>
                      <td className="px-3 py-1">{c.prof_m[0]} – {c.prof_m[1]}</td>
                      <td className="px-3 py-1 font-bold">
                        {'p' in c && c.p !== undefined
                          ? c.p.toFixed(2)
                          : `clase ${c.p_clase_ej} / FAO ${c.p_fao56}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto">
              <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                Kc de Frutales (FAO-56) y Maíz Morado Lima
              </h3>
              <table className="w-full border-collapse text-right font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-3 py-1.5 text-left font-sans">Cultivo</th>
                    <th className="px-3 py-1.5 font-sans">Kc ini</th>
                    <th className="px-3 py-1.5 font-sans">Kc med</th>
                    <th className="px-3 py-1.5 font-sans">Kc fin</th>
                    <th className="px-3 py-1.5 font-sans">h (m)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFruits.map((f) => (
                    <tr key={f.cultivo} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="px-3 py-1 text-left font-sans font-semibold">{f.cultivo}</td>
                      <td className="px-3 py-1">{f.Kc_ini.toFixed(2)}</td>
                      <td className="px-3 py-1 font-bold">{f.Kc_med.toFixed(2)}</td>
                      <td className="px-3 py-1">{f.Kc_fin.toFixed(2)}</td>
                      <td className="px-3 py-1">{f.h_m}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'ea_rlaf' && (
          <div className="grid gap-4 md:grid-cols-2">
            {(['clima_arido', 'clima_humedo'] as const).map((clim) => (
              <div key={clim} className="overflow-x-auto rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                  Eficiencia de Aplicación Ea (RLAF) — {clim === 'clima_arido' ? 'Clima Árido' : 'Clima Húmedo'}
                </h2>
                <table className="w-full border-collapse text-right font-mono text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-2 py-1.5 text-left font-sans">Prof. raíces (m)</th>
                      <th className="px-2 py-1.5 font-sans">Grava</th>
                      <th className="px-2 py-1.5 font-sans">Arenosa</th>
                      <th className="px-2 py-1.5 font-sans">Media</th>
                      <th className="px-2 py-1.5 font-sans">Fina</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['<0.75', '0.75-1.50', '>1.50'] as const).map((band) => {
                      const r = APPLICATION_EFFICIENCY_EA_RLAF[clim][band];
                      return (
                        <tr key={band} className="border-b border-slate-200 dark:border-slate-800">
                          <td className="px-2 py-1.5 text-left font-bold">{band}</td>
                          <td className="px-2 py-1.5">{r.grava.toFixed(2)}</td>
                          <td className="px-2 py-1.5">{r.arenosa.toFixed(2)}</td>
                          <td className="px-2 py-1.5">{r.media.toFixed(2)}</td>
                          <td className="px-2 py-1.5">{r.fina.toFixed(2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'emisores' && (
          <div className="space-y-5 text-xs">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="overflow-x-auto">
                <h2 className="mb-2 text-sm font-bold">Exponente x de Emisores (Pizarro, 1996)</h2>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-100 text-left dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-2 py-1.5">Tipo de Emisor</th>
                      <th className="px-2 py-1.5 text-right">Rango x</th>
                    </tr>
                  </thead>
                  <tbody>
                    {EMITTER_EXPONENTS_PIZARRO1996.map((e) => (
                      <tr key={e.emisor} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="px-2 py-1.5 font-semibold">{e.emisor}</td>
                        <td className="px-2 py-1.5 text-right font-mono">
                          {e.x_min === e.x_max ? e.x_min.toFixed(2) : `${e.x_min.toFixed(2)} – ${e.x_max.toFixed(2)}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto">
                <h2 className="mb-2 text-sm font-bold">Keller (1978) — Dh (m) [4 L/h, Z=0.8 m] & Karmeli</h2>
                <table className="mb-3 w-full border-collapse text-right font-mono">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-2 py-1 text-left font-sans">Textura</th>
                      <th className="px-2 py-1 font-sans">Homogéneo</th>
                      <th className="px-2 py-1 font-sans">Estratificado</th>
                      <th className="px-2 py-1 font-sans">En capas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['ligera', 'media', 'pesada'] as const).map((t) => (
                      <tr key={t} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="px-2 py-1 text-left font-sans font-bold capitalize">{t}</td>
                        <td className="px-2 py-1">{KELLER_1978_DH[t].homogeneo.toFixed(2)}</td>
                        <td className="px-2 py-1">{KELLER_1978_DH[t].estratificado.toFixed(2)}</td>
                        <td className="px-2 py-1">{KELLER_1978_DH[t].en_capas.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="text-[11px] text-slate-600 dark:text-slate-400">
                  <strong>Karmeli–Peri–Todes (d = a + b·q):</strong>{' '}
                  {Object.entries(KARMELI_PERI_TODES_DH)
                    .map(([k, v]) => `${k}: ${v.a}+${v.b}q`)
                    .join(' | ')}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <h3 className="mb-1.5 text-xs font-bold uppercase text-slate-600 dark:text-slate-400">
                Prueba de Campo Calicata — Naranja (pr = 1.10 m)
              </h3>
              <div className="flex flex-wrap gap-2">
                {BULB_FIELD_TEST_ORANGE.map((pt) => {
                  const ok = pt.p_m > 0.99 && pt.p_m < 1.32;
                  return (
                    <div
                      key={pt.V_L}
                      className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] ${
                        ok
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                      }`}
                    >
                      <strong>{pt.V_L} L:</strong> Dh={pt.Dh_m}m, p={pt.p_m}m
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'fertilizantes' && (
          <div className="space-y-5 text-xs">
            <div className="overflow-x-auto">
              <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                Fertilizantes Solubles Validados (Solubilidad g/L, Índice Salino, Reacción y Tanque)
              </h2>
              <table className="w-full border-collapse text-right font-mono">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <th className="px-2 py-1.5 text-left font-sans">Fertilizante</th>
                    <th className="px-2 py-1.5 font-sans">N-P-K</th>
                    <th className="px-2 py-1.5 font-sans">0°C</th>
                    <th className="px-2 py-1.5 font-sans">20°C</th>
                    <th className="px-2 py-1.5 font-sans">30°C</th>
                    <th className="px-2 py-1.5 font-sans">I. Salino</th>
                    <th className="px-2 py-1.5 text-left font-sans">Reacción Suelo</th>
                    <th className="px-2 py-1.5 font-sans">Tanque</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFerts.map((f) => (
                    <tr key={f.id} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="px-2 py-1.5 text-left font-sans font-bold">{f.nombre}</td>
                      <td className="px-2 py-1.5">{f.N}-{f.P2O5}-{f.K2O}</td>
                      <td className="px-2 py-1.5">{f.sol_g_L['0C'] ?? '—'}</td>
                      <td className="px-2 py-1.5 font-bold">{f.sol_g_L['20C'] ?? '—'}</td>
                      <td className="px-2 py-1.5">{f.sol_g_L['30C'] ?? '—'}</td>
                      <td className="px-2 py-1.5">{f.indice_salino}</td>
                      <td className="px-2 py-1.5 text-left font-sans">{f.reaccion_suelo}</td>
                      <td className="px-2 py-1.5 font-bold text-agua dark:text-sky-300">{f.tanque}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="overflow-x-auto">
                <h3 className="mb-1.5 font-bold">Ácidos para Neutralización de Bicarbonatos</h3>
                <table className="w-full border-collapse text-right font-mono">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-2 py-1 text-left font-sans">Ácido</th>
                      <th className="px-2 py-1 font-sans">PE real</th>
                      <th className="px-2 py-1 font-sans">ρ (kg/L)</th>
                      <th className="px-2 py-1 font-sans">Pureza %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ACIDS_NEUTRALIZATION_TABLE.map((a) => (
                      <tr key={a.id} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="px-2 py-1 text-left font-sans font-semibold">{a.nombre}</td>
                        <td className="px-2 py-1 font-bold text-agua dark:text-sky-300">{a.PE_real_mg_mEq}</td>
                        <td className="px-2 py-1">{a.densidad_tipica_kg_L}</td>
                        <td className="px-2 py-1">{a.pureza_tipica_pct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/40">
                <h3 className="font-bold">Eficiencia Nutricional & Regla de Compatibilidad</h3>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{COMPATIBILITY_MATRIX.regla}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {NUTRIENT_EFFICIENCY_PCT.map((n) => (
                    <span key={n.nutriente} className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold dark:bg-slate-900">
                      {n.nutriente}: {n.tradicional[0]}–{n.tradicional[1]}% → <strong>{n.fertirriego[0]}–{n.fertirriego[1]}%</strong>
                    </span>
                  ))}
                </div>
                <div className="mt-2 text-[11px] text-slate-500">
                  Curvas de distribución disponibles: {Object.keys(NUTRIENT_DISTRIBUTION_PCT).join(', ')}.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReferenceTablesPage;
