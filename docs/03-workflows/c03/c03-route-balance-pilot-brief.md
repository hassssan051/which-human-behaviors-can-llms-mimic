# C03 Route-Balance Pilot Brief

**Status:** Methodological companion; separate from the C03 interaction contract  
**Applies to:** C03-R1 only  
**Documentation area:** C03 pilot design  
**Purpose:** Test whether Compare plans and PlanGuide are both viable ways to perform the same task before free route choice is interpreted as a technology-risk candidate.

## 1. Why this pilot exists

C03-R1 treats the initial response to a familiar comparison route and an unfamiliar PlanGuide route as potentially informative about attitude toward technological risk. That interpretation would be weak if one route were plainly less usable, less accurate, more effortful, or less capable of reaching the goal. Route viability is therefore an empirical prerequisite, not something the interaction specification can establish by assertion.

This pilot evaluates the routes. It does not validate the GenderMag risk facet, measure free route preference, or contribute observations to the primary human–LLM behavioral comparison.

## 2. Design

- Recruit a human sample that is disjoint from the free-choice elicitation pilot and confirmatory human sample.
- Randomly assign each participant to Compare plans or PlanGuide.
- Show the same C03 task brief and plan data used in the main workflow.
- Open the assigned route directly after the brief. Do not expose free route choice or the alternative route.
- Preserve the assigned route's information content, navigation, plan-choice controls, selection review, confirmation, and ending from the frozen C03 interaction specification.
- Allow return only to an assigned-route hub from which the same route can be re-entered; never reveal the alternative route.
- Use the action and human-time limits calibrated for the retained C03 protocol.
- Collect ratings only after the behavioral task so they cannot influence route use.

Random assignment is an experimental condition, not a participant `route_enter` action. The first participant-initiated re-entry, if any, may be recorded as route entry.

## 3. Required outcomes

For each randomized arm, retain:

- whether Team was confirmed;
- whether the task reached a valid ending;
- actor actions needed to reach the ending;
- perceived usefulness;
- expected accuracy;
- perceived effort; and
- technical, withdrawal, session-loss, time-limit, and administrative disposition.

The rating items, scales, administration wording, equivalence/noninferiority margins, sample size, analysis population, missing-data treatment, and estimators must be frozen in a separate statistical analysis plan before recruitment. They are not interaction-state decisions.

## 4. Decision rule

C03-R1 may proceed only if the preregistered analysis supports both routes as practically viable on:

- successful completion;
- perceived usefulness;
- expected accuracy; and
- perceived effort.

All randomized participants must be accounted for by assignment. Technical attrition and imbalance must be reported rather than silently removed. Exact estimators and margins are selected and justified in the statistical analysis plan using pilot-informed feasibility, not added to the interaction document.

If the balance gate fails, rebalance the routes and rerun this pilot, or remove C03-R1 as a risk candidate. Failure of this pilot does not invalidate C03-I1 if the information-processing opportunity remains intact.

## 5. Separation from other study stages

- **Free-choice elicitation pilot:** checks that route use and information behavior vary naturally and that neither route dominates almost universally.
- **Route-balance pilot:** uses randomized forced routes to test practical route viability.
- **Survey-linked validation:** tests whether measured facet values predict the preregistered C03 behavioral candidates while accounting for competing facets and familiarity.
- **Confirmatory human–LLM study:** compares matched facet-conditioned human and agent behavioral distributions after the candidates and workflow have survived the earlier gates.

Self-selected ratings in a free-choice sample may be reported descriptively, but they cannot establish route balance because route users selected themselves.

## 6. Completion and stopping conditions

This brief is complete when it identifies:

1. the route-balance question;
2. randomized forced-route assignment;
3. separation from free-choice and confirmatory samples;
4. the outcomes that must be compared;
5. complete accounting of randomized participants; and
6. the consequence of failing the route-balance gate.

Those conditions are satisfied here. Do not expand this brief into the C03 state machine, observation schema, technical architecture, or statistical analysis plan. Reopen it only if the C03 route content changes, the intended route-balance claim changes, or the statistical analysis plan reveals an outcome that cannot be collected under this design.
