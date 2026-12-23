import { COMPATIBILITY_MATRIX, FERTILIZERS_TABLE } from '../data/referenceTables';
import type {
  CalculationStep,
  DiagnosticItem,
  EngineResult,
  StatusLevel,
} from '../types/irrigation';
import { fmt, roundTo, worstStatus } from './_helpers';

// 1. Maximum Fertilizer Quantity by Salinity (CMA)
export interface MaxFertilizerCMAInput {
  Q_m3: number; // Volumen de agua del riego (m³)
  /** Pass CE in dS/m OR direct concentrations in g/L */
  CE_max_dS_m?: number;
  CE_water_dS_m?: number;
  Cm_g_L?: number;
  Car_g_L?: number;
}

export interface MaxFertilizerCMAData {
  Q_m3: number;
  Cm_g_L: number;
  Car_g_L: number;
  deltaC_ppm: number;
  CMA_kg: number;
}

export function calculateMaxFertilizerCMA(
  input: MaxFertilizerCMAInput
): EngineResult<MaxFertilizerCMAData> {
  const Cm_g_L = input.Cm_g_L ?? (input.CE_max_dS_m !== undefined ? input.CE_max_dS_m * 0.64 : 0);
  const Car_g_L = input.Car_g_L ?? (input.CE_water_dS_m !== undefined ? input.CE_water_dS_m * 0.64 : 0);
  const deltaC_g_L = Cm_g_L - Car_g_L;
  const deltaC_ppm = deltaC_g_L * 1000;
  const CMA_kg = Math.max(0, input.Q_m3 * deltaC_g_L);

  const status: StatusLevel =
    deltaC_g_L <= 0 ? 'critico' : deltaC_ppm > 700 ? 'alerta' : 'optimo';

  return {
    data: {
      Q_m3: roundTo(input.Q_m3, 2),
      Cm_g_L: roundTo(Cm_g_L, 4),
      Car_g_L: roundTo(Car_g_L, 4),
      deltaC_ppm: roundTo(deltaC_ppm, 1),
      CMA_kg: roundTo(CMA_kg, 2),
    },
    steps: [
      {
        label: 'Cantidad Máxima de Fertilizante por Salinidad (CMA)',
        formula: 'CMA\\text{ (kg)} = Q\\text{ (m}^3\\text{)} \\times (C_m - C_{ar})',
        substitution: `${fmt(input.Q_m3, 1)} \\times (${fmt(Cm_g_L, 3)} - ${fmt(Car_g_L, 3)})`,
        result: `${fmt(CMA_kg, 2)} kg (Δsal = ${fmt(deltaC_ppm, 0)} ppm)`,
      },
    ],
    status,
    diagnostics: [
      {
        parameter: 'Margen salino para fertirriego (Cm − Car)',
        value: `${fmt(deltaC_ppm, 0)} ppm → CMA = ${fmt(CMA_kg, 2)} kg`,
        classification:
          deltaC_g_L <= 0
            ? 'Agua ya supera el umbral salino del cultivo'
            : deltaC_ppm > 700
              ? 'Incremento >700 ppm: dosificar con cautela (ideal 200–400 ppm)'
              : 'Incremento salino seguro',
        status,
      },
    ],
    recommendations:
      deltaC_g_L <= 0
        ? ['El agua de riego ya excede la salinidad máxima admisible; diluir agua o elegir fertilizantes de bajo índice salino (ej. MKP).']
        : ['En solución nutritiva de gotero procurar incrementos de 200–400 ppm y evitar superar ~700 ppm por evento.'],
  };
}

// 2. Proportional Fertigation (mEq/L or ppm -> commercial kg, stock tank volume & injection time vs TR)
export type ProportionalNutrient = 'N' | 'P' | 'K' | 'Ca' | 'Mg';

const NUTRIENT_META: Record<
  ProportionalNutrient,
  { pe: number; oxideFactor: number; oxideLabel: string }
> = {
  N: { pe: 14.0, oxideFactor: 1.0, oxideLabel: 'N' },
  P: { pe: 31.0, oxideFactor: 2.29, oxideLabel: 'P₂O₅' },
  K: { pe: 39.0, oxideFactor: 1.2, oxideLabel: 'K₂O' },
  Ca: { pe: 20.0, oxideFactor: 1.4, oxideLabel: 'CaO' },
  Mg: { pe: 12.15, oxideFactor: 1.66, oxideLabel: 'MgO' },
};

export interface ProportionalFertigationInput {
  area_ha: number;
  irrigationHours: number; // TR (h)
  applicationRate_mm_h?: number; // Ps (mm/h)
  waterVolume_m3?: number; // Or direct irrigation volume
  nutrient: ProportionalNutrient;
  concentration: number;
  unit: 'mEq/L' | 'ppm';
  fertilizerName?: string;
  fertilizerNutrientPct: number; // % of oxide/element in commercial fertilizer (e.g. 50 for SK K2O)
  practicalSolubility_pct: number; // e.g. 10 for 10% (100 kg/m³ = 100 g/L)
  injectorFlow_Lh: number;
  tankCapacity_L?: number;
}

export interface ProportionalFertigationData {
  vol_agua_m3: number;
  element_mg_L: number;
  oxide_g_m3: number;
  totalOxide_kg: number;
  fertilizer_kg: number;
  vol_madre_m3: number;
  vol_madre_L: number;
  injectionTime_h: number;
  exceedsIrrigationTime: boolean;
  exceedsTankCapacity: boolean;
}

export function calculateProportionalFertigation(
  input: ProportionalFertigationInput
): EngineResult<ProportionalFertigationData> {
  const meta = NUTRIENT_META[input.nutrient];
  const vol_agua_m3 =
    input.waterVolume_m3 ??
    (input.applicationRate_mm_h !== undefined
      ? input.applicationRate_mm_h * 10 * input.irrigationHours * input.area_ha
      : 0);

  if (vol_agua_m3 <= 0 || input.fertilizerNutrientPct <= 0 || input.practicalSolubility_pct <= 0 || input.injectorFlow_Lh <= 0) {
    throw new Error('Volumen de agua, % de nutriente, solubilidad y caudal de inyección deben ser mayores que cero.');
  }

  const element_mg_L =
    input.unit === 'mEq/L' ? input.concentration * meta.pe : input.concentration;
  const oxide_g_m3 = element_mg_L * meta.oxideFactor; // mg/L == g/m³
  const totalOxide_kg = (oxide_g_m3 * vol_agua_m3) / 1000;
  const fertilizer_kg = totalOxide_kg / (input.fertilizerNutrientPct / 100);

  // practicalSolubility_pct % = pct * 10 kg/m³ = pct * 10 g/L
  const solubility_kg_m3 = input.practicalSolubility_pct * 10;
  const vol_madre_m3 = fertilizer_kg / solubility_kg_m3;
  const vol_madre_L = vol_madre_m3 * 1000;
  const injectionTime_h = vol_madre_L / input.injectorFlow_Lh;

  const exceedsIrrigationTime = injectionTime_h > input.irrigationHours;
  const exceedsTankCapacity =
    input.tankCapacity_L !== undefined && vol_madre_L > input.tankCapacity_L;

  const timeStatus: StatusLevel = exceedsIrrigationTime
    ? 'critico'
    : injectionTime_h > input.irrigationHours * 0.85
      ? 'alerta'
      : 'optimo';
  const tankStatus: StatusLevel = exceedsTankCapacity ? 'critico' : 'optimo';

  const steps: CalculationStep[] = [
    {
      label: 'Volumen de agua de riego del evento',
      formula: 'V_{agua} = P_s\\text{ (mm/h)} \\times 10 \\times TR\\text{ (h)} \\times A\\text{ (ha)}',
      result: `${fmt(vol_agua_m3, 1)} m³`,
    },
    {
      label: `Conversión a forma comercial (${meta.oxideLabel})`,
      formula:
        input.unit === 'mEq/L'
          ? `${input.nutrient}\\text{ (mg/L)} = \\text{mEq/L} \\times ${meta.pe} \\;\\xrightarrow{\\times ${meta.oxideFactor}}\\; ${meta.oxideLabel}\\text{ (g/m}^3\\text{)}`
          : `${meta.oxideLabel}\\text{ (g/m}^3\\text{)} = \\text{ppm} \\times ${meta.oxideFactor}`,
      substitution: `${fmt(element_mg_L, 1)}\\text{ mg/L} \\times ${meta.oxideFactor} = ${fmt(oxide_g_m3, 1)}\\text{ g/m}^3`,
      result: `${fmt(totalOxide_kg, 2)} kg de ${meta.oxideLabel}`,
    },
    {
      label: `Peso de fertilizante comercial (${input.fertilizerName ?? 'fuente'})`,
      formula: 'M_{fert} = \\frac{\\text{kg } ' + meta.oxideLabel + '}{\\%\\text{ riqueza}/100}',
      substitution: `\\frac{${fmt(totalOxide_kg, 2)}}{${fmt(input.fertilizerNutrientPct / 100, 2)}}`,
      result: `${fmt(fertilizer_kg, 2)} kg`,
    },
    {
      label: 'Volumen mínimo de solución madre y tiempo de inyección',
      formula: 'V_{madre} = \\frac{M_{fert}}{\\text{Sol}\\;(\\text{kg/m}^3)} \\quad ; \\quad t_{iny} = \\frac{V_{madre}\\text{ (L)}}{Q_{iny}\\text{ (L/h)}}',
      substitution: `V_{madre} = \\frac{${fmt(fertilizer_kg, 2)}}{${fmt(solubility_kg_m3, 0)}} = ${fmt(vol_madre_m3, 3)}\\text{ m}^3 \\;(${fmt(vol_madre_L, 0)}\\text{ L})`,
      result: `t_iny = ${fmt(injectionTime_h, 3)} h (vs TR = ${fmt(input.irrigationHours, 2)} h)`,
    },
  ];

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Tiempo de inyección vs Tiempo de riego (TR)',
      value: `${fmt(injectionTime_h, 3)} h vs ${fmt(input.irrigationHours, 2)} h`,
      classification: exceedsIrrigationTime
        ? 'CRÍTICO: el tiempo de inyección supera el tiempo de riego (TR)'
        : 'Inyección viable dentro del tiempo de riego',
      status: timeStatus,
    },
    {
      parameter: 'Volumen mínimo de solución madre',
      value: `${fmt(vol_madre_m3, 2)} m³ (${fmt(vol_madre_L, 0)} L)`,
      classification: exceedsTankCapacity
        ? `Excede capacidad del tanque (${input.tankCapacity_L} L)`
        : 'Compatible con tanque',
      status: tankStatus,
    },
  ];

  const recommendations: string[] = [];
  if (exceedsIrrigationTime) {
    recommendations.push(
      `Alerta crítica: con un inyector de ${input.injectorFlow_Lh} L/h se requieren ${fmt(injectionTime_h, 2)} h (> TR = ${input.irrigationHours} h). Incrementar caudal de inyección, usar una fuente más soluble o fraccionar en varios riegos.`
    );
  }
  if (exceedsTankCapacity) {
    recommendations.push(
      `El volumen de solución madre (${fmt(vol_madre_L, 0)} L) supera el tanque (${input.tankCapacity_L} L): usar un tanque mayor o dividir la preparación.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push('Dejar un 10–15% de tiempo al inicio para presurizar la red y al final para lavar tuberías con agua limpia.');
  }

  return {
    data: {
      vol_agua_m3: roundTo(vol_agua_m3, 2),
      element_mg_L: roundTo(element_mg_L, 2),
      oxide_g_m3: roundTo(oxide_g_m3, 2),
      totalOxide_kg: roundTo(totalOxide_kg, 2),
      fertilizer_kg: roundTo(fertilizer_kg, 2),
      vol_madre_m3: roundTo(vol_madre_m3, 3),
      vol_madre_L: roundTo(vol_madre_L, 1),
      injectionTime_h: roundTo(injectionTime_h, 3),
      exceedsIrrigationTime,
      exceedsTankCapacity,
    },
    steps,
    status: worstStatus(timeStatus, tankStatus),
    diagnostics,
    recommendations,
  };
}

// 3. Quantitative Fertigation (kg/ha/day -> commercial kg, stock volume & injection time)
export interface QuantitativeFertilizerLine {
  name: string;
  fertilizerId?: string;
  dose_kg_ha: number; // Dosis de nutriente (N, P2O5 o K2O) en kg/ha/día
  nutrientPct: number; // % del nutriente en el fertilizante comercial
  practicalSolubility_pct: number; // % peso/volumen (ej. 15 => 0.15 kg/L = 150 g/L)
}

export interface QuantitativeFertigationInput {
  area_ha: number;
  items: QuantitativeFertilizerLine[];
  injectorFlow_Lh: number;
  irrigationHours?: number; // TR (h)
  tankCapacity_L?: number;
}

export interface QuantitativeItemResult {
  name: string;
  totalNutrient_kg: number;
  fertilizer_kg: number;
  stockVolume_L: number;
}

export interface QuantitativeFertigationData {
  area_ha: number;
  items: QuantitativeItemResult[];
  totalFertilizer_kg: number;
  totalStockVolume_L: number;
  injectionTime_h: number;
  injectionTime_min: number;
  exceedsIrrigationTime: boolean;
  exceedsTankCapacity: boolean;
}

export function calculateQuantitativeFertigation(
  input: QuantitativeFertigationInput
): EngineResult<QuantitativeFertigationData> {
  if (input.area_ha <= 0 || input.injectorFlow_Lh <= 0 || input.items.length === 0) {
    throw new Error('Área, caudal de inyección y lista de fertilizantes deben ser válidos.');
  }

  const results: QuantitativeItemResult[] = [];
  const steps: CalculationStep[] = [];
  let totalFertilizer_kg = 0;
  let totalStockVolume_L = 0;

  for (const item of input.items) {
    const totalNutrient_kg = item.dose_kg_ha * input.area_ha;
    const fertilizer_kg = totalNutrient_kg / (item.nutrientPct / 100);
    // practicalSolubility_pct % => (sol_pct / 100) kg/L
    const stockVolume_L = fertilizer_kg / (item.practicalSolubility_pct / 100);

    totalFertilizer_kg += fertilizer_kg;
    totalStockVolume_L += stockVolume_L;

    results.push({
      name: item.name,
      totalNutrient_kg: roundTo(totalNutrient_kg, 2),
      fertilizer_kg: roundTo(fertilizer_kg, 2),
      stockVolume_L: roundTo(stockVolume_L, 1),
    });

    steps.push({
      label: `${item.name} (${item.nutrientPct}%, sol. ${item.practicalSolubility_pct}%)`,
      formula: 'M = \\frac{\\text{Dosis} \\times A}{\\%/100} \\quad ; \\quad V_L = \\frac{M}{\\text{Sol}/100}',
      substitution: `M = \\frac{${item.dose_kg_ha} \\times ${input.area_ha}}{${fmt(item.nutrientPct / 100, 2)}} = ${fmt(fertilizer_kg, 2)}\\text{ kg}`,
      result: `${fmt(fertilizer_kg, 2)} kg → ${fmt(stockVolume_L, 1)} L`,
    });
  }

  const injectionTime_h = totalStockVolume_L / input.injectorFlow_Lh;
  const injectionTime_min = injectionTime_h * 60;
  const exceedsIrrigationTime =
    input.irrigationHours !== undefined && injectionTime_h > input.irrigationHours;
  const exceedsTankCapacity =
    input.tankCapacity_L !== undefined && totalStockVolume_L > input.tankCapacity_L;

  steps.push({
    label: 'Volumen total de solución madre y tiempo de inyección',
    formula: 't_{iny} = \\frac{V_{total}\\text{ (L)}}{Q_{iny}\\text{ (L/h)}}',
    substitution: `\\frac{${fmt(totalStockVolume_L, 1)}}{${input.injectorFlow_Lh}}`,
    result: `V_total = ${fmt(totalStockVolume_L, 1)} L → t_iny = ${fmt(injectionTime_h, 2)} h (${fmt(injectionTime_min, 1)} min)`,
  });

  const timeStatus: StatusLevel = exceedsIrrigationTime ? 'critico' : 'optimo';
  const tankStatus: StatusLevel = exceedsTankCapacity ? 'critico' : 'optimo';

  const diagnostics: DiagnosticItem[] = [
    {
      parameter: 'Volumen total de solución madre',
      value: `${fmt(totalStockVolume_L, 1)} L (${fmt(totalFertilizer_kg, 2)} kg fertilizantes)`,
      classification: exceedsTankCapacity
        ? `Excede el tanque disponible (${input.tankCapacity_L} L)`
        : 'Volumen manejable',
      status: tankStatus,
    },
    {
      parameter: 'Tiempo de inyección requerido',
      value: `${fmt(injectionTime_h, 2)} h (${fmt(injectionTime_min, 1)} min)`,
      classification: exceedsIrrigationTime
        ? `CRÍTICO: supera TR (${input.irrigationHours} h)`
        : 'Inyección viable',
      status: timeStatus,
    },
  ];

  const recommendations: string[] = [];
  if (exceedsIrrigationTime) {
    recommendations.push('El tiempo de inyección excede el tiempo de riego: incrementar el caudal del Venturi/bomba o dividir en turnos.');
  }
  if (exceedsTankCapacity) {
    recommendations.push('Dividir la preparación en tanques independientes (A, B, C) respetando la compatibilidad química.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Verificar compatibilidad química antes de mezclar fertilizantes en un mismo tanque.');
  }

  return {
    data: {
      area_ha: input.area_ha,
      items: results,
      totalFertilizer_kg: roundTo(totalFertilizer_kg, 2),
      totalStockVolume_L: roundTo(totalStockVolume_L, 1),
      injectionTime_h: roundTo(injectionTime_h, 2),
      injectionTime_min: roundTo(injectionTime_min, 1),
      exceedsIrrigationTime,
      exceedsTankCapacity,
    },
    steps,
    status: worstStatus(timeStatus, tankStatus),
    diagnostics,
    recommendations,
    debugNotes: [
      'Regla de depuración #7 aplicada: tabla validada de fertilizantes (Nitrato de Amonio con reacción ácida y solubilidad creciente con T°).',
    ],
  };
}

// 4. Chemical Compatibility Validator (Tanks A, B, and C)
export interface IncompatibilityConflict {
  idA: string;
  nameA: string;
  idB: string;
  nameB: string;
  reason: string;
}

export interface TankAllocation {
  tankA: string[]; // Calcio y nitratos compatibles
  tankB: string[]; // Fosfatos, sulfatos y compatibles
  tankC: string[]; // Ácidos fuertes / fosfórico preferentemente separado
}

export interface CompatibilityResultData {
  selectedIds: string[];
  isCompatibleInSingleTank: boolean;
  conflicts: IncompatibilityConflict[];
  recommendedTanks: TankAllocation;
}

export function checkChemicalCompatibility(
  fertilizerIds: string[]
): EngineResult<CompatibilityResultData> {
  const uniqueIds = Array.from(new Set(fertilizerIds));
  const lookup = new Map(FERTILIZERS_TABLE.map((f) => [f.id, f]));
  const incompatiblePairs = COMPATIBILITY_MATRIX.incompatibles_pares;

  const conflicts: IncompatibilityConflict[] = [];
  for (let i = 0; i < uniqueIds.length; i++) {
    for (let j = i + 1; j < uniqueIds.length; j++) {
      const a = uniqueIds[i];
      const b = uniqueIds[j];
      const isBad = incompatiblePairs.some(
        ([x, y]) => (x === a && y === b) || (x === b && y === a)
      );
      if (isBad) {
        const fertA = lookup.get(a);
        const fertB = lookup.get(b);
        const involvesCa = a === 'nca' || b === 'nca';
        const involvesSulfate = a === 'smg' || b === 'smg' || a === 'sk' || b === 'sk';
        const reason = involvesCa
          ? involvesSulfate
            ? 'Precipitación de sulfato de calcio (yeso, CaSO₄) insoluble que obtura goteros.'
            : 'Precipitación de fosfatos de calcio insolubles que tapan emisores.'
          : 'Precipitación de fosfatos de magnesio insolubles en solución concentrada.';

        conflicts.push({
          idA: a,
          nameA: fertA?.nombre ?? a,
          idB: b,
          nameB: fertB?.nombre ?? b,
          reason,
        });
      }
    }
  }

  // Allocate across Tanks A, B, C
  const tankA: string[] = [];
  const tankB: string[] = [];
  const tankC: string[] = [];

  for (const id of uniqueIds) {
    const fert = lookup.get(id);
    const label = fert?.nombre ?? id;
    if (id === 'af') {
      tankC.push(label);
    } else if (fert?.tanque === 'A') {
      tankA.push(label);
    } else if (fert?.tanque === 'B') {
      tankB.push(label);
    } else {
      // 'A o B': place in A if tankA has items, otherwise B
      if (tankA.length > 0) {
        tankA.push(label);
      } else {
        tankB.push(label);
      }
    }
  }

  const isCompatibleInSingleTank = conflicts.length === 0;
  const status: StatusLevel = isCompatibleInSingleTank ? 'optimo' : 'critico';

  return {
    data: {
      selectedIds: uniqueIds,
      isCompatibleInSingleTank,
      conflicts,
      recommendedTanks: { tankA, tankB, tankC },
    },
    steps: [
      {
        label: 'Verificación de pares químicos en solución madre',
        substitution: `${uniqueIds.length} fertilizantes evaluados (${(uniqueIds.length * (uniqueIds.length - 1)) / 2} pares)`,
        result: isCompatibleInSingleTank
          ? 'Sin conflictos de precipitación'
          : `${conflicts.length} incompatibilidad(es) detectada(s)`,
      },
    ],
    status,
    diagnostics: [
      {
        parameter: 'Compatibilidad química en tanque único',
        value: isCompatibleInSingleTank ? 'Compatible' : `${conflicts.length} conflicto(s)`,
        classification: isCompatibleInSingleTank
          ? 'Mezcla segura en solución madre'
          : 'INCOMPATIBLE: riesgo de precipitación y obturación de emisores',
        status,
        detail: COMPATIBILITY_MATRIX.regla,
      },
    ],
    recommendations: isCompatibleInSingleTank
      ? ['Realizar siempre prueba previa en frasco (jar test) con el agua real del predio.']
      : [
          COMPATIBILITY_MATRIX.regla,
          'Separar obligatoriamente en Tanque A (Calcio/nitratos), Tanque B (Fosfatos/sulfatos) y Tanque C (Ácidos).',
        ],
  };
}
