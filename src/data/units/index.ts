import type { ModuleId, StudyLesson, StudyUnit } from '../../types/irrigation';
import { SYLLABUS_METADATA, UNIT_0 } from './unit0';
import { UNIT_1 } from './unit1';
import { UNIT_2 } from './unit2';
import { UNIT_3 } from './unit3';
import { UNIT_4 } from './unit4';

export { SYLLABUS_METADATA, UNIT_0, UNIT_1, UNIT_2, UNIT_3, UNIT_4 };

export const STUDY_UNITS: StudyUnit[] = [UNIT_0, UNIT_1, UNIT_2, UNIT_3, UNIT_4];

export const ALL_LESSONS: StudyLesson[] = STUDY_UNITS.flatMap((u) => u.lessons);

export function getUnitById(id: ModuleId): StudyUnit {
  return STUDY_UNITS.find((u) => u.id === id) ?? UNIT_0;
}

export function getLessonById(lessonId: string): StudyLesson | undefined {
  return ALL_LESSONS.find((l) => l.id === lessonId);
}
