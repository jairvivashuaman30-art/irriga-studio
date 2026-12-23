import React, { useMemo, useState } from 'react';
import { ACIDS_NEUTRALIZATION_TABLE } from '../../data/referenceTables';
import { calculateAcidification, calculateIronChlorination } from '../../engines/salinityControl';
import type { AcidId } from '../../types/irrigation';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

const CLOGGING_CHECKLIST = [
  { id: 'sand', type: 'Física (gruesa)', symptom: 'Caída rápida de caudal tras lluvia o bombeo en río', fix: 'Desarenador / hidrociclón previo a filtros.' },
  { id: 'colloid', type: 'Física (fina)', symptom: 'Sedimento fino / limos en final de laterales', fix: 'Filtración ≤ 1/10 del diámetro de paso del emisor + purga de colas.' },
  { id: 'siphon', type: 'Física (externa)', symptom: 'Tierra succionada dentro del gotero al cerrar válvulas', fix: 'Separar gotero del suelo + válvulas ventosa (aire).' },
  { id: 'caco3', type: 'Química (CaCO₃)', symptom: 'Costra blanca dura en emisores (pH > 7.5, ISL > 0)', fix: 'Acidificación a pH < 7.2 conservando ≥ 0.5 mEq/L HCO₃⁻.' },
  { id: 'fe_bio', type: 'Química / Biológica (Fe/Mn)', symptom: 'Baba ocre/negra viscosa (Fe > 0.4 ppm o Mn > 0.1 ppm)', fix: 'Cloración (ppm Cl₂ = 0.65 × ppm Fe) antes del filtro + cobertura de reservorio.' },
];

export const AcidChlorinationLab: React.FC<LabComponentProps> = ({ onOpenTable }) => {
  const [tab, setTab] = useState<'acid' | 'fe'>('acid');

  // Acidification state (default: Carmenere vineyard case)
  const [acidId, setAcidId] = useState<AcidId>('h3po4');
  const [hco3, setHco3] = useState(1.25);
  const [neutPct, setNeutPct] = useState(70);
  const [volumeM3, setVolumeM3] = useState(3000);
  const [density, setDensity] = useState(1.7);
  const [purity, setPurity] = useState(90);
  const [useSlidePE, setUseSlidePE] = useState(false);

  // Fe Chlorination & Checklist
  const [fePpm, setFePpm] = useState(1.2);
  const [checkedSymptoms, setCheckedSymptoms] = useState<string[]>(['caco3']);

  const handleAcidSelect = (next: AcidId) => {
    setAcidId(next);
    const info = ACIDS_NEUTRALIZATION_TABLE.find((a) => a.id === next);
    if (info) {
      setDensity(info.densidad_tipica_kg_L);
      setPurity(info.pureza_tipica_pct);
    }
    if (next !== 'h3po4') setUseSlidePE(false);
  };

  const acidRes = useMemo(
    () =>
      calculateAcidification({
        HCO3_meq_L: Math.max(0, hco3),
        neutralizationFraction: Math.min(1, Math.max(0, neutPct / 100)),
        volume_m3: Math.max(1, volumeM3),
        acidId,
        density_kg_L: Math.max(0.5, density),
        purity_pct: Math.max(1, purity),
        useTriproticSlideValue: useSlidePE,
      }),
    [hco3, neutPct, volumeM3, acidId, density, purity, useSlidePE]
  );

  const feRes = useMemo(() => calculateIronChlorination(Math.max(0, fePpm)), [fePpm]);

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setTab('acid')}
          className={`rounded-lg px-3.5 py-1.5 transition ${tab === 'acid' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'}`}
        >
          (A) Neutralización de Bicarbonatos (Ácidos)
        </button>
        <button
          type="button"
          onClick={() => setTab('fe')}
          className={`rounded-lg px-3.5 py-1.5 transition ${tab === 'fe' ? 'bg-agua text-white dark:bg-sky-600' : 'text-slate-700 dark:text-slate-300'}`}
        >
          (B) Cloración de Hierro (Fe) y Obturaciones
        </button>
      </div>

      {tab === 'acid' ? (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <PresetBar
              presets={[
                {
                  label: 'Viñedo Carmenere (HCO₃=1.25, 3000 m³, H₃PO₄ 90%)',
                  onClick: () => {
                    setAcidId('h3po4');
                    setHco3(1.25);
                    setNeutPct(70);
                    setVolumeM3(3000);
                    setDensity(1.7);
                    setPurity(90);
                    setUseSlidePE(false);
                  },
                },
                {
                  label: 'Agua de pozo curso (HCO₃=7.70, 1000 m³, HNO₃ 68%)',
                  onClick: () => {
                    setAcidId('hno3');
                    setHco3(7.7);
                    setNeutPct(70);
                    setVolumeM3(1000);
                    setDensity(1.4);
                    setPurity(68);
                    setUseSlidePE(false);
                  },
                },
              ]}
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Ácido comercial
                </label>
                <select
                  value={acidId}
                  onChange={(e) => handleAcidSelect(e.target.value as AcidId)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
                >
                  {ACIDS_NEUTRALIZATION_TABLE.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nombre} (PE={a.PE_real_mg_mEq})
                    </option>
                  ))}
                </select>
              </div>
              <SafeNumberField label="[HCO₃⁻] agua" value={hco3} onChange={setHco3} unit="mEq/L" step={0.1} min={0} tableTab="fertilizantes" onOpenTable={onOpenTable} />
              <SafeNumberField label="% a neutralizar" value={neutPct} onChange={setNeutPct} unit="%" step={5} min={0} max={100} />
              <SafeNumberField label="Volumen de agua" value={volumeM3} onChange={setVolumeM3} unit="m³" step={100} min={1} />
              <SafeNumberField label="Densidad ρ" value={density} onChange={setDensity} unit="kg/L" step={0.02} min={0.8} />
              <SafeNumberField label="Pureza comercial" value={purity} onChange={setPurity} unit="%" step={1} min={10} max={100} />
            </div>

            {acidId === 'h3po4' && (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <input
                  type="checkbox"
                  checked={useSlidePE}
                  onChange={(e) => setUseSlidePE(e.target.checked)}
                  className="accent-amber-600"
                />
                Comparar contra errata de diapositiva (PE = 32.6 triprótico vs. PE real = 98.0 mg/mEq a pH 6–7)
              </label>
            )}
          </div>

          <LabResultShell
            title={`Neutralización de Bicarbonatos — ${acidRes.data.acidName}`}
            status={acidRes.status}
            kpis={[
              { label: 'Dosis de Ácido', value: `${acidRes.data.dose_L} L`, sublabel: `${acidRes.data.dose_mL_per_m3} mL/m³` },
              { label: 'PE Efectivo Usado', value: `${acidRes.data.PE_used_mg_mEq}`, sublabel: 'mg/mEq' },
              {
                label: 'HCO₃⁻ Remanente',
                value: `${acidRes.data.HCO3_residual_meq_L} mEq/L`,
                sublabel: acidRes.data.HCO3_residual_meq_L < 0.5 ? '¡Reserva < 0.5 mEq/L!' : 'Tampón seguro (≥0.5)',
                status: acidRes.data.HCO3_residual_meq_L < 0.5 || neutPct > 85 ? 'critico' : 'optimo',
              },
              ...(acidRes.data.comparisonDose_slide_L !== null
                ? [
                    {
                      label: useSlidePE ? 'Dosis REAL (PE=98)' : 'Ref. diapo (PE=32.6)',
                      value: `${acidRes.data.comparisonDose_slide_L} L`,
                      sublabel: 'Relación 3× por pKa1/pKa2',
                      status: 'alerta' as const,
                    },
                  ]
                : []),
            ]}
            diagnostics={acidRes.diagnostics}
            recommendations={acidRes.recommendations}
            steps={acidRes.steps}
            debugNotes={acidRes.debugNotes}
          />
        </>
      ) : (
        <>
          <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="max-w-xs">
              <SafeNumberField label="Concentración de Hierro (Fe²⁺)" value={fePpm} onChange={setFePpm} unit="ppm" step={0.1} min={0} />
            </div>

            <div>
              <div className="mb-2 text-xs font-extrabold uppercase text-slate-600 dark:text-slate-400">
                Checklist interactivo de diagnóstico de obturaciones en campo
              </div>
              <div className="space-y-2">
                {CLOGGING_CHECKLIST.map((item) => {
                  const checked = checkedSymptoms.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                        checked
                          ? 'border-agua bg-agua/5 dark:border-sky-500 dark:bg-sky-950/30'
                          : 'border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCheckedSymptoms((prev) =>
                            prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                          )
                        }
                        className="mt-0.5 accent-agua"
                      />
                      <div>
                        <span className="font-extrabold text-slate-900 dark:text-white">{item.type}:</span>{' '}
                        <span className="text-slate-700 dark:text-slate-300">{item.symptom}</span>
                        {checked && (
                          <div className="mt-1 font-semibold text-cultivo dark:text-emerald-400">
                            → Acción correctiva: {item.fix}
                          </div>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <LabResultShell
            title="Cloración para Oxidación de Hierro Disuelto (Fe)"
            status={feRes.status}
            kpis={[
              { label: 'Hierro (Fe)', value: `${feRes.data.Fe_ppm} ppm`, status: feRes.status },
              { label: 'Cloro requerido (Cl₂)', value: `${feRes.data.Cl2_ppm} ppm`, sublabel: '0.65 × ppm Fe' },
              { label: 'Síntomas marcados', value: `${checkedSymptoms.length} / ${CLOGGING_CHECKLIST.length}` },
            ]}
            diagnostics={feRes.diagnostics}
            recommendations={feRes.recommendations}
            steps={feRes.steps}
          />
        </>
      )}
    </div>
  );
};
