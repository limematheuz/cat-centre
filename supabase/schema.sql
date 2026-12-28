-- =============================================================================
-- CAT Centre (fisioterapiaosteopatia.cat)
-- Supabase Schema, Hardened RLS Policies & Private PDF Storage Bucket
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Private helper schema (never exposed via Data API)
-- -----------------------------------------------------------------------------
create schema if not exists private;

revoke all on schema private from PUBLIC, anon;
grant usage on schema private to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Body Zones (7 initial zones, extensible by Admin)
-- -----------------------------------------------------------------------------
create table if not exists public.body_zones (
  id text primary key,
  slug text not null unique,
  title_ca text not null,
  title_es text not null,
  title_en text not null default '',
  title_fr text not null default '',
  description_ca text not null default '',
  description_es text not null default '',
  description_en text not null default '',
  description_fr text not null default '',
  icon_name text not null default 'Activity',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. User Profiles (admin, worker, patient)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'worker', 'patient')) default 'patient',
  full_name text not null,
  login_code text not null unique,
  auth_email text not null unique,
  contact_email text,
  phone text,
  is_active boolean not null default true,
  first_enrolled_at timestamptz not null default now(),
  access_starts_at timestamptz not null default now(),
  expires_at timestamptz,
  last_password_reset_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_active_idx
  on public.profiles (role, is_active);

create index if not exists profiles_expires_at_idx
  on public.profiles (expires_at);

-- -----------------------------------------------------------------------------
-- 4. Security-definer helper functions in private schema
-- -----------------------------------------------------------------------------
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
    and exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and p.role = 'admin'
        and p.is_active = true
    )
  );
$$;

create or replace function private.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('admin', 'worker')
      and p.is_active = true
  );
$$;

create or replace function private.is_active_valid_patient()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'patient'
      and p.is_active = true
      and (p.expires_at is null or p.expires_at > now())
  );
$$;

revoke execute on function private.is_admin() from PUBLIC, anon;
revoke execute on function private.is_active_staff() from PUBLIC, anon;
revoke execute on function private.is_active_valid_patient() from PUBLIC, anon;

grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_active_staff() to authenticated;
grant execute on function private.is_active_valid_patient() to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Exercises (Zone + Level 1..5 + Video Embed + Private PDF path)
-- -----------------------------------------------------------------------------
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  zone_id text not null references public.body_zones(id) on delete cascade,
  level int not null check (level between 1 and 5),
  sort_order int not null default 0,
  title_ca text not null,
  title_es text not null,
  title_en text not null default '',
  title_fr text not null default '',
  summary_ca text not null default '',
  summary_es text not null default '',
  summary_en text not null default '',
  summary_fr text not null default '',
  instructions_ca text not null default '',
  instructions_es text not null default '',
  instructions_en text not null default '',
  instructions_fr text not null default '',
  dosage text not null default '',
  video_url text,
  video_provider text not null default 'none' check (video_provider in ('youtube', 'vimeo', 'none')),
  pdf_storage_path text,
  pdf_filename text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists exercises_zone_id_idx
  on public.exercises (zone_id);

create index if not exists exercises_zone_level_sort_idx
  on public.exercises (zone_id, level, sort_order);

-- -----------------------------------------------------------------------------
-- 6. Patient Subscriptions (Admin-only billing, renewals & notes)
-- -----------------------------------------------------------------------------
create table if not exists public.patient_subscriptions (
  patient_id uuid primary key references public.profiles(id) on delete cascade,
  payment_status text not null check (payment_status in ('paid', 'pending', 'exempt')) default 'pending',
  last_paid_at timestamptz,
  paid_until timestamptz,
  renewal_count int not null default 0,
  duration_months int not null default 2 check (duration_months between 1 and 24),
  admin_notes text not null default '',
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 7. Patient Exercise Assignments (Concrete per-patient access + note)
-- -----------------------------------------------------------------------------
create table if not exists public.patient_exercise_assignments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  patient_note text not null default '',
  assigned_by uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz not null default now(),
  unique (patient_id, exercise_id)
);

create index if not exists pea_patient_id_idx
  on public.patient_exercise_assignments (patient_id);

create index if not exists pea_exercise_id_idx
  on public.patient_exercise_assignments (exercise_id);

create index if not exists pea_assigned_by_idx
  on public.patient_exercise_assignments (assigned_by);

-- Helper for patient-scoped exercise check (avoids RLS recursion and caches per query)
create or replace function private.patient_has_exercise(target_exercise_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.patient_exercise_assignments a
    where a.patient_id = (select auth.uid())
      and a.exercise_id = target_exercise_id
  );
$$;

create or replace function private.patient_can_read_pdf(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    (select private.is_active_valid_patient())
    and exists (
      select 1
      from public.exercises e
      join public.patient_exercise_assignments a
        on a.exercise_id = e.id
      where a.patient_id = (select auth.uid())
        and e.pdf_storage_path = object_name
        and e.is_published = true
    )
  );
$$;

revoke execute on function private.patient_has_exercise(uuid) from PUBLIC, anon;
revoke execute on function private.patient_can_read_pdf(text) from PUBLIC, anon;
grant execute on function private.patient_has_exercise(uuid) to authenticated;
grant execute on function private.patient_can_read_pdf(text) to authenticated;

-- -----------------------------------------------------------------------------
-- 8. Public Reviews (with moderation queue)
-- -----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  therapy_tag text not null default 'Fisioteràpia',
  rating int not null default 5 check (rating between 1 and 5),
  quote text not null,
  source text not null default 'web' check (source in ('google', 'web')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists reviews_status_created_idx
  on public.reviews (status, created_at desc);

-- -----------------------------------------------------------------------------
-- 9. Updated_at trigger helper
-- -----------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

drop trigger if exists trg_exercises_updated_at on public.exercises;
create trigger trg_exercises_updated_at
  before update on public.exercises
  for each row execute function private.set_updated_at();

drop trigger if exists trg_patient_subscriptions_updated_at on public.patient_subscriptions;
create trigger trg_patient_subscriptions_updated_at
  before update on public.patient_subscriptions
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. Enable RLS & Explicit Grants
-- -----------------------------------------------------------------------------
alter table public.body_zones enable row level security;
alter table public.profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.patient_subscriptions enable row level security;
alter table public.patient_exercise_assignments enable row level security;
alter table public.reviews enable row level security;

revoke all on table public.body_zones from anon, authenticated;
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.exercises from anon, authenticated;
revoke all on table public.patient_subscriptions from anon, authenticated;
revoke all on table public.patient_exercise_assignments from anon, authenticated;
revoke all on table public.reviews from anon, authenticated;

grant select on table public.body_zones to anon;
grant select, insert, update, delete on table public.body_zones to authenticated;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.exercises to authenticated;
grant select, insert, update, delete on table public.patient_subscriptions to authenticated;
grant select, insert, update, delete on table public.patient_exercise_assignments to authenticated;

grant select, insert on table public.reviews to anon;
grant select, insert, update, delete on table public.reviews to authenticated;

-- -----------------------------------------------------------------------------
-- 11. RLS Policies — body_zones
-- -----------------------------------------------------------------------------
drop policy if exists "Anyone can read active body zones" on public.body_zones;
drop policy if exists "Admin full access select body zones" on public.body_zones;
drop policy if exists "Anon read active body zones" on public.body_zones;
create policy "Anon read active body zones"
  on public.body_zones for select to anon using (is_active = true);
drop policy if exists "Authenticated read body zones" on public.body_zones;
create policy "Authenticated read body zones"
  on public.body_zones for select to authenticated using (is_active = true or (select private.is_admin()));

drop policy if exists "Admin insert body zones" on public.body_zones;
create policy "Admin insert body zones"
  on public.body_zones
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin update body zones" on public.body_zones;
create policy "Admin update body zones"
  on public.body_zones
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admin delete body zones" on public.body_zones;
create policy "Admin delete body zones"
  on public.body_zones
  for delete
  to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 12. RLS Policies — profiles (Strict: self or admin only!)
-- -----------------------------------------------------------------------------
drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Admin read all profiles" on public.profiles;
drop policy if exists "Read own or admin all profiles" on public.profiles;
create policy "Read own or admin all profiles"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

drop policy if exists "Admin insert profiles" on public.profiles;
create policy "Admin insert profiles"
  on public.profiles
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin update profiles" on public.profiles;
create policy "Admin update profiles"
  on public.profiles
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admin delete profiles" on public.profiles;
create policy "Admin delete profiles"
  on public.profiles
  for delete
  to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 13. RLS Policies — exercises (Admin all, Staff published, Patient assigned & active/valid)
-- -----------------------------------------------------------------------------
drop policy if exists "Admin select all exercises" on public.exercises;
drop policy if exists "Staff select published exercises" on public.exercises;
drop policy if exists "Valid patients select assigned exercises" on public.exercises;
drop policy if exists "Authorized select exercises" on public.exercises;
create policy "Authorized select exercises"
  on public.exercises for select to authenticated
  using (
    (select private.is_admin())
    or (is_published = true and (select private.is_active_staff()))
    or (is_published = true and (select private.is_active_valid_patient()) and (select private.patient_has_exercise(id)))
  );

drop policy if exists "Admin insert exercises" on public.exercises;
create policy "Admin insert exercises"
  on public.exercises
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin update exercises" on public.exercises;
create policy "Admin update exercises"
  on public.exercises
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admin delete exercises" on public.exercises;
create policy "Admin delete exercises"
  on public.exercises
  for delete
  to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 14. RLS Policies — patient_subscriptions (Strictly Admin only)
-- -----------------------------------------------------------------------------
drop policy if exists "Admin select subscriptions" on public.patient_subscriptions;
create policy "Admin select subscriptions"
  on public.patient_subscriptions
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admin insert subscriptions" on public.patient_subscriptions;
create policy "Admin insert subscriptions"
  on public.patient_subscriptions
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin update subscriptions" on public.patient_subscriptions;
create policy "Admin update subscriptions"
  on public.patient_subscriptions
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admin delete subscriptions" on public.patient_subscriptions;
create policy "Admin delete subscriptions"
  on public.patient_subscriptions
  for delete
  to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 15. RLS Policies — patient_exercise_assignments
-- -----------------------------------------------------------------------------
drop policy if exists "Admin select assignments" on public.patient_exercise_assignments;
drop policy if exists "Valid patients select own assignments" on public.patient_exercise_assignments;
drop policy if exists "Read own or admin all assignments" on public.patient_exercise_assignments;
create policy "Read own or admin all assignments"
  on public.patient_exercise_assignments for select to authenticated
  using (
    (select private.is_admin())
    or (patient_id = (select auth.uid()) and (select private.is_active_valid_patient()))
  );

drop policy if exists "Admin insert assignments" on public.patient_exercise_assignments;
create policy "Admin insert assignments"
  on public.patient_exercise_assignments
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin update assignments" on public.patient_exercise_assignments;
create policy "Admin update assignments"
  on public.patient_exercise_assignments
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admin delete assignments" on public.patient_exercise_assignments;
create policy "Admin delete assignments"
  on public.patient_exercise_assignments
  for delete
  to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 16. RLS Policies — reviews
-- -----------------------------------------------------------------------------
drop policy if exists "Public can read approved reviews" on public.reviews;
drop policy if exists "Admin select all reviews" on public.reviews;
drop policy if exists "Anon read approved reviews" on public.reviews;
create policy "Anon read approved reviews"
  on public.reviews for select to anon using (status = 'approved');
drop policy if exists "Authenticated read reviews" on public.reviews;
create policy "Authenticated read reviews"
  on public.reviews for select to authenticated using (status = 'approved' or (select private.is_admin()));

drop policy if exists "Public can submit pending web reviews" on public.reviews;
drop policy if exists "Admin insert reviews" on public.reviews;
drop policy if exists "Anon submit pending web review" on public.reviews;
create policy "Anon submit pending web review"
  on public.reviews for insert to anon with check (status = 'pending' and source = 'web');
drop policy if exists "Authenticated insert review" on public.reviews;
create policy "Authenticated insert review"
  on public.reviews for insert to authenticated with check ((status = 'pending' and source = 'web') or (select private.is_admin()));

drop policy if exists "Admin update reviews" on public.reviews;
create policy "Admin update reviews"
  on public.reviews
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admin delete reviews" on public.reviews;
create policy "Admin delete reviews"
  on public.reviews
  for delete
  to authenticated
  using ((select private.is_admin()));

-- -----------------------------------------------------------------------------
-- 17. Private Storage Bucket: cat-exercise-pdfs
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cat-exercise-pdfs', 'cat-exercise-pdfs', false, 15728640, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = 15728640,
      allowed_mime_types = array['application/pdf'];

drop policy if exists "Admin read exercise pdfs" on storage.objects;
create policy "Admin read exercise pdfs"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'cat-exercise-pdfs'
    and (select private.is_admin())
  );

drop policy if exists "Staff read exercise pdfs" on storage.objects;
create policy "Staff read exercise pdfs"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'cat-exercise-pdfs'
    and (select private.is_active_staff())
  );

drop policy if exists "Valid patients read assigned exercise pdfs" on storage.objects;
create policy "Valid patients read assigned exercise pdfs"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'cat-exercise-pdfs'
    and (select private.patient_can_read_pdf(name))
  );

drop policy if exists "Admin upload exercise pdfs" on storage.objects;
create policy "Admin upload exercise pdfs"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'cat-exercise-pdfs'
    and (select private.is_admin())
  );

drop policy if exists "Admin update exercise pdfs" on storage.objects;
create policy "Admin update exercise pdfs"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'cat-exercise-pdfs'
    and (select private.is_admin())
  )
  with check (
    bucket_id = 'cat-exercise-pdfs'
    and (select private.is_admin())
  );

drop policy if exists "Admin delete exercise pdfs" on storage.objects;
create policy "Admin delete exercise pdfs"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'cat-exercise-pdfs'
    and (select private.is_admin())
  );
