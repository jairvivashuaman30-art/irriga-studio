import type { CalculationStep, DiagnosticItem, EngineResult } from '../types/irrigation';
import { fmt, roundTo } from './_helpers';

export type PressureUnit =
  | 'bar'
  | 'cbar'
  | 'kPa'
  | 'hPa'
  | 'MPa'
  | 'PSI'
  | 'mca'
  | 'cmH2O'
  | 'atm'
  | 'pF';

export type SalinityUnit = 'dS/m' | 'uS/cm' | 'mEq/L' | 'mg/L' | 'ppm' | 'g/L' | 'psi_o_bar';

export type FlowUnit = 'L/s' | 'L/h' | 'm3/h' | 'm3/d' | 'GPM';

export type DepthVolumeUnit = 'mm' | 'cm' | 'm3/ha' | 'L/m2';

export type ConverterCategory = 'pressure' | 'salinity' | 'flow' | 'depth';

// Exact conversion factors to base units
const PRESSURE_TO_BAR: Record<Exclude<PressureUnit, 'pF'>, number> = {
  bar: 1,
  cbar: 0.01,
  kPa: 0.01,
  hPa: 0.001,
  MPa: 10,
  PSI: 1 / 14.503773773,
  mca: 1 / 10.1971621298,
  cmH2O: 1 / 1019.71621298,
  atm: 1.01325,
};

const FLOW_TO_LH: Record<FlowUnit, number> = {
  'L/h': 1,
  'L/s': 3600,
  'm3/h': 1000,
  'm3/d': 1000 / 24,
  GPM: 227.12470704, // US gallons/min -> L/h (3.785411784 * 60)
};

const DEPTH_TO_MM: Record<DepthVolumeUnit, number> = {
  mm: 1,
  cm: 10,
  'm3/ha': 0.1,
  'L/m2': 1,
};

export interface PressureConversionResult {
  inputValue: number;
  fromUnit: PressureUnit;
  toUnit?: PressureUnit;
  convertedValue?: number;
  all: Record<PressureUnit, number>;
}

export function convertPressure(
  value: number,
  fromUnit: PressureUnit,
  toUnit?: PressureUnit
): EngineResult<PressureConversionResult> {
  // Convert to bar (always tracking magnitude for pF = log10(hPa))
  let barValue: number;
  const steps: CalculationStep[] = [];

  if (fromUnit === 'pF') {
    const hPa = value <= 0 ? 0 : Math.pow(10, value);
    barValue = hPa / 1000;
    steps.push({
      label: 'Conversión desde pF a hPa y bar',
      formula: '\\text{hPa} = 10^{pF} \\quad ; \\quad \\text{bar} = \\frac{\\text{hPa}}{1000}',
      substitution: `10^{${fmt(value, 2)}} = ${fmt(hPa, 2)}\\text{ hPa} \\Rightarrow ${fmt(barValue, 4)}\\text{ bar}`,
      result: `${fmt(barValue, 4)} bar`,
    });
  } else {
    barValue = value * PRESSURE_TO_BAR[fromUnit];
    steps.push({
      label: 'Conversión a unidad base (bar)',
      formula: 'P_{\\text{bar}} = P_{\\text{origen}} \\times f_{\\text{bar}}',
      substitution: `${fmt(value, 4)}\\text{ ${fromUnit}} \\times ${PRESSURE_TO_BAR[fromUnit].toPrecision(6)}`,
      result: `${fmt(barValue, 5)} bar`,
    });
  }

  const absHPa = Math.abs(barValue * 1000);
  const pFValue = absHPa <= 1 ? 0 : Math.log10(absHPa);

  const all: Record<PressureUnit, number> = {
    bar: roundTo(barValue, 6),
    cbar: roundTo(barValue / PRESSURE_TO_BAR.cbar, 4),
    kPa: roundTo(barValue / PRESSURE_TO_BAR.kPa, 4),
    hPa: roundTo(barValue / PRESSURE_TO_BAR.hPa, 4),
    MPa: roundTo(barValue / PRESSURE_TO_BAR.MPa, 6),
    PSI: roundTo(barValue / PRESSURE_TO_BAR.PSI, 4),
    mca: roundTo(barValue / PRESSURE_TO_BAR.mca, 4),
    cmH2O: roundTo(barValue / PRESSURE_TO_BAR.cmH2O, 3),
    atm: roundTo(barValue / PRESSURE_TO_BAR.atm, 6),
    pF: roundTo(pFValue, 3),
  };

  if (toUnit) {
    steps.push({
      label: `Conversión a unidad destino (${toUnit})`,
      formula: toUnit === 'pF' ? 'pF = \\log_{10}(|\\text{hPa}|)' : `P_{${toUnit}} = P_{\\text{bar}} / f`,
      result: `${all[toUnit]} ${toUnit}`,
    });
  }

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Equivalencia de tensión / presión',
      value: `${all.bar} bar (${all.cbar} cbar, pF ${all.pF})`,
      classification:
        Math.abs(all.bar) >= 14.5 && Math.abs(all.bar) <= 15.5
          ? 'Referencia PMP (~15 bar, pF 4.2)'
          : Math.abs(all.bar) >= 0.3 && Math.abs(all.bar) <= 0.35
            ? 'Referencia CC (~0.33 bar, pF 2.5)'
            : 'Conversión válida',
      status: 'optimo',
    },
  ];

  return {
    data: {
      inputValue: value,
      fromUnit,
      toUnit,
      convertedValue: toUnit ? all[toUnit] : undefined,
      all,
    },
    steps,
    status: 'optimo',
    diagnostics,
    recommendations: [
      'Recuerda: 1 bar = 100 cbar = 100 kPa = 1000 hPa ≈ 10.20 mca ≈ 14.50 PSI; CC ≈ 0.33 bar (pF 2.5) y PMP ≈ 15 bar (pF 4.2).',
    ],
  };
}

export interface SalinityConversionResult {
  inputValue: number;
  fromUnit: SalinityUnit;
  toUnit?: SalinityUnit;
  convertedValue?: number;
  all: Record<SalinityUnit, number>;
}

/**
 * Rule 3 (Audit): 1 dS/m = 1000 uS/cm (from uS/cm to dS/m divide by 1000).
 * Equivalents: STD (mg/L or ppm) = 640 * CE; g/L = 0.64 * CE; mEq/L = 10 * CE; psi_o (bar) = -0.36 * CE.
 */
export function convertSalinity(
  value: number,
  fromUnit: SalinityUnit,
  toUnit?: SalinityUnit
): EngineResult<SalinityConversionResult> {
  let ce_dS_m: number;
  const steps: CalculationStep[] = [];

  switch (fromUnit) {
    case 'dS/m':
      ce_dS_m = value;
      break;
    case 'uS/cm':
      ce_dS_m = value / 1000;
      steps.push({
        label: 'Corrección de unidades µS/cm → dS/m',
        formula: 'CE\\text{ (dS/m)} = \\frac{CE\\text{ (}\\mu\\text{S/cm)}}{1000}',
        substitution: `${value} / 1000`,
        result: `${fmt(ce_dS_m, 4)} dS/m`,
        note: '1 dS/m = 1000 µS/cm (nunca multiplicar por 1000 al pasar a dS/m).',
      });
      break;
    case 'mEq/L':
      ce_dS_m = value / 10;
      break;
    case 'mg/L':
    case 'ppm':
      ce_dS_m = value / 640;
      break;
    case 'g/L':
      ce_dS_m = value / 0.64;
      break;
    case 'psi_o_bar':
      ce_dS_m = Math.abs(value) / 0.36;
      break;
  }

  if (fromUnit !== 'uS/cm') {
    steps.push({
      label: 'Conversión a unidad base (CE en dS/m)',
      formula: '1\\text{ dS/m} = 1000\\,\\mu\\text{S/cm} \\approx 10\\text{ mEq/L} \\approx 640\\text{ mg/L} \\approx 0.64\\text{ g/L}',
      substitution: `${value} ${fromUnit}`,
      result: `${fmt(ce_dS_m, 4)} dS/m`,
    });
  }

  const psi_o_bar = -0.36 * ce_dS_m;

  steps.push({
    label: 'Potencial osmótico estimado (Ψo)',
    formula: '\\Psi_o\\text{ (bar)} = -0.36 \\times CE_a',
    substitution: `-0.36 \\times ${fmt(ce_dS_m, 4)}`,
    result: `${fmt(psi_o_bar, 4)} bar`,
  });

  const all: Record<SalinityUnit, number> = {
    'dS/m': roundTo(ce_dS_m, 5),
    'uS/cm': roundTo(ce_dS_m * 1000, 2),
    'mEq/L': roundTo(ce_dS_m * 10, 4),
    'mg/L': roundTo(ce_dS_m * 640, 2),
    ppm: roundTo(ce_dS_m * 640, 2),
    'g/L': roundTo(ce_dS_m * 0.64, 5),
    psi_o_bar: roundTo(psi_o_bar, 5),
  };

  const status = ce_dS_m < 0.7 ? 'optimo' : ce_dS_m <= 3.0 ? 'alerta' : 'critico';
  const classification =
    ce_dS_m < 0.7
      ? 'Sin restricción de salinidad (FAO-29)'
      : ce_dS_m <= 3.0
        ? 'Restricción ligera a moderada (FAO-29)'
        : 'Restricción severa de salinidad (FAO-29)';

  return {
    data: {
      inputValue: value,
      fromUnit,
      toUnit,
      convertedValue: toUnit ? all[toUnit] : undefined,
      all,
    },
    steps,
    status,
    diagnostics: [
      {
        parameter: 'Salinidad equivalente (FAO-29)',
        value: `${all['dS/m']} dS/m (${all['mg/L']} ppm)`,
        classification,
        status,
      },
    ],
    recommendations:
      status === 'critico'
        ? ['Evaluar fracción de lavado (FL), mezcla con agua de mejor calidad o cultivos tolerantes.']
        : status === 'alerta'
          ? ['Monitorear CE del extracto de saturación y programar lavados periódicos.']
          : ['Agua de baja salinidad; apta para la mayoría de los cultivos.'],
    debugNotes: [
      'Regla de depuración #3 aplicada: 1 dS/m = 1000 µS/cm (de µS/cm a dS/m se divide entre 1000).',
    ],
  };
}

export interface FlowConversionResult {
  inputValue: number;
  fromUnit: FlowUnit;
  toUnit?: FlowUnit;
  convertedValue?: number;
  all: Record<FlowUnit, number>;
}

export function convertFlow(
  value: number,
  fromUnit: FlowUnit,
  toUnit?: FlowUnit
): EngineResult<FlowConversionResult> {
  const lhValue = value * FLOW_TO_LH[fromUnit];

  const all: Record<FlowUnit, number> = {
    'L/s': roundTo(lhValue / FLOW_TO_LH['L/s'], 6),
    'L/h': roundTo(lhValue, 4),
    'm3/h': roundTo(lhValue / FLOW_TO_LH['m3/h'], 5),
    'm3/d': roundTo(lhValue / FLOW_TO_LH['m3/d'], 4),
    GPM: roundTo(lhValue / FLOW_TO_LH.GPM, 4),
  };

  const steps: CalculationStep[] = [
    {
      label: 'Conversión a caudal base (L/h)',
      formula: 'Q_{\\text{L/h}} = Q_{\\text{origen}} \\times f_{\\text{L/h}}',
      substitution: `${value} ${fromUnit} \\rightarrow ${fmt(lhValue, 4)}\\text{ L/h}`,
      result: `${fmt(lhValue, 4)} L/h`,
    },
  ];

  if (toUnit) {
    steps.push({
      label: `Conversión a ${toUnit}`,
      result: `${all[toUnit]} ${toUnit}`,
    });
  }

  return {
    data: {
      inputValue: value,
      fromUnit,
      toUnit,
      convertedValue: toUnit ? all[toUnit] : undefined,
      all,
    },
    steps,
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Caudal equivalente',
        value: `${all['L/s']} L/s = ${all['m3/h']} m³/h = ${all['L/h']} L/h`,
        classification: 'Conversión hidráulica válida',
        status: 'optimo',
      },
    ],
    recommendations: ['1 L/s equivale exactamente a 3.6 m³/h y a 3,600 L/h (86.4 m³/día).'],
  };
}

export interface DepthVolumeConversionResult {
  inputValue: number;
  fromUnit: DepthVolumeUnit;
  toUnit?: DepthVolumeUnit;
  convertedValue?: number;
  all: Record<DepthVolumeUnit, number>;
}

export function convertDepthVolume(
  value: number,
  fromUnit: DepthVolumeUnit,
  toUnit?: DepthVolumeUnit
): EngineResult<DepthVolumeConversionResult> {
  const mmValue = value * DEPTH_TO_MM[fromUnit];

  const all: Record<DepthVolumeUnit, number> = {
    mm: roundTo(mmValue, 5),
    cm: roundTo(mmValue / DEPTH_TO_MM.cm, 5),
    'm3/ha': roundTo(mmValue / DEPTH_TO_MM['m3/ha'], 4),
    'L/m2': roundTo(mmValue / DEPTH_TO_MM['L/m2'], 5),
  };

  const steps: CalculationStep[] = [
    {
      label: 'Conversión a lámina base (mm)',
      formula: '1\\text{ mm} = 0.1\\text{ cm} = 1\\text{ L/m}^2 = 10\\text{ m}^3/\\text{ha}',
      substitution: `${value} ${fromUnit}`,
      result: `${all.mm} mm (${all['m3/ha']} m³/ha)`,
    },
  ];

  return {
    data: {
      inputValue: value,
      fromUnit,
      toUnit,
      convertedValue: toUnit ? all[toUnit] : undefined,
      all,
    },
    steps,
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Lámina / Volumen por hectárea',
        value: `${all.mm} mm = ${all.cm} cm = ${all['m3/ha']} m³/ha`,
        classification: 'Equivalencia volumétrica exacta',
        status: 'optimo',
      },
    ],
    recommendations: ['Para convertir cualquier lámina en mm a m³/ha multiplica por 10; de cm a m³/ha multiplica por 100.'],
  };
}
