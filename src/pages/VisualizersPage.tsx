import React from 'react';
import { Sparkles } from 'lucide-react';
import { VISUALIZERS_CATALOG, VisualizerEmbed } from '../components/visualizers/VisualizerEmbed';
import type { VisualizerId } from '../types/irrigation';

export interface VisualizersPageProps {
  activeVisualizer: VisualizerId;
  onSelectVisualizer: (id: VisualizerId) => void;
}

export const VisualizersPage: React.FC<VisualizersPageProps> = ({
  activeVisualizer,
  onSelectVisualizer,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-agua/15 text-agua dark:bg-sky-500/20 dark:text-sky-300">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Galería de Visualizadores Interactivos
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Los 5 simuladores físicos y químicos del curso, impulsados en vivo por los motores de{' '}
            <code className="font-mono">src/engines/</code>
          </p>
        </div>
      </div>

      {/* Selector Cards */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {VISUALIZERS_CATALOG.map((v) => {
          const active = v.id === activeVisualizer;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onSelectVisualizer(v.id)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-agua bg-agua text-white shadow-sm dark:border-sky-400 dark:bg-sky-600'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-agua dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <div
                className={`text-[10px] font-extrabold uppercase tracking-wide ${
                  active ? 'text-sky-100' : 'text-agua dark:text-sky-300'
                }`}
              >
                {v.unitLabel}
              </div>
              <div className="mt-1 text-xs font-bold leading-snug">{v.title}</div>
            </button>
          );
        })}
      </div>

      {/* Active Visualizer */}
      <VisualizerEmbed id={activeVisualizer} />
    </div>
  );
};

export default VisualizersPage;
