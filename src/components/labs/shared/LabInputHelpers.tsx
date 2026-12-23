import React from 'react';
import { Database } from 'lucide-react';
import type { ReferenceTableTabId } from '../../../types/irrigation';

export interface SafeNumberFieldProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  tableTab?: ReferenceTableTabId;
  onOpenTable?: (tab: ReferenceTableTabId) => void;
}

export const SafeNumberField: React.FC<SafeNumberFieldProps> = ({
  label,
  value,
  onChange,
  unit,
  step = 0.01,
  min,
  max,
  tableTab,
  onOpenTable,
}) => {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-1">
        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
          {label} {unit && <span className="font-mono font-normal text-slate-500">({unit})</span>}
        </label>
        {tableTab && onOpenTable && (
          <button
            type="button"
            onClick={() => onOpenTable(tableTab)}
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-suelo hover:underline dark:text-amber-400"
            title="Consultar tabla del curso"
          >
            <Database className="h-3 w-3" />
            Tabla
          </button>
        )}
      </div>
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (Number.isFinite(parsed)) {
            onChange(parsed);
          } else if (e.target.value === '') {
            onChange(0);
          }
        }}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold text-slate-900 focus:border-agua focus:outline-none focus:ring-2 focus:ring-agua/20 dark:border-slate-600 dark:bg-slate-950 dark:text-white"
      />
    </div>
  );
};

export interface PresetBarProps {
  presets: Array<{ label: string; onClick: () => void }>;
}

export const PresetBar: React.FC<PresetBarProps> = ({ presets }) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      Presets del curso:
    </span>
    {presets.map((p) => (
      <button
        key={p.label}
        type="button"
        onClick={p.onClick}
        className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 transition hover:border-agua hover:bg-agua/5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-400"
      >
        {p.label}
      </button>
    ))}
  </div>
);
