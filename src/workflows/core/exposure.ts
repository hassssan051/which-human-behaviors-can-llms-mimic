import type { ObservationRecord } from "./types";

export type ExposureAvailability = "available_not_exposed" | "exposed_current" | "exposed_previous" | "never_available";

/** Run-summary classification; per-observation availability remains on ObservationRecord. */
export interface ExposureSummary {
  informationId: string;
  status: ExposureAvailability;
  currentlyAvailable: boolean;
  everAvailable: boolean;
  firstAvailabilityIndex: number | null;
  lastAvailabilityIndex: number | null;
  availabilityCount: number;
  availabilityIndexes: number[];
  firstExposureIndex: number | null;
  lastExposureIndex: number | null;
  exposureCount: number;
  exposureIndexes: number[];
}

export function deriveExposureSummaries(trace: ObservationRecord[], registeredIds: string[]): ExposureSummary[] {
  const finalCurrent = new Set(trace.at(-1)?.exposedInformationIds ?? []);
  const finalAvailable = new Set(trace.at(-1)?.availableInformationIds ?? []);
  const everAvailable = new Set(trace.flatMap((record) => record.availableInformationIds));
  return registeredIds.map((informationId) => {
    const availabilityIndexes = trace
      .filter((record) => record.availableInformationIds.includes(informationId))
      .map((record) => record.observationIndex);
    const exposureIndexes = trace
      .filter((record) => record.exposedInformationIds.includes(informationId))
      .map((record) => record.observationIndex);
    const status: ExposureAvailability = finalCurrent.has(informationId)
      ? "exposed_current"
      : exposureIndexes.length
        ? "exposed_previous"
        : everAvailable.has(informationId)
          ? "available_not_exposed"
          : "never_available";
    return {
      informationId,
      status,
      currentlyAvailable: finalAvailable.has(informationId),
      everAvailable: everAvailable.has(informationId),
      firstAvailabilityIndex: availabilityIndexes.at(0) ?? null,
      lastAvailabilityIndex: availabilityIndexes.at(-1) ?? null,
      availabilityCount: availabilityIndexes.length,
      availabilityIndexes,
      firstExposureIndex: exposureIndexes.at(0) ?? null,
      lastExposureIndex: exposureIndexes.at(-1) ?? null,
      exposureCount: exposureIndexes.length,
      exposureIndexes,
    };
  });
}

export function exposureDelta(previousIds: string[], currentIds: string[]) {
  const previous = new Set(previousIds);
  return currentIds.map((informationId) => ({ informationId, repeated: previous.has(informationId) }));
}
