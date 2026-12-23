import { describe, expect, it } from 'vitest';
import {
  BULB_FIELD_TEST_ORANGE,
  CLASS_A_PAN_30DAYS_EXAMPLE,
  CROPS_KC_AND_P,
  VALIDATION_CASES,
} from '../../data/referenceTables';
import {
  calculateClassAPanET0,
  calculateCropWaterDemand,
  calculateEffectivePrecipitation,
  calculatePenmanMonteithFAO56,
} from '../cropWater';
import {
  calculateEmitterHydraulics,
  calculateWetBulb,
  evaluateUniformity,
} from '../uniformityBulb';
import {
  calculateIrrigationSchedule,
  calculateLocalizationCoefficient,
  lookupApplicationEfficiencyEa,
} from '../scheduling';
import {
  calculateMaxFertilizerCMA,
  calculateProportionalFertigation,
  calculateQuantitativeFertigation,
  checkChemicalCompatibility,
} from '../fertigation';
import { calculateSM2NextState, validateBackupPayload, createInitialStudyState } from '../../store/useStudyStore';

describe('Engine 6: cropWater (Unidad IV)', () => {
  it('validates maiz_morado_demanda exact total (408.27 mm)', () => {
    const res = calculateCropWaterDemand(CROPS_KC_AND_P.maiz_morado_lima);
    expect(res.data.totalNetDemand_mm).toBeCloseTo(
      VALIDATION_CASES.maiz_morado_demanda.expected_total_mm,
      2
    );
    expect(res.data.totalVolume_m3_ha).toBeCloseTo(4082.7, 1);
    expect(res.data.totalDays).toBe(164);
  });

  it('validates Class A Pan 30-day balance and Kp lookup (0.70 for Caso A, 10 m, 50% HR, moderate wind)', () => {
    const res = calculateClassAPanET0({
      readings: CLASS_A_PAN_30DAYS_EXAMPLE,
      caseType: 'caso_A_cultivada',
      wind_m_s: 3.0,
      fetchDistance_m: 10,
      RH_pct: 50,
    });
    expect(res.data.Kp).toBe(0.7);
    expect(res.data.dailyEo_mm).toHaveLength(30);
    expect(res.data.dailyEo_mm[0].Eo_mm).toBeCloseTo(6.0, 1);
    // Day 13 includes 21 mm rain: 180.6 + 21 - 195.6 = 6.0 mm
    expect(res.data.dailyEo_mm[12].Eo_mm).toBeCloseTo(6.0, 1);
    expect(res.data.ET0_avg_mm_d).toBeCloseTo(res.data.Epan_avg_mm_d * 0.7, 2);
  });

  it('validates FAO-56 Penman-Monteith daily calculation & effective precipitation (USDA/FAO)', () => {
    const pm = calculatePenmanMonteithFAO56({
      Tmax_C: 28.4,
      Tmin_C: 17.3,
      RHmean_pct: 84,
      u2_m_s: 2.0,
      Rn_MJ_m2_d: 13.5,
      altitude_m: 238,
    });
    expect(pm.data.ET0_mm_d).toBeGreaterThan(3.0);
    expect(pm.data.ET0_mm_d).toBeLessThan(6.0);

    // Higher wind speed increases ET0 (Audit errata check!)
    const pmWindy = calculatePenmanMonteithFAO56({
      Tmax_C: 28.4,
      Tmin_C: 17.3,
      RHmean_pct: 84,
      u2_m_s: 5.0,
      Rn_MJ_m2_d: 13.5,
      altitude_m: 238,
    });
    expect(pmWindy.data.ET0_mm_d).toBeGreaterThan(pm.data.ET0_mm_d);

    const peLow = calculateEffectivePrecipitation(50);
    expect(peLow.data.Pe_USDA_SCS_mm).toBeCloseTo(46.0, 2);
    expect(peLow.data.Pe_FAO_fiable_mm).toBeCloseTo(20.0, 2);

    const peHigh = calculateEffectivePrecipitation(100);
    expect(peHigh.data.Pe_FAO_fiable_mm).toBeCloseTo(56.0, 2);
  });
});

describe('Engine 7: uniformityBulb (Práctica 4)', () => {
  it('validates uniformidad_16_subsector exact case', () => {
    const c = VALIDATION_CASES.uniformidad_16_subsector;
    const res = evaluateUniformity({ flows_Lh: c.matriz_Lh });
    expect(res.data.N).toBe(16);
    // Exact sum of matrix = 16.02 / 16 = 1.00125 L/h (slide had 0.998 / 90.67%)
    expect(res.data.Q_prom_Lh).toBeCloseTo(1.001, 3);
    expect(Math.abs(res.data.Q_prom_Lh - c.expected.Q_prom_Lh)).toBeLessThan(0.005);
    expect(res.data.Q25_Lh).toBeCloseTo(c.expected.Q25_Lh, 3);
    expect(res.data.CU_pct).toBeCloseTo(90.39, 2);
    expect(Math.abs(res.data.CU_pct - c.expected.CU_pct)).toBeLessThan(0.35);
    expect(res.status).toBe('optimo');
  });

  it('validates uniformidad_32_dripnet exact case', () => {
    const c = VALIDATION_CASES.uniformidad_32_dripnet;
    const res = evaluateUniformity({
      aforos_ml: c.aforos_ml,
      tiempo_min: c.tiempo_min,
      Q_nominal_Lh: c.Q_nominal_Lh,
    });
    expect(res.data.N).toBe(32);
    // Exact sum of 32 readings = 2593 mL => 1.621 L/h (slide rounded 1.61)
    expect(res.data.Q_prom_Lh).toBeCloseTo(1.621, 3);
    expect(Math.abs(res.data.Q_prom_Lh - c.expected.Q_prom_Lh)).toBeLessThan(0.015);
    expect(res.data.DE).toBeCloseTo(c.expected.DE, 2);
    expect(res.data.CV_pct).toBeCloseTo(c.expected.CV_pct, 0);
    expect(res.data.CU_pct).toBeCloseTo(c.expected.CU_pct, 0);
    // Mean flow 1.62 vs nominal 2.0 -> -19% deviation alert
    expect(res.data.deviationFromNominal_pct).toBeLessThan(-15);
  });

  it('validates emitter Q=Kh^x and wet bulb (Keller, Karmeli, Zazueta & Orange pit calicata)', () => {
    const em = calculateEmitterHydraulics({ K: 1.0, x: 0.5, h_base: 10, deltaH_pct: 20 });
    expect(em.data.Q_base_Lh).toBeCloseTo(Math.sqrt(10), 2);
    expect(em.data.deltaQ_pct).toBeCloseTo((Math.sqrt(1.2) - 1) * 100, 1);

    const bulb = calculateWetBulb({
      kellerTexture: 'media',
      kellerProfile: 'estratificado',
      karmeliTexture: 'media',
      q_Lh: 4,
      rootDepth_m: 1.1,
      VIb_mm_h: 15,
      emitterSpacing_Sg_m: 0.5,
      fieldPoints: BULB_FIELD_TEST_ORANGE,
    });
    expect(bulb.data.keller_Dh_m).toBe(1.25);
    expect(bulb.data.karmeli_Dh_m).toBeCloseTo(1.14, 2);
    expect(bulb.data.zazueta_Dh_m).toBeGreaterThan(0.5);
    // Orange pit test (pr=1.10 -> 0.99 < p < 1.32 -> V=32 L, p=1.22, Dh=0.86)
    expect(bulb.data.fieldValidation?.recommendedPoint?.V_L).toBe(32);
    expect(bulb.data.fieldValidation?.recommendedPoint?.Dh_m).toBe(0.86);
    expect(bulb.data.formsContinuousStrip).toBe(true);
  });
});

describe('Engine 8: scheduling (Programación RLAF)', () => {
  it('validates palto 4° año Kl methods and Rule #6 area-invariant TR calculation', () => {
    const kl = calculateLocalizationCoefficient({
      canopyDiameter_m: 1.0,
      rowSpacing_m: 5,
      plantSpacing_m: 3,
    });
    expect(kl.data.FAS).toBeCloseTo(0.0524, 3);
    expect(kl.data.klMethods.aljbury).toBeCloseTo(0.07, 2);
    expect(kl.data.klMethods.decroix).toBeCloseTo(0.15, 2);
    expect(kl.data.klMethods.hoare).toBeCloseTo(0.53, 2);
    // Exact Keller = 0.05236 + 0.15*(1 - 0.05236) = 0.1945 (slide rounded FAS=0.05 -> 0.19)
    expect(kl.data.klMethods.keller).toBeCloseTo(0.195, 3);

    const ea = lookupApplicationEfficiencyEa('clima_arido', 1.0, 'media');
    expect(ea).toBe(0.95);

    // Verify Rule #6: TR via Nt(mm/d)/Ps(mm/h) MUST equal (Nt(m3/ha/d)*A)/Q_sector for ANY area A (e.g. 5 ha)
    const sched = calculateIrrigationSchedule({
      ET0_mm_d: 4.5,
      Kc: 0.85,
      Kl: 1.0,
      Ea: 0.9,
      FL: 0.15,
      CU: 0.9,
      Qe_Lh: 2.0,
      n_lat_per_row: 2,
      Sl_m: 4.0,
      Sg_m: 0.5,
      area_ha: 5.0,
      wettedStripWidth_m: 1.2,
      soil: {
        CC: 24,
        PMP: 12,
        basis: 'volumetric',
        Z_cm: 60,
        UR: 0.3,
      },
    });
    expect(sched.data.Ps_mm_h).toBeCloseTo(2.0, 3);
    expect(sched.data.TR_h_d).toBeCloseTo(sched.data.TR_from_sector_h_d, 3);
    expect(sched.data.K_loss).toBe(0.15); // max(1-0.9, 0.15) = 0.15
    expect(sched.data.PSM_pct).toBeCloseTo(30.0, 1);
    expect(sched.data.Fr_days).toBeGreaterThanOrEqual(1);
  });
});

describe('Engine 9: fertigation (Fertirriego y Compatibilidad Tanques A/B/C)', () => {
  it('validates fertirriego_caso1_sk (Proporcional) including critical alert when t_iny > TR', () => {
    const { inputs, expected } = VALIDATION_CASES.fertirriego_caso1_sk;

    const okIny = calculateProportionalFertigation({
      area_ha: inputs.area_ha,
      irrigationHours: inputs.horas,
      applicationRate_mm_h: inputs.lamina_mm_h,
      nutrient: 'K',
      concentration: inputs.K_mEq_L,
      unit: 'mEq/L',
      fertilizerName: 'Sulfato de Potasio (SK)',
      fertilizerNutrientPct: inputs.SK_K2O_pct,
      practicalSolubility_pct: inputs.solubilidad_pct,
      injectorFlow_Lh: inputs.Q_iny1_Lh,
      tankCapacity_L: 10000,
    });
    expect(okIny.data.vol_agua_m3).toBeCloseTo(expected.vol_agua_m3, 1);
    expect(okIny.data.fertilizer_kg).toBeCloseTo(expected.SK_kg, 1);
    expect(okIny.data.vol_madre_m3).toBeCloseTo(expected.vol_madre_m3, 2);
    expect(okIny.data.injectionTime_h).toBeCloseTo(expected.t_iny1_h, 3);
    expect(okIny.data.exceedsIrrigationTime).toBe(false);

    const slowIny = calculateProportionalFertigation({
      area_ha: inputs.area_ha,
      irrigationHours: inputs.horas,
      applicationRate_mm_h: inputs.lamina_mm_h,
      nutrient: 'K',
      concentration: inputs.K_mEq_L,
      unit: 'mEq/L',
      fertilizerNutrientPct: inputs.SK_K2O_pct,
      practicalSolubility_pct: inputs.solubilidad_pct,
      injectorFlow_Lh: inputs.Q_iny2_Lh,
    });
    expect(slowIny.data.injectionTime_h).toBeCloseTo(expected.t_iny2_h, 2);
    expect(slowIny.data.exceedsIrrigationTime).toBe(true);
    expect(slowIny.status).toBe('critico');
  });

  it('validates fertirriego_caso2_npk (Cuantitativo) + CMA', () => {
    const { inputs, expected } = VALIDATION_CASES.fertirriego_caso2_npk;
    const res = calculateQuantitativeFertigation({
      area_ha: inputs.area_ha,
      injectorFlow_Lh: inputs.Q_iny_Lh,
      irrigationHours: 2,
      items: [
        {
          name: 'Nitrato de Amonio',
          fertilizerId: 'na',
          dose_kg_ha: inputs.dosis_kg_ha.N,
          nutrientPct: inputs.fuentes.NA.pct,
          practicalSolubility_pct: inputs.fuentes.NA.sol_pct,
        },
        {
          name: 'Ácido Fosfórico',
          fertilizerId: 'af',
          dose_kg_ha: inputs.dosis_kg_ha.P2O5,
          nutrientPct: inputs.fuentes.AF.pct,
          practicalSolubility_pct: inputs.fuentes.AF.sol_pct,
        },
        {
          name: 'Cloruro de Potasio',
          fertilizerId: 'ck',
          dose_kg_ha: inputs.dosis_kg_ha.K2O,
          nutrientPct: inputs.fuentes.CK.pct,
          practicalSolubility_pct: inputs.fuentes.CK.sol_pct,
        },
      ],
    });

    expect(res.data.items[0].fertilizer_kg).toBeCloseTo(expected.NA_kg, 2);
    expect(res.data.items[1].fertilizer_kg).toBeCloseTo(expected.AF_kg, 2);
    expect(res.data.items[2].fertilizer_kg).toBeCloseTo(expected.CK_kg, 2);
    expect(res.data.totalStockVolume_L).toBeCloseTo(expected.vol_total_L, 1);
    expect(res.data.injectionTime_h).toBeCloseTo(expected.t_iny_h, 2);
    expect(res.status).toBe('optimo');

    const cma = calculateMaxFertilizerCMA({ Q_m3: 500, CE_max_dS_m: 2.0, CE_water_dS_m: 1.0 });
    expect(cma.data.CMA_kg).toBeCloseTo(320, 1);
  });

  it('validates Tank A/B/C chemical compatibility matrix', () => {
    // Calcium Nitrate + MAP + Potassium Sulfate -> incompatible in single tank
    const bad = checkChemicalCompatibility(['nca', 'map', 'sk', 'af']);
    expect(bad.data.isCompatibleInSingleTank).toBe(false);
    expect(bad.status).toBe('critico');
    expect(bad.data.conflicts.length).toBe(3); // nca-map, nca-sk, nca-af
    expect(bad.data.recommendedTanks.tankA.length).toBeGreaterThan(0);
    expect(bad.data.recommendedTanks.tankB.length).toBeGreaterThan(0);
    expect(bad.data.recommendedTanks.tankC.length).toBeGreaterThan(0);

    // Compatible Tank A mix: Calcium Nitrate + Magnesium Nitrate + Potassium Nitrate
    const good = checkChemicalCompatibility(['nca', 'nmg', 'nk']);
    expect(good.data.isCompatibleInSingleTank).toBe(true);
    expect(good.status).toBe('optimo');
  });
});

describe('Study Store SM-2 & Backup Helpers', () => {
  it('updates SM-2 intervals and validates backup JSON cleanly', () => {
    const first = calculateSM2NextState(undefined, 'card_1', 4);
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);

    const second = calculateSM2NextState(first, 'card_1', 5);
    expect(second.repetitions).toBe(2);
    expect(second.intervalDays).toBe(6);

    const lapse = calculateSM2NextState(second, 'card_1', 1);
    expect(lapse.repetitions).toBe(0);
    expect(lapse.intervalDays).toBe(1);

    const state = createInitialStudyState();
    expect(validateBackupPayload(state)).not.toBeNull();
    expect(validateBackupPayload({ broken: true })).toBeNull();
  });
});
