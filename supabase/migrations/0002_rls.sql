-- Locara Atlas — Row-Level Security (PRD §6)
-- NON-NEGOTIABLE: a client from Org A must NEVER read Org B's data.

alter table public.organizations    enable row level security;
alter table public.users            enable row level security;
alter table public.collections      enable row level security;
alter table public.videos           enable row level security;
alter table public.dataset_requests enable row level security;
alter table public.access_logs      enable row level security;

-- organizations ---------------------------------------------------------------
drop policy if exists org_admin_all on public.organizations;
create policy org_admin_all on public.organizations
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists org_client_read on public.organizations;
create policy org_client_read on public.organizations
  for select using (id = public.current_org_id());

-- users -----------------------------------------------------------------------
drop policy if exists users_admin_all on public.users;
create policy users_admin_all on public.users
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists users_self_read on public.users;
create policy users_self_read on public.users
  for select using (id = auth.uid() or organization_id = public.current_org_id());

-- collections (§6.1) ----------------------------------------------------------
drop policy if exists collections_admin_all on public.collections;
create policy collections_admin_all on public.collections
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists collections_client_read on public.collections;
create policy collections_client_read on public.collections
  for select using (
    organization_id = public.current_org_id() and is_published = true
  );

-- videos (§6.2) ---------------------------------------------------------------
drop policy if exists videos_admin_all on public.videos;
create policy videos_admin_all on public.videos
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists videos_client_read on public.videos;
create policy videos_client_read on public.videos
  for select using (
    collection_id in (
      select id from public.collections
      where organization_id = public.current_org_id() and is_published = true
    )
  );

-- dataset_requests (§6.3) -----------------------------------------------------
drop policy if exists requests_admin_all on public.dataset_requests;
create policy requests_admin_all on public.dataset_requests
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists requests_client_read on public.dataset_requests;
create policy requests_client_read on public.dataset_requests
  for select using (organization_id = public.current_org_id());

drop policy if exists requests_client_insert on public.dataset_requests;
create policy requests_client_insert on public.dataset_requests
  for insert with check (
    organization_id = public.current_org_id() and user_id = auth.uid()
  );

-- access_logs -----------------------------------------------------------------
drop policy if exists logs_admin_read on public.access_logs;
create policy logs_admin_read on public.access_logs
  for select using (public.is_admin());

drop policy if exists logs_self_insert on public.access_logs;
create policy logs_self_insert on public.access_logs
  for insert with check (user_id = auth.uid());

drop policy if exists logs_self_read on public.access_logs;
create policy logs_self_read on public.access_logs
  for select using (user_id = auth.uid());
