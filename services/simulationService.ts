
import { Student, StudentType, SimulationConfig } from '../types';
import { randomNormal } from '../utils/math';

export class SimulationEngine {
  private config: SimulationConfig;

  constructor(config: SimulationConfig) {
    this.config = config;
  }

  public runSimulation(): Student[] {
    const { 
      populationSize, 
      giftedPrevalence, 
      geniusPrevalence, 
      stage1Quota, 
      stage1Correlation,
      stage2Power, 
      stage2Alpha, 
      stage3Power, 
      stage3Alpha 
    } = this.config;
    
    const students: Student[] = [];

    // 1. Generate Universe
    // We generate IQs normally distributed N(100, 15)
    for (let i = 0; i < populationSize; i++) {
      const trueIq = randomNormal(100, 15);
      
      students.push({
        id: i,
        trueIq,
        observationScore: 0,
        type: StudentType.NORMAL, // Placeholder, set below
        passedStage1: false,
        passedStage2: false,
        passedStage3: false,
      });
    }

    // Assign labels based on sorted IQ (Ground Truth)
    students.sort((a, b) => b.trueIq - a.trueIq);
    
    const geniusCount = Math.ceil(populationSize * geniusPrevalence);
    const giftedCount = Math.ceil(populationSize * giftedPrevalence) - geniusCount; 

    for (let i = 0; i < students.length; i++) {
      if (i < geniusCount) {
        students[i].type = StudentType.GENIUS;
      } else if (i < geniusCount + giftedCount) {
        students[i].type = StudentType.GIFTED;
      } else {
        students[i].type = StudentType.NORMAL;
      }
    }

    // Shuffle back to random order so visualization isn't pre-sorted
    this.shuffle(students);

    // 2. STAGE 1: Teacher Observation (Norm Referenced)
    // Formula: Y = r*X + sqrt(1-r^2)*E
    // Where X is Z-score of IQ, E is Z-score of error.
    const r = stage1Correlation;
    const errorWeight = Math.sqrt(1 - r * r);

    students.forEach(s => {
      const zIq = (s.trueIq - 100) / 15;
      
      // Stage 1 Score
      const zError = randomNormal(0, 1);
      const zScoreObs = (r * zIq) + (errorWeight * zError);
      s.observationScore = (zScoreObs * 15) + 100;

      // Stage 2 Score (Simulated for Viz) - approx r=0.7
      const r2 = 0.7;
      const ew2 = Math.sqrt(1 - r2 * r2);
      const zError2 = randomNormal(0, 1);
      const zScore2 = (r2 * zIq) + (ew2 * zError2);
      s.stage2Score = (zScore2 * 15) + 100;

      // Stage 3 Score (Simulated for Viz) - approx r=0.9
      const r3 = 0.9;
      const ew3 = Math.sqrt(1 - r3 * r3);
      const zError3 = randomNormal(0, 1);
      const zScore3 = (r3 * zIq) + (ew3 * zError3);
      s.stage3Score = (zScore3 * 15) + 100;
    });

    // Apply Quota (Top N%)
    const sortedByObservation = [...students].sort((a, b) => b.observationScore - a.observationScore);
    const stage1CutoffIndex = Math.floor(populationSize * stage1Quota);
    // Handle edge case if quota is 0 or full
    const stage1CutoffScore = stage1CutoffIndex > 0 
      ? sortedByObservation[stage1CutoffIndex - 1].observationScore 
      : 999;

    students.forEach(s => {
      if (s.observationScore >= stage1CutoffScore) {
        s.passedStage1 = true;
      }
    });

    // 3. STAGE 2: Group Screening (Tablet Test)
    // Applied ONLY to those who passed Stage 1
    students.forEach(s => {
      if (s.passedStage1) {
        const isTargetGroup = s.type === StudentType.GIFTED || s.type === StudentType.GENIUS;

        if (isTargetGroup) {
          // Power (Sensitivity)
          if (Math.random() < stage2Power) {
             s.passedStage2 = true;
          }
        } else {
          // Type 1 Error (Alpha)
          if (Math.random() < stage2Alpha) {
            s.passedStage2 = true;
          }
        }
      }
    });

    // 4. STAGE 3: Individual Diagnosis (WISC-R / RAM)
    // Applied ONLY to those who passed Stage 2
    students.forEach(s => {
      if (s.passedStage2) {
        const isTargetGroup = s.type === StudentType.GIFTED || s.type === StudentType.GENIUS;

        if (isTargetGroup) {
          // Power (Sensitivity) - usually higher in individual tests
          if (Math.random() < stage3Power) {
             s.passedStage3 = true;
          }
        } else {
          // Type 1 Error (Alpha) - usually very low in individual tests
          if (Math.random() < stage3Alpha) {
            s.passedStage3 = true;
          }
        }
      }
    });

    return students;
  }

  private shuffle(array: any[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }
}
