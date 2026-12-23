import { describe, expect, it } from 'vitest';
import {
  ACIDS_NEUTRALIZATION_TABLE,
  CROP_SALT_TOLERANCE_FAO29,
  FERTILIZERS_TABLE,
  LANGELIER_PHC,
  SOIL_TEXTURE_HYDRODYNAMICS,
  SUAREZ_CA_CERO,
  VALIDATION_CASES,
} from '../../data/referenceTables';
import {
  convertDepthVolume,
  convertFlow,
  convertPressure,
  convertSalinity,
} from '../unitConverter';
import { evaluateWaterQuality, interpolateSuarezCaCero } from '../waterQuality';
import {
  calculateAcidification,
  calculateIronChlorination,
  calculateLeachingFraction,
  calculateWaterBlending,
} from '../salinityControl';

describe('Reference Tables Integrity', () => {
  it('loads 100% of reference tables without omitting rows', () => {
    expect(SUAREZ_CA_CERO.ce_cols).toHaveLength(12);
    expect(SUAREZ_CA_CERO.hco3_ca_rows).toHaveLength(27);
    expect(SUAREZ_CA_CERO.values).toHaveLength(27);
    expect(LANGELIER_PHC.concentracion_meq_l).toHaveLength(26);
    expect(CROP_SALT_TOLERANCE_FAO29).toHaveLength(15);
    expect(SOIL_TEXTURE_HYDRODYNAMICS).toHaveLength(6);
    expect(FERTILIZERS_TABLE).toHaveLength(11);
    expect(ACIDS_NEUTRALIZATION_TABLE).toHaveLength(4);

    // Audit Rule #7: Nitrato de Amonio acidic reaction & Mg(NO3)2 solubility increasing with T
    const na = FERTILIZERS_TABLE.find((f) => f.id === 'na');
    expect(na?.reaccion_suelo.toLowerCase()).toContain('ácida');
    const nmg = FERTILIZERS_TABLE.find((f) => f.id === 'nmg');
    expect(nmg?.sol_g_L['0C']).toBeLessThan(nmg?.sol_g_L['10C'] ?? 0);
    expect(nmg?.sol_g_L['10C']).toBeLessThan(nmg?.sol_g_L['20C'] ?? 0);
    expect(nmg?.sol_g_L['20C']).toBeLessThan(nmg?.sol_g_L['30C'] ?? 0);
  });
});

describe('unitConverter', () => {
  it('converts pressure/tension units including pF accurately', () => {
    const res = convertPressure(1.0, 'bar');
    expect(res.data.all.cbar).toBeCloseTo(100, 2);
    expect(res.data.all.kPa).toBeCloseTo(100, 2);
    expect(res.data.all.hPa).toBeCloseTo(1000, 2);
    expect(res.data.all.MPa).toBeCloseTo(0.1, 4);
    expect(res.data.all.PSI).toBeCloseTo(14.5038, 3);
    expect(res.data.all.mca).toBeCloseTo(10.1972, 3);
    expect(res.data.all.pF).toBeCloseTo(3.0, 2);

    const fromPF = convertPressure(4.2, 'pF', 'bar');
    expect(fromPF.data.convertedValue).toBeCloseTo(15.8489, 2);
  });

  it('applies Audit Rule #3: 1 dS/m = 1000 uS/cm (divide by 1000 from uS/cm)', () => {
    const res = convertSalinity(2500, 'uS/cm');
    expect(res.data.all['dS/m']).toBeCloseTo(2.5, 4);
    expect(res.data.all['mEq/L']).toBeCloseTo(25, 3);
    expect(res.data.all['mg/L']).toBeCloseTo(1600, 1);
    expect(res.data.all['g/L']).toBeCloseTo(1.6, 3);
    expect(res.data.all.psi_o_bar).toBeCloseTo(-0.9, 3);
  });

  it('converts flow rates and depth/volume accurately', () => {
    const flow = convertFlow(1, 'L/s');
    expect(flow.data.all['L/h']).toBeCloseTo(3600, 2);
    expect(flow.data.all['m3/h']).toBeCloseTo(3.6, 4);
    expect(flow.data.all['m3/d']).toBeCloseTo(86.4, 3);
    expect(flow.data.all.GPM).toBeCloseTo(15.8503, 3);

    const depth = convertDepthVolume(28.35, 'mm');
    expect(depth.data.all.cm).toBeCloseTo(2.835, 3);
    expect(depth.data.all['m3/ha']).toBeCloseTo(283.5, 2);
    expect(depth.data.all['L/m2']).toBeCloseTo(28.35, 2);
  });
});

describe('Engine 1: waterQuality (Unidad I)', () => {
  it('validates agua_pozo_unidad1 exact case + bilinear Suarez Ca° + CSR < 0 + FAO-29 + USSL', () => {
    const { inputs, expected } = VALIDATION_CASES.agua_pozo_unidad1;
    const res = evaluateWaterQuality({
      ...inputs,
      lamina_mm: 500,
    });

    expect(res.data.sumaCationes).toBeCloseTo(expected.suma_cationes, 2);
    expect(res.data.sumaAniones).toBeCloseTo(expected.suma_aniones, 2);
    expect(res.data.balanceConfiable).toBe(true);
    expect(res.data.RAS).toBeCloseTo(expected.RAS, 2);
    expect(res.data.SP).toBeCloseTo(expected.SP, 2);
    expect(res.data.CSR).toBeCloseTo(expected.CSR, 2);

    // Bilinear interpolation for HCO3/Ca = 7.7/12.3 = 0.626 and CE = 3.8
    expect(res.data.Ca_cero).toBeCloseTo(3.38, 2);
    expect(res.data.RAS_corregido).toBeCloseTo(8.45, 2);

    // Exact grid point (0.75, 4.0) used in slide approximation gives exactly 2.95
    expect(interpolateSuarezCaCero(0.75, 4.0)).toBeCloseTo(expected.Ca_cero_aprox, 2);

    // Audit Rule #4: CSR < 0 -> Ningún peligro
    const csrDiag = res.diagnostics.find((d) => d.parameter.includes('CSR'));
    expect(csrDiag?.classification).toContain('Ningún peligro');
    expect(csrDiag?.status).toBe('optimo');

    // FAO-29 & USSL
    expect(res.data.ussl.code).toBe('C4-S1');
    expect(res.data.fao29.salinidad.restriction).toBe('Severa');
    expect(res.data.fao29.infiltracion.restriction).toBe('Ninguna');
    expect(res.data.fao29.toxicidadCl.restriction).toBe('Severa');
    expect(res.data.fao29.toxicidadB.restriction).toBe('Ninguna');
    expect(res.data.pHc).toBeGreaterThan(6);
    expect(Number.isFinite(res.data.ISL)).toBe(true);
  });

  it('validates Exercise A (potencial total) and Exercise B (masa de sal depositada)', () => {
    const base = {
      pH: 7.2,
      Ca: 4,
      Mg: 2,
      K: 0.2,
      Na: 3.8,
      NO3: 0,
      CO3: 0,
      HCO3: 3,
      SO4: 2,
      Cl: 5,
    };
    const sectorA = evaluateWaterQuality({ ...base, CE: 1.0, psi_m_bar: -0.33, lamina_mm: 500 });
    expect(sectorA.data.psi_o_bar).toBeCloseTo(-0.36, 2);
    expect(sectorA.data.psi_t_bar).toBeCloseTo(-0.69, 2);
    expect(sectorA.data.saltMass_kg_ha).toBeCloseTo(3200, 1);

    const sectorB = evaluateWaterQuality({ ...base, CE: 5.5, psi_m_bar: -0.33 });
    expect(sectorB.data.psi_o_bar).toBeCloseTo(-1.98, 2);
    expect(sectorB.data.psi_t_bar).toBeCloseTo(-2.31, 2);
  });
});

describe('Engine 2: salinityControl (Unidad II)', () => {
  it('calculates gravity FL (Maíz por surcos) and RLAF FL using max(CEe) by default (Rule #2)', () => {
    // Maíz por surcos 100% y 90%
    const fl100 = calculateLeachingFraction({
      CEa_dS_m: 3.2,
      CEe_target_dS_m: 1.7,
      method: 'gravedad',
      ETc_mm: 600,
    });
    expect(fl100.data.FL_pct).toBeCloseTo(60.38, 1);
    expect(fl100.data.LA_mm).toBeCloseTo(1514.3, 0);
    expect(fl100.status).toBe('critico');

    const fl90 = calculateLeachingFraction({
      CEa_dS_m: 3.2,
      CEe_target_dS_m: 2.5,
      method: 'gravedad',
      ETc_mm: 600,
    });
    expect(fl90.data.FL_pct).toBeCloseTo(34.41, 1);
    expect(fl90.data.LA_mm).toBeCloseTo(914.8, 0);

    // Goteo RLAF with CEe_0_max = 10.0 vs simplified slide formula
    const flDripCorrect = calculateLeachingFraction({
      CEa_dS_m: 3.2,
      CEe_target_dS_m: 1.7,
      CEe_0_max_dS_m: 10.0,
      method: 'goteo',
    });
    expect(flDripCorrect.data.FL_pct).toBeCloseTo(16.0, 2);

    const flDripSlide = calculateLeachingFraction({
      CEa_dS_m: 3.2,
      CEe_target_dS_m: 1.7,
      CEe_0_max_dS_m: 10.0,
      method: 'goteo',
      useSimplifiedSlideFormula: true,
    });
    expect(flDripSlide.data.FL_pct).toBeCloseTo(94.12, 1);
  });

  it('validates mezcla_aguas_maiz exact case (90% rendimiento)', () => {
    const c = VALIDATION_CASES.mezcla_aguas_maiz;
    const res = calculateWaterBlending({
      agua1: c.agua1_superficial,
      agua2: c.agua2_subterranea,
      targetCEe_dS_m: c.CEe_90,
      ETc_mm: c.ETc_mm,
    });

    expect(res.data.CEm).toBeCloseTo(c.expected_90pct.CEm, 2);
    expect(res.data.P1_pct).toBeCloseTo(c.expected_90pct.P1_pct, 1);
    expect(res.data.P2_pct).toBeCloseTo(c.expected_90pct.P2_pct, 1);
    expect(res.data.RAS_mezcla).toBeCloseTo(c.expected_90pct.RAS_mezcla_exacto, 0);

    // With rounded CEm = 1.66 (exact slide rounding)
    const resRounded = calculateWaterBlending({
      agua1: c.agua1_superficial,
      agua2: c.agua2_subterranea,
      targetCEm_dS_m: 1.66,
    });
    expect(resRounded.data.P1_pct).toBeCloseTo(63.1, 1);
    expect(resRounded.data.P2_pct).toBeCloseTo(36.9, 1);
    expect(resRounded.data.RAS_mezcla).toBeCloseTo(8.55, 1);
  });

  it('applies Audit Rule #1 for H3PO4 (PE = 98.0 default vs 32.6 slide toggle) + buffer alert + Fe chlorination', () => {
    // Caso viñedo Carmenere: HCO3 = 1.25 mEq/L, V = 3000 m³, 70%, H3PO4 (rho=1.7, purity=90%)
    const realDose = calculateAcidification({
      HCO3_meq_L: 1.25,
      neutralizationFraction: 0.7,
      volume_m3: 3000,
      acidId: 'h3po4',
      density_kg_L: 1.7,
      purity_pct: 90,
    });
    expect(realDose.data.PE_used_mg_mEq).toBe(98.0);
    // (1.25 * 0.7 * 3000 * 98) / (1.7 * 0.9 * 1000) = 168.137 L
    expect(realDose.data.dose_L).toBeCloseTo(168.14, 1);
    // Residual HCO3 = 1.25 * 0.3 = 0.375 < 0.5 -> critical alert!
    expect(realDose.data.HCO3_residual_meq_L).toBeCloseTo(0.375, 3);
    expect(realDose.status).toBe('critico');

    // Slide comparison toggle (PE = 32.6 -> ~1/3 of real dose)
    const slideDose = calculateAcidification({
      HCO3_meq_L: 1.25,
      neutralizationFraction: 0.7,
      volume_m3: 3000,
      acidId: 'h3po4',
      density_kg_L: 1.7,
      purity_pct: 90,
      useTriproticSlideValue: true,
    });
    expect(slideDose.data.PE_used_mg_mEq).toBe(32.6);
    expect(slideDose.data.dose_L).toBeCloseTo(55.93, 1);
    expect(realDose.data.dose_L / slideDose.data.dose_L).toBeCloseTo(98 / 32.6, 2);

    // Safe buffer check
    const safeAcid = calculateAcidification({
      HCO3_meq_L: 4.0,
      neutralizationFraction: 0.7,
      volume_m3: 1000,
      acidId: 'hno3',
      Fe_ppm: 2.0,
    });
    expect(safeAcid.data.HCO3_residual_meq_L).toBeCloseTo(1.2, 2);
    expect(safeAcid.status).toBe('optimo');
    expect(safeAcid.data.ironChlorination_Cl2_ppm).toBeCloseTo(1.3, 2);

    const feCl = calculateIronChlorination(1.0);
    expect(feCl.data.Cl2_ppm).toBeCloseTo(0.65, 3);
  });
});
