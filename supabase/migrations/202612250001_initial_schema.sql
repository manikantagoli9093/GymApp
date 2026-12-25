-- Pulse Gym Tracker: application schema
-- Run with `supabase db push`. Every row belongs to the authenticated owner.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin new.updated_at = timezone('utc', now()); return new; end;
$$;

create table public.app_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  cycle_start date not null default current_date,
  manual_week smallint check (manual_week between 1 and 8),
  default_rest_seconds smallint not null default 90 check (default_rest_seconds >= 0),
  weight_unit text not null default 'kg' check (weight_unit in ('kg', 'lb')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- This table deliberately has no client RLS policy. Only the Passcode Edge
-- Functions, using the service role, can read or mutate the hashes and limits.
create table public.app_passcodes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  passcode_1_hash text not null,
  passcode_2_hash text not null,
  admin_passcode_hash text not null,
  failed_attempts smallint not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.training_cycles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  start_date date not null,
  weeks_in_cycle smallint not null default 8 check (weeks_in_cycle > 0),
  active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create unique index training_cycles_one_active on public.training_cycles(user_id) where active;

create table public.workout_schedule (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  workout_kind text not null check (workout_kind in ('push','pull','legs','endurance','stamina','yoga','rest')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, day_of_week)
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  canonical_name text not null,
  instructions text,
  reference_image_url text,
  video_url text,
  category text,
  default_sets smallint check (default_sets > 0),
  target text,
  rest_seconds smallint check (rest_seconds >= 0),
  enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index exercises_owner_name on public.exercises(user_id, canonical_name);

create table public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  workout_kind text not null check (workout_kind in ('push','pull','legs','endurance','stamina','yoga','rest')),
  programme_variation text check (programme_variation in ('A','B')),
  estimated_minutes smallint not null default 0,
  description text,
  reminder text,
  active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index workout_templates_owner_kind on public.workout_templates(user_id, workout_kind, programme_variation);

create table public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.workout_templates(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  section text not null check (section in ('warmup','main','cooldown')),
  position smallint not null check (position >= 0),
  sets_override smallint check (sets_override > 0),
  target_override text,
  rest_override_seconds smallint check (rest_override_seconds >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(template_id, section, position)
);

-- `template_snapshot` means later template edits can never rewrite history.
create table public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid references public.workout_templates(id) on delete set null,
  workout_kind text not null,
  programme_variation text check (programme_variation in ('A','B')),
  started_at timestamptz not null,
  completed_at timestamptz not null,
  duration_seconds integer not null check (duration_seconds >= 0),
  template_snapshot jsonb not null,
  running_distance_km numeric(7,2),
  running_duration_seconds integer,
  running_heart_rate smallint,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index workout_sessions_owner_completed on public.workout_sessions(user_id, completed_at desc);
create index workout_sessions_owner_kind on public.workout_sessions(user_id, workout_kind, completed_at desc);

create table public.workout_activity (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id uuid references public.exercises(id) on delete set null,
  exercise_snapshot jsonb not null,
  section text not null check (section in ('warmup','main','cooldown')),
  completed boolean not null default false,
  position smallint not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index workout_activity_session on public.workout_activity(session_id, position);

create table public.exercise_sets (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.workout_activity(id) on delete cascade,
  set_number smallint not null check (set_number > 0),
  weight numeric(8,2),
  repetitions smallint,
  completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(activity_id, set_number)
);

create table public.personal_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id uuid references public.exercises(id) on delete set null,
  record_type text not null check (record_type in ('max_weight','max_volume','best_distance','best_pace')),
  value numeric(12,2) not null,
  session_id uuid references public.workout_sessions(id) on delete set null,
  achieved_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique(user_id, exercise_id, record_type)
);

alter table public.app_settings enable row level security;
alter table public.app_passcodes enable row level security;
alter table public.training_cycles enable row level security;
alter table public.workout_schedule enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_templates enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.workout_activity enable row level security;
alter table public.exercise_sets enable row level security;
alter table public.personal_records enable row level security;

create policy "owner manages settings" on public.app_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner manages cycles" on public.training_cycles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner manages schedule" on public.workout_schedule for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner manages exercises" on public.exercises for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner manages templates" on public.workout_templates for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner manages template exercises" on public.workout_exercises for all using (exists (select 1 from public.workout_templates t where t.id = template_id and t.user_id = auth.uid())) with check (exists (select 1 from public.workout_templates t where t.id = template_id and t.user_id = auth.uid()));
create policy "owner manages sessions" on public.workout_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner manages activities" on public.workout_activity for all using (exists (select 1 from public.workout_sessions s where s.id = session_id and s.user_id = auth.uid())) with check (exists (select 1 from public.workout_sessions s where s.id = session_id and s.user_id = auth.uid()));
create policy "owner manages sets" on public.exercise_sets for all using (exists (select 1 from public.workout_activity a join public.workout_sessions s on s.id = a.session_id where a.id = activity_id and s.user_id = auth.uid())) with check (exists (select 1 from public.workout_activity a join public.workout_sessions s on s.id = a.session_id where a.id = activity_id and s.user_id = auth.uid()));
create policy "owner manages records" on public.personal_records for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create trigger settings_updated before update on public.app_settings for each row execute function public.set_updated_at();
create trigger passcodes_updated before update on public.app_passcodes for each row execute function public.set_updated_at();
create trigger cycles_updated before update on public.training_cycles for each row execute function public.set_updated_at();
create trigger schedule_updated before update on public.workout_schedule for each row execute function public.set_updated_at();
create trigger exercises_updated before update on public.exercises for each row execute function public.set_updated_at();
create trigger templates_updated before update on public.workout_templates for each row execute function public.set_updated_at();
create trigger template_exercises_updated before update on public.workout_exercises for each row execute function public.set_updated_at();
create trigger sessions_updated before update on public.workout_sessions for each row execute function public.set_updated_at();
create trigger activity_updated before update on public.workout_activity for each row execute function public.set_updated_at();
create trigger sets_updated before update on public.exercise_sets for each row execute function public.set_updated_at();
