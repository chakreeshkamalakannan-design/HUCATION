create schema if not exists private;
create table public.blocks (
  blocker uuid references auth.users on delete cascade, blocked uuid references auth.users on delete cascade,
  primary key (blocker, blocked), check (blocker <> blocked));
create function private.is_blocked(a uuid, b uuid) returns boolean language sql security definer stable set search_path = '' as
$$ select exists(select 1 from public.blocks where (blocker=a and blocked=b) or (blocker=b and blocked=a)) $$;
grant usage on schema private to authenticated;
grant execute on function private.is_blocked to authenticated;

create table public.connections (
  requester uuid references public.visions on delete cascade, addressee uuid references public.visions on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  primary key (requester, addressee), check (requester <> addressee));
create unique index one_per_pair on public.connections (least(requester,addressee), greatest(requester,addressee));
create table public.messages (
  id bigint generated always as identity primary key,
  sender uuid not null references auth.users on delete cascade, recipient uuid not null references auth.users on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now());
create index on public.messages (sender, recipient, id);
create table public.reports (
  id bigint generated always as identity primary key, reporter uuid not null references auth.users on delete cascade,
  reported uuid not null references auth.users on delete cascade, reason text not null check (char_length(reason) between 1 and 500),
  created_at timestamptz not null default now());

create function private.drop_link() returns trigger language plpgsql security definer set search_path = '' as
$$ begin delete from public.connections where (requester=new.blocker and addressee=new.blocked) or (requester=new.blocked and addressee=new.blocker); return new; end $$;
create trigger on_block after insert on public.blocks for each row execute function private.drop_link();

alter table public.blocks enable row level security;
alter table public.connections enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
revoke all on public.blocks, public.connections, public.messages, public.reports from anon, authenticated;
grant select, insert, delete on public.blocks to authenticated;
grant select, delete on public.connections to authenticated;
grant insert (requester, addressee), update (status) on public.connections to authenticated;
grant select on public.messages to authenticated;
grant insert (sender, recipient, body) on public.messages to authenticated;
grant insert (reporter, reported, reason) on public.reports to authenticated;

create policy own on public.blocks to authenticated using (blocker = auth.uid()) with check (blocker = auth.uid());
create policy see on public.connections for select to authenticated using (auth.uid() in (requester, addressee));
create policy ask on public.connections for insert to authenticated with check (
  requester = auth.uid() and status = 'pending' and not private.is_blocked(requester, addressee)
  and (select count(*) from public.visions v where v.user_id in (requester, addressee) and v.visibility = 'members') = 2);
create policy accept on public.connections for update to authenticated using (addressee = auth.uid()) with check (addressee = auth.uid() and status = 'accepted');
create policy leave on public.connections for delete to authenticated using (auth.uid() in (requester, addressee));
create policy read on public.messages for select to authenticated using (auth.uid() in (sender, recipient));
create policy send on public.messages for insert to authenticated with check (
  sender = auth.uid() and exists (select 1 from public.connections c where c.status = 'accepted'
  and ((c.requester = sender and c.addressee = recipient) or (c.requester = recipient and c.addressee = sender))));
create policy file on public.reports for insert to authenticated with check (reporter = auth.uid());

drop policy "read own or shared" on public.visions;
create policy "read own or shared" on public.visions for select to authenticated
  using (user_id = auth.uid() or (visibility = 'members' and not private.is_blocked(auth.uid(), user_id)));
