import {
  boolean, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

export const phaseEnum = pgEnum("study_phase", ["test", "pilot", "confirmatory"]);
export const surveyModeEnum = pgEnum("survey_mode", ["native", "external"]);
export const runDispositionEnum = pgEnum("run_disposition", ["active", "valid_ended", "technical_invalid", "trace_invalid", "invalidated_other_tab", "withdrawn"]);
export const measureStatusEnum = pgEnum("measure_status", ["observed", "not_applicable", "technical_invalid", "trace_invalid", "pending"]);

export const studyConfigurations = pgTable("study_configurations", {
  id: uuid("id").primaryKey().defaultRandom(),
  version: text("version").notNull().unique(),
  configuration: jsonb("configuration").notNull(),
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
  phase: phaseEnum("phase").notNull(),
  surveyMode: surveyModeEnum("survey_mode").notNull(),
  lockedAt: timestamp("locked_at", { withTimezone: true }),
  consentContentId: uuid("consent_content_id").references(() => contentVersions.id),
  debriefContentId: uuid("debrief_content_id").references(() => contentVersions.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const participants = pgTable("participants", {
  id: uuid("id").primaryKey().defaultRandom(),
  cohortId: uuid("cohort_id").notNull().references(() => cohorts.id),
  reference: text("reference").notNull(),
  accessCodeHash: text("access_code_hash").notNull().unique(),
  active: boolean("active").notNull().default(true),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
}, (table) => [uniqueIndex("participant_cohort_reference_unique").on(table.cohortId, table.reference)]);

export const workflowAssignments = pgTable("workflow_assignments", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  workflowId: text("workflow_id").notNull(),
  ordinal: integer("ordinal").notNull(),
  sequenceId: text("sequence_id").notNull(),
  conditions: jsonb("conditions").notNull(),
  workflowVersion: text("workflow_version").notNull(),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("assignment_participant_workflow_unique").on(table.participantId, table.workflowId)]);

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
  workflowId: text("workflow_id").notNull(),
  workflowVersion: text("workflow_version").notNull(),
  schemaVersion: text("schema_version").notNull(),
  representationVersion: text("representation_version").notNull(),
  tabNonceHash: text("tab_nonce_hash").notNull(),
  state: jsonb("state").notNull(),
  currentPresentationId: text("current_presentation_id"),
  lastSequence: integer("last_sequence").notNull().default(0),
  disposition: runDispositionEnum("disposition").notNull().default("active"),
  exclusionReason: text("exclusion_reason"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
}, (table) => [uniqueIndex("workflow_run_assignment_unique").on(table.assignmentId)]);

export const presentationReceipts = pgTable("presentation_receipts", {
  id: uuid("id").primaryKey().defaultRandom(),
  runId: uuid("run_id").notNull().references(() => workflowRuns.id, { onDelete: "cascade" }),
  presentationId: text("presentation_id").notNull(),
  receipt: jsonb("receipt").notNull(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("receipt_run_presentation_unique").on(table.runId, table.presentationId)]);

export const semanticEvents = pgTable("semantic_events", {
  runId: uuid("run_id").notNull().references(() => workflowRuns.id, { onDelete: "cascade" }),
  sequence: integer("sequence").notNull(),
  eventType: text("event_type").notNull(),
  presentationId: text("presentation_id"),
  actionId: text("action_id"),
  targetId: text("target_id"),
  stateId: text("state_id"),
  payload: jsonb("payload"),
  idempotencyKey: uuid("idempotency_key"),
  serverTimestamp: timestamp("server_timestamp", { withTimezone: true }).notNull().defaultNow(),
  clientTimestamp: timestamp("client_timestamp", { withTimezone: true }),
}, (table) => [
  primaryKey({ columns: [table.runId, table.sequence] }),
  uniqueIndex("event_run_idempotency_unique").on(table.runId, table.idempotencyKey),
]);

export const derivedMeasures = pgTable("derived_measures", {
  id: uuid("id").primaryKey().defaultRandom(),
  runId: uuid("run_id").notNull().references(() => workflowRuns.id, { onDelete: "cascade" }),
  measureId: text("measure_id").notNull(),
  derivationVersion: text("derivation_version").notNull(),
  status: measureStatusEnum("status").notNull(),
  value: jsonb("value"),
  numerator: integer("numerator"),
  denominator: integer("denominator"),
  evidenceSequences: jsonb("evidence_sequences").notNull(),
}, (table) => [uniqueIndex("measure_run_id_version_unique").on(table.runId, table.measureId, table.derivationVersion)]);

export const surveyResponses = pgTable("survey_responses", {
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  itemOrdinal: integer("item_ordinal").notNull(),
  rawResponse: integer("raw_response").notNull(),
  scoredResponse: integer("scored_response").notNull(),
  sourceMode: surveyModeEnum("source_mode").notNull(),
  importId: uuid("import_id"),
}, (table) => [primaryKey({ columns: [table.participantId, table.itemOrdinal] })]);

export const facetSums = pgTable("facet_sums", {
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  facetId: text("facet_id").notNull(),
  sum: integer("sum").notNull(),
  scoringVersion: text("scoring_version").notNull(),
}, (table) => [primaryKey({ columns: [table.participantId, table.facetId] })]);

export const familiarityResponses = pgTable("familiarity_responses", {
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  itemId: text("item_id").notNull(),
  response: jsonb("response").notNull(),
}, (table) => [primaryKey({ columns: [table.participantId, table.itemId] })]);

export const cohortClassifications = pgTable("cohort_classifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  cohortId: uuid("cohort_id").notNull().references(() => cohorts.id),
  revision: integer("revision").notNull(),
  medians: jsonb("medians").notNull(),
  classifications: jsonb("classifications").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("cohort_classification_revision_unique").on(table.cohortId, table.revision)]);

export const transferRecords = pgTable("transfer_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  cohortId: uuid("cohort_id").notNull().references(() => cohorts.id),
  kind: text("kind").notNull(),
  status: text("status").notNull(),
  manifest: jsonb("manifest").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const researcherAuditActions = pgTable("researcher_audit_actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  researcherUserId: uuid("researcher_user_id").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  details: jsonb("details"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
