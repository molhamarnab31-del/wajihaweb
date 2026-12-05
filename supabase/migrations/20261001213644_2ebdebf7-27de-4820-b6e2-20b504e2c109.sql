
create type public.app_role as enum ('admin','user');
create type public.lead_status as enum ('new','contacted','in_progress','completed','closed');

create or replace function public.update_updated_at_column() returns trigger language plpgsql set search_path=public as $$
begin new.updated_at = now(); return new; end; $$;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path=public as $$
  select exists (select 1 from public.user_roles where user_id=_user_id and role=_role)
$$;

create policy "own roles readable" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

create table public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.admin_profiles to authenticated;
grant all on public.admin_profiles to service_role;
alter table public.admin_profiles enable row level security;
create policy "admins manage admin profiles" on public.admin_profiles for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create or replace function public.admin_exists() returns boolean language sql stable security definer set search_path=public as $$
  select exists (select 1 from public.user_roles where role='admin')
$$;
grant execute on function public.admin_exists() to anon, authenticated;

create or replace function public.claim_first_admin() returns boolean language plpgsql security definer set search_path=public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  perform pg_advisory_xact_lock(4242);
  if exists (select 1 from public.user_roles where role='admin') then return false; end if;
  insert into public.user_roles(user_id, role) values (uid,'admin');
  insert into public.admin_profiles(id, email) select uid, email from auth.users where id=uid on conflict do nothing;
  return true;
end; $$;
revoke execute on function public.claim_first_admin() from anon, public;
grant execute on function public.claim_first_admin() to authenticated;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "public read active categories" on public.categories for select using (is_active or public.has_role(auth.uid(),'admin'));
create policy "admin write categories" on public.categories for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  short_description text,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  cover_image text,
  website_url text,
  year int,
  website_type text,
  technologies text[] not null default '{}',
  keywords text[] not null default '{}',
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.projects(category_id);
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant all on public.projects to service_role;
alter table public.projects enable row level security;
create policy "public read published" on public.projects for select using (is_published or public.has_role(auth.uid(),'admin'));
create policy "admin write projects" on public.projects for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger projects_updated before update on public.projects for each row execute function public.update_updated_at_column();

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.project_images(project_id);
grant select on public.project_images to anon, authenticated;
grant insert, update, delete on public.project_images to authenticated;
grant all on public.project_images to service_role;
alter table public.project_images enable row level security;
create policy "public read images of published" on public.project_images for select using (
  exists (select 1 from public.projects p where p.id=project_id and p.is_published) or public.has_role(auth.uid(),'admin'));
create policy "admin write images" on public.project_images for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 5 and 30),
  whatsapp text check (whatsapp is null or char_length(whatsapp) <= 30),
  website_type text check (website_type is null or char_length(website_type) <= 100),
  budget text check (budget is null or char_length(budget) <= 100),
  message text check (message is null or char_length(message) <= 2000),
  project_id uuid references public.projects(id) on delete set null,
  preferred_contact_time text check (preferred_contact_time is null or char_length(preferred_contact_time) <= 100),
  status lead_status not null default 'new',
  created_at timestamptz not null default now()
);
grant insert on public.leads to anon;
grant select, insert, update, delete on public.leads to authenticated;
grant all on public.leads to service_role;
alter table public.leads enable row level security;
create policy "anyone can submit lead" on public.leads for insert to anon, authenticated with check (status = 'new');
create policy "admin read leads" on public.leads for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin update leads" on public.leads for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin delete leads" on public.leads for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  site_name text not null default 'استوديو',
  tagline text,
  hero_title text,
  hero_subtitle text,
  email text,
  phone text,
  whatsapp text,
  address text,
  seo_description text,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant update, insert on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "public read settings" on public.site_settings for select using (true);
create policy "admin write settings" on public.site_settings for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger settings_updated before update on public.site_settings for each row execute function public.update_updated_at_column();

create table public.site_statistics (
  id int primary key default 1 check (id = 1),
  clients_count int not null default 0,
  years_experience int not null default 0,
  satisfaction_rate int not null default 100,
  projects_count_override int,
  updated_at timestamptz not null default now()
);
grant select on public.site_statistics to anon, authenticated;
grant update, insert on public.site_statistics to authenticated;
grant all on public.site_statistics to service_role;
alter table public.site_statistics enable row level security;
create policy "public read stats" on public.site_statistics for select using (true);
create policy "admin write stats" on public.site_statistics for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.social_links to anon, authenticated;
grant insert, update, delete on public.social_links to authenticated;
grant all on public.social_links to service_role;
alter table public.social_links enable row level security;
create policy "public read social" on public.social_links for select using (true);
create policy "admin write social" on public.social_links for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

insert into public.site_settings (id, site_name, tagline, hero_title, hero_subtitle, seo_description)
values (1, 'مِداد', 'تصميم وتطوير مواقع', 'نصمم مواقع تجعل مشروعك يبدو احترافيًا',
 'استكشف مجموعة من المواقع التي قمت بتصميمها وتطويرها، واختر التصميم المناسب لمشروعك.',
 'معرض أعمال لتصميم وتطوير المواقع الإلكترونية الاحترافية.');
insert into public.site_statistics (id, clients_count, years_experience, satisfaction_rate) values (1, 0, 0, 100);
insert into public.categories (name, slug, sort_order) values
('متاجر','stores',1),('مطاعم','restaurants',2),('شركات','companies',3),('خدمات','services',4),
('عقارات','real-estate',5),('نقل وسياحة','travel',6),('مواقع شخصية','personal',7),('أخرى','other',8);

create policy "admin read project images" on storage.objects for select to authenticated using (bucket_id='project-images' and public.has_role(auth.uid(),'admin'));
create policy "admin upload project images" on storage.objects for insert to authenticated with check (bucket_id='project-images' and public.has_role(auth.uid(),'admin'));
create policy "admin update project images" on storage.objects for update to authenticated using (bucket_id='project-images' and public.has_role(auth.uid(),'admin'));
create policy "admin delete project images" on storage.objects for delete to authenticated using (bucket_id='project-images' and public.has_role(auth.uid(),'admin'));
