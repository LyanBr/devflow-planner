-- Execute este script no SQL Editor do seu projeto Supabase (https://supabase.com)
-- Ele cria as tabelas, habilita Row Level Security (RLS) e ativa o Realtime.

create table if not exists public.planner_tasks (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id text not null,
  kind text not null check (kind in ('study', 'project')),
  status text not null check (status in ('todo', 'studying', 'doing', 'done')),
  estimate integer not null default 60,
  title text not null,
  notes text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.weekly_blocks (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  time_label text not null,
  title text not null,
  category text not null check (category in ('study', 'project', 'chore', 'rest')),
  minutes integer not null default 60,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.focus_logs (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  category text not null check (category in ('study', 'project')),
  minutes integer not null check (minutes > 0),
  project_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active_project_id text not null default 'p1',
  weekly_goal_hours numeric not null default 8,
  theme text not null default 'dark',
  updated_at timestamptz not null default now()
);

alter table public.planner_tasks enable row level security;
alter table public.weekly_blocks enable row level security;
alter table public.focus_logs enable row level security;
alter table public.user_settings enable row level security;

create policy "Users manage own tasks"
  on public.planner_tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own blocks"
  on public.weekly_blocks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own focus logs"
  on public.focus_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own settings"
  on public.user_settings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Ativar Realtime para sincronizacao instantanea PC <-> Celular
alter publication supabase_realtime add table public.planner_tasks;
alter publication supabase_realtime add table public.weekly_blocks;
alter publication supabase_realtime add table public.focus_logs;
alter publication supabase_realtime add table public.user_settings;
