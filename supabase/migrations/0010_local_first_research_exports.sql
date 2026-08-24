-- Expose execution-protocol and client-capture timing to database-owner research exports.
-- New columns are appended so CREATE OR REPLACE VIEW preserves the existing export contract.
create or replace view public.research_run_status as
select
  wr.id as run_id,
  wr.participant_id,
  wr.workflow_id,
  wr.workflow_version,
  wr.representation_version,
  wa.condition_variant,
  wr.disposition_v2 as run_status,
  wr.ending_status,
  wr.quality_status,
  wr.started_at,
  wr.ended_at,
  wr.execution_protocol_version
from public.workflow_runs wr
join public.workflow_assignments wa on wr.assignment_id = wa.id;

create or replace view public.research_observation_export as
select
  wo.run_id, wr.participant_id, wr.workflow_id, wr.workflow_version,
  wr.observation_schema_version, wr.derivation_version, wr.representation_version,
  wo.observation_index, wo.server_timestamp,
  wo.observation->>'stateBeforeId' as state_before_id,
  wo.observation->'stateBeforeParameters' as state_before_parameters,
  wo.observation->>'representationEvidenceId' as representation_evidence_id,
  wo.observation->'exposedInformationIds' as exposed_information_ids,
  wo.observation->'availableInformationIds' as available_information_ids,
  wo.observation->'availableActionIds' as available_action_ids,
  wo.observation->'actorAction'->>'id' as actor_action_id,
  wo.observation->'actorAction'->>'family' as actor_action_family,
  wo.observation->'actorAction'->>'target' as actor_action_target,
  wo.observation->'actorAction'->'before' as actor_action_before,
  wo.observation->'actorAction'->'after' as actor_action_after,
  wo.observation->'actorAction'->'payload' as actor_action_payload,
  wo.observation->'systemEvents' as system_events,
  wo.observation->>'stateAfterId' as state_after_id,
  wo.observation->'stateAfterParameters' as state_after_parameters,
  (wo.observation->>'goalCurrentBefore')::boolean as goal_current_before,
  (wo.observation->>'goalCurrentAfter')::boolean as goal_current_after,
  (wo.observation->>'goalAchievedEverBefore')::boolean as goal_achieved_ever_before,
  (wo.observation->>'goalAchievedEverAfter')::boolean as goal_achieved_ever_after,
  wo.observation->'commitmentStateBefore' as commitment_state_before,
  wo.observation->'commitmentStateAfter' as commitment_state_after,
  wo.observation->>'endingStatus' as ending_status,
  wo.observation->>'qualityStatus' as quality_status,
  wr.execution_protocol_version,
  wo.client_monotonic_timestamp,
  wo.client_wall_clock_timestamp
from public.workflow_observations wo
join public.workflow_runs wr on wo.run_id = wr.id
order by wo.run_id, wo.observation_index;

-- Replacing a view preserves grants, but restate the owner-only policy defensively.
revoke all on table public.research_run_status from public;
revoke all on table public.research_observation_export from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on table public.research_run_status from anon';
    execute 'revoke all on table public.research_observation_export from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on table public.research_run_status from authenticated';
    execute 'revoke all on table public.research_observation_export from authenticated';
  end if;
end
$$;
