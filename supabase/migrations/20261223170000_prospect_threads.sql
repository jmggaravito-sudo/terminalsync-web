-- Threads as a network of its own: a daily search that saves prospects, and a
-- profile in "Mis redes". Apply AFTER the site that knows the new search is
-- live: the version before it cannot draw a search it does not know.
alter table public.prospect_sender_accounts drop constraint if exists prospect_sender_accounts_network_check;
alter table public.prospect_sender_accounts add constraint prospect_sender_accounts_network_check
  check (network in ('facebook', 'instagram', 'threads', 'linkedin', 'x', 'tiktok', 'youtube', 'reddit'));

alter table public.prospect_search_filters drop constraint if exists prospect_search_filters_key_check;
alter table public.prospect_search_filters add constraint prospect_search_filters_key_check
  check (key in ('creadores', 'empresas', 'threads', 'insatisfechos', 'sondeo', 'generales'));

update public.prospect_search_filters f
set position = p.position
from (values ('creadores', 1), ('empresas', 2), ('insatisfechos', 4), ('sondeo', 5), ('generales', 6)) as p(key, position)
where f.key = p.key;

-- Running this file again never overwrites an edit.
insert into public.prospect_search_filters (key, position, keywords, accepts, rejects, rules) values
  ('threads', 3,
   array[
     'recomienden un CRM',
     'busco software para mi negocio',
     'alguien usa IA en su negocio',
     'app para organizar mis clientes',
     'recommend CRM small business',
     'looking for software for my business',
     'AI tool for my small business'
   ],
   E'Solo un dueño de negocio que pide ayuda o una herramienta: busco, necesito, recomienden, qué usan, alguien usa, looking for, need, recommend, what do you use.\nPosts de los últimos 3 días.',
   E'Vendedores.\nQuien vende chatbots, agentes de IA o automatización.\nEmpleos.\nNoticias.\nEstafas.\nPosts sin texto.',
   E'Se guarda en Empresas, con el nicho software/ia.\nUna sola vez por persona, aunque tenga varios posts.\nSi el post o las respuestas dicen que no quieren ofertas, no se guarda.\nSi necesita Windows, no se descarta: va a Esperan Windows.\nGuardar completo lo que dijo la persona y el link directo al post.')
on conflict (key) do nothing;

notify pgrst, 'reload schema';
