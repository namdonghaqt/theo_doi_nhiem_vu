-- V1.8 online: dedicated state and private file table, no direct client access.
create table public.ndh_v18_state (
 singleton boolean primary key default true check(singleton),
 revision bigint not null default 0,
 state jsonb not null
);
create table public.ndh_v18_files (
 id uuid primary key,
 content text not null check(length(content)<=14680064),
 mime text not null check(mime in ('application/pdf','image/png','image/jpeg','image/webp'))
);
alter table public.ndh_v18_state enable row level security;
alter table public.ndh_v18_files enable row level security;
revoke all on public.ndh_v18_state, public.ndh_v18_files from public, anon, authenticated;
grant select, insert, update, delete on public.ndh_v18_state, public.ndh_v18_files to service_role;
-- Retain existing active admin's Supabase Auth identity, not password or tokens.
do $$
begin
 if (select count(*) from public.ndh_profiles p join auth.users u on u.id=p.id where p.role='admin' and p.active and u.email is not null)<>1 then
   raise exception 'Expected exactly one active existing admin; abort initialization';
 end if;
end $$;
insert into public.ndh_v18_state(singleton,state)
select true,jsonb_build_object(
 'organization','Đảng ủy phường Nam Đông Hà','public_summary',false,'highwater',1,
 'pepper',replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-',''),
 'users',jsonb_build_array(jsonb_build_object('id',1,'username','admin','display',p.display_name,'role','admin','unit_id',null,'active',1,'must_change',0,'legacy_admin',true,'auth_id',p.id,'auth_email',u.email,'cccd_token',null,'cccd_last4','','phone','')),
 'unit_groups','[]'::jsonb,'units','[]'::jsonb,'programs','[]'::jsonb,'documents','[]'::jsonb,'tasks','[]'::jsonb,
 'evidence','[]'::jsonb,'logs','[]'::jsonb,'branding','[]'::jsonb,'branding_layout','[]'::jsonb,'sessions','[]'::jsonb
)
from public.ndh_profiles p join auth.users u on u.id=p.id where p.role='admin' and p.active;
