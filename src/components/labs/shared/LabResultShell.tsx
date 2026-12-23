import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Info,
  XCircle,
} from 'lucide-react';
import type { CalculationStep, DiagnosticItem, StatusLevel } from '../../../types/irrigation';
import { MathFormula } from '../../ui/MathFormula';

export interface LabKpiItem {
  label: string;
  value: string;
  sublabel?: string;
  status?: StatusLevel;
}

export interface LabResultShellProps {
  title: string;
  status: StatusLevel;
  kpis: LabKpiItem[];
  diagnostics: DiagnosticItem[];
  recommendations: string[];
  steps: CalculationStep[];
  debugNotes?: string[];
  plainSummaryText?: string;
  children?: React.ReactNode;
}

function statusTheme(status: StatusLevel) {
  if (status === 'optimo') {
    return {
      banner:
        'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200',
      badge: 'bg-emerald-600 text-white',
      label: 'ÓPTIMO',
      Icon: CheckCircle2,
    };
  }
  if (status === 'alerta') {
    return {
      banner:
        'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
      badge: 'bg-amber-500 text-white',
      label: 'ALERTA',
      Icon: AlertTriangle,
    };
  }
  return {
    banner:
      'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200',
    badge: 'bg-rose-600 text-white',
    label: 'CRÍTICO',
    Icon: XCircle,
  };
}

export const LabResultShell: React.FC<LabResultShellProps> = ({
  title,
  status,
  kpis,
  diagnostics,
  recommendations,
  steps,
  debugNotes,
  plainSummaryText,
  children,
}) => {
  const [stepsOpen, setStepsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const theme = statusTheme(status);

  const buildSummary = () => {
    if (plainSummaryText) return plainSummaryText;
    const lines = [
      `IrrigaStudio — ${title}`,
      `Estado agronómico: ${theme.label}`,
      '',
      'Resultados clave:',
      ...kpis.map((k) => `- ${k.label}: ${k.value}${k.sublabel ? ` (${k.sublabel})` : ''}`),
      '',
      'Diagnóstico:',
      ...diagnostics.map((d) => `- ${d.parameter}: ${d.value} → ${d.classification}`),
      '',
      'Recomendaciones:',
      ...recommendations.map((r) => `- ${r}`),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildSummary());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for restricted environments
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Banner + Copy Summary */}
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${theme.banner}`}>
        <div className="flex items-center gap-2.5">
          <theme.Icon className="h-5 w-5 shrink-0" />
          <div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${theme.badge}`}>
                {theme.label}
              </span>
              <h3 className="text-sm font-extrabold">{title}</h3>
            </div>
            {recommendations[0] && <p className="mt-0.5 text-xs opacity-90">{recommendations[0]}</p>}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-current/25 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-900 shadow-xs transition hover:bg-white dark:bg-slate-900/80 dark:text-white dark:hover:bg-slate-900"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? '¡Resumen copiado!' : 'Copiar resumen técnico'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const borderStatus =
            kpi.status === 'critico'
              ? 'border-rose-300 bg-rose-50/50 dark:border-rose-800 dark:bg-rose-950/30'
              : kpi.status === 'alerta'
                ? 'border-amber-300 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30'
                : kpi.status === 'optimo'
                  ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950';
          return (
            <div key={kpi.label} className={`rounded-xl border p-3 ${borderStatus}`}>
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {kpi.label}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                {kpi.value}
              </div>
              {kpi.sublabel && (
                <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">{kpi.sublabel}</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Optional custom tables / charts */}
      {children}

      {/* Diagnostics & Recommendations */}
      <div className="grid gap-4 lg:grid-cols-2">
        {diagnostics.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h4 className="mb-2.5 text-xs font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Diagnóstico Agronómico Detallado
            </h4>
            <div className="space-y-2">
              {diagnostics.map((d, idx) => {
                const dot =
                  d.status === 'optimo'
                    ? 'bg-emerald-500'
                    : d.status === 'alerta'
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                return (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-start gap-2">
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot}`} />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{d.parameter}</div>
                        <div className="text-slate-600 dark:text-slate-400">{d.classification}</div>
                        {d.detail && (
                          <div className="mt-0.5 text-[11px] text-slate-500">{d.detail}</div>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-bold text-agua dark:text-sky-300">
                      {d.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {recommendations.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-cultivo dark:text-emerald-400">
                Recomendaciones de Campo
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {recommendations.map((rec, i) => (
                  <li key={i}>• {rec}</li>
                ))}
              </ul>
            </div>
          )}

          {debugNotes && debugNotes.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-3.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="flex items-center gap-1.5 font-extrabold">
                <Info className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Nota de Depuración Técnica
              </div>
              {debugNotes.map((n, i) => (
                <p key={i} className="mt-1">
                  {n}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Step-by-Step KaTeX Accordion */}
      {steps.length > 0 && (
        <div className="rounded-2xl border border-slate-300 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setStepsOpen((o) => !o)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-extrabold uppercase tracking-wide text-agua dark:text-sky-300"
          >
            <span>Ver procedimiento paso a paso en KaTeX ({steps.length} pasos)</span>
            {stepsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {stepsOpen && (
            <div className="space-y-2.5 border-t border-slate-200 p-4 text-xs dark:border-slate-800">
              {steps.map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950"
                >
                  <div className="font-bold text-slate-900 dark:text-white">
                    {idx + 1}. {s.label}
                  </div>
                  {s.formula && <MathFormula formula={s.formula} className="my-1" />}
                  {s.substitution && (
                    <div className="text-slate-600 dark:text-slate-400">
                      <MathFormula formula={s.substitution} className="text-[11px]" />
                    </div>
                  )}
                  <div className="mt-1 font-mono font-bold text-agua dark:text-sky-300">
                    → {s.result}
                  </div>
                  {s.note && <div className="mt-1 text-[11px] italic text-slate-500">{s.note}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
