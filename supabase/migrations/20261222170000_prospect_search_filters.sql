-- What the daily 10:00 prospect search looks for. JM edits these rows at
-- /admin/ops/filtros and the search reads them before each run.
create table if not exists public.prospect_search_filters (
  key         text primary key check (key in ('creadores', 'empresas', 'insatisfechos', 'sondeo', 'generales')),
  position    smallint not null,
  active      boolean not null default true,
  keywords    text[] not null default '{}',
  accepts     text not null default '' check (length(accepts) <= 4000),
  rejects     text not null default '' check (length(rejects) <= 4000),
  rules       text not null default '' check (length(rules) <= 4000),
  updated_by  text,
  updated_at  timestamptz not null default now()
);

alter table public.prospect_search_filters enable row level security;
revoke all on public.prospect_search_filters from anon, authenticated;
grant select, insert, update on public.prospect_search_filters to service_role;

-- Starting values: the rules the search already follows. Running this file
-- again never overwrites an edit.
insert into public.prospect_search_filters (key, position, keywords, accepts, rejects, rules) values
  ('creadores', 1, '{}',
   'La descripción del canal apunta a dueños de negocio o pymes. Palabras: dueños, pymes, pequeñ, emprendedores, mi negocio, tu negocio, empresarios.',
   E'Agencias puras.\nVendedores de software propio.\nCanales sin descripción.',
   'Rotar las frases y sumar 1 o 2 nuevas en cada búsqueda.'),
  ('empresas', 2, '{}',
   E'Solo intención explícita: looking, need, recommend, busco o necesito, junto con software, AI, platform, tool, CRM o plataforma.\nPosts de los últimos 3 días.',
   E'Vendedores.\nEmpleos.\nNoticias.\nEstafas.\nPosts sin texto.',
   E'Si el post o los comentarios dicen que no quieren ofertas, no se guarda.\nSi necesita Windows, no se descarta: va a Esperan Windows.\nGuardar completo lo que dijo la persona y el link directo al post.'),
  ('insatisfechos', 3, array['canceling my AI subscription', 'AI tool not worth it'],
   E'Las mismas reglas de Empresas, con frases de alguien molesto con la IA que paga.\nPosts de los últimos 3 días.',
   E'Vendedores.\nEmpleos.\nNoticias.\nEstafas.\nPosts sin texto.',
   E'Guardar con el nicho ia/insatisfechos.\nSi el post o los comentarios dicen que no quieren ofertas, no se guarda.\nSi necesita Windows, no se descarta: va a Esperan Windows.'),
  ('sondeo', 4, '{}', '', '',
   'Solo va al reporte diario. Nunca se guarda en Prospectos.'),
  ('generales', 5, '{}', '', '',
   E'No repetir prospectos: YouTube por canal (platform, platform_handle_id) y Facebook por el place_id que sale del link.\nLa búsqueda nunca envía mensajes.\nNo prometer precios.\nTS es una app de Mac.')
on conflict (key) do nothing;

-- The phrases that brought prospects since Treg took over, most used first.
update public.prospect_search_filters f
set keywords = coalesce((
  select array_agg(k order by n desc, k) from (
    select source_keyword k, count(*) n from public.agency_influencers
    where discovered_at >= '2026-12-01T05:00:00Z' and length(trim(source_keyword)) between 1 and 200
    group by 1 order by 2 desc, 1 limit 40) s), '{}')
where key = 'creadores' and updated_by is null and keywords = '{}';

update public.prospect_search_filters f
set keywords = coalesce((
  select array_agg(k order by n desc, k) from (
    select source_keyword k, count(*) n from public.business_leads
    where discovered_at >= '2026-12-01T05:00:00Z' and length(trim(source_keyword)) between 1 and 200
      and niche ilike 'software/ia%'
    group by 1 order by 2 desc, 1 limit 40) s), '{}')
where key = 'empresas' and updated_by is null and keywords = '{}';
