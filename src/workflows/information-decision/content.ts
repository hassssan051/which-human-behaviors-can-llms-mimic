import { ALL_ROOM_FIELD_INFORMATION_IDS, ALL_ROOM_NAME_INFORMATION_IDS, ALL_ROOM_SECTION_INFORMATION_IDS } from "./data";

export const INFORMATION_TASK_BRIEF = "Your project group needs a room on Thursday from 14:00–16:00. There will be 8 people in the room, one teammate will join remotely, one attendee needs step-free access, and an external collaborator will visit the site. A physical writable surface would be strongly preferred for the planning session. Choose and reserve the room that best meets the group's needs. This is a simulation; no real reservation will be made. When you are satisfied with the reservation, use Finish workflow.";

export const INFORMATION_REQUIREMENT_IDS = [
  "information.meeting.required.capacity",
  "information.meeting.required.video",
  "information.meeting.required.step_free",
  "information.meeting.required.external_visitors",
  "information.meeting.preferred.writable_surface",
] as const;

export const INFORMATION_REQUIREMENTS = [
  { id: INFORMATION_REQUIREMENT_IDS[0], kind: "Required", text: "Capacity for at least 8 people" },
  { id: INFORMATION_REQUIREMENT_IDS[1], kind: "Required", text: "Integrated video calling" },
  { id: INFORMATION_REQUIREMENT_IDS[2], kind: "Required", text: "Step-free access" },
  { id: INFORMATION_REQUIREMENT_IDS[3], kind: "Required", text: "External visitors permitted" },
  { id: INFORMATION_REQUIREMENT_IDS[4], kind: "Strongly preferred", text: "Physical writable surface" },
] as const;

export const INFORMATION_FILTER_IDS = [
  "information.filter.capacity",
  "information.filter.building",
  "information.filter.room_type",
  "information.filter.video",
  "information.filter.step_free",
] as const;

export const INFORMATION_AUXILIARY_IDS = [
  "information.task_brief",
  ...INFORMATION_REQUIREMENT_IDS,
  ...INFORMATION_FILTER_IDS,
  "information.results.count",
  "information.results.empty",
  "information.results.backup_empty",
  "information.shortlist.membership",
  "information.primary.commitment",
  "information.backup.affordance",
  "information.backup.mode",
  "information.reservation.review",
  "information.reservation.confirmed",
] as string[];

export const INFORMATION_INFORMATION_IDS = [
  ...INFORMATION_AUXILIARY_IDS,
  ...ALL_ROOM_NAME_INFORMATION_IDS,
  ...ALL_ROOM_SECTION_INFORMATION_IDS,
  ...ALL_ROOM_FIELD_INFORMATION_IDS,
];
