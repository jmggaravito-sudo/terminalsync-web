-- Contact history for the prospects board: every message sent to a creator
-- (agency_influencers) or a company (business_leads), every reply, the channel
-- and the time. Additive only: no existing row changes.

create table if not exists public.prospect_contacts (
  id             uuid primary key default gen_random_uuid(),
  prospect_type  text not null check (prospect_type in ('creadores', 'empresas')),
  prospect_id    text not null,
  direction      text not null check (direction in ('enviado', 'respuesta')),
  channel        text not null,
  message        text not null check (length(message) between 1 and 8000),
  recorded_by    text,
  happened_at    timestamptz not null default now()
);

create index if not exists idx_prospect_contacts_prospect
  on public.prospect_contacts (prospect_type, prospect_id, happened_at desc);

-- Only the server (service role) reads or writes this table.
alter table public.prospect_contacts enable row level security;
revoke all on public.prospect_contacts from anon, authenticated;
grant select, insert on public.prospect_contacts to service_role;

-- Creators already had a "replied" status; companies did not.
alter type public.business_lead_status add value if not exists 'respondio' after 'contactado';

-- Companies that need TS on Windows wait here, without a message, until that
-- version is out.
alter type public.business_lead_status add value if not exists 'espera_windows' after 'cliente';
