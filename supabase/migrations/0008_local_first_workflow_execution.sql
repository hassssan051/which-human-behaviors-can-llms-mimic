-- Additive protocol metadata for local-first workflow execution.
-- Existing rows remain explicitly identified as the original blocking protocol.
ALTER TABLE public.workflow_runs
  ADD COLUMN execution_protocol_version text NOT NULL DEFAULT 'human-execution-1.0';

ALTER TABLE public.workflow_observations
  ADD COLUMN client_monotonic_timestamp double precision,
  ADD COLUMN client_wall_clock_timestamp bigint;

COMMENT ON COLUMN public.workflow_runs.execution_protocol_version IS
  'human-execution-1.0 = blocking per action; human-execution-1.1 = local-first with replay-validated batch sync';
COMMENT ON COLUMN public.workflow_observations.client_monotonic_timestamp IS
  'Client-captured actor-action timestamp; technical metadata, not an ingestion timestamp.';
COMMENT ON COLUMN public.workflow_observations.client_wall_clock_timestamp IS
  'Client-captured actor-action epoch milliseconds; technical metadata, not an ingestion timestamp.';
