-- AUREX conversation storage. Run once in the Supabase SQL editor.
create table if not exists public.aurex_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Yeni sohbet' check (char_length(title) <= 120),
  model text not null default 'default',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.aurex_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.aurex_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (char_length(content) <= 20000),
  created_at timestamptz not null default now()
);
create index if not exists aurex_conversations_user_updated_idx on public.aurex_conversations(user_id, updated_at desc);
create index if not exists aurex_messages_conversation_created_idx on public.aurex_messages(conversation_id, created_at);
alter table public.aurex_conversations enable row level security;
alter table public.aurex_messages enable row level security;
drop policy if exists "Users manage their own AUREX conversations" on public.aurex_conversations;
create policy "Users manage their own AUREX conversations" on public.aurex_conversations for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage their own AUREX messages" on public.aurex_messages;
create policy "Users manage their own AUREX messages" on public.aurex_messages for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.aurex_conversations to authenticated;
grant select, insert, update, delete on public.aurex_messages to authenticated;