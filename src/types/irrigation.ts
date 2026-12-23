export type StatusLevel = 'optimo' | 'alerta' | 'critico';

export interface CalculationStep {
  label: string;
  formula?: string;
  substitution?: string;
  result: string;
  note?: string;
}

export interface DiagnosticItem {
  parameter: string;
  value: string;
  classification: string;
  status: StatusLevel;
  detail?: string;
}

export interface EngineResult<T> {
  data: T;
  steps: CalculationStep[];
  status: StatusLevel;
  diagnostics: DiagnosticItem[];
  recommendations: string[];
  debugNotes?: string[];
}

export type ModuleId = '0' | 'I' | 'II' | 'III' | 'IV';

export type ThemeMode = 'light' | 'dark';

export interface ModuleProgress {
  completedLessons: string[];
  exercisesCompleted: number;
  masteryPct: number;
  lastVisitedAt: string | null;
}

export interface SM2CardState {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewDate: string; // ISO date string
  lastQuality: 0 | 1 | 2 | 3 | 4 | 5 | null;
  lastReviewedAt: string | null;
}

export interface PracticeRecord {
  id: string;
  date: string;
  type: 'practica' | 'simulacro' | 'caso';
  moduleId: ModuleId | 'GLOBAL';
  labId?: LabId;
  caseId?: string;
  title: string;
  score: number;
  maxScore: number;
  durationSec: number;
  notes?: string;
}

export interface StudyStoreState {
  version: number;
  theme: ThemeMode;
  modulesProgress: Record<ModuleId, ModuleProgress>;
  flashcards: Record<string, SM2CardState>;
  practiceHistory: PracticeRecord[];
  updatedAt: string;
}

// Shared agronomy domain types
export type IrrigationMethod = 'superficie' | 'aspersion' | 'goteo';

export interface WaterIonComposition {
  CE: number; // dS/m
  Ca: number; // mEq/L
  Mg: number; // mEq/L
  K: number; // mEq/L
  Na: number; // mEq/L
  NO3: number; // mEq/L
  CO3: number; // mEq/L
  HCO3: number; // mEq/L
  SO4: number; // mEq/L
  Cl: number; // mEq/L
  B?: number; // mg/L
  pH?: number;
  Fe?: number; // mg/L (ppm)
  Mn?: number; // mg/L (ppm)
}

export type AcidId = 'hno3' | 'h2so4' | 'hcl' | 'h3po4';

export type SoilMoistureBasis = 'gravimetric' | 'volumetric';

export interface SoilHorizonInput {
  name?: string;
  thickness_cm: number;
  CC: number; // %
  PMP: number; // %
  basis: SoilMoistureBasis;
  Da?: number; // g/cm3 (required if basis === 'gravimetric')
  stoniness_pct?: number; // % (0-100)
  currentMoisture?: number; // % in same basis as CC/PMP
}

// Phase 2: Navigation, Visualizers, Reference Tables & Structured Study Content
export type AppRoute =
  | 'dashboard'
  | 'study'
  | 'visualizers'
  | 'tables'
  | 'lab'
  | 'flashcards'
  | 'exam'
  | 'glossary';

export type VisualizerId =
  | 'soil-phase-cube'
  | 'retention-curve'
  | 'water-quality-diagram'
  | 'wetting-bulb-cu'
  | 'fertigation-tank-mixer';

export type ReferenceTableTabId =
  | 'suarez'
  | 'langelier'
  | 'fao29'
  | 'boro'
  | 'tolerancia'
  | 'hidrodinamica'
  | 'tanqueA'
  | 'climaLima'
  | 'kc_p'
  | 'ea_rlaf'
  | 'emisores'
  | 'fertilizantes';

export interface FormulaVariable {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface FormulaBlock {
  label: string;
  formula: string;
  variables: FormulaVariable[];
  note?: string;
}

export interface ThresholdCard {
  label: string;
  range: string;
  meaning: string;
  status: StatusLevel;
}

export interface WorkedExampleStep {
  step: string;
  formula?: string;
  calculation: string;
  result: string;
}

export interface WorkedExample {
  title: string;
  statement: string;
  steps: WorkedExampleStep[];
  conclusion: string;
}

export interface MicroCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyLesson {
  id: string;
  moduleId: ModuleId;
  order: number;
  title: string;
  subtitle: string;
  durationMin: number;
  coreIdea: string[];
  keyPoints?: Array<{ title: string; detail: string }>;
  formulas?: FormulaBlock[];
  thresholds?: ThresholdCard[];
  commonPitfall: {
    title: string;
    explanation: string;
    howToAvoid: string;
  };
  workedExample?: WorkedExample;
  debugNote?: {
    title: string;
    slideText: string;
    correction: string;
  };
  modernBridge?: {
    title: string;
    content: string;
    tools: string[];
  };
  visualizerId?: VisualizerId;
  quickTableKey?: ReferenceTableTabId;
  microChecks: MicroCheckQuestion[];
}

export interface StudyUnit {
  id: ModuleId;
  code: string;
  title: string;
  shortTitle: string;
  weeks: string;
  outcome: string;
  accent: 'agua' | 'suelo' | 'cultivo';
  associatedPractices: string[];
  lessons: StudyLesson[];
}

// Phase 3: Dual Laboratory & Guided Practice Generator Types
export type LabId =
  | 'water-quality'
  | 'salinity-mix'
  | 'acid-chlorination'
  | 'soil-physics'
  | 'water-potential'
  | 'infiltration'
  | 'crop-water'
  | 'uniformity-bulb'
  | 'scheduling-rlaf'
  | 'fertigation';

export type LabMode = 'calculator' | 'practice';

export interface PracticeQuestion {
  key: string;
  prompt: string;
  unit: string;
  expectedValue: number;
  tolerancePct: number;
  formulaLatex?: string;
}

export interface PracticeExercise {
  id: string;
  labId: LabId;
  unitId: '0' | '1' | '2' | '3' | '4';
  title: string;
  statement: string;
  givenData: Array<{ label: string; value: string; unit?: string }>;
  questions: PracticeQuestion[];
  hints: string[];
  solutionSteps: CalculationStep[];
  takeaway: string;
}

export interface PracticeAnswerEvaluation {
  isCorrect: boolean;
  userValue: number;
  expectedValue: number;
  diff: number;
  errorPct: number;
  tolerancePct: number;
}

// Phase 4: Flashcards SM-2, Clinical Cases, Exam Quiz Bank & Technical Glossary
export type FlashcardType = 'concepto' | 'formula' | 'umbral' | 'conversion';

export interface FlashcardItem {
  id: string;
  unitId: ModuleId;
  lessonId: string;
  type: FlashcardType;
  front: string;
  frontLatex?: string;
  back: string;
  backLatex?: string;
  memoryTip?: string;
}

export interface ClinicalCaseQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ClinicalCase {
  id: string;
  code: string;
  unitId: ModuleId;
  title: string;
  subtitle: string;
  context: string;
  fieldData: Array<{ label: string; value: string }>;
  questions: ClinicalCaseQuestion[];
  rubric: {
    optimalDecision: string;
    scientificBasis: string;
    commonErrors: string[];
  };
  lessonId: string;
  labId?: LabId;
}

export interface QuizQuestion {
  id: string;
  unitId: ModuleId;
  lessonId: string;
  category: 'concepto' | 'umbral' | 'calculo' | 'trampa';
  question: string;
  formulaLatex?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  symbol?: string;
  unit?: string;
  unitId: ModuleId;
  definition: string;
  typicalRange?: string;
  relatedIds: string[];
  lessonId: string;
  labId?: LabId;
}



