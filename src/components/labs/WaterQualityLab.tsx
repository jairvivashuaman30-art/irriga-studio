import React, { useMemo, useState } from 'react';
import { VALIDATION_CASES } from '../../data/referenceTables';
import { evaluateWaterQuality } from '../../engines/waterQuality';
import type { IrrigationMethod, ReferenceTableTabId } from '../../types/irrigation';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

export interface LabComponentProps {
  onOpenTable: (tab: ReferenceTableTabId) => void;
}

export const WaterQualityLab: React.FC<LabComponentProps> = ({ onOpenTable }) => {
  const pozo = VALIDATION_CASES.agua_pozo_unidad1.inputs;
  const [pH, setPH] = useState(pozo.pH);
  const [CE, setCE] = useState(pozo.CE);
  const [Ca, setCa] = useState(pozo.Ca);
  const [Mg, setMg] = useState(pozo.Mg);
  const [K, setK] = useState(pozo.K);
  const [Na, setNa] = useState(pozo.Na);
  const [NO3, setNO3] = useState(pozo.NO3);
  const [CO3, setCO3] = useState(pozo.CO3);
  const [HCO3, setHCO3] = useState(pozo.HCO3);
  const [SO4, setSO4] = useState(pozo.SO4);
  const [Cl, setCl] = useState(pozo.Cl);
  const [B, setB] = useState(pozo.B);
  const [laminaMm, setLaminaMm] = useState(500);
  const [psiMBar, setPsiMBar] = useState(-0.33);
  const [method, setMethod] = useState<IrrigationMethod>('superficie');

  const applyWater = (w: typeof pozo & { lamina?: number }) => {
    setPH(w.pH);
    setCE(w.CE);
    setCa(w.Ca);
    setMg(w.Mg);
    setK(w.K);
    setNa(w.Na);
    setNO3(w.NO3);
    setCO3(w.CO3);
    setHCO3(w.HCO3);
    setSO4(w.SO4);
    setCl(w.Cl);
    setB(w.B);
    if (w.lamina !== undefined) setLaminaMm(w.lamina);
  };

  const canal = VALIDATION_CASES.mezcla_aguas_maiz.agua1_superficial;
  const sub = VALIDATION_CASES.mezcla_aguas_maiz.agua2_subterranea;

  const result = useMemo(
    () =>
      evaluateWaterQuality({
        pH,
        CE: Math.max(0.01, CE),
        Ca: Math.max(0, Ca),
        Mg: Math.max(0, Mg),
        K: Math.max(0, K),
        Na: Math.max(0, Na),
        NO3: Math.max(0, NO3),
        CO3: Math.max(0, CO3),
        HCO3: Math.max(0, HCO3),
        SO4: Math.max(0, SO4),
        Cl: Math.max(0, Cl),
        B: Math.max(0, B),
        lamina_mm: Math.max(0, laminaMm),
        psi_m_bar: psiMBar,
        irrigationMethod: method,
      }),
    [pH, CE, Ca, Mg, K, Na, NO3, CO3, HCO3, SO4, Cl, B, laminaMm, psiMBar, method]
  );

  const d = result.data;

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <PresetBar
          presets={[
            {
              label: 'Agua de pozo curso (CE 3.80)',
              onClick: () => applyWater({ ...pozo, lamina: 500 }),
            },
            {
              label: 'Agua superficial canal (CE 0.35)',
              onClick: () => applyWater({ ...canal, pH: 7.4, lamina: 500 }),
            },
            {
              label: 'Agua salino-sódica severa (CE 3.90)',
              onClick: () => applyWater({ ...sub, pH: 8.1, lamina: 800 }),
            },
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <SafeNumberField label="pH" value={pH} onChange={setPH} step={0.05} min={3} max={11} tableTab="fao29" onOpenTable={onOpenTable} />
          <SafeNumberField label="CEa" value={CE} onChange={setCE} unit="dS/m" step={0.05} min={0.01} tableTab="fao29" onOpenTable={onOpenTable} />
          <SafeNumberField label="Boro (B)" value={B} onChange={setB} unit="mg/L" step={0.05} min={0} tableTab="boro" onOpenTable={onOpenTable} />
          <SafeNumberField label="Lámina riego" value={laminaMm} onChange={setLaminaMm} unit="mm" step={50} min={0} />
          <SafeNumberField label="Ψm (CC=-0.33)" value={psiMBar} onChange={setPsiMBar} unit="bar" step={0.05} max={0} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40">
            <div className="mb-2 text-xs font-extrabold uppercase text-agua dark:text-sky-300">
              Cationes (mEq/L) — Σcat = {d.sumaCationes.toFixed(2)}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <SafeNumberField label="Ca²⁺" value={Ca} onChange={setCa} min={0} />
              <SafeNumberField label="Mg²⁺" value={Mg} onChange={setMg} min={0} />
              <SafeNumberField label="K⁺" value={K} onChange={setK} min={0} />
              <SafeNumberField label="Na⁺" value={Na} onChange={setNa} min={0} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40">
            <div className="mb-2 text-xs font-extrabold uppercase text-suelo dark:text-amber-300">
              Aniones (mEq/L) — Σan = {d.sumaAniones.toFixed(2)}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <SafeNumberField label="NO₃⁻" value={NO3} onChange={setNO3} min={0} />
              <SafeNumberField label="CO₃²⁻" value={CO3} onChange={setCO3} min={0} />
              <SafeNumberField label="HCO₃⁻" value={HCO3} onChange={setHCO3} min={0} tableTab="suarez" onOpenTable={onOpenTable} />
              <SafeNumberField label="SO₄²⁻" value={SO4} onChange={setSO4} min={0} />
              <SafeNumberField label="Cl⁻" value={Cl} onChange={setCl} min={0} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-600 dark:text-slate-400">Método de evaluación toxicidad:</span>
          {(['superficie', 'aspersion', 'goteo'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              className={`rounded-lg border px-3 py-1 font-bold capitalize ${
                method === m
                  ? 'border-agua bg-agua text-white dark:bg-sky-600'
                  : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <LabResultShell
        title={`Análisis Integral de Calidad de Agua — Clase USSL ${d.ussl.code}`}
        status={result.status}
        kpis={[
          { label: 'Balance Iónico', value: `${d.balanceErrorPct}%`, sublabel: `Σcat ${d.sumaCationes} / Σan ${d.sumaAniones}`, status: d.balanceConfiable ? 'optimo' : 'alerta' },
          { label: 'STD / Ψo / Ψt', value: `${d.STD_mg_L} ppm`, sublabel: `Ψo=${d.psi_o_bar} | Ψt=${d.psi_t_bar} bar`, status: d.fao29.salinidad.status },
          { label: 'Carga Sales/ha', value: `${d.saltMass_kg_ha ?? 0} kg/ha`, sublabel: `En lámina de ${laminaMm} mm` },
          { label: 'RAS / RAS° Suárez', value: `${d.RAS} / ${d.RAS_corregido}`, sublabel: `Ca° = ${d.Ca_cero} mEq/L`, status: d.fao29.infiltracion.status },
          { label: 'Salinidad Pot. (SP)', value: `${d.SP} mEq/L`, sublabel: d.SP < 3 ? 'Buena' : d.SP <= 15 ? 'Condicionada' : 'No recom.', status: d.SP < 3 ? 'optimo' : d.SP <= 15 ? 'alerta' : 'critico' },
          { label: 'CSR (Eaton)', value: `${d.CSR} mEq/L`, sublabel: d.CSR < 0 ? 'Ningún peligro' : d.CSR <= 1.25 ? 'Bajo' : d.CSR <= 2.5 ? 'Medio' : 'Alto', status: d.CSR <= 1.25 ? 'optimo' : d.CSR <= 2.5 ? 'alerta' : 'critico' },
          { label: 'ISL (Langelier)', value: `${d.ISL}`, sublabel: `pHc = ${d.pHc}`, status: Math.abs(d.ISL) <= 0.5 ? 'optimo' : 'alerta' },
          { label: 'Clase USSL 1954', value: d.ussl.code, sublabel: `Salinidad ${d.ussl.C}, Sodio ${d.ussl.S}` },
        ]}
        diagnostics={result.diagnostics}
        recommendations={result.recommendations}
        steps={result.steps}
        debugNotes={result.debugNotes}
      />
    </div>
  );
};
