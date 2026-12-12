import { PROJECTS } from '../data/roadmap';
import type { BlockCategory, FocusLog, Project, TrackType } from '../types/planner';

export function formatMinutes(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h${String(m).padStart(2, '0')}`;
}

export function getProjectById(id: string): Project {
  return PROJECTS.find((p) => p.id === id) ?? PROJECTS[0];
}

export function getLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function getCategoryMeta(category: BlockCategory): {
  label: string;
  badgeClass: string;
  borderClass: string;
} {
  switch (category) {
    case 'study':
      return {
        label: 'Estudo',
        badgeClass: 'bg-sky-500/15 text-sky-400 border border-sky-500/30',
        borderClass: 'border-l-sky-400'
      };
    case 'project':
      return {
        label: 'Projeto',
        badgeClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        borderClass: 'border-l-emerald-400'
      };
    case 'chore':
      return {
        label: 'Afazer',
        badgeClass: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
        borderClass: 'border-l-amber-400'
      };
    case 'rest':
      return {
        label: 'Respiro',
        badgeClass: 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
        borderClass: 'border-l-purple-400'
      };
  }
}

export function getTrackBadgeClass(trackType: TrackType): string {
  switch (trackType) {
    case 'unity':
      return 'bg-violet-500/15 text-violet-300 border border-violet-500/30';
    case 'java':
      return 'bg-orange-500/15 text-orange-300 border border-orange-500/30';
    case 'fusion':
      return 'bg-teal-500/15 text-teal-300 border border-teal-500/30';
  }
}

/**
 * Calcula quantos dias consecutivos (até hoje ou ontem) possuem registros de foco.
 */
export function calculateStreak(logs: FocusLog[]): number {
  if (logs.length === 0) return 0;
  const activeDates = new Set(logs.map((l) => l.logDate));
  const cursor = new Date();
  const todayIso = getLocalIsoDate(cursor);

  if (!activeDates.has(todayIso)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDates.has(getLocalIsoDate(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeDates.has(getLocalIsoDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Retorna os últimos 7 dias (do mais antigo para hoje) com soma de minutos por categoria.
 */
export function getLast7DaysSeries(logs: FocusLog[]): {
  date: string;
  label: string;
  studyMinutes: number;
  projectMinutes: number;
}[] {
  const shortDayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const result: {
    date: string;
    label: string;
    studyMinutes: number;
    projectMinutes: number;
  }[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const iso = getLocalIsoDate(d);
    const dayLogs = logs.filter((l) => l.logDate === iso);
    result.push({
      date: iso,
      label: offset === 0 ? 'Hoje' : shortDayNames[d.getDay()],
      studyMinutes: dayLogs
        .filter((l) => l.category === 'study')
        .reduce((acc, l) => acc + l.minutes, 0),
      projectMinutes: dayLogs
        .filter((l) => l.category === 'project')
        .reduce((acc, l) => acc + l.minutes, 0)
    });
  }

  return result;
}
