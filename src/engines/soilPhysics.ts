import type {
  CalculationStep,
  DiagnosticItem,
  EngineResult,
  SoilHorizonInput,
  SoilMoistureBasis,
  StatusLevel,
} from '../types/irrigation';
import { clamp, fmt, roundTo, worstStatus } from './_helpers';

// 1. Hydrodynamic variables from a physical soil sample
export interface SoilSampleInput {
  Msh_g: number; // Masa de suelo húmedo (g)
  Mss_g: number; // Masa de suelo seco (g)
  Vt_cm3: number; // Volumen total de la muestra (cm³)
  Dp_g_cm3?: number; // Densidad de partícula (default 2.65 g/cm³)
  Z_cm?: number; // Profundidad/altura de la muestra o perfil (cm)
  area_cm2?: number; // Área transversal (cm²) opcional para derivar Z = Vt / A
}

export interface SoilSampleData {
  Mw_g: number;
  Mss_g: number;
  Vt_cm3: number;
  theta_g_pct: number;
  Da_g_cm3: number; // Regla #5: siempre símbolo Da
  Dp_g_cm3: number;
  theta_v_pct: number;
  porosity_pct: number;
  Ea_pct: number;
  saturation_pct: number;
  degreeOfSaturation_pct: number;
  Z_cm: number | null;
  La_cm: number | null;
  La_mm: number | null;
}

export function calculateHydrodynamicSample(
  input: SoilSampleInput
): EngineResult<SoilSampleData> {
  const { Msh_g, Mss_g, Vt_cm3, Dp_g_cm3 = 2.65 } = input;
  if (Mss_g <= 0 || Vt_cm3 <= 0 || Dp_g_cm3 <= 0) {
    throw new Error('Mss, Vt y Dp deben ser mayores que cero.');
  }

  const Mw_g = Msh_g - Mss_g;
  const theta_g_pct = (Mw_g / Mss_g) * 100;
  const Da_g_cm3 = Mss_g / Vt_cm3;
  const theta_v_pct = theta_g_pct * Da_g_cm3; // Dw = 1 g/cm³
  // Regla #5 (Auditoría): paréntesis explícitos en Porosidad
  const porosity_pct = (1 - Da_g_cm3 / Dp_g_cm3) * 100;
  const Ea_pct = porosity_pct - theta_v_pct;
  const saturation_pct = porosity_pct;
  const degreeOfSaturation_pct = porosity_pct > 0 ? (theta_v_pct / porosity_pct) * 100 : 0;

  const Z_cm = input.Z_cm ?? (input.area_cm2 && input.area_cm2 > 0 ? Vt_cm3 / input.area_cm2 : null);
  const La_cm = Z_cm !== null ? (theta_v_pct / 100) * Z_cm : null;
  const La_mm = La_cm !== null ? La_cm * 10 : null;

  const steps: CalculationStep[] = [
    {
      label: 'Humedad gravimétrica (θg)',
      formula: '\\theta_g(\\%) = \\frac{M_{sh} - M_{ss}}{M_{ss}} \\times 100',
      substitution: `\\frac{${fmt(Msh_g, 2)} - ${fmt(Mss_g, 2)}}{${fmt(Mss_g, 2)}} \\times 100`,
      result: `${fmt(theta_g_pct, 2)}%`,
    },
    {
      label: 'Densidad aparente (Da)',
      formula: 'D_a = \\frac{M_{ss}}{V_t}',
      substitution: `\\frac{${fmt(Mss_g, 2)}}{${fmt(Vt_cm3, 2)}}`,
      result: `${fmt(Da_g_cm3, 3)} g/cm³`,
    },
    {
      label: 'Humedad volumétrica (θv)',
      formula: '\\theta_v(\\%) = \\theta_g \\times \\frac{D_a}{D_w}',
      substitution: `${fmt(theta_g_pct, 2)} \\times ${fmt(Da_g_cm3, 3)}`,
      result: `${fmt(theta_v_pct, 2)}%`,
    },
    {
      label: 'Porosidad total (P)',
      formula: 'P(\\%) = \\left(1 - \\frac{D_a}{D_p}\\right) \\times 100',
      substitution: `\\left(1 - \\frac{${fmt(Da_g_cm3, 3)}}{${fmt(Dp_g_cm3, 2)}}\\right) \\times 100`,
      result: `${fmt(porosity_pct, 2)}%`,
    },
    {
      label: 'Espacio aéreo (Ea)',
      formula: 'E_a(\\%) = P - \\theta_v',
      substitution: `${fmt(porosity_pct, 2)} - ${fmt(theta_v_pct, 2)}`,
      result: `${fmt(Ea_pct, 2)}%`,
    },
  ];

  if (La_cm !== null && La_mm !== null && Z_cm !== null) {
    steps.push({
      label: 'Lámina de agua almacenada (La)',
      formula: 'L_a = \\frac{\\theta_v}{100} \\times Z',
      substitution: `${fmt(theta_v_pct / 100, 4)} \\times ${fmt(Z_cm, 2)}\\text{ cm}`,
      result: `${fmt(La_cm, 2)} cm (${fmt(La_mm, 1)} mm)`,
    });
  }

  const eaStatus: StatusLevel = Ea_pct >= 12 ? 'optimo' : Ea_pct >= 8 ? 'alerta' : 'critico';
  const daStatus: StatusLevel = Da_g_cm3 <= 1.6 ? 'optimo' : Da_g_cm3 <= 1.75 ? 'alerta' : 'critico';

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Aireación del suelo (Ea)',
      value: `${fmt(Ea_pct, 2)}%`,
      classification:
        Ea_pct >= 12
          ? 'Aireación adecuada (≥12%)'
          : Ea_pct >= 8
            ? 'Aireación limitada (8–12%)'
            : 'Riesgo de anoxia radicular (<8%)',
      status: eaStatus,
    },
    {
      parameter: 'Densidad aparente (Da)',
      value: `${fmt(Da_g_cm3, 3)} g/cm³`,
      classification:
        Da_g_cm3 <= 1.6
          ? 'Sin indicios de compactación severa'
          : Da_g_cm3 <= 1.75
            ? 'Compactación moderada'
            : 'Compactación alta (posible pie de arado)',
      status: daStatus,
    },
  ];

  const recommendations: string[] = [];
  if (eaStatus !== 'optimo') {
    recommendations.push(
      'El espacio aéreo es inferior al 12% mínimo deseable: evitar riegos excesivos y mejorar drenaje o estructura.'
    );
  }
  if (daStatus !== 'optimo') {
    recommendations.push('Evaluar subsolado o incorporación de materia orgánica para recuperar macroporosidad.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Balance trifásico saludable (adecuada porosidad y aireación radicular).');
  }

  return {
    data: {
      Mw_g: roundTo(Mw_g, 3),
      Mss_g: roundTo(Mss_g, 3),
      Vt_cm3: roundTo(Vt_cm3, 3),
      theta_g_pct: roundTo(theta_g_pct, 2),
      Da_g_cm3: roundTo(Da_g_cm3, 3),
      Dp_g_cm3: roundTo(Dp_g_cm3, 2),
      theta_v_pct: roundTo(theta_v_pct, 2),
      porosity_pct: roundTo(porosity_pct, 2),
      Ea_pct: roundTo(Ea_pct, 2),
      saturation_pct: roundTo(saturation_pct, 2),
      degreeOfSaturation_pct: roundTo(degreeOfSaturation_pct, 2),
      Z_cm: Z_cm !== null ? roundTo(Z_cm, 2) : null,
      La_cm: La_cm !== null ? roundTo(La_cm, 3) : null,
      La_mm: La_mm !== null ? roundTo(La_mm, 2) : null,
    },
    steps,
    status: worstStatus(eaStatus, daStatus),
    diagnostics,
    recommendations,
    debugNotes: [
      'Regla de depuración #5 aplicada: P(%) = (1 - Da/Dp) × 100 con paréntesis explícitos y símbolo Da.',
    ],
  };
}

// 2. FAO-56 Depletion Threshold Adjustment
export function adjustDepletionThresholdFAO56(
  p_table: number,
  ETc_mm_d: number
): EngineResult<{ p_table: number; ETc_mm_d: number; p_raw: number; p_adjusted: number }> {
  const p_raw = p_table + 0.04 * (5 - ETc_mm_d);
  const p_adjusted = clamp(p_raw, 0.1, 0.8);

  return {
    data: {
      p_table,
      ETc_mm_d,
      p_raw: roundTo(p_raw, 4),
      p_adjusted: roundTo(p_adjusted, 4),
    },
    steps: [
      {
        label: 'Ajuste FAO-56 del umbral de agotamiento (p)',
        formula: 'p = \\text{clamp}\\left(p_{tabla} + 0.04(5 - ET_c),\\; 0.10,\\; 0.80\\right)',
        substitution: `${fmt(p_table, 2)} + 0.04(5 - ${fmt(ETc_mm_d, 2)}) = ${fmt(p_raw, 4)}`,
        result: `p = ${fmt(p_adjusted, 3)}`,
      },
    ],
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Umbral de riego ajustado (p)',
        value: `${fmt(p_adjusted * 100, 1)}% (${fmt(p_adjusted, 3)})`,
        classification:
          ETc_mm_d > 5
            ? 'Demanda alta → umbral reducido (riegos más frecuentes)'
            : ETc_mm_d < 5
              ? 'Demanda baja → umbral ampliado'
              : 'Sin cambio respecto a tabla (ETc = 5 mm/d)',
        status: 'optimo',
      },
    ],
    recommendations: [
      'En días de alta ETc (>5 mm/d), las raíces necesitan un umbral p menor para evitar estrés hídrico vespertino.',
    ],
  };
}

// 3. Multi-horizon Stratified Available Water (AD), AFA & Irrigation Depth (Lr)
export interface StratifiedIrrigationDepthInput {
  horizons: SoilHorizonInput[];
  /** Direct depletion fraction p (0..1). If omitted, p_table + ETc_mm_d will be used. */
  p?: number;
  p_table?: number;
  ETc_mm_d?: number;
}

export interface HorizonDepthBreakdown {
  name: string;
  thickness_cm: number;
  basis: SoilMoistureBasis;
  stoninessFactor: number;
  AD_cm: number;
  AD_mm: number;
  AFA_cm: number;
  Lr_mm: number;
}

export interface StratifiedIrrigationDepthData {
  p_used: number;
  totalDepth_cm: number;
  horizonsBreakdown: HorizonDepthBreakdown[];
  AD_cm: number;
  AD_mm: number;
  AD_m3_ha: number;
  AFA_cm: number;
  Lr_cm: number;
  Lr_mm: number;
  Lr_m3_ha: number;
}

export function calculateIrrigationDepth(
  input: StratifiedIrrigationDepthInput
): EngineResult<StratifiedIrrigationDepthData> {
  if (input.horizons.length === 0) {
    throw new Error('Debe especificar al menos un horizonte de suelo.');
  }

  let p_used: number;
  const steps: CalculationStep[] = [];

  if (input.p !== undefined) {
    p_used = input.p;
  } else if (input.p_table !== undefined && input.ETc_mm_d !== undefined) {
    const adj = adjustDepletionThresholdFAO56(input.p_table, input.ETc_mm_d);
    p_used = adj.data.p_adjusted;
    steps.push(...adj.steps);
  } else if (input.p_table !== undefined) {
    p_used = input.p_table;
  } else {
    throw new Error('Debe proporcionar p o p_table.');
  }

  let totalAD_cm = 0;
  let totalAFA_cm = 0;
  let totalDepth_cm = 0;
  const horizonsBreakdown: HorizonDepthBreakdown[] = [];

  input.horizons.forEach((h, idx) => {
    const name = h.name ?? `Horizonte ${idx + 1}`;
    const stoniness = h.stoniness_pct ?? 0;
    const factorPed = 1 - stoniness / 100;
    let adCm: number;

    if (h.basis === 'gravimetric') {
      if (h.Da === undefined || h.Da <= 0) {
        throw new Error(`El horizonte "${name}" está en base gravimétrica y requiere Da > 0.`);
      }
      adCm = ((h.CC - h.PMP) / 100) * h.Da * h.thickness_cm * factorPed;
      steps.push({
        label: `Agua disponible — ${name} (base gravimétrica)`,
        formula: 'AD = \\frac{CC_g - PMP_g}{100} \\times D_a \\times Z \\times (1 - P_{ped}/100)',
        substitution: `\\frac{${h.CC} - ${h.PMP}}{100} \\times ${h.Da} \\times ${h.thickness_cm} \\times ${fmt(factorPed, 2)}`,
        result: `AD = ${fmt(adCm, 3)} cm (${fmt(adCm * 10, 2)} mm)`,
      });
    } else {
      adCm = ((h.CC - h.PMP) / 100) * h.thickness_cm * factorPed;
      steps.push({
        label: `Agua disponible — ${name} (base volumétrica)`,
        formula: 'AD = \\frac{CC_v - PMP_v}{100} \\times Z \\times (1 - P_{ped}/100)',
        substitution: `\\frac{${h.CC} - ${h.PMP}}{100} \\times ${h.thickness_cm} \\times ${fmt(factorPed, 2)}`,
        result: `AD = ${fmt(adCm, 3)} cm (${fmt(adCm * 10, 2)} mm)`,
      });
    }

    const afaCm = adCm * p_used;
    totalAD_cm += adCm;
    totalAFA_cm += afaCm;
    totalDepth_cm += h.thickness_cm;

    horizonsBreakdown.push({
      name,
      thickness_cm: h.thickness_cm,
      basis: h.basis,
      stoninessFactor: roundTo(factorPed, 4),
      AD_cm: roundTo(adCm, 3),
      AD_mm: roundTo(adCm * 10, 2),
      AFA_cm: roundTo(afaCm, 3),
      Lr_mm: roundTo(afaCm * 10, 2),
    });
  });

  const AD_mm = totalAD_cm * 10;
  const AD_m3_ha = AD_mm * 10;
  const Lr_cm = totalAFA_cm;
  const Lr_mm = Lr_cm * 10;
  const Lr_m3_ha = Lr_mm * 10;

  steps.push({
    label: 'Lámina de riego total (AFA = Lr)',
    formula: 'L_r = AD_{total} \\times p',
    substitution: `${fmt(totalAD_cm, 3)}\\text{ cm} \\times ${fmt(p_used, 3)}`,
    result: `${fmt(Lr_cm, 3)} cm = ${fmt(Lr_mm, 2)} mm = ${fmt(Lr_m3_ha, 1)} m³/ha`,
  });

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Agua Disponible Total (AD)',
      value: `${fmt(totalAD_cm, 2)} cm (${fmt(AD_mm, 1)} mm)`,
      classification: `${input.horizons.length} horizonte(s), Z = ${fmt(totalDepth_cm, 0)} cm`,
      status: 'optimo',
    },
    {
      parameter: 'Lámina de Riego / AFA (Lr)',
      value: `${fmt(Lr_mm, 2)} mm (${fmt(Lr_m3_ha, 1)} m³/ha)`,
      classification: `Umbral p = ${fmt(p_used, 2)}`,
      status: Lr_mm > 0 ? 'optimo' : 'critico',
    },
  ];

  return {
    data: {
      p_used: roundTo(p_used, 4),
      totalDepth_cm: roundTo(totalDepth_cm, 2),
      horizonsBreakdown,
      AD_cm: roundTo(totalAD_cm, 3),
      AD_mm: roundTo(AD_mm, 2),
      AD_m3_ha: roundTo(AD_m3_ha, 2),
      AFA_cm: roundTo(totalAFA_cm, 3),
      Lr_cm: roundTo(Lr_cm, 3),
      Lr_mm: roundTo(Lr_mm, 2),
      Lr_m3_ha: roundTo(Lr_m3_ha, 2),
    },
    steps,
    status: Lr_mm > 0 ? 'optimo' : 'critico',
    diagnostics,
    recommendations: [
      `Reponer ${fmt(Lr_mm, 2)} mm (${fmt(Lr_m3_ha, 1)} m³/ha) cuando la humedad alcance el umbral p = ${fmt(p_used * 100, 0)}% del AD.`,
    ],
  };
}

// 4. Depth to Field Capacity / Saturation & Wetting Depth after Rain
export interface TargetDepthAndWettingInput {
  basis: SoilMoistureBasis;
  CC: number; // %
  currentMoisture: number; // %
  Z_cm: number;
  Da?: number; // g/cm³ (required if gravimetric or for saturation)
  Dp?: number; // default 2.65
  stoniness_pct?: number;
  rainOrIrrigation_mm?: number;
}

export interface TargetDepthAndWettingData {
  theta_v_current_pct: number;
  theta_v_CC_pct: number;
  porosity_pct: number | null;
  depthToCC_cm: number;
  depthToCC_mm: number;
  depthToSaturation_cm: number | null;
  depthToSaturation_mm: number | null;
  wettingFrontDepth_cm: number | null;
}

export function calculateDepthToTargetAndWetting(
  input: TargetDepthAndWettingInput
): EngineResult<TargetDepthAndWettingData> {
  const {
    basis,
    CC,
    currentMoisture,
    Z_cm,
    Da,
    Dp = 2.65,
    stoniness_pct = 0,
    rainOrIrrigation_mm,
  } = input;

  if (basis === 'gravimetric' && (!Da || Da <= 0)) {
    throw new Error('Para base gravimétrica se requiere Da > 0.');
  }

  const factorPed = 1 - stoniness_pct / 100;
  const theta_v_current = basis === 'gravimetric' ? currentMoisture * (Da as number) : currentMoisture;
  const theta_v_CC = basis === 'gravimetric' ? CC * (Da as number) : CC;

  const depthToCC_cm = Math.max(0, ((theta_v_CC - theta_v_current) / 100) * Z_cm * factorPed);
  const depthToCC_mm = depthToCC_cm * 10;

  let porosity_pct: number | null = null;
  let depthToSaturation_cm: number | null = null;
  let depthToSaturation_mm: number | null = null;

  const steps: CalculationStep[] = [
    {
      label: 'Lámina para llevar el suelo a Capacidad de Campo (CC)',
      formula: 'L_{CC} = \\frac{\\theta_{v,CC} - \\theta_{v,act}}{100} \\times Z \\times (1 - P_{ped}/100)',
      substitution: `\\frac{${fmt(theta_v_CC, 2)} - ${fmt(theta_v_current, 2)}}{100} \\times ${fmt(Z_cm, 1)} \\times ${fmt(factorPed, 2)}`,
      result: `${fmt(depthToCC_cm, 2)} cm (${fmt(depthToCC_mm, 1)} mm)`,
    },
  ];

  if (Da && Da > 0) {
    porosity_pct = (1 - Da / Dp) * 100;
    const ea = Math.max(0, porosity_pct - theta_v_current);
    depthToSaturation_cm = (ea / 100) * Z_cm * factorPed;
    depthToSaturation_mm = depthToSaturation_cm * 10;

    steps.push({
      label: 'Lámina para llevar el perfil a Saturación (S = P)',
      formula: 'L_{sat} = \\frac{P - \\theta_{v,act}}{100} \\times Z \\times (1 - P_{ped}/100)',
      substitution: `\\frac{${fmt(porosity_pct, 2)} - ${fmt(theta_v_current, 2)}}{100} \\times ${fmt(Z_cm, 1)} \\times ${fmt(factorPed, 2)}`,
      result: `${fmt(depthToSaturation_cm, 2)} cm (${fmt(depthToSaturation_mm, 1)} mm)`,
    });
  }

  let wettingFrontDepth_cm: number | null = null;
  if (rainOrIrrigation_mm !== undefined && rainOrIrrigation_mm > 0) {
    const deltaThetaV = ((theta_v_CC - theta_v_current) / 100) * factorPed;
    if (deltaThetaV > 0) {
      wettingFrontDepth_cm = rainOrIrrigation_mm / 10 / deltaThetaV;
      steps.push({
        label: 'Profundidad de humedecimiento tras lluvia/riego',
        formula: 'Z_{hum} = \\frac{L_{lluvia}\\text{ (cm)}}{\\frac{\\theta_{v,CC} - \\theta_{v,act}}{100}(1 - P_{ped}/100)}',
        substitution: `\\frac{${fmt(rainOrIrrigation_mm / 10, 2)}}{${fmt(deltaThetaV, 4)}}`,
        result: `${fmt(wettingFrontDepth_cm, 2)} cm`,
      });
    }
  }

  const exceedsRootZone = wettingFrontDepth_cm !== null && wettingFrontDepth_cm > Z_cm;
  const status: StatusLevel = exceedsRootZone ? 'alerta' : 'optimo';

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Déficit actual respecto a CC',
      value: `${fmt(depthToCC_mm, 1)} mm (${fmt(depthToCC_cm, 2)} cm)`,
      classification: depthToCC_mm === 0 ? 'Suelo en o sobre CC' : 'Déficit hídrico reponible',
      status: 'optimo',
    },
  ];

  if (wettingFrontDepth_cm !== null) {
    diagnostics.push({
      parameter: 'Frente de humedecimiento estimado',
      value: `${fmt(wettingFrontDepth_cm, 1)} cm (vs Z = ${fmt(Z_cm, 1)} cm)`,
      classification: exceedsRootZone
        ? 'Percolación profunda (supera la zona radicular)'
        : 'Humedecimiento contenido en la zona radicular',
      status: exceedsRootZone ? 'alerta' : 'optimo',
    });
  }

  return {
    data: {
      theta_v_current_pct: roundTo(theta_v_current, 2),
      theta_v_CC_pct: roundTo(theta_v_CC, 2),
      porosity_pct: porosity_pct !== null ? roundTo(porosity_pct, 2) : null,
      depthToCC_cm: roundTo(depthToCC_cm, 3),
      depthToCC_mm: roundTo(depthToCC_mm, 2),
      depthToSaturation_cm: depthToSaturation_cm !== null ? roundTo(depthToSaturation_cm, 3) : null,
      depthToSaturation_mm: depthToSaturation_mm !== null ? roundTo(depthToSaturation_mm, 2) : null,
      wettingFrontDepth_cm: wettingFrontDepth_cm !== null ? roundTo(wettingFrontDepth_cm, 2) : null,
    },
    steps,
    status,
    diagnostics,
    recommendations: exceedsRootZone
      ? ['La lámina aplicada supera la capacidad de retención de la zona radicular; habrá drenaje profundo.']
      : ['La lámina se almacena eficientemente en el perfil radicular.'],
  };
}
