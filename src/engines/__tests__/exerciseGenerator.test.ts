import { describe, expect, it } from 'vitest';
import { evaluatePracticeAnswer, generateExercise } from '../exerciseGenerator';
import type { LabId } from '../../types/irrigation';

const ALL_LAB_IDS: LabId[] = [
  'water-quality',
  'salinity-mix',
  'acid-chlorination',
  'soil-physics',
  'water-potential',
  'infiltration',
  'crop-water',
  'uniformity-bulb',
  'scheduling-rlaf',
  'fertigation',
];

describe('Phase 3 Exercise Generator (10 Laboratories)', () => {
  it('generates valid, finite, non-NaN exercises with hints and real engine solutionSteps for all 10 labs across multiple seeds', () => {
    const seeds = [101, 202, 777, 999];

    for (const labId of ALL_LAB_IDS) {
      for (const seed of seeds) {
        const ex = generateExercise(labId, seed);
        expect(ex.labId).toBe(labId);
        expect(ex.title.length).toBeGreaterThan(5);
        expect(ex.statement.length).toBeGreaterThan(20);
        expect(ex.givenData.length).toBeGreaterThanOrEqual(2);
        expect(ex.questions.length).toBeGreaterThanOrEqual(1);
        expect(ex.questions.length).toBeLessThanOrEqual(3);
        expect(ex.hints.length).toBeGreaterThanOrEqual(2);
        expect(ex.solutionSteps.length).toBeGreaterThanOrEqual(1);
        expect(ex.takeaway.length).toBeGreaterThan(5);

        for (const q of ex.questions) {
          expect(Number.isFinite(q.expectedValue)).toBe(true);
          expect(Number.isNaN(q.expectedValue)).toBe(false);
          expect(q.tolerancePct).toBeGreaterThan(0);

          // Exact expected value must ALWAYS evaluate as correct
          const exactCheck = evaluatePracticeAnswer(q.expectedValue, q.expectedValue, q.tolerancePct);
          expect(exactCheck.isCorrect).toBe(true);
          expect(exactCheck.errorPct).toBe(0);
        }
      }
    }
  });

  it('evaluatePracticeAnswer accepts within tolerance and rejects out-of-tolerance or NaN values', () => {
    const within = evaluatePracticeAnswer(10.2, 10.0, 2.5);
    expect(within.isCorrect).toBe(true);
    expect(within.errorPct).toBeCloseTo(2.0, 2);

    const outside = evaluatePracticeAnswer(11.0, 10.0, 2.5);
    expect(outside.isCorrect).toBe(false);
    expect(outside.errorPct).toBeCloseTo(10.0, 2);

    const zeroOk = evaluatePracticeAnswer(0.02, 0, 2.0);
    expect(zeroOk.isCorrect).toBe(true);

    const zeroBad = evaluatePracticeAnswer(0.5, 0, 2.0);
    expect(zeroBad.isCorrect).toBe(false);

    const nanVal = evaluatePracticeAnswer(Number.NaN, 50, 2.5);
    expect(nanVal.isCorrect).toBe(false);
  });
});
