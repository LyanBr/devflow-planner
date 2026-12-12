import { Award, Flame, Target, TrendingUp } from 'lucide-react';
import { PROJECTS } from '../data/roadmap';
import type { FocusLog, PlannerTask, ThemeMode, UserSettings, WeeklyBlock } from '../types/planner';
import {
  calculateStreak,
  formatMinutes,
  getLast7DaysSeries,
  getTrackBadgeClass
} from '../utils/format';

interface StatsViewProps {
  theme: ThemeMode;
  tasks: PlannerTask[];
  blocks: WeeklyBlock[];
  focusLogs: FocusLog[];
  settings: UserSettings;
  onUpdateGoalHours: (hours: number) => void;
}

export function StatsView({
  theme,
  tasks,
  blocks,
  focusLogs,
  settings,
  onUpdateGoalHours
}: StatsViewProps) {
  const isLight = theme === 'light';
  const cardSurface = isLight
    ? 'border-slate-200 bg-white text-slate-900 shadow-sm'
    : 'border-slate-800 bg-slate-900/70 text-slate-100';
  const innerSurface = isLight
    ? 'border-slate-200 bg-slate-50'
    : 'border-slate-800 bg-slate-950/60';
  const mutedText = isLight ? 'text-slate-500' : 'text-slate-400';

  const streak = calculateStreak(focusLogs);
  const series = getLast7DaysSeries(focusLogs);

  const last7TotalMin = series.reduce(
    (acc, d) => acc + d.studyMinutes + d.projectMinutes,
    0
  );
  const last7StudyMin = series.reduce((acc, d) => acc + d.studyMinutes, 0);
  const last7ProjectMin = series.reduce((acc, d) => acc + d.projectMinutes, 0);

  const plannedStudyMin = blocks
    .filter((b) => b.category === 'study')
    .reduce((acc, b) => acc + b.minutes, 0);
  const plannedProjectMin = blocks
    .filter((b) => b.category === 'project')
    .reduce((acc, b) => acc + b.minutes, 0);
  const plannedChoreMin = blocks
    .filter((b) => b.category === 'chore')
    .reduce((acc, b) => acc + b.minutes, 0);

  const goalMinutes = settings.weeklyGoalHours * 60;
  const goalPct = goalMinutes > 0 ? Math.min(100, Math.round((last7TotalMin / goalMinutes) * 100)) : 0;

  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const overallPct = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;

  const maxBarMinutes = Math.max(
    90,
    ...series.map((d) => d.studyMinutes + d.projectMinutes)
  );

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={`rounded-2xl border p-4 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold uppercase ${mutedText}`}>Sequência</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            {streak} {streak === 1 ? 'dia' : 'dias'}
          </div>
          <div className={`mt-1 text-xs ${mutedText}`}>Consecutivos com foco registrado</div>
        </div>

        <div className={`rounded-2xl border p-4 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold uppercase ${mutedText}`}>Últimos 7 dias</span>
            <TrendingUp className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold">{formatMinutes(last7TotalMin)}</div>
          <div className={`mt-1 text-xs ${mutedText}`}>
            Estudo: {formatMinutes(last7StudyMin)} • Projeto: {formatMinutes(last7ProjectMin)}
          </div>
        </div>

        <div className={`rounded-2xl border p-4 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold uppercase ${mutedText}`}>Meta Semanal</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold">{goalPct}%</span>
            <span className={`text-xs ${mutedText}`}>de {settings.weeklyGoalHours}h</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-700/30">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className={`rounded-2xl border p-4 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold uppercase ${mutedText}`}>6 Projetos</span>
            <Award className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold">{overallPct}%</div>
          <div className={`mt-1 text-xs ${mutedText}`}>
            {doneTasks} de {tasks.length} tarefas concluídas
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Gráfico de Barras dos últimos 7 dias */}
        <section className={`rounded-2xl border p-4 sm:p-5 lg:col-span-7 ${cardSurface}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold">Horas Registradas (Últimos 7 dias)</h3>
              <p className={`text-xs ${mutedText}`}>
                Complete o timer ou marque blocos de Estudo/Projeto como feitos para alimentar o gráfico.
              </p>
            </div>
            <label className={`flex items-center gap-2 text-xs font-semibold ${mutedText}`}>
              Meta (h/sem):
              <input
                type="number"
                min={2}
                max={40}
                value={settings.weeklyGoalHours}
                onChange={(e) => onUpdateGoalHours(Math.max(2, Number(e.target.value) || 8))}
                className={`w-16 rounded-lg border px-2 py-1 text-center font-bold ${innerSurface}`}
              />
            </label>
          </div>

          <div className={`flex h-52 items-end justify-between gap-2 rounded-2xl border p-4 ${innerSurface}`}>
            {series.map((day) => {
              const total = day.studyMinutes + day.projectMinutes;
              const studyHeight = Math.round((day.studyMinutes / maxBarMinutes) * 140);
              const projectHeight = Math.round((day.projectMinutes / maxBarMinutes) * 140);
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className={`text-[10px] font-semibold ${mutedText}`}>
                    {total > 0 ? formatMinutes(total) : ''}
                  </span>
                  <div className="flex w-full max-w-[38px] flex-col justify-end overflow-hidden rounded-t-lg bg-slate-700/20" style={{ height: 140 }}>
                    {projectHeight > 0 && (
                      <div
                        className="w-full bg-emerald-400 transition-all"
                        style={{ height: projectHeight }}
                        title={`Projeto: ${formatMinutes(day.projectMinutes)}`}
                      />
                    )}
                    {studyHeight > 0 && (
                      <div
                        className="w-full bg-sky-400 transition-all"
                        style={{ height: studyHeight }}
                        title={`Estudo: ${formatMinutes(day.studyMinutes)}`}
                      />
                    )}
                  </div>
                  <span className="text-[11px] font-bold">{day.label}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Estudo
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Projeto
            </span>
            <span className={`ml-auto ${mutedText}`}>
              Planejado na grade: {formatMinutes(plannedStudyMin)} estudo • {formatMinutes(plannedProjectMin)} projeto • {formatMinutes(plannedChoreMin)} afazeres
            </span>
          </div>
        </section>

        {/* Progresso dos 6 Projetos */}
        <section className={`rounded-2xl border p-4 sm:p-5 lg:col-span-5 ${cardSurface}`}>
          <h3 className="mb-3 font-bold">Progresso por Projeto</h3>
          <div className="space-y-3">
            {PROJECTS.map((project) => {
              const pTasks = tasks.filter((t) => t.projectId === project.id);
              const pDone = pTasks.filter((t) => t.status === 'done').length;
              const pct = pTasks.length ? Math.round((pDone / pTasks.length) * 100) : 0;
              return (
                <div key={project.id} className={`rounded-xl border p-3 ${innerSurface}`}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold sm:text-sm">
                      {project.order}º • {project.code}: {project.title}
                    </span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${getTrackBadgeClass(project.trackType)}`}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/30">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
