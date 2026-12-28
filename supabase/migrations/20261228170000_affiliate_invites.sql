-- Which creator from the prospects board opened this affiliate account.
-- Safe to run more than once.
alter table public.affiliate_accounts
  add column if not exists invited_prospect_id uuid references public.agency_influencers(id) on delete set null;
create unique index if not exists affiliate_accounts_invited_prospect_unique
  on public.affiliate_accounts (invited_prospect_id);
notify pgrst, 'reload schema';
