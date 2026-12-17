-- Run this migration once in Supabase SQL Editor after deploying the updated app.
alter table public.players
  add column if not exists full_name text,
  add column if not exists country text,
  add column if not exists city text,
  add column if not exists contact_number text,
  add column if not exists tournament_experience text;

-- Keep existing player location data where possible.
update public.players
set country = coalesce(country, nullif(split_part(location, ',', 2), '')),
    city = coalesce(city, nullif(split_part(location, ',', 1), ''))
where location is not null and (country is null or city is null);
