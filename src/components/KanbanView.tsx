import { useState } from 'react';
import { ArrowLeft, ArrowRight, Pencil, Search, Trash2 } from 'lucide-react';
import { KANBAN_COLUMNS, PROJECTS } from '../data/roadmap';
import type { PlannerTask, TaskKind, TaskStatus, ThemeMode } from '../types/planner';
import { getProjectById, getTrackBadgeClass } from '../utils/format';

interface KanbanViewProps {
  theme: ThemeMode;
  tasks: PlannerTask[];
  activeProjectId: string;
  onSelectActiveProject: (projectId: string) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
  onEditTask: (task: PlannerTask) => void;
  onDeleteTask: (taskId: string) => void;
}

export function KanbanView({
  theme,
  tasks,
  activeProjectId,
  onSelectActiveProject,
  onMoveTask,
  onEditTask,
  onDeleteTask
}: KanbanViewProps) {
  const isLight = theme === 'light';
  const cardSurface = isLight
    ? 'border-slate-200 bg-white text-slate-900 shadow-sm'
    : 'border-slate-800 bg-slate-900/70 text-slate-100';
  const innerSurface = isLight
    ? 'border-slate-200 bg-slate-50'
    : 'border-slate-800 bg-slate-950/70';
  const mutedText = isLight ? 'text-slate-500' : 'text-slate-400';

  const [projectFilter, setProjectFilter] = useState<string>(activeProjectId);
  const [kindFilter, setKindFilter] = useState<'all' | TaskKind>('all');
  const [search, setSearch] = useState('');
  const [mobileColumn, setMobileColumn] = useState<TaskStatus>('todo');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

const filteredTasks = tasks.filter((t) => {
    if (!t.projectId) return false;

    if (projectFilter !== 'all' && t.projectId !== projectFilter) return false;
    if (kindFilter !== 'all' && t.kind !== kindFilter) return false;

    const q = search.trim().toLowerCase();

    if (q && !`${t.title} ${t.notes}`.toLowerCase().includes(q)) return false;

    return true;
  });

  const renderTaskCard = (task: PlannerTask, colIndex: number) => {
    if (!task.projectId) return null;
    const project = getProjectById(task.projectId);
    const prevCol = colIndex > 0 ? KANBAN_COLUMNS[colIndex - 1] : null;
    const nextCol = colIndex < KANBAN_COLUMNS.length - 1 ? KANBAN_COLUMNS[colIndex + 1] : null;

    return (
      <article
        key={task.id}
        draggable
        onDragStart={() => setDraggedTaskId(task.id)}
        onDragEnd={() => {
          setDraggedTaskId(null);
          setDragOverCol(null);
        }}
        className={`rounded-xl border p-3 transition ${innerSurface} ${
          draggedTaskId === task.id ? 'opacity-50' : 'hover:border-indigo-500/60'
        }`}
      >
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              task.kind === 'study'
                ? 'bg-sky-500/15 text-sky-400'
                : 'bg-emerald-500/15 text-emerald-400'
            }`}
          >
            {task.kind === 'study' ? 'Estudo' : 'Projeto'}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getTrackBadgeClass(project.trackType)}`}>
            {project.code}
          </span>
          <span className={`text-[11px] font-medium ${mutedText}`}>{task.estimate} min</span>
        </div>

        <h4 className="text-sm font-semibold leading-snug">{task.title}</h4>
        {task.notes && <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>{task.notes}</p>}

        <div className="mt-3 flex items-center justify-between border-t border-slate-700/30 pt-2">
          <div className="flex items-center gap-1">
            {prevCol && (
              <button
                type="button"
                onClick={() => onMoveTask(task.id, prevCol.id)}
                title={`Mover para ${prevCol.title}`}
                className={`rounded-lg border px-2 py-1 text-xs transition hover:border-indigo-500 ${cardSurface}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            )}
            {nextCol && (
              <button
                type="button"
                onClick={() => onMoveTask(task.id, nextCol.id)}
                title={`Mover para ${nextCol.title}`}
                className={`rounded-lg border px-2 py-1 text-xs transition hover:border-indigo-500 ${cardSurface}`}
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEditTask(task)}
              aria-label="Editar tarefa"
              className={`rounded-lg p-1.5 hover:text-indigo-400 ${mutedText}`}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteTask(task.id)}
              aria-label="Excluir tarefa"
              className={`rounded-lg p-1.5 hover:text-rose-400 ${mutedText}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-4">
      {/* Faixa dos 6 Projetos na ordem alternada */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-6">
        {PROJECTS.map((project) => {
          const pTasks = tasks.filter((t) => t.projectId === project.id);
          const pDone = pTasks.filter((t) => t.status === 'done').length;
          const pct = pTasks.length ? Math.round((pDone / pTasks.length) * 100) : 0;
          const selected = projectFilter === project.id;
          const isFocus = activeProjectId === project.id;

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                setProjectFilter(project.id);
                onSelectActiveProject(project.id);
              }}
              className={`min-w-[190px] shrink-0 rounded-2xl border p-3 text-left transition lg:min-w-0 ${cardSurface} ${
                selected ? 'border-indigo-500 ring-2 ring-indigo-500/40' : 'hover:border-indigo-500/50'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-1">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getTrackBadgeClass(project.trackType)}`}>
                  {project.order}º • {project.trackType === 'fusion' ? 'Unity+Java' : project.trackType === 'unity' ? 'Unity' : 'Java'}
                </span>
                {isFocus && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                    Foco
                  </span>
                )}
              </div>
              <div className="truncate text-xs font-bold sm:text-sm">
                {project.code}: {project.title}
              </div>
              <div className={`mt-1 text-[11px] ${mutedText}`}>
                {pDone}/{pTasks.length} tarefas ({pct}%)
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-700/30">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Filtros */}
      <div className={`flex flex-wrap items-center gap-2.5 rounded-2xl border p-3.5 ${cardSurface}`}>
        <select
          value={projectFilter}
          onChange={(e) => {
            const val = e.target.value;
            setProjectFilter(val);
            if (val !== 'all') onSelectActiveProject(val);
          }}
          className={`rounded-xl border px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500 sm:text-sm ${innerSurface}`}
        >
          <option value="all">Todos os 6 projetos</option>
          {PROJECTS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.order}º — {p.code}: {p.title}
            </option>
          ))}
        </select>

        <select
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value as 'all' | TaskKind)}
          className={`rounded-xl border px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500 sm:text-sm ${innerSurface}`}
        >
          <option value="all">Estudo + Projeto</option>
          <option value="study">Somente Estudo</option>
          <option value="project">Somente Projeto</option>
        </select>

        <div className={`flex flex-1 items-center gap-2 rounded-xl border px-3 py-2 min-w-[180px] ${innerSurface}`}>
          <Search className={`h-4 w-4 shrink-0 ${mutedText}`} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar tarefa..."
            className="w-full bg-transparent text-xs outline-none sm:text-sm"
          />
        </div>
      </div>

      {/* Mobile: tabs por coluna */}
      <div className="space-y-3 lg:hidden">
        <div className="grid grid-cols-5 gap-1.5">
          {KANBAN_COLUMNS.map((col) => {
            const count = filteredTasks.filter((t) => t.status === col.id).length;
            const active = mobileColumn === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setMobileColumn(col.id)}
                className={`rounded-xl border px-2 py-2 text-center text-xs font-bold transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : cardSurface
                }`}
              >
                {col.short} ({count})
              </button>
            );
          })}
        </div>

        <div className={`space-y-2.5 rounded-2xl border p-3 ${cardSurface}`}>
          {(() => {
            const colIndex = KANBAN_COLUMNS.findIndex((c) => c.id === mobileColumn);
            const colTasks = filteredTasks.filter((t) => t.status === mobileColumn);
            if (colTasks.length === 0) {
              return (
                <div className={`rounded-xl border border-dashed p-6 text-center text-xs ${innerSurface} ${mutedText}`}>
                  Nenhuma tarefa nesta coluna
                </div>
              );
            }
            return colTasks.map((t) => renderTaskCard(t, colIndex));
          })()}
        </div>
      </div>

      {/* Desktop: 4 colunas com drag-and-drop */}
      <div className="hidden gap-3 lg:grid lg:grid-cols-4">
        {KANBAN_COLUMNS.map((col, colIndex) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverCol(col.id);
              }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverCol(null);
                if (draggedTaskId) onMoveTask(draggedTaskId, col.id);
              }}
              className={`flex min-h-[380px] flex-col rounded-2xl border p-3.5 transition ${cardSurface} ${
                dragOverCol === col.id ? 'border-indigo-500 ring-2 ring-indigo-500/40' : ''
              }`}
            >
              <div className="mb-3 flex items-center justify-between border-b border-slate-700/30 pb-2">
                <h3 className="text-sm font-bold">{col.title}</h3>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${innerSurface} ${mutedText}`}>
                  {colTasks.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {colTasks.length === 0 ? (
                  <div className={`rounded-xl border border-dashed p-5 text-center text-xs ${innerSurface} ${mutedText}`}>
                    Arraste ou adicione uma tarefa
                  </div>
                ) : (
                  colTasks.map((t) => renderTaskCard(t, colIndex))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
