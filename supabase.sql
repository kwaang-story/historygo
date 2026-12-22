begin;
create table public.historygo_progress (
 id uuid primary key references auth.users(id) on delete cascade,
 version bigint not null check (version > 0),
 payload jsonb not null
);
alter table public.historygo_progress enable row level security;
revoke all on public.historygo_progress from public, anon, authenticated;
grant select,insert,update on public.historygo_progress to authenticated;
create policy own_progress on public.historygo_progress for all to authenticated
 using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
commit;
