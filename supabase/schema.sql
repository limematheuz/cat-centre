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
  privacy_accepted_at timestamptz,
  privacy_version text,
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

-- -----------------------------------------------------------------------------
-- 18. Live Google Reviews Sync Metadata & Realtime
-- -----------------------------------------------------------------------------
alter table public.reviews
  add column if not exists external_id text unique,
  add column if not exists author_avatar_url text,
  add column if not exists published_at timestamptz,
  add column if not exists google_maps_uri text;

create table if not exists public.google_reviews_meta (
  id text primary key default 'cat-centre',
  place_id text,
  rating numeric(2,1) not null default 5.0,
  user_rating_count int not null default 6,
  google_maps_uri text,
  last_synced_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.google_reviews_meta enable row level security;
grant select on table public.google_reviews_meta to anon, authenticated;

create policy "Anon read google reviews meta"
  on public.google_reviews_meta for select to anon using (true);

create policy "Authenticated read google reviews meta"
  on public.google_reviews_meta for select to authenticated using (true);

insert into public.google_reviews_meta (id, rating, user_rating_count)
values ('cat-centre', 5.0, 6)
on conflict (id) do nothing;

alter policy "Anon submit pending web review"
  on public.reviews
  with check (
    source = 'web'
    and status in ('pending', 'approved')
    and char_length(author_name) between 2 and 80
    and char_length(quote) between 5 and 800
  );

alter policy "Authenticated insert review"
  on public.reviews
  with check (
    (source = 'web' and status in ('pending', 'approved'))
    or (select private.is_admin())
  );

alter publication supabase_realtime add table public.reviews;


-- -----------------------------------------------------------------------------
-- 19. Automated Slot-Locking Appointments (Web + Admin + Workers)
-- -----------------------------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  appointment_date date not null,
  appointment_time text not null check (appointment_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  therapy_slug text not null default 'fisioterapia',
  therapy_title text not null,
  patient_name text not null check (char_length(patient_name) between 2 and 120),
  patient_phone text not null check (char_length(patient_phone) between 6 and 40),
  patient_email text,
  notes text not null default '',
  locale text not null default 'ca' check (locale in ('ca', 'es', 'en', 'fr')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  staff_notes text not null default '',
  handled_by uuid references public.profiles(id) on delete set null,
  privacy_accepted_at timestamptz not null default now(),
  privacy_version text not null default '1.0',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists appointments_active_slot_uidx
  on public.appointments (appointment_date, appointment_time)
  where status in ('pending', 'confirmed');

create index if not exists appointments_date_status_idx
  on public.appointments (appointment_date, status);

create index if not exists appointments_handled_by_idx
  on public.appointments (handled_by);

create trigger trg_appointments_updated_at
  before update on public.appointments
  for each row execute function private.set_updated_at();

alter table public.appointments enable row level security;

grant select, insert, update, delete on table public.appointments to authenticated;

create policy "Staff select appointments"
  on public.appointments for select to authenticated
  using ((select private.is_active_staff()));

create policy "Staff insert appointments"
  on public.appointments for insert to authenticated
  with check ((select private.is_active_staff()));

create policy "Staff update appointments"
  on public.appointments for update to authenticated
  using ((select private.is_active_staff()))
  with check ((select private.is_active_staff()));

create policy "Admin delete appointments"
  on public.appointments for delete to authenticated
  using ((select private.is_admin()));

create or replace function public.get_booked_slots(target_date date)
returns table (appointment_time text)
language sql
stable
security definer
set search_path = ''
as $$
  select a.appointment_time
  from public.appointments a
  where a.appointment_date = target_date
    and a.status in ('pending', 'confirmed')
  order by a.appointment_time asc;
$$;

grant execute on function public.get_booked_slots(date) to anon, authenticated;

-- First-login RGPD acceptance proof RPC for authenticated portal users
create or replace function public.accept_portal_privacy(policy_version text default '1.0')
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ts timestamptz;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  update public.profiles
  set
    privacy_accepted_at = coalesce(privacy_accepted_at, now()),
    privacy_version = coalesce(nullif(trim(policy_version), ''), '1.0'),
    updated_at = now()
  where id = v_uid
    and is_active = true
  returning privacy_accepted_at into v_ts;

  if v_ts is null then
    raise exception 'Active profile not found';
  end if;

  return v_ts;
end;
$$;

revoke execute on function public.accept_portal_privacy(text) from PUBLIC, anon;
grant execute on function public.accept_portal_privacy(text) to authenticated;

-- -----------------------------------------------------------------------------
-- 20. Login Identifier Resolver RPC (supports changed auth_email via login_code)
-- -----------------------------------------------------------------------------
create or replace function public.resolve_login_email(p_identifier text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_clean text := lower(trim(coalesce(p_identifier, '')));
  v_found text;
  v_slug text;
begin
  if v_clean = '' then
    return '';
  end if;
  if position('@' in v_clean) > 0 then
    return v_clean;
  end if;
  select p.auth_email into v_found
  from public.profiles p
  where p.login_code = v_clean
  limit 1;
  if v_found is not null then
    return v_found;
  end if;
  v_slug := regexp_replace(v_clean, '\s+', '-', 'g');
  return v_slug || '@pacients.catcentre.local';
end;
$$;

revoke execute on function public.resolve_login_email(text) from PUBLIC;
grant execute on function public.resolve_login_email(text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 21. Safe Patient Roster RPC for Staff Routine Assignment (zero billing exposure)
-- -----------------------------------------------------------------------------
create or replace function public.staff_list_patients_for_routines()
returns table (
  id uuid,
  full_name text,
  login_code text,
  is_active boolean,
  first_enrolled_at timestamptz,
  expires_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select private.is_active_staff()) then
    raise exception 'Permís denegat';
  end if;
  return query
  select
    p.id,
    p.full_name,
    p.login_code,
    p.is_active,
    p.first_enrolled_at,
    p.expires_at
  from public.profiles p
  where p.role = 'patient'
  order by p.full_name asc;
end;
$$;

revoke execute on function public.staff_list_patients_for_routines() from PUBLIC, anon;
grant execute on function public.staff_list_patients_for_routines() to authenticated;

-- -----------------------------------------------------------------------------
-- 22. Staff Routine Assignment RLS on patient_exercise_assignments
-- -----------------------------------------------------------------------------
drop policy if exists "Admin select assignments" on public.patient_exercise_assignments;
drop policy if exists "Valid patients select own assignments" on public.patient_exercise_assignments;
drop policy if exists "Read own or admin all assignments" on public.patient_exercise_assignments;
drop policy if exists "Read own or staff all assignments" on public.patient_exercise_assignments;
create policy "Read own or staff all assignments"
  on public.patient_exercise_assignments for select to authenticated
  using (
    (select private.is_active_staff())
    or (patient_id = (select auth.uid()) and (select private.is_active_valid_patient()))
  );

create or replace function private.is_patient_user(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = p_user_id
      and role = 'patient'
  );
$$;

revoke execute on function private.is_patient_user(uuid) from public, anon;
grant execute on function private.is_patient_user(uuid) to authenticated;

drop policy if exists "Admin insert assignments" on public.patient_exercise_assignments;
drop policy if exists "Staff insert assignments" on public.patient_exercise_assignments;
create policy "Staff insert assignments"
  on public.patient_exercise_assignments
  for insert
  to authenticated
  with check (
    (select private.is_active_staff())
    and (select private.is_patient_user(patient_id))
  );

drop policy if exists "Admin update assignments" on public.patient_exercise_assignments;
drop policy if exists "Staff update assignments" on public.patient_exercise_assignments;
create policy "Staff update assignments"
  on public.patient_exercise_assignments
  for update
  to authenticated
  using ((select private.is_active_staff()))
  with check ((select private.is_active_staff()));

drop policy if exists "Admin delete assignments" on public.patient_exercise_assignments;
drop policy if exists "Staff delete assignments" on public.patient_exercise_assignments;
create policy "Staff delete assignments"
  on public.patient_exercise_assignments
  for delete
  to authenticated
  using ((select private.is_active_staff()));

-- -----------------------------------------------------------------------------
-- 23. Calendar Events Table + RLS + Updated get_booked_slots
-- -----------------------------------------------------------------------------
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '',
  start_at timestamptz not null,
  end_at timestamptz not null,
  all_day boolean not null default false,
  location text not null default '',
  color text not null default 'sky' check (color in ('sky', 'amber', 'violet', 'rose', 'emerald', 'orange')),
  blocks_public_slots boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_at >= start_at)
);

create index if not exists calendar_events_range_idx
  on public.calendar_events (start_at, end_at);

create index if not exists calendar_events_created_by_idx
  on public.calendar_events (created_by);

drop trigger if exists trg_calendar_events_updated_at on public.calendar_events;
create trigger trg_calendar_events_updated_at
  before update on public.calendar_events
  for each row execute function private.set_updated_at();

alter table public.calendar_events enable row level security;
revoke all on table public.calendar_events from anon, authenticated;
grant select, insert, update, delete on table public.calendar_events to authenticated;

drop policy if exists "Staff select calendar events" on public.calendar_events;
create policy "Staff select calendar events"
  on public.calendar_events for select to authenticated
  using ((select private.is_active_staff()));

drop policy if exists "Staff insert calendar events" on public.calendar_events;
create policy "Staff insert calendar events"
  on public.calendar_events for insert to authenticated
  with check ((select private.is_active_staff()));

drop policy if exists "Staff update calendar events" on public.calendar_events;
create policy "Staff update calendar events"
  on public.calendar_events for update to authenticated
  using ((select private.is_active_staff()))
  with check ((select private.is_active_staff()));

drop policy if exists "Admin or owner delete calendar events" on public.calendar_events;
create policy "Admin or owner delete calendar events"
  on public.calendar_events for delete to authenticated
  using (
    (select private.is_admin())
    or ((select private.is_active_staff()) and created_by = (select auth.uid()))
  );

create or replace function public.get_booked_slots(target_date date)
returns table (appointment_time text)
language sql
stable
security definer
set search_path = ''
as $$
  with clinic_slots as (
    select s.slot_time
    from (
      values
        ('09:00'), ('10:00'), ('11:00'), ('12:00'), ('13:00'),
        ('14:00'), ('15:00'), ('16:00'), ('17:00'), ('18:00')
    ) as s(slot_time)
    where (
      (extract(dow from target_date) between 1 and 5)
      or (extract(dow from target_date) = 6 and s.slot_time in ('10:00', '11:00', '12:00', '13:00'))
    )
  ),
  appt_slots as (
    select a.appointment_time
    from public.appointments a
    where a.appointment_date = target_date
      and a.status in ('pending', 'confirmed')
  ),
  event_slots as (
    select cs.slot_time as appointment_time
    from clinic_slots cs
    where exists (
      select 1
      from public.calendar_events ce
      where ce.blocks_public_slots = true
        and (
          (
            ce.all_day = true
            and target_date between (ce.start_at at time zone 'Europe/Madrid')::date
                                and (ce.end_at at time zone 'Europe/Madrid')::date
          )
          or (
            ce.all_day = false
            and ((target_date::text || ' ' || cs.slot_time || ':00')::timestamp at time zone 'Europe/Madrid') < ce.end_at
            and (((target_date::text || ' ' || cs.slot_time || ':00')::timestamp + interval '60 minutes') at time zone 'Europe/Madrid') > ce.start_at
          )
        )
    )
  )
  select appointment_time from appt_slots
  union
  select appointment_time from event_slots
  order by appointment_time asc;
$$;

grant execute on function public.get_booked_slots(date) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 24. Personalized Routine Columns on patient_exercise_assignments
-- -----------------------------------------------------------------------------
alter table public.patient_exercise_assignments
  add column if not exists custom_sets int not null default 3 check (custom_sets between 1 and 20),
  add column if not exists custom_reps text not null default '10 reps',
  add column if not exists estimated_minutes int not null default 4 check (estimated_minutes between 1 and 90),
  add column if not exists scheduled_days int[] not null default array[1,2,3,4,5],
  add column if not exists therapist_name text not null default 'Pere Pallejà',
  add column if not exists program_title text not null default 'Plan de Recuperación Activa';

-- -----------------------------------------------------------------------------
-- 25. Daily Patient Exercise Completion & Pain Tracking Logs
-- -----------------------------------------------------------------------------
create table if not exists public.patient_exercise_logs (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  completed_date date not null default current_date,
  pain_score int check (pain_score between 0 and 10),
  feedback_note text not null default '',
  created_at timestamptz not null default now(),
  unique (patient_id, exercise_id, completed_date)
);

create index if not exists pel_patient_date_idx
  on public.patient_exercise_logs (patient_id, completed_date desc);

create index if not exists pel_exercise_id_idx
  on public.patient_exercise_logs (exercise_id);

alter table public.patient_exercise_logs enable row level security;
revoke all on table public.patient_exercise_logs from anon, authenticated;
grant select, insert, update, delete on table public.patient_exercise_logs to authenticated;

drop policy if exists "Patient or staff read exercise logs" on public.patient_exercise_logs;
create policy "Patient or staff read exercise logs"
  on public.patient_exercise_logs for select to authenticated
  using (
    (select private.is_active_staff())
    or (patient_id = (select auth.uid()) and (select private.is_active_valid_patient()))
  );

drop policy if exists "Valid patient insert own exercise logs" on public.patient_exercise_logs;
create policy "Valid patient insert own exercise logs"
  on public.patient_exercise_logs for insert to authenticated
  with check (
    patient_id = (select auth.uid())
    and (select private.is_active_valid_patient())
  );

drop policy if exists "Valid patient update own exercise logs" on public.patient_exercise_logs;
create policy "Valid patient update own exercise logs"
  on public.patient_exercise_logs for update to authenticated
  using (
    patient_id = (select auth.uid())
    and (select private.is_active_valid_patient())
  )
  with check (
    patient_id = (select auth.uid())
    and (select private.is_active_valid_patient())
  );

drop policy if exists "Valid patient delete own exercise logs" on public.patient_exercise_logs;
create policy "Valid patient delete own exercise logs"
  on public.patient_exercise_logs for delete to authenticated
  using (
    patient_id = (select auth.uid())
    and (select private.is_active_valid_patient())
  );

-- -----------------------------------------------------------------------------
-- 26. Safe Patient Upcoming Appointments RPC (own email/phone only)
-- -----------------------------------------------------------------------------
create or replace function public.get_my_upcoming_appointments()
returns table (
  id uuid,
  appointment_date date,
  appointment_time text,
  therapy_slug text,
  therapy_title text,
  status text,
  notes text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_auth_email text;
  v_contact_email text;
  v_phone_digits text;
begin
  if v_uid is null then
    return;
  end if;

  select
    lower(coalesce(p.auth_email, '')),
    lower(coalesce(p.contact_email, '')),
    regexp_replace(coalesce(p.phone, ''), '\D', '', 'g')
  into v_auth_email, v_contact_email, v_phone_digits
  from public.profiles p
  where p.id = v_uid
    and p.is_active = true;

  return query
  select
    a.id,
    a.appointment_date,
    a.appointment_time,
    a.therapy_slug,
    a.therapy_title,
    a.status,
    a.notes
  from public.appointments a
  where a.appointment_date >= current_date
    and a.status in ('pending', 'confirmed')
    and (
      (v_auth_email <> '' and lower(coalesce(a.patient_email, '')) = v_auth_email)
      or (v_contact_email <> '' and lower(coalesce(a.patient_email, '')) = v_contact_email)
      or (length(v_phone_digits) >= 7 and right(regexp_replace(coalesce(a.patient_phone, ''), '\D', '', 'g'), 9) = right(v_phone_digits, 9))
    )
  order by a.appointment_date asc, a.appointment_time asc
  limit 10;
end;
$$;

revoke execute on function public.get_my_upcoming_appointments() from PUBLIC, anon;
grant execute on function public.get_my_upcoming_appointments() to authenticated;
