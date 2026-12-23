import rawData from '../../docs/base_conocimiento/data_tablas_exactas.json';

export interface CourseMeta {
  curso: string;
  institucion: string;
  docente_material: string;
  version_base: string;
  nota: string;
}

export interface SuarezCaCeroTable {
  descripcion: string;
  ce_cols: number[];
  hco3_ca_rows: number[];
  values: number[][];
}

export interface LangelierPHcTable {
  descripcion: string;
  concentracion_meq_l: number[];
  pK2_pKc: number[];
  pCa: number[];
  pAlk: number[];
}

export interface FaoInfiltrationBand {
  ras_min: number;
  ras_max: number;
  ninguna_ce_gt: number;
  moderada_ce_range: [number, number];
  severa_ce_lt: number;
}

export interface BoronSensitivityRow {
  categoria: string;
  rango_mg_L: string;
  cultivos: string[];
}

export interface CropSaltToleranceRow {
  cultivo: string;
  CEe_100: number;
  CEe_90: number;
  CEe_75: number;
  CEe_50: number;
  CEe_0_max: number;
}

export interface SoilTextureHydroRow {
  textura: string;
  porosidad_pct: number;
  porosidad_rango: [number, number];
  Da_g_cm3: number;
  Da_rango: [number, number];
  CC_grav_pct: number;
  CC_rango: [number, number];
  PMP_grav_pct: number;
  PMP_rango: [number, number];
  HA_grav_pct: number;
  HA_rango: [number, number];
  agua_aprovechable_mm_m: number;
  agua_aprovechable_rango: [number, number];
  VIb_Brouwer_mm_h: string;
}

export interface CharacteristicCurvePoint {
  bar: number;
  hPa: number;
  pF: number;
  theta_v_pct: number;
}

export interface PoreClassificationRow {
  tipo: string;
  diametro_um: string;
  tension_hPa: string;
  pF: string;
}

export type WindClassKey = 'baja_<2' | 'moderada_2_5' | 'alta_5_8' | 'muy_alta_>8';
export type FetchDistanceKey = '1' | '10' | '100' | '1000';

export interface ClassAPanKpTable {
  viento_clases: WindClassKey[];
  distancias_m: number[];
  hr_clases: ('baja_<40' | 'media_40_70' | 'alta_>70')[];
  caso_A_cultivada: Record<WindClassKey, Record<FetchDistanceKey, [number, number, number]>>;
  caso_B_barbecho: Record<WindClassKey, Record<FetchDistanceKey, [number, number, number]>>;
}

export interface ClassAPanReading {
  dia: number;
  altura_mm: number;
  reposicion_mm: number | null;
  lluvia_mm: number;
  Eo_mm?: number;
}

export interface ClimateMonthRow {
  mes: string;
  Tmax: number;
  Tmin: number;
  HR: number;
  ETo: number;
}

export interface CropStageKcRow {
  etapa?: string;
  dias: number;
  Kc: number;
  ETo_mes?: number;
}

export interface FruitTreeKcRow {
  cultivo: string;
  Kc_ini: number;
  Kc_med: number;
  Kc_fin: number;
  h_m: number;
}

export interface PotatoPhenologyRow {
  etapa: string;
  dias: number;
  acumulado: number;
}

export interface CropThresholdPRow {
  cultivo: string;
  prof_m: [number, number];
  p?: number;
  p_clase_ej?: number;
  p_fao56?: number;
}

export type RootDepthBandKey = '<0.75' | '0.75-1.50' | '>1.50';
export type EaTextureKey = 'grava' | 'arenosa' | 'media' | 'fina';

export interface ApplicationEfficiencyTable {
  clima_arido: Record<RootDepthBandKey, Record<EaTextureKey, number>>;
  clima_humedo: Record<RootDepthBandKey, Record<EaTextureKey, number>>;
}

export interface EmitterExponentRow {
  emisor: string;
  x_min: number;
  x_max: number;
}

export interface BulbFieldTestPoint {
  V_L: number;
  Dh_m: number;
  p_m: number;
}

export interface FertilizerItem {
  id: string;
  nombre: string;
  N: number;
  P2O5: number;
  K2O: number;
  MgO?: number;
  CaO?: number;
  sol_g_L: Partial<Record<'0C' | '10C' | '20C' | '30C', number>>;
  indice_salino: number;
  reaccion_suelo: string;
  tanque: string;
}

export interface AcidNeutralizationItem {
  id: 'hno3' | 'h2so4' | 'hcl' | 'h3po4';
  nombre: string;
  PE_real_mg_mEq: number;
  PE_diapo_errata?: number;
  densidad_tipica_kg_L: number;
  pureza_tipica_pct: number;
  nota?: string;
}

export interface NutrientDistributionStage {
  etapa: string;
  dias: number;
  N: number;
  P2O5: number;
  K2O: number;
  Mg: number;
  Ca: number;
  Micron: number;
}

// Re-export 100% of the exact reference tables from docs/base_conocimiento/data_tablas_exactas.json
export const REFERENCE_DATA = rawData;

export const COURSE_META: CourseMeta = rawData.meta;
export const SUAREZ_CA_CERO: SuarezCaCeroTable = rawData.suarez_Ca_cero;
export const LANGELIER_PHC: LangelierPHcTable = rawData.langelier_pHc;
export const FAO29_WATER_QUALITY = rawData.fao29_calidad_agua;
export const FAO29_INFILTRATION_MATRIX: FaoInfiltrationBand[] =
  rawData.fao29_calidad_agua.infiltracion_RAS_CEa as FaoInfiltrationBand[];
export const BORON_SENSITIVITY_CROPS: BoronSensitivityRow[] =
  rawData.fao29_calidad_agua.boro_sensibilidad_cultivos;
export const CROP_SALT_TOLERANCE_FAO29: CropSaltToleranceRow[] =
  rawData.tolerancia_salinidad_cultivos_FAO29;
export const SOIL_TEXTURE_HYDRODYNAMICS: SoilTextureHydroRow[] =
  rawData.hidrodinamica_suelos_textura as SoilTextureHydroRow[];
export const CHARACTERISTIC_CURVE_EXAMPLE: CharacteristicCurvePoint[] =
  rawData.curva_caracteristica_ejemplo_curso;
export const CHARACTERISTIC_CURVE_TEXTURES = rawData.curva_caracteristica_texturas_curso;
export const PORE_CLASSIFICATION_SANDOVAL2012: PoreClassificationRow[] =
  rawData.clasificacion_poros_Sandoval2012;
export const CLASS_A_PAN_KP_FAO24: ClassAPanKpTable =
  rawData.tanque_claseA_Kp_FAO24 as unknown as ClassAPanKpTable;
export const CLASS_A_PAN_30DAYS_EXAMPLE: ClassAPanReading[] =
  rawData.tanque_claseA_lecturas_30dias_ejemplo;
export const CLIMATE_LIMA_LA_MOLINA = rawData.clima_lima_la_molina;
export const CROPS_KC_AND_P = rawData.cultivos_kc_y_p;
export const APPLICATION_EFFICIENCY_EA_RLAF: ApplicationEfficiencyTable =
  rawData.eficiencia_aplicacion_Ea_RLAF as ApplicationEfficiencyTable;
export const EMITTERS_AND_BULB = rawData.emisores_y_bulbo;
export const EMITTER_EXPONENTS_PIZARRO1996: EmitterExponentRow[] =
  rawData.emisores_y_bulbo.exponente_x_Pizarro1996;
export const KELLER_1978_DH = rawData.emisores_y_bulbo.keller_1978_Dh_4Lh_08m;
export const KARMELI_PERI_TODES_DH = rawData.emisores_y_bulbo.karmeli_peri_todes_Dh;
export const BULB_FIELD_TEST_ORANGE: BulbFieldTestPoint[] =
  rawData.emisores_y_bulbo.prueba_campo_bulbo_naranja;
export const FERTILIZERS_AND_ACIDS = rawData.fertilizantes_y_acidos;
export const NUTRIENT_EFFICIENCY_PCT = rawData.fertilizantes_y_acidos.eficiencia_nutrientes_pct;
export const FERTILIZERS_TABLE: FertilizerItem[] =
  rawData.fertilizantes_y_acidos.fertilizantes as FertilizerItem[];
export const COMPATIBILITY_MATRIX = rawData.fertilizantes_y_acidos.compatibilidad_matriz;
export const ACIDS_NEUTRALIZATION_TABLE: AcidNeutralizationItem[] =
  rawData.fertilizantes_y_acidos.acidos_neutralizacion as AcidNeutralizationItem[];
export const NUTRIENT_DISTRIBUTION_PCT: Record<string, NutrientDistributionStage[]> =
  rawData.fertilizantes_y_acidos.distribucion_nutrientes_pct;
export const VALIDATION_CASES = rawData.casos_validacion_vitest;
