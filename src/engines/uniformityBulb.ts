import {
  EMITTER_EXPONENTS_PIZARRO1996,
  KARMELI_PERI_TODES_DH,
  KELLER_1978_DH,
  type BulbFieldTestPoint,
} from '../data/referenceTables';
import type {
  CalculationStep,
  DiagnosticItem,
  EngineResult,
  StatusLevel,
} from '../types/irrigation';
import { fmt, roundTo, worstStatus } from './_helpers';

// 1. Emitter Equation Q = K * h^x and Pressure Sensitivity
export interface EmitterHydraulicsInput {
  K: number; // Coeficiente de descarga
  x: number; // Exponente de descarga (0..1)
  h_base: number; // Presión base (m o bar)
  h_varied?: number; // Segunda presión para evaluar sensibilidad
  deltaH_pct?: number; // Alternativa: % de variación de presión (ej. +20 o -20)
}

export interface EmitterHydraulicsData {
  K: number;
  x: number;
  regime: string;
  Q_base_Lh: number;
  h_varied: number | null;
  Q_varied_Lh: number | null;
  deltaH_pct: number | null;
  deltaQ_pct: number | null;
}

function classifyEmitterRegime(x: number): string {
  if (x === 0) return 'Teórico perfectamente autocompensante (x = 0)';
  if (x < 0.4) return 'Autocompensante (0 < x < 0.4)';
  if (Math.abs(x - 0.4) < 0.03) return 'Vortex (x ≈ 0.4)';
  if (x >= 0.43 && x <= 0.57) return 'Régimen turbulento — orificio/laberinto (x ≈ 0.5)';
  if (x >= 0.65 && x <= 0.75) return 'Helicoidal (0.65–0.75)';
  if (x > 0.75 && x < 1) return 'Microtubos (0.75–1.0)';
  return EMITTER_EXPONENTS_PIZARRO1996[0].emisor;
}

export function calculateEmitterHydraulics(
  input: EmitterHydraulicsInput
): EngineResult<EmitterHydraulicsData> {
  const { K, x, h_base } = input;
  if (K <= 0 || h_base <= 0) {
    throw new Error('K y la presión base h deben ser mayores que cero.');
  }

  const Q_base_Lh = K * Math.pow(h_base, x);
  const regime = classifyEmitterRegime(x);

  const steps: CalculationStep[] = [
    {
      label: 'Ecuación característica del emisor (Q = K·h^x)',
      formula: 'Q = K \\cdot h^x',
      substitution: `${fmt(K, 3)} \\times ${fmt(h_base, 2)}^{${fmt(x, 2)}}`,
      result: `Q = ${fmt(Q_base_Lh, 3)} L/h (${regime})`,
    },
  ];

  let h_varied: number | null = input.h_varied ?? null;
  let deltaH_pct: number | null = input.deltaH_pct ?? null;

  if (h_varied === null && deltaH_pct !== null) {
    h_varied = h_base * (1 + deltaH_pct / 100);
  } else if (h_varied !== null && deltaH_pct === null) {
    deltaH_pct = ((h_varied - h_base) / h_base) * 100;
  }

  let Q_varied_Lh: number | null = null;
  let deltaQ_pct: number | null = null;
  if (h_varied !== null && h_varied > 0) {
    Q_varied_Lh = K * Math.pow(h_varied, x);
    deltaQ_pct = ((Q_varied_Lh - Q_base_Lh) / Q_base_Lh) * 100;
    steps.push({
      label: 'Sensibilidad del caudal ante variación de presión',
      formula: '\\Delta Q(\\%) = \\left[\\left(\\frac{h_2}{h_1}\\right)^x - 1\\right] \\times 100',
      substitution: `h_2 = ${fmt(h_varied, 2)} \\;(\\Delta h = ${fmt(deltaH_pct ?? 0, 1)}\\%) \\Rightarrow Q_2 = ${fmt(Q_varied_Lh, 3)}\\text{ L/h}`,
      result: `ΔQ = ${fmt(deltaQ_pct, 2)}%`,
    });
  }

  const status: StatusLevel =
    deltaQ_pct !== null && Math.abs(deltaQ_pct) > 10
      ? 'critico'
      : deltaQ_pct !== null && Math.abs(deltaQ_pct) > 5
        ? 'alerta'
        : 'optimo';

  return {
    data: {
      K: roundTo(K, 4),
      x: roundTo(x, 3),
      regime,
      Q_base_Lh: roundTo(Q_base_Lh, 3),
      h_varied: h_varied !== null ? roundTo(h_varied, 3) : null,
      Q_varied_Lh: Q_varied_Lh !== null ? roundTo(Q_varied_Lh, 3) : null,
      deltaH_pct: deltaH_pct !== null ? roundTo(deltaH_pct, 2) : null,
      deltaQ_pct: deltaQ_pct !== null ? roundTo(deltaQ_pct, 2) : null,
    },
    steps,
    status,
    diagnostics: [
      {
        parameter: 'Régimen hidráulico del emisor',
        value: `x = ${fmt(x, 2)}`,
        classification: regime,
        status: x <= 0.5 ? 'optimo' : 'alerta',
      },
      ...(deltaQ_pct !== null
        ? [
            {
              parameter: 'Variación de caudal (ΔQ)',
              value: `${fmt(deltaQ_pct, 2)}%`,
              classification:
                Math.abs(deltaQ_pct) <= 10
                  ? 'Dentro del criterio hidráulico (±10%)'
                  : 'Supera variación admisible de caudal (>10%)',
              status,
            },
          ]
        : []),
    ],
    recommendations: [
      x <= 0.2
        ? 'Emisor autocompensante: apto para terrenos con topografía ondulada o laterales largos.'
        : 'Emisor sensible a presión: limitar pérdidas de carga en la subunidad (Δh ≤ 20% para x = 0.5).',
    ],
  };
}

// 2. Uniformity Evaluation (16, 32 or N emitters)
export interface UniformityInput {
  /** Either pass volumes in mL + time in min, OR direct flows in L/h (flat or 2D matrix) */
  aforos_ml?: number[];
  tiempo_min?: number;
  flows_Lh?: number[] | number[][];
  Q_nominal_Lh?: number;
}

export interface UniformityData {
  N: number;
  flows_Lh: number[];
  Q_prom_Lh: number;
  Q25_Lh: number;
  DE: number;
  CV_pct: number;
  CU_pct: number;
  CU_class: string;
  CV_class: string;
  Q_nominal_Lh: number | null;
  deviationFromNominal_pct: number | null;
}

export function evaluateUniformity(input: UniformityInput): EngineResult<UniformityData> {
  let flows: number[];

  if (input.aforos_ml && input.aforos_ml.length > 0) {
    if (!input.tiempo_min || input.tiempo_min <= 0) {
      throw new Error('Debes indicar tiempo_min > 0 cuando ingresas aforos en mL.');
    }
    const t = input.tiempo_min;
    flows = input.aforos_ml.map((ml) => (ml / 1000) / (t / 60));
  } else if (input.flows_Lh && input.flows_Lh.length > 0) {
    const first = input.flows_Lh[0];
    flows = Array.isArray(first)
      ? (input.flows_Lh as number[][]).flat()
      : (input.flows_Lh as number[]);
  } else {
    throw new Error('Debes proporcionar aforos_ml + tiempo_min, o flows_Lh.');
  }

  const N = flows.length;
  const Q_prom = flows.reduce((acc, q) => acc + q, 0) / N;

  const sorted = [...flows].sort((a, b) => a - b);
  const k25 = Math.max(1, Math.round(N * 0.25));
  const lowest25 = sorted.slice(0, k25);
  const Q25 = lowest25.reduce((acc, q) => acc + q, 0) / lowest25.length;

  const CU_pct = Q_prom > 0 ? (Q25 / Q_prom) * 100 : 0;

  // Population standard deviation as defined in course Practice 4: DE = sqrt(sum((x - mu)^2) / N)
  const variance = flows.reduce((acc, q) => acc + Math.pow(q - Q_prom, 2), 0) / N;
  const DE = Math.sqrt(variance);
  const CV_pct = Q_prom > 0 ? (DE / Q_prom) * 100 : 0;

  const cuStatus: StatusLevel = CU_pct >= 80 ? 'optimo' : CU_pct >= 70 ? 'alerta' : 'critico';
  const CU_class =
    CU_pct >= 90
      ? 'Excelente (90–100%)'
      : CU_pct >= 80
        ? 'Bueno (80–90%)'
        : CU_pct >= 70
          ? 'Aceptable (70–80%)'
          : 'Inaceptable (<70%)';

  const cvStatus: StatusLevel = CV_pct <= 10 ? 'optimo' : CV_pct < 20 ? 'alerta' : 'critico';
  const CV_class =
    CV_pct <= 10
      ? 'Homogéneo (≤10%)'
      : CV_pct < 20
        ? 'Moderadamente heterogéneo (10–20%)'
        : 'Heterogéneo (≥20%)';

  let deviationFromNominal_pct: number | null = null;
  let nominalStatus: StatusLevel = 'optimo';
  if (input.Q_nominal_Lh !== undefined && input.Q_nominal_Lh > 0) {
    deviationFromNominal_pct = ((Q_prom - input.Q_nominal_Lh) / input.Q_nominal_Lh) * 100;
    nominalStatus =
      Math.abs(deviationFromNominal_pct) <= 10
        ? 'optimo'
        : Math.abs(deviationFromNominal_pct) <= 20
          ? 'alerta'
          : 'critico';
  }

  const steps: CalculationStep[] = [
    ...(input.aforos_ml
      ? [
          {
            label: 'Conversión de aforos (mL en t min) a caudal (L/h)',
            formula: 'Q_i\\text{ (L/h)} = \\frac{V_i\\text{ (mL)}}{1000} \\div \\frac{t\\text{ (min)}}{60}',
            substitution: `N = ${N}\\text{ emisores},\\; t = ${input.tiempo_min}\\text{ min}`,
            result: `Q promedio = ${fmt(Q_prom, 3)} L/h`,
          },
        ]
      : []),
    {
      label: `Caudal medio del 25% más bajo (${k25} emisores)`,
      formula: '\\bar{Q}_{25\\%} = \\frac{1}{k}\\sum_{i=1}^{k} Q_{(i)}',
      result: `Q25 = ${fmt(Q25, 3)} L/h`,
    },
    {
      label: 'Coeficiente de Uniformidad (CU)',
      formula: 'CU(\\%) = \\frac{\\bar{Q}_{25\\%}}{\\bar{Q}_{100\\%}} \\times 100',
      substitution: `\\frac{${fmt(Q25, 3)}}{${fmt(Q_prom, 3)}} \\times 100`,
      result: `CU = ${fmt(CU_pct, 2)}% (${CU_class})`,
    },
    {
      label: 'Desviación Estándar (DE) y Coeficiente de Variación (CV%)',
      formula: 'DE = \\sqrt{\\frac{\\sum (Q_i - \\mu)^2}{N}} \\quad ; \\quad CV(\\%) = \\frac{DE}{\\mu}\\times 100',
      substitution: `DE = ${fmt(DE, 3)}\\text{ L/h},\\; \\mu = ${fmt(Q_prom, 3)}\\text{ L/h}`,
      result: `CV = ${fmt(CV_pct, 2)}% (${CV_class})`,
    },
  ];

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Coeficiente de Uniformidad (CU)',
      value: `${fmt(CU_pct, 2)}%`,
      classification: CU_class,
      status: cuStatus,
    },
    {
      parameter: 'Coeficiente de Variación (CV%)',
      value: `${fmt(CV_pct, 2)}% (DE = ${fmt(DE, 3)} L/h)`,
      classification: CV_class,
      status: cvStatus,
    },
  ];

  if (deviationFromNominal_pct !== null && input.Q_nominal_Lh !== undefined) {
    diagnostics.push({
      parameter: 'Desviación frente a Q nominal',
      value: `${fmt(Q_prom, 2)} vs ${fmt(input.Q_nominal_Lh, 2)} L/h (${fmt(deviationFromNominal_pct, 1)}%)`,
      classification:
        Math.abs(deviationFromNominal_pct) <= 10
          ? 'Operación acorde al nominal'
          : deviationFromNominal_pct < -10
            ? 'Caudal inferior al nominal (revisar presión u obturación)'
            : 'Caudal superior al nominal (sobrepresión o desgaste)',
      status: nominalStatus,
    });
  }

  const recommendations: string[] = [];
  if (CU_pct < 80) {
    recommendations.push('CU por debajo del 80%: inspeccionar taponamiento de emisores, fugas en laterales y presiones de cabecera/cola.');
  }
  if (deviationFromNominal_pct !== null && deviationFromNominal_pct < -10) {
    recommendations.push(
      `El caudal promedio (${fmt(Q_prom, 2)} L/h) está ${fmt(Math.abs(deviationFromNominal_pct), 1)}% por debajo del nominal (${input.Q_nominal_Lh} L/h): verificar manómetros en arco de riego y realizar lavado de laterales.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push('Sistema operando con buena uniformidad hidráulica; mantener monitoreo semestral.');
  }

  return {
    data: {
      N,
      flows_Lh: flows.map((q) => roundTo(q, 3)),
      Q_prom_Lh: roundTo(Q_prom, 3),
      Q25_Lh: roundTo(Q25, 3),
      DE: roundTo(DE, 3),
      CV_pct: roundTo(CV_pct, 2),
      CU_pct: roundTo(CU_pct, 2),
      CU_class,
      CV_class,
      Q_nominal_Lh: input.Q_nominal_Lh ?? null,
      deviationFromNominal_pct:
        deviationFromNominal_pct !== null ? roundTo(deviationFromNominal_pct, 2) : null,
    },
    steps,
    status: worstStatus(cuStatus, cvStatus, nominalStatus),
    diagnostics,
    recommendations,
  };
}

// 3. Wet Bulb Diameter (Keller 1978, Karmeli-Peri-Todes, Zazueta 1992), Overlap & Field Pit Validation
export interface WetBulbInput {
  // Keller 1978 lookup
  kellerTexture?: 'ligera' | 'media' | 'pesada';
  kellerProfile?: 'homogeneo' | 'estratificado' | 'en_capas';
  // Karmeli-Peri-Todes
  karmeliTexture?: 'fina' | 'moderada_fina' | 'media' | 'moderada_gruesa' | 'gruesa';
  q_Lh?: number;
  // Zazueta 1992
  rootDepth_m?: number;
  VIb_mm_h?: number; // converted to m/s automatically
  I_m_s?: number; // or direct m/s
  // Overlap check
  emitterSpacing_Sg_m?: number;
  // Field pit (calicata) validation
  fieldPoints?: BulbFieldTestPoint[];
}

export interface WetBulbData {
  keller_Dh_m: number | null;
  karmeli_Dh_m: number | null;
  zazueta_Dh_m: number | null;
  selected_Dh_m: number | null;
  overlap_pct: number | null;
  formsContinuousStrip: boolean | null;
  fieldValidation: {
    targetMin_p_m: number;
    targetMax_p_m: number;
    validPoints: BulbFieldTestPoint[];
    recommendedPoint: BulbFieldTestPoint | null;
  } | null;
}

export function calculateWetBulb(input: WetBulbInput): EngineResult<WetBulbData> {
  const steps: CalculationStep[] = [];
  const diagnostics: DiagnosticItem[] = [];
  const recommendations: string[] = [];

  let keller_Dh_m: number | null = null;
  if (input.kellerTexture && input.kellerProfile) {
    keller_Dh_m = KELLER_1978_DH[input.kellerTexture][input.kellerProfile];
    steps.push({
      label: 'Diámetro de humedecimiento — Tabla Keller (1978) [4 L/h, Z=0.8 m]',
      substitution: `Textura ${input.kellerTexture}, perfil ${input.kellerProfile}`,
      result: `Dh = ${fmt(keller_Dh_m, 2)} m`,
    });
  }

  let karmeli_Dh_m: number | null = null;
  if (input.karmeliTexture && input.q_Lh !== undefined) {
    const { a, b } = KARMELI_PERI_TODES_DH[input.karmeliTexture];
    karmeli_Dh_m = a + b * input.q_Lh;
    steps.push({
      label: 'Diámetro de humedecimiento — Karmeli, Peri y Todes',
      formula: 'd = a + b \\cdot q',
      substitution: `${a} + ${b}(${fmt(input.q_Lh, 2)})`,
      result: `Dh = ${fmt(karmeli_Dh_m, 3)} m`,
    });
  }

  let zazueta_Dh_m: number | null = null;
  const I_m_s =
    input.I_m_s ?? (input.VIb_mm_h !== undefined && input.VIb_mm_h > 0 ? input.VIb_mm_h / 3_600_000 : undefined);
  if (input.q_Lh !== undefined && input.rootDepth_m !== undefined && I_m_s !== undefined && I_m_s > 0) {
    zazueta_Dh_m = 0.01 * Math.cbrt((input.q_Lh * input.rootDepth_m) / I_m_s);
    steps.push({
      label: 'Diámetro de humedecimiento — Zazueta (1992)',
      formula: 'd = 0.01\\left(\\frac{q \\cdot r}{I}\\right)^{1/3}',
      substitution: `0.01\\left(\\frac{${fmt(input.q_Lh, 2)} \\times ${fmt(input.rootDepth_m, 2)}}{${I_m_s.toExponential(2)}}\\right)^{1/3}`,
      result: `Dh = ${fmt(zazueta_Dh_m, 3)} m`,
    });
  }

  let fieldValidation: WetBulbData['fieldValidation'] = null;
  if (input.fieldPoints && input.fieldPoints.length > 0 && input.rootDepth_m !== undefined) {
    const minP = 0.9 * input.rootDepth_m;
    const maxP = 1.2 * input.rootDepth_m;
    const validPoints = input.fieldPoints.filter((pt) => pt.p_m > minP && pt.p_m < maxP);
    // Prefer the valid point closest to 1.05–1.10 * pr (or highest volume still safely below 1.2*pr)
    const recommendedPoint =
      validPoints.length > 0 ? validPoints[validPoints.length - 1] : null;

    fieldValidation = {
      targetMin_p_m: roundTo(minP, 3),
      targetMax_p_m: roundTo(maxP, 3),
      validPoints,
      recommendedPoint,
    };

    steps.push({
      label: 'Validación de calicata en campo (0.9·pr < p < 1.2·pr)',
      formula: '0.9\\,p_r < p < 1.2\\,p_r',
      substitution: `${fmt(minP, 2)}\\text{ m} < p < ${fmt(maxP, 2)}\\text{ m}`,
      result: recommendedPoint
        ? `Seleccionado V = ${recommendedPoint.V_L} L (p = ${recommendedPoint.p_m} m, Dh = ${recommendedPoint.Dh_m} m)`
        : 'Ningún punto cumple el criterio de profundidad',
    });

    diagnostics.push({
      parameter: 'Criterio de calicata en campo',
      value: recommendedPoint
        ? `V = ${recommendedPoint.V_L} L (p = ${recommendedPoint.p_m} m, Dh = ${recommendedPoint.Dh_m} m)`
        : 'Sin punto válido',
      classification: recommendedPoint
        ? `Cumple ${fmt(minP, 2)} < p < ${fmt(maxP, 2)} m`
        : 'Ajustar volumen o tiempo de prueba',
      status: recommendedPoint ? 'optimo' : 'alerta',
    });
  }

  const selected_Dh_m =
    fieldValidation?.recommendedPoint?.Dh_m ?? karmeli_Dh_m ?? zazueta_Dh_m ?? keller_Dh_m ?? null;

  let overlap_pct: number | null = null;
  let formsContinuousStrip: boolean | null = null;
  let overlapStatus: StatusLevel = 'optimo';

  if (selected_Dh_m !== null && input.emitterSpacing_Sg_m !== undefined && selected_Dh_m > 0) {
    overlap_pct = ((selected_Dh_m - input.emitterSpacing_Sg_m) / selected_Dh_m) * 100;
    formsContinuousStrip = selected_Dh_m > input.emitterSpacing_Sg_m;
    overlapStatus = overlap_pct >= 15 ? 'optimo' : overlap_pct > 0 ? 'alerta' : 'critico';

    steps.push({
      label: 'Traslape entre emisores consecutivos',
      formula: '\\text{Traslape}(\\%) = \\frac{D_h - S_g}{D_h} \\times 100',
      substitution: `\\frac{${fmt(selected_Dh_m, 2)} - ${fmt(input.emitterSpacing_Sg_m, 2)}}{${fmt(selected_Dh_m, 2)}} \\times 100`,
      result: `${fmt(overlap_pct, 1)}% (${formsContinuousStrip ? 'Franja húmeda continua' : 'Bulbos aislados'})`,
    });

    diagnostics.push({
      parameter: 'Traslape entre bulbos',
      value: `${fmt(overlap_pct, 1)}% (Dh=${fmt(selected_Dh_m, 2)} m, Sg=${fmt(input.emitterSpacing_Sg_m, 2)} m)`,
      classification: formsContinuousStrip
        ? overlap_pct >= 15
          ? 'Traslape adecuado para franja continua'
          : 'Traslape mínimo'
        : 'Sin traslape (bulbos independientes)',
      status: overlapStatus,
    });

    if (!formsContinuousStrip) {
      recommendations.push('Reducir el distanciamiento entre goteros (Sg) o incrementar caudal/tiempo si se busca una franja húmeda continua.');
    }
  }

  if (recommendations.length === 0) {
    recommendations.push('Verificar siempre las estimaciones empíricas de Dh mediante una calicata real en campo.');
  }

  return {
    data: {
      keller_Dh_m: keller_Dh_m !== null ? roundTo(keller_Dh_m, 3) : null,
      karmeli_Dh_m: karmeli_Dh_m !== null ? roundTo(karmeli_Dh_m, 3) : null,
      zazueta_Dh_m: zazueta_Dh_m !== null ? roundTo(zazueta_Dh_m, 3) : null,
      selected_Dh_m: selected_Dh_m !== null ? roundTo(selected_Dh_m, 3) : null,
      overlap_pct: overlap_pct !== null ? roundTo(overlap_pct, 2) : null,
      formsContinuousStrip,
      fieldValidation,
    },
    steps,
    status: worstStatus(
      overlapStatus,
      fieldValidation && !fieldValidation.recommendedPoint ? 'alerta' : 'optimo'
    ),
    diagnostics,
    recommendations,
  };
}
