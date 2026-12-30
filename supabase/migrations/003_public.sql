alter table public.visions drop constraint visions_visibility_check;
alter table public.visions add constraint visions_visibility_check check (visibility in ('private','members','public'));
grant select on public.visions to anon;
create policy "guests read public" on public.visions for select to anon using (visibility = 'public');

drop policy "read own or shared" on public.visions;
create policy "read own or shared" on public.visions for select to authenticated
  using (user_id = auth.uid() or (visibility in ('members','public') and not private.is_blocked(auth.uid(), user_id)));

drop policy ask on public.connections;
create policy ask on public.connections for insert to authenticated with check (
  requester = auth.uid() and status = 'pending' and not private.is_blocked(requester, addressee)
  and (select count(*) from public.visions v where v.user_id in (requester, addressee) and v.visibility in ('members','public')) = 2);
