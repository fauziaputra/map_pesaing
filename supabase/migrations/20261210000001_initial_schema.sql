-- ============================================================================
-- Competitor Intelligence Map — UBSI Surakarta
-- Migration: 20261210000001_initial_schema.sql
-- Scope: 6 tabel utama, private helper functions, triggers, SQL views
--        (security_invoker = true), explicit grants, dan kebijakan RLS ketat.
-- ============================================================================

-- 1. Schema internal non-ekspos untuk fungsi helper & trigger
create schema if not exists private;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- 2. Helper function: auto-update kolom updated_at
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;

-- 3. Helper function: rumus Haversine (jarak dalam kilometer, 2 desimal)
create or replace function private.haversine_km(
  lat1 double precision,
  lon1 double precision,
  lat2 double precision,
  lon2 double precision
)
returns numeric(6,2)
language sql
immutable
strict
set search_path = ''
as $$
  select round(
    (
      6371.0 * 2.0 * asin(
        sqrt(
          least(
            1.0,
            power(sin(radians(lat2 - lat1) / 2.0), 2)
            + cos(radians(lat1)) * cos(radians(lat2))
            * power(sin(radians(lon2 - lon1) / 2.0), 2)
          )
        )
      )
    )::numeric,
    2
  )::numeric(6,2);
$$;

revoke all on function private.haversine_km(double precision, double precision, double precision, double precision) from public, anon;
grant execute on function private.haversine_km(double precision, double precision, double precision, double precision) to authenticated, service_role;

-- ============================================================================
-- 4. Tabel Utama (PRD Bagian 4.2)
-- ============================================================================

-- 4.1 profiles: metadata pengguna internal & peran otorisasi
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  role text not null default 'viewer' check (role in ('viewer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);

-- 4.2 campuses: master data kampus benchmark (UBSI) & kompetitor Solo Raya
create table if not exists public.campuses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null,
  short_name text not null,
  institution_type text not null check (institution_type in ('PTS', 'PTN')),
  is_benchmark boolean not null default false,
  accreditation text not null default 'Belum Terakreditasi',
  address text not null default '',
  regency_city text not null default 'Kota Surakarta',
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  distance_from_ubsi_km numeric(6,2) not null default 0 check (distance_from_ubsi_km >= 0),
  website_url text check (website_url is null or website_url ~* '^https?://'),
  instagram_url text check (instagram_url is null or instagram_url ~* '^https?://'),
  instagram_followers integer not null default 0 check (instagram_followers >= 0),
  tiktok_url text check (tiktok_url is null or tiktok_url ~* '^https?://'),
  tiktok_followers integer not null default 0 check (tiktok_followers >= 0),
  youtube_url text check (youtube_url is null or youtube_url ~* '^https?://'),
  youtube_followers integer not null default 0 check (youtube_followers >= 0),
  data_updated_at timestamptz not null default now(),
  is_sample_data boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists campuses_single_benchmark_idx
  on public.campuses (is_benchmark)
  where is_benchmark = true;

create index if not exists campuses_institution_type_idx
  on public.campuses (institution_type);

-- 4.3 campus_programs: daftar prodi irisan (SI / SIA / Informatika) per kampus
create table if not exists public.campus_programs (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses(id) on delete cascade,
  program_cluster text not null check (program_cluster in ('SI', 'SIA', 'Informatika')),
  program_name text not null,
  degree text not null check (degree in ('D3', 'D4', 'S1')),
  accreditation text not null default 'Baik',
  active_students_latest integer not null default 0 check (active_students_latest >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campus_id, program_cluster, degree, program_name)
);

create index if not exists campus_programs_campus_id_idx
  on public.campus_programs (campus_id);

create index if not exists campus_programs_cluster_idx
  on public.campus_programs (program_cluster);

-- 4.4 student_enrollment_history: histori jumlah mahasiswa per semester (PDDikti)
create table if not exists public.student_enrollment_history (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses(id) on delete cascade,
  academic_period text not null,
  period_year_month text not null check (period_year_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  total_students integer not null default 0 check (total_students >= 0),
  si_students integer not null default 0 check (si_students >= 0),
  sia_students integer not null default 0 check (sia_students >= 0),
  if_students integer not null default 0 check (if_students >= 0),
  source_label text not null default 'PDDikti',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campus_id, period_year_month)
);

create index if not exists student_enrollment_history_campus_period_idx
  on public.student_enrollment_history (campus_id, period_year_month desc);

-- 4.5 social_content_metrics: 5-10 konten Reels IG & video TikTok terbaru per kampus
create table if not exists public.social_content_metrics (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses(id) on delete cascade,
  platform text not null check (platform in ('instagram_reels', 'tiktok')),
  title text not null,
  post_url text not null check (post_url ~* '^https?://'),
  published_date date not null,
  views bigint not null default 0 check (views >= 0),
  likes integer not null default 0 check (likes >= 0),
  comments integer not null default 0 check (comments >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists social_content_metrics_campus_platform_date_idx
  on public.social_content_metrics (campus_id, platform, published_date desc);

-- 4.6 markom_insights: catatan & rekomendasi strategis internal (1-to-1 per kampus)
create table if not exists public.markom_insights (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null unique references public.campuses(id) on delete cascade,
  content_patterns text not null default '',
  strengths text not null default '',
  weaknesses text not null default '',
  recommended_actions text not null default '',
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists markom_insights_updated_by_idx
  on public.markom_insights (updated_by);

-- ============================================================================
-- 5. Security Helper Functions untuk RLS (di schema private, tidak diekspos API)
-- ============================================================================

create or replace function private.is_internal_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
  );
$$;

revoke all on function private.is_internal_user() from public, anon;
grant execute on function private.is_internal_user() to authenticated, service_role;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated, service_role;

-- ============================================================================
-- 6. Triggers (Auth Profile Sync, Haversine Distance, updated_at)
-- ============================================================================

-- 6.1 Sinkronisasi auth.users -> public.profiles
-- Penting: role HANYA dibaca dari raw_app_meta_data (bukan raw_user_meta_data).
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  assigned_role text;
begin
  assigned_role := case
    when coalesce(new.raw_app_meta_data->>'role', '') = 'admin' then 'admin'
    else 'viewer'
  end;

  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1)),
    coalesce(new.email, ''),
    assigned_role
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when public.profiles.full_name = '' then excluded.full_name
          else public.profiles.full_name
        end;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_user();

create or replace function private.handle_user_email_updated()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles
      set email = coalesce(new.email, '')
      where id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function private.handle_user_email_updated() from public, anon, authenticated;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row
  execute function private.handle_user_email_updated();

-- 6.2 Hitung jarak otomatis dari kampus benchmark (UBSI Surakarta) saat insert/update
create or replace function private.sync_campus_distance()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  bench_lat double precision;
  bench_lng double precision;
begin
  if new.is_benchmark then
    new.distance_from_ubsi_km := 0;
    return new;
  end if;

  select c.latitude, c.longitude
    into bench_lat, bench_lng
  from public.campuses c
  where c.is_benchmark = true
  limit 1;

  if bench_lat is not null and bench_lng is not null then
    new.distance_from_ubsi_km := private.haversine_km(bench_lat, bench_lng, new.latitude, new.longitude);
  end if;

  return new;
end;
$$;

revoke all on function private.sync_campus_distance() from public, anon, authenticated;

drop trigger if exists trg_campuses_sync_distance on public.campuses;
create trigger trg_campuses_sync_distance
  before insert or update of latitude, longitude, is_benchmark on public.campuses
  for each row
  execute function private.sync_campus_distance();

create or replace function private.recalculate_distances_on_benchmark_move()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.campuses
    set distance_from_ubsi_km = private.haversine_km(new.latitude, new.longitude, latitude, longitude)
    where is_benchmark = false;
  return new;
end;
$$;

revoke all on function private.recalculate_distances_on_benchmark_move() from public, anon, authenticated;

drop trigger if exists trg_campuses_recalc_on_benchmark_move on public.campuses;
create trigger trg_campuses_recalc_on_benchmark_move
  after insert or update of latitude, longitude, is_benchmark on public.campuses
  for each row
  when (new.is_benchmark = true)
  execute function private.recalculate_distances_on_benchmark_move();

-- 6.3 updated_at triggers pada seluruh tabel
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

drop trigger if exists trg_campuses_updated_at on public.campuses;
create trigger trg_campuses_updated_at
  before update on public.campuses
  for each row execute function private.set_updated_at();

drop trigger if exists trg_campus_programs_updated_at on public.campus_programs;
create trigger trg_campus_programs_updated_at
  before update on public.campus_programs
  for each row execute function private.set_updated_at();

drop trigger if exists trg_student_enrollment_history_updated_at on public.student_enrollment_history;
create trigger trg_student_enrollment_history_updated_at
  before update on public.student_enrollment_history
  for each row execute function private.set_updated_at();

drop trigger if exists trg_social_content_metrics_updated_at on public.social_content_metrics;
create trigger trg_social_content_metrics_updated_at
  before update on public.social_content_metrics
  for each row execute function private.set_updated_at();

drop trigger if exists trg_markom_insights_updated_at on public.markom_insights;
create trigger trg_markom_insights_updated_at
  before update on public.markom_insights
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 7. SQL Views (Wajib security_invoker = true agar RLS tabel dasar tetap berlaku)
-- ============================================================================

-- 7.1 Konten medsos + Engagement Rate otomatis sesuai PRD 4.2
create or replace view public.social_content_metrics_with_er
with (security_invoker = true)
as
select
  m.id,
  m.campus_id,
  m.platform,
  m.title,
  m.post_url,
  m.published_date,
  m.views,
  m.likes,
  m.comments,
  coalesce(
    round(((m.likes + m.comments)::numeric / nullif(m.views, 0)) * 100, 2),
    0::numeric
  ) as engagement_rate,
  m.created_at,
  m.updated_at
from public.social_content_metrics m;

-- 7.2 Ringkasan KPI per kampus untuk Pop-up Peta (US-02) & Perbandingan (US-05)
create or replace view public.campus_summary_stats
with (security_invoker = true)
as
with prog as (
  select
    cp.campus_id,
    array_agg(distinct cp.program_cluster order by cp.program_cluster) as program_clusters,
    count(*)::integer as program_count,
    coalesce(sum(cp.active_students_latest), 0)::integer as program_students_sum
  from public.campus_programs cp
  group by cp.campus_id
),
latest_enroll as (
  select distinct on (eh.campus_id)
    eh.campus_id,
    eh.academic_period as latest_academic_period,
    eh.period_year_month as latest_period_year_month,
    eh.total_students as latest_total_students
  from public.student_enrollment_history eh
  order by eh.campus_id, eh.period_year_month desc
),
ig_stats as (
  select
    s.campus_id,
    count(*)::integer as ig_reels_count,
    round(avg(s.views))::bigint as ig_reels_avg_views,
    max(s.views)::bigint as ig_reels_max_views,
    round(avg(s.engagement_rate), 2) as ig_reels_avg_er
  from public.social_content_metrics_with_er s
  where s.platform = 'instagram_reels'
  group by s.campus_id
),
tt_stats as (
  select
    s.campus_id,
    count(*)::integer as tiktok_count,
    round(avg(s.views))::bigint as tiktok_avg_views,
    max(s.views)::bigint as tiktok_max_views,
    round(avg(s.engagement_rate), 2) as tiktok_avg_er
  from public.social_content_metrics_with_er s
  where s.platform = 'tiktok'
  group by s.campus_id
)
select
  c.id as campus_id,
  c.slug,
  coalesce(p.program_clusters, array[]::text[]) as program_clusters,
  coalesce(p.program_count, 0) as program_count,
  coalesce(le.latest_total_students, p.program_students_sum, 0) as latest_total_students,
  le.latest_academic_period,
  le.latest_period_year_month,
  coalesce(ig.ig_reels_count, 0) as ig_reels_count,
  coalesce(ig.ig_reels_avg_views, 0) as ig_reels_avg_views,
  coalesce(ig.ig_reels_max_views, 0) as ig_reels_max_views,
  coalesce(ig.ig_reels_avg_er, 0::numeric) as ig_reels_avg_er,
  coalesce(tt.tiktok_count, 0) as tiktok_count,
  coalesce(tt.tiktok_avg_views, 0) as tiktok_avg_views,
  coalesce(tt.tiktok_max_views, 0) as tiktok_max_views,
  coalesce(tt.tiktok_avg_er, 0::numeric) as tiktok_avg_er
from public.campuses c
left join prog p on p.campus_id = c.id
left join latest_enroll le on le.campus_id = c.id
left join ig_stats ig on ig.campus_id = c.id
left join tt_stats tt on tt.campus_id = c.id;

-- ============================================================================
-- 8. Explicit Grants (aman & konsisten baik Data API auto-grant ON maupun OFF)
-- ============================================================================

grant usage on schema public to authenticated, service_role;

revoke all on
  public.profiles,
  public.campuses,
  public.campus_programs,
  public.student_enrollment_history,
  public.social_content_metrics,
  public.markom_insights,
  public.social_content_metrics_with_er,
  public.campus_summary_stats
from public, anon;

grant select, insert, update, delete on
  public.profiles,
  public.campuses,
  public.campus_programs,
  public.student_enrollment_history,
  public.social_content_metrics,
  public.markom_insights
to authenticated, service_role;

grant select on
  public.social_content_metrics_with_er,
  public.campus_summary_stats
to authenticated, service_role;

-- ============================================================================
-- 9. Row Level Security (RLS) pada Seluruh 6 Tabel
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.campuses enable row level security;
alter table public.campus_programs enable row level security;
alter table public.student_enrollment_history enable row level security;
alter table public.social_content_metrics enable row level security;
alter table public.markom_insights enable row level security;

-- 9.1 profiles: viewer hanya baca profil sendiri; admin bisa kelola seluruh profil
drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin"
  on public.profiles
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
  on public.profiles
  for delete
  to authenticated
  using ((select private.is_admin()));

-- 9.2 campuses
drop policy if exists "campuses_select_internal" on public.campuses;
create policy "campuses_select_internal"
  on public.campuses
  for select
  to authenticated
  using ((select private.is_internal_user()));

drop policy if exists "campuses_insert_admin" on public.campuses;
create policy "campuses_insert_admin"
  on public.campuses
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "campuses_update_admin" on public.campuses;
create policy "campuses_update_admin"
  on public.campuses
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "campuses_delete_admin" on public.campuses;
create policy "campuses_delete_admin"
  on public.campuses
  for delete
  to authenticated
  using ((select private.is_admin()));

-- 9.3 campus_programs
drop policy if exists "campus_programs_select_internal" on public.campus_programs;
create policy "campus_programs_select_internal"
  on public.campus_programs
  for select
  to authenticated
  using ((select private.is_internal_user()));

drop policy if exists "campus_programs_insert_admin" on public.campus_programs;
create policy "campus_programs_insert_admin"
  on public.campus_programs
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "campus_programs_update_admin" on public.campus_programs;
create policy "campus_programs_update_admin"
  on public.campus_programs
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "campus_programs_delete_admin" on public.campus_programs;
create policy "campus_programs_delete_admin"
  on public.campus_programs
  for delete
  to authenticated
  using ((select private.is_admin()));

-- 9.4 student_enrollment_history
drop policy if exists "student_enrollment_history_select_internal" on public.student_enrollment_history;
create policy "student_enrollment_history_select_internal"
  on public.student_enrollment_history
  for select
  to authenticated
  using ((select private.is_internal_user()));

drop policy if exists "student_enrollment_history_insert_admin" on public.student_enrollment_history;
create policy "student_enrollment_history_insert_admin"
  on public.student_enrollment_history
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "student_enrollment_history_update_admin" on public.student_enrollment_history;
create policy "student_enrollment_history_update_admin"
  on public.student_enrollment_history
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "student_enrollment_history_delete_admin" on public.student_enrollment_history;
create policy "student_enrollment_history_delete_admin"
  on public.student_enrollment_history
  for delete
  to authenticated
  using ((select private.is_admin()));

-- 9.5 social_content_metrics
drop policy if exists "social_content_metrics_select_internal" on public.social_content_metrics;
create policy "social_content_metrics_select_internal"
  on public.social_content_metrics
  for select
  to authenticated
  using ((select private.is_internal_user()));

drop policy if exists "social_content_metrics_insert_admin" on public.social_content_metrics;
create policy "social_content_metrics_insert_admin"
  on public.social_content_metrics
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "social_content_metrics_update_admin" on public.social_content_metrics;
create policy "social_content_metrics_update_admin"
  on public.social_content_metrics
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "social_content_metrics_delete_admin" on public.social_content_metrics;
create policy "social_content_metrics_delete_admin"
  on public.social_content_metrics
  for delete
  to authenticated
  using ((select private.is_admin()));

-- 9.6 markom_insights
drop policy if exists "markom_insights_select_internal" on public.markom_insights;
create policy "markom_insights_select_internal"
  on public.markom_insights
  for select
  to authenticated
  using ((select private.is_internal_user()));

drop policy if exists "markom_insights_insert_admin" on public.markom_insights;
create policy "markom_insights_insert_admin"
  on public.markom_insights
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "markom_insights_update_admin" on public.markom_insights;
create policy "markom_insights_update_admin"
  on public.markom_insights
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "markom_insights_delete_admin" on public.markom_insights;
create policy "markom_insights_delete_admin"
  on public.markom_insights
  for delete
  to authenticated
  using ((select private.is_admin()));
