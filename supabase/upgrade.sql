-- Ekzekutoni pas schema.sql
alter table public.projects add column if not exists gallery_urls text[] not null default '{}';
alter table public.services add column if not exists kind text not null default 'service' check (kind in ('service','machine'));
insert into public.services(title,summary,highlight,sort_order,kind)
select 'Sharrë digjitale me optimizer','Prerje e ivericave sipas planit të optimizuar.','PANHANS / Eurostar',4,'machine'
where not exists (select 1 from public.services where kind = 'machine');

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('project-images','project-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Leximi publik bëhet me URL publike; këto politika janë vetëm për adminin
drop policy if exists "project images admin" on storage.objects;
create policy "project images admin" on storage.objects for all to authenticated
using (bucket_id = 'project-images' and public.is_admin())
with check (bucket_id = 'project-images' and public.is_admin());
