import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../units';
import { FLASHCARDS } from '../flashcards';
import { CLINICAL_CASES } from '../cases';
import { QUIZ_BANK } from '../quizBank';
import { GLOSSARY_ENTRIES } from '../glossary';
import { LABS_CATALOG } from '../../pages/LaboratoryPage';
import { FlashcardsPage } from '../../pages/FlashcardsPage';
import { CasesAndExamPage } from '../../pages/CasesAndExamPage';
import { GlossaryPage } from '../../pages/GlossaryPage';
import { GlobalSearchModal } from '../../components/layout/GlobalSearchModal';
import type { FlashcardType, ModuleId } from '../../types/irrigation';

const VALID_LESSON_IDS = new Set(ALL_LESSONS.map((l) => l.id));
const VALID_LAB_IDS = new Set(LABS_CATALOG.map((l) => l.id));
const ALL_UNITS: ModuleId[] = ['0', 'I', 'II', 'III', 'IV'];
const ALL_CARD_TYPES: FlashcardType[] = ['concepto', 'formula', 'umbral', 'conversion'];

describe('Fase 4 — Integridad de Flashcards SM-2, Casos, Simulacro y Glosario', () => {
  it('mazo de flashcards tiene >= 180 tarjetas válidas cubriendo los 5 módulos y 4 tipos', () => {
    expect(FLASHCARDS.length).toBeGreaterThanOrEqual(180);

    const ids = new Set<string>();
    const byUnit = new Map<ModuleId, number>();
    const byType = new Map<FlashcardType, number>();

    for (const card of FLASHCARDS) {
      expect(ids.has(card.id), `ID duplicado: ${card.id}`).toBe(false);
      ids.add(card.id);
      expect(VALID_LESSON_IDS.has(card.lessonId), `lessonId inválido en ${card.id}: ${card.lessonId}`).toBe(true);
      expect(card.front.trim().length).toBeGreaterThan(5);
      expect(card.back.trim().length).toBeGreaterThan(5);

      byUnit.set(card.unitId, (byUnit.get(card.unitId) ?? 0) + 1);
      byType.set(card.type, (byType.get(card.type) ?? 0) + 1);
    }

    for (const u of ALL_UNITS) {
      expect(byUnit.get(u) ?? 0, `Pocas flashcards en módulo ${u}`).toBeGreaterThanOrEqual(30);
    }
    for (const t of ALL_CARD_TYPES) {
      expect(byType.get(t) ?? 0, `Faltan flashcards de tipo ${t}`).toBeGreaterThanOrEqual(15);
    }
  });

  it('casos clínicos contiene exactamente 12 casos completos con rúbricas, lecciones y labs válidos', () => {
    expect(CLINICAL_CASES).toHaveLength(12);
    const ids = new Set<string>();

    for (const c of CLINICAL_CASES) {
      expect(ids.has(c.id), `ID duplicado en casos: ${c.id}`).toBe(false);
      ids.add(c.id);
      expect(VALID_LESSON_IDS.has(c.lessonId), `lessonId inválido en caso ${c.id}: ${c.lessonId}`).toBe(true);
      if (c.labId) {
        expect(VALID_LAB_IDS.has(c.labId), `labId inválido en caso ${c.id}: ${c.labId}`).toBe(true);
      }
      expect(c.fieldData.length).toBeGreaterThanOrEqual(3);
      expect(c.questions.length).toBeGreaterThanOrEqual(2);
      for (const q of c.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.trim().length).toBeGreaterThan(10);
      }
      expect(c.rubric.optimalDecision.trim().length).toBeGreaterThan(10);
      expect(c.rubric.scientificBasis.trim().length).toBeGreaterThan(10);
      expect(c.rubric.commonErrors.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('banco de simulacro de examen tiene >= 80 preguntas balanceadas (>= 15 por módulo)', () => {
    expect(QUIZ_BANK.length).toBeGreaterThanOrEqual(80);
    const ids = new Set<string>();
    const byUnit = new Map<ModuleId, number>();

    for (const q of QUIZ_BANK) {
      expect(ids.has(q.id), `ID duplicado en quizBank: ${q.id}`).toBe(false);
      ids.add(q.id);
      expect(VALID_LESSON_IDS.has(q.lessonId), `lessonId inválido en ${q.id}: ${q.lessonId}`).toBe(true);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(q.explanation.trim().length).toBeGreaterThan(10);
      byUnit.set(q.unitId, (byUnit.get(q.unitId) ?? 0) + 1);
    }

    for (const u of ALL_UNITS) {
      expect(byUnit.get(u) ?? 0, `El módulo ${u} necesita >= 15 preguntas para parcial`).toBeGreaterThanOrEqual(15);
    }
  });

  it('glosario técnico tiene >= 100 términos con IDs únicos, enlaces válidos y relatedIds existentes', () => {
    expect(GLOSSARY_ENTRIES.length).toBeGreaterThanOrEqual(100);
    const ids = new Set(GLOSSARY_ENTRIES.map((g) => g.id));
    expect(ids.size).toBe(GLOSSARY_ENTRIES.length);

    for (const entry of GLOSSARY_ENTRIES) {
      expect(VALID_LESSON_IDS.has(entry.lessonId), `lessonId inválido en glosario ${entry.id}: ${entry.lessonId}`).toBe(true);
      if (entry.labId) {
        expect(VALID_LAB_IDS.has(entry.labId), `labId inválido en glosario ${entry.id}: ${entry.labId}`).toBe(true);
      }
      for (const rel of entry.relatedIds) {
        expect(ids.has(rel), `relatedId inexistente "${rel}" en término "${entry.id}"`).toBe(true);
      }
    }
  });

  it('los componentes principales de Fase 4 exportan correctamente', () => {
    expect(typeof FlashcardsPage).toBe('function');
    expect(typeof CasesAndExamPage).toBe('function');
    expect(typeof GlossaryPage).toBe('function');
    expect(typeof GlobalSearchModal).toBe('function');
  });
});
