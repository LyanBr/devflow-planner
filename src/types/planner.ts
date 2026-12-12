export type TrackType = 'unity' | 'java' | 'fusion';

export type TaskKind = 'study' | 'project';
export type TaskStatus = 'todo' | 'studying' | 'doing' | 'done';

export type BlockCategory = 'study' | 'project' | 'chore' | 'rest';
export type TabId = 'today' | 'todo' | 'schedule' | 'kanban' | 'stats';
export type ThemeMode = 'dark' | 'light';

export interface Project {
  id: string;
  order: number;
  code: string;
  title: string;
  track: string;
  trackType: TrackType;
  goal: string;
}

export interface PlannerTask {
  id: string;
  projectId: string | null;
  kind: TaskKind;
  status: TaskStatus;
  estimate: number;
  title: string;
  notes: string;
  position: number;
}

export interface WeeklyBlock {
  id: string;
  dayOfWeek: number; // 0 = Domingo, 1 = Segunda ... 6 = Sábado
  timeLabel: string;
  title: string;
  category: BlockCategory;
  minutes: number;
  done: boolean;
}

export interface FocusLog {
  id: string;
  logDate: string; // YYYY-MM-DD
  category: 'study' | 'project';
  minutes: number;
  projectId: string;
}

export interface UserSettings {
  activeProjectId: string;
  weeklyGoalHours: number;
  theme: ThemeMode;
}

export interface PlannerBackup {
  tasks: PlannerTask[];
  blocks: WeeklyBlock[];
  focusLogs: FocusLog[];
  settings: UserSettings;
}
