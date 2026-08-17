import type { ObservationRecord } from "./types";

export type ExposureAvailability = "available_not_exposed" | "exposed_current" | "exposed_previous" | "never_available";

export interface ExposureSummary {
  informationId: string;
  status: ExposureAvailability;
  firstExposureIndex: number | null;
  lastExposureIndex: number | null;
  exposureCount: number;
  exposureIndexes: number[];
}

export function deriveExposureSummaries(trace: ObservationRecord[], registeredIds: string[]): ExposureSummary[] {
  const finalCurrent = new Set(trace.at(-1)?.exposedInformationIds ?? []);
  const everAvailable = new Set(trace.flatMap((record) => record.exposedInformationIds));
  return registeredIds.map((informationId) => {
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
