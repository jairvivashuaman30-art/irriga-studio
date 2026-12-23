import {
  FAO29_INFILTRATION_MATRIX,
  LANGELIER_PHC,
  SUAREZ_CA_CERO,
} from '../data/referenceTables';
import type {
  CalculationStep,
  DiagnosticItem,
  EngineResult,
  IrrigationMethod,
  StatusLevel,
  WaterIonComposition,
} from '../types/irrigation';
import { bilinearInterpolate, fmt, linearInterpolate, roundTo, worstStatus } from './_helpers';

export interface WaterQualityInput extends WaterIonComposition {
  pH: number;
  psi_m_bar?: number; // default -0.33 bar (Field Capacity)
  lamina_mm?: number; // optional irrigation depth to compute salt mass deposited (kg/ha)
  irrigationMethod?: IrrigationMethod;
  NO3_N_mg_L?: number; // optional direct NO3-N in mg/L; otherwise derived from NO3 mEq/L * 14.007
  DO_ppm?: number; // optional dissolved oxygen for corrosion check
}

export interface USSLClassification {
  C: 'C1' | 'C2' | 'C3' | 'C4';
  S: 'S1' | 'S2' | 'S3' | 'S4';
  code: string;
}

export interface WaterQualityData {
  sumaCationes: number;
  sumaAniones: number;
  balanceErrorPct: number;
  balanceConfiable: boolean;
  STD_mg_L: number;
  STD_g_L: number;
  psi_o_bar: number;
  psi_m_bar: number;
  psi_t_bar: number;
  saltMass_kg_ha: number | null;
  RAS: number;
  HCO3_Ca_ratio: number;
  Ca_cero: number;
  RAS_corregido: number;
  SP: number;
  CSR: number;
  pK2_pKc: number;
  pCa: number;
  pAlk: number;
  pHc: number;
  ISL: number;
  ussl: USSLClassification;
  fao29: {
    salinidad: { restriction: string; status: StatusLevel };
    infiltracion: { restriction: string; status: StatusLevel };
    toxicidadNa: { restriction: string; status: StatusLevel };
    toxicidadCl: { restriction: string; status: StatusLevel };
    toxicidadB: { restriction: string; status: StatusLevel };
    NO3_N: { value_mg_L: number; restriction: string; status: StatusLevel };
    HCO3_aspersion: { restriction: string; status: StatusLevel };
    pH: { restriction: string; status: StatusLevel };
    corrosionIncrustacion: { tendency: string; status: StatusLevel };
  };
}

/**
 * Bilinear interpolation of Ca° (mEq/L) from Suárez (1981) table.
 */
export function interpolateSuarezCaCero(hco3CaRatio: number, ce_dS_m: number): number {
  return bilinearInterpolate(
    SUAREZ_CA_CERO.hco3_ca_rows,
    SUAREZ_CA_CERO.ce_cols,
    SUAREZ_CA_CERO.values,
    hco3CaRatio,
    ce_dS_m
  );
}

/**
 * Linear interpolation of Langelier pHc components from table.
 */
export function interpolateLangelierPHc(caMgNa: number, ca: number, co3Hco3: number) {
  const c = LANGELIER_PHC.concentracion_meq_l;
  const pK2_pKc = linearInterpolate(c, LANGELIER_PHC.pK2_pKc, caMgNa);
  const pCa = linearInterpolate(c, LANGELIER_PHC.pCa, ca);
  const pAlk = linearInterpolate(c, LANGELIER_PHC.pAlk, co3Hco3);
  const pHc = pK2_pKc + pCa + pAlk;
  return { pK2_pKc, pCa, pAlk, pHc };
}

function classifyUSSL(ce: number, ras: number): USSLClassification {
  const C: USSLClassification['C'] =
    ce < 0.25 ? 'C1' : ce < 0.75 ? 'C2' : ce < 2.25 ? 'C3' : 'C4';
  const S: USSLClassification['S'] =
    ras < 10 ? 'S1' : ras < 18 ? 'S2' : ras < 26 ? 'S3' : 'S4';
  return { C, S, code: `${C}-${S}` };
}

function classifyFAO29Infiltration(ras: number, ce: number): { restriction: string; status: StatusLevel } {
  const band =
    FAO29_INFILTRATION_MATRIX.find((b) => ras >= b.ras_min && ras < b.ras_max) ??
    FAO29_INFILTRATION_MATRIX[FAO29_INFILTRATION_MATRIX.length - 1];

  if (ce > band.ninguna_ce_gt) {
    return { restriction: 'Ninguna', status: 'optimo' };
  }
  if (ce >= band.severa_ce_lt) {
    return { restriction: 'Ligera a moderada', status: 'alerta' };
  }
  return { restriction: 'Severa', status: 'critico' };
}

export function evaluateWaterQuality(input: WaterQualityInput): EngineResult<WaterQualityData> {
  const {
    pH,
    CE,
    Ca,
    Mg,
    K,
    Na,
    NO3,
    CO3,
    HCO3,
    SO4,
    Cl,
    B = 0,
    Fe = 0,
    psi_m_bar = -0.33,
    lamina_mm,
    irrigationMethod = 'superficie',
    DO_ppm,
  } = input;

  const steps: CalculationStep[] = [];
  const diagnostics: DiagnosticItem[] = [];
  const recommendations: string[] = [];

  // 1. Ionic balance
  const sumaCationes = Ca + Mg + K + Na;
  const sumaAniones = NO3 + CO3 + HCO3 + SO4 + Cl;
  const totalIons = sumaCationes + sumaAniones;
  const balanceErrorPct = totalIons > 0 ? (Math.abs(sumaCationes - sumaAniones) / totalIons) * 100 : 0;
  const balanceConfiable = balanceErrorPct <= 5.0;

  steps.push({
    label: 'Balance iónico (verificación de laboratorio)',
    formula: '\\Sigma\\text{cat} = Ca+Mg+K+Na \\quad ; \\quad \\Sigma\\text{an} = NO_3+CO_3+HCO_3+SO_4+Cl',
    substitution: `\\Sigma\\text{cat} = ${fmt(sumaCationes, 2)},\\; \\Sigma\\text{an} = ${fmt(sumaAniones, 2)}\\text{ mEq/L}`,
    result: `Error = ${fmt(balanceErrorPct, 2)}% (${balanceConfiable ? 'Confiable' : 'Revisar análisis'})`,
  });

  diagnostics.push({
    parameter: 'Balance iónico',
    value: `Σcat=${fmt(sumaCationes, 2)} / Σan=${fmt(sumaAniones, 2)} mEq/L (${fmt(balanceErrorPct, 2)}%)`,
    classification: balanceConfiable ? 'Análisis confiable (<5%)' : 'Error alto (>5%)',
    status: balanceConfiable ? 'optimo' : 'alerta',
  });

  // 2. Osmotic potential, total potential & salt mass
  const STD_mg_L = CE * 640;
  const STD_g_L = CE * 0.64;
  const psi_o_bar = -0.36 * CE;
  const psi_t_bar = psi_m_bar + psi_o_bar;
  const saltMass_kg_ha = lamina_mm !== undefined ? lamina_mm * 10 * STD_g_L : null;

  steps.push({
    label: 'Potencial osmótico (Ψo) y total (Ψt)',
    formula: '\\Psi_o = -0.36\\,CE_a \\quad ; \\quad \\Psi_t = \\Psi_m + \\Psi_o',
    substitution: `\\Psi_o = -0.36(${fmt(CE, 2)}) = ${fmt(psi_o_bar, 2)}\\text{ bar} \\Rightarrow \\Psi_t = ${fmt(psi_m_bar, 2)} + (${fmt(psi_o_bar, 2)})`,
    result: `Ψt = ${fmt(psi_t_bar, 2)} bar`,
  });

  if (saltMass_kg_ha !== null && lamina_mm !== undefined) {
    steps.push({
      label: 'Masa de sal depositada por hectárea',
      formula: 'M_{\\text{sal}} = L\\text{ (mm)} \\times 10 \\times (CE_a \\times 0.64)',
      substitution: `${fmt(lamina_mm, 2)} \\times 10 \\times ${fmt(STD_g_L, 3)}`,
      result: `${fmt(saltMass_kg_ha, 1)} kg sal/ha`,
    });
  }

  // 3. RAS & RAS° (Suárez bilinear interpolation)
  const caMgHalf = (Ca + Mg) / 2;
  const RAS = caMgHalf > 0 ? Na / Math.sqrt(caMgHalf) : 0;

  const HCO3_Ca_ratio = Ca > 0 ? HCO3 / Ca : SUAREZ_CA_CERO.hco3_ca_rows[SUAREZ_CA_CERO.hco3_ca_rows.length - 1];
  const Ca_cero = interpolateSuarezCaCero(HCO3_Ca_ratio, CE);
  const caCeroMgHalf = (Ca_cero + Mg) / 2;
  const RAS_corregido = caCeroMgHalf > 0 ? Na / Math.sqrt(caCeroMgHalf) : 0;

  steps.push({
    label: 'Relación de Adsorción de Sodio (RAS)',
    formula: 'RAS = \\frac{Na^+}{\\sqrt{\\frac{Ca^{2+} + Mg^{2+}}{2}}}',
    substitution: `\\frac{${fmt(Na, 2)}}{\\sqrt{(${fmt(Ca, 2)} + ${fmt(Mg, 2)})/2}}`,
    result: `RAS = ${fmt(RAS, 2)}`,
  });

  steps.push({
    label: 'RAS Corregido (Suárez 1981 — interpolación bilineal)',
    formula: 'RAS^\\circ = \\frac{Na^+}{\\sqrt{\\frac{Ca^\\circ + Mg^{2+}}{2}}}',
    substitution: `HCO_3^-/Ca^{2+} = ${fmt(HCO3_Ca_ratio, 2)},\\; CE_a = ${fmt(CE, 2)} \\Rightarrow Ca^\\circ = ${fmt(Ca_cero, 2)}\\text{ mEq/L}`,
    result: `RAS° = ${fmt(RAS_corregido, 2)}`,
  });

  // 4. Salinidad Potencial (SP)
  const SP = Cl + 0.5 * SO4;
  const spStatus: StatusLevel = SP < 3 ? 'optimo' : SP <= 15 ? 'alerta' : 'critico';
  const spClass = SP < 3 ? 'Buena (<3)' : SP <= 15 ? 'Condicionada (3–15)' : 'No recomendable (>15)';

  steps.push({
    label: 'Salinidad Potencial (SP)',
    formula: 'SP = Cl^- + 0.5\\,SO_4^{2-}',
    substitution: `${fmt(Cl, 2)} + 0.5(${fmt(SO4, 2)})`,
    result: `${fmt(SP, 2)} mEq/L (${spClass})`,
  });

  diagnostics.push({
    parameter: 'Salinidad Potencial (SP)',
    value: `${fmt(SP, 2)} mEq/L`,
    classification: spClass,
    status: spStatus,
  });

  // 5. Carbonato de Sodio Residual (CSR, Eaton 1954) — Rule 4: < 0 = Ningún peligro
  const CSR = CO3 + HCO3 - (Ca + Mg);
  const csrStatus: StatusLevel = CSR < 0 ? 'optimo' : CSR <= 1.25 ? 'optimo' : CSR <= 2.5 ? 'alerta' : 'critico';
  const csrClass =
    CSR < 0
      ? 'Ningún peligro (<0)'
      : CSR <= 1.25
        ? 'Bajo (0–1.25)'
        : CSR <= 2.5
          ? 'Medio (1.25–2.50)'
          : 'Alto (>2.50)';

  steps.push({
    label: 'Carbonato de Sodio Residual (CSR — Eaton)',
    formula: 'CSR = (CO_3^{2-} + HCO_3^-) - (Ca^{2+} + Mg^{2+})',
    substitution: `(${fmt(CO3, 2)} + ${fmt(HCO3, 2)}) - (${fmt(Ca, 2)} + ${fmt(Mg, 2)})`,
    result: `${fmt(CSR, 2)} mEq/L (${csrClass})`,
  });

  diagnostics.push({
    parameter: 'CSR (Eaton)',
    value: `${fmt(CSR, 2)} mEq/L`,
    classification: csrClass,
    status: csrStatus,
  });

  // 6. Langelier Saturation Index (ISL) with linear interpolation
  const { pK2_pKc, pCa, pAlk, pHc } = interpolateLangelierPHc(Ca + Mg + Na, Ca, CO3 + HCO3);
  const ISL = pH - pHc;
  const islStatus: StatusLevel =
    Math.abs(ISL) <= 0.5 ? 'optimo' : Math.abs(ISL) <= 1.5 ? 'alerta' : 'critico';
  const islTendency =
    Math.abs(ISL) <= 0.5
      ? 'Agua equilibrada'
      : ISL > 0
        ? 'Tendencia incrustante (precipita CaCO₃)'
        : 'Tendencia corrosiva';

  steps.push({
    label: 'Índice de Saturación de Langelier (ISL)',
    formula: 'pH_c = (pK_2 - pK_c) + pCa + p(Alk) \\quad ; \\quad ISL = pH_a - pH_c',
    substitution: `pH_c = ${fmt(pK2_pKc, 2)} + ${fmt(pCa, 2)} + ${fmt(pAlk, 2)} = ${fmt(pHc, 2)} \\Rightarrow ISL = ${fmt(pH, 2)} - ${fmt(pHc, 2)}`,
    result: `ISL = ${fmt(ISL, 2)} (${islTendency})`,
  });

  // 7. USSL 1954
  const ussl = classifyUSSL(CE, RAS);
  diagnostics.push({
    parameter: 'Clasificación USSL (1954)',
    value: ussl.code,
    classification: `Salinidad ${ussl.C}, Sodio ${ussl.S}`,
    status: ussl.C === 'C4' || ussl.S === 'S4' ? 'critico' : ussl.C === 'C3' || ussl.S === 'S3' ? 'alerta' : 'optimo',
    detail: 'Recuerda: USSL sobreestima el peligro de sodio a alta salinidad; contrastar siempre con FAO-29.',
  });

  // 8. Full FAO-29 diagnostics
  const salStatus: StatusLevel = CE < 0.7 ? 'optimo' : CE <= 3.0 ? 'alerta' : 'critico';
  const salRestr = CE < 0.7 ? 'Ninguna' : CE <= 3.0 ? 'Ligera a moderada' : 'Severa';

  const infilt = classifyFAO29Infiltration(RAS, CE);

  // Toxicity Na
  let naRestr: string;
  let naStatus: StatusLevel;
  if (irrigationMethod === 'aspersion') {
    naRestr = Na < 3 ? 'Ninguna' : 'Ligera a moderada';
    naStatus = Na < 3 ? 'optimo' : 'alerta';
  } else {
    naRestr = RAS < 3 ? 'Ninguna' : RAS <= 9 ? 'Ligera a moderada' : 'Severa';
    naStatus = RAS < 3 ? 'optimo' : RAS <= 9 ? 'alerta' : 'critico';
  }

  // Toxicity Cl
  let clRestr: string;
  let clStatus: StatusLevel;
  if (irrigationMethod === 'aspersion') {
    clRestr = Cl < 3 ? 'Ninguna' : 'Ligera a moderada';
    clStatus = Cl < 3 ? 'optimo' : 'alerta';
  } else {
    clRestr = Cl < 4 ? 'Ninguna' : Cl <= 10 ? 'Ligera a moderada' : 'Severa';
    clStatus = Cl < 4 ? 'optimo' : Cl <= 10 ? 'alerta' : 'critico';
  }

  // Toxicity B
  const bStatus: StatusLevel = B < 0.7 ? 'optimo' : B <= 3.0 ? 'alerta' : 'critico';
  const bRestr = B < 0.7 ? 'Ninguna' : B <= 3.0 ? 'Ligera a moderada' : 'Severa';

  // NO3-N (mg/L)
  const no3N_mg_L = input.NO3_N_mg_L ?? NO3 * 14.007;
  const no3Status: StatusLevel = no3N_mg_L < 5 ? 'optimo' : no3N_mg_L <= 30 ? 'alerta' : 'critico';
  const no3Restr = no3N_mg_L < 5 ? 'Ninguna' : no3N_mg_L <= 30 ? 'Ligera a moderada' : 'Severa';

  // HCO3 (sprinkler)
  const hco3Status: StatusLevel = HCO3 < 1.5 ? 'optimo' : HCO3 <= 8.5 ? 'alerta' : 'critico';
  const hco3Restr = HCO3 < 1.5 ? 'Ninguna' : HCO3 <= 8.5 ? 'Ligera a moderada' : 'Severa';

  // pH normal range 6.5 - 8.4
  const phNormal = pH >= 6.5 && pH <= 8.4;
  const phStatus: StatusLevel = phNormal ? 'optimo' : 'alerta';
  const phRestr = phNormal ? 'Normal (6.5–8.4)' : 'Fuera de rango normal (6.5–8.4)';

  // Corrosion / Scaling combined check
  let corrTendency = islTendency;
  let corrStatus = islStatus;
  if ((pH < 6.5 && STD_mg_L > 1000) || (DO_ppm !== undefined && DO_ppm > 2 && pH < 6.8)) {
    corrTendency = 'Riesgo corrosivo elevado (pH ácido / STD > 1000 ppm)';
    corrStatus = 'critico';
  } else if ((pH > 7.5 && Ca > 2 && HCO3 > 1.5) || Fe > 0.5) {
    corrTendency =
      Fe > 0.5
        ? `${islTendency} + Riesgo de precipitación de Fe (${fmt(Fe, 2)} ppm > 0.5)`
        : islTendency;
    corrStatus = worstStatus(islStatus, 'alerta');
  }

  diagnostics.push(
    {
      parameter: 'FAO-29 Salinidad (CEa)',
      value: `${fmt(CE, 2)} dS/m (${fmt(STD_mg_L, 0)} mg/L)`,
      classification: salRestr,
      status: salStatus,
    },
    {
      parameter: 'FAO-29 Infiltración (RAS × CEa)',
      value: `RAS=${fmt(RAS, 2)}, CEa=${fmt(CE, 2)} dS/m`,
      classification: infilt.restriction,
      status: infilt.status,
    },
    {
      parameter: `FAO-29 Toxicidad Na (${irrigationMethod})`,
      value: irrigationMethod === 'aspersion' ? `${fmt(Na, 2)} mEq/L` : `RAS ${fmt(RAS, 2)}`,
      classification: naRestr,
      status: naStatus,
    },
    {
      parameter: `FAO-29 Toxicidad Cl (${irrigationMethod})`,
      value: `${fmt(Cl, 2)} mEq/L`,
      classification: clRestr,
      status: clStatus,
    },
    {
      parameter: 'FAO-29 Toxicidad Boro (B)',
      value: `${fmt(B, 2)} mg/L`,
      classification: bRestr,
      status: bStatus,
    },
    {
      parameter: 'FAO-29 Nitratos (NO₃-N)',
      value: `${fmt(no3N_mg_L, 2)} mg/L`,
      classification: no3Restr,
      status: no3Status,
    },
    {
      parameter: 'FAO-29 Bicarbonatos (aspersión / precipitación)',
      value: `${fmt(HCO3, 2)} mEq/L`,
      classification: hco3Restr,
      status: hco3Status,
    },
    {
      parameter: 'pH y tendencia incrustante/corrosiva (ISL)',
      value: `pH=${fmt(pH, 2)}, ISL=${fmt(ISL, 2)}`,
      classification: `${phRestr} — ${corrTendency}`,
      status: worstStatus(phStatus, corrStatus),
    }
  );

  // Recommendations
  if (salStatus === 'critico') {
    recommendations.push('Salinidad severa: diseñar fracción de lavado (FL), considerar mezcla de aguas o seleccionar cultivos tolerantes.');
  }
  if (infilt.status !== 'optimo') {
    recommendations.push('Riesgo de pérdida de infiltración: evaluar enmienda con yeso agrícola (CaSO₄) o manejo de materia orgánica.');
  }
  if (clStatus === 'critico' || naStatus === 'critico') {
    recommendations.push('Evitar riego por aspersión sobre follaje y evitar cultivos sensibles a Na/Cl (palto, cítricos, frijol).');
  }
  if (ISL > 0.5 || HCO3 > 3) {
    recommendations.push('Riesgo incrustante en emisores RLAF: planificar acidificación para neutralizar ~70% de HCO₃⁻ manteniendo reserva ≥ 0.5 mEq/L.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Agua de buena calidad agronómica para uso general en riego.');
  }

  const overallStatus = worstStatus(
    salStatus,
    infilt.status,
    naStatus,
    clStatus,
    bStatus,
    spStatus,
    csrStatus,
    corrStatus
  );

  return {
    data: {
      sumaCationes: roundTo(sumaCationes, 3),
      sumaAniones: roundTo(sumaAniones, 3),
      balanceErrorPct: roundTo(balanceErrorPct, 2),
      balanceConfiable,
      STD_mg_L: roundTo(STD_mg_L, 1),
      STD_g_L: roundTo(STD_g_L, 4),
      psi_o_bar: roundTo(psi_o_bar, 4),
      psi_m_bar: roundTo(psi_m_bar, 4),
      psi_t_bar: roundTo(psi_t_bar, 4),
      saltMass_kg_ha: saltMass_kg_ha !== null ? roundTo(saltMass_kg_ha, 2) : null,
      RAS: roundTo(RAS, 2),
      HCO3_Ca_ratio: roundTo(HCO3_Ca_ratio, 3),
      Ca_cero: roundTo(Ca_cero, 3),
      RAS_corregido: roundTo(RAS_corregido, 2),
      SP: roundTo(SP, 2),
      CSR: roundTo(CSR, 2),
      pK2_pKc: roundTo(pK2_pKc, 3),
      pCa: roundTo(pCa, 3),
      pAlk: roundTo(pAlk, 3),
      pHc: roundTo(pHc, 3),
      ISL: roundTo(ISL, 3),
      ussl,
      fao29: {
        salinidad: { restriction: salRestr, status: salStatus },
        infiltracion: infilt,
        toxicidadNa: { restriction: naRestr, status: naStatus },
        toxicidadCl: { restriction: clRestr, status: clStatus },
        toxicidadB: { restriction: bRestr, status: bStatus },
        NO3_N: { value_mg_L: roundTo(no3N_mg_L, 2), restriction: no3Restr, status: no3Status },
        HCO3_aspersion: { restriction: hco3Restr, status: hco3Status },
        pH: { restriction: phRestr, status: phStatus },
        corrosionIncrustacion: { tendency: corrTendency, status: corrStatus },
      },
    },
    steps,
    status: overallStatus,
    diagnostics,
    recommendations,
    debugNotes: [
      'Regla de depuración #4 aplicada: CSR < 0 equivale a "Ningún peligro de sodio".',
    ],
  };
}
