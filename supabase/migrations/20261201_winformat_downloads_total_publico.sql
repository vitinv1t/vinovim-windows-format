create or replace function public.winformat_downloads_total() returns bigint language sql stable security definer set search_path to '' as $$ select coalesce(sum(total), 0)::bigint from winformat.downloads $$;
grant execute on function public.winformat_downloads_total() to anon, authenticated;
