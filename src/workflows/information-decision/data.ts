export const ROOM_IDS = ["harbor", "cedar", "atlas", "willow", "juniper", "orchard", "summit"] as const;
export type RoomId = (typeof ROOM_IDS)[number];

export const ROOM_SECTION_IDS = ["overview", "technology", "features", "accessibility", "policies"] as const;
export type RoomSectionId = (typeof ROOM_SECTION_IDS)[number];

export const ROOM_FIELD_KEYS = [
  "capacity", "building", "floor", "room_type",
  "display", "connections", "integrated_video_calling", "wireless_presentation",
  "movable_furniture", "natural_light", "physical_writable_surface", "storage",
  "hearing_loop", "accessible_restroom", "step_free_access", "adjustable_height_table",
  "cancellation", "food_and_drink", "external_visitors", "extension",
] as const;
export type RoomFieldKey = (typeof ROOM_FIELD_KEYS)[number];

export const RELEVANT_ROOM_FIELD_KEYS: RoomFieldKey[] = ["capacity", "integrated_video_calling", "physical_writable_surface", "step_free_access", "external_visitors"];
export const NONOVERVIEW_SECTIONS: RoomSectionId[] = ["technology", "features", "accessibility", "policies"];

export const ROOM_SECTION_FIELDS: Record<RoomSectionId, RoomFieldKey[]> = {
  overview: ["capacity", "building", "floor", "room_type"],
  technology: ["display", "connections", "integrated_video_calling", "wireless_presentation"],
  features: ["movable_furniture", "natural_light", "physical_writable_surface", "storage"],
  accessibility: ["hearing_loop", "accessible_restroom", "step_free_access", "adjustable_height_table"],
  policies: ["cancellation", "food_and_drink", "external_visitors", "extension"],
};

export const ROOM_SECTION_LABELS: Record<RoomSectionId, string> = {
  overview: "Overview",
  technology: "Technology",
  features: "Room features",
  accessibility: "Accessibility",
  policies: "Policies",
};

export const ROOM_FIELD_LABELS: Record<RoomFieldKey, string> = {
  capacity: "Capacity",
  building: "Building",
  floor: "Floor",
  room_type: "Room type",
  display: "Display",
  connections: "Connections",
  integrated_video_calling: "Integrated video calling",
  wireless_presentation: "Wireless presentation",
  movable_furniture: "Movable furniture",
  natural_light: "Natural light",
  physical_writable_surface: "Physical writable surface",
  storage: "Storage",
  hearing_loop: "Hearing loop",
  accessible_restroom: "Accessible restroom",
  step_free_access: "Step-free access",
  adjustable_height_table: "Adjustable-height table",
  cancellation: "Cancellation",
  food_and_drink: "Food and drink",
  external_visitors: "External visitors",
  extension: "Extension",
};

export interface RoomRecord {
  id: RoomId;
  name: string;
  capacityNumber: number;
  videoYes: boolean;
  stepFreeYes: boolean;
  fields: Record<RoomFieldKey, string>;
}

export const ROOMS: Record<RoomId, RoomRecord> = {
  harbor: {
    id: "harbor", name: "Harbor Room", capacityNumber: 10, videoYes: true, stepFreeYes: true,
    fields: {
      capacity: "10 people", building: "North Building", floor: "Level 2", room_type: "Project room",
      display: "65-inch display", connections: "HDMI and USB-C", integrated_video_calling: "Yes — room camera and microphone", wireless_presentation: "Supported",
      movable_furniture: "Yes", natural_light: "High", physical_writable_surface: "Large whiteboard", storage: "Small cabinet",
      hearing_loop: "No", accessible_restroom: "Same floor", step_free_access: "Yes", adjustable_height_table: "No",
      cancellation: "Up to 30 minutes before start", food_and_drink: "Drinks permitted; no hot food", external_visitors: "Not permitted in this room", extension: "May extend if no later booking",
    },
  },
  cedar: {
    id: "cedar", name: "Cedar Room", capacityNumber: 12, videoYes: false, stepFreeYes: true,
    fields: {
      capacity: "12 people", building: "West Building", floor: "Level 1", room_type: "Collaboration room",
      display: "75-inch display", connections: "HDMI and USB-C", integrated_video_calling: "No — display only", wireless_presentation: "Supported",
      movable_furniture: "Yes", natural_light: "Medium", physical_writable_surface: "Whiteboard wall", storage: "None",
      hearing_loop: "Yes", accessible_restroom: "Same floor", step_free_access: "Yes", adjustable_height_table: "No",
      cancellation: "Up to 1 hour before start", food_and_drink: "Drinks and cold food permitted", external_visitors: "Permitted with host present", extension: "May extend by 30 minutes if free",
    },
  },
  atlas: {
    id: "atlas", name: "Atlas Room", capacityNumber: 10, videoYes: true, stepFreeYes: false,
    fields: {
      capacity: "10 people", building: "Heritage Building", floor: "Level 2", room_type: "Workshop room",
      display: "55-inch display", connections: "HDMI", integrated_video_calling: "Yes — room camera and microphone", wireless_presentation: "Supported",
      movable_furniture: "Yes", natural_light: "High", physical_writable_surface: "Two whiteboards", storage: "Shelving",
      hearing_loop: "No", accessible_restroom: "Ground floor only", step_free_access: "No — stair access only", adjustable_height_table: "Yes",
      cancellation: "Up to 30 minutes before start", food_and_drink: "Drinks permitted", external_visitors: "Permitted", extension: "Not available",
    },
  },
  willow: {
    id: "willow", name: "Willow Room", capacityNumber: 10, videoYes: true, stepFreeYes: true,
    fields: {
      capacity: "10 people", building: "South Building", floor: "Ground floor", room_type: "Hybrid meeting room",
      display: "65-inch display", connections: "HDMI and USB-C", integrated_video_calling: "Yes — room camera and microphone", wireless_presentation: "Supported",
      movable_furniture: "Limited", natural_light: "Medium", physical_writable_surface: "None", storage: "None",
      hearing_loop: "Yes", accessible_restroom: "Adjacent", step_free_access: "Yes", adjustable_height_table: "Yes",
      cancellation: "Up to 30 minutes before start", food_and_drink: "Drinks permitted", external_visitors: "Permitted", extension: "May extend if no later booking",
    },
  },
  juniper: {
    id: "juniper", name: "Juniper Room", capacityNumber: 10, videoYes: true, stepFreeYes: true,
    fields: {
      capacity: "10 people", building: "East Building", floor: "Ground floor", room_type: "Project room",
      display: "65-inch display", connections: "HDMI and USB-C", integrated_video_calling: "Yes — room camera and microphone", wireless_presentation: "Supported",
      movable_furniture: "Yes", natural_light: "Medium", physical_writable_surface: "Large whiteboard", storage: "Small cabinet",
      hearing_loop: "Yes", accessible_restroom: "Adjacent", step_free_access: "Yes", adjustable_height_table: "Yes",
      cancellation: "Up to 30 minutes before start", food_and_drink: "Drinks and cold food permitted", external_visitors: "Permitted", extension: "May extend by 30 minutes if free",
    },
  },
  orchard: {
    id: "orchard", name: "Orchard Room", capacityNumber: 6, videoYes: true, stepFreeYes: true,
    fields: {
      capacity: "6 people", building: "East Building", floor: "Level 1", room_type: "Focus room",
      display: "50-inch display", connections: "USB-C", integrated_video_calling: "Yes — room camera and microphone", wireless_presentation: "Supported",
      movable_furniture: "No", natural_light: "High", physical_writable_surface: "Small whiteboard", storage: "None",
      hearing_loop: "No", accessible_restroom: "Same floor", step_free_access: "Yes", adjustable_height_table: "Yes",
      cancellation: "Up to 15 minutes before start", food_and_drink: "Drinks permitted", external_visitors: "Permitted", extension: "Not available",
    },
  },
  summit: {
    id: "summit", name: "Summit Room", capacityNumber: 14, videoYes: true, stepFreeYes: true,
    fields: {
      capacity: "14 people", building: "North Building", floor: "Level 4", room_type: "Conference room",
      display: "Dual 75-inch displays", connections: "HDMI and USB-C", integrated_video_calling: "Yes — room camera and microphone", wireless_presentation: "Supported",
      movable_furniture: "No", natural_light: "High", physical_writable_surface: "Whiteboard wall", storage: "Credenza",
      hearing_loop: "Yes", accessible_restroom: "Same floor", step_free_access: "Yes", adjustable_height_table: "No",
      cancellation: "Up to 2 hours before start", food_and_drink: "Catering permitted", external_visitors: "Internal staff only during this booking period", extension: "May extend if no later booking",
    },
  },
};

export function roomFieldInformationId(roomId: RoomId, field: RoomFieldKey) { return `information.room.${roomId}.${field}`; }
export function roomNameInformationId(roomId: RoomId) { return `information.room.${roomId}.name`; }
export function roomSectionInformationId(roomId: RoomId, section: RoomSectionId) { return `information.room.${roomId}.section.${section}`; }

export const ALL_ROOM_FIELD_INFORMATION_IDS = ROOM_IDS.flatMap((roomId) => ROOM_FIELD_KEYS.map((field) => roomFieldInformationId(roomId, field)));
export const ALL_ROOM_NAME_INFORMATION_IDS = ROOM_IDS.map(roomNameInformationId);
export const ALL_ROOM_SECTION_INFORMATION_IDS = ROOM_IDS.flatMap((roomId) => ROOM_SECTION_IDS.map((section) => roomSectionInformationId(roomId, section)));
