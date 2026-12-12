import { useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { KanbanView } from './components/KanbanView';
import { BlockModal, TaskModal } from './components/Modals';
import { Navbar } from './components/Navbar';
import { ScheduleView } from './components/ScheduleView';
import { StatsView } from './components/StatsView';
import { TodayView } from './components/TodayView';
import { usePlannerStore } from './hooks/usePlannerStore';
import type { PlannerTask, TabId, WeeklyBlock } from './types/planner';
import { calculateStreak } from './utils/format';
import { TodoView } from './components/TodoView';

export function App() {
  const store = usePlannerStore();

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<PlannerTask | null>(null);

  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<WeeklyBlock | null>(null);
  const [defaultBlockDay, setDefaultBlockDay] = useState<number>(new Date().getDay());

  const [authModalOpen, setAuthModalOpen] = useState(false);

  const streak = calculateStreak(store.focusLogs);
  const isLight = store.settings.theme === 'light';

  return (
    <div
      className={`min-h-screen pb-20 md:pb-8 ${
        isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        theme={store.settings.theme}
        onToggleTheme={() =>
          void store.updateSettings({
            theme: store.settings.theme === 'dark' ? 'light' : 'dark'
          })
        }
        syncStatus={store.syncStatus}
        user={store.user}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onNewTask={() => {
          setEditingTask(null);
          setTaskModalOpen(true);
        }}
        onNewBlock={() => {
          setEditingBlock(null);
          setDefaultBlockDay(new Date().getDay());
          setBlockModalOpen(true);
        }}
      />

      <main className="mx-auto max-w-7xl px-3 py-4 sm:px-4 sm:py-6">
        {activeTab === 'today' && (
          <TodayView
            theme={store.settings.theme}
            activeProjectId={store.settings.activeProjectId}
            blocks={store.blocks}
            tasks={store.tasks}
            streak={streak}
            onToggleBlockDone={(id) => void store.toggleBlockDone(id)}
            onMoveTask={(id, status) => void store.moveTask(id, status)}
            onLogFocus={(cat, min) => void store.addFocusLog(cat, min)}
            onGoToKanban={() => setActiveTab('kanban')}
            onNewBlockForToday={(dow) => {
              setEditingBlock(null);
              setDefaultBlockDay(dow);
              setBlockModalOpen(true);
            }}
          />
        )}
        {activeTab === 'todo' && (
  <TodoView
    theme={store.settings.theme}
    tasks={store.tasks}
    onMoveTask={(id, status) => void store.moveTask(id, status)}
    onEditTask={(task) => {
      setEditingTask(task);
      setTaskModalOpen(true);
    }}
    onDeleteTask={(id) => void store.deleteTask(id)}
  />
)}

        {activeTab === 'schedule' && (
          <ScheduleView
            theme={store.settings.theme}
            blocks={store.blocks}
            onToggleDone={(id) => void store.toggleBlockDone(id)}
            onEditBlock={(block) => {
              setEditingBlock(block);
              setBlockModalOpen(true);
            }}
            onDeleteBlock={(id) => void store.deleteBlock(id)}
            onAddBlock={(dow) => {
              setEditingBlock(null);
              setDefaultBlockDay(dow);
              setBlockModalOpen(true);
            }}
            onClearWeekChecks={() => void store.clearWeekChecks()}
          />
        )}

        {activeTab === 'kanban' && (
          <KanbanView
            theme={store.settings.theme}
            tasks={store.tasks}
            activeProjectId={store.settings.activeProjectId}
            onSelectActiveProject={(id) => void store.updateSettings({ activeProjectId: id })}
            onMoveTask={(id, status) => void store.moveTask(id, status)}
            onEditTask={(task) => {
              setEditingTask(task);
              setTaskModalOpen(true);
            }}
            onDeleteTask={(id) => void store.deleteTask(id)}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            theme={store.settings.theme}
            tasks={store.tasks}
            blocks={store.blocks}
            focusLogs={store.focusLogs}
            settings={store.settings}
            onUpdateGoalHours={(hours) => void store.updateSettings({ weeklyGoalHours: hours })}
          />
        )}
      </main>

      <TaskModal
        allowProjectSelection={activeTab !== 'todo'}
        open={taskModalOpen}
        theme={store.settings.theme}
        initialTask={editingTask}
        defaultProjectId={store.settings.activeProjectId}
        onClose={() => setTaskModalOpen(false)}
        onSave={(task) => void store.upsertTask(task)}
      />

      <BlockModal
        open={blockModalOpen}
        theme={store.settings.theme}
        initialBlock={editingBlock}
        defaultDay={defaultBlockDay}
        onClose={() => setBlockModalOpen(false)}
        onSave={(block) => void store.upsertBlock(block)}
      />

      <AuthModal
        open={authModalOpen}
        theme={store.settings.theme}
        isSupabaseConfigured={store.isSupabaseConfigured}
        user={store.user}
        syncError={store.syncError}
        backupData={{
          tasks: store.tasks,
          blocks: store.blocks,
          focusLogs: store.focusLogs,
          settings: store.settings
        }}
        onClose={() => setAuthModalOpen(false)}
        onSignIn={store.signInWithPassword}
        onSignUp={store.signUpWithPassword}
        onSignOut={store.signOut}
        onImportBackup={store.importBackup}
        onResetDefaults={store.resetToDefaults}
      />
    </div>
  );
}

export default App;
