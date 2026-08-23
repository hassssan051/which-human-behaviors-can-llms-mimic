import fs from "node:fs";
import crypto from "node:crypto";
import postgres from "postgres";

const DATABASE_URL = process.env.DATABASE_URL;
const CODE_PEPPER = process.env.CODE_PEPPER;
const COHORT_ID =
  process.env.COHORT_ID ?? "3c844e39-9e56-4dfe-837b-0d6489bc89df";

if (!DATABASE_URL) throw new Error("DATABASE_URL is required");
if (!CODE_PEPPER || CODE_PEPPER.length < 16) {
  throw new Error("CODE_PEPPER is required and must match Vercel Production");
}

const rawCodes = fs
  .readFileSync("study_ids.txt", "utf8")
  .split(/\r?\n/)
  .map((x) => x.trim())
  .filter(Boolean);

if (rawCodes.length !== 100) {
  throw new Error(`Expected exactly 100 Study IDs; found ${rawCodes.length}`);
}

if (new Set(rawCodes).size !== 100) {
  throw new Error("study_ids.txt contains duplicate Study IDs");
}

for (const code of rawCodes) {
  if (!/^\d{8}$/.test(code)) {
    throw new Error(`Invalid Study ID: ${code}`);
  }
}

const ORDERS = {
  O1: [
    "course_configuration",
    "information_decision",
    "troubleshooting_recovery",
  ],
  O2: [
    "course_configuration",
    "troubleshooting_recovery",
    "information_decision",
  ],
  O3: [
    "information_decision",
    "course_configuration",
    "troubleshooting_recovery",
  ],
  O4: [
    "information_decision",
    "troubleshooting_recovery",
    "course_configuration",
  ],
  O5: [
    "troubleshooting_recovery",
    "course_configuration",
    "information_decision",
  ],
  O6: [
    "troubleshooting_recovery",
    "information_decision",
    "course_configuration",
  ],
};

const ORDER_IDS = Object.keys(ORDERS);
const ROOM_ORDERS = ["R1", "R2", "R3", "R4", "R5", "R6", "R7"];

function leastUsed(keys, counts) {
  const minimum = Math.min(...keys.map((key) => counts.get(key) ?? 0));
  const tied = keys.filter((key) => (counts.get(key) ?? 0) === minimum);
  return tied[crypto.randomInt(tied.length)];
}

function accessCodeHash(code) {
  return crypto
    .createHash("sha256")
    .update(`${CODE_PEPPER}:${code.trim().toUpperCase()}`)
    .digest("hex");
}

const sql = postgres(DATABASE_URL, {
  prepare: false,
  max: 1,
});

const mapping = [
  "study_id,reference,participant_id,sequence_id,room_order_variant",
];

try {
  await sql.begin(async (tx) => {
    // Same per-cohort serialization principle used by issueParticipant().
    await tx`
      select pg_advisory_xact_lock(hashtext(${COHORT_ID}))
    `;

    const [cohort] = await tx`
      select id, phase_v2, status, workflow_versions
      from public.cohorts
      where id = ${COHORT_ID}
    `;

    if (!cohort) throw new Error("Study cohort not found");
    if (cohort.phase_v2 !== "study")
      throw new Error("Cohort is not phase=study");
    if (cohort.status !== "active")
      throw new Error("Study cohort is not active");

    const [{ participant_count }] = await tx`
      select count(*)::int as participant_count
      from public.participants
      where cohort_id = ${COHORT_ID}
    `;

    if (participant_count !== 0) {
      throw new Error(
        `Study cohort already has ${participant_count} participants. Aborting to prevent duplicate issuance.`,
      );
    }

    const sequenceCounts = new Map();
    const roomCounts = new Map();

    for (let index = 0; index < rawCodes.length; index++) {
      const code = rawCodes[index];
      const reference = `STUDY-${String(index + 1).padStart(3, "0")}`;

      const sequenceId = leastUsed(ORDER_IDS, sequenceCounts);
      const roomOrderVariant = leastUsed(ROOM_ORDERS, roomCounts);

      const hash = accessCodeHash(code);

      const [participant] = await tx`
        insert into public.participants
          (cohort_id, reference, access_code_hash, active)
        values
          (${COHORT_ID}, ${reference}, ${hash}, true)
        returning id
      `;

      const order = ORDERS[sequenceId];

      for (let ordinal = 0; ordinal < order.length; ordinal++) {
        const workflowId = order[ordinal];
        const workflowVersion = cohort.workflow_versions[workflowId];

        if (!workflowVersion) {
          throw new Error(`Missing workflow version for ${workflowId}`);
        }

        const condition =
          workflowId === "information_decision" ? { roomOrderVariant } : {};

        await tx`
          insert into public.workflow_assignments
            (
              participant_id,
              workflow_id,
              ordinal,
              sequence_id,
              condition_variant,
              workflow_version
            )
          values
            (
              ${participant.id},
              ${workflowId},
              ${ordinal + 1},
              ${sequenceId},
              ${JSON.stringify(condition)}::jsonb,
              ${workflowVersion}
            )
        `;
      }

      // issueParticipant counts sequence IDs across all three assignment rows.
      sequenceCounts.set(sequenceId, (sequenceCounts.get(sequenceId) ?? 0) + 3);

      roomCounts.set(
        roomOrderVariant,
        (roomCounts.get(roomOrderVariant) ?? 0) + 1,
      );

      mapping.push(
        [code, reference, participant.id, sequenceId, roomOrderVariant].join(
          ",",
        ),
      );
    }
  });

  fs.writeFileSync("study_id_map.csv", mapping.join("\n") + "\n");

  console.log("SUCCESS");
  console.log("Created 100 participants and 300 workflow assignments.");
  console.log("Created researcher-only study_id_map.csv");
} finally {
  await sql.end({ timeout: 5 });
}
