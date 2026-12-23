import React, { useEffect, useMemo, useState } from 'react';
import { BookA, BookOpen, FlaskConical, Link2, Search, X } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '../data/glossary';
import { MathFormula } from '../components/ui/MathFormula';
import type { GlossaryEntry, LabId, LabMode, ModuleId } from '../types/irrigation';

export interface GlossaryPageProps {
  initialTermId?: string | null;
  onOpenLesson: (unitId: ModuleId, lessonId: string) => void;
  onOpenLab: (labId: LabId, mode?: LabMode) => void;
}

const UNIT_FILTERS: Array<{ id: 'ALL' | ModuleId; label: string }> = [
  { id: 'ALL', label: 'Todas' },
  { id: '0', label: 'Módulo 0' },
  { id: 'I', label: 'Unidad I' },
  { id: 'II', label: 'Unidad II' },
  { id: 'III', label: 'Unidad III' },
  { id: 'IV', label: 'Unidad IV' },
];

function normalizeText(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function getInitialLetter(term: string): string {
  const ch = normalizeText(term).charAt(0).toUpperCase();
  return /[A-Z]/.test(ch) ? ch : '#';
}

export const GlossaryPage: React.FC<GlossaryPageProps> = ({
  initialTermId,
  onOpenLesson,
  onOpenLab,
}) => {
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<'ALL' | ModuleId>('ALL');
  const [letterFilter, setLetterFilter] = useState<string>('ALL');
  const [highlightedId, setHighlightedId] = useState<string | null>(initialTermId ?? null);

  const entryMap = useMemo(() => {
    const map = new Map<string, GlossaryEntry>();
    for (const e of GLOSSARY_ENTRIES) map.set(e.id, e);
    return map;
  }, []);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const e of GLOSSARY_ENTRIES) set.add(getInitialLetter(e.term));
    return Array.from(set).sort();
  }, []);

  useEffect(() => {
    if (!initialTermId) return;
    setQuery('');
    setUnitFilter('ALL');
    setLetterFilter('ALL');
    setHighlightedId(initialTermId);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`glossary-${initialTermId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [initialTermId]);

  const jumpToTerm = (id: string) => {
    setQuery('');
    setUnitFilter('ALL');
    setLetterFilter('ALL');
    setHighlightedId(id);
    window.setTimeout(() => {
      const el = document.getElementById(`glossary-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const filteredEntries = useMemo(() => {
    const nq = normalizeText(query.trim());
    return GLOSSARY_ENTRIES.filter((e) => {
      if (unitFilter !== 'ALL' && e.unitId !== unitFilter) return false;
      if (letterFilter !== 'ALL' && getInitialLetter(e.term) !== letterFilter) return false;
      if (!nq) return true;
      return (
        normalizeText(e.term).includes(nq) ||
        normalizeText(e.definition).includes(nq) ||
        (e.symbol ? normalizeText(e.symbol).includes(nq) : false) ||
        (e.typicalRange ? normalizeText(e.typicalRange).includes(nq) : false)
      );
    });
  }, [query, unitFilter, letterFilter]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cultivo/10 px-3 py-1 text-xs font-bold text-cultivo dark:bg-emerald-950 dark:text-emerald-300">
              <BookA className="h-3.5 w-3.5" />
              {GLOSSARY_ENTRIES.length} Términos Técnicos Validados · AG4023 + Capa Moderna
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Glosario Técnico Interactivo de Riego
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Consulta definiciones, símbolos matemáticos, rangos agronómicos de referencia y salta directo a su lección o laboratorio.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar término, símbolo o definición..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-8 text-xs font-semibold text-slate-900 focus:border-agua focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Unit Filter + A-Z Strip */}
        <div className="mt-4 space-y-3 border-t border-slate-200 pt-3.5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {UNIT_FILTERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUnitFilter(u.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    unitFilter === u.id
                      ? 'bg-agua text-white dark:bg-sky-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs font-bold text-slate-500">
              Mostrando {filteredEntries.length} / {GLOSSARY_ENTRIES.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setLetterFilter('ALL')}
              className={`rounded-md px-2 py-1 text-[11px] font-extrabold transition ${
                letterFilter === 'ALL'
                  ? 'bg-suelo text-white dark:bg-amber-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              A–Z
            </button>
            {availableLetters.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => setLetterFilter(letter)}
                className={`h-7 w-7 rounded-md font-mono text-[11px] font-extrabold transition ${
                  letterFilter === letter
                    ? 'bg-suelo text-white dark:bg-amber-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Glossary Cards Grid */}
      {filteredEntries.length === 0 ? (
        <section className="rounded-2xl border border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No se encontraron términos con ese filtro.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setUnitFilter('ALL');
              setLetterFilter('ALL');
            }}
            className="mt-3 rounded-xl bg-agua px-4 py-2 text-xs font-bold text-white"
          >
            Ver todos los términos
          </button>
        </section>
      ) : (
        <section className="grid gap-3.5 md:grid-cols-2">
          {filteredEntries.map((entry) => {
            const isHighlighted = highlightedId === entry.id;
            return (
              <article
                key={entry.id}
                id={`glossary-${entry.id}`}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-sm transition dark:bg-slate-900 ${
                  isHighlighted
                    ? 'border-agua ring-2 ring-agua/30 dark:border-sky-400 dark:ring-sky-500/30'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {entry.term}
                    </h2>
                    <div className="flex items-center gap-1.5">
                      {entry.symbol && (
                        <span className="rounded-lg bg-sky-50 px-2 py-0.5 text-xs text-agua dark:bg-sky-950/60 dark:text-sky-300">
                          <MathFormula formula={entry.symbol} />
                        </span>
                      )}
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {entry.unitId === '0' ? 'M0' : `U${entry.unitId}`}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {entry.definition}
                  </p>

                  {(entry.unit || entry.typicalRange) && (
                    <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
                      {entry.unit && (
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Unidad: {entry.unit}
                        </span>
                      )}
                      {entry.typicalRange && (
                        <span className="rounded-lg bg-amber-50 px-2 py-0.5 font-semibold text-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                          Rango: {entry.typicalRange}
                        </span>
                      )}
                    </div>
                  )}

                  {entry.relatedIds.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <Link2 className="h-3 w-3 text-slate-400" />
                      {entry.relatedIds.map((rid) => {
                        const rel = entryMap.get(rid);
                        if (!rel) return null;
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => jumpToTerm(rid)}
                            className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-600 transition hover:border-agua hover:text-agua dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-sky-400 dark:hover:text-sky-300"
                          >
                            {rel.term.split('(')[0].trim()}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2.5 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(entry.unitId, entry.lessonId)}
                    className="inline-flex items-center gap-1 rounded-lg bg-agua/10 px-2.5 py-1 text-[11px] font-bold text-agua transition hover:bg-agua hover:text-white dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-600 dark:hover:text-white"
                  >
                    <BookOpen className="h-3 w-3" />
                    Ver lección
                  </button>
                  {entry.labId && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(entry.labId!, 'calculator')}
                      className="inline-flex items-center gap-1 rounded-lg bg-suelo/10 px-2.5 py-1 text-[11px] font-bold text-suelo transition hover:bg-suelo hover:text-white dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-600 dark:hover:text-white"
                    >
                      <FlaskConical className="h-3 w-3" />
                      Abrir laboratorio
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};

export default GlossaryPage;
