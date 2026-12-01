-- Votos do assistente de ajuda e perguntas sem resposta (anónimo).
create table if not exists winformat.ajuda_registos (
  id bigserial primary key,
  criado_em timestamptz not null default now(),
  tipo text not null check (tipo in ('voto','sem_resposta')),
  pergunta text check (pergunta is null or char_length(pergunta) <= 200),
  tema text check (tema is null or char_length(tema) <= 160),
  voto text check (voto is null or voto in ('up','down')),
  idioma text check (idioma is null or char_length(idioma) <= 8)
);
alter table winformat.ajuda_registos enable row level security;
create index if not exists ajuda_registos_criado_idx on winformat.ajuda_registos (criado_em desc);

create or replace function public.winformat_ajuda_registar(p_tipo text, p_pergunta text, p_tema text, p_voto text, p_idioma text)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if p_tipo not in ('voto', 'sem_resposta') then return; end if;
  if p_tipo = 'voto' and coalesce(p_voto, '') not in ('up', 'down') then return; end if;
  -- trava simples contra abuso: no máximo 120 registos por minuto no total
  if (select count(*) from winformat.ajuda_registos where criado_em > now() - interval '1 minute') >= 120 then return; end if;
  insert into winformat.ajuda_registos (tipo, pergunta, tema, voto, idioma)
  values (p_tipo, nullif(left(btrim(coalesce(p_pergunta, '')), 200), ''), nullif(left(btrim(coalesce(p_tema, '')), 160), ''),
    case when p_tipo = 'voto' then p_voto else null end, nullif(left(coalesce(p_idioma, ''), 8), ''));
end $$;

create or replace function public.winformat_ajuda_resumo()
returns table(tipo text, texto text, voto text, total bigint, ultimo timestamptz)
language plpgsql stable security definer set search_path to '' as $$
begin
  if coalesce(auth.jwt() ->> 'email', '') <> 'vitin7xisde@gmail.com' then
    raise exception 'sem permissão' using errcode = '42501';
  end if;
  return query
    select r.tipo, case when r.tipo = 'sem_resposta' then coalesce(r.pergunta, '') else coalesce(r.tema, '') end as texto,
           r.voto, count(*)::bigint as total, max(r.criado_em) as ultimo
    from winformat.ajuda_registos r group by 1, 2, 3 order by total desc, ultimo desc limit 40;
end $$;

grant execute on function public.winformat_ajuda_registar(text, text, text, text, text) to anon, authenticated;
grant execute on function public.winformat_ajuda_resumo() to authenticated;
