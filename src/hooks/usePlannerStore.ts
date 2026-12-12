import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  DEFAULT_SETTINGS,
  createDefaultBlocks,
  createDefaultFocusLogs,
  createDefaultTasks
} from '../data/roadmap';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  FocusLog,
  PlannerBackup,
  PlannerTask,
  TaskStatus,
  UserSettings,
  WeeklyBlock
} from '../types/planner';
import { createId, getLocalIsoDate } from '../utils/format';

const LOCAL_STORAGE_KEY = 'devflow_planner_local_v1';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

interface TaskRow {
  id: string;
  project_id: string | null;
  kind: 'study' | 'project';
  status: TaskStatus;
  estimate: number;
  title: string;
  notes: string;
  position: number;
}

interface BlockRow {
  id: string;
  day_of_week: number;
  time_label: string;
  title: string;
  category: 'study' | 'project' | 'chore' | 'rest';
  minutes: number;
  done: boolean;
}

interface FocusRow {
  id: string;
  log_date: string;
  category: 'study' | 'project';
  minutes: number;
  project_id: string;
}

interface SettingsRow {
  active_project_id: string;
  weekly_goal_hours: number;
  theme: 'dark' | 'light';
}

function loadLocalData(): PlannerBackup {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return {
        tasks: createDefaultTasks(),
        blocks: createDefaultBlocks(),
        focusLogs: createDefaultFocusLogs(),
        settings: { ...DEFAULT_SETTINGS }
      };
    }
    const parsed = JSON.parse(raw) as Partial<PlannerBackup>;
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : createDefaultTasks(),
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : createDefaultBlocks(),
      focusLogs: Array.isArray(parsed.focusLogs) ? parsed.focusLogs : [],
      settings: parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : { ...DEFAULT_SETTINGS }
    };
  } catch {
    return {
      tasks: createDefaultTasks(),
      blocks: createDefaultBlocks(),
      focusLogs: createDefaultFocusLogs(),
      settings: { ...DEFAULT_SETTINGS }
    };
  }
}

function saveLocalData(data: PlannerBackup) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function mapTaskRow(row: TaskRow): PlannerTask {
  return {
    id: row.id,
    projectId: row.project_id,
    kind: row.kind,
    status: row.status,
    estimate: row.estimate,
    title: row.title,
    notes: row.notes,
    position: row.position
  };
}

function mapBlockRow(row: BlockRow): WeeklyBlock {
  return {
    id: row.id,
    dayOfWeek: row.day_of_week,
    timeLabel: row.time_label,
    title: row.title,
    category: row.category,
    minutes: row.minutes,
    done: row.done
  };
}

function mapFocusRow(row: FocusRow): FocusLog {
  return {
    id: row.id,
    logDate: row.log_date,
    category: row.category,
    minutes: row.minutes,
    projectId: row.project_id
  };
}

export function usePlannerStore() {
  const initialLocal = useRef(loadLocalData());

  const [tasks, setTasks] = useState<PlannerTask[]>(initialLocal.current.tasks);
  const [blocks, setBlocks] = useState<WeeklyBlock[]>(initialLocal.current.blocks);
  const [focusLogs, setFocusLogs] = useState<FocusLog[]>(initialLocal.current.focusLogs);
  const [settings, setSettings] = useState<UserSettings>(initialLocal.current.settings);

  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);

  // Persist locally whenever in local mode (and also cache locally for offline safety)
  useEffect(() => {
    saveLocalData({ tasks, blocks, focusLogs, settings });
  }, [tasks, blocks, focusLogs, settings]);

  // Apply light/dark body class
  useEffect(() => {
    document.body.classList.toggle('theme-light', settings.theme === 'light');
  }, [settings.theme]);

  const fetchCloudData = useCallback(async (currentUser: User) => {
    if (!supabase) return;
    setSyncStatus('syncing');
    setSyncError(null);

    try {
      const [tasksRes, blocksRes, logsRes, settingsRes] = await Promise.all([
        supabase
          .from('planner_tasks')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('position', { ascending: true }),
        supabase.from('weekly_blocks').select('*').eq('user_id', currentUser.id),
        supabase
          .from('focus_logs')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('log_date', { ascending: false }),
        supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', currentUser.id)
          .maybeSingle()
      ]);

      if (tasksRes.error) throw tasksRes.error;
      if (blocksRes.error) throw blocksRes.error;
      if (logsRes.error) throw logsRes.error;
      if (settingsRes.error) throw settingsRes.error;

      const cloudTasks = (tasksRes.data as TaskRow[]).map(mapTaskRow);
      const cloudBlocks = (blocksRes.data as BlockRow[]).map(mapBlockRow);
      const cloudLogs = (logsRes.data as FocusRow[]).map(mapFocusRow);

      // First-time cloud user: seed with current local data (or defaults)
      if (cloudTasks.length === 0 && cloudBlocks.length === 0 && !settingsRes.data) {
        const snapshot = loadLocalData();
        await Promise.all([
          supabase.from('planner_tasks').upsert(
            snapshot.tasks.map((t, index) => ({
              id: t.id,
              user_id: currentUser.id,
              project_id: t.projectId,
              kind: t.kind,
              status: t.status,
              estimate: t.estimate,
              title: t.title,
              notes: t.notes,
              position: index
            }))
          ),
          supabase.from('weekly_blocks').upsert(
            snapshot.blocks.map((b) => ({
              id: b.id,
              user_id: currentUser.id,
              day_of_week: b.dayOfWeek,
              time_label: b.timeLabel,
              title: b.title,
              category: b.category,
              minutes: b.minutes,
              done: b.done
            }))
          ),
          supabase.from('user_settings').upsert({
            user_id: currentUser.id,
            active_project_id: snapshot.settings.activeProjectId,
            weekly_goal_hours: snapshot.settings.weeklyGoalHours,
            theme: snapshot.settings.theme
          })
        ]);

        if (snapshot.focusLogs.length > 0) {
          await supabase.from('focus_logs').upsert(
            snapshot.focusLogs.map((l) => ({
              id: l.id,
              user_id: currentUser.id,
              log_date: l.logDate,
              category: l.category,
              minutes: l.minutes,
              project_id: l.projectId
            }))
          );
        }
      } else {
        setTasks(cloudTasks);
        setBlocks(cloudBlocks);
        setFocusLogs(cloudLogs);
        if (settingsRes.data) {
          const row = settingsRes.data as SettingsRow;
          setSettings({
            activeProjectId: row.active_project_id,
            weeklyGoalHours: Number(row.weekly_goal_hours),
            theme: row.theme
          });
        }
      }

      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err instanceof Error ? err.message : 'Erro ao sincronizar com Supabase');
    }
  }, []);

  // Auth listener + Realtime subscription
  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setSyncStatus('local');
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        void fetchCloudData(sessionUser);
      } else {
        setSyncStatus('local');
      }
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        void fetchCloudData(nextUser);
      } else {
        setSyncStatus('local');
      }
    });

    return () => {
      mounted = false;
      authSub.subscription.unsubscribe();
    };
  }, [fetchCloudData]);

  useEffect(() => {
    if (!supabase || !user) return;

    const channel = supabase
      .channel(`devflow-sync-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'planner_tasks', filter: `user_id=eq.${user.id}` },
        () => {
          void fetchCloudData(user);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'weekly_blocks', filter: `user_id=eq.${user.id}` },
        () => {
          void fetchCloudData(user);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'focus_logs', filter: `user_id=eq.${user.id}` },
        () => {
          void fetchCloudData(user);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_settings', filter: `user_id=eq.${user.id}` },
        () => {
          void fetchCloudData(user);
        }
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [user, fetchCloudData]);

  // Task operations
  const upsertTask = useCallback(
    async (taskInput: Omit<PlannerTask, 'id' | 'position'> & { id?: string }) => {
      const id = taskInput.id || createId('t');
      const existingIndex = tasks.findIndex((t) => t.id === id);
      const nextTask: PlannerTask = {
        ...taskInput,
        id,
        position: existingIndex >= 0 ? tasks[existingIndex].position : 0
      };

      setTasks((prev) => {
        if (existingIndex >= 0) {
          return prev.map((t) => (t.id === id ? nextTask : t));
        }
        return [nextTask, ...prev];
      });

      if (supabase && user) {
        setSyncStatus('syncing');
        const { error } = await supabase.from('planner_tasks').upsert({
          id: nextTask.id,
          user_id: user.id,
          project_id: nextTask.projectId,
          kind: nextTask.kind,
          status: nextTask.status,
          estimate: nextTask.estimate,
          title: nextTask.title,
          notes: nextTask.notes,
          position: nextTask.position,
          updated_at: new Date().toISOString()
        });
        setSyncStatus(error ? 'error' : 'synced');
        if (error) setSyncError(error.message);
      }
    },
    [tasks, user]
  );

  const moveTask = useCallback(
    async (taskId: string, nextStatus: TaskStatus) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target || target.status === nextStatus) return;

      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t)));

      if (supabase && user) {
        setSyncStatus('syncing');
        const { error } = await supabase
          .from('planner_tasks')
          .update({ status: nextStatus, updated_at: new Date().toISOString() })
          .eq('user_id', user.id)
          .eq('id', taskId);
        setSyncStatus(error ? 'error' : 'synced');
        if (error) setSyncError(error.message);
      }
    },
    [tasks, user]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));

      if (supabase && user) {
        setSyncStatus('syncing');
        const { error } = await supabase
          .from('planner_tasks')
          .delete()
          .eq('user_id', user.id)
          .eq('id', taskId);
        setSyncStatus(error ? 'error' : 'synced');
        if (error) setSyncError(error.message);
      }
    },
    [user]
  );

  // Weekly block operations
  const upsertBlock = useCallback(
    async (blockInput: Omit<WeeklyBlock, 'id' | 'done'> & { id?: string; done?: boolean }) => {
      const id = blockInput.id || createId('b');
      const existing = blocks.find((b) => b.id === id);
      const nextBlock: WeeklyBlock = {
        ...blockInput,
        id,
        done: blockInput.done ?? existing?.done ?? false
      };

      setBlocks((prev) => {
        if (existing) {
          return prev.map((b) => (b.id === id ? nextBlock : b));
        }
        return [...prev, nextBlock];
      });

      if (supabase && user) {
        setSyncStatus('syncing');
        const { error } = await supabase.from('weekly_blocks').upsert({
          id: nextBlock.id,
          user_id: user.id,
          day_of_week: nextBlock.dayOfWeek,
          time_label: nextBlock.timeLabel,
          title: nextBlock.title,
          category: nextBlock.category,
          minutes: nextBlock.minutes,
          done: nextBlock.done,
          updated_at: new Date().toISOString()
        });
        setSyncStatus(error ? 'error' : 'synced');
        if (error) setSyncError(error.message);
      }
    },
    [blocks, user]
  );

  const toggleBlockDone = useCallback(
    async (blockId: string) => {
      const target = blocks.find((b) => b.id === blockId);
      if (!target) return;
      const nextDone = !target.done;

      setBlocks((prev) => prev.map((b) => (b.id === blockId ? { ...b, done: nextDone } : b)));

      // Ao marcar um bloco de Estudo ou Projeto como feito, registra foco do dia
      if (nextDone && (target.category === 'study' || target.category === 'project')) {
        const logEntry: FocusLog = {
          id: createId('log'),
          logDate: getLocalIsoDate(),
          category: target.category,
          minutes: target.minutes,
          projectId: settings.activeProjectId
        };
        setFocusLogs((prev) => [logEntry, ...prev]);

        if (supabase && user) {
          await supabase.from('focus_logs').insert({
            id: logEntry.id,
            user_id: user.id,
            log_date: logEntry.logDate,
            category: logEntry.category,
            minutes: logEntry.minutes,
            project_id: logEntry.projectId
          });
        }
      }

      if (supabase && user) {
        setSyncStatus('syncing');
        const { error } = await supabase
          .from('weekly_blocks')
          .update({ done: nextDone, updated_at: new Date().toISOString() })
          .eq('user_id', user.id)
          .eq('id', blockId);
        setSyncStatus(error ? 'error' : 'synced');
        if (error) setSyncError(error.message);
      }
    },
    [blocks, settings.activeProjectId, user]
  );

  const deleteBlock = useCallback(
    async (blockId: string) => {
      setBlocks((prev) => prev.filter((b) => b.id !== blockId));

      if (supabase && user) {
        setSyncStatus('syncing');
        const { error } = await supabase
          .from('weekly_blocks')
          .delete()
          .eq('user_id', user.id)
          .eq('id', blockId);
        setSyncStatus(error ? 'error' : 'synced');
        if (error) setSyncError(error.message);
      }
    },
    [user]
  );

  const clearWeekChecks = useCallback(async () => {
    setBlocks((prev) => prev.map((b) => ({ ...b, done: false })));
    if (supabase && user) {
      setSyncStatus('syncing');
      const { error } = await supabase
        .from('weekly_blocks')
        .update({ done: false, updated_at: new Date().toISOString() })
        .eq('user_id', user.id);
      setSyncStatus(error ? 'error' : 'synced');
      if (error) setSyncError(error.message);
    }
  }, [user]);

  const addFocusLog = useCallback(
    async (category: 'study' | 'project', minutes: number) => {
      const entry: FocusLog = {
        id: createId('log'),
        logDate: getLocalIsoDate(),
        category,
        minutes,
        projectId: settings.activeProjectId
      };
      setFocusLogs((prev) => [entry, ...prev]);

      if (supabase && user) {
        setSyncStatus('syncing');
        const { error } = await supabase.from('focus_logs').insert({
          id: entry.id,
          user_id: user.id,
          log_date: entry.logDate,
          category: entry.category,
          minutes: entry.minutes,
          project_id: entry.projectId
        });
        setSyncStatus(error ? 'error' : 'synced');
        if (error) setSyncError(error.message);
      }
    },
    [settings.activeProjectId, user]
  );

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);

      if (supabase && user) {
        setSyncStatus('syncing');
        const { error } = await supabase.from('user_settings').upsert({
          user_id: user.id,
          active_project_id: next.activeProjectId,
          weekly_goal_hours: next.weeklyGoalHours,
          theme: next.theme,
          updated_at: new Date().toISOString()
        });
        setSyncStatus(error ? 'error' : 'synced');
        if (error) setSyncError(error.message);
      }
    },
    [settings, user]
  );

  const importBackup = useCallback(
    async (backup: PlannerBackup) => {
      setTasks(backup.tasks);
      setBlocks(backup.blocks);
      setFocusLogs(backup.focusLogs || []);
      setSettings(backup.settings || DEFAULT_SETTINGS);

      if (supabase && user) {
        setSyncStatus('syncing');
        await Promise.all([
          supabase.from('planner_tasks').delete().eq('user_id', user.id),
          supabase.from('weekly_blocks').delete().eq('user_id', user.id),
          supabase.from('focus_logs').delete().eq('user_id', user.id)
        ]);
        await Promise.all([
          supabase.from('planner_tasks').upsert(
            backup.tasks.map((t, index) => ({
              id: t.id,
              user_id: user.id,
              project_id: t.projectId,
              kind: t.kind,
              status: t.status,
              estimate: t.estimate,
              title: t.title,
              notes: t.notes,
              position: index
            }))
          ),
          supabase.from('weekly_blocks').upsert(
            backup.blocks.map((b) => ({
              id: b.id,
              user_id: user.id,
              day_of_week: b.dayOfWeek,
              time_label: b.timeLabel,
              title: b.title,
              category: b.category,
              minutes: b.minutes,
              done: b.done
            }))
          ),
          supabase.from('user_settings').upsert({
            user_id: user.id,
            active_project_id: (backup.settings || DEFAULT_SETTINGS).activeProjectId,
            weekly_goal_hours: (backup.settings || DEFAULT_SETTINGS).weeklyGoalHours,
            theme: (backup.settings || DEFAULT_SETTINGS).theme
          })
        ]);
        if ((backup.focusLogs || []).length > 0) {
          await supabase.from('focus_logs').upsert(
            backup.focusLogs.map((l) => ({
              id: l.id,
              user_id: user.id,
              log_date: l.logDate,
              category: l.category,
              minutes: l.minutes,
              project_id: l.projectId
            }))
          );
        }
        setSyncStatus('synced');
      }
    },
    [user]
  );

  const resetToDefaults = useCallback(async () => {
    await importBackup({
      tasks: createDefaultTasks(),
      blocks: createDefaultBlocks(),
      focusLogs: [],
      settings: { ...DEFAULT_SETTINGS }
    });
  }, [importBackup]);

  const signInWithPassword = async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase não configurado neste ambiente.' };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signUpWithPassword = async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase não configurado neste ambiente.' };
    const { error } = await supabase.auth.signUp({ email, password });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSyncStatus('local');
  };

  return {
    tasks,
    blocks,
    focusLogs,
    settings,
    user,
    syncStatus,
    syncError,
    isSupabaseConfigured,
    upsertTask,
    moveTask,
    deleteTask,
    upsertBlock,
    toggleBlockDone,
    deleteBlock,
    clearWeekChecks,
    addFocusLog,
    updateSettings,
    importBackup,
    resetToDefaults,
    signInWithPassword,
    signUpWithPassword,
    signOut
  };
}
