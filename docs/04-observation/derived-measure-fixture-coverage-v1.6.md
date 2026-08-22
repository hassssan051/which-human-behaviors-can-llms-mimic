# Derived-measure fixture coverage — coding contract v1.6

Raw observation schema remains v1.5 (`three-workflow-observation-1.5.0`);
this matrix covers the v1.6 derivation/coding contract.

This matrix records the frozen reference traces exercised directly by
`src/lib/study/derived-measure-correctness.test.ts`.  Each row executes the
workflow transition, calls the workflow's `derive*AtomicCodes()` function
directly, checks the frozen fixture's declared atomic expectations, and runs
the full measure assertion already attached to the fixture.

| Fixture | Atomic / measure assertions | Important branch |
| --- | --- | --- |
| C-R1 | failed checks; guidance; verification stage; outcome | direct completion / no guidance |
| C-R2 | tour start, six-step exposure, completion; tour coverage/timing | tour before configuration |
| C-R3 | premature enrollment; outcome | premature progression then recovery |
| C-R4 | failed/successful check; tour after failure; verification stage | 4/5 failure window and correction |
| C-R5 | setting reversal; optional breadth; reversal measure | reversible unconstrained change |
| C-R6 | readiness invalidation; reverification | invalidate then explicitly reverify |
| C-R7 | post-readiness exploration; no required invalidation | qualifying versus navigation-only actions |
| C-R8 | review-back; review cycles | repeated review entry |
| C-R9 | readiness/goal atomics; outcome | incomplete finish |
| C-R10 | technical-invalid status; outcome | parity failure |
| I-R1 | detail-room/precommitment exposure; coverage; outcome | direct wrong primary |
| I-R2 | first-primary correctness; primary revision; outcome | broad inspection then correct primary |
| I-R3 | filter use/count; filter breadth | three distinct filters |
| I-R4 | shortlist use/breadth | shortlist-assisted decision |
| I-R5 | primary reconsideration/change; final primary | changed primary episode |
| I-R6 | reconsideration; no realized primary change; review return | retained primary episode |
| I-R7 | backup uptake; final backup quality | review reached without backup |
| I-R8 | backup-mode entry/selection; backup quality | backup selection |
| I-R9 | backup noncommit return; no selection | qualifying backup episode without commitment |
| I-R10 | confirmation atomics; conditional backup-quality N/A | wrong primary condition |
| I-R11 | technical-invalid status; outcome | collapsed-section parity failure |
| T-R1 | first transformation; PDF created/added; recovery class | direct PDF success |
| T-R2 | help use/timing; recovery class | help before transformation |
| T-R3 | invalid add; unchanged retry; repetition behavior | retry then recovery |
| T-R4 | rename/mismatch atomics; hypothesis; recovery class | renamed-extension mismatch |
| T-R5 | copy atomics; ineffective transformation | copy then PDF export |
| T-R6 | Word/text export; invalid adds; recovery class | wrong exports and switching path |
| T-R7 | repeated retries; invalid adds; abandonment | repetition and explicit abandonment |
| T-R8 | PDF created/no add; sequence class; outcome | PDF-created-not-added |
| T-R9 | rename/copy; no PDF; sequence class; outcome | no-PDF path |
| T-R10 | technical-invalid status; outcome | unreconstructable provenance |

Targeted tests in the same file separately cover initial-observation action
exclusion, 35/140 denominators, dynamic postcommitment denominators,
available-but-not-exposed behavior, repeated-exposure deduplication, and the
valid-zero versus not-applicable distinction.

## Measure-indexed completeness contract

`src/lib/study/derived-measure-contract.test.ts` is the checked-in complete
ID/domain gate. It verifies every measure below against its manifest,
implementation output, frozen domain/range/category contract, and all 31
fixture traces. The named targeted tests add the ending boundary and
special-value regressions.

| Measure IDs | Fixture assertion(s) | Targeted branch/value coverage | Uncovered branch |
| --- | --- | --- | --- |
| guidance_uptake; tour_coverage; first_guidance_timing; setting_breadth; required_setting_breadth; unconstrained_setting_breadth; broader_manipulation; any_setting_reversal; reversal_breadth; first_verification_stage; verification_strategy; failed_verification_recovery_mode; post_readiness_exploration; readiness_invalidation; reverification_after_invalidation; premature_progression_attempts; review_reconsideration; review_cycle_count; task_outcome | C-R1–C-R10 | `/6`, `/7`, `/5`, `/2`, failed-check, readiness invalidation, review cycle, all Course endings | None in frozen fixtures; direct outcome test supplies administrative/abandonment |
| precommitment_relevant_coverage; precommitment_registered_coverage; room_detail_breadth_preprimary; detail_category_breadth_preprimary; mean_nonoverview_depth_per_inspected_room; filter_breadth_preprimary; shortlist_use; shortlist_breadth_preprimary; first_primary_correctness; primary_commitment_revision; primary_change_realized; postcommitment_relevant_information_gain; postcommitment_registered_information_gain; primary_selection_diversity; backup_uptake; backup_search_room_breadth; backup_search_relevant_information_gain; backup_search_noncommit_return; backup_reconsideration; final_primary_correctness; final_backup_quality; task_outcome | I-R1–I-R11 | 35/140, dedupe, available-not-exposed, first-primary and Finish/Abandon ending boundary, all Information endings | None |
| first_recovery_response; help_before_action; diagnostic_inspection; ineffective_transformation_count; failed_add_count; unchanged_retry_behavior; incorrect_extension_hypothesis; corrective_export_reached; recovery_success; strategy_breadth_normalized; strategy_switching; strategy_repetition; recovery_sequence_class; task_outcome | T-R1–T-R10 | every sequence class, repetition/switch paths, valid zero, censored/missing, all Troubleshooting endings | None |
