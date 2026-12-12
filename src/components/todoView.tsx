
import { useMemo, useState } from 'react';
import {
  Search,
  Pencil,
  Trash2,
  ListTodo,
  BookOpen,
  Code2
} from 'lucide-react';

import { PROJECTS } from '../data/roadmap';
import type { PlannerTask, TaskStatus, ThemeMode } from '../types/planner';
import { getProjectById } from '../utils/format';

interface TodoViewProps {
  theme: ThemeMode;
  tasks: PlannerTask[];
  onMoveTask: (id: string, status: TaskStatus) => void;
  onEditTask: (task: PlannerTask) => void;
  onDeleteTask: (id: string) => void;
}

type TypeFilter = 'all' | 'study' | 'project';
type StatusFilter = 'all' | 'pending' | 'progress' | 'done';

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Pendente',
  studying: 'Estudando',
  doing: 'Em andamento',
  done: 'Concluída'
};

export function TodoView({
  theme,
  tasks,
  onMoveTask,
  onEditTask,
  onDeleteTask
}: TodoViewProps) {
  const isLight = theme === 'light';

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [projectFilter, setProjectFilter] = useState('all');

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const query = search.trim().toLowerCase();

      if (
        query &&
        !`${task.title} ${task.notes}`.toLowerCase().includes(query)
      ) {
        return false;
      }

      if (typeFilter !== 'all' && task.kind !== typeFilter) {
        return false;
      }

      if (projectFilter === 'none' && task.projectId !== null) {
        return false;
      }

      if (
        projectFilter !== 'all' &&
        projectFilter !== 'none' &&
        task.projectId !== projectFilter
      ) {
        return false;
      }

      if (statusFilter === 'pending' && task.status !== 'todo') {
        return false;
      }

      if (
        statusFilter === 'progress' &&
        task.status !== 'studying' &&
        task.status !== 'doing'
      ) {
        return false;
      }

      if (statusFilter === 'done' && task.status !== 'done') {
        return false;
      }

      return true;
    });
  }, [tasks, search, typeFilter, statusFilter, projectFilter]);

  const completedTasks = tasks.filter((task) => task.status === 'done').length;

  const getStatusColor = (status: TaskStatus) => {
    if (status === 'done') {
      return 'bg-emerald-500/15 text-emerald-500';
    }

    if (status === 'studying' || status === 'doing') {
      return 'bg-sky-500/15 text-sky-500';
    }

    return 'bg-amber-500/15 text-amber-500';
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ListTodo className="h-6 w-6 text-indigo-500" />
            <h2 className="text-2xl font-bold">Minhas tarefas</h2>
          </div>
          <p className={`mt-1 text-sm ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            Organize seus estudos, projetos e atividades gerais.
          </p>
        </div>

        <div className={`rounded-xl border px-4 py-3 ${
          isLight ? 'border-slate-200 bg-white' : 'border-slate-800 bg-slate-900'
        }`}>
          <p className="text-xs text-slate-500">Tarefas concluídas</p>
          <p className="text-xl font-bold">
            {completedTasks} <span className="text-sm font-normal text-slate-500">/ {tasks.length}</span>
          </p>
        </div>
      </div>

      <div className={`grid gap-3 rounded-2xl border p-4 sm:grid-cols-2 lg:grid-cols-4 ${
        isLight ? 'border-slate-200 bg-white' : 'border-slate-800 bg-slate-900'
      }`}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar tarefa..."
            className={`w-full rounded-xl border py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 ${
              isLight
                ? 'border-slate-200 bg-slate-50'
                : 'border-slate-700 bg-slate-950'
            }`}
          />
        </div>

        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value as TypeFilter)}
          className={`rounded-xl border px-3 py-2 text-sm ${
            isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-700 bg-slate-950'
          }`}
        >
          <option value="all">Todos os tipos</option>
          <option value="study">Estudo</option>
          <option value="project">Projeto</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          className={`rounded-xl border px-3 py-2 text-sm ${
            isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-700 bg-slate-950'
          }`}
        >
          <option value="all">Todos os status</option>
          <option value="pending">Pendentes</option>
          <option value="progress">Em andamento</option>
          <option value="done">Concluídas</option>
        </select>

        <select
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
          className={`rounded-xl border px-3 py-2 text-sm ${
            isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-700 bg-slate-950'
          }`}
        >
          <option value="all">Todos os projetos</option>
          <option value="none">Sem projeto</option>
          {PROJECTS.map((project) => (
            <option key={project.id} value={project.id}>
              {project.title}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Lista de tarefas</h3>
          <span className="text-xs text-slate-500">
            {filteredTasks.length} resultado(s)
          </span>
        </div>

        {filteredTasks.length === 0 ? (
          <div className={`rounded-2xl border border-dashed p-10 text-center ${
            isLight ? 'border-slate-300' : 'border-slate-700'
          }`}>
            <ListTodo className="mx-auto mb-3 h-8 w-8 text-slate-500" />
            <p className="font-semibold">Nenhuma tarefa encontrada</p>
            <p className="mt-1 text-sm text-slate-500">
              Experimente alterar os filtros ou adicionar uma nova tarefa.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const project = task.projectId
              ? getProjectById(task.projectId)
              : null;

            return (
              <article
                key={task.id}
                className={`rounded-xl border p-4 transition ${
                  isLight
                    ? 'border-slate-200 bg-white'
                    : 'border-slate-800 bg-slate-900'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-md px-2 py-1 text-xs font-semibold ${
                        task.kind === 'study'
                          ? 'bg-violet-500/15 text-violet-500'
                          : 'bg-indigo-500/15 text-indigo-500'
                      }`}>
                        {task.kind === 'study' ? (
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3 w-3" /> Estudo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Code2 className="h-3 w-3" /> Projeto
                          </span>
                        )}
                      </span>

                      {project ? (
                        <span className="text-xs text-slate-500">
                          {project.title}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Sem projeto</span>
                      )}
                    </div>

                    <h4 className={`mt-2 font-semibold ${
                      task.status === 'done' ? 'text-slate-500 line-through' : ''
                    }`}>
                      {task.title}
                    </h4>

                    {task.notes && (
                      <p className="mt-1 text-sm text-slate-500">
                        {task.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={task.status}
                      onChange={(event) =>
                        onMoveTask(task.id, event.target.value as TaskStatus)
                      }
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold ${
                        getStatusColor(task.status)
                      }`}
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      title="Editar tarefa"
                      className="rounded-lg border border-slate-700/40 p-2 text-slate-500 transition hover:text-indigo-500"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Deseja realmente excluir esta tarefa?')) {
                          onDeleteTask(task.id);
                        }
                      }}
                      title="Excluir tarefa"
                      className="rounded-lg border border-slate-700/40 p-2 text-slate-500 transition hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
