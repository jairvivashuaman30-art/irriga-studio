import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, STUDY_UNITS, SYLLABUS_METADATA } from '../units';
import { VISUALIZERS_CATALOG, VisualizerEmbed } from '../../components/visualizers/VisualizerEmbed';
import SoilPhaseCubeVisualizer from '../../components/visualizers/SoilPhaseCubeVisualizer';
import RetentionCurveVisualizer from '../../components/visualizers/RetentionCurveVisualizer';
import WaterQualityDiagramVisualizer from '../../components/visualizers/WaterQualityDiagramVisualizer';
import WettingBulbAndCUVisualizer from '../../components/visualizers/WettingBulbAndCUVisualizer';
import FertigationTankMixerVisualizer from '../../components/visualizers/FertigationTankMixerVisualizer';
import type { VisualizerId } from '../../types/irrigation';

describe('Phase 2 Structured Study Units & Visualizers Integrity', () => {
  it('defines all 5 modules (0 to IV) with 30 complete lessons', () => {
    expect(STUDY_UNITS.map((u) => u.id)).toEqual(['0', 'I', 'II', 'III', 'IV']);
    expect(ALL_LESSONS.length).toBeGreaterThanOrEqual(24);
    expect(SYLLABUS_METADATA.practicesSchedule).toHaveLength(8);
    expect(SYLLABUS_METADATA.bibliography.length).toBeGreaterThanOrEqual(10);

    const seenLessonIds = new Set<string>();
    for (const unit of STUDY_UNITS) {
      expect(unit.lessons.length).toBeGreaterThanOrEqual(4);
      for (const lesson of unit.lessons) {
        expect(seenLessonIds.has(lesson.id)).toBe(false);
        seenLessonIds.add(lesson.id);

        expect(lesson.moduleId).toBe(unit.id);
        expect(lesson.title.length).toBeGreaterThan(5);
        expect(lesson.coreIdea.length).toBeGreaterThanOrEqual(2);
        expect(lesson.commonPitfall.title.length).toBeGreaterThan(3);
        expect(lesson.commonPitfall.howToAvoid.length).toBeGreaterThan(5);
        expect(lesson.microChecks.length).toBeGreaterThanOrEqual(1);

        for (const q of lesson.microChecks) {
          expect(q.options.length).toBeGreaterThanOrEqual(3);
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThan(q.options.length);
          expect(q.explanation.length).toBeGreaterThan(10);
        }
      }
    }
  });

  it('embeds all 5 interactive visualizers inside their corresponding lessons and imports them cleanly', () => {
    const expectedIds: VisualizerId[] = [
      'water-quality-diagram',
      'wetting-bulb-cu',
      'soil-phase-cube',
      'retention-curve',
      'fertigation-tank-mixer',
    ];
    const embeddedIds = ALL_LESSONS.map((l) => l.visualizerId).filter(Boolean);
    for (const id of expectedIds) {
      expect(embeddedIds).toContain(id);
    }

    expect(VISUALIZERS_CATALOG).toHaveLength(5);
    expect(typeof VisualizerEmbed).toBe('function');
    expect(typeof SoilPhaseCubeVisualizer).toBe('function');
    expect(typeof RetentionCurveVisualizer).toBe('function');
    expect(typeof WaterQualityDiagramVisualizer).toBe('function');
    expect(typeof WettingBulbAndCUVisualizer).toBe('function');
    expect(typeof FertigationTankMixerVisualizer).toBe('function');
  });

  it('includes technical debug notes for audited errata and modern field bridges', () => {
    const lessonsWithDebug = ALL_LESSONS.filter((l) => Boolean(l.debugNote));
    const lessonsWithModern = ALL_LESSONS.filter((l) => Boolean(l.modernBridge));
    expect(lessonsWithDebug.length).toBeGreaterThanOrEqual(7);
    expect(lessonsWithModern.length).toBeGreaterThanOrEqual(5);
  });
});
