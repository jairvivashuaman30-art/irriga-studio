import React, { useMemo, useState } from 'react';
import type { EaTextureKey } from '../../data/referenceTables';
import {
  calculateIrrigationSchedule,
  calculateLocalizationCoefficient,
  lookupApplicationEfficiencyEa,
} from '../../engines/scheduling';
import type { LabComponentProps } from './WaterQualityLab';
import { LabResultShell } from './shared/LabResultShell';
import { PresetBar, SafeNumberField } from './shared/LabInputHelpers';

export const SchedulingRLAFLab: React.FC<LabComponentProps> = ({ onOpenTable }) => {
  // Step 1: Climate & Canopy Kl
  const [ET0, setET0] = useState(4.2);
  const [Kc, setKc] = useState(0.75);
  const [isHerbaceous, setIsHerbaceous] = useState(false);
  const [canopyD, setCanopyD] = useState(1.0);
  const [rowSpacing, setRowSpacing] = useState(5.0);
  const [plantSpacing, setPlantSpacing] = useState(3.0);
  const [klMethod, setKlMethod] = useState<'recommended' | 'aljbury' | 'decroix' | 'hoare' | 'keller'>('recommended');

  // Step 2: Efficiencies
  const [climate, setClimate] = useState<'clima_arido' | 'clima_humedo'>('clima_arido');
  const [eaTex, setEaTex] = useState<EaTextureKey>('media');
  const [rootDepthM, setRootDepthM] = useState(0.8);
  const [FLPct, setFLPct] = useState(10);
  const [CUPct, setCUPct] = useState(90);

  // Step 3: System Hydraulics & Soil PSM
  const [Qe, setQe] = useState(2.0);
  const [nLat, setNLat] = useState(2);
  const [Sg, setSg] = useState(0.5);
  const [areaHa, setAreaHa] = useState(5.0);
  const [stripWidth, setStripWidth] = useState(1.5);
  const [CCvol, setCCvol] = useState(26);
  const [PMPvol, setPMPvol] = useState(13);
  const [UR, setUR] = useState(0.3);

  const klRes = useMemo(
    () =>
      calculateLocalizationCoefficient({
        canopyDiameter_m: Math.max(0.1, canopyD),
        rowSpacing_m: Math.max(0.3, rowSpacing),
        plantSpacing_m: Math.max(0.2, plantSpacing),
        isHerbaceous,
      }),
    [canopyD, rowSpacing, plantSpacing, isHerbaceous]
  );

  const selectedKl = useMemo(() => {
    if (klRes.data.useFullCanopyRule) return 1.0;
    if (klMethod === 'recommended') return klRes.data.klRecommended;
    return klRes.data.klMethods[klMethod];
  }, [klRes, klMethod]);

  const eaVal = useMemo(
    () => lookupApplicationEfficiencyEa(climate, rootDepthM, eaTex),
    [climate, rootDepthM, eaTex]
  );

  const schedRes = useMemo(
    () =>
      calculateIrrigationSchedule({
        ET0_mm_d: Math.max(0.1, ET0),
        Kc: Math.max(0.05, Kc),
        Kl: selectedKl,
        Ea: eaVal,
        FL: Math.min(0.8, Math.max(0, FLPct / 100)),
        CU: Math.min(1, Math.max(0.5, CUPct / 100)),
        Qe_Lh: Math.max(0.2, Qe),
        n_lat_per_row: Math.max(1, nLat),
        Sl_m: Math.max(0.3, rowSpacing),
        Sg_m: Math.max(0.1, Sg),
        area_ha: Math.max(0.1, areaHa),
        wettedStripWidth_m: Math.max(0.1, stripWidth),
        soil: {
          CC: CCvol,
          PMP: PMPvol,
          basis: 'volumetric',
          Z_cm: rootDepthM * 100,
          UR: Math.min(0.8, Math.max(0.1, UR)),
        },
      }),
    [ET0, Kc, selectedKl, eaVal, FLPct, CUPct, Qe, nLat, rowSpacing, Sg, areaHa, stripWidth, CCvol, PMPvol, rootDepthM, UR]
  );

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <PresetBar
          presets={[
            {
              label: 'Palto 4° año (marco 5×3, copa 1 m — curso)',
              onClick: () => {
                setET0(4.2); setKc(0.75); setIsHerbaceous(false); setCanopyD(1.0); setRowSpacing(5.0); setPlantSpacing(3.0);
                setKlMethod('recommended'); setClimate('clima_arido'); setEaTex('media'); setRootDepthM(0.8);
                setFLPct(10); setCUPct(90); setQe(2.0); setNLat(2); setSg(0.5); setAreaHa(5.0); setStripWidth(1.5);
              },
            },
            {
              label: 'Hortaliza marco reducido (Kl=1, 1.25 m, franja 0.38 m)',
              onClick: () => {
                setET0(4.5); setKc(1.05); setIsHerbaceous(true); setRowSpacing(1.25); setPlantSpacing(0.3);
                setClimate('clima_arido'); setEaTex('arenosa'); setRootDepthM(0.45);
                setFLPct(12); setCUPct(90); setQe(1.0); setNLat(1); setSg(0.2); setAreaHa(3.0); setStripWidth(0.38);
              },
            },
          ]}
        />

        {/* Step 1: Climate & Kl */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-agua dark:text-sky-300">
              1. Demanda y Localización (FAS = {klRes.data.FAS_pct}% → Kl = {selectedKl})
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <input type="checkbox" checked={isHerbaceous} onChange={(e) => setIsHerbaceous(e.target.checked)} className="accent-agua" />
              Cultivo herbáceo / cobertura plena (Kl = 1.0)
            </label>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <SafeNumberField label="ET₀" value={ET0} onChange={setET0} unit="mm/d" step={0.2} />
            <SafeNumberField label="Kc" value={Kc} onChange={setKc} step={0.05} tableTab="kc_p" onOpenTable={onOpenTable} />
            <SafeNumberField label="Diámetro copa d" value={canopyD} onChange={setCanopyD} unit="m" step={0.1} />
            <SafeNumberField label="Entre hileras Sl" value={rowSpacing} onChange={setRowSpacing} unit="m" step={0.25} />
            <SafeNumberField label="Entre plantas Sp" value={plantSpacing} onChange={setPlantSpacing} unit="m" step={0.25} />
            <div>
              <label className="mb-1 block text-[11px] font-bold">Método Kl</label>
              <select
                value={klMethod}
                onChange={(e) => setKlMethod(e.target.value as typeof klMethod)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950"
              >
                <option value="recommended">Sugerido ({klRes.data.klRecommended})</option>
                <option value="aljbury">Aljbury ({klRes.data.klMethods.aljbury})</option>
                <option value="decroix">Decroix ({klRes.data.klMethods.decroix})</option>
                <option value="hoare">Hoare ({klRes.data.klMethods.hoare})</option>
                <option value="keller">Keller ({klRes.data.klMethods.keller})</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 2 & 3: Efficiencies & Hydraulics */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/40">
            <div className="mb-2 text-xs font-extrabold uppercase text-suelo dark:text-amber-300">
              2. Eficiencia Ea = {eaVal} (Tabla RLAF), FL y CU
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Clima</label>
                <select value={climate} onChange={(e) => setClimate(e.target.value as typeof climate)} className="w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950">
                  <option value="clima_arido">Árido</option>
                  <option value="clima_humedo">Húmedo</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Textura Ea</label>
                <select value={eaTex} onChange={(e) => setEaTex(e.target.value as EaTextureKey)} className="w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-bold dark:border-slate-600 dark:bg-slate-950">
                  <option value="grava">Grava</option>
                  <option value="arenosa">Arenosa</option>
                  <option value="media">Media</option>
                  <option value="fina">Fina</option>
                </select>
              </div>
              <SafeNumberField label="Prof. raíces" value={rootDepthM} onChange={setRootDepthM} unit="m" step={0.1} tableTab="ea_rlaf" onOpenTable={onOpenTable} />
              <SafeNumberField label="FL lavado" value={FLPct} onChange={setFLPct} unit="%" step={1} />
              <SafeNumberField label="Uniformidad CU" value={CUPct} onChange={setCUPct} unit="%" step={1} min={50} max={100} />
              <SafeNumberField label="Área sector A" value={areaHa} onChange={setAreaHa} unit="ha" step={0.5} min={0.1} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/40">
            <div className="mb-2 text-xs font-extrabold uppercase text-cultivo dark:text-emerald-400">
              3. Diseño de Lateral, Suelo y PSM
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <SafeNumberField label="Caudal Qe" value={Qe} onChange={setQe} unit="L/h" step={0.2} />
              <SafeNumberField label="Lat./hilera" value={nLat} onChange={setNLat} step={1} min={1} />
              <SafeNumberField label="Espac. Sg" value={Sg} onChange={setSg} unit="m" step={0.05} />
              <SafeNumberField label="Ancho franja" value={stripWidth} onChange={setStripWidth} unit="m" step={0.1} />
              <SafeNumberField label="CC / PMP vol" value={CCvol} onChange={setCCvol} unit="% CC" step={1} />
              <SafeNumberField label="PMP vol / UR" value={PMPvol} onChange={setPMPvol} unit="% PMP" step={1} />
              <SafeNumberField label="Umbral UR (p)" value={UR} onChange={setUR} step={0.05} min={0.1} max={0.8} />
            </div>
          </div>
        </div>
      </div>

      <LabResultShell
        title={`Programación RLAF — Sector de ${areaHa} ha (TR = ${schedRes.data.TR_h_d} h/día)`}
        status={schedRes.status}
        kpis={[
          { label: 'Nn / Nt diaria', value: `${schedRes.data.Nn_mm_d} / ${schedRes.data.Nt_mm_d}`, sublabel: `mm/d (${schedRes.data.Nt_m3_ha_d} m³/ha/d)` },
          { label: 'Precipitación Ps', value: `${schedRes.data.Ps_mm_h} mm/h`, sublabel: `Q_sector = ${schedRes.data.Q_sector_m3_h} m³/h` },
          { label: 'Tiempo de Riego TR', value: `${schedRes.data.TR_h_d} h/d`, sublabel: `${schedRes.data.TR_min_d} min/d`, status: schedRes.status },
          { label: 'PSM / LA loc. / Fr', value: `${schedRes.data.PSM_pct ?? 0}% · ${schedRes.data.Fr_days ?? 0} d`, sublabel: `LA = ${schedRes.data.LA_loc_mm ?? 0} mm` },
        ]}
        diagnostics={schedRes.diagnostics}
        recommendations={schedRes.recommendations}
        steps={[...klRes.steps, ...schedRes.steps]}
        debugNotes={schedRes.debugNotes}
      />
    </div>
  );
};
