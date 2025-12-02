
export enum StudentType {
  NORMAL = 'Normal',
  GIFTED = 'Üstün', // Dynamic prevalence
  GENIUS = 'Dahi'   // Dynamic prevalence
}

export enum SimulationStage {
  UNIVERSE = 0, // Initial state
  NOMINATION = 1, // Teacher observation (Norm referenced)
  GROUP_TEST = 2, // Tablet Screening
  INDIVIDUAL_EXAM = 3, // WISC-R / RAM
}

export interface Student {
  id: number;
  trueIq: number;
  observationScore: number; // Noisy score for stage 1
  stage2Score?: number; // Added for visualization
  stage3Score?: number; // Added for visualization
  type: StudentType;
  
  // Status flags
  passedStage1: boolean; // Teacher
  passedStage2: boolean; // Group/Tablet
  passedStage3: boolean; // Individual/RAM
  
  // For visualization
  x?: number;
  y?: number;
}

export interface SimulationConfig {
  populationSize: number;
  giftedPrevalence: number; // e.g. 0.02
  geniusPrevalence: number; // e.g. 0.001
  
  // Stage 1: Teacher Observation
  stage1Quota: number; // e.g., 0.20
  stage1Correlation: number; // r = 0.60
  
  // Stage 2: Group Screening (Tablet)
  stage2Power: number; // 0.80
  stage2Alpha: number; // 0.05
  
  // Stage 3: Individual Diagnosis (RAM)
  stage3Power: number; // 0.90
  stage3Alpha: number; // 0.01
}

export interface SimulationStats {
  total: number;
  giftedCount: number;
  geniusCount: number;
  
  selectedTotal: number;
  selectedGifted: number;
  selectedGenius: number;
  selectedNormal: number;

  giftedRecall: number; // What % of total gifted were found?
  giftedPrecision: number; // Of those selected, what % are gifted?
  geniusRecall: number;
  geniusPrecision: number;
}
