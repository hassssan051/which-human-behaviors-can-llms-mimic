-- Align migrated production schema with the frozen observation model.
-- A single accepted presentation/receipt may legitimately provide
-- representation evidence for more than one consecutive observation.

drop index if exists public.observation_representation_evidence_unique;

create index if not exists observation_representation_evidence_idx
on public.workflow_observations (representation_evidence_id);