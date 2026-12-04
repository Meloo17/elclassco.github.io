-- EL CLASSCO ULTIMATE GAME CENTER
-- Supabase SQL Editor'de tek seferde çalıştır.
-- Bu kurulum mevcut games, profiles, chat_messages ve admin tablolarını değiştirmez.

create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Oyuncu' check (char_length(display_name) between 2 and 24),
  avatar_url text check (avatar_url is null or (char_length(avatar_url) <= 500 and avatar_url like 'https://%')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.player_checkins (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  checkin_date date not null default (timezone('utc', now()))::date,
  created_at timestamptz not null default now(),
  unique(user_id, checkin_date)
);
create table if not exists public.player_library (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null,
  game_name text not null check (char_length(game_name) between 1 and 120),
  status text not null default 'wishlist' check (status in ('wishlist','playing','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, game_id)
);
create table if not exists public.game_news (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 3000),
  category text not null default 'DUYURU' check (char_length(category) <= 30),
  link_url text check (link_url is null or link_url like 'https://%'),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists player_library_user_updated_idx on public.player_library(user_id, updated_at desc);
create index if not exists player_checkins_user_date_idx on public.player_checkins(user_id, checkin_date desc);
create index if not exists game_news_published_created_idx on public.game_news(is_published, created_at desc);

alter table public.player_profiles enable row level security;
alter table public.player_checkins enable row level security;
alter table public.player_library enable row level security;
alter table public.game_news enable row level security;

drop policy if exists "Public can read player profiles" on public.player_profiles;
create policy "Public can read player profiles" on public.player_profiles for select using (true);
drop policy if exists "Players can create own profile" on public.player_profiles;
create policy "Players can create own profile" on public.player_profiles for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Players can update own profile" on public.player_profiles;
create policy "Players can update own profile" on public.player_profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Players can read own checkins" on public.player_checkins;
create policy "Players can read own checkins" on public.player_checkins for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Players can read own library" on public.player_library;
create policy "Players can read own library" on public.player_library for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Players can add to own library" on public.player_library;
create policy "Players can add to own library" on public.player_library for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Players can update own library" on public.player_library;
create policy "Players can update own library" on public.player_library for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Players can delete from own library" on public.player_library;
create policy "Players can delete from own library" on public.player_library for delete to authenticated using (auth.uid() = user_id);
drop policy if exists "Public can read published news" on public.game_news;
create policy "Public can read published news" on public.game_news for select using (is_published = true);
-- Haber ekleme/düzenleme yalnızca Supabase SQL Editor veya güvenilir yönetici/service_role tarafından yapılır.

create or replace function public.ec_create_player_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare chosen_name text;
begin
  chosen_name := coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'display_name'),24),''),'Oyuncu');
  if char_length(chosen_name) < 2 then chosen_name := 'Oyuncu'; end if;
  insert into public.player_profiles(user_id,display_name) values(new.id,chosen_name) on conflict(user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists ec_on_auth_user_created on auth.users;
create trigger ec_on_auth_user_created after insert on auth.users for each row execute function public.ec_create_player_profile();
insert into public.player_profiles(user_id,display_name)
select id,coalesce(nullif(left(trim(raw_user_meta_data ->> 'display_name'),24),''),'Oyuncu') from auth.users
on conflict(user_id) do nothing;

create or replace function public.claim_daily_xp()
returns boolean language plpgsql security definer set search_path = ''
as $$
declare inserted_count integer;
begin
  if auth.uid() is null then raise exception 'Günlük XP için giriş yapmalısın.'; end if;
  insert into public.player_checkins(user_id,checkin_date) values(auth.uid(),(timezone('utc',now()))::date)
  on conflict(user_id,checkin_date) do nothing;
  get diagnostics inserted_count = row_count;
  return inserted_count = 1;
end;
$$;
revoke all on function public.claim_daily_xp() from public;
grant execute on function public.claim_daily_xp() to authenticated;

create or replace view public.player_leaderboard as
select p.user_id,p.display_name,p.avatar_url,(25+count(c.id)*10)::bigint as total_xp,count(c.id)::bigint as checkin_count
from public.player_profiles p left join public.player_checkins c on c.user_id=p.user_id
group by p.user_id,p.display_name,p.avatar_url;

grant select on public.player_profiles to anon,authenticated;
grant insert,update on public.player_profiles to authenticated;
grant select,insert,update,delete on public.player_library to authenticated;
grant select on public.game_news to anon,authenticated;
grant select on public.player_leaderboard to anon,authenticated;
grant usage,select on sequence public.player_library_id_seq to authenticated;

-- Örnek haber eklemek için SQL Editor'de:
-- insert into public.game_news(title,body,category,is_published)
-- values ('EL CLASSCO yeni döneme geçiyor','Oyuncu profilleri, XP ve kişisel oyun kütüphanesi yayında.','PLATFORM',true);
