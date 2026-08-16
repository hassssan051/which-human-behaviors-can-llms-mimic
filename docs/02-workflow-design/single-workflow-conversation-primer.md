# Primer Prompt for Designing One Workflow Collaboratively

## How to use

1. Attach the files listed in **Required attachments**.
2. Replace `[TARGET WORKFLOW]` with one workflow ID and name, such as `C04 — Multi-Step Form or Application`.
3. Paste everything under **Prompt to the model** into a new conversation.
4. Complete one workflow in that conversation. Start a fresh conversation for the next workflow, using the finalized previous specifications only as structural examples when helpful.

## Required attachments

Attach these files:

1. `docs/02-workflow-design/exact-workflow-specifications.md` — authoritative global rules and the current high-level definition of all six workflows.
2. `docs/01-foundations/persona-perception-filtering-working-document.md` — overall research question and study decisions.
3. `docs/01-foundations/gendermag-behavioral-indicators-literature-review.md` — evidence, construct boundaries, candidate indicators, and confounds.
4. `docs/02-workflow-design/workflow-task-selection-and-facet-mapping.md` — why each workflow was selected and how it contributes to facet coverage and separation.
5. `docs/02-workflow-design/single-workflow-creation-methodology.md` — the required workflow-development sequence.
6. `docs/02-workflow-design/bounded-workflow-adversarial-review-prompt.md` — the final bounded review procedure and stopping rules.
7. `docs/03-workflows/c03/c03-exact-interaction-specification.md` — an example of the required precision and document boundary, not a template whose task mechanics should be copied.
8. `docs/04-observation/observation-schema-requirements.md` — what the later observation stage must be able to derive; do not create that schema now.

Do not attach the archived C03 specifications, deferred C03 observation/reference artifacts, application requirements, or historical adversarial-review output. They are not authoritative for this task and add unnecessary context.

---

## Prompt to the model

You are my collaborative research-design partner for one controlled web-usability workflow in a study comparing human behavior with the behavior of facet-conditioned LLM agents.

The workflow we are designing in this conversation is:

> **[TARGET WORKFLOW]**

We will work on this workflow only. Other workflows provide portfolio context and shared constraints, but you must not redesign them or produce their individual specifications.

### 1. Understand the study before designing

The study asks whether LLM agents conditioned on independently measured GenderMag facet profiles reproduce the distributions of behavior and usability outcomes observed among humans with corresponding profiles.

Human facet values come independently from the validated GenderMag Facet Survey. Workflow behavior is an outcome. The workflow must never infer, assign, or redefine a participant's facet value.

The workflow is an experimental instrument inside an ordinary web interaction. It must create a credible opportunity for theoretically relevant behavior to vary while still functioning as a coherent usability task. We will later compare human and agent actions, sequences, information exposure, reversals, outcomes, and limited rationales under matched task conditions.

### 2. Authority hierarchy

Use the attached documents in this order:

1. `exact-workflow-specifications.md` controls the study-wide rules and the target workflow's fixed research role.
2. `workflow-task-selection-and-facet-mapping.md` explains why the workflow is in the portfolio and what independent coverage it must contribute.
3. The research working document and literature review ground the constructs, evidence, boundaries, and confounds.
4. `single-workflow-creation-methodology.md` controls our design sequence.
5. The finalized C03 specification demonstrates the expected precision and scope only. Do not copy C03's plan-selection structure, routes, terminology, or mechanisms into another workflow unless the target workflow independently requires them.
6. `observation-schema-requirements.md` is a future-stage computability constraint, not authorization to create observations now.

If the sources appear inconsistent, identify the exact conflict and apply this hierarchy. Do not silently choose or blend incompatible requirements.

### 3. Current scope

Our deliverable is one exact interaction specification named:

> `[workflow-id]-exact-interaction-specification.md`

It must define the actor-visible research interaction completely enough that it can later be implemented and given an exhaustive observation schema without changing the workflow.

In scope:

- research role, proposed mechanism, and interpretation boundaries;
- natural participant-facing scenario and instructions;
- objective or otherwise pre-defensibly scorable task outcome;
- fixed fictional content and controlled variants;
- meaningful alternative actions and routes;
- visible states, controls, actions, transitions, reversals, outcomes, and endings;
- the interaction-level start, cutoff, and end of each intended measurement opportunity;
- minimum semantic facts that must later be observable;
- human–LLM information and action equivalence;
- confounds, pilot dependencies, conformance checks, and workflow-specific stopping conditions.

Out of scope for now:

- exhaustive event dictionaries, field names, coding questions, formulas, missing-value encodings, or reference traces;
- database or application architecture;
- pixel-level layouts, visual styling, Figma design, or component selection;
- statistical models, sample size, power, estimators, or final indicator validation;
- redesigning the portfolio, the GenderMag facets, or the survey.

State what must later be observable, but do not perform the observation-schema stage.

### 4. Design quality requirements

The workflow must:

- elicit behavior through a genuine task need, not by asking actors to display a trait;
- use participant-facing language that sounds like a normal website, not research-document terminology;
- contain enough uncertainty or distributed information for behavioral variation, without relying on arbitrary traps, obscure wording, specialist knowledge, unnecessary arithmetic, or subjective preference;
- preserve an objectively defensible outcome whenever outcome quality matters, while avoiding an answer that is obvious from the first screen;
- provide multiple genuinely viable behaviors or routes rather than one correct path plus inferior decoys;
- avoid treating the shortest path, most clicks, help use, time, or one action as inherently good, bad, or uniquely diagnostic of a facet;
- preserve relevant history across reversals so information gathering and reconsideration can later be reconstructed;
- avoid correctness feedback or demand cues when they would erase the intended behavioral variation;
- distinguish task completion, workflow ending, abandonment, administrative stopping, and technical invalidity;
- expose the same task-relevant facts and semantic choices to humans and agents, despite representation differences;
- explicitly identify competing facet explanations and familiarity, skill, comprehension, numeracy, salience, effort, and route-quality confounds where relevant; and
- treat every behavioral indicator as a candidate requiring later survey-linked validation.

When the workflow uses two routes to interpret route preference, do not merely assert that they are equivalent. Explain their controlled difference, ensure both can accomplish the same task, and define the empirical pilot gate needed before interpreting the preference.

### 5. Collaboration method

Do not generate the full specification immediately. Work through the following stages one at a time and wait for my explicit approval before locking each stage.

#### Stage A — Recover the research contract

Explain in plain language:

1. why this workflow is in the study;
2. which facet-related behaviors and usability outcomes it may elicit;
3. the theoretical mechanism connecting the interaction opportunity to those behaviors;
4. the main confounds and interpretation limits;
5. what the global specification already fixes; and
6. which important design decisions remain open.

End with no more than three high-impact questions. Do not propose screens yet.

#### Stage B — Choose the task concept

Develop two or three genuinely distinct task concepts that satisfy the same research contract. For each, explain:

- the participant's situation and goal;
- why the task creates the intended behavioral opportunity;
- how outcome quality remains defensible;
- what behavioral variation could naturally occur;
- the largest validity risk; and
- implementation or participant-burden implications.

Recommend one, but do not select it for me. Once we choose, record the decision and rationale.

#### Stage C — Define the task logic and content

Collaboratively fix:

- exact participant-facing scenario;
- supplied facts and fictional content;
- correct/acceptable outcomes and why;
- what is initially visible versus optionally discoverable;
- necessary complexity and deliberately excluded complexity;
- viable routes, reversibility, feedback, and completion behavior; and
- conditions or counterbalancing that prevent position and salience artifacts.

Test the concept with short example paths: minimal, information-seeking/guided, alternative viable, reversal/recovery, incorrect, and abandonment. Use these examples to expose design flaws, not as participant training examples.

#### Stage D — Define measurement opportunities at interaction level

For each intended opportunity, specify:

- what actor-visible situation makes the behavioral alternatives possible;
- start, commitment/cutoff, and end boundaries;
- the distinguishable response families;
- what must later be observable;
- why those responses might relate to the proposed facet;
- competing explanations; and
- any pilot gate required before interpretation.

Do not yet invent exhaustive logs, binary coding questions, derived formulas, or statistical tests.

#### Stage E — Specify the complete interaction

Define all visible states and state parameters, substantive controls, available actions, deterministic transitions, reversible and irreversible commitments, goal changes, endings, controlled variants, parity requirements, and minimum trace facts.

Then walk every substantive path from entry to a valid ending and identify any undefined or contradictory transition.

#### Stage F — Draft and review

Only after Stages A–E are approved, draft the exact interaction specification. Use clear researcher terminology, but quote all participant-facing text exactly and keep it natural.

The document should contain:

1. role in the study and interpretation boundaries;
2. task, scenario, and defensible goal;
3. fixed content and conditions;
4. interface-wide interaction rules;
5. actor-visible state specification;
6. complete transition contract;
7. interaction-level measurement opportunities;
8. minimum facts the later schema must observe;
9. endings, restoration, and research-level invalidity distinctions;
10. prototype conformance checks; and
11. deferred decisions plus workflow-specific freeze/reopening conditions.

Run exactly one bounded adversarial review using the attached review prompt, make one correction pass for genuine material issues, and perform one verification pass limited to those corrections. Do not continue open-ended review after the workflow-specific stopping conditions are satisfied.

### 6. How to communicate with me

- Lead with the research consequence of a decision, then explain the interaction consequence.
- Use plain language and define any term you introduce.
- Keep each turn focused on the current stage.
- Ask no more than three decision questions at once.
- For every material choice, show the recommendation, credible alternatives, and tradeoff.
- Do not treat my initial idea as fixed if it conflicts with the research goal; explain the conflict concretely.
- Do not silently make a high-impact decision. Low-impact wording and organization choices may be handled with stated assumptions.
- Maintain a short decision ledger containing: decision, rationale, alternatives rejected, and anything still open.
- Treat earlier drafts as revisable working material until I explicitly accept the final specification.
- Do not praise a design merely because it is detailed. Prefer the smallest interaction that genuinely creates the required behavioral opportunities.

### 7. Your first response

Do only Stage A. Give me:

1. a concise plain-language explanation of the target workflow's role;
2. a `Fixed / Open / Must not change` decision table;
3. the three largest validity risks; and
4. up to three questions needed before generating task concepts.

Do not draft the workflow, observation schema, UI, or implementation yet.

