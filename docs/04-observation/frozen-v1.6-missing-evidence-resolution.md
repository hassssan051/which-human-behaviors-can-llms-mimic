# Frozen v1.6 amendment — missing-critical-evidence propagation

**Status:** RE-FROZEN before participant data collection. This amendment
clarifies, without changing any behavioral formula, the missing-evidence rule
left implicit in the v1.5 observation specification.

## Deterministic rule

`missing_critical_evidence` is **trace-global**. If any canonical observation
in a workflow trace has that quality status, every atomic code and derived
measure for that trace has status `missing` and value `null`.

`technical_invalid` takes precedence: if any observation is technically
invalid, existing `technical_invalid` handling remains authoritative.

## Rationale

Canonical observations supply the ordered state, exposure, action, and event
facts used by historical, temporal, and eligibility-dependent rules. A missing
critical observation makes it impossible to establish that no omitted fact
changes an earlier exposure set, action count, first/last boundary, or
conditional opportunity. Partial behavioral values would therefore imply an
unsupported completeness claim.

This is a data-quality classification, not an actor outcome. It is distinct
from valid zero/no, `not_applicable`, administrative `censored`, and
`technical_invalid`.

## Implementation and conformance

The Course, Information/Decision, and Troubleshooting/Recovery atomic and
derived implementations apply this rule. The derived-measure correctness suite
contains one representative `missing_critical_evidence` regression per
workflow and checks that it is not silently recoded as `technical_invalid`.
