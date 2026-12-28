-- Links each customer account to the affiliate who referred it, and allows a
-- single commission per Stripe invoice. Tables come from the affiliate program
-- migration (20261224120000) in terminal-sync. Safe to run more than once.

alter table public.affiliate_referrals
  add column if not exists referred_user_id uuid references auth.users(id) on delete set null;
create unique index if not exists affiliate_referrals_referred_user_unique
  on public.affiliate_referrals (referred_user_id);

-- A new column: rows from the December tests may repeat invoice_id.
alter table public.affiliate_commissions
  add column if not exists stripe_invoice_id text;
create unique index if not exists affiliate_commissions_stripe_invoice_unique
  on public.affiliate_commissions (stripe_invoice_id);

-- This policy let an affiliate edit their own row from the browser, including
-- commission_rate, status and total_earned. Every write goes through the server.
drop policy if exists "users_can_update_own_affiliate_account" on public.affiliate_accounts;

notify pgrst, 'reload schema';
