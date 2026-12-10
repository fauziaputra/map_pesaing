-- Hardening: cabut hak EXECUTE untuk fungsi event_trigger bawaan public.rls_auto_enable()
-- dari role public, anon, dan authenticated agar tidak dapat dipanggil lewat Data API.
do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'rls_auto_enable'
  ) then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
