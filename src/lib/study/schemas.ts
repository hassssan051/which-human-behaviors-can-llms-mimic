import { z } from "zod";
import { SEMANTIC_ACTION_FAMILIES, WORKFLOW_IDS } from "@/workflows/core/types";

export const workflowIdSchema = z.enum(WORKFLOW_IDS);
export const tabNonceSchema = z.string().min(32).max(200);

export const startWorkflowSchema = z.object({ tabNonce: tabNonceSchema });

export const presentationReceiptSchema = z.object({
  runId: z.string().uuid(),
  presentationId: z.string().min(1).max(160),
  tabNonce: tabNonceSchema,
  renderedSemanticInformationIds: z.array(z.string().min(1).max(200)).max(500),
  renderedSemanticActionIds: z.array(z.string().min(1).max(200)).max(200),
  viewport: z.object({ width: z.number().int().positive(), height: z.number().int().positive() }),
  clientMonotonicTimestamp: z.number().finite().nonnegative(),
});

export const semanticActionSchema = z.object({
  runId: z.string().uuid(),
  presentationId: z.string().min(1).max(160),
  tabNonce: tabNonceSchema,
  idempotencyKey: z.string().uuid(),
  actionId: z.string().min(1).max(200),
  target: z.string().min(1).max(200).optional(),
  before: z.json().optional(),
  after: z.json().optional(),
  payload: z.json().optional(),
  clientMonotonicTimestamp: z.number().finite().nonnegative(),
});

export const semanticActionFamilySchema = z.enum(SEMANTIC_ACTION_FAMILIES);

export const participantCodeSchema = z.object({
  code: z.string().trim().min(8).max(80),
  browser: z.object({
    family: z.enum(["Chrome", "Edge"]),
    version: z.string().min(1).max(40),
    viewportWidth: z.number().int().min(1280),
    viewportHeight: z.number().int().min(800),
    devicePixelRatio: z.number().positive().max(10),
  }),
});

export const practiceCompletionSchema = z.object({
  taskCardOpened: z.literal(true),
  backUsed: z.literal(true),
  cannotCompleteCancelled: z.literal(true),
  completed: z.literal(true),
});
