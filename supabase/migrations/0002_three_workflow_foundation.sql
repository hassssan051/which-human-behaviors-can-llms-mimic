-- This is an intentional clean break from the obsolete workflow portfolio.
-- The migration refuses to reinterpret any participant-linked legacy rows.
-- Archive/export and remove those rows explicitly before applying this migration.
do $$
begin
  if exists (select 1 from participants limit 1)
    or exists (select 1 from workflow_assignments limit 1)
    or exists (select 1 from workflow_runs limit 1)
    or exists (select 1 from semantic_events limit 1)
    or exists (select 1 from derived_measures limit 1)
  then
    raise exception using
      message = 'Legacy participant/workflow data detected. Archive it outside the active application and clear the legacy study rows before applying 0002_three_workflow_foundation.sql.',
      errcode = 'P0001';
  end if;
end $$;
--> statement-breakpoint

create type "public"."study_phase_v2" as enum ('test', 'study');
create type "public"."cohort_status" as enum ('draft', 'active', 'locked');
create type "public"."run_disposition_v2" as enum ('active', 'valid_ended', 'technical_invalid', 'withdrawn');
create type "public"."ending_status" as enum ('successful_finish', 'incomplete_finish', 'explicit_abandonment', 'administrative_action_limit', 'human_time_limit', 'technical_invalid_ending');
create type "public"."quality_status" as enum ('valid', 'missing_critical_evidence', 'technical_invalid');
create type "public"."measure_value_status" as enum ('valid', 'not_applicable', 'censored', 'technical_invalid', 'missing');
--> statement-breakpoint

alter table cohorts add column phase_v2 study_phase_v2;
update cohorts set phase_v2 = case when phase = 'test' then 'test'::study_phase_v2 else 'study'::study_phase_v2 end;
alter table cohorts alter column phase_v2 set not null;
alter table cohorts drop column phase;
alter table cohorts drop column debrief_content_id;
alter table cohorts add column status cohort_status not null default 'draft';
alter table cohorts add column workflow_versions jsonb not null default '{
  "course_configuration":"foundation-scaffold-1",
  "information_decision":"foundation-scaffold-1",
  "troubleshooting_recovery":"foundation-scaffold-1"
}'::jsonb;
alter table cohorts add column activated_at timestamp with time zone;
--> statement-breakpoint

alter table participants add column current_stage text not null default 'browser_gate';
alter table participants add column current_workflow_ordinal integer not null default 1;
alter table participants add column browser_gate_passed_at timestamp with time zone;
alter table participants add column browser_metadata jsonb;
alter table participants add column practice_completed_at timestamp with time zone;
alter table participants add column completed_at timestamp with time zone;
--> statement-breakpoint

alter table workflow_assignments rename column conditions to condition_variant;
create unique index assignment_participant_ordinal_unique on workflow_assignments using btree (participant_id, ordinal);
--> statement-breakpoint

drop table presentation_receipts;
drop table semantic_events;
drop table derived_measures;
--> statement-breakpoint

alter table workflow_runs drop column schema_version;
alter table workflow_runs drop column last_sequence;
alter table workflow_runs drop column exclusion_reason;
alter table workflow_runs drop column disposition;
alter table workflow_runs add column observation_schema_version text not null default 'three-workflow-observation-1';
alter table workflow_runs add column derivation_version text not null default 'scaffold-1';
alter table workflow_runs add column last_observation_index integer not null default 0;
alter table workflow_runs add column goal_current boolean not null default false;
alter table workflow_runs add column goal_achieved_ever boolean not null default false;
alter table workflow_runs add column commitment_state jsonb;
alter table workflow_runs add column ending_status ending_status;
alter table workflow_runs add column quality_status quality_status not null default 'valid';
alter table workflow_runs add column disposition_v2 run_disposition_v2 not null default 'active';
alter table workflow_runs add column technical_reason text;
--> statement-breakpoint

create table workflow_presentations (
  id text primary key,
  run_id uuid not null references workflow_runs(id) on delete cascade,
  ordinal integer not null,
  presentation jsonb not null,
  created_at timestamp with time zone not null default now()
);
create unique index presentation_run_ordinal_unique on workflow_presentations using btree (run_id, ordinal);
--> statement-breakpoint

create table presentation_receipts (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references workflow_runs(id) on delete cascade,
  presentation_id text not null references workflow_presentations(id),
  rendered_information_ids jsonb not null,
  rendered_action_ids jsonb not null,
  viewport_width integer not null,
  viewport_height integer not null,
  client_monotonic_timestamp real not null,
  tab_nonce_hash text not null,
  accepted_at timestamp with time zone not null default now()
);
create unique index receipt_run_presentation_unique on presentation_receipts using btree (run_id, presentation_id);
--> statement-breakpoint

create table workflow_observations (
  run_id uuid not null references workflow_runs(id) on delete cascade,
  observation_index integer not null,
  representation_evidence_id text,
  observation jsonb not null,
  server_timestamp timestamp with time zone not null default now(),
  primary key (run_id, observation_index)
);
create unique index observation_representation_evidence_unique on workflow_observations using btree (representation_evidence_id);
--> statement-breakpoint

create table idempotent_workflow_actions (
  run_id uuid not null references workflow_runs(id) on delete cascade,
  idempotency_key uuid not null,
  request_fingerprint text not null,
  observation_index integer not null,
  response jsonb not null,
  created_at timestamp with time zone not null default now(),
  primary key (run_id, idempotency_key)
);
--> statement-breakpoint

create table derived_measures (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references workflow_runs(id) on delete cascade,
  measure_id text not null,
  derivation_version text not null,
  status_v2 measure_value_status not null,
  value jsonb,
  numerator integer,
  denominator integer,
  evidence_observation_indexes jsonb not null
);
create unique index measure_run_id_version_unique on derived_measures using btree (run_id, measure_id, derivation_version);
--> statement-breakpoint

alter table facet_sums rename to facet_scores;
--> statement-breakpoint

create or replace function prevent_issued_assignment_mutation()
returns trigger language plpgsql as $$
begin
  if old.issued_at is not null and (
    old.workflow_id is distinct from new.workflow_id
    or old.ordinal is distinct from new.ordinal
    or old.sequence_id is distinct from new.sequence_id
    or old.workflow_version is distinct from new.workflow_version
    or old.condition_variant is distinct from new.condition_variant
  ) then
    raise exception 'Workflow assignments are immutable after code issuance';
  end if;
  return new;
end $$;
create trigger workflow_assignment_immutable_after_issue
before update on workflow_assignments
for each row execute function prevent_issued_assignment_mutation();
--> statement-breakpoint

alter table workflow_presentations enable row level security;
alter table presentation_receipts enable row level security;
alter table workflow_observations enable row level security;
alter table idempotent_workflow_actions enable row level security;
alter table derived_measures enable row level security;
revoke all on workflow_presentations, presentation_receipts, workflow_observations, idempotent_workflow_actions, derived_measures from anon, authenticated;
--> statement-breakpoint

drop type measure_status;
drop type run_disposition;
drop type study_phase;
