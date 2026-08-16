import { z } from "zod";
import { ATTRIBUTE_IDS, PLAN_IDS } from "@/workflows/c03/types";

export const c03ConditionSchema = z.object({
  routePosition: z.enum(["RP-A", "RP-B"]),
  planOrder: z.enum(["PO-1", "PO-2", "PO-3", "PO-4"]),
});

export const presentationReceiptSchema = z.object({
  runId: z.string().uuid(),
  presentationId: z.string().min(1).max(100),
  tabNonce: z.string().min(16).max(200),
  representationVersion: z.literal("c03-view-1"),
  visibleContentIds: z.array(z.string().min(1)).max(50),
  availableActions: z.array(z.object({
    id: z.string().min(1),
    targetId: z.string().optional(),
  })).max(30),
  displayOrder: z.array(z.string().min(1)).max(12),
  viewport: z.object({ width: z.number().int().positive(), height: z.number().int().positive() }),
  clientTimestamp: z.string().datetime(),
});

export const semanticActionSchema = z.object({
  runId: z.string().uuid(),
  presentationId: z.string().min(1).max(100),
  tabNonce: z.string().min(16).max(200),
  idempotencyKey: z.string().uuid(),
  actionId: z.string().min(1),
  targetId: z.union([z.enum(PLAN_IDS), z.enum(ATTRIBUTE_IDS)]).optional(),
  clientTimestamp: z.string().datetime(),
});

export const participantCodeSchema = z.object({ code: z.string().trim().min(8).max(80) });
