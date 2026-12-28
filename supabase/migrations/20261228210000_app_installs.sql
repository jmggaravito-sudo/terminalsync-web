-- Which app version each signed-in installation is running. Written by
-- POST /api/app-version (service role), read by the admin comps page.
--
-- Deliberately NOT public.devices: rows there count against the plan's device
-- cap and feed me.device_count, so reporting a version could block a customer.
-- Safe to run more than once.
create table if not exists public.app_installs (
  user_id uuid not null references auth.users(id) on delete cascade,
  install_id uuid not null,
  app_version text not null check (char_length(app_version) between 1 and 32),
  platform text not null check (platform in ('macos', 'windows', 'linux', 'unknown')),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (user_id, install_id)
);
alter table public.app_installs enable row level security;
revoke all on public.app_installs from public, anon, authenticated;
grant select, insert, update, delete on public.app_installs to service_role;
notify pgrst, 'reload schema';
