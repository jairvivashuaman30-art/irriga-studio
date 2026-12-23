import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, CheckCircle2, FlaskConical } from 'lucide-react';
import { FERTILIZERS_TABLE } from '../../data/referenceTables';
import { checkChemicalCompatibility } from '../../engines/fertigation';

const LINE_COLORS = ['#0f4c5c', '#0ea5e9', '#15803d', '#d97706', '#7c3aed', '#e11d48', '#0d9488'];

export const FertigationTankMixerVisualizer: React.FC = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['nca', 'map', 'sk', 'nk']);

  const toggleFert = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const compat = useMemo(() => checkChemicalCompatibility(selectedIds), [selectedIds]);
  const selectedFerts = useMemo(
    () => FERTILIZERS_TABLE.filter((f) => selectedIds.includes(f.id)),
    [selectedIds]
  );

  // Build solubility vs temperature dataset (0, 10, 20, 30°C)
  const solubilityData = useMemo(() => {
    const temps: Array<{ label: string; key: '0C' | '10C' | '20C' | '30C' }> = [
      { label: '0 °C', key: '0C' },
      { label: '10 °C', key: '10C' },
      { label: '20 °C', key: '20C' },
      { label: '30 °C', key: '30C' },
    ];
    return temps.map((t) => {
      const row: Record<string, string | number> = { temp: t.label };
      for (const f of selectedFerts) {
        const val = f.sol_g_L[t.key] ?? f.sol_g_L['20C'];
        if (val !== undefined) row[f.id] = val;
      }
      return row;
    });
  }, [selectedFerts]);

  const saltIndexData = useMemo(
    () =>
      selectedFerts.map((f) => ({
        nombre: f.id.toUpperCase(),
        fullName: f.nombre,
        indice_salino: f.indice_salino,
      })),
    [selectedFerts]
  );

  const isIncompatiblePair = (a: string, b: string) =>
    compat.data.conflicts.some(
      (c) => (c.idA === a && c.idB === b) || (c.idA === b && c.idB === a)
    );

  return (
    <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cultivo/15 text-cultivo dark:bg-emerald-500/20 dark:text-emerald-300">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Visualizador 5: Mezclador de Fertirriego — Tanques A / B / C y Solubilidad
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Conectado a <code className="font-mono">fertigation.ts</code> y tabla validada de{' '}
              <code className="font-mono">referenceTables.ts</code>
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSelectedIds(['nca', 'map', 'sk', 'af'])}
            className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
          >
            Ejemplo con conflicto
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds(['nca', 'nmg', 'nk'])}
            className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
          >
            Tanque A seguro
          </button>
        </div>
      </div>

      {/* Fertilizer Selector Chips */}
      <div className="mb-4">
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
          Selecciona fertilizantes solubles para evaluar mezcla ({selectedIds.length} seleccionados):
        </div>
        <div className="flex flex-wrap gap-2">
          {FERTILIZERS_TABLE.map((f) => {
            const active = selectedIds.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleFert(f.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-agua bg-agua text-white shadow-sm dark:border-sky-400 dark:bg-sky-600'
                    : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {f.nombre}{' '}
                <span className="opacity-75">
                  ({f.N}-{f.P2O5}-{f.K2O})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compatibility Banner + Conflicts */}
      <div
        className={`mb-4 rounded-xl border p-3.5 text-xs ${
          compat.data.isCompatibleInSingleTank
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
            : 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
        }`}
      >
        <div className="flex items-center gap-2 text-sm font-bold">
          {compat.data.isCompatibleInSingleTank ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Mezcla compatible en tanque único (sin precipitados detectados)
            </>
          ) : (
            <>
              <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              INCOMPATIBLE EN UN SOLO TANQUE ({compat.data.conflicts.length} conflicto(s) de precipitación)
            </>
          )}
        </div>
        {compat.data.conflicts.length > 0 && (
          <ul className="mt-2 space-y-1">
            {compat.data.conflicts.map((c, idx) => (
              <li key={idx}>
                • <strong>{c.nameA} + {c.nameB}:</strong> {c.reason}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Pair Matrix + Automatic Tank A/B/C Allocation */}
      <div className="mb-5 grid gap-4 lg:grid-cols-2">
        {/* Pair Matrix */}
        {selectedFerts.length >= 2 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              Matriz de pares seleccionados
            </div>
            <table className="w-full text-center text-[11px]">
              <thead>
                <tr>
                  <th className="p-1 text-left" />
                  {selectedFerts.map((f) => (
                    <th key={f.id} className="p-1 font-mono font-bold text-slate-600 dark:text-slate-300">
                      {f.id.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selectedFerts.map((rowF) => (
                  <tr key={rowF.id}>
                    <td className="p-1 text-left font-mono font-bold text-slate-700 dark:text-slate-300">
                      {rowF.id.toUpperCase()}
                    </td>
                    {selectedFerts.map((colF) => {
                      if (rowF.id === colF.id) {
                        return (
                          <td key={colF.id} className="p-1">
                            <span className="inline-block w-full rounded bg-slate-200 py-1 text-slate-500 dark:bg-slate-800">
                              —
                            </span>
                          </td>
                        );
                      }
                      const bad = isIncompatiblePair(rowF.id, colF.id);
                      return (
                        <td key={colF.id} className="p-1">
                          <span
                            className={`inline-block w-full rounded py-1 font-bold ${
                              bad
                                ? 'bg-rose-200 text-rose-900 dark:bg-rose-900/70 dark:text-rose-200'
                                : 'bg-emerald-200 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200'
                            }`}
                          >
                            {bad ? 'NO' : 'OK'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tank A / B / C Scheme */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-sky-300 bg-sky-50/70 p-3 dark:border-sky-800 dark:bg-sky-950/30">
            <div className="text-xs font-extrabold text-sky-900 dark:text-sky-300">Tanque A</div>
            <div className="text-[10px] text-sky-700 dark:text-sky-400">Calcio y nitratos</div>
            <ul className="mt-2 space-y-1 text-xs text-slate-800 dark:text-slate-200">
              {compat.data.recommendedTanks.tankA.length > 0 ? (
                compat.data.recommendedTanks.tankA.map((n) => <li key={n}>• {n}</li>)
              ) : (
                <li className="italic opacity-60">Vacío</li>
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-3 dark:border-emerald-800 dark:bg-emerald-950/30">
            <div className="text-xs font-extrabold text-emerald-900 dark:text-emerald-300">Tanque B</div>
            <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Fosfatos y sulfatos</div>
            <ul className="mt-2 space-y-1 text-xs text-slate-800 dark:text-slate-200">
              {compat.data.recommendedTanks.tankB.length > 0 ? (
                compat.data.recommendedTanks.tankB.map((n) => <li key={n}>• {n}</li>)
              ) : (
                <li className="italic opacity-60">Vacío</li>
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-3 dark:border-amber-800 dark:bg-amber-950/30">
            <div className="text-xs font-extrabold text-amber-900 dark:text-amber-300">Tanque C</div>
            <div className="text-[10px] text-amber-700 dark:text-amber-400">Ácidos (ácido sobre agua)</div>
            <ul className="mt-2 space-y-1 text-xs text-slate-800 dark:text-slate-200">
              {compat.data.recommendedTanks.tankC.length > 0 ? (
                compat.data.recommendedTanks.tankC.map((n) => <li key={n}>• {n}</li>)
              ) : (
                <li className="italic opacity-60">Vacío</li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Solubility & Salt Index Charts */}
      {selectedFerts.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/70">
            <div className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              Curvas de Solubilidad (g/L vs. Temperatura 0–30 °C)
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={solubilityData} margin={{ top: 6, right: 14, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.3} />
                  <XAxis dataKey="temp" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  {selectedFerts.map((f, i) => (
                    <Line
                      key={f.id}
                      type="monotone"
                      dataKey={f.id}
                      name={f.nombre}
                      stroke={LINE_COLORS[i % LINE_COLORS.length]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/70">
            <div className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              Índice Salino Comparativo (base NaNO₃ = 100)
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={saltIndexData} margin={{ top: 6, right: 14, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.3} />
                  <XAxis dataKey="nombre" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="indice_salino" name="Índice Salino" fill="#0f4c5c" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FertigationTankMixerVisualizer;
