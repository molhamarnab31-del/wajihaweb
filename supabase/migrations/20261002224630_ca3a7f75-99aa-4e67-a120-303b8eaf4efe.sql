create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  title text,
  link_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.hero_slides to anon, authenticated;
grant insert, update, delete on public.hero_slides to authenticated;
grant all on public.hero_slides to service_role;
alter table public.hero_slides enable row level security;
create policy "public read active slides" on public.hero_slides for select using (is_active or public.has_role(auth.uid(),'admin'));
create policy "admin write slides" on public.hero_slides for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
update public.site_settings set whatsapp = '+905389648550' where id = 1;
