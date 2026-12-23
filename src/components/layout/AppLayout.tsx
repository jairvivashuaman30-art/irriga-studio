import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookA,
  BookOpen,
  ClipboardCheck,
  Database,
  Download,
  Droplets,
  FlaskConical,
  Home,
  Layers,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { AppRoute, ReferenceTableTabId, ThemeMode } from '../../types/irrigation';
import { ConverterPanel } from '../ConverterPanel';
import { ReferenceTablesPage } from '../../pages/ReferenceTablesPage';

interface NavItem {
  id: AppRoute;
  label: string;
  shortLabel: string;
  Icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Inicio', shortLabel: 'Inicio', Icon: Home },
  { id: 'study', label: 'Ruta de Estudio', shortLabel: 'Estudio', Icon: BookOpen },
  { id: 'visualizers', label: 'Visualizadores', shortLabel: 'Simuladores', Icon: Sparkles },
  { id: 'tables', label: 'Tablas del Curso', shortLabel: 'Tablas', Icon: Database },
  { id: 'lab', label: 'Laboratorio', shortLabel: 'Lab', Icon: FlaskConical },
  { id: 'flashcards', label: 'Flashcards SM-2', shortLabel: 'Cards', Icon: Layers },
  { id: 'exam', label: 'Casos y Examen', shortLabel: 'Examen', Icon: ClipboardCheck },
  { id: 'glossary', label: 'Glosario', shortLabel: 'Glosario', Icon: BookA },
];

const MOBILE_PRIMARY_IDS: AppRoute[] = ['dashboard', 'study', 'lab', 'flashcards'];

export interface AppLayoutProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => { ok: boolean; error?: string };
  quickTableDrawerTab: ReferenceTableTabId | null;
  onOpenQuickTable: (tab: ReferenceTableTabId) => void;
  onCloseQuickTable: () => void;
  onOpenSearch: () => void;
  dueFlashcardsCount?: number;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeRoute,
  onNavigate,
  theme,
  onToggleTheme,
  onExportBackup,
  onImportBackup,
  quickTableDrawerTab,
  onOpenQuickTable,
  onCloseQuickTable,
  onOpenSearch,
  dueFlashcardsCount = 0,
  children,
}) => {
  const [converterOpen, setConverterOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const json = onExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `irrigastudio-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Respaldo descargado');
    setTimeout(() => setBackupNotice(null), 3000);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImportBackup(text);
    setBackupNotice(res.ok ? 'Respaldo restaurado' : (res.error ?? 'Error al importar'));
    setTimeout(() => setBackupNotice(null), 4000);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Fixed Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-300 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-agua text-white shadow-sm">
            <Droplets className="h-6 w-6" />
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight text-agua dark:text-sky-300">
              IrrigaStudio
            </div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              AG4023 · UNALM · v1.0
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Menú principal">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = activeRoute === id;
            const showDueBadge = id === 'flashcards' && dueFlashcardsCount > 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                  active
                    ? 'bg-agua text-white shadow-sm dark:bg-sky-600'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </span>
                {showDueBadge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {dueFlashcardsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Backup & Theme */}
        <div className="space-y-2 border-t border-slate-200 p-3.5 dark:border-slate-800">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-[11px] font-bold text-slate-700 hover:border-agua dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-[11px] font-bold text-slate-700 hover:border-agua dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar
            </button>
          </div>
          {backupNotice && (
            <div className="text-center text-[11px] font-semibold text-cultivo dark:text-emerald-400">
              {backupNotice}
            </div>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-4 w-4 text-agua" />
                Modo Oscuro
              </>
            ) : (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                Modo Claro (Sol)
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Hidden File Input for JSON Backup Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        onChange={handleImport}
        className="hidden"
      />

      {/* Right Column: Sticky Topbar + Main Content */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-300 bg-white/95 px-4 py-2.5 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-agua text-white">
              <Droplets className="h-4 w-4" />
            </div>
            <span className="text-sm font-extrabold text-agua dark:text-sky-300">IrrigaStudio</span>
          </div>

          <div className="hidden text-xs font-semibold text-slate-600 lg:block dark:text-slate-400">
            Fundamentos del Riego (AG4023) · PWA Educativa Offline-First
          </div>

          {/* Quick Tools in Header */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Abrir buscador global (Ctrl+K)"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-agua hover:text-agua dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-400"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Buscar</span>
              <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.2 font-mono text-[10px] text-slate-500 sm:inline dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => onOpenQuickTable('fao29')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-suelo/35 bg-suelo-50 px-2.5 py-1.5 text-xs font-bold text-suelo transition hover:bg-suelo hover:text-white dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-600 dark:hover:text-white"
            >
              <Database className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tablas Rápidas</span>
            </button>

            <button
              type="button"
              onClick={() => setConverterOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-agua/35 bg-agua/10 px-2.5 py-1.5 text-xs font-bold text-agua transition hover:bg-agua hover:text-white dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-600 dark:hover:text-white"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Conversor</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Cambiar tema"
              className="rounded-xl border border-slate-300 bg-slate-100 p-1.5 text-slate-800 lg:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {theme === 'light' ? <Moon className="h-4 w-4 text-agua" /> : <Sun className="h-4 w-4 text-amber-400" />}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:pb-10">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-300 bg-white/95 px-1 py-1.5 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
        aria-label="Navegación móvil"
      >
        {NAV_ITEMS.filter((i) => MOBILE_PRIMARY_IDS.includes(i.id)).map(({ id, shortLabel, Icon }) => {
          const active = activeRoute === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate(id);
              }}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                active ? 'text-agua dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              {shortLabel}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          className={`flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
            mobileMenuOpen || !MOBILE_PRIMARY_IDS.includes(activeRoute)
              ? 'text-agua dark:text-sky-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Menu className="h-5 w-5" />
          Más
        </button>
      </nav>

      {/* Mobile Full Sections Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full rounded-t-2xl border-t border-slate-300 bg-white p-4 pb-20 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Más Secciones y Respaldo
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.filter((i) => !MOBILE_PRIMARY_IDS.includes(i.id)).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onNavigate(id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold ${
                    activeRoute === id
                      ? 'border-agua bg-agua text-white dark:bg-sky-600'
                      : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Upload className="h-3.5 w-3.5" />
                Importar JSON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Floating Converter Button */}
      <button
        type="button"
        onClick={() => setConverterOpen(true)}
        aria-label="Abrir conversor agronómico global"
        className="fixed bottom-20 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-agua px-4 py-3 text-xs font-extrabold text-white shadow-lg transition hover:scale-105 hover:bg-agua-dark lg:bottom-6 lg:right-6 dark:bg-sky-600 dark:hover:bg-sky-500"
      >
        <ArrowLeftRight className="h-4 w-4" />
        <span className="hidden sm:inline">Conversor</span>
      </button>

      {/* Floating Converter Slide-over Drawer */}
      {converterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs">
          <div className="relative flex h-full w-full max-w-2xl flex-col bg-slate-50 shadow-2xl dark:bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-300 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-extrabold text-agua dark:text-sky-300">
                <ArrowLeftRight className="h-4 w-4" />
                Conversor Agronómico Flotante
              </div>
              <button
                type="button"
                onClick={() => setConverterOpen(false)}
                aria-label="Cerrar conversor"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <ConverterPanel />
            </div>
          </div>
        </div>
      )}

      {/* Quick Reference Tables Drawer */}
      {quickTableDrawerTab && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs">
          <div className="relative flex h-full w-full max-w-4xl flex-col bg-slate-50 shadow-2xl dark:bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-300 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-extrabold text-suelo dark:text-amber-300">
                <Database className="h-4 w-4" />
                Consulta Rápida — Tablas del Curso AG4023
              </div>
              <button
                type="button"
                onClick={onCloseQuickTable}
                aria-label="Cerrar tablas rápidas"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <ReferenceTablesPage initialTab={quickTableDrawerTab} compact />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppLayout;
