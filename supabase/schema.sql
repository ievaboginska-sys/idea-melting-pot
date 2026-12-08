-- Idea Melting Pot – Phase 1: database schema
-- Run once in Supabase Dashboard -> SQL Editor -> New query -> Run.

-- =========================================================
-- 1. Tables
-- =========================================================

create table public.ideas (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_email text not null default '',
  title        text not null check (char_length(btrim(title)) between 1 and 100),
  description  text not null check (char_length(btrim(description)) between 1 and 2000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index ideas_created_at_idx on public.ideas (created_at desc);

create table public.reactions (
  id         uuid primary key default gen_random_uuid(),
  idea_id    uuid not null references public.ideas (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  emoji      text not null check (emoji in ('fire', 'exploding_head', 'joy', 'bulb')),
  created_at timestamptz not null default now(),
  constraint reactions_one_per_emoji unique (idea_id, user_id, emoji)
);

create index reactions_idea_id_idx on public.reactions (idea_id);

-- =========================================================
-- 2. Triggers: author can't be faked, owner/created_at can't be changed
-- =========================================================

create or replace function public.ideas_before_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.user_id      := auth.uid();
  new.author_email := coalesce(auth.jwt() ->> 'email', '');
  new.created_at   := now();
  new.updated_at   := now();
  return new;
end;
$$;

create trigger ideas_before_insert
before insert on public.ideas
for each row execute function public.ideas_before_insert();

create or replace function public.ideas_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.user_id      := old.user_id;
  new.author_email := old.author_email;
  new.created_at   := old.created_at;
  new.updated_at   := now();
  return new;
end;
$$;

create trigger ideas_before_update
before update on public.ideas
for each row execute function public.ideas_before_update();

-- =========================================================
-- 3. Row Level Security
-- =========================================================

alter table public.ideas     enable row level security;
alter table public.reactions enable row level security;

-- ideas: only logged-in users read full ideas; only owner edits/deletes
create policy "ideas: authenticated can read"
on public.ideas for select
to authenticated
using (true);

create policy "ideas: insert own"
on public.ideas for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "ideas: update own"
on public.ideas for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "ideas: delete own"
on public.ideas for delete
to authenticated
using (user_id = (select auth.uid()));

-- reactions: logged-in users read all; add only as yourself and never on own idea;
-- remove only your own; no update policy -> updates are denied
create policy "reactions: authenticated can read"
on public.reactions for select
to authenticated
using (true);

create policy "reactions: insert own, not on own idea"
on public.reactions for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and not exists (
    select 1 from public.ideas i
    where i.id = idea_id
      and i.user_id = (select auth.uid())
  )
);

create policy "reactions: delete own"
on public.reactions for delete
to authenticated
using (user_id = (select auth.uid()));

-- =========================================================
-- 4. View with reaction counts (feed + leaderboard)
--    security_invoker = true -> RLS of ideas/reactions applies (anon sees nothing)
-- =========================================================

create view public.idea_stats
with (security_invoker = true)
as
select
  i.id,
  i.user_id,
  i.author_email,
  i.title,
  i.description,
  i.created_at,
  i.updated_at,
  count(r.id) filter (where r.emoji = 'fire')::int           as fire_count,
  count(r.id) filter (where r.emoji = 'exploding_head')::int as exploding_head_count,
  count(r.id) filter (where r.emoji = 'joy')::int            as joy_count,
  count(r.id) filter (where r.emoji = 'bulb')::int           as bulb_count
from public.ideas i
left join public.reactions r on r.idea_id = i.id
group by i.id;

-- =========================================================
-- 5. Guest preview: title + first 120 chars, no author, no reactions
--    security definer -> bypasses RLS, but only returns these safe columns
-- =========================================================

create or replace function public.idea_previews()
returns table (id uuid, title text, preview text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select
    i.id,
    i.title,
    case
      when char_length(i.description) > 120 then left(i.description, 120) || '…'
      else i.description
    end as preview,
    i.created_at
  from public.ideas i
  order by i.created_at desc;
$$;

-- =========================================================
-- 6. Privileges (explicit, in case the project doesn't auto-grant)
-- =========================================================

revoke all on public.ideas, public.reactions, public.idea_stats from anon;

grant select, insert, update, delete on public.ideas     to authenticated;
grant select, insert, delete         on public.reactions to authenticated;
grant select                         on public.idea_stats to authenticated;

revoke execute on function public.idea_previews() from public;
grant  execute on function public.idea_previews() to anon, authenticated;
