import {
  BarChart3,
  CalendarDays,
  Cloud,
  CloudOff,
  Flame,
  KanbanSquare,
  ListTodo,
  Moon,
  Plus,
  RefreshCw,
  Sun
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import type { SyncStatus } from '../hooks/usePlannerStore';
import type { TabId, ThemeMode } from '../types/planner';

interface NavbarProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  syncStatus: SyncStatus;
  user: User | null;
  onOpenAuthModal: () => void;
  onNewTask: () => void;
  onNewBlock: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Flame }[] = [
  { id: 'today', label: 'Hoje', icon: Flame },
  { id: 'todo', label: 'Tarefas', icon: ListTodo },
  { id: 'schedule', label: 'Agenda', icon: CalendarDays },
  { id: 'kanban', label: 'Kanban', icon: KanbanSquare },
  { id: 'stats', label: 'Métricas', icon: BarChart3 }
];

export function Navbar({
  activeTab,
  onChangeTab,
  theme,
  onToggleTheme,
  syncStatus,
  user,
  onOpenAuthModal,
  onNewTask,
  onNewBlock
}: NavbarProps) {
  const isLight = theme === 'light';

  const syncBadge = (() => {
    if (syncStatus === 'syncing') {
      return {
        label: 'Sincronizando',
        className: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
        icon: RefreshCw,
        spin: true
      };
    }
    if (syncStatus === 'synced' && user) {
      return {
        label: 'Nuvem Ativa',
        className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
        icon: Cloud,
        spin: false
      };
    }
    if (syncStatus === 'error') {
      return {
        label: 'Erro Sync',
        className: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
        icon: CloudOff,
        spin: false
      };
    }
    return {
      label: 'Modo Local',
      className: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      icon: CloudOff,
      spin: false
    };
  })();

  const SyncIcon = syncBadge.icon;

  return (
    <>
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          isLight
            ? 'border-slate-200 bg-white/90 text-slate-900'
            : 'border-slate-800 bg-slate-950/90 text-slate-100'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-sm font-bold text-white shadow-sm">
                DF
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold tracking-tight sm:text-lg">
                  DevFlow Planner
                </h1>
                <p
                  className={`hidden truncate text-xs sm:block ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  Unity/C# + Java/Spring • Estudos, Projetos &amp; Semana
                </p>
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-1 rounded-xl border border-slate-700/40 bg-slate-900/40 p-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : isLight
                        ? 'text-slate-600 hover:bg-slate-200/70'
                        : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition hover:opacity-90 ${syncBadge.className}`}
              title="Configurar sincronização na nuvem e backup"
            >
              <SyncIcon className={`h-3.5 w-3.5 ${syncBadge.spin ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{syncBadge.label}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Alternar tema"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isLight
                  ? 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={activeTab === 'schedule' ? onNewBlock : onNewTask}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">
                {activeTab === 'schedule' ? 'Novo Bloco' : 'Nova Tarefa'}
              </span>
              <span className="sm:hidden">Novo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Navigation Mobile-First */}
      <nav
        className={`pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t backdrop-blur-md md:hidden ${
          isLight
            ? 'border-slate-200 bg-white/95 text-slate-600'
            : 'border-slate-800 bg-slate-950/95 text-slate-400'
        }`}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition ${
                active ? 'text-indigo-500' : ''
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'scale-110' : ''} transition-transform`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
