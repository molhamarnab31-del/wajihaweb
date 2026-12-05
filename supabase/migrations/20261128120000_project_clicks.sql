-- Click analytics for the "أريد موقعًا مشابهًا" call to action.
-- The table is referenced by src/routes/projects.$slug.tsx and
-- src/routes/admin.index.tsx but was missing from the schema.

create table if not exists public.project_clicks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists project_clicks_project_id_idx on public.project_clicks (project_id);
create index if not exists project_clicks_created_at_idx on public.project_clicks (created_at);

grant insert on public.project_clicks to anon, authenticated;
grant select on public.project_clicks to authenticated;
grant all on public.project_clicks to service_role;

alter table public.project_clicks enable row level security;

create policy "anyone can log a project click"
  on public.project_clicks for insert
  to anon, authenticated
  with check (true);

create policy "admin read project clicks"
  on public.project_clicks for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));
