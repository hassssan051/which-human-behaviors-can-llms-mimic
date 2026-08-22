-- 1. Participant Status View
CREATE OR REPLACE VIEW research_participant_status AS
SELECT
  p.id AS participant_id,
  substring(p.access_code_hash from 1 for 8) AS access_code_prefix,
  p.active,
  p.current_stage,
  p.current_workflow_ordinal,
  p.browser_gate_passed_at AS started_at,
  p.completed_at,
  wa_agg.assigned_order,
  wa_agg.completed_workflows
FROM participants p
LEFT JOIN (
  SELECT 
    participant_id, 
    string_agg(workflow_id, ', ' ORDER BY ordinal) AS assigned_order,
    count(CASE WHEN wr.ended_at IS NOT NULL THEN 1 END) AS completed_workflows
  FROM workflow_assignments wa
  LEFT JOIN workflow_runs wr ON wr.assignment_id = wa.id
  GROUP BY participant_id
) wa_agg ON wa_agg.participant_id = p.id;

-- 2. Run Status View
CREATE OR REPLACE VIEW research_run_status AS
SELECT
  wr.id AS run_id,
  wr.participant_id,
  wr.workflow_id,
  wr.workflow_version,
  wr.representation_version,
  wa.condition_variant,
  wr.disposition_v2 AS run_status,
  wr.ending_status,
  wr.quality_status,
  wr.started_at,
  wr.ended_at
FROM workflow_runs wr
JOIN workflow_assignments wa ON wr.assignment_id = wa.id;

-- 3. Observation Export View
CREATE OR REPLACE VIEW research_observation_export AS
SELECT
  wo.run_id,
  wr.participant_id,
  wr.workflow_id,
  wo.observation_index,
  wo.server_timestamp,
  wo.representation_evidence_id,
  wo.observation->>'stateBeforeId' AS state_before_id,
  wo.observation->>'stateAfterId' AS state_after_id,
  wo.observation->>'actionId' AS action_id,
  wo.observation->>'actionFamily' AS action_family,
  wo.observation->>'goalAchieved' AS goal_achieved,
  wo.observation->>'endingStatus' AS ending_status
FROM workflow_observations wo
JOIN workflow_runs wr ON wo.run_id = wr.id
ORDER BY wo.run_id, wo.observation_index;

-- 4. Measure Export View
CREATE OR REPLACE VIEW research_measure_export AS
SELECT
  dm.id AS measure_id_pk,
  dm.run_id,
  wr.participant_id,
  wr.workflow_id,
  dm.measure_id,
  dm.derivation_version,
  dm.status_v2 AS measure_status,
  dm.value,
  dm.numerator,
  dm.denominator
FROM derived_measures dm
JOIN workflow_runs wr ON dm.run_id = wr.id;

-- Researcher Role / Convenience Functions
CREATE OR REPLACE FUNCTION create_participant(p_cohort_id UUID, p_code_hash TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO participants (cohort_id, reference, access_code_hash, active)
  VALUES (p_cohort_id, 'participant_' || substr(p_code_hash, 1, 6), p_code_hash, true)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;
