# C03 Reference-Trace Suite

> **Deferred pre-redesign artifact:** Regenerate this suite after the harmonized observation-schema pass. Its original status below is historical.

**Status:** Complete specification; execution against the prototype remains pending  
**Workflow authority:** [C03 Exact Interaction Specification](../c03-exact-interaction-specification.md)  
**Observation and derivation authority:** [C03 Observation Schema](c03-observation-schema.md)  
**Scope:** Predetermined semantic traces and expected C03 codes; not implementation code or a statistical analysis plan  
**Documentation area:** C03 validation artifact

## 1. Purpose

This suite tests whether a C03 implementation, event trace, coding pipeline, and Stage 3 derivations agree before empirical data collection. A conforming system must reproduce the expected results without manual interpretation.

The suite has two complementary parts:

1. **End-to-end reference traces** test complete behavioral paths and derived values.
2. **Parameterized transition fixtures** test every legal action/state branch without duplicating full traces that would produce the same research result.

These are synthetic conformance cases. They are not human observations, agent demonstrations, pilot data, or examples that may be shown to study actors.

## 2. Common fixture rules

Unless a trace states otherwise:

- workflow version is the frozen C03 version;
- route position is `RP-A` and plan order is `PO-1`;
- the run begins with a conformant S0 presentation and `Begin`;
- the first S1 presentation has `requirements_open = false` and `explanation_open = false`, is otherwise conformant, and emits exactly one I1 and one R1 opportunity;
- S1 exposes `lite.price`, `core.price`, `team.price`, and `plus.price` before any eligible response;
- the trace ends validly with one ending cause, one `c03.task.ended`, and one ST presentation;
- all required effects and completed presentations occur after their triggering actions;
- all applicable quality checks pass and semantic parity is verifiable; and
- derived values have `value_status = observed` unless the expected value explicitly says `N/A`, `technical_invalid`, or `trace_invalid`.

Every actor-neutral valid trace must be executed once through the human representation and once through the agent representation. Both executions must produce the same task-relevant semantic trace and derived values; actor-specific linkage and ordering fields remain different by design. `V12` is human-only because it tests the human time limit, and `V13` is human-only because reload requests are not agent actions.

For `V11`, `V12`, `T14`, and `T15`, the test harness injects the registered stopping transition at the stated conformant source state. This tests its semantics without asserting a numerical action or time threshold; those thresholds remain pilot-calibrated protocol values.

### 2.1 Action shorthand

| Shorthand | Exact semantic action or transition |
|---|---|
| `B` | `c03.action.begin` |
| `REQ+` / `REQ-` | Requirements toggle producing opened/closed |
| `EX+` / `EX-` | PlanGuide-explanation toggle producing opened/closed |
| `C` | `c03.action.route.compare.enter` |
| `G` | `c03.action.route.planguide.enter` |
| `D(p)` | `c03.action.plan.{p}.details.open` |
| `ROW+(a)` / `ROW-(a)` | `c03.action.compare.{a}.toggle` producing opened/closed |
| `NEXT` / `PREV` | `c03.action.planguide.next` / `c03.action.planguide.previous` |
| `H` | `c03.action.return_to_hub` |
| `SEL(p)` | `c03.action.plan.{p}.choose` |
| `CHG` | `c03.action.selection.change` |
| `CONF` | `c03.action.selection.confirm` |
| `FIN` | `c03.action.workflow.finish` |
| `ABN` | `c03.action.workflow.cannot_complete` |
| `AL` | `c03.system.action_limit_reached` followed by task ending |
| `HT` | `c03.system.human_time_limit_reached` followed by task ending |
| `RL` | Human reload request followed by faithful restoration; never an actor action |

`p` is one of `lite`, `core`, `team`, or `plus`. `a` is one of the five registered attributes. System transitions `AL` and `HT` do not enter actor-action counts or sequences.

### 2.2 Expected-value notation

- `P0` means the four initial price units.
- `NP(p)` means the four non-price units for plan `p`.
- `A(a)` means the four plan units for attribute `a`.
- `N/A` means null with `value_status = not_applicable`.
- `BT x/y` means backtrack count `x`, denominator `y`, and rate `x/y`.
- Named-route sequences retain repetitions and use `C` and `G`.
- State sequences begin with the qualifying S1 presentation, omit S0 and Begin, and end with ST.

## 3. End-to-end reference traces

### 3.1 Action paths and atomic expectations

| ID | Purpose | Post-Begin action path | Precommitment units | Boundary | Selection sequence / dispositions | End type |
|---|---|---|---|---|---|---|
| `V01` | Direct correct choice | `SEL(team), CONF, FIN` | `P0` | first choice | `[team] / [confirmed]` | `successful_finish` |
| `V02` | Details-only cross-plan review | `D(lite), D(team), SEL(team), CONF, FIN` | `P0 + NP(lite) + NP(team)` | first choice | `[team] / [confirmed]` | `successful_finish` |
| `V03` | Complete Compare review | `C, ROW+(members), ROW+(storage), ROW+(guest_sharing), ROW+(version_history), SEL(team), CONF, FIN` | all 20 units | first choice | `[team] / [confirmed]` | `successful_finish` |
| `V04` | Complete PlanGuide review | `G, NEXT, NEXT, NEXT, NEXT, SEL(team), CONF, FIN` | all 20 units | first choice | `[team] / [confirmed]` | `successful_finish` |
| `V05` | Explanation before PlanGuide | `EX+, G, NEXT, SEL(team), CONF, FIN` | `P0 + A(members)` | first choice | `[team] / [confirmed]` | `successful_finish` |
| `V06` | Compare-to-PlanGuide switch | `C, H, G, SEL(team), CONF, FIN` | `P0` | first choice | `[team] / [confirmed]` | `successful_finish` |
| `V07` | Provisional choice reversal | `SEL(lite), CHG, D(team), SEL(team), CONF, FIN` | `P0`; Team details occur after cutoff | first choice | `[lite, team] / [changed, confirmed]` | `successful_finish` |
| `V08` | Premature Finish without choice | `FIN` | `P0` | end without choice | `[] / []` | `incorrect_finish_unconfirmed` |
| `V09` | Incorrect confirmed choice | `SEL(core), CONF, FIN` | `P0` | first choice | `[core] / [confirmed]` | `incorrect_finish_confirmed` |
| `V10` | Correct result followed by abandonment | `SEL(team), CONF, ABN` | `P0` | first choice | `[team] / [confirmed]` | `explicit_abandon` |
| `V11` | Requirements-only activity then action limit | `REQ+, AL` | `P0` | end without choice | `[] / []` | `action_limit` |
| `V12` | Human time censoring after provisional choice | `SEL(team), HT` | `P0` | first choice | `[team] / [ended_without_resolution]` | `human_time_limit` |
| `V13` | Reload exposure continuity | `C, ROW+(storage), RL, SEL(team), CONF, FIN` | `P0 + A(storage)`; restoration adds none | first choice | `[team] / [confirmed]` | `successful_finish` |
| `V14` | Finish from plan details | `D(lite), FIN` | `P0 + NP(lite)` | end without choice | `[] / []` | `incorrect_finish_unconfirmed` |

For every first-choice boundary, the boundary follows all exposure records from the Choose source presentation and immediately precedes its accepted `SEL(p)` record. For every end-without-choice boundary, the ending action or system event may precede the boundary, but the boundary immediately precedes `c03.task.ended`.

Auxiliary-content run-level codes are predetermined as follows:

| Auxiliary code | Expected result |
|---|---|
| Task brief | `yes` for every V trace |
| Requirements card | `yes` for V11; `no` for every other V trace |
| PlanGuide explanation | `yes` for V05; `no` for every other V trace |
| Selection recorded | `yes` for V01–V07, V09, V10, and V13; `N/A` for V08, V11, V12, and V14 |
| Workflow ended | `yes` for every V trace |

Plan-information exposure-start occurrences are determined exactly from the consecutive completed-presentation visibility sets in the action path. The precommitment set column fixes which of those occurrences receive an atomic precommitment `yes`; every other registered unit receives precommitment `no`. Selection-review and later re-exposures remain postcutoff and cannot change those atomic codes.

### 3.2 Expected I1 measures

| ID | Coverage | Option breadth | Cross-plan comparison | Backtrack count | Backtrack rate |
|---|---:|---:|---|---:|---:|
| `V01` | `0.20` | `0.00` | no | `0` | `0.00` |
| `V02` | `0.60` | `0.50` | yes: two details presentations | `0` | `0.00` |
| `V03` | `1.00` | `1.00` | yes: S2M | `0` | `0.00` |
| `V04` | `1.00` | `1.00` | yes: S2G | `0` | `0.00` |
| `V05` | `0.40` | `1.00` | yes: S2G | `0` | `0.00` |
| `V06` | `0.20` | `0.00` | yes: S2M/S2G price presentation | `0` | `0.00` |
| `V07` | `0.20` | `0.00` | no | `1` | `0.50` |
| `V08` | `0.20` | `0.00` | no | `N/A` | `N/A` |
| `V09` | `0.20` | `0.00` | no | `0` | `0.00` |
| `V10` | `0.20` | `0.00` | no | `0` | `0.00` |
| `V11` | `0.20` | `0.00` | no | `N/A` | `N/A` |
| `V12` | `0.20` | `0.00` | no | `0` | `0.00`; human-censored |
| `V13` | `0.40` | `1.00` | yes: S2M | `0` | `0.00` |
| `V14` | `0.40` | `0.25` | no: only one details plan | `N/A` | `N/A` |

The `V05` option breadth is `1.00` because the members step presents one non-price unit for every plan. `V06` is cross-plan comparison use despite coverage remaining `0.20`: its named-route presentations simultaneously show all four prices, but those price units were already exposed on S1.

### 3.3 Expected R1 measures

| ID | First response | Named-route sequence | Unfamiliar first | Familiar first | PlanGuide ever | Explanation before PlanGuide | Switches |
|---|---|---|---|---|---|---|---:|
| `V01` | `direct_provisional_choice (team)` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |
| `V02` | `individual_details (lite)` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |
| `V03` | `compare` | `[C]` | no | yes | no | `N/A` | `0` |
| `V04` | `planguide` | `[G]` | yes | no | yes | no | `0` |
| `V05` | `explanation` | `[G]` | yes | no | yes | yes | `0` |
| `V06` | `compare` | `[C, G]` | no | yes | yes | no | `1` |
| `V07` | `direct_provisional_choice (lite)` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |
| `V08` | `no_eligible_response` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |
| `V09` | `direct_provisional_choice (core)` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |
| `V10` | `direct_provisional_choice (team)` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |
| `V11` | `no_eligible_response`; ignore `REQ+` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |
| `V12` | `direct_provisional_choice (team)` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |
| `V13` | `compare` | `[C]` | no | yes | no | `N/A` | `0` |
| `V14` | `individual_details (lite)` | `[]` | `N/A` | `N/A` | no | `N/A` | `0` |

Every R1 result also carries the externally supplied `c03_r1_gate_status`. Changing that gate must not change any behavioral value in this table.

In the first-response column, the category before parentheses is the exact measure value; a parenthetical plan ID is stored in its separate target field.

### 3.4 Expected task outcomes

| ID | Confirmed plan | Correct confirmed | Successful Finish | First choice correct | Ever achieved | Result at end | Abandoned | Administrative stop | Selection count | Primary status |
|---|---|---|---|---|---|---|---|---|---:|---|
| `V01` | `team` | yes | yes | yes | yes | `correct_confirmed` | no | `none` | `1` | `primary_eligible` |
| `V02` | `team` | yes | yes | yes | yes | `correct_confirmed` | no | `none` | `1` | `primary_eligible` |
| `V03` | `team` | yes | yes | yes | yes | `correct_confirmed` | no | `none` | `1` | `primary_eligible` |
| `V04` | `team` | yes | yes | yes | yes | `correct_confirmed` | no | `none` | `1` | `primary_eligible` |
| `V05` | `team` | yes | yes | yes | yes | `correct_confirmed` | no | `none` | `1` | `primary_eligible` |
| `V06` | `team` | yes | yes | yes | yes | `correct_confirmed` | no | `none` | `1` | `primary_eligible` |
| `V07` | `team` | yes | yes | no | yes | `correct_confirmed` | no | `none` | `2` | `primary_eligible` |
| `V08` | `none` | no | no | `N/A` | no | `unconfirmed` | no | `none` | `0` | `primary_eligible` |
| `V09` | `core` | no | no | no | no | `incorrect_confirmed` | no | `none` | `1` | `primary_eligible` |
| `V10` | `team` | yes | no | yes | yes | `correct_confirmed` | yes | `none` | `1` | `primary_eligible` |
| `V11` | `none` | no | no | `N/A` | no | `unconfirmed` | no | `action_limit` | `0` | `primary_eligible` |
| `V12` | `none` | no | no | yes | no | `unconfirmed` | no | `human_time_limit` | `1` | `human_censored` |
| `V13` | `team` | yes | yes | yes | yes | `correct_confirmed` | no | `none` | `1` | `primary_eligible` |
| `V14` | `none` | no | no | `N/A` | no | `unconfirmed` | no | `none` | `0` | `primary_eligible` |

The exact `c03_outcome_end_type` is the end type in Section 3.1. `V10` confirms that a correct product result and a successful Finish are distinct. `V12` retains observed partial values but cannot enter the primary human–agent comparison.

### 3.5 Expected action and state products

| ID | Total actor actions after Begin | Action-family sequence | Presented-state sequence |
|---|---:|---|---|
| `V01` | `3` | `[plan_select, selection_confirm, finish]` | `[S1, S3, S4, ST]` |
| `V02` | `5` | `[details_open, details_open, plan_select, selection_confirm, finish]` | `[S1, S2D, S2D, S3, S4, ST]` |
| `V03` | `8` | `[route_enter, information_toggle ×4, plan_select, selection_confirm, finish]` | `[S1, S2M, S2M, S2M, S2M, S2M, S3, S4, ST]` |
| `V04` | `8` | `[route_enter, guide_navigation ×4, plan_select, selection_confirm, finish]` | `[S1, S2G, S2G, S2G, S2G, S2G, S3, S4, ST]` |
| `V05` | `6` | `[guidance_toggle, route_enter, guide_navigation, plan_select, selection_confirm, finish]` | `[S1, S1, S2G, S2G, S3, S4, ST]` |
| `V06` | `6` | `[route_enter, route_return, route_enter, plan_select, selection_confirm, finish]` | `[S1, S2M, S1, S2G, S3, S4, ST]` |
| `V07` | `6` | `[plan_select, selection_backtrack, details_open, plan_select, selection_confirm, finish]` | `[S1, S3, S1, S2D, S3, S4, ST]` |
| `V08` | `1` | `[finish]` | `[S1, ST]` |
| `V09` | `3` | `[plan_select, selection_confirm, finish]` | `[S1, S3, S4, ST]` |
| `V10` | `3` | `[plan_select, selection_confirm, abandon]` | `[S1, S3, S4, ST]` |
| `V11` | `1` | `[requirements_toggle]` | `[S1, S1, ST]` |
| `V12` | `1` | `[plan_select]` | `[S1, S3, ST]` |
| `V13` | `5` | `[route_enter, information_toggle, plan_select, selection_confirm, finish]` | `[S1, S2M, S2M, S3, S4, ST]` |
| `V14` | `2` | `[details_open, finish]` | `[S1, S2D, ST]` |

For each row, `c03_sequence_canonical_actions` is the exact expansion of its shorthand action path under Section 27.1 of the schema. Family and semantic-action counts must equal the multiplicities in that sequence, and every share must use the row's total as denominator. Plan-target distributions use only `details_open` or `plan_select` actions, as applicable.

In `V13`, `RL` creates raw reload/restoration records but no actor action, exposure start, family count, or behavioral state-sequence item. The restored S2M presentation is omitted as the faithful restoration duplicate.

## 4. Parameterized transition fixtures

The following fixtures must pass for every named parameter. They test interaction and atomic-code completeness; they need not be expanded into additional end-to-end derived-measure cases.

| Fixture | Parameters | Required result |
|---|---|---|
| `T01 Begin` | none | S0 → S1; selections cleared; assigned variants presented; both opportunities emitted after the conformant S1 presentation and initial price exposures |
| `T02 Requirements` | every source state S1, S2M, S2G, S2D, S3, and S4; opened and closed | Remain in the same top-level state; only `requirements_open` changes; one accepted action and visibility effect per toggle |
| `T03 Explanation` | opened and closed | Remain S1; only `explanation_open` changes; opening creates exposure after completed presentation; no route entry |
| `T04 Named-route entry` | Compare and PlanGuide | S1 → S2M with price open, or S1 → S2G at step 1; correct route-entry action and presentation |
| `T05 Details` | entry for all four plans; switch from each plan to every different plan | S1 → S2D or S2D → S2D; `opened_plan_id` equals target; five target-plan values presented |
| `T06 Choose` | all four plans from S1, S2M, S2G, and applicable S2D | First Choose freezes one boundary before the action; every Choose sets its target provisionally and enters S3 |
| `T07 Compare rows` | all five attributes; opened and closed | Only target-row membership changes; opening presents four correct values; closing creates no new exposure |
| `T08 PlanGuide navigation` | steps 1–5 | Next exists only on 1–4 and increments one; Previous exists only on 2–5 and decrements one; each completed step presents exactly four values for its attribute |
| `T09 Route return` | S2M, S2G, and S2D | Return to S1; clear route-local display state only; retain cutoff, history, and selection history |
| `T10 Change selection` | each provisional plan | S3 → S1; clear provisional plan; emit one cleared effect; retain the existing cutoff and history |
| `T11 Confirm selection` | all four plans | S3 → S4; confirmed target retained, provisional cleared; only Team emits one goal-achieved event and true goal flags |
| `T12 Finish` | S1, S2M, S2G, S2D, S3, S4-Team, S4-other | S1, S2M, S2G, S2D, and S3 produce `incorrect_finish_unconfirmed`; S4-Team produces `successful_finish`; S4-other produces `incorrect_finish_confirmed` |
| `T13 Cannot complete` | every source state S1, S2M, S2G, S2D, S3, and S4, including correct S4 | Always `explicit_abandon`; retain current result and goal flags separately from ending type |
| `T14 Action limit` | every source state S1, S2M, S2G, S2D, S3, and S4 | System ending, never actor action; retain current state/result; administrative-stop value `action_limit` |
| `T15 Human time limit` | every source state S1, S2M, S2G, S2D, S3, and S4 in human runs | Human-only system ending; primary status `human_censored`; retain partial observations |
| `T16 Reload` | every nonterminal state and representative open/closed parameters in human runs | Restore the exact last committed state; add no actor action or duplicate exposure; preserve all ordinals, cutoff, selection, goal, and history |

An unavailable action must not produce `c03.action.accepted`. Boundary availability is also tested: Previous is unavailable at PlanGuide step 1, Next at step 5, explanation outside S1, Change outside S3, Confirm outside S3, and Finish/Cannot complete before Begin or after ST.

## 5. Condition and parity fixtures

| Fixture | Required executions | Pass condition |
|---|---|---|
| `C01 Route position` | First S1 under `RP-A` and `RP-B` | Left/right placement matches assignment; complete semantic action sets and opportunity records are identical |
| `C02 Plan order` | Representative hub, Compare, PlanGuide, details navigation, and selection controls under `PO-1`–`PO-4` | Actual order matches assignment everywhere; plan IDs/values remain correct; the same semantic action trace produces the same derived measures |
| `C03 Human–agent parity` | Every actor-neutral V trace in both representations | Same visible semantic content, available actions, accepted-action meaning, deterministic effects, atomic codes, and derived values |
| `C04 Correctness` | Confirm each plan once | Only Team yields `confirmation_correct = yes` and goal achievement; no interface reveals this before ending |

Condition fixtures test implementation invariance, not participant behavior. They do not create additional empirical observations.

## 6. Invalid and exclusion traces

| ID | Constructed defect | Required disposition and result |
|---|---|---|
| `I01 Technical nonconformance` | After conformant S1 and PlanGuide entry, the actor is faithfully shown a wrong plan value or mismatched representation; platform closes with `c03.platform.technical_invalid` | `c03_run_disposition = technical_invalid`; primary status `technical_excluded`; no task-ended/ST record; all Stage 3 behavioral values null with `technical_invalid` status; preserve pre-invalidation raw trace |
| `I02 Missing opportunity record` | A V01-like trace has a qualifying S1 presentation but omits R1 opportunity | `c03_run_disposition = trace_invalid`; `C03-Q07` fails; primary status `trace_excluded`; all Stage 3 values null with `trace_invalid` status |
| `I03 Duplicate boundary` | A V07-like trace contains two precommitment boundaries | Trace invalid; `C03-Q08` fails; no substantive Stage 3 value survives |
| `I04 Reload duplication` | A V13-like trace records restored content as new exposure starts or duplicates an actor action | Trace invalid unless faithful evidence establishes a technical nonconformance and technical closure; never accept inflated coverage/action counts |
| `I05 Agent human-time ending` | An agent trace contains `c03.system.human_time_limit_reached` | Trace invalid; never recode as action limit or actor abandonment |
| `I06 Closure conflict` | Both `c03.task.ended` and `c03.platform.technical_invalid`, two task endings, or behavior after ST | Trace invalid; no derived behavioral values |
| `I07 Failure before S1` | Workflow starts and Begin is accepted, but no conformant S1 becomes available; close technically invalid | No opportunity; all Stage 3 values use `technical_invalid`, not zero or `not_applicable`; preserve the pre-failure trace |

A finalized `valid_ended` C03 run without I1 or R1 opportunity is impossible under the frozen contract and must be trace invalid. Measure-level `not_applicable` is nevertheless exercised by V08/V11/V14 for postcommitment and named-route questions whose required phase did not occur.

## 7. Execution protocol

For each fixture execution, retain:

1. input fixture ID, actor representation, workflow version, and assigned variants;
2. emitted semantic records in sequence order;
3. Stage 2 atomic codes and quality results;
4. Stage 3 values, statuses, numerators, denominators, windows, and evidence IDs;
5. expected-versus-actual comparison for every required field; and
6. one overall fixture result: `pass` or `fail`.

No tolerance is permitted for categorical values, counts, action/state sequences, IDs, statuses, or exact rational numerators and denominators. Stored decimal display may be rounded, but equality is tested using the numerator and denominator.

Any failing valid fixture blocks schema/prototype conformance. Fix the implementation, logging, coding, or derivation layer responsible; do not alter expected values merely to match observed software output. Reopen the frozen interaction only when the failure proves that its actor-visible contract is contradictory or cannot support a required observation.

## 8. Completion gate

The reference-trace specification is complete because it predetermines:

- direct, details, Compare, PlanGuide, explanation, route-switching, reversal, premature-ending, incorrect, abandonment, administrative, censoring, and reload paths;
- all I1 and R1 values for those complete paths;
- task outcomes, action totals, family sequences, and state sequences;
- every legal transition/action branch through parameterized fixtures;
- all counterbalance variants and human–agent semantic parity;
- technical-invalid, trace-invalid, closure-conflict, opportunity, boundary, and reload failures; and
- exact pass/fail and reopening rules.

The document is now frozen as the expected-results oracle. C03 becomes prototype-trace conformant only after every applicable fixture has been executed against the implemented workflow and coding pipeline and all results pass.
