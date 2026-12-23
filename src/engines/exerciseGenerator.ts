import { CROP_SALT_TOLERANCE_FAO29 } from '../data/referenceTables';
import type {
  AcidId,
  LabId,
  PracticeAnswerEvaluation,
  PracticeExercise,
} from '../types/irrigation';
import { roundTo } from './_helpers';
import { evaluateWaterQuality } from './waterQuality';
import {
  calculateAcidification,
  calculateLeachingFraction,
  calculateWaterBlending,
} from './salinityControl';
import { calculateHydrodynamicSample, calculateIrrigationDepth } from './soilPhysics';
import { calculateSlopeEquilibrium, correctTensiometerReading } from './waterPotential';
import { analyzeKostiakovModel } from './infiltration';
import { calculateClassAPanET0, calculateCropWaterDemand } from './cropWater';
import { calculateWetBulb, evaluateUniformity } from './uniformityBulb';
import { calculateIrrigationSchedule } from './scheduling';
import {
  calculateProportionalFertigation,
  calculateQuantitativeFertigation,
} from './fertigation';

/**
 * Deterministic PRNG (Mulberry32) so tests and reproducible practice seeds work reliably.
 */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randRange(rng: () => number, min: number, max: number, decimals = 2): number {
  const raw = min + rng() * (max - min);
  return roundTo(raw, decimals);
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(min + rng() * (max - min + 1));
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function evaluatePracticeAnswer(
  userValue: number,
  expectedValue: number,
  tolerancePct: number
): PracticeAnswerEvaluation {
  if (!Number.isFinite(userValue) || !Number.isFinite(expectedValue)) {
    return {
      isCorrect: false,
      userValue,
      expectedValue,
      diff: Number.NaN,
      errorPct: 100,
      tolerancePct,
    };
  }

  const diff = userValue - expectedValue;
  const absDiff = Math.abs(diff);

  if (Math.abs(expectedValue) < 1e-6) {
    const isCorrect = absDiff <= 0.05;
    return {
      isCorrect,
      userValue: roundTo(userValue, 4),
      expectedValue: roundTo(expectedValue, 4),
      diff: roundTo(diff, 4),
      errorPct: isCorrect ? 0 : 100,
      tolerancePct,
    };
  }

  const errorPct = (absDiff / Math.abs(expectedValue)) * 100;
  return {
    isCorrect: errorPct <= tolerancePct,
    userValue: roundTo(userValue, 4),
    expectedValue: roundTo(expectedValue, 4),
    diff: roundTo(diff, 4),
    errorPct: roundTo(errorPct, 2),
    tolerancePct,
  };
}

export function generateExercise(labId: LabId, seed?: number): PracticeExercise {
  const actualSeed =
    seed !== undefined ? seed : Math.floor(Math.random() * 1_000_000_000) ^ Date.now();
  const rng = createRng(actualSeed);
  const id = `ex_${labId}_${Math.abs(actualSeed)}`;

  switch (labId) {
    case 'water-quality': {
      const Ca = randRange(rng, 2.5, 14.0, 1);
      const Mg = randRange(rng, 1.5, 8.5, 1);
      const K = randRange(rng, 0.1, 0.8, 2);
      const Na = randRange(rng, 4.0, 24.0, 1);
      const sumCat = roundTo(Ca + Mg + K + Na, 2);
      const HCO3 = randRange(rng, 2.0, Math.min(11.0, sumCat * 0.45), 1);
      const SO4 = randRange(rng, 1.2, Math.min(8.0, sumCat * 0.3), 1);
      const Cl = roundTo(Math.max(0.8, sumCat - HCO3 - SO4), 2);
      const CE = roundTo(sumCat / 10, 2);
      const pH = randRange(rng, 7.1, 8.2, 2);
      const lamina_mm = pick(rng, [400, 500, 600, 800] as const);

      const res = evaluateWaterQuality({
        pH,
        CE,
        Ca,
        Mg,
        K,
        Na,
        NO3: 0,
        CO3: 0,
        HCO3,
        SO4,
        Cl,
        B: 0.4,
        lamina_mm,
      });

      return {
        id,
        labId,
        unitId: '1',
        title: 'Diagnóstico Químico de Agua de Riego',
        statement: `Un reporte de laboratorio de un pozo agrícola indica pH = ${pH}, CEa = ${CE} dS/m, Ca²⁺ = ${Ca}, Mg²⁺ = ${Mg}, Na⁺ = ${Na}, HCO₃⁻ = ${HCO3}, SO₄²⁻ = ${SO4} y Cl⁻ = ${Cl} mEq/L. Calcula los índices clave para su diagnóstico.`,
        givenData: [
          { label: 'CEa', value: `${CE}`, unit: 'dS/m' },
          { label: 'Ca²⁺ / Mg²⁺', value: `${Ca} / ${Mg}`, unit: 'mEq/L' },
          { label: 'Na⁺', value: `${Na}`, unit: 'mEq/L' },
          { label: 'HCO₃⁻ / SO₄²⁻ / Cl⁻', value: `${HCO3} / ${SO4} / ${Cl}`, unit: 'mEq/L' },
        ],
        questions: [
          {
            key: 'ras',
            prompt: 'Relación de Adsorción de Sodio (RAS)',
            unit: '(mEq/L)^0.5',
            expectedValue: res.data.RAS,
            tolerancePct: 2.5,
            formulaLatex: 'RAS = \\frac{Na^+}{\\sqrt{(Ca^{2+} + Mg^{2+})/2}}',
          },
          {
            key: 'sp',
            prompt: 'Salinidad Potencial (SP)',
            unit: 'mEq/L',
            expectedValue: res.data.SP,
            tolerancePct: 2.0,
            formulaLatex: 'SP = Cl^- + 0.5\\,SO_4^{2-}',
          },
          {
            key: 'csr',
            prompt: 'Carbonato de Sodio Residual (CSR — Eaton)',
            unit: 'mEq/L',
            expectedValue: res.data.CSR,
            tolerancePct: 3.0,
            formulaLatex: 'CSR = (CO_3^{2-} + HCO_3^-) - (Ca^{2+} + Mg^{2+})',
          },
        ],
        hints: [
          'Para el RAS suma Ca + Mg, divide entre 2, saca raíz cuadrada y divide Na entre ese resultado.',
          'La Salinidad Potencial suma todos los cloruros más la mitad de los sulfatos (en mEq/L).',
          'En el CSR resta (Ca + Mg) a (CO₃ + HCO₃); si sale negativo (<0) significa Ningún peligro de sodio.',
        ],
        solutionSteps: res.steps,
        takeaway: `Clase USSL ${res.data.ussl.code}; FAO-29 Salinidad: ${res.data.fao29.salinidad.restriction}, Infiltración: ${res.data.fao29.infiltracion.restriction}.`,
      };
    }

    case 'salinity-mix': {
      const modeVariant = rng() < 0.5 ? 'fl' : 'blend';
      if (modeVariant === 'fl') {
        const crop = pick(rng, CROP_SALT_TOLERANCE_FAO29.slice(0, 10));
        const CEe = crop.CEe_90;
        const CEa = randRange(rng, Math.max(0.8, CEe * 0.5), Math.min(4.2, CEe * 1.4), 2);
        const ETc = pick(rng, [450, 520, 600, 720, 850] as const);
        const res = calculateLeachingFraction({
          CEa_dS_m: CEa,
          CEe_target_dS_m: CEe,
          CEe_0_max_dS_m: crop.CEe_0_max,
          method: 'gravedad',
          ETc_mm: ETc,
        });

        return {
          id,
          labId,
          unitId: '2',
          title: `Fracción de Lavado (FL) y Lámina Ajustada en ${crop.cultivo}`,
          statement: `Se riega ${crop.cultivo} por gravedad con agua de CEa = ${CEa} dS/m. La evapotranspiración estacional es ETc = ${ETc} mm y se acepta un 90% de rendimiento potencial (CEe = ${CEe} dS/m). Determina FL (%) y la lámina ajustada LA (mm).`,
          givenData: [
            { label: 'Cultivo (90%)', value: `${crop.cultivo} (CEe = ${CEe})`, unit: 'dS/m' },
            { label: 'CEa', value: `${CEa}`, unit: 'dS/m' },
            { label: 'ETc', value: `${ETc}`, unit: 'mm' },
          ],
          questions: [
            {
              key: 'fl_pct',
              prompt: 'Fracción de Lavado (FL)',
              unit: '%',
              expectedValue: res.data.FL_pct,
              tolerancePct: 2.5,
              formulaLatex: 'FL = \\frac{CE_a}{5\\,CE_e - CE_a}\\times 100',
            },
            {
              key: 'la_mm',
              prompt: 'Lámina de Riego Ajustada (LA)',
              unit: 'mm',
              expectedValue: res.data.LA_mm ?? ETc,
              tolerancePct: 2.5,
              formulaLatex: 'L_A = \\frac{ET_c}{1 - FL}',
            },
          ],
          hints: [
            'Usa la ecuación de Rhoades para gravedad: FL = CEa / (5·CEe − CEa).',
            'Recuerda expresar FL en decimal (0 a 1) al sustituir en el denominador (1 − FL) de LA.',
          ],
          solutionSteps: res.steps,
          takeaway: res.recommendations[0],
        };
      }

      const CE1 = randRange(rng, 0.3, 0.6, 2);
      const CE2 = randRange(rng, 3.2, 4.8, 2);
      const targetCEe = randRange(rng, 2.0, 3.2, 1);
      const agua1 = {
        CE: CE1,
        Ca: 2.2,
        Mg: 0.8,
        K: 0.1,
        Na: 0.6,
        NO3: 0,
        CO3: 0.1,
        HCO3: 2.0,
        SO4: 0.7,
        Cl: 0.5,
        B: 0.1,
      };
      const agua2 = {
        CE: CE2,
        Ca: 3.6,
        Mg: 2.8,
        K: 0.4,
        Na: roundTo(CE2 * 8.2, 1),
        NO3: 1.0,
        CO3: 0,
        HCO3: 9.5,
        SO4: 2.5,
        Cl: roundTo(CE2 * 6.5, 1),
        B: 3.2,
      };

      const blend = calculateWaterBlending({
        agua1,
        agua2,
        targetCEe_dS_m: targetCEe,
      });

      return {
        id,
        labId,
        unitId: '2',
        title: 'Mezcla de Agua de Canal + Pozo (Maas & Hoffman)',
        statement: `Se dispone de agua de canal (CE₁ = ${CE1} dS/m) y agua de pozo (CE₂ = ${CE2} dS/m). Para un cultivo con CEe objetivo = ${targetCEe} dS/m bajo relación Maas & Hoffman (CEm = CEe / 1.5), determina CEm objetivo y el porcentaje de agua de pozo (P₂) que se puede mezclar.`,
        givenData: [
          { label: 'Agua 1 (Canal)', value: `${CE1}`, unit: 'dS/m' },
          { label: 'Agua 2 (Pozo)', value: `${CE2}`, unit: 'dS/m' },
          { label: 'CEe objetivo', value: `${targetCEe}`, unit: 'dS/m' },
        ],
        questions: [
          {
            key: 'cem',
            prompt: 'CEm objetivo de la mezcla',
            unit: 'dS/m',
            expectedValue: blend.data.CEm,
            tolerancePct: 2.0,
            formulaLatex: 'CE_m = \\frac{CE_e}{1.5}',
          },
          {
            key: 'p2',
            prompt: 'Proporción de agua de pozo (P₂)',
            unit: '%',
            expectedValue: blend.data.P2_pct,
            tolerancePct: 2.5,
            formulaLatex: 'P_2 = \\frac{CE_m - CE_{a1}}{CE_{a2} - CE_{a1}}\\times 100',
          },
        ],
        hints: [
          'Primero obtén la salinidad objetivo del agua de mezcla dividiendo CEe entre 1.5.',
          'Despeja P₂ de CEm = CE₁(1 − P₂) + CE₂·P₂ y multiplica por 100 para expresarlo en %.',
        ],
        solutionSteps: blend.steps,
        takeaway: `La mezcla permite aprovechar ${blend.data.P2_pct}% del agua de pozo reduciendo el RAS de ${blend.data.RAS_agua2} a ${blend.data.RAS_mezcla}.`,
      };
    }

    case 'acid-chlorination': {
      const acidId = pick<AcidId>(rng, ['h3po4', 'hno3', 'h2so4']);
      const HCO3 = randRange(rng, 2.2, 6.5, 2);
      const fNeut = pick(rng, [0.65, 0.7, 0.75] as const);
      const volume_m3 = pick(rng, [500, 1000, 1500, 2000, 3000] as const);
      const res = calculateAcidification({
        HCO3_meq_L: HCO3,
        neutralizationFraction: fNeut,
        volume_m3,
        acidId,
      });

      return {
        id,
        labId,
        unitId: '2',
        title: `Acidificación de Bicarbonatos con ${res.data.acidName}`,
        statement: `Un agua de pozo contiene [HCO₃⁻] = ${HCO3} mEq/L. Se desea neutralizar el ${Math.round(fNeut * 100)}% en un volumen de ${volume_m3} m³ usando ${res.data.acidName} (PE efectivo = ${res.data.PE_used_mg_mEq} mg/mEq, ρ = ${res.data.density_kg_L} kg/L, pureza = ${res.data.purity_pct}%). Calcula la dosis en litros y la reserva alcalina remanente.`,
        givenData: [
          { label: '[HCO₃⁻]', value: `${HCO3}`, unit: 'mEq/L' },
          { label: 'Neutralización', value: `${Math.round(fNeut * 100)}`, unit: '%' },
          { label: 'Volumen', value: `${volume_m3}`, unit: 'm³' },
          {
            label: `${res.data.acidName}`,
            value: `PE=${res.data.PE_used_mg_mEq}, ρ=${res.data.density_kg_L}, ${res.data.purity_pct}%`,
          },
        ],
        questions: [
          {
            key: 'dose_l',
            prompt: 'Dosis comercial de ácido',
            unit: 'L',
            expectedValue: res.data.dose_L,
            tolerancePct: 2.5,
            formulaLatex: 'D = \\frac{[HCO_3^-]\\,f_{neut}\\,V\\,PE}{\\rho\\,(\\text{pureza}/100)\\,1000}',
          },
          {
            key: 'hco3_res',
            prompt: 'Reserva alcalina remanente [HCO₃⁻] residual',
            unit: 'mEq/L',
            expectedValue: res.data.HCO3_residual_meq_L,
            tolerancePct: 2.0,
            formulaLatex: '[HCO_3^-]_{res} = [HCO_3^-](1 - f_{neut})',
          },
        ],
        hints: [
          'Recuerda que para H₃PO₄ a pH 6.0–7.0 el peso equivalente efectivo es 98.0 mg/mEq (no 32.6).',
          'Multiplica [HCO₃⁻] × f_neut × V(m³) × PE y divide entre (ρ × pureza/100 × 1000).',
          'Verifica siempre que la reserva alcalina remanente supere 0.5 mEq/L para evitar caídas bruscas de pH.',
        ],
        solutionSteps: res.steps,
        takeaway: `Dosis de ${res.data.dose_L} L (${res.data.dose_mL_per_m3} mL/m³) con reserva tampón de ${res.data.HCO3_residual_meq_L} mEq/L.`,
      };
    }

    case 'soil-physics': {
      const variant = rng() < 0.5 ? 'sample' : 'depth';
      if (variant === 'sample') {
        const Vt = pick(rng, [100, 250, 1000, 1728] as const);
        const Da = randRange(rng, 1.22, 1.58, 2);
        const theta_g = randRange(rng, 14.0, 26.0, 1);
        const Mss = roundTo(Da * Vt, 2);
        const Msh = roundTo(Mss * (1 + theta_g / 100), 2);
        const res = calculateHydrodynamicSample({
          Msh_g: Msh,
          Mss_g: Mss,
          Vt_cm3: Vt,
          Dp_g_cm3: 2.65,
        });

        return {
          id,
          labId,
          unitId: '3',
          title: 'Variables Hidrodinámicas desde Muestra Física de Suelo',
          statement: `Una muestra inalterada de volumen Vt = ${Vt} cm³ pesa Msh = ${Msh} g húmeda y Mss = ${Mss} g tras secado a 105 °C (Dp = 2.65 g/cm³). Determina Da, humedad volumétrica θv (%) y espacio aéreo Ea (%).`,
          givenData: [
            { label: 'Msh / Mss', value: `${Msh} / ${Mss}`, unit: 'g' },
            { label: 'Volumen Vt', value: `${Vt}`, unit: 'cm³' },
            { label: 'Dp', value: '2.65', unit: 'g/cm³' },
          ],
          questions: [
            {
              key: 'da',
              prompt: 'Densidad aparente (Da)',
              unit: 'g/cm³',
              expectedValue: res.data.Da_g_cm3,
              tolerancePct: 2.0,
              formulaLatex: 'D_a = \\frac{M_{ss}}{V_t}',
            },
            {
              key: 'theta_v',
              prompt: 'Humedad volumétrica (θv)',
              unit: '%',
              expectedValue: res.data.theta_v_pct,
              tolerancePct: 2.5,
              formulaLatex: '\\theta_v = \\theta_g \\times D_a',
            },
            {
              key: 'ea',
              prompt: 'Espacio aéreo (Ea)',
              unit: '%',
              expectedValue: res.data.Ea_pct,
              tolerancePct: 3.0,
              formulaLatex: 'P = (1 - D_a/D_p)\\times 100 \\;;\\; E_a = P - \\theta_v',
            },
          ],
          hints: [
            'Calcula primero θg = ((Msh − Mss) / Mss) × 100 y Da = Mss / Vt.',
            'No olvides los paréntesis en la porosidad: P(%) = (1 − Da / 2.65) × 100.',
            'Finalmente resta Ea = P − θv y verifica si supera el 12% mínimo de aireación.',
          ],
          solutionSteps: res.steps,
          takeaway: `Porosidad P = ${res.data.porosity_pct}%, espacio aéreo Ea = ${res.data.Ea_pct}% (${res.data.Ea_pct >= 12 ? 'aireación adecuada' : 'riesgo de anoxia'}).`,
        };
      }

      const CC = randRange(rng, 22, 34, 1);
      const PMP = roundTo(CC * randRange(rng, 0.45, 0.55, 2), 1);
      const Da = randRange(rng, 1.25, 1.48, 2);
      const Z_cm = pick(rng, [40, 50, 60, 80] as const);
      const ped = pick(rng, [0, 10, 15] as const);
      const p = pick(rng, [0.3, 0.4, 0.5] as const);

      const res = calculateIrrigationDepth({
        p,
        horizons: [
          {
            name: 'Zona radicular',
            thickness_cm: Z_cm,
            CC,
            PMP,
            Da,
            basis: 'gravimetric',
            stoniness_pct: ped,
          },
        ],
      });

      return {
        id,
        labId,
        unitId: '3',
        title: 'Lámina de Riego (Lr) con Base Gravimétrica y Pedregosidad',
        statement: `Un suelo con CCg = ${CC}%, PMPg = ${PMP}%, Da = ${Da} g/cm³ y pedregosidad de ${ped}% soporta un cultivo con raíces de Z = ${Z_cm} cm y umbral de riego p = ${p}. Calcula el Agua Disponible AD (cm) y la lámina de riego Lr (mm).`,
        givenData: [
          { label: 'CCg / PMPg', value: `${CC}% / ${PMP}%`, unit: 'grav.' },
          { label: 'Da', value: `${Da}`, unit: 'g/cm³' },
          { label: 'Z / Pedregosidad', value: `${Z_cm} cm / ${ped}%` },
          { label: 'Umbral p', value: `${p}` },
        ],
        questions: [
          {
            key: 'ad_cm',
            prompt: 'Agua Disponible Total (AD)',
            unit: 'cm',
            expectedValue: res.data.AD_cm,
            tolerancePct: 2.5,
            formulaLatex: 'AD = \\frac{CC_g - PMP_g}{100} \\cdot D_a \\cdot Z \\cdot (1 - P_{ped}/100)',
          },
          {
            key: 'lr_mm',
            prompt: 'Lámina de Riego neta (Lr)',
            unit: 'mm',
            expectedValue: res.data.Lr_mm,
            tolerancePct: 2.5,
            formulaLatex: 'L_r(\\text{mm}) = AD(\\text{cm}) \\times 10 \\times p',
          },
        ],
        hints: [
          'Al estar en base gravimétrica debes multiplicar por Da y por (1 − P_ped/100).',
          'Multiplica AD (cm) por 10 para pasar a mm y luego por el umbral p.',
        ],
        solutionSteps: res.steps,
        takeaway: `Cada riego debe reponer ${res.data.Lr_mm} mm (${res.data.Lr_m3_ha} m³/ha).`,
      };
    }

    case 'water-potential': {
      const variant = rng() < 0.5 ? 'tensiometer' : 'slope';
      if (variant === 'tensiometer') {
        const Lvac = randInt(rng, 18, 55);
        const Zg = pick(rng, [15, 20, 25, 30] as const);
        const Zc = pick(rng, [30, 45, 50, 60] as const);
        const res = correctTensiometerReading({
          vacuumReading_cb: Lvac,
          Zg_cm: Zg,
          Zc_cm: Zc,
        });

        return {
          id,
          labId,
          unitId: '3',
          title: 'Corrección de Lectura de Tensiómetro en Campo',
          statement: `Un tensiómetro instalado a profundidad Zc = ${Zc} cm, cuyo vacuómetro sobresale Zg = ${Zg} cm sobre el suelo, marca una lectura de ${Lvac} cb. Determina el potencial matricial corregido Ψt (cm H₂O) y la tensión matricial real (cb).`,
          givenData: [
            { label: 'Lectura vacuómetro', value: `${Lvac}`, unit: 'cb' },
            { label: 'Altura Zg', value: `${Zg}`, unit: 'cm' },
            { label: 'Profundidad Zc', value: `${Zc}`, unit: 'cm' },
          ],
          questions: [
            {
              key: 'psi_cm',
              prompt: 'Potencial matricial corregido (Ψt, con signo)',
              unit: 'cm H₂O',
              expectedValue: res.data.psi_m_cm,
              tolerancePct: 2.0,
              formulaLatex: '\\Psi_t(\\text{cm}) = -L_{vac}(\\text{cb})\\times 10 + (Z_g + Z_c)',
            },
            {
              key: 'tension_cb',
              prompt: 'Tensión matricial corregida (magnitud positiva)',
              unit: 'cb',
              expectedValue: res.data.tension_cb,
              tolerancePct: 2.0,
            },
          ],
          hints: [
            'Convierte los centibares a cm H₂O multiplicando por −10 y suma la columna de agua (Zg + Zc).',
            'Divide el resultado entre −10 para expresarlo en centibares positivos de tensión.',
          ],
          solutionSteps: res.steps,
          takeaway: `Estado en campo: ${res.data.agronomicBand}.`,
        };
      }

      const T2 = randInt(rng, 20, 40);
      const diffCb = randInt(rng, 8, 22);
      const T1 = T2 + diffCb;
      const slopePct = pick(rng, [15, 20, 25, 30, 35] as const);
      const res = calculateSlopeEquilibrium({
        T1_cb: T1,
        T2_cb: T2,
        pendiente_pct: slopePct,
      });

      return {
        id,
        labId,
        unitId: '3',
        title: 'Equilibrio Hidráulico de Tensiómetros en Ladera',
        statement: `En una ladera con pendiente de ${slopePct}%, el tensiómetro superior marca T₁ = ${T1} cb y el inferior marca T₂ = ${T2} cb (a igual profundidad respecto a la superficie). Calcula la distancia horizontal y la distancia inclinada sobre la ladera para que exista equilibrio sin flujo.`,
        givenData: [
          { label: 'T₁ (arriba) / T₂ (abajo)', value: `${T1} / ${T2}`, unit: 'cb' },
          { label: 'Pendiente S', value: `${slopePct}`, unit: '%' },
        ],
        questions: [
          {
            key: 'd_horiz',
            prompt: 'Distancia horizontal (D_horiz)',
            unit: 'cm',
            expectedValue: res.data.D_horiz_cm,
            tolerancePct: 2.5,
            formulaLatex: 'D_{horiz} = \\frac{|T_1 - T_2|\\times 10}{S/100}',
          },
          {
            key: 'd_incl',
            prompt: 'Distancia inclinada sobre la ladera (d)',
            unit: 'cm',
            expectedValue: res.data.d_inclinada_cm,
            tolerancePct: 2.5,
            formulaLatex: 'd = \\sqrt{D_{horiz}^2 + \\Delta h^2}',
          },
        ],
        hints: [
          'En equilibrio Ψw1 = Ψw2, por tanto Δh = |T₁ − T₂| × 10 (en cm).',
          'Divide Δh entre (S/100) para obtener D_horiz y aplica Pitágoras para la distancia inclinada d.',
        ],
        solutionSteps: res.steps,
        takeaway: `Sin flujo neto a d = ${res.data.d_inclinada_m} m sobre la ladera.`,
      };
    }

    case 'infiltration': {
      const a = randRange(rng, 14.0, 32.0, 1);
      const b = -randRange(rng, 0.35, 0.62, 2);
      const La_cm = randRange(rng, 4.5, 9.5, 1);
      const res = analyzeKostiakovModel({ a, b, targetDepth_cm: La_cm });

      return {
        id,
        labId,
        unitId: '3',
        title: 'Modelo de Kostiakov: VIb y Tiempo de Oportunidad (To)',
        statement: `Un ensayo de doble anillo arroja la ecuación de velocidad instantánea VI = ${a}·To^(${b}) (cm/h, con To en min). Calcula el tiempo básico Tb (min), la velocidad de infiltración básica VIb (mm/h) y el tiempo de oportunidad To (min) necesario para infiltrar La = ${La_cm} cm.`,
        givenData: [
          { label: 'Ecuación VI', value: `${a} · To^(${b})`, unit: 'cm/h' },
          { label: 'Lámina objetivo La', value: `${La_cm}`, unit: 'cm' },
        ],
        questions: [
          {
            key: 'tb',
            prompt: 'Tiempo básico (Tb)',
            unit: 'min',
            expectedValue: res.data.Tb_min,
            tolerancePct: 2.0,
            formulaLatex: 'T_b = -600\\,b',
          },
          {
            key: 'vib',
            prompt: 'Velocidad de infiltración básica (VIb)',
            unit: 'mm/h',
            expectedValue: res.data.VIb_mm_h,
            tolerancePct: 2.5,
            formulaLatex: 'VI_b(\\text{mm/h}) = 10\\cdot a\\,(-600\\,b)^b',
          },
          {
            key: 'to',
            prompt: 'Tiempo de oportunidad (To) para infiltrar La',
            unit: 'min',
            expectedValue: res.data.To_min ?? 0,
            tolerancePct: 3.0,
            formulaLatex: 'A = \\frac{a}{60(b+1)},\\; B = b+1 \\;;\\; T_o = (L_a / A)^{1/B}',
          },
        ],
        hints: [
          'Tb = −600·b (recuerda que b es negativo, así que Tb resulta positivo en minutos).',
          'Evalúa VI en Tb y multiplica por 10 para convertir de cm/h a mm/h.',
          'Al integrar VI hacia I = A·To^B, NO olvides el factor 60 en A = a / [60(b + 1)].',
        ],
        solutionSteps: res.steps,
        takeaway: `Clasificación Brouwer (1988): ${res.data.brouwerClass}.`,
      };
    }

    case 'crop-water': {
      const Epan = randRange(rng, 4.2, 7.8, 1);
      const wind = pick(rng, [1.5, 3.2, 6.2] as const);
      const rh = pick(rng, [35, 55, 78] as const);
      const dist = pick(rng, [10, 100] as const);
      const Kc = randRange(rng, 0.75, 1.2, 2);
      const days = pick(rng, [21, 28, 35] as const);

      const pan = calculateClassAPanET0({
        readings: [{ dia: 1, altura_mm: 205, reposicion_mm: null, lluvia_mm: 0, Eo_mm: Epan }],
        caseType: 'caso_A_cultivada',
        wind_m_s: wind,
        fetchDistance_m: dist,
        RH_pct: rh,
      });

      const demand = calculateCropWaterDemand([
        { etapa: 'Etapa evaluada', dias: days, Kc, ETo_mes: pan.data.ET0_avg_mm_d },
      ]);

      return {
        id,
        labId,
        unitId: '4',
        title: 'Tanque Clase A (Kp FAO-24) y Demanda de Etapa (ETc)',
        statement: `Un Tanque Clase A rodeado de ${dist} m de cultivo verde (Caso A) registra Epan = ${Epan} mm/d con viento de ${wind} m/s y HR = ${rh}%. Consulta la tabla de Kp (FAO-24) para hallar ET₀ (mm/d) y la demanda acumulada (mm) de una etapa fenológica de ${days} días con Kc = ${Kc}.`,
        givenData: [
          { label: 'Epan promedio', value: `${Epan}`, unit: 'mm/d' },
          { label: 'Entorno (Caso A)', value: `d=${dist} m, u₂=${wind} m/s, HR=${rh}%` },
          { label: 'Etapa fenológica', value: `${days} días, Kc = ${Kc}` },
        ],
        questions: [
          {
            key: 'et0',
            prompt: 'Evapotranspiración de referencia (ET₀)',
            unit: 'mm/d',
            expectedValue: pan.data.ET0_avg_mm_d,
            tolerancePct: 2.0,
            formulaLatex: 'ET_0 = K_p \\times E_{pan}',
          },
          {
            key: 'lamina',
            prompt: 'Lámina acumulada de la etapa',
            unit: 'mm',
            expectedValue: demand.data.totalNetDemand_mm,
            tolerancePct: 2.5,
            formulaLatex: 'L = ET_0 \\times K_c \\times \\text{días}',
          },
        ],
        hints: [
          `Abre "Tablas Rápidas → Tanque Clase A Kp" (Caso A, distancia ${dist} m, viento ${pan.data.windClass}, HR ${rh}%).`,
          'Multiplica Kp × Epan para obtener ET₀, luego por Kc y por los días de la etapa.',
        ],
        solutionSteps: [...pan.steps, ...demand.steps],
        takeaway: `Con Kp = ${pan.data.Kp}, la etapa demanda ${demand.data.totalNetDemand_mm} mm (${demand.data.totalVolume_m3_ha} m³/ha).`,
      };
    }

    case 'uniformity-bulb': {
      const qNom = pick(rng, [1.6, 2.0, 4.0] as const);
      const flows: number[] = [];
      for (let i = 0; i < 16; i++) {
        const factor = i < 4 ? randRange(rng, 0.78, 0.9, 2) : randRange(rng, 0.92, 1.08, 2);
        flows.push(roundTo(qNom * factor, 2));
      }
      const unif = evaluateUniformity({ flows_Lh: flows, Q_nominal_Lh: qNom });
      const bulb = calculateWetBulb({
        karmeliTexture: 'media',
        q_Lh: qNom,
        emitterSpacing_Sg_m: 0.6,
      });

      return {
        id,
        labId,
        unitId: '2',
        title: 'Auditoría de Uniformidad (16 emisores) y Bulbo Húmedo',
        statement: `Se aforaron 16 goteros (Q_nom = ${qNom} L/h) obteniendo caudales en L/h: [${flows.join(', ')}]. Calcula el caudal promedio Q_prom, el Coeficiente de Uniformidad CU (%) y el diámetro de bulbo húmedo Dh (m) en suelo de textura media según Karmeli–Peri–Todes (d = 0.70 + 0.11·q).`,
        givenData: [
          { label: 'Emisores muestreados', value: '16 puntos (4 × 4)' },
          { label: 'Q nominal', value: `${qNom}`, unit: 'L/h' },
          { label: 'Karmeli (textura media)', value: 'a = 0.70, b = 0.11' },
        ],
        questions: [
          {
            key: 'q_prom',
            prompt: 'Caudal medio de los 16 emisores (Q_prom)',
            unit: 'L/h',
            expectedValue: unif.data.Q_prom_Lh,
            tolerancePct: 2.0,
          },
          {
            key: 'cu',
            prompt: 'Coeficiente de Uniformidad (CU)',
            unit: '%',
            expectedValue: unif.data.CU_pct,
            tolerancePct: 2.5,
            formulaLatex: 'CU(\\%) = \\frac{\\bar{Q}_{25\\%}}{\\bar{Q}_{100\\%}}\\times 100',
          },
          {
            key: 'dh',
            prompt: 'Diámetro de humedecimiento Dh (Karmeli)',
            unit: 'm',
            expectedValue: bulb.data.karmeli_Dh_m ?? 1.0,
            tolerancePct: 2.0,
            formulaLatex: 'D_h = 0.70 + 0.11\\,q',
          },
        ],
        hints: [
          'Ordena los 16 caudales de menor a mayor y promedia los 4 más bajos para hallar Q25%.',
          'Divide Q25% entre el promedio total de los 16 emisores y multiplica por 100.',
          'Para Karmeli–Peri–Todes en textura media usa q = Q_nominal: Dh = 0.70 + 0.11·q.',
        ],
        solutionSteps: [...unif.steps, ...bulb.steps],
        takeaway: `Uniformidad clasificada como ${unif.data.CU_class} (CV = ${unif.data.CV_pct}%).`,
      };
    }

    case 'scheduling-rlaf': {
      const ET0 = randRange(rng, 3.2, 5.8, 1);
      const Kc = randRange(rng, 0.75, 1.15, 2);
      const Kl = pick(rng, [0.6, 0.8, 1.0] as const);
      const Ea = pick(rng, [0.9, 0.95] as const);
      const FL = pick(rng, [0.08, 0.12, 0.15] as const);
      const CU = pick(rng, [0.88, 0.9, 0.92] as const);
      const Qe = pick(rng, [1.6, 2.0, 2.4, 4.0] as const);
      const nLat = pick(rng, [1, 2] as const);
      const Sl = pick(rng, [1.5, 2.0, 3.0, 4.0] as const);
      const Sg = pick(rng, [0.3, 0.4, 0.5] as const);
      const areaHa = pick(rng, [2.5, 4.0, 5.0] as const);

      const res = calculateIrrigationSchedule({
        ET0_mm_d: ET0,
        Kc,
        Kl,
        Ea,
        FL,
        CU,
        Qe_Lh: Qe,
        n_lat_per_row: nLat,
        Sl_m: Sl,
        Sg_m: Sg,
        area_ha: areaHa,
      });

      return {
        id,
        labId,
        unitId: '4',
        title: 'Programación de Riego Localizado (RLAF)',
        statement: `Un sector de ${areaHa} ha (Pe = 0) tiene ET₀ = ${ET0} mm/d, Kc = ${Kc}, Kl = ${Kl}, Ea = ${Ea}, FL = ${FL} y CU = ${CU}. El diseño emplea goteros de Qe = ${Qe} L/h, ${nLat} lateral(es)/hilera, Sl = ${Sl} m y Sg = ${Sg} m. Calcula Nt (mm/d), Ps (mm/h) y el Tiempo de Riego diario TR (h/d).`,
        givenData: [
          { label: 'ET₀ / Kc / Kl', value: `${ET0} / ${Kc} / ${Kl}` },
          { label: 'Ea / FL / CU', value: `${Ea} / ${FL} / ${CU}` },
          { label: 'Diseño', value: `Qe=${Qe} L/h, n_lat=${nLat}, Sl=${Sl} m, Sg=${Sg} m, A=${areaHa} ha` },
        ],
        questions: [
          {
            key: 'nt',
            prompt: 'Necesidad Total diaria (Nt)',
            unit: 'mm/d',
            expectedValue: res.data.Nt_mm_d,
            tolerancePct: 2.5,
            formulaLatex: 'N_t = \\frac{ET_0\\,K_c\\,K_l}{(1 - \\max(1-E_a, FL))\\cdot CU}',
          },
          {
            key: 'ps',
            prompt: 'Precipitación del sistema (Ps)',
            unit: 'mm/h',
            expectedValue: res.data.Ps_mm_h,
            tolerancePct: 2.0,
            formulaLatex: 'P_s = \\frac{Q_e \\cdot n_{lat}}{S_l \\cdot S_g}',
          },
          {
            key: 'tr',
            prompt: 'Tiempo de Riego diario (TR)',
            unit: 'h/d',
            expectedValue: res.data.TR_h_d,
            tolerancePct: 2.5,
            formulaLatex: 'TR = \\frac{N_t\\text{ (mm/d)}}{P_s\\text{ (mm/h)}}',
          },
        ],
        hints: [
          'Identifica primero K = max(1 − Ea, FL); luego divide Nn entre (1 − K)·CU.',
          'Ps (mm/h) = (Qe × n_lat) / (Sl × Sg) es independiente del área del sector.',
          'TR (h/d) = Nt (mm/d) / Ps (mm/h), idéntico a (Nt_m3_ha × A) / Q_sector.',
        ],
        solutionSteps: res.steps,
        takeaway: `El sector de ${areaHa} ha requiere Q_sector = ${res.data.Q_sector_m3_h} m³/h durante ${res.data.TR_h_d} h/día (${res.data.TR_min_d} min).`,
      };
    }

    case 'fertigation': {
      const variant = rng() < 0.5 ? 'proportional' : 'quantitative';
      if (variant === 'proportional') {
        const area_ha = pick(rng, [5, 10, 15, 20] as const);
        const horas = pick(rng, [1.5, 2.0, 2.5] as const);
        const Ps = pick(rng, [2.0, 2.5, 3.0] as const);
        const K_meq = pick(rng, [4, 6, 8, 10] as const);
        const Q_iny = pick(rng, [2000, 3000, 4000, 5000] as const);

        const res = calculateProportionalFertigation({
          area_ha,
          irrigationHours: horas,
          applicationRate_mm_h: Ps,
          nutrient: 'K',
          concentration: K_meq,
          unit: 'mEq/L',
          fertilizerName: 'Sulfato de Potasio (50% K₂O)',
          fertilizerNutrientPct: 50,
          practicalSolubility_pct: 10,
          injectorFlow_Lh: Q_iny,
        });

        return {
          id,
          labId,
          unitId: '4',
          title: 'Fertirriego Proporcional de Potasio (K⁺ → SK)',
          statement: `En ${area_ha} ha se riega durante ${horas} h con Ps = ${Ps} mm/h aplicando ${K_meq} mEq/L de K⁺ usando Sulfato de Potasio (50% K₂O, solubilidad práctica 10% = 100 kg/m³) y un inyector de ${Q_iny} L/h. Calcula los kg de SK requeridos, el volumen mínimo de solución madre (m³) y el tiempo de inyección (h).`,
          givenData: [
            { label: 'Área / TR / Ps', value: `${area_ha} ha / ${horas} h / ${Ps} mm/h` },
            { label: 'Concentración K⁺', value: `${K_meq} mEq/L (PE=39, K→K₂O ×1.2)` },
            { label: 'Fuente SK', value: '50% K₂O, sol. 10% (100 kg/m³)' },
            { label: 'Inyector', value: `${Q_iny}`, unit: 'L/h' },
          ],
          questions: [
            {
              key: 'sk_kg',
              prompt: 'Peso de Sulfato de Potasio comercial (SK)',
              unit: 'kg',
              expectedValue: res.data.fertilizer_kg,
              tolerancePct: 2.5,
            },
            {
              key: 'vol_m3',
              prompt: 'Volumen mínimo de solución madre',
              unit: 'm³',
              expectedValue: res.data.vol_madre_m3,
              tolerancePct: 2.5,
            },
            {
              key: 't_iny',
              prompt: 'Tiempo de inyección requerido',
              unit: 'h',
              expectedValue: res.data.injectionTime_h,
              tolerancePct: 2.5,
            },
          ],
          hints: [
            'Volumen de agua = Ps × 10 × horas × área (m³). Convierte K (mEq/L) × 39 = mg K/L y multiplica × 1.2 para g K₂O/m³.',
            'Divide los kg de K₂O totales entre 0.50 para obtener los kg de SK; luego divide entre 100 kg/m³ para el volumen madre.',
            't_iny = (V_madre en litros) / Q_inyector; alerta crítica si supera el tiempo de riego TR.',
          ],
          solutionSteps: res.steps,
          takeaway: res.data.exceedsIrrigationTime
            ? `ALERTA CRÍTICA: t_iny (${res.data.injectionTime_h} h) excede TR (${horas} h).`
            : `Inyección viable (${res.data.injectionTime_h} h ≤ TR = ${horas} h).`,
        };
      }

      const area_ha = pick(rng, [6, 8, 10, 12, 15] as const);
      const doseN = pick(rng, [2, 3, 4] as const);
      const doseK = pick(rng, [4, 5, 6] as const);
      const Q_iny = pick(rng, [1200, 1500, 1800, 2000] as const);

      const res = calculateQuantitativeFertigation({
        area_ha,
        injectorFlow_Lh: Q_iny,
        irrigationHours: 2,
        items: [
          {
            name: 'Nitrato de Amonio (33% N)',
            fertilizerId: 'na',
            dose_kg_ha: doseN,
            nutrientPct: 33,
            practicalSolubility_pct: 15,
          },
          {
            name: 'Cloruro de Potasio (60% K₂O)',
            fertilizerId: 'ck',
            dose_kg_ha: doseK,
            nutrientPct: 60,
            practicalSolubility_pct: 15,
          },
        ],
      });

      return {
        id,
        labId,
        unitId: '4',
        title: 'Fertirriego Cuantitativo Multi-Fuente (N y K₂O)',
        statement: `Para un sector de ${area_ha} ha se aplica una dosis diaria de ${doseN} kg/ha de N (con Nitrato de Amonio 33% N, sol. práctica 15%) y ${doseK} kg/ha de K₂O (con KCl 60% K₂O, sol. práctica 15%), usando un Venturi de ${Q_iny} L/h. Calcula el peso total de fertilizantes (kg), el volumen total de solución madre (L) y el tiempo de inyección (h).`,
        givenData: [
          { label: 'Área', value: `${area_ha}`, unit: 'ha' },
          { label: 'Nitrato de Amonio', value: `${doseN} kg N/ha (33%, sol. 15%)` },
          { label: 'Cloruro de Potasio', value: `${doseK} kg K₂O/ha (60%, sol. 15%)` },
          { label: 'Venturi', value: `${Q_iny}`, unit: 'L/h' },
        ],
        questions: [
          {
            key: 'fert_kg',
            prompt: 'Peso total de fertilizantes comerciales',
            unit: 'kg',
            expectedValue: res.data.totalFertilizer_kg,
            tolerancePct: 2.5,
          },
          {
            key: 'vol_l',
            prompt: 'Volumen total de solución madre',
            unit: 'L',
            expectedValue: res.data.totalStockVolume_L,
            tolerancePct: 2.5,
          },
          {
            key: 't_iny',
            prompt: 'Tiempo de inyección',
            unit: 'h',
            expectedValue: res.data.injectionTime_h,
            tolerancePct: 3.0,
          },
        ],
        hints: [
          'Calcula cada fertilizante: M = (dosis × área) / (riqueza/100).',
          'Con solubilidad práctica de 15% (0.15 kg/L), divide cada peso en kg entre 0.15 para obtener litros.',
          'Divide el volumen total en litros entre el caudal del Venturi (L/h).',
        ],
        solutionSteps: res.steps,
        takeaway: `Solución madre total = ${res.data.totalStockVolume_L} L inyectada en ${res.data.injectionTime_min} min.`,
      };
    }
  }
}
