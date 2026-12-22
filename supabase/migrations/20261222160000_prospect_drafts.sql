-- One suggested message per prospect. The AI writes it, JM can edit it, and
-- "por_enviar" means he pressed Send and it waits to go out.
create table if not exists public.prospect_drafts (
  prospect_type  text not null check (prospect_type in ('creadores', 'empresas')),
  prospect_id    text not null,
  message        text not null default '' check (length(message) <= 8000),
  channel        text not null,
  state          text not null default 'sugerido' check (state in ('sugerido', 'por_enviar')),
  warning        text,
  approved_by    text,
  approved_at    timestamptz,
  updated_at     timestamptz not null default now(),
  primary key (prospect_type, prospect_id)
);

create index if not exists idx_prospect_drafts_state
  on public.prospect_drafts (prospect_type, state);

alter table public.prospect_drafts enable row level security;
revoke all on public.prospect_drafts from anon, authenticated;
grant select, insert, update, delete on public.prospect_drafts to service_role;
