-- Generic per-user progress store used by Warframe Checklist.
-- kind: prime_part | mastered | subsumed | mod (+ landing_part | note from 0003) ; item_key: stable slug from the WFItems data build.
create table if not exists public.user_progress (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text        not null check (kind in ('prime_part', 'mastered', 'subsumed', 'mod')),
  item_key   text        not null,
  value      integer     not null default 1 check (value > 0),
  meta       jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, item_key)
);

alter table public.user_progress enable row level security;

create policy "progress: select own" on public.user_progress
  for select using (auth.uid() = user_id);
create policy "progress: insert own" on public.user_progress
  for insert with check (auth.uid() = user_id);
create policy "progress: update own" on public.user_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "progress: delete own" on public.user_progress
  for delete using (auth.uid() = user_id);

-- Table privileges for the API role (required on projects without automatic grants).
grant select, insert, update, delete on table public.user_progress to authenticated;
