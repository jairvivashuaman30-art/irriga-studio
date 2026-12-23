import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookA,
  BookOpen,
  Database,
  FlaskConical,
  Search,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import { ALL_LESSONS } from '../../data/units';
import { LABS_CATALOG } from '../../pages/LaboratoryPage';
import { VISUALIZERS_CATALOG } from '../visualizers/VisualizerEmbed';
import { TABLE_TABS } from '../../pages/ReferenceTablesPage';
import { CLINICAL_CASES } from '../../data/cases';
import { GLOSSARY_ENTRIES } from '../../data/glossary';
import type {
  LabId,
  ModuleId,
  ReferenceTableTabId,
  VisualizerId,
} from '../../types/irrigation';

export interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onOpenLesson: (unitId: ModuleId, lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenVisualizer: (vizId: VisualizerId) => void;
  onOpenTableTab: (tabId: ReferenceTableTabId) => void;
  onOpenCase: (caseId: string) => void;
  onOpenGlossaryTerm: (termId: string) => void;
}

type SearchCategory = 'lesson' | 'lab' | 'visualizer' | 'table' | 'case' | 'glossary';

interface SearchEntry {
  key: string;
  category: SearchCategory;
  title: string;
  subtitle: string;
  badge: string;
  searchBlob: string;
  action: () => void;
}

const CATEGORY_META: Record<
  SearchCategory,
  { label: string; Icon: React.FC<{ className?: string }>; badgeCls: string }
> = {
  lesson: {
    label: 'Lección',
    Icon: BookOpen,
    badgeCls: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
  },
  lab: {
    label: 'Laboratorio',
    Icon: FlaskConical,
    badgeCls: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  },
  visualizer: {
    label: 'Visualizador',
    Icon: Sparkles,
    badgeCls: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200',
  },
  table: {
    label: 'Tabla',
    Icon: Database,
    badgeCls: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  },
  case: {
    label: 'Caso Clínico',
    Icon: Stethoscope,
    badgeCls: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200',
  },
  glossary: {
    label: 'Glosario',
    Icon: BookA,
    badgeCls: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  },
};

function norm(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onOpenLesson,
  onOpenLab,
  onOpenVisualizer,
  onOpenTableTab,
  onOpenCase,
  onOpenGlossaryTerm,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const indexEntries: SearchEntry[] = useMemo(() => {
    const items: SearchEntry[] = [];

    for (const l of ALL_LESSONS) {
      items.push({
        key: `lesson-${l.id}`,
        category: 'lesson',
        title: l.title,
        subtitle: l.subtitle,
        badge: l.moduleId === '0' ? 'Módulo 0' : `Unidad ${l.moduleId}`,
        searchBlob: norm(`${l.title} ${l.subtitle} ${l.coreIdea.join(' ')}`),
        action: () => onOpenLesson(l.moduleId, l.id),
      });
    }

    for (const lab of LABS_CATALOG) {
      items.push({
        key: `lab-${lab.id}`,
        category: 'lab',
        title: lab.title,
        subtitle: `${lab.unitLabel} · Motor ${lab.engineFile}`,
        badge: `Unidad ${lab.unitId}`,
        searchBlob: norm(`${lab.title} ${lab.shortTitle} ${lab.unitLabel} ${lab.engineFile}`),
        action: () => onOpenLab(lab.id),
      });
    }

    for (const v of VISUALIZERS_CATALOG) {
      items.push({
        key: `viz-${v.id}`,
        category: 'visualizer',
        title: v.title,
        subtitle: v.description,
        badge: v.unitLabel,
        searchBlob: norm(`${v.title} ${v.description} ${v.engineLabel}`),
        action: () => onOpenVisualizer(v.id),
      });
    }

    for (const t of TABLE_TABS) {
      items.push({
        key: `table-${t.id}`,
        category: 'table',
        title: t.label,
        subtitle: `Tabla de referencia oficial (${t.unit})`,
        badge: t.unit,
        searchBlob: norm(`${t.label} ${t.unit} tabla referencia`),
        action: () => onOpenTableTab(t.id),
      });
    }

    for (const c of CLINICAL_CASES) {
      items.push({
        key: `case-${c.id}`,
        category: 'case',
        title: `${c.code}: ${c.title}`,
        subtitle: c.subtitle,
        badge: c.unitId === '0' ? 'Módulo 0' : `Unidad ${c.unitId}`,
        searchBlob: norm(`${c.code} ${c.title} ${c.subtitle} ${c.context}`),
        action: () => onOpenCase(c.id),
      });
    }

    for (const g of GLOSSARY_ENTRIES) {
      items.push({
        key: `glossary-${g.id}`,
        category: 'glossary',
        title: g.term,
        subtitle: g.definition,
        badge: g.unitId === '0' ? 'M0' : `U${g.unitId}`,
        searchBlob: norm(`${g.term} ${g.symbol ?? ''} ${g.definition} ${g.typicalRange ?? ''}`),
        action: () => onOpenGlossaryTerm(g.id),
      });
    }

    return items;
  }, [
    onOpenLesson,
    onOpenLab,
    onOpenVisualizer,
    onOpenTableTab,
    onOpenCase,
    onOpenGlossaryTerm,
  ]);

  const results = useMemo(() => {
    const q = norm(query.trim());
    if (!q) {
      // Show curated quick jumps when empty
      return [
        ...indexEntries.filter((e) => e.category === 'lab').slice(0, 3),
        ...indexEntries.filter((e) => e.category === 'visualizer').slice(0, 2),
        ...indexEntries.filter((e) => e.category === 'case').slice(0, 2),
        ...indexEntries.filter((e) => e.category === 'table').slice(0, 2),
      ];
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return indexEntries
      .filter((entry) => tokens.every((tok) => entry.searchBlob.includes(tok)))
      .slice(0, 24);
  }, [indexEntries, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => (results.length > 0 ? (i + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) =>
          results.length > 0 ? (i - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIdx]) {
        e.preventDefault();
        results[activeIdx].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIdx, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 px-4 pt-14 backdrop-blur-xs sm:pt-20"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Buscador global de IrrigaStudio"
    >
      <div
        className="flex max-h-[78vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-agua dark:text-sky-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar lecciones, laboratorios, tablas, casos o glosario (ej. RAS, Kostiakov, Majes, H3PO4)..."
            className="flex-1 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar buscador"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2">
          {!query.trim() && (
            <div className="px-2.5 pb-1.5 pt-1 text-[11px] font-extrabold uppercase tracking-wide text-slate-400">
              Accesos rápidos · Índice completo ({indexEntries.length} elementos)
            </div>
          )}

          {results.length === 0 ? (
            <div className="py-10 text-center text-xs font-semibold text-slate-500">
              No se encontraron coincidencias para &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const meta = CATEGORY_META[item.category];
                const Icon = meta.Icon;
                const active = idx === activeIdx;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        active
                          ? 'bg-agua/10 dark:bg-sky-950/70'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-agua dark:bg-slate-800 dark:text-sky-300">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${meta.badgeCls}`}
                          >
                            {meta.label}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            {item.badge}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-600 dark:text-slate-400">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
          <span>
            <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
              ↑↓
            </kbd>{' '}
            navegar ·{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
              Enter
            </kbd>{' '}
            abrir ·{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
              Esc
            </kbd>{' '}
            cerrar
          </span>
          <span className="font-mono text-[10px]">
            30 Lecciones · 10 Labs · 5 Viz · 12 Tablas · 12 Casos · {GLOSSARY_ENTRIES.length} Términos
          </span>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchModal;
