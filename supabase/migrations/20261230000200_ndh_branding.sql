-- Public institutional identity assets, separate from private task data.
create table public.ndh_branding (
  singleton boolean primary key default true check(singleton),
  revision bigint not null default 0,
  logo text not null default '' check(length(logo)<=240000),
  office text not null default '' check(length(office)<=400000),
  landscape text not null default '' check(length(landscape)<=400000),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
insert into public.ndh_branding(singleton) values(true);
alter table public.ndh_branding enable row level security;
revoke all on public.ndh_branding from public, anon, authenticated;
grant select, update on public.ndh_branding to service_role;
