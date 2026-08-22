-- Forward-only pre-deployment hardening. Raw observation schema remains unchanged.

create table if not exists participant_login_rate_limits (
  key_hash text primary key,
  window_started_at timestamp with time zone not null,
  failed_attempt_count integer not null default 0 check (failed_attempt_count >= 0),
  updated_at timestamp with time zone not null default now()
);
alter table participant_login_rate_limits enable row level security;
revoke all on participant_login_rate_limits from public, anon, authenticated;

create or replace view research_observation_export as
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
  wo.observation->>'qualityStatus' as quality_status
from workflow_observations wo join workflow_runs wr on wo.run_id = wr.id
order by wo.run_id, wo.observation_index;

-- Issuance is researcher/database-only; participant-facing roles must never call it.
do $$
begin
  if to_regprocedure('public.create_participant(uuid,text)') is not null then
    execute 'revoke all on function public.create_participant(uuid, text) from public, anon, authenticated';
  end if;
end
$$;
