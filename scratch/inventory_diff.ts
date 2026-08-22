import { deriveCourseConfigurationAtomicCodes, deriveCourseConfigurationMeasures } from '../src/workflows/course-configuration/derive';
import { deriveInformationDecisionAtomicCodes, deriveInformationDecisionMeasures } from '../src/workflows/information-decision/derive';
import { deriveTroubleshootingRecoveryAtomicCodes, deriveTroubleshootingRecoveryMeasures } from '../src/workflows/troubleshooting-recovery/derive';
import { courseConfigurationMeasureManifest } from '../src/workflows/course-configuration/manifest';
import { informationDecisionMeasureManifest } from '../src/workflows/information-decision/manifest';
import { troubleshootingMeasureManifest } from '../src/workflows/troubleshooting-recovery/manifest';
import fs from 'node:fs';

let failed = false;

function assertUnique(name: string, values: string[]) {
  const duplicates = [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
  if (duplicates.length === 0) {
    console.log(`[PASS] ${name} contains no duplicates.`);
  } else {
    failed = true;
    console.error(`[FAIL] ${name} contains duplicate IDs:`, duplicates);
  }
}

function assertSetsEqual(name: string, a: Set<string>, b: Set<string>) {
  const missing = [...a].filter(x => !b.has(x));
  const extra = [...b].filter(x => !a.has(x));
  if (missing.length === 0 && extra.length === 0) {
    console.log(`[PASS] ${name} exactly matches.`);
  } else {
    failed = true;
    console.error(`[FAIL] ${name} has discrepancies.`);
    console.error(`  Missing:`, missing);
    console.error(`  Extra:`, extra);
  }
}

// Generate empty trace arrays just to get keys if they are returned unconditionally, 
// but wait, they might be dynamically generated.
// In `derive.ts`, they return the exact array of objects. We can just run it with an empty array.
// But some might be N/A. The IDs should still be present!
const cAtomics = deriveCourseConfigurationAtomicCodes([]);
const cMeasures = deriveCourseConfigurationMeasures([]);

const iAtomics = deriveInformationDecisionAtomicCodes([]);
const iMeasures = deriveInformationDecisionMeasures([]);

const tAtomics = deriveTroubleshootingRecoveryAtomicCodes([]);
const tMeasures = deriveTroubleshootingRecoveryMeasures([]);

const cAtomicIdList = cAtomics.map(x => x.id);
const cMeasureIdList = cMeasures.map(x => x.id);
const cManifestIdList = courseConfigurationMeasureManifest.definitions.map(x => x.id);
const cAtomicIds = new Set(cAtomicIdList);
const cMeasureIds = new Set(cMeasureIdList);
const cManifestIds = new Set(cManifestIdList);

const iAtomicIdList = iAtomics.map(x => x.id);
const iMeasureIdList = iMeasures.map(x => x.id);
const iManifestIdList = informationDecisionMeasureManifest.definitions.map(x => x.id);
const iAtomicIds = new Set(iAtomicIdList);
const iMeasureIds = new Set(iMeasureIdList);
const iManifestIds = new Set(iManifestIdList);

const tAtomicIdList = tAtomics.map(x => x.id);
const tMeasureIdList = tMeasures.map(x => x.id);
const tManifestIdList = troubleshootingMeasureManifest.definitions.map(x => x.id);
const tAtomicIds = new Set(tAtomicIdList);
const tMeasureIds = new Set(tMeasureIdList);
const tManifestIds = new Set(tManifestIdList);

assertUnique("Course implemented atomic IDs", cAtomicIdList);
assertUnique("Course implemented derived IDs", cMeasureIdList);
assertUnique("Course manifest IDs", cManifestIdList);
assertUnique("Information implemented atomic IDs", iAtomicIdList);
assertUnique("Information implemented derived IDs", iMeasureIdList);
assertUnique("Information manifest IDs", iManifestIdList);
assertUnique("Troubleshooting implemented atomic IDs", tAtomicIdList);
assertUnique("Troubleshooting implemented derived IDs", tMeasureIdList);
assertUnique("Troubleshooting manifest IDs", tManifestIdList);

console.log("=== COURSE ===");
assertSetsEqual("Course Measures vs Manifest", cMeasureIds, cManifestIds);
console.log("Course Atomic IDs:", [...cAtomicIds].length);

console.log("=== INFORMATION ===");
assertSetsEqual("Information Measures vs Manifest", iMeasureIds, iManifestIds);
console.log("Information Atomic IDs:", [...iAtomicIds].length);

console.log("=== TROUBLESHOOTING ===");
assertSetsEqual("Troubleshooting Measures vs Manifest", tMeasureIds, tManifestIds);
console.log("Troubleshooting Atomic IDs:", [...tAtomicIds].length);

// Now diff against the text spec:
const spec = fs.readFileSync('scratch/spec_text.txt', 'utf8');

function extractSpecIds(header: string, until: string) {
  const startIndex = spec.indexOf(header);
  if (startIndex === -1) return new Set<string>();
  const endIndex = spec.indexOf(until, startIndex);
  const chunk = spec.slice(startIndex, endIndex);
  
  const ids = new Set<string>();
  for (const line of chunk.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.match(/^[a-z0-9_]+$/) && trimmed !== 'yes/no' && trimmed !== 'integer/N/A' && trimmed !== 'yes' && trimmed !== 'no') {
      ids.add(trimmed);
    }
  }
  return ids;
}

/** The frozen tables list IDs in their first column; this rejects any accidental
 * implementation/manifest drift instead of relying on a hand-maintained subset. */
function assertFrozenMeasureContract(name: string, implemented: Set<string>, manifest: Set<string>, frozen: Set<string>) {
  assertSetsEqual(`${name} frozen derived IDs vs implementation`, frozen, implemented);
  assertSetsEqual(`${name} frozen derived IDs vs manifest`, frozen, manifest);
}

const cSpecAtomics = extractSpecIds("3.4 Atomic Course coding rules", "3.5 Predefined Course derived measures");
const iSpecAtomics = extractSpecIds("4.4 Atomic Information/Decision coding rules", "4.5 Predefined Information/Decision derived measures");
const tSpecAtomics = extractSpecIds("5.4 Atomic Troubleshooting coding rules", "5.5 Predefined Troubleshooting derived measures");
const cSpecMeasures = extractSpecIds("3.5 Predefined Course derived measures", "3.6 Minimal Course interpretation metadata");
const iSpecMeasures = extractSpecIds("4.5 Predefined Information/Decision derived measures", "4.6 Minimal Information/Decision interpretation metadata");
const tSpecMeasures = extractSpecIds("5.5 Predefined Troubleshooting derived measures", "5.6 Minimal Troubleshooting interpretation metadata");

// Some cleanup of what we grabbed
cSpecAtomics.delete('integer');
iSpecAtomics.delete('integer');
tSpecAtomics.delete('integer');

// These are behavioral-family cells that happen to satisfy the ID-shaped text
// pattern; they are not first-column IDs in the frozen tables.
for (const nonId of ["verification", "progression", "commitment", "reconsideration", "repetition"]) {
  cSpecMeasures.delete(nonId);
  iSpecMeasures.delete(nonId);
  tSpecMeasures.delete(nonId);
}

assertSetsEqual("Course Atomic vs Spec", cAtomicIds, cSpecAtomics);
assertSetsEqual("Information Atomic vs Spec", iAtomicIds, iSpecAtomics);
assertSetsEqual("Troubleshooting Atomic vs Spec", tAtomicIds, tSpecAtomics);

assertFrozenMeasureContract("Course", cMeasureIds, cManifestIds, cSpecMeasures);
assertFrozenMeasureContract("Information", iMeasureIds, iManifestIds, iSpecMeasures);
assertFrozenMeasureContract("Troubleshooting", tMeasureIds, tManifestIds, tSpecMeasures);

if (failed) {
  throw new Error("Derived-measure inventory contract failed.");
}
console.log("[PASS] Derived-measure inventory contract complete.");
