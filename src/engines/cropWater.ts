import {
  CLASS_A_PAN_KP_FAO24,
  type ClassAPanReading,
  type FetchDistanceKey,
  type WindClassKey,
} from '../data/referenceTables';
import type { CalculationStep, EngineResult } from '../types/irrigation';
import { fmt, roundTo } from './_helpers';

// 1. Class A Pan Evaporation Balance & FAO-24 Kp Lookup
export interface ClassAPanInput {
  readings: ClassAPanReading[];
  finalAltura_mm?: number; // optional reading on day N+1 to compute last day Eo if Eo_mm not provided
  caseType: 'caso_A_cultivada' | 'caso_B_barbecho';
  wind_m_s: number;
  fetchDistance_m: number; // 1, 10, 100, 1000
  RH_pct: number;
}

export interface ClassAPanData {
  dailyEo_mm: Array<{ dia: number; Eo_mm: number }>;
  Epan_total_mm: number;
  Epan_avg_mm_d: number;
  windClass: WindClassKey;
  fetchKey: FetchDistanceKey;
  rhClassIndex: 0 | 1 | 2;
  Kp: number;
  ET0_avg_mm_d: number;
}

export function lookupClassAPanKp(
  caseType: 'caso_A_cultivada' | 'caso_B_barbecho',
  wind_m_s: number,
  fetchDistance_m: number,
  RH_pct: number
): { Kp: number; windClass: WindClassKey; fetchKey: FetchDistanceKey; rhClassIndex: 0 | 1 | 2 } {
  const windClass: WindClassKey =
    wind_m_s < 2
      ? 'baja_<2'
      : wind_m_s <= 5
        ? 'moderada_2_5'
        : wind_m_s <= 8
          ? 'alta_5_8'
          : 'muy_alta_>8';

  const distances = CLASS_A_PAN_KP_FAO24.distancias_m;
  let nearestDist = distances[0];
  let bestDiff = Math.abs(fetchDistance_m - nearestDist);
  for (const d of distances) {
    const diff = Math.abs(fetchDistance_m - d);
    if (diff < bestDiff) {
      bestDiff = diff;
      nearestDist = d;
    }
  }
  const fetchKey = String(nearestDist) as FetchDistanceKey;

  const rhClassIndex: 0 | 1 | 2 = RH_pct < 40 ? 0 : RH_pct <= 70 ? 1 : 2;
  const Kp = CLASS_A_PAN_KP_FAO24[caseType][windClass][fetchKey][rhClassIndex];
  return { Kp, windClass, fetchKey, rhClassIndex };
}

export function calculateClassAPanET0(input: ClassAPanInput): EngineResult<ClassAPanData> {
  if (input.readings.length === 0) {
    throw new Error('Se requiere al menos una lectura del Tanque Clase A.');
  }

  const dailyEo_mm: Array<{ dia: number; Eo_mm: number }> = [];
  for (let i = 0; i < input.readings.length; i++) {
    const curr = input.readings[i];
    const next = input.readings[i + 1];
    let eo: number;

    if (next) {
      const startLevel = curr.reposicion_mm ?? curr.altura_mm;
      eo = startLevel + curr.lluvia_mm - next.altura_mm;
    } else if (input.finalAltura_mm !== undefined) {
      const startLevel = curr.reposicion_mm ?? curr.altura_mm;
      eo = startLevel + curr.lluvia_mm - input.finalAltura_mm;
    } else if (curr.Eo_mm !== undefined) {
      eo = curr.Eo_mm;
    } else {
      continue;
    }

    dailyEo_mm.push({ dia: curr.dia, Eo_mm: roundTo(Math.max(0, eo), 2) });
  }

  if (dailyEo_mm.length === 0) {
    throw new Error('No se pudieron calcular evaporaciones diarias con las lecturas proporcionadas.');
  }

  const Epan_total_mm = dailyEo_mm.reduce((acc, r) => acc + r.Eo_mm, 0);
  const Epan_avg_mm_d = Epan_total_mm / dailyEo_mm.length;

  const { Kp, windClass, fetchKey, rhClassIndex } = lookupClassAPanKp(
    input.caseType,
    input.wind_m_s,
    input.fetchDistance_m,
    input.RH_pct
  );
  const ET0_avg_mm_d = Kp * Epan_avg_mm_d;

  const steps: CalculationStep[] = [
    {
      label: 'Balance diario del Tanque Clase A',
      formula: 'E_{o,i} = H_{inicial,i} + P_i - H_{i+1}',
      substitution: `${dailyEo_mm.length} días procesados, ΣEpan = ${fmt(Epan_total_mm, 2)} mm`,
      result: `Epan promedio = ${fmt(Epan_avg_mm_d, 2)} mm/d`,
    },
    {
      label: 'Búsqueda de coeficiente Kp (FAO-24)',
      formula: 'K_p = f(\\text{Caso},\\; u_2,\\; d_{barlovento},\\; HR)',
      substitution: `${input.caseType === 'caso_A_cultivada' ? 'Caso A (cultivada)' : 'Caso B (barbecho)'}, viento=${windClass}, d=${fetchKey} m, HR=${input.RH_pct}%`,
      result: `Kp = ${fmt(Kp, 2)}`,
    },
    {
      label: 'Evapotranspiración de referencia (ET₀)',
      formula: 'ET_0 = K_p \\times E_{pan}',
      substitution: `${fmt(Kp, 2)} \\times ${fmt(Epan_avg_mm_d, 2)}`,
      result: `ET₀ = ${fmt(ET0_avg_mm_d, 2)} mm/día`,
    },
  ];

  return {
    data: {
      dailyEo_mm,
      Epan_total_mm: roundTo(Epan_total_mm, 2),
      Epan_avg_mm_d: roundTo(Epan_avg_mm_d, 3),
      windClass,
      fetchKey,
      rhClassIndex,
      Kp,
      ET0_avg_mm_d: roundTo(ET0_avg_mm_d, 3),
    },
    steps,
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'ET₀ estimada por Tanque Clase A',
        value: `${fmt(ET0_avg_mm_d, 2)} mm/d (Kp = ${fmt(Kp, 2)})`,
        classification: `Epan promedio = ${fmt(Epan_avg_mm_d, 2)} mm/d`,
        status: 'optimo',
      },
    ],
    recommendations: [
      'Mantener el nivel del tanque entre 5 y 7.5 cm bajo el borde y libre de algas; si hay cultivos >1 m cerca, ajustar Kp.',
    ],
  };
}

// 2. Complete Daily Penman-Monteith FAO-56
export interface PenmanMonteithFAO56Input {
  Tmax_C: number;
  Tmin_C: number;
  RHmax_pct?: number;
  RHmin_pct?: number;
  RHmean_pct?: number;
  u2_m_s: number; // Wind speed at 2 m height (m/s)
  altitude_m?: number;
  /** Either pass net radiation Rn directly (MJ/m²/d), OR Rs + latitude_deg + dayOfYear */
  Rn_MJ_m2_d?: number;
  Rs_MJ_m2_d?: number;
  latitude_deg?: number; // Negative for southern hemisphere (e.g. -12.085 for La Molina)
  dayOfYear?: number; // 1..366
  G_MJ_m2_d?: number; // Soil heat flux (default 0 for daily step)
}

export interface PenmanMonteithFAO56Data {
  Tmean_C: number;
  es_kPa: number;
  ea_kPa: number;
  vpd_kPa: number;
  delta_kPa_C: number;
  pressure_kPa: number;
  gamma_kPa_C: number;
  Rn_MJ_m2_d: number;
  radiationTerm: number;
  aerodynamicTerm: number;
  ET0_mm_d: number;
}

function saturationVaporPressure(T_C: number): number {
  return 0.6108 * Math.exp((17.27 * T_C) / (T_C + 237.3));
}

export function calculatePenmanMonteithFAO56(
  input: PenmanMonteithFAO56Input
): EngineResult<PenmanMonteithFAO56Data> {
  const {
    Tmax_C,
    Tmin_C,
    RHmax_pct,
    RHmin_pct,
    RHmean_pct,
    u2_m_s,
    altitude_m = 0,
    G_MJ_m2_d = 0,
  } = input;

  const Tmean = (Tmax_C + Tmin_C) / 2;
  const eTmax = saturationVaporPressure(Tmax_C);
  const eTmin = saturationVaporPressure(Tmin_C);
  const es = (eTmax + eTmin) / 2;

  let ea: number;
  if (RHmax_pct !== undefined && RHmin_pct !== undefined) {
    ea = (eTmin * (RHmax_pct / 100) + eTmax * (RHmin_pct / 100)) / 2;
  } else if (RHmean_pct !== undefined) {
    ea = es * (RHmean_pct / 100);
  } else {
    throw new Error('Proporciona (RHmax_pct y RHmin_pct) o RHmean_pct.');
  }

  const vpd = Math.max(0, es - ea);
  const delta = (4098 * saturationVaporPressure(Tmean)) / Math.pow(Tmean + 237.3, 2);
  const P = 101.3 * Math.pow((293 - 0.0065 * altitude_m) / 293, 5.26);
  const gamma = 0.000665 * P;

  let Rn: number;
  if (input.Rn_MJ_m2_d !== undefined) {
    Rn = input.Rn_MJ_m2_d;
  } else if (
    input.Rs_MJ_m2_d !== undefined &&
    input.latitude_deg !== undefined &&
    input.dayOfYear !== undefined
  ) {
    const phi = (Math.PI / 180) * input.latitude_deg;
    const J = input.dayOfYear;
    const dr = 1 + 0.033 * Math.cos(((2 * Math.PI) / 365) * J);
    const decl = 0.409 * Math.sin(((2 * Math.PI) / 365) * J - 1.39);
    const ws = Math.acos(Math.max(-1, Math.min(1, -Math.tan(phi) * Math.tan(decl))));
    const Gsc = 0.082;
    const Ra =
      ((24 * 60) / Math.PI) *
      Gsc *
      dr *
      (ws * Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.sin(ws));
    const Rso = (0.75 + 2e-5 * altitude_m) * Ra;
    const Rns = (1 - 0.23) * input.Rs_MJ_m2_d;
    const sigma = 4.903e-9; // MJ K^-4 m^-2 day^-1
    const tMaxK4 = Math.pow(Tmax_C + 273.16, 4);
    const tMinK4 = Math.pow(Tmin_C + 273.16, 4);
    const rsRatio = Rso > 0 ? Math.min(1, input.Rs_MJ_m2_d / Rso) : 0.7;
    const Rnl =
      sigma * ((tMaxK4 + tMinK4) / 2) * (0.34 - 0.14 * Math.sqrt(Math.max(0, ea))) * (1.35 * rsRatio - 0.35);
    Rn = Rns - Rnl;
  } else {
    throw new Error('Proporciona Rn_MJ_m2_d directamente, o bien Rs_MJ_m2_d + latitude_deg + dayOfYear.');
  }

  const denom = delta + gamma * (1 + 0.34 * u2_m_s);
  const radiationTerm = (0.408 * delta * (Rn - G_MJ_m2_d)) / denom;
  const aerodynamicTerm = (gamma * (900 / (Tmean + 273)) * u2_m_s * vpd) / denom;
  const ET0 = Math.max(0, radiationTerm + aerodynamicTerm);

  const steps: CalculationStep[] = [
    {
      label: 'Presión de vapor y déficit (DPV = es - ea)',
      formula: 'e_s = \\frac{e^\\circ(T_{max}) + e^\\circ(T_{min})}{2} \\quad ; \\quad \\Delta = \\frac{4098\\,e^\\circ(T)}{(T+237.3)^2}',
      substitution: `e_s=${fmt(es, 3)}\\text{ kPa},\\; e_a=${fmt(ea, 3)}\\text{ kPa},\\; \\Delta=${fmt(delta, 4)},\\; \\gamma=${fmt(gamma, 4)}`,
      result: `DPV = ${fmt(vpd, 3)} kPa`,
    },
    {
      label: 'Ecuación de Penman–Monteith FAO-56',
      formula:
        'ET_0 = \\frac{0.408\\,\\Delta(R_n - G) + \\gamma\\frac{900}{T+273}u_2(e_s - e_a)}{\\Delta + \\gamma(1 + 0.34\\,u_2)}',
      substitution: `\\text{Término radiativo} = ${fmt(radiationTerm, 2)} + \\text{Término aerodinámico} = ${fmt(aerodynamicTerm, 2)}`,
      result: `ET₀ = ${fmt(ET0, 2)} mm/día`,
    },
  ];

  return {
    data: {
      Tmean_C: roundTo(Tmean, 2),
      es_kPa: roundTo(es, 4),
      ea_kPa: roundTo(ea, 4),
      vpd_kPa: roundTo(vpd, 4),
      delta_kPa_C: roundTo(delta, 5),
      pressure_kPa: roundTo(P, 3),
      gamma_kPa_C: roundTo(gamma, 5),
      Rn_MJ_m2_d: roundTo(Rn, 3),
      radiationTerm: roundTo(radiationTerm, 3),
      aerodynamicTerm: roundTo(aerodynamicTerm, 3),
      ET0_mm_d: roundTo(ET0, 3),
    },
    steps,
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Evapotranspiración de Referencia (FAO-56)',
        value: `${fmt(ET0, 2)} mm/d`,
        classification:
          ET0 < 3 ? 'Demanda evaporativa baja' : ET0 <= 5.5 ? 'Demanda evaporativa moderada' : 'Demanda evaporativa alta',
        status: ET0 > 6.5 ? 'alerta' : 'optimo',
      },
    ],
    recommendations: [
      'A mayor velocidad del viento (u₂), el término aerodinámico crece porque remueve la capa límite húmeda y aumenta ET₀.',
    ],
  };
}

// 3. Effective Precipitation (USDA SCS & FAO Fiable)
export interface EffectivePrecipitationData {
  Pt_mm: number;
  Pe_USDA_SCS_mm: number;
  Pe_FAO_fiable_mm: number;
}

export function calculateEffectivePrecipitation(
  Pt_monthly_mm: number
): EngineResult<EffectivePrecipitationData> {
  const Pt = Math.max(0, Pt_monthly_mm);
  const Pe_USDA = Pt < 250 ? (Pt * (125 - 0.2 * Pt)) / 125 : 125 + 0.1 * Pt;
  const Pe_FAO = Pt <= 70 ? Math.max(0, 0.6 * Pt - 10) : 0.8 * Pt - 24;

  return {
    data: {
      Pt_mm: roundTo(Pt, 2),
      Pe_USDA_SCS_mm: roundTo(Pe_USDA, 2),
      Pe_FAO_fiable_mm: roundTo(Pe_FAO, 2),
    },
    steps: [
      {
        label: 'Precipitación efectiva — Método USDA SCS',
        formula: Pt < 250 ? 'P_e = P_t\\frac{125 - 0.2\\,P_t}{125}' : 'P_e = 125 + 0.1\\,P_t',
        substitution: `P_t = ${fmt(Pt, 1)}\\text{ mm}`,
        result: `${fmt(Pe_USDA, 2)} mm`,
      },
      {
        label: 'Precipitación efectiva — Método FAO fiable',
        formula: Pt <= 70 ? 'P_e = \\max(0,\\; 0.6\\,P_t - 10)' : 'P_e = 0.8\\,P_t - 24',
        substitution: `P_t = ${fmt(Pt, 1)}\\text{ mm}`,
        result: `${fmt(Pe_FAO, 2)} mm`,
      },
    ],
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Precipitación efectiva mensual',
        value: `USDA: ${fmt(Pe_USDA, 1)} mm | FAO: ${fmt(Pe_FAO, 1)} mm`,
        classification: Pt === 0 ? 'Condición árida (Pe = 0)' : 'Aporte pluvial efectivo',
        status: 'optimo',
      },
    ],
    recommendations: [
      'En la Costa árida del Perú usualmente se asume Pe = 0 mm; en Sierra y Selva descontar Pe para no sobredimensionar el riego.',
    ],
  };
}

// 4. Crop Water Demand Across Phenological Stages
export interface CropStageDemandInput {
  etapa: string;
  dias: number;
  Kc: number;
  ETo_mes: number;
  Pe_mm?: number;
}

export interface CropStageDemandBreakdown {
  etapa: string;
  dias: number;
  Kc: number;
  ETo_mm_d: number;
  ETc_mm_d: number;
  lamina_bruta_ETc_mm: number;
  Pe_mm: number;
  lamina_neta_mm: number;
  acumulado_mm: number;
}

export interface CropWaterDemandData {
  totalDays: number;
  stages: CropStageDemandBreakdown[];
  totalETc_mm: number;
  totalNetDemand_mm: number;
  totalVolume_m3_ha: number;
  peakETc_mm_d: number;
  peakStage: string;
}

export function calculateCropWaterDemand(
  stagesInput: CropStageDemandInput[]
): EngineResult<CropWaterDemandData> {
  if (stagesInput.length === 0) {
    throw new Error('Debe incluir al menos una etapa fenológica.');
  }

  let totalDays = 0;
  let totalETc_mm = 0;
  let totalNetDemand_mm = 0;
  let peakETc_mm_d = 0;
  let peakStage = stagesInput[0].etapa;

  const stages: CropStageDemandBreakdown[] = [];
  const steps: CalculationStep[] = [];

  for (const s of stagesInput) {
    const ETc_mm_d = s.ETo_mes * s.Kc;
    const lamina_ETc = ETc_mm_d * s.dias;
    const Pe = s.Pe_mm ?? 0;
    const lamina_neta = Math.max(0, lamina_ETc - Pe);

    totalDays += s.dias;
    totalETc_mm += lamina_ETc;
    totalNetDemand_mm += lamina_neta;

    if (ETc_mm_d > peakETc_mm_d) {
      peakETc_mm_d = ETc_mm_d;
      peakStage = s.etapa;
    }

    stages.push({
      etapa: s.etapa,
      dias: s.dias,
      Kc: s.Kc,
      ETo_mm_d: s.ETo_mes,
      ETc_mm_d: roundTo(ETc_mm_d, 3),
      lamina_bruta_ETc_mm: roundTo(lamina_ETc, 2),
      Pe_mm: roundTo(Pe, 2),
      lamina_neta_mm: roundTo(lamina_neta, 2),
      acumulado_mm: roundTo(totalNetDemand_mm, 2),
    });

    steps.push({
      label: `${s.etapa} (${s.dias} d)`,
      formula: 'L = ET_0 \\times K_c \\times \\text{días}',
      substitution: `${fmt(s.ETo_mes, 2)} \\times ${fmt(s.Kc, 2)} \\times ${s.dias}`,
      result: `${fmt(lamina_ETc, 2)} mm (acum: ${fmt(totalNetDemand_mm, 2)} mm)`,
    });
  }

  const totalVolume_m3_ha = totalNetDemand_mm * 10;

  return {
    data: {
      totalDays,
      stages,
      totalETc_mm: roundTo(totalETc_mm, 2),
      totalNetDemand_mm: roundTo(totalNetDemand_mm, 2),
      totalVolume_m3_ha: roundTo(totalVolume_m3_ha, 1),
      peakETc_mm_d: roundTo(peakETc_mm_d, 2),
      peakStage,
    },
    steps,
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Demanda hídrica acumulada del ciclo',
        value: `${fmt(totalNetDemand_mm, 2)} mm (${fmt(totalVolume_m3_ha, 1)} m³/ha)`,
        classification: `Ciclo de ${totalDays} días`,
        status: 'optimo',
      },
      {
        parameter: 'Demanda pico diaria (diseño hidráulico)',
        value: `${fmt(peakETc_mm_d, 2)} mm/día`,
        classification: `Etapa crítica: ${peakStage}`,
        status: 'optimo',
      },
    ],
    recommendations: [
      `Dimensionar el caudal máximo del sistema para cubrir la demanda pico de ${fmt(peakETc_mm_d, 2)} mm/día durante "${peakStage}".`,
    ],
  };
}
