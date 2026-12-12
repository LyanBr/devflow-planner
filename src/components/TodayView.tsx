import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer
} from 'lucide-react';
import { KANBAN_COLUMNS, WEEK_DAYS } from '../data/roadmap';
import type { PlannerTask, TaskStatus, ThemeMode, WeeklyBlock } from '../types/planner';
import { formatMinutes, getCategoryMeta, getProjectById, getTrackBadgeClass } from '../utils/format';

interface TodayViewProps {
  theme: ThemeMode;
  activeProjectId: string;
  blocks: WeeklyBlock[];
  tasks: PlannerTask[];
  streak: number;
  onToggleBlockDone: (blockId: string) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
  onLogFocus: (category: 'study' | 'project', minutes: number) => void;
  onGoToKanban: () => void;
  onNewBlockForToday: (dayOfWeek: number) => void;
}

const TIMER_PRESETS: { label: string; minutes: number; category: 'study' | 'project' | 'break' }[] = [
  { label: '25m Estudo', minutes: 25, category: 'study' },
  { label: '50m Projeto', minutes: 50, category: 'project' },
  { label: '10m Pausa', minutes: 10, category: 'break' }
];

function playFinishChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      void ctx.close();
    }, 350);
  } catch {
    // Audio may be blocked on mobile without prior gesture
  }
}

export function TodayView({
  theme,
  activeProjectId,
  blocks,
  tasks,
  streak,
  onToggleBlockDone,
  onMoveTask,
  onLogFocus,
  onGoToKanban,
  onNewBlockForToday
}: TodayViewProps) {
  const isLight = theme === 'light';
  const cardSurface = isLight
    ? 'border-slate-200 bg-white text-slate-900 shadow-sm'
    : 'border-slate-800 bg-slate-900/70 text-slate-100';
  const innerSurface = isLight
    ? 'border-slate-200 bg-slate-50'
    : 'border-slate-800 bg-slate-950/60';
  const mutedText = isLight ? 'text-slate-500' : 'text-slate-400';

  const todayDow = new Date().getDay();
  const todayObj = WEEK_DAYS.find((d) => d.id === todayDow) ?? WEEK_DAYS[0];
  const todayBlocks = blocks.filter((b) => b.dayOfWeek === todayDow);
  const doneBlocksCount = todayBlocks.filter((b) => b.done).length;

  const activeProject = getProjectById(activeProjectId);
  const projectTasks = tasks.filter((t) => t.projectId === activeProject.id);
  const completedProjectTasks = projectTasks.filter((t) => t.status === 'done').length;
  const nextTasks = projectTasks.filter((t) => t.status !== 'done').slice(0, 4);

  const [presetIndex, setPresetIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TIMER_PRESETS[0].minutes * 60);
  const [running, setRunning] = useState(false);
  const [sessionSavedMsg, setSessionSavedMsg] = useState<string | null>(null);

  const currentPreset = TIMER_PRESETS[presetIndex];

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setRunning(false);
          playFinishChime();
          if (currentPreset.category !== 'break') {
            onLogFocus(currentPreset.category, currentPreset.minutes);
            setSessionSavedMsg(
              `+${currentPreset.minutes} min de ${currentPreset.category === 'study' ? 'Estudo' : 'Projeto'} registrados!`
            );
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, currentPreset, onLogFocus]);

  const selectPreset = (idx: number) => {
    setRunning(false);
    setSessionSavedMsg(null);
    setPresetIndex(idx);
    setSecondsLeft(TIMER_PRESETS[idx].minutes * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-4">
      {/* Banner Projeto em Foco */}
      <div className={`rounded-2xl border p-4 sm:p-5 ${cardSurface}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-bold text-indigo-400">
                Foco Atual • {activeProject.order}º da fila
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getTrackBadgeClass(activeProject.trackType)}`}>
                {activeProject.track}
              </span>
              {streak > 0 && (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-400">
                  {streak} {streak === 1 ? 'dia seguido' : 'dias seguidos'}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold sm:text-xl">
              {activeProject.code}: {activeProject.title}
            </h2>
            <p className={`text-xs sm:text-sm ${mutedText}`}>{activeProject.goal}</p>
          </div>
          <button
            type="button"
            onClick={onGoToKanban}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-400 transition hover:bg-indigo-500/20"
          >
            Ver Kanban ({completedProjectTasks}/{projectTasks.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Timer Pomodoro */}
        <section className={`rounded-2xl border p-4 sm:p-5 lg:col-span-5 ${cardSurface}`}>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-indigo-400" />
              <h3 className="font-bold">Sessão de Foco</h3>
            </div>
            <span className={`text-xs font-medium ${mutedText}`}>{currentPreset.label}</span>
          </div>

          <div className={`mb-4 rounded-2xl border py-5 text-center ${innerSurface}`}>
            <div className="font-mono text-5xl font-extrabold tracking-wider tabular-nums">
              {mins}:{secs}
            </div>
          </div>

          <div className="mb-4 grid grid-cols-3 gap-2">
            {TIMER_PRESETS.map((preset, idx) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => selectPreset(idx)}
                className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                  presetIndex === idx
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : isLight
                      ? 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? 'Pausar' : 'Iniciar'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(currentPreset.minutes * 60);
                setSessionSavedMsg(null);
              }}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2.5 text-sm font-semibold ${innerSurface}`}
            >
              <RotateCcw className="h-4 w-4" />
              Zerar
            </button>
            {currentPreset.category !== 'break' && (
              <button
                type="button"
                onClick={() => {
                  onLogFocus(currentPreset.category as 'study' | 'project', currentPreset.minutes);
                  setSessionSavedMsg(
                    `+${currentPreset.minutes} min de ${currentPreset.category === 'study' ? 'Estudo' : 'Projeto'} salvos!`
                  );
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Concluir agora e registrar nas métricas
              </button>
            )}
          </div>

          {sessionSavedMsg && (
            <p className="mt-3 rounded-xl bg-emerald-500/15 px-3 py-2 text-center text-xs font-semibold text-emerald-400">
              {sessionSavedMsg}
            </p>
          )}
        </section>

        {/* Blocos de Hoje + Próximas Tarefas */}
        <section className="space-y-4 lg:col-span-7">
          <div className={`rounded-2xl border p-4 sm:p-5 ${cardSurface}`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="font-bold">Hoje ({todayObj.name})</h3>
                <p className={`text-xs ${mutedText}`}>
                  {doneBlocksCount} de {todayBlocks.length} blocos concluídos
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNewBlockForToday(todayDow)}
                className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-400"
              >
                + Bloco hoje
              </button>
            </div>

            {todayBlocks.length === 0 ? (
              <div className={`rounded-xl border border-dashed p-5 text-center text-sm ${innerSurface} ${mutedText}`}>
                Nenhum bloco planejado para hoje. Adicione seus estudos ou afazeres!
              </div>
            ) : (
              <div className="space-y-2.5">
                {todayBlocks.map((block) => {
                  const meta = getCategoryMeta(block.category);
                  return (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => onToggleBlockDone(block.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border border-l-4 p-3 text-left transition ${innerSurface} ${meta.borderClass} ${
                        block.done ? 'opacity-60' : 'hover:border-indigo-500/50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {block.done ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                        ) : (
                          <Circle className={`h-5 w-5 shrink-0 ${mutedText}`} />
                        )}
                        <div className="min-w-0">
                          <div className={`truncate text-sm font-semibold ${block.done ? 'line-through' : ''}`}>
                            {block.title}
                          </div>
                          <div className={`text-xs ${mutedText}`}>
                            {block.timeLabel} • {formatMinutes(block.minutes)}
                          </div>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className={`rounded-2xl border p-4 sm:p-5 ${cardSurface}`}>
            <h3 className="mb-3 font-bold">Próximas Micro-Tarefas ({activeProject.code})</h3>
            {nextTasks.length === 0 ? (
              <div className={`rounded-xl border border-dashed p-5 text-center text-sm ${innerSurface} ${mutedText}`}>
                Todas as tarefas deste projeto estão concluídas! Troque o projeto ativo na aba Kanban.
              </div>
            ) : (
              <div className="space-y-2.5">
                {nextTasks.map((task) => {
                  const statusIdx = KANBAN_COLUMNS.findIndex((c) => c.id === task.status);
                  const nextStatus =
                    statusIdx >= 0 && statusIdx < KANBAN_COLUMNS.length - 1
                      ? KANBAN_COLUMNS[statusIdx + 1]
                      : null;

                  return (
                    <div
                      key={task.id}
                      className={`flex flex-col justify-between gap-2 rounded-xl border p-3 sm:flex-row sm:items-center ${innerSurface}`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              task.kind === 'study'
                                ? 'bg-sky-500/15 text-sky-400'
                                : 'bg-emerald-500/15 text-emerald-400'
                            }`}
                          >
                            {task.kind === 'study' ? 'Estudo' : 'Projeto'}
                          </span>
                          <span className={`text-xs ${mutedText}`}>
                            {KANBAN_COLUMNS[statusIdx]?.title} • {task.estimate} min
                          </span>
                        </div>
                        <div className="text-sm font-semibold">{task.title}</div>
                      </div>

                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => onMoveTask(task.id, nextStatus.id)}
                          className="shrink-0 rounded-xl bg-indigo-600/15 px-3 py-1.5 text-xs font-semibold text-indigo-400 transition hover:bg-indigo-600 hover:text-white"
                        >
                          Mover p/ {nextStatus.short} →
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
