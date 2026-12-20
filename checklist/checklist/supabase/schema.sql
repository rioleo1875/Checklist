-- checklist: Supabase schema
-- Run in the Supabase SQL editor (or via `supabase db push`).

-- ---------- Enums ----------
create type application_status as enum
  ('Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected');

create type role_type as enum
  ('Full-Time', 'Internship', 'Part-Time', 'Contract');

create type event_type as enum
  ('deadline', 'interview', 'follow_up');

-- ---------- updated_at trigger ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- applications ----------
create table public.applications (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid()
                     references auth.users (id) on delete cascade,
  company_name     text not null check (char_length(trim(company_name)) > 0),
  job_title        text not null check (char_length(trim(job_title)) > 0),
  role_type        role_type not null default 'Full-Time',
  location         text,
  application_url  text,
  status           application_status not null default 'Saved',
  applied_date     date,
  deadline_date    date,
  interview_date   timestamptz,
  follow_up_date   date,
  salary_details   text,
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index applications_user_idx          on public.applications (user_id);
create index applications_user_status_idx   on public.applications (user_id, status);
create index applications_user_deadline_idx on public.applications (user_id, deadline_date);
create index applications_user_updated_idx  on public.applications (user_id, updated_at desc);

create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

-- ---------- checklist_items ----------
create table public.checklist_items (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null
                    references public.applications (id) on delete cascade,
  user_id         uuid not null default auth.uid()
                    references auth.users (id) on delete cascade,
  title           text not null check (char_length(trim(title)) > 0),
  is_completed    boolean not null default false,
  position        integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index checklist_items_application_idx on public.checklist_items (application_id, position);
create index checklist_items_user_idx        on public.checklist_items (user_id);

create trigger checklist_items_set_updated_at
  before update on public.checklist_items
  for each row execute function public.set_updated_at();

-- Keep checklist_items.user_id consistent with its parent application,
-- so a user can never attach items to someone else's application.
create or replace function public.enforce_checklist_owner()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.applications a
    where a.id = new.application_id and a.user_id = new.user_id
  ) then
    raise exception 'application does not belong to this user';
  end if;
  return new;
end;
$$;

create trigger checklist_items_enforce_owner
  before insert or update of application_id, user_id on public.checklist_items
  for each row execute function public.enforce_checklist_owner();

-- ---------- Calendar events (view) ----------
-- Deadlines, interviews and follow-ups are stored as date columns on
-- applications and unioned here for the calendar. security_invoker makes the
-- view respect the caller's RLS policies.
create or replace view public.calendar_events
with (security_invoker = true) as
  select id as application_id, user_id, 'deadline'::event_type as type,
         deadline_date::timestamptz as event_at, company_name, job_title
  from public.applications where deadline_date is not null
  union all
  select id, user_id, 'interview'::event_type,
         interview_date, company_name, job_title
  from public.applications where interview_date is not null
  union all
  select id, user_id, 'follow_up'::event_type,
         follow_up_date::timestamptz, company_name, job_title
  from public.applications where follow_up_date is not null;

-- ---------- Row Level Security ----------
alter table public.applications    enable row level security;
alter table public.checklist_items enable row level security;

-- applications
create policy "applications_select_own" on public.applications
  for select to authenticated using (auth.uid() = user_id);
create policy "applications_insert_own" on public.applications
  for insert to authenticated with check (auth.uid() = user_id);
create policy "applications_update_own" on public.applications
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "applications_delete_own" on public.applications
  for delete to authenticated using (auth.uid() = user_id);

-- checklist_items
create policy "checklist_select_own" on public.checklist_items
  for select to authenticated using (auth.uid() = user_id);
create policy "checklist_insert_own" on public.checklist_items
  for insert to authenticated with check (auth.uid() = user_id);
create policy "checklist_update_own" on public.checklist_items
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "checklist_delete_own" on public.checklist_items
  for delete to authenticated using (auth.uid() = user_id);
