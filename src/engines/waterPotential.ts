import type { EngineResult, StatusLevel } from '../types/irrigation';
import { fmt, roundTo } from './_helpers';

// 1. Total Water Potential (Ψw = Ψg + Ψm + Ψp + Ψs)
export interface TotalPotentialInput {
  psi_g: number; // cm H2O (or consistent unit)
  psi_m?: number; // <= 0 in unsaturated soil
  psi_p?: number; // >= 0 in saturated soil
  psi_s?: number; // <= 0 osmotic
  unit?: 'cmH2O' | 'bar' | 'kPa';
}

export interface TotalPotentialData {
  psi_g: number;
  psi_m: number;
  psi_p: number;
  psi_s: number;
  psi_w: number;
  unit: string;
}

export function calculateTotalPotential(
  input: TotalPotentialInput
): EngineResult<TotalPotentialData> {
  const { psi_g, psi_m = 0, psi_p = 0, psi_s = 0, unit = 'cmH2O' } = input;
  const psi_w = psi_g + psi_m + psi_p + psi_s;
  const bothActive = psi_m < 0 && psi_p > 0;

  const status: StatusLevel = bothActive ? 'alerta' : 'optimo';

  return {
    data: {
      psi_g: roundTo(psi_g, 3),
      psi_m: roundTo(psi_m, 3),
      psi_p: roundTo(psi_p, 3),
      psi_s: roundTo(psi_s, 3),
      psi_w: roundTo(psi_w, 3),
      unit,
    },
    steps: [
      {
        label: 'Potencial hídrico total del suelo (Ψw)',
        formula: '\\Psi_w = \\Psi_g + \\Psi_m + \\Psi_p + \\Psi_s',
        substitution: `${fmt(psi_g, 2)} + (${fmt(psi_m, 2)}) + ${fmt(psi_p, 2)} + (${fmt(psi_s, 2)})`,
        result: `${fmt(psi_w, 2)} ${unit}`,
      },
    ],
    status,
    diagnostics: [
      {
        parameter: 'Potencial total (Ψw)',
        value: `${fmt(psi_w, 2)} ${unit}`,
        classification: bothActive
          ? 'Advertencia: Ψm y Ψp son mutuamente excluyentes en un mismo punto'
          : psi_p > 0
            ? 'Zona saturada (bajo nivel freático)'
            : 'Zona no saturada',
        status,
      },
    ],
    recommendations: bothActive
      ? ['En un punto físico del suelo, si está saturado actúa Ψp (>0) y Ψm=0; si no está saturado actúa Ψm (<0) y Ψp=0.']
      : ['El agua se mueve siempre desde el punto de mayor (menos negativo) hacia el de menor (más negativo) potencial total Ψw.'],
  };
}

// 2. Tensiometer Water Column Correction & Agronomic Traffic Light
export interface TensiometerCorrectionInput {
  vacuumReading_cb: number; // Lectura del vacuómetro (positivo en cb, ej. 12 cb)
  Zg_cm: number; // Altura del vacuómetro sobre la superficie del suelo (cm)
  Zc_cm: number; // Profundidad de la cápsula cerámica bajo la superficie (cm)
}

export interface TensiometerCorrectionData {
  vacuumReading_cb: number;
  columnCorrection_cm: number;
  psi_m_cm: number;
  psi_m_cb: number;
  tension_cb: number; // magnitude (>= 0)
  psi_m_bar: number;
  agronomicBand: string;
}

export function classifyTensiometerTension(tension_cb: number): { band: string; status: StatusLevel } {
  if (tension_cb <= 10) {
    return { band: '0–10 cb: Agua libre / saturado (riesgo de anoxia)', status: 'alerta' };
  }
  if (tension_cb <= 20) {
    return { band: '10–20 cb: Humedad óptima de mínimo esfuerzo', status: 'optimo' };
  }
  if (tension_cb < 30) {
    return { band: '20–30 cb: Humedad adecuada (próximo a riego en arenosos)', status: 'optimo' };
  }
  if (tension_cb <= 60) {
    return { band: '30–60 cb: Rango de inicio de riego según textura', status: 'alerta' };
  }
  if (tension_cb <= 70) {
    return { band: '60–70 cb: Agotamiento alto (inicio tardío en arcillosos)', status: 'alerta' };
  }
  return {
    band:
      tension_cb > 80
        ? '>80 cb: Estrés severo y riesgo de cavitación del tensiómetro'
        : '>70 cb: Estrés hídrico (regar de inmediato)',
    status: 'critico',
  };
}

export function correctTensiometerReading(
  input: TensiometerCorrectionInput
): EngineResult<TensiometerCorrectionData> {
  const { vacuumReading_cb, Zg_cm, Zc_cm } = input;
  const columnCorrection_cm = Zg_cm + Zc_cm;
  const psi_m_cm = -vacuumReading_cb * 10 + columnCorrection_cm;
  const psi_m_cb = psi_m_cm / 10;
  const tension_cb = Math.max(0, -psi_m_cb);
  const psi_m_bar = psi_m_cb / 100;

  const { band, status } = classifyTensiometerTension(tension_cb);

  return {
    data: {
      vacuumReading_cb: roundTo(vacuumReading_cb, 2),
      columnCorrection_cm: roundTo(columnCorrection_cm, 2),
      psi_m_cm: roundTo(psi_m_cm, 2),
      psi_m_cb: roundTo(psi_m_cb, 2),
      tension_cb: roundTo(tension_cb, 2),
      psi_m_bar: roundTo(psi_m_bar, 4),
      agronomicBand: band,
    },
    steps: [
      {
        label: 'Corrección por columna de agua del tensiómetro',
        formula: '\\Psi_t(\\text{cm}) = -L_{vac}(\\text{cb}) \\times 10 + (Z_g + Z_c)',
        substitution: `-${fmt(vacuumReading_cb, 1)} \\times 10 + (${fmt(Zg_cm, 1)} + ${fmt(Zc_cm, 1)})`,
        result: `${fmt(psi_m_cm, 1)} cm H₂O = ${fmt(psi_m_cb, 2)} cb (${fmt(psi_m_bar, 3)} bar)`,
      },
    ],
    status,
    diagnostics: [
      {
        parameter: 'Tensión matricial corregida',
        value: `${fmt(tension_cb, 2)} cb (${fmt(psi_m_cm, 1)} cm H₂O)`,
        classification: band,
        status,
      },
    ],
    recommendations:
      tension_cb > 80
        ? ['El tensiómetro puede haber cavitado (>80 cb): purgar/rellenar con agua desaireada o complementar con sensores FDR/TDR.']
        : tension_cb <= 10
          ? ['Suspender riego temporalmente para permitir aireación del perfil.']
          : tension_cb >= 30
            ? ['Evaluar inicio de riego de acuerdo con la textura del suelo (30 cb arenosos, 45–60 cb francos/arcillosos).']
            : ['Mantener la programación actual; las plantas extraen agua con mínimo esfuerzo.'],
  };
}

// 3. Flow Direction Between Two Tensiometers
export interface TwoTensiometersFlowInput {
  pointA: { label?: string; depth_cm: number; tension_cb: number; elevation_cm?: number };
  pointB: { label?: string; depth_cm: number; tension_cb: number; elevation_cm?: number };
}

export interface TwoTensiometersFlowData {
  psi_w_A_cm: number;
  psi_w_B_cm: number;
  deltaPsi_cm: number;
  direction: 'A_to_B' | 'B_to_A' | 'equilibrio';
  directionText: string;
}

export function analyzeTwoTensiometersFlow(
  input: TwoTensiometersFlowInput
): EngineResult<TwoTensiometersFlowData> {
  const labelA = input.pointA.label ?? 'Tensiómetro A';
  const labelB = input.pointB.label ?? 'Tensiómetro B';

  // Gravitational head using surface = 0 (downward negative) plus optional surface elevation
  const psi_g_A = (input.pointA.elevation_cm ?? 0) - input.pointA.depth_cm;
  const psi_g_B = (input.pointB.elevation_cm ?? 0) - input.pointB.depth_cm;
  const psi_m_A = -Math.abs(input.pointA.tension_cb) * 10;
  const psi_m_B = -Math.abs(input.pointB.tension_cb) * 10;

  const psi_w_A = psi_g_A + psi_m_A;
  const psi_w_B = psi_g_B + psi_m_B;
  const deltaPsi = psi_w_A - psi_w_B;

  let direction: TwoTensiometersFlowData['direction'];
  let directionText: string;
  if (Math.abs(deltaPsi) < 1e-6) {
    direction = 'equilibrio';
    directionText = 'Equilibrio hidráulico (sin flujo neto)';
  } else if (psi_w_A > psi_w_B) {
    direction = 'A_to_B';
    directionText = `Flujo desde ${labelA} hacia ${labelB}`;
  } else {
    direction = 'B_to_A';
    directionText = `Flujo desde ${labelB} hacia ${labelA}`;
  }

  return {
    data: {
      psi_w_A_cm: roundTo(psi_w_A, 2),
      psi_w_B_cm: roundTo(psi_w_B, 2),
      deltaPsi_cm: roundTo(deltaPsi, 2),
      direction,
      directionText,
    },
    steps: [
      {
        label: `Potencial total en ${labelA}`,
        formula: '\\Psi_{wA} = \\Psi_{gA} + \\Psi_{mA}',
        substitution: `${fmt(psi_g_A, 1)} + (${fmt(psi_m_A, 1)})`,
        result: `${fmt(psi_w_A, 1)} cm`,
      },
      {
        label: `Potencial total en ${labelB}`,
        formula: '\\Psi_{wB} = \\Psi_{gB} + \\Psi_{mB}',
        substitution: `${fmt(psi_g_B, 1)} + (${fmt(psi_m_B, 1)})`,
        result: `${fmt(psi_w_B, 1)} cm`,
      },
    ],
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Gradiente de potencial hídrico',
        value: `ΔΨw = ${fmt(deltaPsi, 1)} cm`,
        classification: directionText,
        status: 'optimo',
      },
    ],
    recommendations: [
      direction === 'A_to_B' && input.pointB.depth_cm > input.pointA.depth_cm
        ? 'Flujo descendente (drenaje / recarga profunda).'
        : direction === 'B_to_A' && input.pointB.depth_cm > input.pointA.depth_cm
          ? 'Flujo ascendente (ascenso capilar o extracción radicular superficial).'
          : directionText,
    ],
  };
}

// 4. Equilibrium Distance on a Slope (Tensiómetros en Ladera)
export interface SlopeEquilibriumInput {
  T1_cb: number; // Tensiómetro arriba (cb)
  T2_cb: number; // Tensiómetro abajo (cb)
  pendiente_pct: number; // Pendiente (%)
}

export interface SlopeEquilibriumData {
  delta_h_cm: number;
  D_horiz_cm: number;
  d_inclinada_cm: number;
  D_horiz_m: number;
  d_inclinada_m: number;
}

export function calculateSlopeEquilibrium(
  input: SlopeEquilibriumInput
): EngineResult<SlopeEquilibriumData> {
  const { T1_cb, T2_cb, pendiente_pct } = input;
  if (pendiente_pct <= 0) {
    throw new Error('La pendiente (%) debe ser mayor que cero.');
  }

  // At equilibrium: Ψw1 = Ψw2 => ΔΨg = -(Ψm1 - Ψm2) => Δh = |(T1 - T2) * 10|
  const delta_h_cm = Math.abs(T1_cb - T2_cb) * 10;
  const D_horiz_cm = delta_h_cm / (pendiente_pct / 100);
  const d_inclinada_cm = Math.sqrt(D_horiz_cm * D_horiz_cm + delta_h_cm * delta_h_cm);

  return {
    data: {
      delta_h_cm: roundTo(delta_h_cm, 2),
      D_horiz_cm: roundTo(D_horiz_cm, 2),
      d_inclinada_cm: roundTo(d_inclinada_cm, 2),
      D_horiz_m: roundTo(D_horiz_cm / 100, 3),
      d_inclinada_m: roundTo(d_inclinada_cm / 100, 3),
    },
    steps: [
      {
        label: 'Desnivel necesario para equilibrio (Δh)',
        formula: '\\Delta h = |T_1 - T_2| \\times 10',
        substitution: `|${fmt(T1_cb, 1)} - ${fmt(T2_cb, 1)}| \\times 10`,
        result: `${fmt(delta_h_cm, 2)} cm`,
      },
      {
        label: 'Distancia horizontal (D_horiz)',
        formula: 'D_{horiz} = \\frac{\\Delta h}{S/100}',
        substitution: `\\frac{${fmt(delta_h_cm, 2)}}{${fmt(pendiente_pct / 100, 2)}}`,
        result: `${fmt(D_horiz_cm, 2)} cm (${fmt(D_horiz_cm / 100, 2)} m)`,
      },
      {
        label: 'Distancia inclinada sobre la ladera (d)',
        formula: 'd = \\sqrt{D_{horiz}^2 + \\Delta h^2}',
        substitution: `\\sqrt{${fmt(D_horiz_cm, 2)}^2 + ${fmt(delta_h_cm, 2)}^2}`,
        result: `${fmt(d_inclinada_cm, 2)} cm (${fmt(d_inclinada_cm / 100, 2)} m)`,
      },
    ],
    status: 'optimo',
    diagnostics: [
      {
        parameter: 'Equilibrio en ladera',
        value: `d = ${fmt(d_inclinada_cm, 2)} cm (Δh = ${fmt(delta_h_cm, 1)} cm)`,
        classification: `Pendiente ${fmt(pendiente_pct, 1)}%`,
        status: 'optimo',
      },
    ],
    recommendations: [
      `A una distancia inclinada de ${fmt(d_inclinada_cm, 2)} cm (${fmt(d_inclinada_cm / 100, 2)} m) no existe flujo neto entre ambos tensiómetros.`,
    ],
  };
}

// 5. Hydrostatic Equilibrium Profile Table given Water Table Depth
export interface HydrostaticProfileRow {
  depth_cm: number;
  psi_g_cm: number;
  psi_m_cm: number;
  psi_p_cm: number;
  psi_w_cm: number;
  zone: 'No saturada' | 'Nivel freático' | 'Saturada';
}

export function generateHydrostaticProfile(
  waterTableDepth_cm: number,
  depths_cm: number[] = [0, 30, 60, 80, 110, 150]
): EngineResult<{ waterTableDepth_cm: number; psi_w_constant_cm: number; rows: HydrostaticProfileRow[] }> {
  const uniqueSorted = Array.from(new Set([...depths_cm, waterTableDepth_cm])).sort((a, b) => a - b);
  const psi_w_constant_cm = -waterTableDepth_cm;

  const rows: HydrostaticProfileRow[] = uniqueSorted.map((z) => {
    const psi_g = -z;
    let psi_m = 0;
    let psi_p = 0;
    let zone: HydrostaticProfileRow['zone'];

    if (z < waterTableDepth_cm) {
      psi_m = -(waterTableDepth_cm - z);
      zone = 'No saturada';
    } else if (z === waterTableDepth_cm) {
      zone = 'Nivel freático';
    } else {
      psi_p = z - waterTableDepth_cm;
      zone = 'Saturada';
    }

    return {
      depth_cm: roundTo(z, 2),
      psi_g_cm: roundTo(psi_g, 2),
      psi_m_cm: roundTo(psi_m, 2),
      psi_p_cm: roundTo(psi_p, 2),
      psi_w_cm: roundTo(psi_g + psi_m + psi_p, 2),
      zone,
    };
  });

  const shallowWT = waterTableDepth_cm < 60;

  return {
    data: {
      waterTableDepth_cm,
      psi_w_constant_cm,
      rows,
    },
    steps: [
      {
        label: 'Condición de equilibrio hidrostático (plano de referencia en superficie z = 0)',
        formula: '\\Psi_w(z) = \\Psi_g(z) + \\Psi_m(z) + \\Psi_p(z) = -Z_{NF} = \\text{cte}',
        substitution: `Z_{NF} = ${fmt(waterTableDepth_cm, 1)}\\text{ cm} \\Rightarrow \\Psi_w = ${fmt(psi_w_constant_cm, 1)}\\text{ cm}`,
        result: `${rows.length} niveles calculados con Ψw = ${fmt(psi_w_constant_cm, 1)} cm`,
      },
    ],
    status: shallowWT ? 'alerta' : 'optimo',
    diagnostics: [
      {
        parameter: 'Profundidad del nivel freático',
        value: `${fmt(waterTableDepth_cm, 1)} cm`,
        classification: shallowWT ? 'Nivel freático superficial (riesgo de asfixia/salinización)' : 'Nivel freático moderado/profundo',
        status: shallowWT ? 'alerta' : 'optimo',
      },
    ],
    recommendations: shallowWT
      ? ['Nivel freático somero (<60 cm): evaluar drenaje agrícola y vigilar ascenso capilar de sales.']
      : ['En equilibrio hidrostático el potencial total es idéntico en todo el perfil (sin flujo vertical).'],
  };
}
