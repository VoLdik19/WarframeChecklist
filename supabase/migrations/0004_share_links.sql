-- Read-only share links: anyone with the link can see your progress (without notes), nobody can change it.
-- One link per user; deleting the row revokes the link, creating a new one gives a new id.
create table if not exists public.share_links (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null unique default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.share_links enable row level security;

create policy "share: select own" on public.share_links
  for select using (auth.uid() = user_id);
create policy "share: insert own" on public.share_links
  for insert with check (auth.uid() = user_id);
create policy "share: delete own" on public.share_links
  for delete using (auth.uid() = user_id);

grant select, insert, delete on table public.share_links to authenticated;
revoke all on table public.share_links from anon;

-- The only way to read someone else's progress: knowing their link id. Notes stay private.
create or replace function public.get_shared_progress(share uuid)
returns table (kind text, item_key text, value integer)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.share_links s where s.id = share) then
    raise exception 'share link not found' using errcode = 'P0002';
  end if;
  return query
    select p.kind, p.item_key, p.value
    from public.user_progress p
    join public.share_links s on s.user_id = p.user_id
    where s.id = share and p.kind <> 'note'
    order by p.kind, p.item_key;
end;
$$;

revoke all on function public.get_shared_progress(uuid) from public;
grant execute on function public.get_shared_progress(uuid) to anon, authenticated;
