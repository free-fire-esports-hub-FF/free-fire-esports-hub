-- Free Fire Esports Hub database foundation
create extension if not exists pgcrypto;

create type public.account_type as enum ('player','team_owner','admin');
create type public.application_status as enum ('pending','accepted','rejected','cancelled');
create type public.player_role as enum ('rusher','sniper','support','igl','assaulter','flex');
create type public.recruitment_status as enum ('open','closed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  account_type public.account_type not null default 'player',
  display_name text not null,
  avatar_url text,
  country text,
  city text,
  bio text,
  is_verified boolean not null default false,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.players (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  full_name text,
  country text,
  city text,
  contact_number text,
  tournament_experience text,
  in_game_name text not null,
  free_fire_uid text unique,
  age smallint check (age between 13 and 99),
  player_role public.player_role,
  experience_years numeric(4,1) default 0,
  previous_team text,
  current_team_id uuid,
  playing_time text,
  contact_method text,
  facebook_url text,
  youtube_url text,
  availability text default 'available',
  competitive_experience text,
  location text,
  created_at timestamptz not null default now()
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  team_name text not null,
  team_tag text not null unique,
  logo_url text,
  captain_name text,
  country text,
  region text,
  division text,
  team_level text,
  established_date date,
  description text,
  facebook_url text,
  youtube_url text,
  contact_method text,
  recruitment_status public.recruitment_status not null default 'open',
  competitive_type text default 'competitive',
  tournament_experience text,
  created_at timestamptz not null default now()
);

alter table public.players add constraint players_current_team_fk
  foreign key (current_team_id) references public.teams(id) on delete set null;

create table public.team_roster (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  roster_role public.player_role,
  joined_at timestamptz not null default now(),
  unique(team_id, player_id)
);

create table public.recruitment_posts (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  required_role public.player_role not null,
  required_players int not null default 1 check (required_players > 0),
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  message text not null,
  status public.application_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(player_id, team_id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  message text,
  status public.application_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique(team_id, player_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  type text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  rules text,
  status text not null default 'upcoming' check (status in ('upcoming','live','completed')),
  prize_pool text,
  registration_deadline timestamptz,
  starts_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.tournament_entries (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  status text not null default 'pending',
  unique(tournament_id, team_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_profile_id uuid references public.profiles(id) on delete cascade,
  reported_team_id uuid references public.teams(id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  check (reported_profile_id is not null or reported_team_id is not null)
);

-- Enable RLS on all user-facing tables.
alter table public.profiles enable row level security;
alter table public.players enable row level security;
alter table public.teams enable row level security;
alter table public.team_roster enable row level security;
alter table public.recruitment_posts enable row level security;
alter table public.applications enable row level security;
alter table public.invitations enable row level security;
alter table public.notifications enable row level security;
alter table public.tournaments enable row level security;
alter table public.tournament_entries enable row level security;
alter table public.reports enable row level security;

-- Public profiles can be discovered; users can update only their own profile.
create policy "Profiles are viewable" on public.profiles for select using (is_suspended = false);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Players are viewable" on public.players for select using (true);
create policy "Players manage own card" on public.players for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Teams are viewable" on public.teams for select using (true);
create policy "Owners manage teams" on public.teams for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Roster viewable" on public.team_roster for select using (true);
create policy "Owners manage roster" on public.team_roster for all
using (exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()))
with check (exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()));

create policy "Active recruitment visible" on public.recruitment_posts for select using (is_active = true);
create policy "Team owners manage recruitment" on public.recruitment_posts for all
using (exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()))
with check (exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()));

create policy "Applicants and owners view applications" on public.applications for select
using (exists(select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
or exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()));
create policy "Players create applications" on public.applications for insert
with check (exists(select 1 from public.players p where p.id = player_id and p.user_id = auth.uid()));
create policy "Owners update applications" on public.applications for update
using (exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()))
with check (exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()));

create policy "Invite parties view invitations" on public.invitations for select
using (exists(select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
or exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()));
create policy "Owners create invitations" on public.invitations for insert
with check (exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()));
create policy "Invite parties update invitations" on public.invitations for update
using (exists(select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
or exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()));

create policy "Users view own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users update own notifications" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Tournaments are public" on public.tournaments for select using (true);
create policy "Tournament entries are public" on public.tournament_entries for select using (true);
create policy "Team owners register teams" on public.tournament_entries for insert
with check (exists(select 1 from public.teams t where t.id = team_id and t.owner_id = auth.uid()));

create policy "Users create reports" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Users view own reports" on public.reports for select using (auth.uid() = reporter_id);

-- Automatically create a profile row after signup.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, account_type)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'New Player'),
          case when new.raw_user_meta_data->>'account_type' = 'team_owner' then 'team_owner'::public.account_type else 'player'::public.account_type end);
  return new;
end; $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
