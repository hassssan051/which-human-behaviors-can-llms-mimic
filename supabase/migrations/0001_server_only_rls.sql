-- Participant browsers never receive database credentials. These tables are
-- intentionally inaccessible through the public Supabase Data API. The study
-- server uses its direct PostgreSQL connection and researcher auth is separate.
alter table study_configurations enable row level security;
alter table content_versions enable row level security;
alter table cohorts enable row level security;
alter table participants enable row level security;
alter table workflow_assignments enable row level security;
alter table consents enable row level security;
alter table withdrawals enable row level security;
alter table workflow_runs enable row level security;
alter table presentation_receipts enable row level security;
alter table semantic_events enable row level security;
alter table derived_measures enable row level security;
alter table survey_responses enable row level security;
alter table facet_sums enable row level security;
alter table familiarity_responses enable row level security;
alter table cohort_classifications enable row level security;
alter table transfer_records enable row level security;
alter table researcher_audit_actions enable row level security;

revoke all on all tables in schema public from anon, authenticated;
