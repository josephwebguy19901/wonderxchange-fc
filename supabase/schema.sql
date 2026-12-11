-- =====================================================================
-- WONDERXCHANGE FC — Football Management System V1
-- Phase 1: staff profiles, players, sessions, attendance
--
-- HOW TO USE: Supabase dashboard → SQL Editor → New query →
-- paste this whole file → Run. Safe to run on a fresh project.
-- =====================================================================

-- ---------- Staff profiles (one per login) ----------------------------
-- role is empty until the Technical Director gives access, so a stray
-- account sees nothing.
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  email      text,
  role       text check (role in ('director', 'coach', 'ceo')),
  created_at timestamptz not null default now()
);

-- Create a profile automatically whenever a staff login is created.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', new.email));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- The role of whoever is logged in (null if none).
create function public.my_role()
returns text
language sql
stable
security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---------- Players ----------------------------------------------------
create sequence public.player_code_seq;

create table public.players (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique
                  default ('WX-' || lpad(nextval('public.player_code_seq')::text, 3, '0')),
  full_name       text not null check (length(trim(full_name)) > 1),
  date_of_birth   date,
  position        text,
  preferred_foot  text check (preferred_foot in ('Right', 'Left', 'Both')),
  phone           text,
  email           text,
  joined_on       date not null default current_date,
  status          text not null default 'registered'
                  check (status in ('registered', 'active', 'trial', 'injured', 'inactive')),
  notes           text,
  created_at      timestamptz not null default now()
);

-- ---------- Sessions (training or match) -------------------------------
create table public.sessions (
  id          uuid primary key default gen_random_uuid(),
  date        date not null default current_date,
  start_time  time,
  type        text not null default 'training' check (type in ('training', 'match')),
  notes       text,
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index sessions_date_idx on public.sessions (date desc);

-- ---------- Attendance (one row per player per session) ----------------
create table public.attendance (
  session_id    uuid not null references public.sessions (id) on delete cascade,
  player_id     uuid not null references public.players (id) on delete cascade,
  status        text not null check (status in ('present', 'late', 'absent')),
  arrival_time  time,
  reason        text,
  updated_at    timestamptz not null default now(),
  primary key (session_id, player_id)
);
create index attendance_player_idx on public.attendance (player_id);

-- ---------- Stats per player (calculated, never stored) -----------------
-- Attendance %  = (present + late) / sessions recorded for that player
-- Punctuality % = present on time / (present + late)
create view public.player_stats
with (security_invoker = true) as
select
  p.id as player_id,
  count(a.status)                                         as sessions,
  count(*) filter (where a.status = 'present')            as on_time,
  count(*) filter (where a.status = 'late')               as late,
  count(*) filter (where a.status = 'absent')             as absent,
  case when count(a.status) = 0 then null else
    round(100.0 * count(*) filter (where a.status in ('present', 'late')) / count(a.status))
  end                                                     as attendance_pct,
  case when count(*) filter (where a.status in ('present', 'late')) = 0 then null else
    round(100.0 * count(*) filter (where a.status = 'present')
      / count(*) filter (where a.status in ('present', 'late')))
  end                                                     as punctuality_pct
from public.players p
left join public.attendance a on a.player_id = p.id
group by p.id;

-- ---------- Security (who can see and change what) ---------------------
alter table public.profiles   enable row level security;
alter table public.players    enable row level security;
alter table public.sessions   enable row level security;
alter table public.attendance enable row level security;

-- Profiles: you see your own; the director sees everyone's.
create policy "own profile or director" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.my_role() = 'director');
create policy "director manages profiles" on public.profiles
  for update to authenticated
  using (public.my_role() = 'director');

-- Players: all staff can view; director manages.
create policy "staff view players" on public.players
  for select to authenticated
  using (public.my_role() in ('director', 'coach', 'ceo'));
create policy "director adds players" on public.players
  for insert to authenticated
  with check (public.my_role() = 'director');
create policy "director edits players" on public.players
  for update to authenticated
  using (public.my_role() = 'director');
create policy "director deletes players" on public.players
  for delete to authenticated
  using (public.my_role() = 'director');
-- Public registration form: can only add a new 'registered' player.
create policy "public registration" on public.players
  for insert to anon
  with check (status = 'registered' and notes is null);

-- Sessions: staff view; director and coach record.
create policy "staff view sessions" on public.sessions
  for select to authenticated
  using (public.my_role() in ('director', 'coach', 'ceo'));
create policy "director/coach add sessions" on public.sessions
  for insert to authenticated
  with check (public.my_role() in ('director', 'coach'));
create policy "director/coach edit sessions" on public.sessions
  for update to authenticated
  using (public.my_role() in ('director', 'coach'));
create policy "director deletes sessions" on public.sessions
  for delete to authenticated
  using (public.my_role() = 'director');

-- Attendance: staff view; director and coach record.
create policy "staff view attendance" on public.attendance
  for select to authenticated
  using (public.my_role() in ('director', 'coach', 'ceo'));
create policy "director/coach record attendance" on public.attendance
  for insert to authenticated
  with check (public.my_role() in ('director', 'coach'));
create policy "director/coach update attendance" on public.attendance
  for update to authenticated
  using (public.my_role() in ('director', 'coach'));
create policy "director/coach remove attendance" on public.attendance
  for delete to authenticated
  using (public.my_role() in ('director', 'coach'));

-- Explicit grants (Supabase normally adds these; harmless if repeated).
grant usage on schema public to anon, authenticated;
grant insert on public.players to anon;
grant usage on sequence public.player_code_seq to anon, authenticated;
grant select, insert, update, delete on public.players, public.sessions, public.attendance to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.player_stats to authenticated;

-- Functions: the signup trigger is never called directly; my_role() only by logged-in staff.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.my_role() from public, anon;
grant execute on function public.my_role() to authenticated;
