import type { DerivedMeasure, MeasureValueStatus } from "./types";

export const MEASURE_VALUE_STATUSES: MeasureValueStatus[] = [
  "valid",
  "not_applicable",
  "censored",
  "technical_invalid",
  "missing",
];

export function validMeasure(id: string, value: DerivedMeasure["value"], evidenceObservationIndexes: number[] = []): DerivedMeasure {
  return { id, value, status: "valid", evidenceObservationIndexes };
}

export function unavailableMeasure(
  id: string,
  status: Exclude<MeasureValueStatus, "valid">,
  evidenceObservationIndexes: number[] = [],
): DerivedMeasure {
  return { id, value: null, status, evidenceObservationIndexes };
}

export function assertDeclaredMeasureIds(measures: DerivedMeasure[], declaredIds: string[]): void {
  const declared = new Set(declaredIds);
  const unknown = measures.find((measure) => !declared.has(measure.id));
  if (unknown) throw new Error(`Undeclared measure ID: ${unknown.id}`);
}
