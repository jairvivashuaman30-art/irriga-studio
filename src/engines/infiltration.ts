import type {
  CalculationStep,
  DiagnosticItem,
  EngineResult,
  StatusLevel,
} from '../types/irrigation';
import { fmt, roundTo } from './_helpers';

// Double-ring field reading input
export interface DoubleRingReadingInput {
  timeAccum_min: number; // Tiempo acumulado (min), iniciando en 0
  levelReading_cm: number; // Lectura en la regla (cm) — puede ser ascendente o descendente según montaje
  /** Si se rellenó el anillo justo antes de este intervalo, indicar nueva lectura inicial */
  refilledLevel_cm?: number;
}

export interface DoubleRingTableRow {
  stepIndex: number;
  t_parcial_min: number;
  t_acum_min: number;
  I_parcial_cm: number;
  I_acum_cm: number;
  VI_inst_cm_h: number;
  VI_prom_cm_h: number;
}

export interface PowerRegressionResult {
  coeff: number;
  exponent: number;
  r2: number;
}

export interface DoubleRingFieldData {
  table: DoubleRingTableRow[];
  regressionI: PowerRegressionResult; // I = A * To^B
  regressionVI: PowerRegressionResult; // VI = a * To^b
  analyticalFromI: { A: number; B: number; a: number; b: number };
  Tb_min: number;
  VIb_cm_h: number;
  VIb_mm_h: number;
  brouwerClass: string;
}

/**
 * Ordinary Least Squares log-log regression for y = c * x^p
 */
export function fitPowerRegression(xs: number[], ys: number[]): PowerRegressionResult {
  const valid: Array<{ lx: number; ly: number }> = [];
  for (let i = 0; i < xs.length; i++) {
    if (xs[i] > 0 && ys[i] > 0) {
      valid.push({ lx: Math.log(xs[i]), ly: Math.log(ys[i]) });
    }
  }
  if (valid.length < 2) {
    throw new Error('Se requieren al menos 2 puntos positivos para la regresión potencial log-log.');
  }

  const n = valid.length;
  const meanX = valid.reduce((acc, p) => acc + p.lx, 0) / n;
  const meanY = valid.reduce((acc, p) => acc + p.ly, 0) / n;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of valid) {
    const dx = p.lx - meanX;
    const dy = p.ly - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  const exponent = sxx > 0 ? sxy / sxx : 0;
  const intercept = meanY - exponent * meanX;
  const coeff = Math.exp(intercept);
  const r2 = sxx > 0 && syy > 0 ? (sxy * sxy) / (sxx * syy) : 1;

  return {
    coeff,
    exponent,
    r2,
  };
}

export function classifyBrouwerVIb(VIb_mm_h: number): { label: string; status: StatusLevel } {
  if (VIb_mm_h < 5) {
    return { label: 'Arcillosa (<5 mm/h — infiltración muy lenta)', status: 'alerta' };
  }
  if (VIb_mm_h < 10) {
    return { label: 'Franco arcillosa (5–10 mm/h — infiltración lenta)', status: 'optimo' };
  }
  if (VIb_mm_h < 20) {
    return { label: 'Franca (10–20 mm/h — infiltración moderada)', status: 'optimo' };
  }
  if (VIb_mm_h <= 30) {
    return { label: 'Franco arenosa (20–30 mm/h — moderadamente rápida)', status: 'optimo' };
  }
  return { label: 'Arenosa (>30 mm/h — infiltración rápida)', status: 'alerta' };
}

export function processDoubleRingFieldData(
  readings: DoubleRingReadingInput[]
): EngineResult<DoubleRingFieldData> {
  if (readings.length < 3) {
    throw new Error('Se requieren al menos 3 lecturas de campo (incluido t = 0) para procesar el doble anillo.');
  }

  const table: DoubleRingTableRow[] = [];
  let iAcum = 0;

  for (let i = 1; i < readings.length; i++) {
    const prev = readings[i - 1];
    const curr = readings[i];
    const tParcial = curr.timeAccum_min - prev.timeAccum_min;
    if (tParcial <= 0) {
      throw new Error(`El tiempo acumulado debe ser estrictamente creciente (fila ${i}).`);
    }
    const startLevel = curr.refilledLevel_cm ?? prev.levelReading_cm;
    const iParcial = Math.abs(curr.levelReading_cm - startLevel);
    iAcum += iParcial;

    const viInst = iParcial / (tParcial / 60);
    const viProm = iAcum / (curr.timeAccum_min / 60);

    table.push({
      stepIndex: i,
      t_parcial_min: roundTo(tParcial, 2),
      t_acum_min: roundTo(curr.timeAccum_min, 2),
      I_parcial_cm: roundTo(iParcial, 3),
      I_acum_cm: roundTo(iAcum, 3),
      VI_inst_cm_h: roundTo(viInst, 3),
      VI_prom_cm_h: roundTo(viProm, 3),
    });
  }

  const times = table.map((r) => r.t_acum_min);
  const cumDepths = table.map((r) => r.I_acum_cm);
  const instRates = table.map((r) => r.VI_inst_cm_h);

  const regI = fitPowerRegression(times, cumDepths);
  const regVI = fitPowerRegression(times, instRates);

  // Analytical link: a = 60 * A * B, b = B - 1
  const A = regI.coeff;
  const B = regI.exponent;
  const a = 60 * A * B;
  const b = B - 1;

  const Tb_min = b < 0 ? -600 * b : 0;
  const VIb_cm_h = Tb_min > 0 ? a * Math.pow(Tb_min, b) : a;
  const VIb_mm_h = VIb_cm_h * 10;
  const brouwer = classifyBrouwerVIb(VIb_mm_h);

  const r2Status: StatusLevel = regI.r2 >= 0.95 ? 'optimo' : regI.r2 >= 0.85 ? 'alerta' : 'critico';

  const steps: CalculationStep[] = [
    {
      label: 'Regresión potencial de lámina acumulada (I = A·To^B)',
      formula: 'I = A\\,T_o^B \\quad (\\ln I = \\ln A + B\\ln T_o)',
      result: `I = ${fmt(A, 4)} · To^${fmt(B, 4)} (r² = ${fmt(regI.r2, 4)})`,
    },
    {
      label: 'Conversión analítica a velocidad instantánea (VI = a·To^b)',
      formula: 'a = 60\\,A\\,B \\quad ; \\quad b = B - 1',
      substitution: `a = 60(${fmt(A, 4)})(${fmt(B, 4)}),\\; b = ${fmt(B, 4)} - 1`,
      result: `VI = ${fmt(a, 3)} · To^(${fmt(b, 4)}) cm/h`,
    },
    {
      label: 'Tiempo básico (Tb) y Velocidad de Infiltración Básica (VIb)',
      formula: 'T_b = -600\\,b \\quad ; \\quad VI_b = a\\,(-600\\,b)^b',
      substitution: `T_b = -600(${fmt(b, 4)}) = ${fmt(Tb_min, 1)}\\text{ min}`,
      result: `VIb = ${fmt(VIb_cm_h, 2)} cm/h = ${fmt(VIb_mm_h, 1)} mm/h`,
    },
  ];

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Ajuste de regresión (r²)',
      value: fmt(regI.r2, 4),
      classification: regI.r2 >= 0.95 ? 'Excelente ajuste Kostiakov' : 'Ajuste moderado/bajo',
      status: r2Status,
    },
    {
      parameter: 'Clasificación Brouwer (1988) según VIb',
      value: `${fmt(VIb_mm_h, 1)} mm/h (${fmt(VIb_cm_h, 2)} cm/h)`,
      classification: brouwer.label,
      status: brouwer.status,
    },
  ];

  return {
    data: {
      table,
      regressionI: {
        coeff: roundTo(regI.coeff, 5),
        exponent: roundTo(regI.exponent, 5),
        r2: roundTo(regI.r2, 5),
      },
      regressionVI: {
        coeff: roundTo(regVI.coeff, 5),
        exponent: roundTo(regVI.exponent, 5),
        r2: roundTo(regVI.r2, 5),
      },
      analyticalFromI: {
        A: roundTo(A, 5),
        B: roundTo(B, 5),
        a: roundTo(a, 4),
        b: roundTo(b, 5),
      },
      Tb_min: roundTo(Tb_min, 2),
      VIb_cm_h: roundTo(VIb_cm_h, 3),
      VIb_mm_h: roundTo(VIb_mm_h, 2),
      brouwerClass: brouwer.label,
    },
    steps,
    status: r2Status === 'critico' ? 'critico' : brouwer.status,
    diagnostics,
    recommendations: [
      `No diseñar precipitaciones de aspersión superiores a VIb = ${fmt(VIb_mm_h, 1)} mm/h para evitar encharcamiento y escorrentía.`,
    ],
  };
}

// Analytical Kostiakov solver (given either A,B or a,b + target depth La_cm or soil parameters)
export interface KostiakovModelInput {
  A?: number;
  B?: number;
  a?: number;
  b?: number;
  targetDepth_cm?: number;
  soil?: {
    CC_vol: number;
    PMP_vol: number;
    prof_cm: number;
    p: number;
  };
}

export interface KostiakovModelData {
  A: number;
  B: number;
  a: number;
  b: number;
  Tb_min: number;
  VIb_cm_h: number;
  VIb_mm_h: number;
  brouwerClass: string;
  La_cm: number | null;
  To_min: number | null;
  To_hours: number | null;
}

export function analyzeKostiakovModel(
  input: KostiakovModelInput
): EngineResult<KostiakovModelData> {
  let A: number;
  let B: number;
  let a: number;
  let b: number;
  const steps: CalculationStep[] = [];

  if (input.A !== undefined && input.B !== undefined) {
    A = input.A;
    B = input.B;
    a = 60 * A * B;
    b = B - 1;
    steps.push({
      label: 'Parámetros derivados de la ecuación de lámina acumulada',
      formula: 'a = 60\\,A\\,B \\quad ; \\quad b = B - 1',
      substitution: `a = 60(${A})(${B}),\\; b = ${B} - 1`,
      result: `a = ${fmt(a, 3)}, b = ${fmt(b, 3)}`,
    });
  } else if (input.a !== undefined && input.b !== undefined) {
    a = input.a;
    b = input.b;
    B = b + 1;
    if (B <= 0) {
      throw new Error('El exponente b de Kostiakov debe cumplir -1 < b < 0.');
    }
    A = a / (60 * B);
    steps.push({
      label: 'Integración analítica de VI = a·To^b hacia I = A·To^B',
      formula: 'A = \\frac{a}{60(b+1)} \\quad ; \\quad B = b + 1',
      substitution: `A = \\frac{${a}}{60(${fmt(B, 3)})},\\; B = ${fmt(B, 3)}`,
      result: `I = ${fmt(A, 4)} · To^${fmt(B, 3)} cm`,
    });
  } else {
    throw new Error('Debe proporcionar (A, B) o (a, b) para el modelo de Kostiakov.');
  }

  const Tb_min = -600 * b;
  const VIb_cm_h = a * Math.pow(Tb_min, b);
  const VIb_mm_h = VIb_cm_h * 10;
  const brouwer = classifyBrouwerVIb(VIb_mm_h);

  steps.push({
    label: 'Tiempo básico (Tb) e Infiltración Básica (VIb)',
    formula: 'T_b = -600\\,b \\quad ; \\quad VI_b = a\\,T_b^b',
    substitution: `T_b = ${fmt(Tb_min, 1)}\\text{ min},\\; VI_b = ${fmt(a, 3)}(${fmt(Tb_min, 1)})^{${fmt(b, 3)}}`,
    result: `VIb = ${fmt(VIb_cm_h, 2)} cm/h (${fmt(VIb_mm_h, 1)} mm/h)`,
  });

  let La_cm: number | null = input.targetDepth_cm ?? null;
  if (La_cm === null && input.soil) {
    const { CC_vol, PMP_vol, prof_cm, p } = input.soil;
    La_cm = ((CC_vol - PMP_vol) / 100) * prof_cm * p;
    steps.push({
      label: 'Lámina objetivo a infiltrar (La)',
      formula: 'L_a = \\frac{CC_v - PMP_v}{100} \\times Z \\times p',
      substitution: `\\frac{${CC_vol} - ${PMP_vol}}{100} \\times ${prof_cm} \\times ${p}`,
      result: `${fmt(La_cm, 2)} cm (${fmt(La_cm * 10, 1)} mm)`,
    });
  }

  let To_min: number | null = null;
  let To_hours: number | null = null;
  if (La_cm !== null && La_cm > 0) {
    To_min = Math.pow(La_cm / A, 1 / B);
    To_hours = To_min / 60;
    steps.push({
      label: 'Tiempo de oportunidad para infiltrar La',
      formula: 'T_o = \\left(\\frac{L_a}{A}\\right)^{1/B}',
      substitution: `\\left(\\frac{${fmt(La_cm, 2)}}{${fmt(A, 4)}}\\right)^{1/${fmt(B, 3)}}`,
      result: `${fmt(To_min, 1)} min (${fmt(To_hours, 2)} h)`,
    });
  }

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Velocidad de Infiltración Básica (VIb)',
      value: `${fmt(VIb_mm_h, 1)} mm/h`,
      classification: brouwer.label,
      status: brouwer.status,
    },
  ];
  if (To_min !== null && La_cm !== null) {
    diagnostics.push({
      parameter: 'Tiempo de oportunidad requerido (To)',
      value: `${fmt(To_min, 1)} min (${fmt(To_hours ?? 0, 2)} h)`,
      classification: `Para infiltrar ${fmt(La_cm, 2)} cm`,
      status: 'optimo',
    });
  }

  return {
    data: {
      A: roundTo(A, 5),
      B: roundTo(B, 5),
      a: roundTo(a, 4),
      b: roundTo(b, 5),
      Tb_min: roundTo(Tb_min, 2),
      VIb_cm_h: roundTo(VIb_cm_h, 3),
      VIb_mm_h: roundTo(VIb_mm_h, 2),
      brouwerClass: brouwer.label,
      La_cm: La_cm !== null ? roundTo(La_cm, 3) : null,
      To_min: To_min !== null ? roundTo(To_min, 2) : null,
      To_hours: To_hours !== null ? roundTo(To_hours, 3) : null,
    },
    steps,
    status: brouwer.status,
    diagnostics,
    recommendations: [
      To_min !== null
        ? `Mantener el agua en contacto con el suelo durante ${fmt(To_min, 1)} min para infiltrar la lámina objetivo.`
        : 'Usa To = (La/A)^(1/B) para determinar el tiempo de riego en surcos o melgas.',
    ],
  };
}
