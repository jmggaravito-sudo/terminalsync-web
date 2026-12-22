-- Which prospects are already in the TerminalSync CRM (Frappe), so a retry
-- updates the same lead instead of creating another one. Additive only.
create table if not exists public.prospect_crm_links (
  prospect_type  text not null check (prospect_type in ('creadores', 'empresas')),
  prospect_id    text not null,
  crm_lead       text,
  crm_note       text,
  -- The latest message the CRM has. Older than the history means pending.
  synced_until   timestamptz,
  last_error     text,
  updated_at     timestamptz not null default now(),
  primary key (prospect_type, prospect_id)
);

alter table public.prospect_crm_links enable row level security;
revoke all on public.prospect_crm_links from anon, authenticated;
grant select, insert, update on public.prospect_crm_links to service_role;
