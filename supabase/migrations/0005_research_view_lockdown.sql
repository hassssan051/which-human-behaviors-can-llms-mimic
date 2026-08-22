-- Research exports are database-owner-only; Supabase client roles must not query them.
revoke all on table public.research_participant_status from public, anon, authenticated;
revoke all on table public.research_run_status from public, anon, authenticated;
revoke all on table public.research_observation_export from public, anon, authenticated;
revoke all on table public.research_measure_export from public, anon, authenticated;
