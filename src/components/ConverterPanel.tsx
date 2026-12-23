import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import {
  convertDepthVolume,
  convertFlow,
  convertPressure,
  convertSalinity,
  type ConverterCategory,
  type DepthVolumeUnit,
  type FlowUnit,
  type PressureUnit,
  type SalinityUnit,
} from '../engines/unitConverter';
import type { StatusLevel } from '../types/irrigation';
import { MathFormula } from './ui/MathFormula';

const CATEGORY_TABS: Array<{ id: ConverterCategory; label: string; subtitle: string }> = [
  { id: 'pressure', label: 'Presión / Tensión', subtitle: 'bar, cbar, kPa, hPa, PSI, mca, pF' },
  { id: 'salinity', label: 'Salinidad', subtitle: 'dS/m, µS/cm, mEq/L, ppm, Ψo' },
  { id: 'flow', label: 'Caudal', subtitle: 'L/s, L/h, m³/h, m³/d, GPM' },
  { id: 'depth', label: 'Lámina / Volumen', subtitle: 'mm, cm, m³/ha, L/m²' },
];

const PRESSURE_UNITS: PressureUnit[] = [
  'bar',
  'cbar',
  'kPa',
  'hPa',
  'MPa',
  'PSI',
  'mca',
  'cmH2O',
  'atm',
  'pF',
];

const SALINITY_UNITS: SalinityUnit[] = ['dS/m', 'uS/cm', 'mEq/L', 'mg/L', 'ppm', 'g/L', 'psi_o_bar'];
const FLOW_UNITS: FlowUnit[] = ['L/s', 'L/h', 'm3/h', 'm3/d', 'GPM'];
const DEPTH_UNITS: DepthVolumeUnit[] = ['mm', 'cm', 'm3/ha', 'L/m2'];

const UNIT_LABELS: Record<string, string> = {
  'uS/cm': 'µS/cm',
  psi_o_bar: 'Ψo (bar)',
  'm3/h': 'm³/h',
  'm3/d': 'm³/día',
  'm3/ha': 'm³/ha',
  'L/m2': 'L/m²',
  cmH2O: 'cm H₂O',
};

function statusStyles(status: StatusLevel) {
  if (status === 'optimo') {
    return {
      badge:
        'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      Icon: CheckCircle2,
    };
  }
  if (status === 'alerta') {
    return {
      badge:
        'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      Icon: AlertTriangle,
    };
  }
  return {
    badge:
      'bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    Icon: XCircle,
  };
}

export const ConverterPanel: React.FC = () => {
  const [category, setCategory] = useState<ConverterCategory>('salinity');
  const [rawValue, setRawValue] = useState<string>('1000');
  const [unit, setUnit] = useState<string>('uS/cm');

  const unitOptions = useMemo(() => {
    switch (category) {
      case 'pressure':
        return PRESSURE_UNITS;
      case 'salinity':
        return SALINITY_UNITS;
      case 'flow':
        return FLOW_UNITS;
      case 'depth':
        return DEPTH_UNITS;
    }
  }, [category]);

  const handleCategoryChange = (next: ConverterCategory) => {
    setCategory(next);
    if (next === 'pressure') {
      setUnit('bar');
      setRawValue('0.33');
    } else if (next === 'salinity') {
      setUnit('uS/cm');
      setRawValue('1000');
    } else if (next === 'flow') {
      setUnit('L/s');
      setRawValue('1');
    } else {
      setUnit('mm');
      setRawValue('28.35');
    }
  };

  const parsedNumber = Number(rawValue);
  const isValidNumber = rawValue.trim() !== '' && Number.isFinite(parsedNumber);

  const result = useMemo(() => {
    if (!isValidNumber) return null;
    switch (category) {
      case 'pressure':
        return convertPressure(parsedNumber, unit as PressureUnit);
      case 'salinity':
        return convertSalinity(parsedNumber, unit as SalinityUnit);
      case 'flow':
        return convertFlow(parsedNumber, unit as FlowUnit);
      case 'depth':
        return convertDepthVolume(parsedNumber, unit as DepthVolumeUnit);
    }
  }, [category, parsedNumber, unit, isValidNumber]);

  const style = result ? statusStyles(result.status) : null;

  return (
    <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agua/10 text-agua dark:bg-sky-500/20 dark:text-sky-300">
            <ArrowLeftRight className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Conversor Agronómico Universal
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Motor <code className="font-mono">unitConverter.ts</code> con equivalencias exactas de AG4023
            </p>
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CATEGORY_TABS.map((tab) => {
          const active = tab.id === category;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleCategoryChange(tab.id)}
              className={`rounded-xl border px-3 py-2.5 text-left transition ${
                active
                  ? 'border-agua bg-agua text-white shadow-sm dark:border-sky-400 dark:bg-sky-600'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-600'
              }`}
            >
              <div className="text-sm font-semibold">{tab.label}</div>
              <div
                className={`mt-0.5 text-[11px] ${
                  active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {tab.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Input row */}
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px]">
        <div>
          <label
            htmlFor="converter-value"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300"
          >
            Valor de entrada
          </label>
          <input
            id="converter-value"
            type="number"
            step="any"
            value={rawValue}
            onChange={(e) => setRawValue(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base font-semibold text-slate-900 focus:border-agua focus:outline-none focus:ring-2 focus:ring-agua/20 dark:border-slate-600 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
          />
        </div>
        <div>
          <label
            htmlFor="converter-unit"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300"
          >
            Unidad de origen
          </label>
          <select
            id="converter-unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-agua focus:outline-none focus:ring-2 focus:ring-agua/20 dark:border-slate-600 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
          >
            {unitOptions.map((u) => (
              <option key={u} value={u}>
                {UNIT_LABELS[u] ?? u}
              </option>
            ))}
          </select>
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          {/* Equivalents grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {Object.entries(result.data.all).map(([k, val]) => {
              const isSelected = k === unit;
              return (
                <div
                  key={k}
                  className={`rounded-xl border p-3 ${
                    isSelected
                      ? 'border-agua bg-agua/5 dark:border-sky-400 dark:bg-sky-950/40'
                      : 'border-slate-200 bg-slate-50/80 dark:border-slate-700/80 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {UNIT_LABELS[k] ?? k}
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                    {val}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Diagnostic & steps */}
          {style && result.diagnostics[0] && (
            <div className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${style.badge}`}>
              <style.Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <span className="font-semibold">{result.diagnostics[0].parameter}:</span>{' '}
                {result.diagnostics[0].classification}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/40">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Paso a paso (Modo Estudio)
            </div>
            <div className="space-y-2 text-sm">
              {result.steps.map((s, idx) => (
                <div key={idx} className="flex flex-col gap-0.5 border-b border-slate-200 pb-2 last:border-b-0 last:pb-0 dark:border-slate-700">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{s.label}</span>
                  {s.formula && <MathFormula formula={s.formula} className="text-xs" />}
                  <span className="font-mono text-xs text-agua dark:text-sky-300">→ {s.result}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ConverterPanel;
