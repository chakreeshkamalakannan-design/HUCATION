create table public.visions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  dream text not null check (char_length(dream) between 1 and 1000),
  interests text not null default '' check (char_length(interests) <= 500),
  learning text not null default '' check (char_length(learning) <= 500),
  visibility text not null default 'private' check (visibility in ('private','members'))
);
alter table public.visions enable row level security;
revoke all on public.visions from anon;
grant select, insert, update, delete on public.visions to authenticated;

create policy "read own or shared" on public.visions for select to authenticated
  using (user_id = (select auth.uid()) or visibility = 'members');
create policy "insert own" on public.visions for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "update own" on public.visions for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete own" on public.visions for delete to authenticated
  using (user_id = (select auth.uid()));
