-- Free Fire Esports Hub: Team Dashboard migration

-- Fix roster policy typo from the original schema.
drop policy if exists "Owners manage roster" on public.team_roster;

create policy "Owners manage roster"
on public.team_roster
for all
using (
  exists (
    select 1 from public.teams t
    where t.id = team_roster.team_id
    and t.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.teams t
    where t.id = team_roster.team_id
    and t.owner_id = auth.uid()
  )
);

-- Add fields used by the existing Player Profile Form.
alter table public.players
  add column if not exists photo_url text,
  add column if not exists kd_ratio numeric,
  add column if not exists headshot_rate numeric,
  add column if not exists average_damage numeric,
  add column if not exists average_kills numeric,
  add column if not exists total_matches integer,
  add column if not exists win_rate numeric,
  add column if not exists total_wins integer,
  add column if not exists mvp_count integer,
  add column if not exists highlights jsonb default '[]'::jsonb,
  add column if not exists availability_status text default 'available',
  add column if not exists tryouts_available boolean default false,
  add column if not exists daily_playing_schedule text,
  add column if not exists main_character text,
  add column if not exists favorite_weapon text,
  add column if not exists preferred_map text,
  add column if not exists gaming_style text,
  add column if not exists device_model text,
  add column if not exists device_ram text,
  add column if not exists fps text,
  add column if not exists hud_code text,
  add column if not exists sensitivity_settings text,
  add column if not exists control_setup text,
  add column if not exists verification_proof_url text,
  add column if not exists verification_status text default 'unverified',
  add column if not exists views_count integer default 0;

-- Cards manually created by a team owner.
create table if not exists public.team_player_cards (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  full_name text,
  country text,
  city text,
  contact_number text,
  tournament_experience text,
  in_game_name text not null,
  free_fire_uid text,
  age smallint,
  player_role public.player_role,
  experience_years numeric(4,1) default 0,
  previous_team text,
  playing_time text,
  facebook_url text,
  youtube_url text,
  photo_url text,
  kd_ratio numeric,
  headshot_rate numeric,
  average_damage numeric,
  average_kills numeric,
  total_matches integer,
  win_rate numeric,
  total_wins integer,
  mvp_count integer,
  highlights jsonb default '[]'::jsonb,
  availability_status text default 'available',
  tryouts_available boolean default false,
  daily_playing_schedule text,
  main_character text,
  favorite_weapon text,
  preferred_map text,
  gaming_style text,
  device_model text,
  device_ram text,
  fps text,
  hud_code text,
  sensitivity_settings text,
  control_setup text,
  verification_proof_url text,
  verification_status text default 'unverified',
  views_count integer default 0,
  created_at timestamptz not null default now()
);

alter table public.team_player_cards enable row level security;

drop policy if exists "Team player cards are viewable" on public.team_player_cards;
create policy "Team player cards are viewable"
on public.team_player_cards for select
using (true);

drop policy if exists "Owners manage team player cards" on public.team_player_cards;
create policy "Owners manage team player cards"
on public.team_player_cards for all
using (
  exists (
    select 1 from public.teams t
    where t.id = team_player_cards.team_id
    and t.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.teams t
    where t.id = team_player_cards.team_id
    and t.owner_id = auth.uid()
  )
);
