-- The GenderMag instrument is administered externally. The application stores no item responses or scores.
update public.participants set current_stage = 'familiarity' where current_stage = 'survey';

delete from public.content_versions where kind = 'gendermag_survey';

drop table if exists public.cohort_classifications;
drop table if exists public.facet_scores;
drop table if exists public.survey_responses;

alter table public.cohorts drop column if exists survey_mode;
drop type if exists public.survey_mode;
