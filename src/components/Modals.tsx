import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { KANBAN_COLUMNS, PROJECTS, WEEK_DAYS } from '../data/roadmap';
import type {
  BlockCategory,
  PlannerTask,
  TaskKind,
  TaskStatus,
  ThemeMode,
  WeeklyBlock
} from '../types/planner';

interface TaskModalProps {
  allowProjectSelection: boolean;
  open: boolean;
  theme: ThemeMode;
  initialTask: PlannerTask | null;
  defaultProjectId: string;
  onClose: () => void;
  onSave: (task: Omit<PlannerTask, 'id' | 'position'> & { id?: string }) => void;
}

export function TaskModal({
  open,
  theme,
  initialTask,
  defaultProjectId,
  allowProjectSelection,
  onClose,
  onSave
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState<string | null>(defaultProjectId);
  const [kind, setKind] = useState<TaskKind>('project');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [estimate, setEstimate] = useState(60);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle(initialTask?.title ?? '');
    if (allowProjectSelection) {
  setProjectId(initialTask?.projectId ?? defaultProjectId);
} else {
  setProjectId(null);
}
    setKind(initialTask?.kind ?? 'project');
    setStatus(initialTask?.status ?? 'todo');
    setEstimate(initialTask?.estimate ?? 60);
    setNotes(initialTask?.notes ?? '');
  }, [open, initialTask, defaultProjectId, allowProjectSelection]);

  if (!open) return null;

  const isLight = theme === 'light';
  const modalBg = isLight ? 'bg-white text-slate-900 border-slate-200' : 'bg-slate-900 text-slate-100 border-slate-800';
  const fieldBg = isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
      <div className={`w-full max-w-lg rounded-t-3xl border p-5 shadow-2xl sm:rounded-2xl ${modalBg}`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold sm:text-lg">
            {initialTask ? 'Editar Tarefa' : 'Nova Tarefa'}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-slate-500/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            onSave({
              id: initialTask?.id,
              title: title.trim(),
              projectId: allowProjectSelection ? projectId || null : null,
              kind,
              status,
              estimate: Number(estimate) || 60,
              notes: notes.trim()
            });
            onClose();
          }}
        >
          <div>
            <label className="mb-1 block text-xs font-semibold opacity-75">Título da tarefa</label>
            <input
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Implementar colisão com inimigos 2D"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-indigo-500 ${fieldBg}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {allowProjectSelection && (<div>
              <label className="mb-1 block text-xs font-semibold opacity-75">Projeto</label>
              <select
                value={projectId ?? ''}
                onChange={(e) => setProjectId(e.target.value)}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${fieldBg}`}
              >
                <option value="">Sem projeto</option>
                {PROJECTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code}: {p.title}
                  </option>
                ))}
              </select>
            </div>)}
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-75">Tipo</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as TaskKind)}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${fieldBg}`}
              >
                <option value="study">Estudo (aprender antes)</option>
                <option value="project">Projeto (mão na massa)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-75">Coluna</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${fieldBg}`}
              >
                {KANBAN_COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-75">Estimativa (min)</label>
              <input
                type="number"
                min={15}
                max={600}
                step={15}
                value={estimate}
                onChange={(e) => setEstimate(Number(e.target.value))}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${fieldBg}`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold opacity-75">Notas / Critério de pronto</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Personagem se move, pula e reinicia fase ao cair"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-indigo-500 ${fieldBg}`}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold ${fieldBg}`}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface BlockModalProps {
  open: boolean;
  theme: ThemeMode;
  initialBlock: WeeklyBlock | null;
  defaultDay: number;
  onClose: () => void;
  onSave: (block: Omit<WeeklyBlock, 'id' | 'done'> & { id?: string; done?: boolean }) => void;
}

export function BlockModal({
  open,
  theme,
  initialBlock,
  defaultDay,
  onClose,
  onSave
}: BlockModalProps) {
  const [title, setTitle] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState(defaultDay);
  const [category, setCategory] = useState<BlockCategory>('project');
  const [timeLabel, setTimeLabel] = useState('19:30 - 20:45');
  const [minutes, setMinutes] = useState(75);

  useEffect(() => {
    if (!open) return;
    setTitle(initialBlock?.title ?? '');
    setDayOfWeek(initialBlock?.dayOfWeek ?? defaultDay);
    setCategory(initialBlock?.category ?? 'project');
    setTimeLabel(initialBlock?.timeLabel ?? '19:30 - 20:45');
    setMinutes(initialBlock?.minutes ?? 75);
  }, [open, initialBlock, defaultDay]);

  if (!open) return null;

  const isLight = theme === 'light';
  const modalBg = isLight ? 'bg-white text-slate-900 border-slate-200' : 'bg-slate-900 text-slate-100 border-slate-800';
  const fieldBg = isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
      <div className={`w-full max-w-lg rounded-t-3xl border p-5 shadow-2xl sm:rounded-2xl ${modalBg}`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold sm:text-lg">
            {initialBlock ? 'Editar Bloco Semanal' : 'Novo Bloco Semanal'}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-slate-500/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            onSave({
              id: initialBlock?.id,
              done: initialBlock?.done,
              title: title.trim(),
              dayOfWeek: Number(dayOfWeek),
              category,
              timeLabel: timeLabel.trim() || 'Horário flexível',
              minutes: Number(minutes) || 60
            });
            onClose();
          }}
        >
          <div>
            <label className="mb-1 block text-xs font-semibold opacity-75">Atividade</label>
            <input
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Unity C# - Movimento do jogador"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-indigo-500 ${fieldBg}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-75">Dia da semana</label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${fieldBg}`}
              >
                {WEEK_DAYS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-75">Tipo</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BlockCategory)}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${fieldBg}`}
              >
                <option value="study">Estudo</option>
                <option value="project">Projeto</option>
                <option value="chore">Afazer / Rotina</option>
                <option value="rest">Respiro / Descanso</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-75">Horário</label>
              <input
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                placeholder="Ex.: 19:30 - 20:45"
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${fieldBg}`}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-75">Duração (min)</label>
              <input
                type="number"
                min={15}
                max={480}
                step={15}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${fieldBg}`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold ${fieldBg}`}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
