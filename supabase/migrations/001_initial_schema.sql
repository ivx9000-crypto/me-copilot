-- =====================================================
-- Supabase SQL schema for a multi-tenant AI-powered M&E SaaS app
-- Tables:
-- organisations, users, projects, indicators, targets, actuals,
-- reports, actions, ai_outputs
--
-- Security model:
-- - Every business table includes organisation_id.
-- - users table maps authenticated Supabase users to organisations.
-- - RLS policies restrict access to rows belonging to the user's organisation(s).
-- =====================================================

create extension if not exists "uuid-ossp";

-- =====================================================
-- ENUM TYPES
-- =====================================================

do $$ begin
  create type user_role as enum ('owner', 'admin', 'manager', 'viewer');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type indicator_direction as enum ('increase', 'decrease', 'maintain');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type report_status as enum ('draft', 'reviewed', 'approved', 'submitted');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type action_status as enum ('not_started', 'in_progress', 'completed', 'overdue', 'cancelled');
exception when duplicate_object then null;
end $$;

-- =====================================================
-- UPDATED AT TRIGGER FUNCTION
-- =====================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =====================================================
-- ORGANISATIONS
-- =====================================================

create table if not exists public.organisations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  organisation_type text,
  country text,
  sector text,
  billing_plan text default 'free',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_organisations_updated_at
before update on public.organisations
for each row execute function public.set_updated_at();

-- =====================================================
-- USERS / ORGANISATION MEMBERSHIP
-- This table is intentionally named users because it was requested.
-- It should be treated as a profile and membership table linked to auth.users.
-- =====================================================

create table if not exists public.users (
  id uuid primary key default uuid_generate_v4(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role user_role not null default 'viewer',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organisation_id, auth_user_id)
);

create index if not exists idx_users_organisation_id on public.users(organisation_id);
create index if not exists idx_users_auth_user_id on public.users(auth_user_id);

create trigger set_users_updated_at
before update on public.users
for each row execute function public.set_updated_at();

-- =====================================================
-- HELPER FUNCTIONS FOR RLS
-- =====================================================

create or replace function public.is_org_member(org_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    where u.organisation_id = org_id
      and u.auth_user_id = auth.uid()
      and u.is_active = true
  );
$$;

create or replace function public.has_org_role(org_id uuid, allowed_roles user_role[])
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    where u.organisation_id = org_id
      and u.auth_user_id = auth.uid()
      and u.is_active = true
      and u.role = any(allowed_roles)
  );
$$;

-- =====================================================
-- PROJECTS
-- =====================================================

create table if not exists public.projects (
  id uuid primary key default uuid_generate_v4(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  name text not null,
  code text,
  donor text,
  sector text,
  country text,
  start_date date,
  end_date date,
  description text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organisation_id, code)
);

create index if not exists idx_projects_organisation_id on public.projects(organisation_id);

create trigger set_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

-- =====================================================
-- INDICATORS
-- =====================================================

create table if not exists public.indicators (
  id uuid primary key default uuid_generate_v4(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  code text not null,
  name text not null,
  definition text,
  objective text,
  unit text not null default 'number',
  baseline_value numeric,
  baseline_year text,
  direction indicator_direction not null default 'increase',
  data_source text,
  collection_frequency text,
  responsible_person text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organisation_id, project_id, code)
);

create index if not exists idx_indicators_organisation_id on public.indicators(organisation_id);
create index if not exists idx_indicators_project_id on public.indicators(project_id);

create trigger set_indicators_updated_at
before update on public.indicators
for each row execute function public.set_updated_at();

-- =====================================================
-- TARGETS
-- =====================================================

create table if not exists public.targets (
  id uuid primary key default uuid_generate_v4(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  indicator_id uuid not null references public.indicators(id) on delete cascade,
  period text not null,
  period_start date,
  period_end date,
  target_value numeric not null,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organisation_id, indicator_id, period)
);

create index if not exists idx_targets_organisation_id on public.targets(organisation_id);
create index if not exists idx_targets_project_id on public.targets(project_id);
create index if not exists idx_targets_indicator_id on public.targets(indicator_id);

create trigger set_targets_updated_at
before update on public.targets
for each row execute function public.set_updated_at();

-- =====================================================
-- ACTUALS
-- =====================================================

create table if not exists public.actuals (
  id uuid primary key default uuid_generate_v4(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  indicator_id uuid not null references public.indicators(id) on delete cascade,
  period text not null,
  period_start date,
  period_end date,
  actual_value numeric not null,
  evidence_note text,
  source_document_url text,
  entered_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organisation_id, indicator_id, period)
);

create index if not exists idx_actuals_organisation_id on public.actuals(organisation_id);
create index if not exists idx_actuals_project_id on public.actuals(project_id);
create index if not exists idx_actuals_indicator_id on public.actuals(indicator_id);

create trigger set_actuals_updated_at
before update on public.actuals
for each row execute function public.set_updated_at();

-- =====================================================
-- REPORTS
-- =====================================================

create table if not exists public.reports (
  id uuid primary key default uuid_generate_v4(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  reporting_period text not null,
  status report_status not null default 'draft',
  content jsonb not null default '{}'::jsonb,
  generated_by uuid references auth.users(id) on delete set null,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reports_organisation_id on public.reports(organisation_id);
create index if not exists idx_reports_project_id on public.reports(project_id);

create trigger set_reports_updated_at
before update on public.reports
for each row execute function public.set_updated_at();

-- =====================================================
-- ACTIONS
-- =====================================================

create table if not exists public.actions (
  id uuid primary key default uuid_generate_v4(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  indicator_id uuid references public.indicators(id) on delete set null,
  title text not null,
  description text,
  owner_name text,
  owner_user_id uuid references auth.users(id) on delete set null,
  due_date date,
  priority text not null default 'medium',
  status action_status not null default 'not_started',
  completion_note text,
  completed_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_actions_organisation_id on public.actions(organisation_id);
create index if not exists idx_actions_project_id on public.actions(project_id);
create index if not exists idx_actions_indicator_id on public.actions(indicator_id);
create index if not exists idx_actions_due_date on public.actions(due_date);

create trigger set_actions_updated_at
before update on public.actions
for each row execute function public.set_updated_at();

-- =====================================================
-- AI OUTPUTS
-- Stores AI-generated M&E outputs such as reports, indicator reviews,
-- recommendations, action summaries, and variance narratives.
-- =====================================================

create table if not exists public.ai_outputs (
  id uuid primary key default uuid_generate_v4(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  report_id uuid references public.reports(id) on delete set null,
  output_type text not null,
  input_payload jsonb not null default '{}'::jsonb,
  output_payload jsonb not null default '{}'::jsonb,
  model_name text,
  generated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_outputs_organisation_id on public.ai_outputs(organisation_id);
create index if not exists idx_ai_outputs_project_id on public.ai_outputs(project_id);
create index if not exists idx_ai_outputs_report_id on public.ai_outputs(report_id);

-- =====================================================
-- DATA CONSISTENCY TRIGGERS
-- Ensures child records inherit the correct organisation_id and project_id.
-- =====================================================

create or replace function public.sync_indicator_org()
returns trigger
language plpgsql
as $$
begin
  select p.organisation_id into new.organisation_id
  from public.projects p
  where p.id = new.project_id;

  return new;
end;
$$;

create or replace function public.sync_target_org_project()
returns trigger
language plpgsql
as $$
begin
  select i.organisation_id, i.project_id
  into new.organisation_id, new.project_id
  from public.indicators i
  where i.id = new.indicator_id;

  return new;
end;
$$;

create or replace function public.sync_actual_org_project()
returns trigger
language plpgsql
as $$
begin
  select i.organisation_id, i.project_id
  into new.organisation_id, new.project_id
  from public.indicators i
  where i.id = new.indicator_id;

  return new;
end;
$$;

create or replace function public.sync_action_org()
returns trigger
language plpgsql
as $$
begin
  select p.organisation_id into new.organisation_id
  from public.projects p
  where p.id = new.project_id;

  return new;
end;
$$;

create or replace function public.sync_report_org()
returns trigger
language plpgsql
as $$
begin
  select p.organisation_id into new.organisation_id
  from public.projects p
  where p.id = new.project_id;

  return new;
end;
$$;

create trigger sync_indicator_org_before_write
before insert or update of project_id on public.indicators
for each row execute function public.sync_indicator_org();

create trigger sync_target_org_project_before_write
before insert or update of indicator_id on public.targets
for each row execute function public.sync_target_org_project();

create trigger sync_actual_org_project_before_write
before insert or update of indicator_id on public.actuals
for each row execute function public.sync_actual_org_project();

create trigger sync_action_org_before_write
before insert or update of project_id on public.actions
for each row execute function public.sync_action_org();

create trigger sync_report_org_before_write
before insert or update of project_id on public.reports
for each row execute function public.sync_report_org();

-- =====================================================
-- ENABLE ROW LEVEL SECURITY
-- =====================================================

alter table public.organisations enable row level security;
alter table public.users enable row level security;
alter table public.projects enable row level security;
alter table public.indicators enable row level security;
alter table public.targets enable row level security;
alter table public.actuals enable row level security;
alter table public.reports enable row level security;
alter table public.actions enable row level security;
alter table public.ai_outputs enable row level security;

-- =====================================================
-- RLS POLICIES
-- =====================================================

-- Organisations
create policy "Users can view their organisations"
on public.organisations
for select
using (public.is_org_member(id));

create policy "Authenticated users can create organisations"
on public.organisations
for insert
to authenticated
with check (created_by = auth.uid());

create policy "Owners and admins can update organisations"
on public.organisations
for update
using (public.has_org_role(id, array['owner','admin']::user_role[]))
with check (public.has_org_role(id, array['owner','admin']::user_role[]));

-- Users / membership
create policy "Users can view members in their organisations"
on public.users
for select
using (public.is_org_member(organisation_id));

create policy "Owners and admins can manage organisation members"
on public.users
for all
using (public.has_org_role(organisation_id, array['owner','admin']::user_role[]))
with check (public.has_org_role(organisation_id, array['owner','admin']::user_role[]));

-- Projects
create policy "Users can view projects in their organisations"
on public.projects
for select
using (public.is_org_member(organisation_id));

create policy "Managers can manage projects in their organisations"
on public.projects
for all
using (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]))
with check (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]));

-- Indicators
create policy "Users can view indicators in their organisations"
on public.indicators
for select
using (public.is_org_member(organisation_id));

create policy "Managers can manage indicators in their organisations"
on public.indicators
for all
using (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]))
with check (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]));

-- Targets
create policy "Users can view targets in their organisations"
on public.targets
for select
using (public.is_org_member(organisation_id));

create policy "Managers can manage targets in their organisations"
on public.targets
for all
using (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]))
with check (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]));

-- Actuals
create policy "Users can view actuals in their organisations"
on public.actuals
for select
using (public.is_org_member(organisation_id));

create policy "Managers can manage actuals in their organisations"
on public.actuals
for all
using (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]))
with check (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]));

-- Reports
create policy "Users can view reports in their organisations"
on public.reports
for select
using (public.is_org_member(organisation_id));

create policy "Managers can manage reports in their organisations"
on public.reports
for all
using (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]))
with check (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]));

-- Actions
create policy "Users can view actions in their organisations"
on public.actions
for select
using (public.is_org_member(organisation_id));

create policy "Managers can manage actions in their organisations"
on public.actions
for all
using (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]))
with check (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]));

-- AI Outputs
create policy "Users can view AI outputs in their organisations"
on public.ai_outputs
for select
using (public.is_org_member(organisation_id));

create policy "Managers can create AI outputs in their organisations"
on public.ai_outputs
for insert
with check (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]));

create policy "Managers can update AI outputs in their organisations"
on public.ai_outputs
for update
using (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]))
with check (public.has_org_role(organisation_id, array['owner','admin','manager']::user_role[]));

-- =====================================================
-- SQL VIEWS
-- =====================================================

-- 1. Target vs Actual View
create or replace view public.vw_target_vs_actual as
select
  t.organisation_id,
  t.project_id,
  t.indicator_id,
  i.code as indicator_code,
  i.name as indicator_name,
  i.unit,
  t.period,
  t.target_value,
  a.actual_value,
  i.direction,
  t.period_start,
  t.period_end
from public.targets t
join public.indicators i
  on i.id = t.indicator_id
left join public.actuals a
  on a.organisation_id = t.organisation_id
 and a.indicator_id = t.indicator_id
 and a.period = t.period;

-- 2. Variance View
create or replace view public.vw_variance as
select
  organisation_id,
  project_id,
  indicator_id,
  indicator_code,
  indicator_name,
  unit,
  period,
  target_value,
  actual_value,
  case
    when actual_value is null then null
    when direction = 'decrease' then target_value - actual_value
    else actual_value - target_value
  end as variance_value,
  direction,
  period_start,
  period_end
from public.vw_target_vs_actual;

-- 3. Percentage Achievement View
create or replace view public.vw_percentage_achievement as
select
  organisation_id,
  project_id,
  indicator_id,
  indicator_code,
  indicator_name,
  unit,
  period,
  target_value,
  actual_value,
  variance_value,
  case
    when target_value is null or target_value = 0 or actual_value is null then null
    when direction = 'decrease' and actual_value = 0 then 100
    when direction = 'decrease' then round((target_value / nullif(actual_value, 0)) * 100, 2)
    else round((actual_value / target_value) * 100, 2)
  end as percentage_achievement,
  case
    when actual_value is null then 'no_actual_reported'
    when target_value is null or target_value = 0 then 'no_valid_target'
    when direction = 'decrease' and actual_value <= target_value then 'met_or_exceeded'
    when direction in ('increase', 'maintain') and actual_value >= target_value then 'met_or_exceeded'
    when direction in ('increase', 'maintain') and actual_value >= (target_value * 0.8) then 'at_risk'
    when direction = 'decrease' and actual_value <= (target_value * 1.2) then 'at_risk'
    else 'off_track'
  end as performance_status,
  direction,
  period_start,
  period_end
from public.vw_variance;

-- =====================================================
-- VIEW SECURITY NOTE
-- =====================================================
-- In Supabase/Postgres, views can run with definer privileges by default.
-- For stricter tenant isolation, query these views from authenticated clients
-- only if RLS is properly enforced on underlying tables and your Postgres
-- version supports security_invoker views.
--
-- If supported, enable security invoker behaviour as below:

alter view public.vw_target_vs_actual set (security_invoker = true);
alter view public.vw_variance set (security_invoker = true);
alter view public.vw_percentage_achievement set (security_invoker = true);

-- =====================================================
-- OPTIONAL SAMPLE QUERY
-- =====================================================

-- select *
-- from public.vw_percentage_achievement
-- where organisation_id = 'your-organisation-id'
-- order by project_id, indicator_code, period;
