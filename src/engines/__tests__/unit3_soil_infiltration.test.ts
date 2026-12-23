import { describe, expect, it } from 'vitest';
import { VALIDATION_CASES } from '../../data/referenceTables';
import {
  adjustDepletionThresholdFAO56,
  calculateDepthToTargetAndWetting,
  calculateHydrodynamicSample,
  calculateIrrigationDepth,
} from '../soilPhysics';
import {
  analyzeTwoTensiometersFlow,
  calculateSlopeEquilibrium,
  calculateTotalPotential,
  correctTensiometerReading,
  generateHydrostaticProfile,
} from '../waterPotential';
import { analyzeKostiakovModel, processDoubleRingFieldData } from '../infiltration';

describe('Engine 3: soilPhysics (Unidad III)', () => {
  it('validates cubo_suelo_12cm exact case (Rule #5: P=(1-Da/Dp)*100 & symbol Da)', () => {
    const { inputs, expected } = VALIDATION_CASES.cubo_suelo_12cm;
    const Mss_g = inputs.Msh_CC_g - inputs.Mw_CC_g;
    expect(Mss_g).toBeCloseTo(expected.Mss_g, 2);

    const ccSample = calculateHydrodynamicSample({
      Msh_g: inputs.Msh_CC_g,
      Mss_g,
      Vt_cm3: inputs.volumen_cm3,
      Dp_g_cm3: inputs.Dp,
      area_cm2: inputs.area_cm2,
    });

    const pmpSample = calculateHydrodynamicSample({
      Msh_g: inputs.Msh_PMP_g,
      Mss_g,
      Vt_cm3: inputs.volumen_cm3,
      Dp_g_cm3: inputs.Dp,
    });

    expect(ccSample.data.theta_g_pct).toBeCloseTo(expected.theta_g_CC, 2);
    expect(pmpSample.data.theta_g_pct).toBeCloseTo(expected.theta_g_PMP, 2);
    expect(ccSample.data.Da_g_cm3).toBeCloseTo(expected.Da, 2);
    expect(ccSample.data.theta_v_pct).toBeCloseTo(expected.theta_v_CC, 1);
    expect(pmpSample.data.theta_v_pct).toBeCloseTo(expected.theta_v_PMP, 1);
    expect(ccSample.data.theta_v_pct - pmpSample.data.theta_v_pct).toBeCloseTo(
      expected.AD_vol_pct,
      1
    );
    expect(ccSample.data.porosity_pct).toBeCloseTo(expected.porosidad_pct, 2);
    expect(ccSample.data.Ea_pct).toBeCloseTo(expected.Ea_pct, 2);
  });

  it('validates lamina_papa exact case + stratified horizons with stoniness + FAO-56 p adjustment', () => {
    const { inputs, expected } = VALIDATION_CASES.lamina_papa;
    const res = calculateIrrigationDepth({
      p: inputs.p,
      horizons: [
        {
          name: 'Capa arable papa',
          thickness_cm: inputs.prof_cm,
          CC: inputs.CC_grav,
          PMP: inputs.PMP_grav,
          Da: inputs.Da,
          basis: 'gravimetric',
        },
      ],
    });

    expect(res.data.AD_cm).toBeCloseTo(expected.AD_cm, 2);
    expect(res.data.Lr_mm).toBeCloseTo(expected.Lr_mm, 2);
    expect(res.data.Lr_m3_ha).toBeCloseTo(expected.Lr_m3_ha, 1);

    // Multi-horizon Vid (3 horizons, gravimetric) + stoniness check
    const vid = calculateIrrigationDepth({
      p: 0.55,
      horizons: [
        { name: '0–31 cm', thickness_cm: 31, CC: 39, PMP: 21, Da: 0.93, basis: 'gravimetric', stoniness_pct: 10 },
        { name: '31–50 cm', thickness_cm: 19, CC: 44, PMP: 26, Da: 1.15, basis: 'gravimetric', stoniness_pct: 5 },
        { name: '50–90 cm', thickness_cm: 40, CC: 35, PMP: 23, Da: 1.09, basis: 'gravimetric', stoniness_pct: 0 },
      ],
    });
    expect(vid.data.horizonsBreakdown).toHaveLength(3);
    expect(vid.data.totalDepth_cm).toBe(90);
    expect(vid.data.AD_cm).toBeGreaterThan(10);

    // FAO-56 threshold p clamping
    expect(adjustDepletionThresholdFAO56(0.3, 8).data.p_adjusted).toBeCloseTo(0.18, 2);
    expect(adjustDepletionThresholdFAO56(0.75, 1).data.p_adjusted).toBe(0.8);
    expect(adjustDepletionThresholdFAO56(0.15, 10).data.p_adjusted).toBe(0.1);
  });

  it('validates depth to saturation (Exercise 5) and wetting front depth after rain', () => {
    const sat = calculateDepthToTargetAndWetting({
      basis: 'gravimetric',
      CC: 28,
      currentMoisture: 20,
      Da: 1.4,
      Dp: 2.65,
      Z_cm: 25,
      rainOrIrrigation_mm: 28,
    });
    expect(sat.data.porosity_pct).toBeCloseTo(47.17, 2);
    expect(sat.data.depthToSaturation_cm).toBeCloseTo(4.79, 2);
    // theta_v_CC = 39.2%, theta_v_curr = 28.0%, delta = 0.112 -> Z_wet = 2.8 / 0.112 = 25 cm
    expect(sat.data.wettingFrontDepth_cm).toBeCloseTo(25.0, 1);
  });
});

describe('Engine 4: waterPotential (Unidad III)', () => {
  it('validates tensiometer column correction, flow direction, slope equilibrium, and hydrostatic profile', () => {
    // Course tensiometer example: 12 cb, Zg=20, Zc=50 => -50 cm = -5 cb
    const tens = correctTensiometerReading({ vacuumReading_cb: 12, Zg_cm: 20, Zc_cm: 50 });
    expect(tens.data.psi_m_cm).toBe(-50);
    expect(tens.data.psi_m_cb).toBe(-5);
    expect(tens.status).toBe('alerta'); // 0-10 cb saturated band

    // Total potential
    const total = calculateTotalPotential({ psi_g: -30, psi_m: -50, psi_p: 0, psi_s: 0 });
    expect(total.data.psi_w).toBe(-80);

    // Two tensiometers flow direction
    const flow = analyzeTwoTensiometersFlow({
      pointA: { label: '30 cm', depth_cm: 30, tension_cb: 20 }, // -30 - 200 = -230
      pointB: { label: '60 cm', depth_cm: 60, tension_cb: 40 }, // -60 - 400 = -460
    });
    expect(flow.data.direction).toBe('A_to_B');

    // Exact validation case: tensiometros_ladera (30% slope)
    const { inputs, expected } = VALIDATION_CASES.tensiometros_ladera;
    const slope = calculateSlopeEquilibrium(inputs);
    expect(slope.data.delta_h_cm).toBeCloseTo(expected.delta_h_cm, 2);
    expect(slope.data.D_horiz_cm).toBeCloseTo(expected.D_horiz_cm, 2);
    expect(slope.data.d_inclinada_cm).toBeCloseTo(expected.d_inclinada_cm, 2);

    // Exercise 10: Hydrostatic profile with water table at 80 cm
    const profile = generateHydrostaticProfile(80, [0, 30, 60, 80, 110, 150]);
    expect(profile.data.psi_w_constant_cm).toBe(-80);
    const at0 = profile.data.rows.find((r) => r.depth_cm === 0);
    const at110 = profile.data.rows.find((r) => r.depth_cm === 110);
    const at150 = profile.data.rows.find((r) => r.depth_cm === 150);
    expect(at0?.psi_m_cm).toBe(-80);
    expect(at110?.psi_p_cm).toBe(30);
    expect(at150?.psi_p_cm).toBe(70);
  });
});

describe('Engine 5: infiltration (Kostiakov & Doble Anillo)', () => {
  it('validates infiltracion_kostiakov Caso 1 and Caso 2', () => {
    const c1 = VALIDATION_CASES.infiltracion_kostiakov.caso_1;
    const res1 = analyzeKostiakovModel({
      A: c1.A,
      B: c1.B,
      targetDepth_cm: c1.La_cm,
    });
    expect(res1.data.To_min).toBeCloseTo(c1.expected_To_min, 1);
    expect(res1.data.Tb_min).toBeCloseTo(-600 * (c1.B - 1), 1);

    const c2 = VALIDATION_CASES.infiltracion_kostiakov.caso_2;
    const res2 = analyzeKostiakovModel({
      a: c2.a,
      b: c2.b,
      soil: {
        CC_vol: c2.CC_vol,
        PMP_vol: c2.PMP_vol,
        prof_cm: c2.prof_cm,
        p: c2.p,
      },
    });
    expect(res2.data.La_cm).toBeCloseTo(c2.expected_La_cm, 2);
    // Exact full-precision integration: A = 23/(60*0.48) = 0.798611... => To = 97.63 min (slide rounded 97.7)
    expect(res2.data.To_min).toBeCloseTo(97.63, 2);
    expect(Math.abs((res2.data.To_min ?? 0) - c2.expected_To_min)).toBeLessThan(0.1);
  });

  it('processes double-ring field table and recovers Kostiakov power law with r² ≈ 1', () => {
    // Synthetic double-ring dataset generated from exact I = 0.5 * t^0.6
    const times = [0, 5, 10, 20, 40, 60, 90, 120];
    const readings = times.map((t) => ({
      timeAccum_min: t,
      levelReading_cm: t === 0 ? 20 : 20 - 0.5 * Math.pow(t, 0.6),
    }));

    const field = processDoubleRingFieldData(readings);
    expect(field.data.table).toHaveLength(7);
    expect(field.data.regressionI.coeff).toBeCloseTo(0.5, 2);
    expect(field.data.regressionI.exponent).toBeCloseTo(0.6, 2);
    expect(field.data.regressionI.r2).toBeGreaterThan(0.999);
    expect(field.data.Tb_min).toBeCloseTo(240, 1);
    expect(field.data.VIb_mm_h).toBeGreaterThan(0);
  });
});
