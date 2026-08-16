CREATE TYPE "public"."measure_status" AS ENUM('observed', 'not_applicable', 'technical_invalid', 'trace_invalid', 'pending');--> statement-breakpoint
CREATE TYPE "public"."study_phase" AS ENUM('test', 'pilot', 'confirmatory');--> statement-breakpoint
CREATE TYPE "public"."run_disposition" AS ENUM('active', 'valid_ended', 'technical_invalid', 'trace_invalid', 'invalidated_other_tab', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."survey_mode" AS ENUM('native', 'external');--> statement-breakpoint
CREATE TABLE "cohort_classifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cohort_id" uuid NOT NULL,
	"revision" integer NOT NULL,
	"medians" jsonb NOT NULL,
	"classifications" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cohorts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"phase" "study_phase" NOT NULL,
	"survey_mode" "survey_mode" NOT NULL,
	"locked_at" timestamp with time zone,
	"consent_content_id" uuid,
	"debrief_content_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "consents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"participant_id" uuid NOT NULL,
	"content_version_id" uuid NOT NULL,
	"accepted" boolean NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"version" text NOT NULL,
	"body" text NOT NULL,
	"approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "derived_measures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"run_id" uuid NOT NULL,
	"measure_id" text NOT NULL,
	"derivation_version" text NOT NULL,
	"status" "measure_status" NOT NULL,
	"value" jsonb,
	"numerator" integer,
	"denominator" integer,
	"evidence_sequences" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "facet_sums" (
	"participant_id" uuid NOT NULL,
	"facet_id" text NOT NULL,
	"sum" integer NOT NULL,
	"scoring_version" text NOT NULL,
	CONSTRAINT "facet_sums_participant_id_facet_id_pk" PRIMARY KEY("participant_id","facet_id")
);
--> statement-breakpoint
CREATE TABLE "familiarity_responses" (
	"participant_id" uuid NOT NULL,
	"item_id" text NOT NULL,
	"response" jsonb NOT NULL,
	CONSTRAINT "familiarity_responses_participant_id_item_id_pk" PRIMARY KEY("participant_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "participants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cohort_id" uuid NOT NULL,
	"reference" text NOT NULL,
	"access_code_hash" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"withdrawn_at" timestamp with time zone,
	CONSTRAINT "participants_access_code_hash_unique" UNIQUE("access_code_hash")
);
--> statement-breakpoint
CREATE TABLE "presentation_receipts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"run_id" uuid NOT NULL,
	"presentation_id" text NOT NULL,
	"receipt" jsonb NOT NULL,
	"accepted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "researcher_audit_actions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"researcher_user_id" uuid NOT NULL,
	"action" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" text NOT NULL,
	"details" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "semantic_events" (
	"run_id" uuid NOT NULL,
	"sequence" integer NOT NULL,
	"event_type" text NOT NULL,
	"presentation_id" text,
	"action_id" text,
	"target_id" text,
	"state_id" text,
	"payload" jsonb,
	"idempotency_key" uuid,
	"server_timestamp" timestamp with time zone DEFAULT now() NOT NULL,
	"client_timestamp" timestamp with time zone,
	CONSTRAINT "semantic_events_run_id_sequence_pk" PRIMARY KEY("run_id","sequence")
);
--> statement-breakpoint
CREATE TABLE "study_configurations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"version" text NOT NULL,
	"configuration" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "study_configurations_version_unique" UNIQUE("version")
);
--> statement-breakpoint
CREATE TABLE "survey_responses" (
	"participant_id" uuid NOT NULL,
	"item_ordinal" integer NOT NULL,
	"raw_response" integer NOT NULL,
	"scored_response" integer NOT NULL,
	"source_mode" "survey_mode" NOT NULL,
	"import_id" uuid,
	CONSTRAINT "survey_responses_participant_id_item_ordinal_pk" PRIMARY KEY("participant_id","item_ordinal")
);
--> statement-breakpoint
CREATE TABLE "transfer_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cohort_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"status" text NOT NULL,
	"manifest" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "withdrawals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"participant_id" uuid NOT NULL,
	"reason_code" text,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workflow_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"participant_id" uuid NOT NULL,
	"workflow_id" text NOT NULL,
	"ordinal" integer NOT NULL,
	"sequence_id" text NOT NULL,
	"conditions" jsonb NOT NULL,
	"workflow_version" text NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workflow_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"participant_id" uuid NOT NULL,
	"assignment_id" uuid NOT NULL,
	"workflow_id" text NOT NULL,
	"workflow_version" text NOT NULL,
	"schema_version" text NOT NULL,
	"representation_version" text NOT NULL,
	"tab_nonce_hash" text NOT NULL,
	"state" jsonb NOT NULL,
	"current_presentation_id" text,
	"last_sequence" integer DEFAULT 0 NOT NULL,
	"disposition" "run_disposition" DEFAULT 'active' NOT NULL,
	"exclusion_reason" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "cohort_classifications" ADD CONSTRAINT "cohort_classifications_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cohorts" ADD CONSTRAINT "cohorts_consent_content_id_content_versions_id_fk" FOREIGN KEY ("consent_content_id") REFERENCES "public"."content_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cohorts" ADD CONSTRAINT "cohorts_debrief_content_id_content_versions_id_fk" FOREIGN KEY ("debrief_content_id") REFERENCES "public"."content_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consents" ADD CONSTRAINT "consents_participant_id_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consents" ADD CONSTRAINT "consents_content_version_id_content_versions_id_fk" FOREIGN KEY ("content_version_id") REFERENCES "public"."content_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "derived_measures" ADD CONSTRAINT "derived_measures_run_id_workflow_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."workflow_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "facet_sums" ADD CONSTRAINT "facet_sums_participant_id_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "familiarity_responses" ADD CONSTRAINT "familiarity_responses_participant_id_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participants" ADD CONSTRAINT "participants_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "presentation_receipts" ADD CONSTRAINT "presentation_receipts_run_id_workflow_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."workflow_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "semantic_events" ADD CONSTRAINT "semantic_events_run_id_workflow_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."workflow_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_responses" ADD CONSTRAINT "survey_responses_participant_id_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfer_records" ADD CONSTRAINT "transfer_records_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "withdrawals" ADD CONSTRAINT "withdrawals_participant_id_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_assignments" ADD CONSTRAINT "workflow_assignments_participant_id_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_runs" ADD CONSTRAINT "workflow_runs_participant_id_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_runs" ADD CONSTRAINT "workflow_runs_assignment_id_workflow_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."workflow_assignments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cohort_classification_revision_unique" ON "cohort_classifications" USING btree ("cohort_id","revision");--> statement-breakpoint
CREATE UNIQUE INDEX "content_kind_version_unique" ON "content_versions" USING btree ("kind","version");--> statement-breakpoint
CREATE UNIQUE INDEX "consent_participant_unique" ON "consents" USING btree ("participant_id");--> statement-breakpoint
CREATE UNIQUE INDEX "measure_run_id_version_unique" ON "derived_measures" USING btree ("run_id","measure_id","derivation_version");--> statement-breakpoint
CREATE UNIQUE INDEX "participant_cohort_reference_unique" ON "participants" USING btree ("cohort_id","reference");--> statement-breakpoint
CREATE UNIQUE INDEX "receipt_run_presentation_unique" ON "presentation_receipts" USING btree ("run_id","presentation_id");--> statement-breakpoint
CREATE UNIQUE INDEX "event_run_idempotency_unique" ON "semantic_events" USING btree ("run_id","idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "assignment_participant_workflow_unique" ON "workflow_assignments" USING btree ("participant_id","workflow_id");--> statement-breakpoint
CREATE UNIQUE INDEX "workflow_run_assignment_unique" ON "workflow_runs" USING btree ("assignment_id");
