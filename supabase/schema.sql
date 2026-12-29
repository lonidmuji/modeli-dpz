create table public.projects(id uuid primary key default gen_random_uuid(), title text not null, category text not null check (category in ('Sportele & Zyra','Përpunim Iverice','Makineri')), description text not null default '', material_specs text not null default '', image_url text not null default '', featured boolean not null default false, created_at timestamptz not null default now());
create table public.quote_requests(id uuid primary key default gen_random_uuid(), client_name text not null check (char_length(client_name) between 1 and 100), phone text not null check (char_length(phone) between 1 and 30), email text not null default '' check (char_length(email) <= 120), service_type text not null check (char_length(service_type) <= 200), message text not null check (char_length(message) between 1 and 2000), status text not null default 'new' check (status in ('new','in_review','quoted','done')), created_at timestamptz not null default now());
create table public.services(id uuid primary key default gen_random_uuid(), title text not null, summary text not null, highlight text not null, sort_order int not null default 0);

-- Vetëm përdoruesit në këtë tabelë janë admin
create table public.admins(user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.quote_requests enable row level security;
create policy "read projects" on public.projects for select using (true);
create policy "read services" on public.services for select using (true);
create policy "admin projects" on public.projects for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin services" on public.services for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "send quote" on public.quote_requests for insert to anon, authenticated with check (status = 'new');
create policy "admin quotes" on public.quote_requests for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets(id, name, public) values ('projects','projects',true);
create policy "admin upload" on storage.objects for insert to authenticated with check (bucket_id = 'projects' and public.is_admin());

insert into public.projects(title,category,description,material_specs,featured) values
('Sportelet për Posta e Kosovës','Sportele & Zyra','Sportele pune me mbajtëse tavoline dhe sirtarë lëvizës.','MDF 36mm, MDF i plastifikuar, mbajtëse çeliku inox, sirtarë me rrota',true),
('Prerje e ivericave me optimizer','Makineri','Prerje me sharrë digjitale dhe planifikim të fletës.','PANHANS / Eurostar',false),
('Përpunim për bagllamë','Përpunim Iverice','Përpunim industrial i ivericës për montim të saktë.','Tolerancë minimale',false);
insert into public.services(title,summary,highlight,sort_order) values
('Sportele dhe mobilje zyre','Prodhim dhe montim sipas hapësirës suaj.','MDF 36mm & inox',1),
('Prerje e ivericave','Sharrë digjitale me optimizer për shfrytëzim të mirë të fletës.','PANHANS / Eurostar',2),
('Përpunim për bagllamë','Makineri industriale për vrima dhe pozicione të sakta.','Tolerancë minimale',3);

-- Pasi të krijoni përdoruesin (Authentication > Users):
-- insert into public.admins select id from auth.users where email = 'modelidpz@gmail.com';
