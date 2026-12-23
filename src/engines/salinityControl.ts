import { ACIDS_NEUTRALIZATION_TABLE } from '../data/referenceTables';
import type {
  AcidId,
  CalculationStep,
  DiagnosticItem,
  EngineResult,
  StatusLevel,
  WaterIonComposition,
} from '../types/irrigation';
import { fmt, roundTo, worstStatus } from './_helpers';

// 1. Leaching Fraction (FL) and Adjusted Depth (LA)
export interface LeachingFractionInput {
  CEa_dS_m: number;
  CEe_target_dS_m: number; // CEe threshold at desired yield (e.g. CEe_100 or CEe_90)
  CEe_0_max_dS_m?: number; // Salinidad al 0% de rendimiento (required for drip RLAF default)
  method: 'gravedad' | 'goteo';
  ETc_mm?: number;
  /** Educational switch to compare against simplified slide formula CEa / (2 * CEe) */
  useSimplifiedSlideFormula?: boolean;
}

export interface LeachingFractionData {
  FL: number; // decimal (0..1)
  FL_pct: number; // %
  LA_mm: number | null;
  leachingDepth_mm: number | null;
  formulaUsed: string;
}

export function calculateLeachingFraction(
  input: LeachingFractionInput
): EngineResult<LeachingFractionData> {
  const {
    CEa_dS_m,
    CEe_target_dS_m,
    CEe_0_max_dS_m,
    method,
    ETc_mm,
    useSimplifiedSlideFormula = false,
  } = input;

  const steps: CalculationStep[] = [];
  const debugNotes: string[] = [];
  let FL = 0;
  let formulaUsed = '';

  if (method === 'gravedad') {
    const denom = 5 * CEe_target_dS_m - CEa_dS_m;
    if (denom <= 0) {
      throw new Error('5·CEe debe ser mayor que CEa para que el lavado por gravedad sea físicamente viable.');
    }
    FL = CEa_dS_m / denom;
    formulaUsed = 'FL = CEa / (5·CEe - CEa)';
    steps.push({
      label: 'Fracción de Lavado — Riego por gravedad / aspersión (Rhoades / FAO-29)',
      formula: 'FL = \\frac{CE_a}{5\\,CE_e - CE_a}',
      substitution: `\\frac{${fmt(CEa_dS_m, 2)}}{5(${fmt(CEe_target_dS_m, 2)}) - ${fmt(CEa_dS_m, 2)}}`,
      result: `${fmt(FL * 100, 2)}% (FL = ${fmt(FL, 4)})`,
    });
  } else {
    if (useSimplifiedSlideFormula) {
      FL = CEa_dS_m / (2 * CEe_target_dS_m);
      formulaUsed = 'FL = CEa / (2·CEe) [modo didáctico simplificado de diapositiva]';
      debugNotes.push(
        'Modo didáctico activado: se usa CEe en lugar de max(CEe). Según FAO-29 / Rhoades, el denominador correcto para RLAF es 2·max(CEe) al 0% de rendimiento.'
      );
      steps.push({
        label: 'Fracción de Lavado — RLAF (modo didáctico simplificado)',
        formula: 'FL = \\frac{CE_a}{2\\,CE_e}',
        substitution: `\\frac{${fmt(CEa_dS_m, 2)}}{2(${fmt(CEe_target_dS_m, 2)})}`,
        result: `${fmt(FL * 100, 2)}%`,
      });
    } else {
      const maxCEe = CEe_0_max_dS_m ?? CEe_target_dS_m;
      if (CEe_0_max_dS_m === undefined) {
        debugNotes.push('No se especificó CEe_0_max; se usó CEe_target como respaldo.');
      } else {
        debugNotes.push('Regla de depuración #2 aplicada: en RLAF se utiliza max(CEe) al 0% de rendimiento.');
      }
      FL = CEa_dS_m / (2 * maxCEe);
      formulaUsed = 'FL = CEa / (2·max(CEe))';
      steps.push({
        label: 'Fracción de Lavado — RLAF / Goteo (Rhoades / FAO-29 corregido)',
        formula: 'FL = \\frac{CE_a}{2\\,\\max(CE_e)}',
        substitution: `\\frac{${fmt(CEa_dS_m, 2)}}{2(${fmt(maxCEe, 2)})}`,
        result: `${fmt(FL * 100, 2)}% (FL = ${fmt(FL, 4)})`,
      });
    }
  }

  let LA_mm: number | null = null;
  let leachingDepth_mm: number | null = null;
  if (ETc_mm !== undefined && FL < 1) {
    LA_mm = ETc_mm / (1 - FL);
    leachingDepth_mm = LA_mm - ETc_mm;
    steps.push({
      label: 'Lámina de riego ajustada por lavado (LA)',
      formula: 'L_A = \\frac{ET_c}{1 - FL}',
      substitution: `\\frac{${fmt(ETc_mm, 1)}}{1 - ${fmt(FL, 4)}}`,
      result: `${fmt(LA_mm, 2)} mm (lámina de lavado = ${fmt(leachingDepth_mm, 2)} mm)`,
    });
  }

  const FL_pct = FL * 100;
  const status: StatusLevel = FL_pct <= 20 ? 'optimo' : FL_pct <= 40 ? 'alerta' : 'critico';
  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Fracción de Lavado (FL)',
      value: `${fmt(FL_pct, 2)}%`,
      classification:
        FL_pct <= 20
          ? 'Lavado manejable'
          : FL_pct <= 40
            ? 'Lavado alto — requiere buen drenaje'
            : 'Impráctico (>40%) — riesgo de anegamiento',
      status,
    },
  ];

  const recommendations: string[] = [];
  if (FL_pct > 40) {
    recommendations.push(
      'FL excesiva (>40%): aceptar una meta de rendimiento del 90%, mezclar con agua de menor CE o cambiar a un cultivo más tolerante.'
    );
  } else if (FL_pct > 20) {
    recommendations.push('Verificar capacidad de drenaje del subsuelo para evitar elevación de napa freática.');
  } else {
    recommendations.push('Fracción de lavado agronómicamente manejable dentro del programa de riego.');
  }

  return {
    data: {
      FL: roundTo(FL, 5),
      FL_pct: roundTo(FL_pct, 2),
      LA_mm: LA_mm !== null ? roundTo(LA_mm, 2) : null,
      leachingDepth_mm: leachingDepth_mm !== null ? roundTo(leachingDepth_mm, 2) : null,
      formulaUsed,
    },
    steps,
    status,
    diagnostics,
    recommendations,
    debugNotes: debugNotes.length > 0 ? debugNotes : undefined,
  };
}

// 2. Water Blending (Mezcla de 2 aguas)
export interface WaterBlendingInput {
  agua1: WaterIonComposition;
  agua2: WaterIonComposition;
  /** Either provide proportion P1 (0..1), OR target CEm, OR target CEe (Maas & Hoffman: CEm = CEe / 1.5) */
  P1?: number;
  targetCEm_dS_m?: number;
  targetCEe_dS_m?: number;
  ETc_mm?: number;
}

export interface WaterBlendingData {
  P1: number;
  P2: number;
  P1_pct: number;
  P2_pct: number;
  CEm: number;
  mixedWater: WaterIonComposition;
  RAS_agua1: number;
  RAS_agua2: number;
  RAS_mezcla: number;
  FL_pct: number | null;
  LA_mm: number | null;
}

function calcRAS(w: WaterIonComposition): number {
  const denom = Math.sqrt((w.Ca + w.Mg) / 2);
  return denom > 0 ? w.Na / denom : 0;
}

export function calculateWaterBlending(
  input: WaterBlendingInput
): EngineResult<WaterBlendingData> {
  const { agua1, agua2, ETc_mm } = input;
  const steps: CalculationStep[] = [];
  let P1: number;
  let P2: number;
  let CEm: number;

  if (input.P1 !== undefined) {
    P1 = input.P1;
    P2 = 1 - P1;
    CEm = agua1.CE * P1 + agua2.CE * P2;
    steps.push({
      label: 'CE de mezcla desde proporciones conocidas',
      formula: 'CE_m = CE_{a1}\\,P_1 + CE_{a2}\\,P_2',
      substitution: `${fmt(agua1.CE, 2)}(${fmt(P1, 3)}) + ${fmt(agua2.CE, 2)}(${fmt(P2, 3)})`,
      result: `CEm = ${fmt(CEm, 3)} dS/m`,
    });
  } else {
    let targetCEm: number;
    if (input.targetCEm_dS_m !== undefined) {
      targetCEm = input.targetCEm_dS_m;
    } else if (input.targetCEe_dS_m !== undefined) {
      targetCEm = input.targetCEe_dS_m / 1.5;
      steps.push({
        label: 'CEm objetivo (Maas & Hoffman, FL ≈ 15%)',
        formula: 'CE_m = \\frac{CE_e}{1.5}',
        substitution: `\\frac{${fmt(input.targetCEe_dS_m, 2)}}{1.5}`,
        result: `CEm = ${fmt(targetCEm, 3)} dS/m`,
      });
    } else {
      throw new Error('Debes indicar P1, targetCEm_dS_m o targetCEe_dS_m para calcular la mezcla.');
    }

    const diff = agua2.CE - agua1.CE;
    if (Math.abs(diff) < 1e-9) {
      throw new Error('Ambas fuentes de agua tienen la misma CE; no es posible despejar proporciones por salinidad.');
    }
    P2 = (targetCEm - agua1.CE) / diff;
    P1 = 1 - P2;
    CEm = targetCEm;

    if (P1 < 0 || P1 > 1 || P2 < 0 || P2 > 1) {
      throw new Error(
        `La CEm objetivo (${fmt(targetCEm, 2)} dS/m) está fuera del rango entre Agua 1 (${agua1.CE}) y Agua 2 (${agua2.CE}).`
      );
    }

    steps.push({
      label: 'Despeje de proporciones de mezcla (P1 y P2)',
      formula: 'P_2 = \\frac{CE_m - CE_{a1}}{CE_{a2} - CE_{a1}} \\quad ; \\quad P_1 = 1 - P_2',
      substitution: `P_2 = \\frac{${fmt(CEm, 3)} - ${fmt(agua1.CE, 2)}}{${fmt(agua2.CE, 2)} - ${fmt(agua1.CE, 2)}}`,
      result: `P1 = ${fmt(P1 * 100, 1)}% | P2 = ${fmt(P2 * 100, 1)}%`,
    });
  }

  const mix = (v1 = 0, v2 = 0) => v1 * P1 + v2 * P2;
  const mixedWater: WaterIonComposition = {
    CE: roundTo(CEm, 3),
    Ca: roundTo(mix(agua1.Ca, agua2.Ca), 3),
    Mg: roundTo(mix(agua1.Mg, agua2.Mg), 3),
    K: roundTo(mix(agua1.K, agua2.K), 3),
    Na: roundTo(mix(agua1.Na, agua2.Na), 3),
    NO3: roundTo(mix(agua1.NO3, agua2.NO3), 3),
    CO3: roundTo(mix(agua1.CO3, agua2.CO3), 3),
    HCO3: roundTo(mix(agua1.HCO3, agua2.HCO3), 3),
    SO4: roundTo(mix(agua1.SO4, agua2.SO4), 3),
    Cl: roundTo(mix(agua1.Cl, agua2.Cl), 3),
    B: roundTo(mix(agua1.B ?? 0, agua2.B ?? 0), 3),
  };

  const RAS_agua1 = calcRAS(agua1);
  const RAS_agua2 = calcRAS(agua2);
  const RAS_mezcla = calcRAS(mixedWater);

  steps.push({
    label: 'Recálculo de RAS de la mezcla',
    formula: 'RAS_{mezcla} = \\frac{Na_m}{\\sqrt{(Ca_m + Mg_m)/2}}',
    substitution: `\\frac{${fmt(mixedWater.Na, 2)}}{\\sqrt{(${fmt(mixedWater.Ca, 2)} + ${fmt(mixedWater.Mg, 2)})/2}}`,
    result: `RAS mezcla = ${fmt(RAS_mezcla, 2)} (desde ${fmt(RAS_agua2, 2)} en Agua 2)`,
  });

  let FL_pct: number | null = null;
  let LA_mm: number | null = null;
  if (input.targetCEe_dS_m !== undefined) {
    const flRes = calculateLeachingFraction({
      CEa_dS_m: CEm,
      CEe_target_dS_m: input.targetCEe_dS_m,
      method: 'gravedad',
      ETc_mm,
    });
    FL_pct = flRes.data.FL_pct;
    LA_mm = flRes.data.LA_mm;
  }

  const status: StatusLevel =
    CEm <= 1.7 && RAS_mezcla < 9 ? 'optimo' : CEm <= 3.0 ? 'alerta' : 'critico';

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Proporción de mezcla',
      value: `${fmt(P1 * 100, 1)}% Agua 1 + ${fmt(P2 * 100, 1)}% Agua 2`,
      classification: `CEm = ${fmt(CEm, 3)} dS/m`,
      status: CEm < 0.7 ? 'optimo' : CEm <= 3.0 ? 'alerta' : 'critico',
    },
    {
      parameter: 'Sodicidad resultante (RAS mezcla)',
      value: fmt(RAS_mezcla, 2),
      classification: RAS_mezcla < 3 ? 'Sin restricción Na' : RAS_mezcla <= 9 ? 'Ligera a moderada' : 'Severa',
      status: RAS_mezcla < 3 ? 'optimo' : RAS_mezcla <= 9 ? 'alerta' : 'critico',
    },
    {
      parameter: 'Boro resultante en mezcla',
      value: `${fmt(mixedWater.B ?? 0, 2)} mg/L`,
      classification: (mixedWater.B ?? 0) < 0.7 ? 'Sin restricción' : (mixedWater.B ?? 0) <= 3.0 ? 'Ligera a moderada' : 'Severa',
      status: (mixedWater.B ?? 0) < 0.7 ? 'optimo' : (mixedWater.B ?? 0) <= 3.0 ? 'alerta' : 'critico',
    },
  ];

  return {
    data: {
      P1: roundTo(P1, 5),
      P2: roundTo(P2, 5),
      P1_pct: roundTo(P1 * 100, 1),
      P2_pct: roundTo(P2 * 100, 1),
      CEm: roundTo(CEm, 3),
      mixedWater,
      RAS_agua1: roundTo(RAS_agua1, 2),
      RAS_agua2: roundTo(RAS_agua2, 2),
      RAS_mezcla: roundTo(RAS_mezcla, 2),
      FL_pct,
      LA_mm,
    },
    steps,
    status,
    diagnostics,
    recommendations: [
      `La mezcla diluye el RAS de ${fmt(RAS_agua2, 2)} a ${fmt(RAS_mezcla, 2)} y permite aprovechar ${fmt(P2 * 100, 1)}% de la fuente salina.`,
      ...(mixedWater.B && mixedWater.B > 1.0
        ? ['Vigilar la concentración resultante de Boro para cultivos sensibles (palto, vid, cítricos).']
        : []),
    ],
  };
}

// 3. Bicarbonate Neutralization (Acidification) + Iron Chlorination
export interface AcidificationInput {
  HCO3_meq_L: number;
  neutralizationFraction: number; // e.g., 0.70 for 70%
  volume_m3: number;
  acidId: AcidId;
  density_kg_L?: number;
  purity_pct?: number;
  /** Rule 1 (Audit): false by default (PE = 98.0 for H3PO4). Set true only for educational comparison with 32.6. */
  useTriproticSlideValue?: boolean;
  Fe_ppm?: number;
}

export interface AcidificationData {
  acidName: string;
  PE_used_mg_mEq: number;
  density_kg_L: number;
  purity_pct: number;
  HCO3_neutralized_meq_L: number;
  HCO3_residual_meq_L: number;
  dose_L: number;
  dose_mL_per_m3: number;
  comparisonDose_slide_L: number | null;
  ironChlorination_Cl2_ppm: number | null;
}

export function calculateAcidification(
  input: AcidificationInput
): EngineResult<AcidificationData> {
  const acidInfo = ACIDS_NEUTRALIZATION_TABLE.find((a) => a.id === input.acidId);
  if (!acidInfo) {
    throw new Error(`Ácido no encontrado: ${input.acidId}`);
  }

  const density = input.density_kg_L ?? acidInfo.densidad_tipica_kg_L;
  const purity = input.purity_pct ?? acidInfo.pureza_tipica_pct;
  const useSlide = Boolean(input.useTriproticSlideValue && input.acidId === 'h3po4');
  const PE = useSlide && acidInfo.PE_diapo_errata ? acidInfo.PE_diapo_errata : acidInfo.PE_real_mg_mEq;

  const fNeut = input.neutralizationFraction;
  const HCO3_neutralized = input.HCO3_meq_L * fNeut;
  const HCO3_residual = input.HCO3_meq_L * (1 - fNeut);

  const calcDoseL = (peVal: number) =>
    (input.HCO3_meq_L * fNeut * input.volume_m3 * peVal) / (density * (purity / 100) * 1000);

  const dose_L = calcDoseL(PE);
  const dose_mL_per_m3 = input.volume_m3 > 0 ? (dose_L * 1000) / input.volume_m3 : 0;

  const comparisonDose_slide_L =
    input.acidId === 'h3po4' && acidInfo.PE_diapo_errata
      ? roundTo(calcDoseL(useSlide ? acidInfo.PE_real_mg_mEq : acidInfo.PE_diapo_errata), 3)
      : null;

  const ironChlorination_Cl2_ppm =
    input.Fe_ppm !== undefined ? roundTo(0.65 * input.Fe_ppm, 3) : null;

  const steps: CalculationStep[] = [
    {
      label: `Dosis de ${acidInfo.nombre}`,
      formula:
        '\\text{Dosis (L)} = \\frac{[HCO_3^-]\\,f_{neut}\\,V\\,PE}{\\rho\\,(\\text{pureza}/100)\\,1000}',
      substitution: `\\frac{${fmt(input.HCO3_meq_L, 2)} \\times ${fmt(fNeut, 2)} \\times ${fmt(input.volume_m3, 0)} \\times ${fmt(PE, 1)}}{${fmt(density, 2)} \\times ${fmt(purity / 100, 2)} \\times 1000}`,
      result: `${fmt(dose_L, 2)} L (${fmt(dose_mL_per_m3, 1)} mL/m³)`,
    },
    {
      label: 'Reserva alcalina remanente',
      formula: '[HCO_3^-]_{res} = [HCO_3^-]\\,(1 - f_{neut})',
      substitution: `${fmt(input.HCO3_meq_L, 2)} \\times (1 - ${fmt(fNeut, 2)})`,
      result: `${fmt(HCO3_residual, 2)} mEq/L`,
    },
  ];

  if (ironChlorination_Cl2_ppm !== null && input.Fe_ppm !== undefined) {
    steps.push({
      label: 'Cloración para precipitación controlada de hierro (Fe)',
      formula: '\\text{ppm }Cl_2 = 0.65 \\times \\text{ppm }Fe',
      substitution: `0.65 \\times ${fmt(input.Fe_ppm, 2)}`,
      result: `${fmt(ironChlorination_Cl2_ppm, 2)} ppm Cl₂`,
    });
  }

  const bufferDanger = fNeut > 0.85 || HCO3_residual < 0.5;
  const bufferStatus: StatusLevel = bufferDanger ? 'critico' : fNeut > 0.78 ? 'alerta' : 'optimo';
  const debugNotes: string[] = [];

  if (input.acidId === 'h3po4') {
    if (useSlide) {
      debugNotes.push(
        'ATENCIÓN (Modo comparativo de diapositiva): se utilizó PE = 32.6 mg/mEq (3 protones). A pH 6.0–7.0 el H₃PO₄ solo cede 1 protón (PE real = 98.0 mg/mEq); esta dosis subestima a 1/3 lo necesario en campo.'
      );
    } else {
      debugNotes.push(
        `Regla de depuración #1 aplicada: H₃PO₄ con PE efectivo = 98.0 mg/mEq a pH 6.0–7.0 (vs. 32.6 en diapositiva, que habría dado ${comparisonDose_slide_L} L).`
      );
    }
  }

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Seguridad tampón (bicarbonato residual)',
      value: `${fmt(HCO3_residual, 2)} mEq/L (${fmt(fNeut * 100, 0)}% neutralizado)`,
      classification: bufferDanger
        ? 'PELIGRO: caída brusca de pH (<0.5 mEq/L o >85% neutralizado)'
        : 'Reserva tampón segura',
      status: bufferStatus,
    },
  ];

  if (ironChlorination_Cl2_ppm !== null && input.Fe_ppm !== undefined) {
    diagnostics.push({
      parameter: 'Tratamiento de Hierro (Fe)',
      value: `${fmt(input.Fe_ppm, 2)} ppm Fe → ${fmt(ironChlorination_Cl2_ppm, 2)} ppm Cl₂`,
      classification: input.Fe_ppm > 0.5 ? 'Riesgo químico/biológico de obturación' : 'Bajo riesgo',
      status: input.Fe_ppm > 0.5 ? 'alerta' : 'optimo',
    });
  }

  const recommendations: string[] = [
    'Regla de seguridad: añadir siempre el ácido sobre el agua, nunca agua sobre ácido.',
  ];
  if (bufferDanger) {
    recommendations.push(
      'Reducir la fracción de neutralización (~70%) para conservar al menos 0.5 mEq/L de HCO₃⁻ y evitar desplome de pH hacia ~4.'
    );
  }
  if (input.Fe_ppm !== undefined && input.Fe_ppm > 0.4) {
    recommendations.push('Inyectar cloro antes de la unidad de filtrado (arena/anillas) para retener el Fe oxidado.');
  }

  return {
    data: {
      acidName: acidInfo.nombre,
      PE_used_mg_mEq: PE,
      density_kg_L: density,
      purity_pct: purity,
      HCO3_neutralized_meq_L: roundTo(HCO3_neutralized, 3),
      HCO3_residual_meq_L: roundTo(HCO3_residual, 3),
      dose_L: roundTo(dose_L, 3),
      dose_mL_per_m3: roundTo(dose_mL_per_m3, 2),
      comparisonDose_slide_L,
      ironChlorination_Cl2_ppm,
    },
    steps,
    status: worstStatus(bufferStatus, useSlide ? 'alerta' : 'optimo'),
    diagnostics,
    recommendations,
    debugNotes: debugNotes.length > 0 ? debugNotes : undefined,
  };
}

export function calculateIronChlorination(Fe_ppm: number): EngineResult<{ Fe_ppm: number; Cl2_ppm: number }> {
  const Cl2_ppm = 0.65 * Fe_ppm;
  const status: StatusLevel = Fe_ppm <= 0.4 ? 'optimo' : Fe_ppm <= 1.5 ? 'alerta' : 'critico';
  return {
    data: {
      Fe_ppm: roundTo(Fe_ppm, 3),
      Cl2_ppm: roundTo(Cl2_ppm, 3),
    },
    steps: [
      {
        label: 'Dosis de cloro para oxidar hierro disuelto',
        formula: '\\text{ppm }Cl_2 = 0.65 \\times \\text{ppm }Fe',
        substitution: `0.65 \\times ${fmt(Fe_ppm, 2)}`,
        result: `${fmt(Cl2_ppm, 3)} ppm Cl₂`,
      },
    ],
    status,
    diagnostics: [
      {
        parameter: 'Hierro disuelto (Fe)',
        value: `${fmt(Fe_ppm, 2)} ppm`,
        classification:
          Fe_ppm <= 0.4
            ? 'Bajo riesgo'
            : Fe_ppm <= 1.5
              ? 'Riesgo moderado de bacterias ferrosas y precipitados'
              : 'Alto riesgo de obturación en emisores',
        status,
      },
    ],
    recommendations: [
      'Aplicar cloración aguas arriba del sistema de filtración o airear en reservorio previo.',
    ],
  };
}
