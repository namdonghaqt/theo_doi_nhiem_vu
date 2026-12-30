
-- Pilot: all data is accessible ONLY through the authenticated Edge Function.
create table public.ndh_state (
  singleton boolean primary key default true check(singleton),
  revision bigint not null default 0,
  state jsonb not null
);
insert into public.ndh_state(singleton,state) values (true,'{"schema":1,"tasks":[],"units":[{"id":"DV1-01","name":"Phó Bí thư Thường trực","group":"Lãnh đạo và tập thể cấp ủy","active":true},{"id":"DV1-02","name":"Phó Bí thư, Chủ tịch UBND phường","group":"Lãnh đạo và tập thể cấp ủy","active":true},{"id":"DV1-03","name":"Ban Thường vụ","group":"Lãnh đạo và tập thể cấp ủy","active":true},{"id":"DV1-04","name":"Ban Chấp hành","group":"Lãnh đạo và tập thể cấp ủy","active":true},{"id":"DV2-01","name":"Ban Xây dựng Đảng","group":"Cơ quan tham mưu, giúp việc và Mặt trận","active":true},{"id":"DV2-02","name":"Cơ quan Ủy ban Kiểm tra Đảng ủy","group":"Cơ quan tham mưu, giúp việc và Mặt trận","active":true},{"id":"DV2-03","name":"Văn phòng Đảng ủy","group":"Cơ quan tham mưu, giúp việc và Mặt trận","active":true},{"id":"DV2-04","name":"Ủy ban MTTQ Việt Nam phường Nam Đông Hà","group":"Cơ quan tham mưu, giúp việc và Mặt trận","active":true},{"id":"DV3-01","name":"Chi bộ Hội đồng nhân dân","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV3-02","name":"Chi bộ Văn phòng Hội đồng nhân dân và Ủy ban nhân dân","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV3-03","name":"Chi bộ Phòng Kinh tế, Hạ tầng và Đô thị","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV3-04","name":"Chi bộ Phòng Văn hóa - Xã hội","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV3-05","name":"Đảng bộ Công an","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV3-06","name":"Chi bộ Quân sự phường","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV3-07","name":"Chi bộ Trung tâm Phục vụ Hành chính công","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV3-08","name":"Chi bộ Trung tâm Dịch vụ tổng hợp","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV3-09","name":"Chi bộ Ban Quản lý dự án Đầu tư xây dựng","group":"Tổ chức đảng khối cơ quan","active":true},{"id":"DV4-01","name":"Chi bộ Tổ dân phố 1","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-02","name":"Chi bộ Tổ dân phố 2","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-03","name":"Chi bộ Tổ dân phố 3","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-04","name":"Chi bộ Tổ dân phố 4","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-05","name":"Chi bộ Tổ dân phố 5","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-06","name":"Chi bộ Tổ dân phố 6","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-07","name":"Chi bộ Tổ dân phố 7","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-08","name":"Chi bộ Tổ dân phố 8","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-09","name":"Chi bộ Tổ dân phố 9","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-10","name":"Chi bộ Tổ dân phố 10","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-11","name":"Chi bộ Tổ dân phố Điếu Ngao","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-12","name":"Chi bộ Tổ dân phố Đông Lễ","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-13","name":"Chi bộ Tổ dân phố Đông Lương","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-14","name":"Chi bộ Tổ dân phố Lập Thạch","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-15","name":"Chi bộ Tổ dân phố Tân Phước","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV4-16","name":"Chi bộ Tổ dân phố Tân Vĩnh","group":"Tổ chức đảng khu dân cư","active":true},{"id":"DV5-01","name":"Đảng bộ Trường MN Sao Mai","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-02","name":"Đảng bộ Trường MN Sen Hồng","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-03","name":"Đảng bộ Trường TH Hàm Nghi","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-04","name":"Đảng bộ Trường TH Võ Thị Sáu","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-05","name":"Đảng bộ Trường TH Lê Hồng Phong","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-06","name":"Đảng bộ Trường THCS Nguyễn Huệ","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-07","name":"Đảng bộ Trường THCS Phan Đình Phùng","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-08","name":"Đảng bộ Trường THPT chuyên Lê Quý Đôn","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-09","name":"Đảng bộ Trường Trưng Vương","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-10","name":"Đảng bộ Trường THPT Lê Lợi","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-11","name":"Chi bộ Trường Liên cấp quốc tế Ischool Quảng Trị","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-12","name":"Chi bộ Trường MN Vành Khuyên","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-13","name":"Chi bộ Trường MN ISmile","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-14","name":"Chi bộ Trường MN Hoa Phượng","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-15","name":"Chi bộ Trạm Y tế phường","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV5-16","name":"Đảng bộ cơ sở Bệnh viện Đa khoa khu vực Đông Hà","group":"Tổ chức đảng khối giáo dục và y tế","active":true},{"id":"DV6-01","name":"Chi bộ cơ sở Công ty Bảo việt Nhân Thọ Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-02","name":"Đảng bộ Ngân hàng TMCP Công thương Chi nhánh Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-03","name":"Chi bộ Phòng giao dịch Ngân hàng chính sách xã hội Đông Hà","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-04","name":"Chi bộ Quỹ tín dụng Nhân dân Năm Sao","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-05","name":"Chi bộ Viện Khoa học Lâm nghiệp Bắc Trung Bộ","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-06","name":"Đảng bộ cơ sở Công ty TNHH MTV Lâm nghiệp Đường 9","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-07","name":"Đảng bộ Công ty CP Gỗ MDF VRG Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-08","name":"Đảng bộ cơ sở Công ty CP Môi trường và Công trình Đô thị Đông Hà","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-09","name":"Đảng bộ cơ sở Công ty CP quản lý và Xây dựng giao thông Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-10","name":"Chi bộ cơ sở Công ty CP đầu tư và phát triển cơ sở hạ tầng","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-11","name":"Chi bộ cơ sở Công ty CP Tư vấn Giao thông Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-12","name":"Chi bộ cơ sở Công ty CP Tư vấn Đầu tư và kiểm định xây dựng Deltal-vina","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-13","name":"Chi bộ cơ sở Công ty CP Xây dựng Giao thông Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-14","name":"Chi bộ cơ sở Công ty CP xây dựng tổng hợp Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-15","name":"Chi bộ cơ sở Công ty CP Tư vấn Miền Trung","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-16","name":"Chi bộ Công ty CP WEDO","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-17","name":"Chi bộ cơ sở Công ty TNHH Xây dựng và Phát triển Nông thôn Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-18","name":"Chi bộ cơ sở Công ty CP Vật tư Kỹ thuật nông nghiệp Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-19","name":"Chi bộ HTX DVTHNN Điếu Giang","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-20","name":"Chi bộ cơ sở Công ty CP Sách và Thiết bị trường học Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-21","name":"Chi bộ cơ sở Công ty CP Dịch vụ vận tải ô tô Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-22","name":"Chi bộ Mai Linh Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-23","name":"Chi bộ cơ sở Công ty TNHH Thương mại số 1","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-24","name":"Chi bộ cơ sở Công ty CP Thương mại Thạch Hãn","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-25","name":"Chi bộ Công ty CP xuất nhập khẩu Quảng Trị","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-26","name":"Chi bộ Công ty Bất động sản Đức Thắng","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-27","name":"Chi bộ Văn phòng Công chứng Trường Sinh","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true},{"id":"DV6-28","name":"Chi bộ Công ty Cổ phần Dịch vụ Y tế Hoàn Mỹ","group":"Tổ chức đảng khối doanh nghiệp, đơn vị khác","active":true}],"logs":[],"watchers":[],"rules":[]}'::jsonb);
create table public.ndh_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null check(role in ('admin','editor','leader','unit','viewer')),
  unit_id text,
  active boolean not null default true,
  check(role <> 'unit' or unit_id is not null)
);
create table public.ndh_audit (
  revision bigint primary key,
  actor uuid not null,
  occurred_at timestamptz not null default now(),
  changes jsonb not null
);
create table public.ndh_ai_usage (
  bucket text primary key,
  used integer not null default 0
);
alter table public.ndh_state enable row level security;
alter table public.ndh_profiles enable row level security;
alter table public.ndh_audit enable row level security;
alter table public.ndh_ai_usage enable row level security;
revoke all on public.ndh_state, public.ndh_profiles, public.ndh_audit, public.ndh_ai_usage from public, anon, authenticated;
grant select, insert, update, delete on public.ndh_state,public.ndh_profiles,public.ndh_audit,public.ndh_ai_usage to service_role;
create function public.ndh_commit(p_revision bigint,p_state jsonb,p_actor uuid,p_changes jsonb)
returns bigint language plpgsql security invoker set search_path=public as $$
declare r bigint;
begin
  update public.ndh_state set revision=revision+1,state=p_state where singleton=true and revision=p_revision
    returning revision into r;
  if r is null then return null; end if;
  insert into public.ndh_audit(revision,actor,changes) values(r,p_actor,p_changes);
  return r;
end $$;
revoke all on function public.ndh_commit(bigint,jsonb,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.ndh_commit(bigint,jsonb,uuid,jsonb) to service_role;
create function public.ndh_claim_ai(p_actor uuid)
returns boolean language plpgsql security invoker set search_path=public as $$
declare global_key text := 'global:'||to_char(now() at time zone 'UTC','YYYY-MM-DD');
user_key text := p_actor::text||':'||to_char(now() at time zone 'UTC','YYYY-MM-DD-HH24');
n integer;
begin
  insert into public.ndh_ai_usage(bucket,used) values(global_key,1)
    on conflict(bucket) do update set used=ndh_ai_usage.used+1 where ndh_ai_usage.used<30 returning used into n;
  if n is null then return false; end if;
  insert into public.ndh_ai_usage(bucket,used) values(user_key,1)
    on conflict(bucket) do update set used=ndh_ai_usage.used+1 where ndh_ai_usage.used<5 returning used into n;
  if n is null then
    update public.ndh_ai_usage set used=greatest(used-1,0) where bucket=global_key;
    return false;
  end if;
  return true;
end $$;
revoke all on function public.ndh_claim_ai(uuid) from public,anon,authenticated;
grant execute on function public.ndh_claim_ai(uuid) to service_role;
