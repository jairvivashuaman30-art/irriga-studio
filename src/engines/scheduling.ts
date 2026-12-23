import {
  APPLICATION_EFFICIENCY_EA_RLAF,
  type EaTextureKey,
  type RootDepthBandKey,
} from '../data/referenceTables';
import type {
  CalculationStep,
  DiagnosticItem,
  EngineResult,
  SoilMoistureBasis,
  StatusLevel,
} from '../types/irrigation';
import { clamp, fmt, roundTo, worstStatus } from './_helpers';

// 1. Shaded Area Fraction (FAS) and 4 Localization Coefficient (Kl) Methods
export interface LocalizationCoefficientInput {
  canopyDiameter_m?: number;
  rowSpacing_m?: number;
  plantSpacing_m?: number;
  FAS_direct?: number; // Optional direct FAS (0..1)
  isHerbaceous?: boolean;
}

export interface LocalizationCoefficientData {
  canopyArea_m2: number | null;
  plantingFrame_m2: number | null;
  FAS: number;
  FAS_pct: number;
  klMethods: {
    aljbury: number;
    decroix: number;
    hoare: number;
    keller: number;
  };
  klRecommended: number;
  useFullCanopyRule: boolean;
}

export function calculateLocalizationCoefficient(
  input: LocalizationCoefficientInput
): EngineResult<LocalizationCoefficientData> {
  let FAS: number;
  let canopyArea_m2: number | null = null;
  let plantingFrame_m2: number | null = null;
  const steps: CalculationStep[] = [];

  if (input.FAS_direct !== undefined) {
    FAS = clamp(input.FAS_direct, 0, 1);
  } else if (
    input.canopyDiameter_m !== undefined &&
    input.rowSpacing_m !== undefined &&
    input.plantSpacing_m !== undefined
  ) {
    canopyArea_m2 = (Math.PI * Math.pow(input.canopyDiameter_m, 2)) / 4;
    plantingFrame_m2 = input.rowSpacing_m * input.plantSpacing_m;
    FAS = clamp(canopyArea_m2 / plantingFrame_m2, 0, 1);
    steps.push({
      label: 'Fracción de Área Sombreada (FAS)',
      formula: 'FAS = \\frac{\\pi d^2 / 4}{S_{hilera} \\times S_{planta}}',
      substitution: `\\frac{${fmt(canopyArea_m2, 2)}}{${fmt(plantingFrame_m2, 2)}}`,
      result: `FAS = ${fmt(FAS, 3)} (${fmt(FAS * 100, 1)}%)`,
    });
  } else {
    throw new Error('Proporciona canopyDiameter_m + rowSpacing_m + plantSpacing_m, o FAS_direct.');
  }

  const aljbury = Math.min(1, 1.34 * FAS);
  const decroix = Math.min(1, 0.1 + FAS);
  const hoare = Math.min(1, FAS + 0.5 * (1 - FAS));
  const keller = Math.min(1, FAS + 0.15 * (1 - FAS));

  const useFullCanopyRule = Boolean(input.isHerbaceous || FAS > 0.7);
  // Recommended average of Decroix and Keller (standard in course when not full canopy)
  const klRecommended = useFullCanopyRule ? 1.0 : (decroix + keller) / 2;

  steps.push({
    label: 'Los 4 métodos de Coeficiente de Localización (Kl)',
    formula:
      '\\text{Aljbury}=1.34\\,FAS \\;|\\; \\text{Decroix}=0.1+FAS \\;|\\; \\text{Hoare}=FAS+0.5(1-FAS) \\;|\\; \\text{Keller}=FAS+0.15(1-FAS)',
    result: `Aljbury=${fmt(aljbury, 2)} | Decroix=${fmt(decroix, 2)} | Hoare=${fmt(hoare, 2)} | Keller=${fmt(keller, 2)}`,
  });

  return {
    data: {
      canopyArea_m2: canopyArea_m2 !== null ? roundTo(canopyArea_m2, 3) : null,
      plantingFrame_m2: plantingFrame_m2 !== null ? roundTo(plantingFrame_m2, 2) : null,
      FAS: roundTo(FAS, 4),
      FAS_pct: roundTo(FAS * 100, 2),
      klMethods: {
        aljbury: roundTo(aljbury, 3),
        decroix: roundTo(decroix, 3),
        hoare: roundTo(hoare, 3),
        keller: roundTo(keller, 3),
      },
      klRecommended: roundTo(klRecommended, 3),
      useFullCanopyRule,
    },
    steps,
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Coeficiente de Localización (Kl)',
        value: `FAS = ${fmt(FAS * 100, 1)}% → Kl sugerido = ${fmt(klRecommended, 2)}`,
        classification: useFullCanopyRule
          ? 'Cultivo herbáceo o FAS > 70% → usar Kl = 1.0'
          : 'Frutal/árbol joven con cobertura parcial',
        status: 'optimo',
      },
    ],
    recommendations: [
      useFullCanopyRule
        ? 'Por ser cultivo herbáceo o superar 70% de sombra, aplica Kl = 1.0.'
        : 'En frutales jóvenes, comparar Decroix y Keller; evitar sobreestimar con Hoare en climas áridos.',
    ],
  };
}

// 2. Lookup Ea from FAO/RLAF table
export function lookupApplicationEfficiencyEa(
  climate: 'clima_arido' | 'clima_humedo',
  rootDepth_m: number,
  texture: EaTextureKey
): number {
  const depthKey: RootDepthBandKey =
    rootDepth_m < 0.75 ? '<0.75' : rootDepth_m <= 1.5 ? '0.75-1.50' : '>1.50';
  return APPLICATION_EFFICIENCY_EA_RLAF[climate][depthKey][texture];
}

// 3. Full RLAF Irrigation Scheduling Engine (Rule 6 applied!)
export interface IrrigationScheduleInput {
  ET0_mm_d: number;
  Kc: number;
  Kl?: number; // default 1.0
  Pe_mm_d?: number; // default 0
  Gw_mm_d?: number; // default 0
  Ea: number; // decimal 0..1 (e.g. 0.90)
  FL: number; // decimal 0..1 (e.g. 0.10)
  CU: number; // decimal 0..1 (e.g. 0.90)
  // System hydraulics
  Qe_Lh: number; // Caudal por emisor (L/h)
  n_lat_per_row?: number; // Número de laterales por hilera (default 1)
  Sl_m: number; // Distanciamiento entre hileras / laterales principales (m)
  Sg_m: number; // Distanciamiento entre goteros (m)
  area_ha?: number; // Área del sector (ha, default 1)
  // Optional soil & PSM for frequency (Fr)
  wettedStripWidth_m?: number; // Ancho de franja húmeda (m)
  PSM_direct_pct?: number; // Or direct % de suelo mojado
  soil?: {
    CC: number;
    PMP: number;
    basis: SoilMoistureBasis;
    Da?: number;
    Z_cm: number;
    stoniness_pct?: number;
    UR: number; // umbral de riego p (0..1)
  };
}

export interface IrrigationScheduleData {
  ETc_loc_mm_d: number;
  Nn_mm_d: number;
  K_loss: number;
  Nt_mm_d: number;
  Nt_m3_ha_d: number;
  Nt_sector_m3_d: number;
  Ps_mm_h: number;
  numEmitters: number;
  Q_sector_m3_h: number;
  TR_h_d: number;
  TR_min_d: number;
  TR_from_sector_h_d: number;
  PSM_pct: number | null;
  LA_loc_mm: number | null;
  Fr_days: number | null;
}

export function calculateIrrigationSchedule(
  input: IrrigationScheduleInput
): EngineResult<IrrigationScheduleData> {
  const {
    ET0_mm_d,
    Kc,
    Kl = 1.0,
    Pe_mm_d = 0,
    Gw_mm_d = 0,
    Ea,
    FL,
    CU,
    Qe_Lh,
    n_lat_per_row = 1,
    Sl_m,
    Sg_m,
    area_ha = 1,
  } = input;

  if (Sl_m <= 0 || Sg_m <= 0 || Qe_Lh <= 0 || CU <= 0 || area_ha <= 0) {
    throw new Error('Sl, Sg, Qe, CU y área deben ser mayores que cero.');
  }

  const steps: CalculationStep[] = [];
  const diagnostics: DiagnosticItem[] = [];
  const recommendations: string[] = [];

  const ETc_loc_mm_d = ET0_mm_d * Kc * Kl;
  const Nn_mm_d = Math.max(0, ETc_loc_mm_d - Pe_mm_d - Gw_mm_d);
  const K_loss = Math.max(1 - Ea, FL);
  const denom = (1 - K_loss) * CU;
  if (denom <= 0) {
    throw new Error('(1 - K) × CU debe ser mayor que cero.');
  }
  const Nt_mm_d = Nn_mm_d / denom;
  const Nt_m3_ha_d = Nt_mm_d * 10;
  const Nt_sector_m3_d = Nt_m3_ha_d * area_ha;

  // Rule 6 (Audit): dimensionally clean Ps (mm/h) and area-consistent sector flow
  const Ps_mm_h = (Qe_Lh * n_lat_per_row) / (Sl_m * Sg_m);
  const numEmitters = ((area_ha * 10000) / Sl_m) * (n_lat_per_row / Sg_m);
  const Q_sector_m3_h = (numEmitters * Qe_Lh) / 1000;
  const TR_h_d = Nt_mm_d / Ps_mm_h;
  const TR_from_sector_h_d = Nt_sector_m3_d / Q_sector_m3_h;
  const TR_min_d = TR_h_d * 60;

  steps.push(
    {
      label: 'Necesidad Neta de riego (Nn)',
      formula: 'N_n = ET_0 \\cdot K_c \\cdot K_l - P_e - G_w',
      substitution: `${fmt(ET0_mm_d, 2)} \\times ${fmt(Kc, 2)} \\times ${fmt(Kl, 2)} - ${fmt(Pe_mm_d, 2)} - ${fmt(Gw_mm_d, 2)}`,
      result: `Nn = ${fmt(Nn_mm_d, 2)} mm/día`,
    },
    {
      label: 'Necesidad Total / Bruta (Nt)',
      formula: 'K = \\max(1 - E_a,\\; FL) \\quad ; \\quad N_t = \\frac{N_n}{(1 - K) \\cdot CU}',
      substitution: `K = \\max(${fmt(1 - Ea, 3)},\\; ${fmt(FL, 3)}) = ${fmt(K_loss, 3)} \\Rightarrow N_t = \\frac{${fmt(Nn_mm_d, 2)}}{(${fmt(1 - K_loss, 3)})(${fmt(CU, 2)})}`,
      result: `Nt = ${fmt(Nt_mm_d, 2)} mm/día = ${fmt(Nt_m3_ha_d, 1)} m³/ha/día`,
    },
    {
      label: 'Precipitación del sistema (Ps) y Caudal del sector (Q_sector)',
      formula: 'P_s = \\frac{Q_e \\cdot n_{lat}}{S_l \\cdot S_g} \\quad ; \\quad Q_{sector} = \\frac{\\#\\text{goteros} \\cdot Q_e}{1000}',
      substitution: `P_s = \\frac{${Qe_Lh} \\times ${n_lat_per_row}}{${Sl_m} \\times ${Sg_m}} = ${fmt(Ps_mm_h, 2)}\\text{ mm/h},\\; A = ${area_ha}\\text{ ha} \\Rightarrow Q_{sector} = ${fmt(Q_sector_m3_h, 2)}\\text{ m}^3/\\text{h}`,
      result: `Ps = ${fmt(Ps_mm_h, 2)} mm/h | Q_sector = ${fmt(Q_sector_m3_h, 2)} m³/h`,
    },
    {
      label: 'Tiempo de Riego diario (TR)',
      formula: 'TR = \\frac{N_t\\text{ (mm/d)}}{P_s\\text{ (mm/h)}} = \\frac{N_t\\text{ (m}^3/\\text{ha/d)} \\times A\\text{ (ha)}}{Q_{sector}\\text{ (m}^3/\\text{h)}}',
      substitution: `\\frac{${fmt(Nt_mm_d, 2)}}{${fmt(Ps_mm_h, 2)}} = \\frac{${fmt(Nt_sector_m3_d, 2)}}{${fmt(Q_sector_m3_h, 2)}}`,
      result: `TR = ${fmt(TR_h_d, 2)} h/día (${fmt(TR_min_d, 0)} min/día)`,
    }
  );

  // PSM & Frequency (Fr)
  let PSM_pct: number | null = input.PSM_direct_pct ?? null;
  if (PSM_pct === null && input.wettedStripWidth_m !== undefined) {
    PSM_pct = clamp((input.wettedStripWidth_m / Sl_m) * 100, 0, 100);
  }

  let LA_loc_mm: number | null = null;
  let Fr_days: number | null = null;
  if (input.soil && PSM_pct !== null) {
    const { CC, PMP, basis, Da = 1.4, Z_cm, stoniness_pct = 0, UR } = input.soil;
    const factorPed = 1 - stoniness_pct / 100;
    const adCm =
      basis === 'gravimetric'
        ? ((CC - PMP) / 100) * Da * Z_cm * factorPed
        : ((CC - PMP) / 100) * Z_cm * factorPed;
    LA_loc_mm = adCm * 10 * UR * (PSM_pct / 100);
    Fr_days = Nn_mm_d > 0 ? Math.floor(LA_loc_mm / Nn_mm_d) : null;

    steps.push(
      {
        label: 'Porcentaje de Suelo Mojado (PSM) y Lámina Localizada (LA)',
        formula: 'L_{A,loc} = AD\\text{ (mm)} \\times UR \\times \\frac{PSM}{100}',
        substitution: `${fmt(adCm * 10, 1)} \\times ${UR} \\times ${fmt(PSM_pct / 100, 3)}`,
        result: `PSM = ${fmt(PSM_pct, 1)}% | LA = ${fmt(LA_loc_mm, 2)} mm`,
      },
      {
        label: 'Frecuencia de Riego (Fr — redondeo al entero inferior)',
        formula: 'Fr = \\lfloor L_{A,loc} / N_n \\rfloor',
        substitution: `\\lfloor ${fmt(LA_loc_mm, 2)} / ${fmt(Nn_mm_d, 2)} \\rfloor`,
        result: Fr_days !== null ? `${Fr_days} día(s)` : '—',
      }
    );
  }

  const trStatus: StatusLevel = TR_h_d <= 12 ? 'optimo' : TR_h_d <= 20 ? 'alerta' : 'critico';
  const psmStatus: StatusLevel =
    PSM_pct === null ? 'optimo' : PSM_pct >= 25 ? 'optimo' : 'alerta';

  diagnostics.push(
    {
      parameter: 'Tiempo de riego diario (TR)',
      value: `${fmt(TR_h_d, 2)} h/día (${fmt(TR_min_d, 0)} min)`,
      classification:
        TR_h_d <= 12
          ? 'Jornada de riego operativa'
          : TR_h_d <= 20
            ? 'Jornada prolongada (evaluar turnos)'
            : 'Crítico (>20 h/día — redimensionar Ps o dividir sectores)',
      status: trStatus,
    },
    {
      parameter: 'Factor limitante de pérdidas (K)',
      value: `${fmt(K_loss * 100, 1)}%`,
      classification: FL > 1 - Ea ? 'Controlado por Fracción de Lavado (FL)' : 'Controlado por Eficiencia de Aplicación (1 - Ea)',
      status: 'optimo',
    }
  );

  if (PSM_pct !== null) {
    diagnostics.push({
      parameter: 'Porcentaje de Suelo Mojado (PSM)',
      value: `${fmt(PSM_pct, 1)}%`,
      classification:
        PSM_pct < 25
          ? 'Bajo (<25% — riesgo de anclaje o estrés)'
          : PSM_pct <= 35
            ? 'Rango típico frutales marco amplio (25–35%)'
            : PSM_pct <= 60
              ? 'Rango típico marco medio (40–60%)'
              : 'Alta cobertura húmeda (>60%)',
      status: psmStatus,
    });
  }

  if (Fr_days !== null && Fr_days < 1) {
    recommendations.push('Fr < 1 día: el suelo retiene menos de la demanda diaria; aplicar riego por pulsos (2 a 4 pulsos/día).');
  } else if (Fr_days !== null) {
    recommendations.push(`Programar riego cada ${Fr_days} día(s) aplicando ${fmt(TR_h_d * Fr_days, 2)} h por turno.`);
  }

  return {
    data: {
      ETc_loc_mm_d: roundTo(ETc_loc_mm_d, 3),
      Nn_mm_d: roundTo(Nn_mm_d, 3),
      K_loss: roundTo(K_loss, 4),
      Nt_mm_d: roundTo(Nt_mm_d, 3),
      Nt_m3_ha_d: roundTo(Nt_m3_ha_d, 2),
      Nt_sector_m3_d: roundTo(Nt_sector_m3_d, 2),
      Ps_mm_h: roundTo(Ps_mm_h, 3),
      numEmitters: Math.round(numEmitters),
      Q_sector_m3_h: roundTo(Q_sector_m3_h, 3),
      TR_h_d: roundTo(TR_h_d, 3),
      TR_min_d: roundTo(TR_min_d, 1),
      TR_from_sector_h_d: roundTo(TR_from_sector_h_d, 3),
      PSM_pct: PSM_pct !== null ? roundTo(PSM_pct, 2) : null,
      LA_loc_mm: LA_loc_mm !== null ? roundTo(LA_loc_mm, 2) : null,
      Fr_days,
    },
    steps,
    status: worstStatus(trStatus, psmStatus),
    diagnostics,
    recommendations,
    debugNotes: [
      'Regla de depuración #6 aplicada: Ps (mm/h) = (Qe·n_lat)/(Sl·Sg) y TR = Nt(mm/d)/Ps = (Nt(m³/ha)·A)/Q_sector para cualquier área A.',
    ],
  };
}
