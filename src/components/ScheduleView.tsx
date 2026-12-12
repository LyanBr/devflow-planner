import { useState } from 'react';
import { CheckCircle2, Circle, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { WEEK_DAYS } from '../data/roadmap';
import type { ThemeMode, WeeklyBlock } from '../types/planner';
import { formatMinutes, getCategoryMeta } from '../utils/format';

interface ScheduleViewProps {
  theme: ThemeMode;
  blocks: WeeklyBlock[];
  onToggleDone: (blockId: string) => void;
  onEditBlock: (block: WeeklyBlock) => void;
  onDeleteBlock: (blockId: string) => void;
  onAddBlock: (dayOfWeek: number) => void;
  onClearWeekChecks: () => void;
}

export function ScheduleView({
  theme,
  blocks,
  onToggleDone,
  onEditBlock,
  onDeleteBlock,
  onAddBlock,
  onClearWeekChecks
}: ScheduleViewProps) {
  const isLight = theme === 'light';
  const cardSurface = isLight
    ? 'border-slate-200 bg-white text-slate-900 shadow-sm'
    : 'border-slate-800 bg-slate-900/70 text-slate-100';
  const innerSurface = isLight
    ? 'border-slate-200 bg-slate-50'
    : 'border-slate-800 bg-slate-950/60';
  const mutedText = isLight ? 'text-slate-500' : 'text-slate-400';

  const todayDow = new Date().getDay();
  const [mobileDay, setMobileDay] = useState<number>(todayDow);

  const studyMin = blocks
    .filter((b) => b.category === 'study')
    .reduce((acc, b) => acc + b.minutes, 0);
  const projectMin = blocks
    .filter((b) => b.category === 'project')
    .reduce((acc, b) => acc + b.minutes, 0);
  const choreMin = blocks
    .filter((b) => b.category === 'chore')
    .reduce((acc, b) => acc + b.minutes, 0);

  const renderDayColumn = (day: { id: number; name: string; short: string }) => {
    const dayBlocks = blocks.filter((b) => b.dayOfWeek === day.id);
    const devMin = dayBlocks
      .filter((b) => b.category === 'study' || b.category === 'project')
      .reduce((acc, b) => acc + b.minutes, 0);
    const isToday = day.id === todayDow;

    return (
      <div
        key={day.id}
        className={`flex flex-col rounded-2xl border p-3.5 ${cardSurface} ${
          isToday ? 'ring-2 ring-indigo-500/60' : ''
        }`}
      >
        <div className="mb-3 flex items-center justify-between border-b border-slate-700/30 pb-2">
          <div>
            <span className="text-sm font-bold">{day.name}</span>
            {isToday && (
              <span className="ml-1.5 rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-400">
                Hoje
              </span>
            )}
          </div>
          <span className={`text-xs font-semibold ${mutedText}`}>
            {devMin > 0 ? `${formatMinutes(devMin)} dev` : 'Livre'}
          </span>
        </div>

        <div className="flex-1 space-y-2">
          {dayBlocks.length === 0 ? (
            <div className={`rounded-xl border border-dashed p-4 text-center text-xs ${innerSurface} ${mutedText}`}>
              Sem blocos cadastrados
            </div>
          ) : (
            dayBlocks.map((block) => {
              const meta = getCategoryMeta(block.category);
              return (
                <div
                  key={block.id}
                  className={`rounded-xl border border-l-4 p-2.5 transition ${innerSurface} ${meta.borderClass} ${
                    block.done ? 'opacity-60' : ''
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-1">
                    <span className={`text-[11px] font-medium ${mutedText}`}>
                      {block.timeLabel} • {formatMinutes(block.minutes)}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                  </div>

                  <div className={`mb-2 text-xs font-semibold sm:text-sm ${block.done ? 'line-through' : ''}`}>
                    {block.title}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleDone(block.id)}
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        block.done ? 'text-emerald-400' : mutedText
                      }`}
                    >
                      {block.done ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                      {block.done ? 'Feito' : 'Marcar'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditBlock(block)}
                        aria-label="Editar bloco"
                        className={`rounded-lg p-1 hover:text-indigo-400 ${mutedText}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBlock(block.id)}
                        aria-label="Excluir bloco"
                        className={`rounded-lg p-1 hover:text-rose-400 ${mutedText}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={() => onAddBlock(day.id)}
          className={`mt-3 inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-semibold transition hover:border-indigo-500 hover:text-indigo-400 ${innerSurface}`}
        >
          <Plus className="h-3.5 w-3.5" />
          Adicionar em {day.short}
        </button>
      </div>
    );
  };

  const mobileDayObj = WEEK_DAYS.find((d) => d.id === mobileDay) ?? WEEK_DAYS[0];

  return (
    <div className="space-y-4">
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${cardSurface}`}>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-sky-500/15 px-3 py-1 text-sky-400">
            Estudo: {formatMinutes(studyMin)}
          </span>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-400">
            Projeto: {formatMinutes(projectMin)}
          </span>
          <span className="rounded-full bg-amber-500/15 px-3 py-1 text-amber-400">
            Afazeres: {formatMinutes(choreMin)}
          </span>
          <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-indigo-400">
            Total Dev: {formatMinutes(studyMin + projectMin)}
          </span>
        </div>

        <button
          type="button"
          onClick={onClearWeekChecks}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition hover:border-indigo-500 ${innerSurface}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Nova Semana (limpar checks)
        </button>
      </div>

      {/* Mobile: seletor de dias por toque */}
      <div className="space-y-3 lg:hidden">
        <div className="grid grid-cols-7 gap-1.5">
          {WEEK_DAYS.map((day) => {
            const active = mobileDay === day.id;
            const isToday = day.id === todayDow;
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => setMobileDay(day.id)}
                className={`relative rounded-xl border py-2 text-center text-xs font-bold transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : isLight
                      ? 'border-slate-200 bg-white text-slate-700'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                }`}
              >
                {day.short}
                {isToday && (
                  <span className="mx-auto mt-1 block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                )}
              </button>
            );
          })}
        </div>

        {renderDayColumn(mobileDayObj)}
      </div>

      {/* Desktop: grade completa de 7 dias */}
      <div className="hidden gap-3 lg:grid lg:grid-cols-7">
        {WEEK_DAYS.map((day) => renderDayColumn(day))}
      </div>
    </div>
  );
}
