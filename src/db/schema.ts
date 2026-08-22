import { sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { JsonValue, ObservationRecord, Presentation, WorkflowId } from "@/workflows/core/types";

export const phaseEnum = pgEnum("study_phase_v2", ["test", "study"]);
export const cohortStatusEnum = pgEnum("cohort_status", ["draft", "active", "locked"]);
export const surveyModeEnum = pgEnum("survey_mode", ["native", "external"]);
export const runDispositionEnum = pgEnum("run_disposition_v2", ["active", "valid_ended", "technical_invalid", "withdrawn"]);
export const endingStatusEnum = pgEnum("ending_status", [
  "successful_finish",
  "incomplete_finish",
  "explicit_abandonment",
  "administrative_action_limit",
  "human_time_limit",
  "technical_invalid_ending",
]);
export const qualityStatusEnum = pgEnum("quality_status", ["valid", "missing_critical_evidence", "technical_invalid"]);
export const measureStatusEnum = pgEnum("measure_value_status", ["valid", "not_applicable", "censored", "technical_invalid", "missing"]);

export const studyConfigurations = pgTable("study_configurations", {
  id: uuid("id").primaryKey().defaultRandom(),
  version: text("version").notNull().unique(),
  configuration: jsonb("configuration").$type<JsonValue>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contentVersions = pgTable("content_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").notNull(),
  version: text("version").notNull(),
  body: text("body").notNull(),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("content_kind_version_unique").on(table.kind, table.version)]);

export const cohorts = pgTable("cohorts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  phase: phaseEnum("phase_v2").notNull(),
  status: cohortStatusEnum("status").notNull().default("draft"),
  surveyMode: surveyModeEnum("survey_mode").notNull(),
  consentContentId: uuid("consent_content_id").references(() => contentVersions.id),
  workflowVersions: jsonb("workflow_versions").$type<Record<WorkflowId, string>>().notNull(),
  activatedAt: timestamp("activated_at", { withTimezone: true }),
  lockedAt: timestamp("locked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const participants = pgTable("participants", {
  id: uuid("id").primaryKey().defaultRandom(),
  cohortId: uuid("cohort_id").notNull().references(() => cohorts.id),
  reference: text("reference").notNull(),
  accessCodeHash: text("access_code_hash").notNull().unique(),
  active: boolean("active").notNull().default(true),
  currentStage: text("current_stage").notNull().default("browser_gate"),
  currentWorkflowOrdinal: integer("current_workflow_ordinal").notNull().default(1),
  browserGatePassedAt: timestamp("browser_gate_passed_at", { withTimezone: true }),
  browserMetadata: jsonb("browser_metadata").$type<JsonValue>(),
  practiceCompletedAt: timestamp("practice_completed_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
}, (table) => [uniqueIndex("participant_cohort_reference_unique").on(table.cohortId, table.reference)]);

/** Durable, privacy-preserving failed access-code limiter. Never stores an IP or code. */
export const participantLoginRateLimits = pgTable("participant_login_rate_limits", {
  keyHash: text("key_hash").primaryKey(),
  windowStartedAt: timestamp("window_started_at", { withTimezone: true }).notNull(),
  failedAttemptCount: integer("failed_attempt_count").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const workflowAssignments = pgTable("workflow_assignments", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  workflowId: text("workflow_id").$type<WorkflowId>().notNull(),
  ordinal: integer("ordinal").notNull(),
  sequenceId: text("sequence_id").notNull(),
  conditionVariant: jsonb("condition_variant").$type<JsonValue>().notNull().default(sql`'{}'::jsonb`),
  workflowVersion: text("workflow_version").notNull(),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("assignment_participant_workflow_unique").on(table.participantId, table.workflowId),
  uniqueIndex("assignment_participant_ordinal_unique").on(table.participantId, table.ordinal),
]);

export const consents = pgTable("consents", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  contentVersionId: uuid("content_version_id").notNull().references(() => contentVersions.id),
  accepted: boolean("accepted").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("consent_participant_unique").on(table.participantId)]);

export const withdrawals = pgTable("withdrawals", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  reasonCode: text("reason_code"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});

export const workflowRuns = pgTable("workflow_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  assignmentId: uuid("assignment_id").notNull().references(() => workflowAssignments.id),
  workflowId: text("workflow_id").$type<WorkflowId>().notNull(),
  workflowVersion: text("workflow_version").notNull(),
  observationSchemaVersion: text("observation_schema_version").notNull(),
  derivationVersion: text("derivation_version").notNull(),
  representationVersion: text("representation_version").notNull(),
  tabNonceHash: text("tab_nonce_hash").notNull(),
  state: jsonb("state").$type<JsonValue>().notNull(),
  currentPresentationId: text("current_presentation_id"),
  lastObservationIndex: integer("last_observation_index").notNull().default(0),
  goalCurrent: boolean("goal_current").notNull().default(false),
  goalAchievedEver: boolean("goal_achieved_ever").notNull().default(false),
  commitmentState: jsonb("commitment_state").$type<JsonValue>(),
  endingStatus: endingStatusEnum("ending_status"),
  qualityStatus: qualityStatusEnum("quality_status").notNull().default("valid"),
  disposition: runDispositionEnum("disposition_v2").notNull().default("active"),
  technicalReason: text("technical_reason"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
}, (table) => [uniqueIndex("workflow_run_assignment_unique").on(table.assignmentId)]);

export const workflowPresentations = pgTable("workflow_presentations", {
  id: text("id").primaryKey(),
  runId: uuid("run_id").notNull().references(() => workflowRuns.id, { onDelete: "cascade" }),
  ordinal: integer("ordinal").notNull(),
  presentation: jsonb("presentation").$type<Presentation>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("presentation_run_ordinal_unique").on(table.runId, table.ordinal)]);

export const presentationReceipts = pgTable("presentation_receipts", {
  id: uuid("id").primaryKey().defaultRandom(),
  runId: uuid("run_id").notNull().references(() => workflowRuns.id, { onDelete: "cascade" }),
  presentationId: text("presentation_id").notNull().references(() => workflowPresentations.id),
  renderedInformationIds: jsonb("rendered_information_ids").$type<string[]>().notNull(),
  renderedActionIds: jsonb("rendered_action_ids").$type<string[]>().notNull(),
  viewportWidth: integer("viewport_width").notNull(),
  viewportHeight: integer("viewport_height").notNull(),
  clientMonotonicTimestamp: real("client_monotonic_timestamp").notNull(),
  tabNonceHash: text("tab_nonce_hash").notNull(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("receipt_run_presentation_unique").on(table.runId, table.presentationId)]);

export const workflowObservations = pgTable("workflow_observations", {
  runId: uuid("run_id").notNull().references(() => workflowRuns.id, { onDelete: "cascade" }),
  observationIndex: integer("observation_index").notNull(),
  representationEvidenceId: text("representation_evidence_id"),
  observation: jsonb("observation").$type<ObservationRecord>().notNull(),
  serverTimestamp: timestamp("server_timestamp", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.runId, table.observationIndex] }),
]);

export const idempotentWorkflowActions = pgTable("idempotent_workflow_actions", {
  runId: uuid("run_id").notNull().references(() => workflowRuns.id, { onDelete: "cascade" }),
  idempotencyKey: uuid("idempotency_key").notNull(),
  requestFingerprint: text("request_fingerprint").notNull(),
  observationIndex: integer("observation_index").notNull(),
  response: jsonb("response").$type<JsonValue>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.runId, table.idempotencyKey] })]);

export const derivedMeasures = pgTable("derived_measures", {
  id: uuid("id").primaryKey().defaultRandom(),
  runId: uuid("run_id").notNull().references(() => workflowRuns.id, { onDelete: "cascade" }),
  measureId: text("measure_id").notNull(),
  derivationVersion: text("derivation_version").notNull(),
  status: measureStatusEnum("status_v2").notNull(),
  value: jsonb("value").$type<JsonValue>(),
  numerator: integer("numerator"),
  denominator: integer("denominator"),
  evidenceObservationIndexes: jsonb("evidence_observation_indexes").$type<number[]>().notNull(),
}, (table) => [uniqueIndex("measure_run_id_version_unique").on(table.runId, table.measureId, table.derivationVersion)]);

export const surveyResponses = pgTable("survey_responses", {
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  itemOrdinal: integer("item_ordinal").notNull(),
  rawResponse: integer("raw_response").notNull(),
  scoredResponse: integer("scored_response").notNull(),
  sourceMode: surveyModeEnum("source_mode").notNull(),
  importId: uuid("import_id"),
}, (table) => [primaryKey({ columns: [table.participantId, table.itemOrdinal] })]);

export const facetScores = pgTable("facet_scores", {
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  facetId: text("facet_id").notNull(),
  sum: integer("sum").notNull(),
  scoringVersion: text("scoring_version").notNull(),
}, (table) => [primaryKey({ columns: [table.participantId, table.facetId] })]);

export const familiarityResponses = pgTable("familiarity_responses", {
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  itemId: text("item_id").notNull(),
  response: jsonb("response").$type<JsonValue>().notNull(),
}, (table) => [primaryKey({ columns: [table.participantId, table.itemId] })]);

export const cohortClassifications = pgTable("cohort_classifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  cohortId: uuid("cohort_id").notNull().references(() => cohorts.id),
  revision: integer("revision").notNull(),
  medians: jsonb("medians").$type<JsonValue>().notNull(),
  classifications: jsonb("classifications").$type<JsonValue>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("cohort_classification_revision_unique").on(table.cohortId, table.revision)]);

export const transferRecords = pgTable("transfer_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  cohortId: uuid("cohort_id").notNull().references(() => cohorts.id),
  kind: text("kind").notNull(),
  status: text("status").notNull(),
  manifest: jsonb("manifest").$type<JsonValue>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const researcherAuditActions = pgTable("researcher_audit_actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  researcherUserId: uuid("researcher_user_id").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  details: jsonb("details").$type<JsonValue>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
