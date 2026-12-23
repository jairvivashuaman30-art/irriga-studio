import { useCallback, useEffect, useMemo, useState } from 'react';
import { getUnitById } from './data/units';
import { FLASHCARDS } from './data/flashcards';
import { useStudyStore } from './store/useStudyStore';
import { AppLayout } from './components/layout/AppLayout';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal';
import { Dashboard } from './pages/Dashboard';
import { StudyRoutePage } from './pages/StudyRoutePage';
import { VisualizersPage } from './pages/VisualizersPage';
import { ReferenceTablesPage } from './pages/ReferenceTablesPage';
import { LaboratoryPage } from './pages/LaboratoryPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { CasesAndExamPage } from './pages/CasesAndExamPage';
import { GlossaryPage } from './pages/GlossaryPage';
import type {
  AppRoute,
  LabId,
  LabMode,
  ModuleId,
  ReferenceTableTabId,
  VisualizerId,
} from './types/irrigation';

export function App() {
  const {
    state,
    theme,
    toggleTheme,
    markModuleVisited,
    completeLesson,
    reviewFlashcard,
    getDueFlashcardIds,
    addPracticeRecord,
    exportBackup,
    importBackup,
  } = useStudyStore();

  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');
  const [selectedUnitId, setSelectedUnitId] = useState<ModuleId>('0');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('m0-l1');
  const [activeVisualizer, setActiveVisualizer] = useState<VisualizerId>('water-quality-diagram');
  const [activeLabId, setActiveLabId] = useState<LabId>('water-quality');
  const [labMode, setLabMode] = useState<LabMode>('calculator');
  const [activeTableTab, setActiveTableTab] = useState<ReferenceTableTabId>('fao29');
  const [quickTableTab, setQuickTableTab] = useState<ReferenceTableTabId | null>(null);
  const [examInitialTab, setExamInitialTab] = useState<'cases' | 'exam'>('cases');
  const [selectedCaseId, setSelectedCaseId] = useState<string | undefined>(undefined);
  const [selectedGlossaryTermId, setSelectedGlossaryTermId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const allFlashcardIds = useMemo(() => FLASHCARDS.map((c) => c.id), []);
  const dueFlashcardsCount = useMemo(
    () => getDueFlashcardIds(allFlashcardIds).length,
    [allFlashcardIds, getDueFlashcardIds]
  );

  // Global Ctrl+K / Cmd+K shortcut for GlobalSearchModal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpenUnit = useCallback((unitId: ModuleId, lessonId?: string) => {
    const unit = getUnitById(unitId);
    setSelectedUnitId(unitId);
    setSelectedLessonId(lessonId ?? unit.lessons[0].id);
    setActiveRoute('study');
  }, []);

  const handleSelectUnit = useCallback((unitId: ModuleId) => {
    const unit = getUnitById(unitId);
    setSelectedUnitId(unitId);
    setSelectedLessonId(unit.lessons[0].id);
  }, []);

  const handleSelectLesson = useCallback((unitId: ModuleId, lessonId: string) => {
    setSelectedUnitId(unitId);
    setSelectedLessonId(lessonId);
  }, []);

  const handleOpenVisualizer = useCallback((vizId: VisualizerId) => {
    setActiveVisualizer(vizId);
    setActiveRoute('visualizers');
  }, []);

  const handleOpenLab = useCallback((labId: LabId, mode: LabMode = 'calculator') => {
    setActiveLabId(labId);
    setLabMode(mode);
    setActiveRoute('lab');
  }, []);

  const handleOpenTableTab = useCallback((tabId: ReferenceTableTabId) => {
    setActiveTableTab(tabId);
    setActiveRoute('tables');
  }, []);

  const handleOpenCase = useCallback((caseId: string) => {
    setSelectedCaseId(caseId);
    setExamInitialTab('cases');
    setActiveRoute('exam');
  }, []);

  const handleOpenGlossaryTerm = useCallback((termId: string) => {
    setSelectedGlossaryTermId(termId);
    setActiveRoute('glossary');
  }, []);

  return (
    <>
      <AppLayout
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        theme={theme}
        onToggleTheme={toggleTheme}
        onExportBackup={exportBackup}
        onImportBackup={importBackup}
        quickTableDrawerTab={quickTableTab}
        onOpenQuickTable={setQuickTableTab}
        onCloseQuickTable={() => setQuickTableTab(null)}
        onOpenSearch={() => setSearchOpen(true)}
        dueFlashcardsCount={dueFlashcardsCount}
      >
        {activeRoute === 'dashboard' && (
          <Dashboard
            storeState={state}
            dueFlashcardsCount={dueFlashcardsCount}
            onOpenUnit={handleOpenUnit}
            onOpenVisualizer={handleOpenVisualizer}
            onOpenLab={handleOpenLab}
            onNavigate={setActiveRoute}
          />
        )}

        {activeRoute === 'study' && (
          <StudyRoutePage
            selectedUnitId={selectedUnitId}
            selectedLessonId={selectedLessonId}
            storeState={state}
            onSelectUnit={handleSelectUnit}
            onSelectLesson={handleSelectLesson}
            onCompleteLesson={completeLesson}
            onMarkVisited={markModuleVisited}
            onOpenQuickTable={setQuickTableTab}
            onOpenLab={handleOpenLab}
          />
        )}

        {activeRoute === 'visualizers' && (
          <VisualizersPage
            activeVisualizer={activeVisualizer}
            onSelectVisualizer={setActiveVisualizer}
          />
        )}

        {activeRoute === 'tables' && <ReferenceTablesPage initialTab={activeTableTab} />}

        {activeRoute === 'lab' && (
          <LaboratoryPage
            activeLabId={activeLabId}
            mode={labMode}
            storeState={state}
            onSelectLab={setActiveLabId}
            onChangeMode={setLabMode}
            onOpenQuickTable={setQuickTableTab}
            onRecordPractice={addPracticeRecord}
          />
        )}

        {activeRoute === 'flashcards' && (
          <FlashcardsPage
            storeState={state}
            getDueFlashcardIds={getDueFlashcardIds}
            onReviewFlashcard={reviewFlashcard}
            onOpenLesson={handleOpenUnit}
          />
        )}

        {activeRoute === 'exam' && (
          <CasesAndExamPage
            storeState={state}
            initialTab={examInitialTab}
            initialCaseId={selectedCaseId}
            onRecordPractice={addPracticeRecord}
            onOpenLesson={handleOpenUnit}
            onOpenLab={handleOpenLab}
          />
        )}

        {activeRoute === 'glossary' && (
          <GlossaryPage
            initialTermId={selectedGlossaryTermId}
            onOpenLesson={handleOpenUnit}
            onOpenLab={handleOpenLab}
          />
        )}
      </AppLayout>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onOpenLesson={handleOpenUnit}
        onOpenLab={(labId) => handleOpenLab(labId, 'calculator')}
        onOpenVisualizer={handleOpenVisualizer}
        onOpenTableTab={handleOpenTableTab}
        onOpenCase={handleOpenCase}
        onOpenGlossaryTerm={handleOpenGlossaryTerm}
      />
    </>
  );
}

export default App;
