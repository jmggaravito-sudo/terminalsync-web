-- JM's social profiles, personal and company, and which of the two writes to
-- each prospect. Only public profile links: never passwords or tokens.
create table if not exists public.prospect_sender_accounts (
  sender      text not null check (sender in ('personal', 'empresa')),
  network     text not null check (network in ('facebook', 'instagram', 'linkedin', 'x', 'tiktok', 'youtube', 'reddit')),
  url         text not null check (url like 'https://%' and length(url) <= 500),
  updated_by  text,
  updated_at  timestamptz not null default now(),
  primary key (sender, network)
);

alter table public.prospect_sender_accounts enable row level security;
revoke all on public.prospect_sender_accounts from anon, authenticated;
grant select, insert, update, delete on public.prospect_sender_accounts to service_role;

alter table public.prospect_drafts
  add column if not exists sender text not null default 'personal' check (sender in ('personal', 'empresa'));

-- Null for replies and for messages recorded before this column existed.
alter table public.prospect_contacts
  add column if not exists sender text check (sender in ('personal', 'empresa'));

notify pgrst, 'reload schema';
