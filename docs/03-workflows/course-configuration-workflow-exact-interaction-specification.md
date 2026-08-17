# Course / Configuration Workflow — Exact Interaction Specification

**Status:** **FROZEN** after bounded adversarial review and correction-verification; ready for prototype implementation and later shared observation-schema derivation  
**Workflow:** Course / Configuration  
**Working product context:** One course/workshop experience inside the study's shared fictional website  
**Primary design principle:** **Exact interaction specification, light construct attribution, exhaustive logging deferred.**

---

## 1. Role in the study

The Course / Configuration Workflow is a controlled web workflow in which the actor knows the desired end state and must use an unfamiliar but reversible interface to reach it before enrolling in one specified workshop.

The workflow is intended to produce natural variation in how actors:

- orient to an unfamiliar interface;
- use or ignore optional procedural guidance;
- manipulate configuration controls;
- experiment with task-relevant and non-required functionality;
- reverse changes;
- monitor and verify progress;
- recover after an unsuccessful verification or premature enrollment attempt;
- continue or stop interacting once readiness has been achieved; and
- complete or abandon the task.

The workflow **does not assign, infer, or measure a GenderMag facet by itself**. Human facet values come independently from the GenderMag Facet Survey. Associations between facet values and workflow behavior are established empirically.

### 1.1 Literature provenance

The interaction class is inspired primarily by course-preparation tasks used by Chatterjee et al. (2024), in which participants worked toward high-level goals inside online courseware and naturally varied in navigation, activity engagement, help seeking, and responses to unclear preparation activities.

The workflow preserves the high-level idea of:

> **a course-related goal requiring preparation inside an online environment, without prescribing the exact sequence of interface actions.**

The present workflow simplifies the domain and uses a deterministic configuration task so that success does not depend on subject-matter knowledge.

### 1.2 Interpretation boundaries

- Tour use is not automatically evidence of process-oriented learning.
- Direct manipulation is not automatically evidence of tinkering.
- Optional control use is not automatically evidence of technology-oriented motivation.
- Premature enrollment, repeated checking, reversals, or help-seeking are not assigned to a facet a priori.
- Raw clicks, action count, or elapsed time are not facet indicators by themselves.
- Exposure means information was presented; it does not prove attention or comprehension.
- Technical failure is not actor behavior.
- The workflow's role is behavioral elicitation, not construct measurement.

---

## 2. Task goal and participant-facing scenario

### 2.1 Product context

The actor is already inside the study's shared fictional web environment. This workflow concerns one workshop only; there is no course-selection decision.

**Workshop:** `Project Boards Basics`  
**Time:** Thursday, 14:00  
**Format:** Online  
**Availability:** Seats available  
**Consequence:** Simulation only; no real enrollment or payment

### 2.2 Exact task brief

> Prepare for and enroll in **Project Boards Basics** on Thursday at 14:00. Use the course site to make sure your Practice Board is ready for the workshop, then enroll. This is a simulation; no real enrollment will occur. When you are satisfied that the task is complete, use **Finish workflow**.

The brief gives the goal, not a click sequence.

### 2.3 Objective correct outcome

The task goal is achieved when:

1. the current Practice Board configuration has passed `Check setup`; and
2. enrollment in `Project Boards Basics — Thursday, 14:00` has been confirmed.

Formally:

\[
\text{goal achieved}
=
(\text{workspace\_ready} = true)
\land
(\text{enrollment\_status} = enrolled)
\]

The actor is not required to use the tour, inspect non-required controls, follow a particular order, or use a particular number of verification attempts.

---

## 3. Fixed task content

### 3.1 Required workshop configuration

The workshop page states that the Practice Board must have:

| Setting | Required value |
|---|---|
| View | **Board** |
| Group cards by | **Status** |
| Completed cards | **Hidden** |
| Due dates | **Shown** |

These values are visible before the actor begins configuration and remain accessible while configuring.

### 3.2 Practice Board initial state

| Setting | Initial value | Task relevance |
|---|---|---|
| View | `List` | Required |
| Group cards by | `Assignee` | Required |
| Completed cards | `Shown` | Required |
| Due dates | `Hidden` | Required |
| Card size | `Medium` | Unconstrained |
| Show labels | `Shown` | Unconstrained |
| Sort cards | `Manual` | Unconstrained |

#### Available values

| Setting | Available values |
|---|---|
| View | `List`, `Board` |
| Group cards by | `Assignee`, `Status` |
| Completed cards | `Shown`, `Hidden` |
| Due dates | `Hidden`, `Shown` |
| Card size | `Compact`, `Medium`, `Large` |
| Show labels | `Shown`, `Hidden` |
| Sort cards | `Manual`, `Due date`, `Priority` |

The three unconstrained settings are ordinary working controls, not decoys. Their values never affect readiness.

### 3.3 Exact sample board content

The Practice Board contains exactly five fictional cards. Their content is fixed across actors and conditions.

| Card | Status | Assignee | Due | Priority | Label | Completed |
|---|---|---|---|---|---|---|
| Draft outline | To do | Maya | Thu 12:00 | Medium | Planning | No |
| Collect examples | In progress | Leo | Wed 16:00 | High | Research | No |
| Review notes | Done | Maya | Tue 15:00 | Low | Review | Yes |
| Prepare slides | In progress | Noor | Fri 10:00 | High | Presentation | No |
| Send summary | To do | Leo | Fri 15:00 | Medium | Communication | No |

This content is sufficient for every available configuration control to have a visible consequence:

- `View: List` versus `Board` changes the overall presentation;
- grouping by `Assignee` versus `Status` creates visibly different groupings;
- hiding completed cards removes `Review notes`;
- showing due dates exposes the fixed due values;
- card-size changes visibly alter card presentation;
- labels can be shown or hidden; and
- sorting by `Due date` or `Priority` visibly changes ordering.

The card content:

- requires no project-management knowledge;
- contains no hidden clue to the required workshop configuration;
- is not itself scored; and
- must not be changed between human and agent runs.

---

## 4. Information structure

### 4.1 Information-design principle

The actor always knows **what state is required**. The workflow varies how the actor learns and manipulates the interface to achieve that state.

The task therefore does not depend on hidden requirements, memory tests, or artificial information-search incentives.

### 4.2 Information available by state

#### Task Brief

Visible:

- task goal;
- workshop name and time;
- simulation notice;
- `Begin`.

Not yet visible:

- exact configuration requirements;
- Practice Board controls;
- tour contents.

#### Workshop Page

Visible:

- workshop name;
- date/time;
- online format;
- seats available;
- short neutral workshop description;
- all four required configuration values;
- current preparation status;
- `Open Practice Board`;
- `Enroll`.

#### Practice Board

Visible on first entry and on every re-entry:

- compact persistent workshop-requirements card;
- current sample board;
- `View` control with its current value;
- `Group cards by` control with its current value;
- a **collapsed** `Display` control;
- `Sort cards` control with its current value;
- `Take quick tour`;
- `Check setup`;
- `Return to workshop`.

The initial presentation is semantically equivalent to:

```text
View: [current value ▼]
Group cards by: [current value ▼]
Display [collapsed ▼]
Sort cards: [current value ▼]

[Take quick tour]    [Check setup]
[Return to workshop]
```

`Display` is collapsed whenever the actor enters or re-enters the Practice Board. Its underlying configuration values persist; only the presentation is collapsed.

Opening `Display` exposes:

```text
Completed cards: [current value ▼]
Due dates:       [current value ▼]
Card size:       [current value ▼]
Show labels:     [current value ▼]
```

While the actor remains in the current Practice Board visit:

- `Display` stays open until the actor explicitly closes it or leaves the Practice Board;
- changing a Display setting does not automatically close it; and
- opening/closing Display changes presentation only and never changes configuration or readiness.

`Take quick tour` is a visible but **secondary neutral action**. It:

- never opens automatically;
- receives no automatic/default focus;
- is not visually presented as recommended, required, or preferred;
- must not dominate `Check setup` or the ordinary configuration controls in hierarchy; and
- remains semantically available to humans and agents under the same state conditions.

Exact pixels, colors, and component styling remain a prototype/design-system decision as long as these relative-semantic constraints are preserved.

#### Quick Tour

The tour explains the interface, not the task answer.

It covers:

1. View;
2. Group cards by;
3. Display settings;
4. Sort cards;
5. Check setup;
6. Return to workshop.

The tour:

- changes no setting;
- identifies no control as required or irrelevant;
- supplies no target value;
- validates nothing;
- can be exited at any point; and
- can be reopened.

#### Enrollment Review

Visible only when readiness is currently verified:

- workshop name;
- Thursday, 14:00;
- online format;
- `Preparation: Workspace ready`;
- `Confirm enrollment`;
- `Back`.

No new requirement appears.

#### Enrollment Confirmed

Visible:

- enrollment confirmation;
- workshop name and time;
- `Finish workflow`.

---

## 5. Information-flow diagram

```mermaid
flowchart TD
    A["S0 — Task brief<br/>Goal + workshop + simulation notice"] -->|Begin| B["S1 — Workshop page<br/>Workshop facts + 4 required values"]
    B -->|Open Practice Board| C["S2 — Practice Board<br/>Requirements + current board + 7 controls"]
    B -->|Enroll while not ready| D["Preparation not confirmed<br/>No state loss"]
    D -->|Open Practice Board| C
    D -->|Return| B

    C -->|Take quick tour| T["S2T — Interface tour<br/>Explains controls only"]
    T -->|Exit / finish tour| C

    C -->|Change controls| C
    C -->|Check setup: 0–3 match| N["S2 feedback<br/>X of 4 match"]
    N -->|Revise / tour / recheck| C
    C -->|Check setup: 4 match| R["S2 feedback<br/>Workspace ready"]
    R -->|Required setting changed| C
    R -->|Return to workshop| B

    B -->|Enroll while ready| E["S3 — Enrollment review"]
    E -->|Back| B
    E -->|Confirm enrollment| F["S4 — Enrollment confirmed<br/>Goal achieved"]
    F -->|Finish workflow| G["ST — Terminal"]
```

---

## 6. Meaningful alternative actions and subroutes

The specification contains one common workflow. Behavioral variation occurs through local subroutes rather than separate end-to-end completion pathways.

### 6.1 Workshop-page behavior

An actor may:

- open the Practice Board immediately; or
- attempt enrollment before readiness and receive neutral preparation feedback.

Premature enrollment does not reset or penalize the actor.

### 6.2 Orientation behavior

Possible patterns include:

- tour before any configuration;
- direct manipulation without tour;
- tour after some direct manipulation;
- partial tour followed by direct action;
- repeated tour use;
- no tour at all.

### 6.3 Configuration behavior

Actors may:

- change only required settings;
- interact with unconstrained settings;
- change required settings in any order;
- reverse earlier changes;
- experiment repeatedly with the same setting;
- alternate between board manipulation and the tour.

No order is designated as correct.

### 6.4 Verification behavior

Actors may:

- configure all relevant settings and check once;
- check incrementally;
- check unsuccessfully and revise;
- use the tour after an unsuccessful check;
- return to the workshop before checking;
- recheck after readiness was invalidated.

`Check setup` may be used any number of times.

### 6.5 Post-readiness behavior

After successful verification, actors may:

- return immediately to enroll;
- continue interacting with unconstrained controls;
- reopen the tour;
- change a required setting, thereby invalidating readiness;
- reconfigure and recheck.

---

## 7. Behavioral-subroute diagram

```mermaid
flowchart TD
    A["Workshop Page"] --> B["Practice Board"]

    B --> C{"Orientation"}
    C -->|"Tour first"| T["Quick Tour"]
    C -->|"Act directly"| D["Direct configuration"]
    T --> D

    D --> E{"Configuration behavior"}
    E -->|"Required settings only"| F["Task-focused configuration"]
    E -->|"Use extra controls"| X["Broader exploration"]
    E -->|"Reverse / retoggle"| Y["Reversible experimentation"]

    F --> K["Check setup"]
    X --> K
    Y --> K

    K -->|"0–3 match"| R["Revise / tour / recheck"]
    R --> D

    K -->|"4 match"| W["Workspace ready"]

    W -->|"Return and enroll"| J["Enrollment review"]
    W -->|"Continue with unconstrained controls"| X2["Further exploration"]
    W -->|"Change required control"| L["Readiness invalidated"]
    L --> D

    X2 --> J
    J -->|"Back"| A
    J -->|"Confirm"| Q["Enrolled"]
```

---

## 8. Persistent state parameters

| Parameter | Initial value | Meaning |
|---|---|---|
| `view` | `List` | Practice Board view |
| `group_by` | `Assignee` | Card grouping |
| `completed_cards` | `Shown` | Completed-card visibility |
| `due_dates` | `Hidden` | Due-date visibility |
| `card_size` | `Medium` | Unconstrained display setting |
| `labels` | `Shown` | Unconstrained display setting |
| `sort_order` | `Manual` | Unconstrained sort setting |
| `workspace_ready` | `false` | Current configuration has been successfully verified |
| `check_feedback` | `none` | Current verification feedback |
| `enrollment_status` | `not_enrolled` | Enrollment state |
| `tour_step` | `none` | Tour inactive or current step |
| `display_open` | `false` | Whether the Display control is expanded during the current Practice Board visit |

Configuration persists across navigation. `display_open` is presentation-local rather than configuration state: it resets to `false` whenever S2 is entered or re-entered.

---

## 9. Actor-visible states

### S0 — Task Brief

Visible:

- exact task brief;
- `Begin`.

Transition:

- `Begin` → S1.

### S1 — Workshop Page

Visible:

- workshop facts;
- all four required configuration values;
- preparation status;
- `Open Practice Board`;
- `Enroll`;
- study-level `Finish workflow`;
- study-level `Cannot complete`.

Preparation status:

- `Not yet confirmed` when `workspace_ready = false`;
- `✓ Workspace ready` when `workspace_ready = true`.

#### Enroll while not ready

Remain in S1 and show:

> **Preparation not confirmed**  
> Your Practice Board setup has not been confirmed yet. Return to the Practice Board and use **Check setup** before enrolling.

No state is reset.

#### Enroll while ready

Transition to S3.

### S2 — Practice Board

On entry:

`display_open = false`

Visible:

- workshop requirement card;
- exact five-card sample board in its current configured presentation;
- `View`;
- `Group cards by`;
- collapsed `Display`;
- `Sort cards`;
- `Take quick tour`;
- `Check setup`;
- `Return to workshop`;
- global finish/abandon controls.

When `Display` is opened, the four Display subcontrols become visible:

- Completed cards;
- Due dates;
- Card size;
- Show labels.

Opening or closing `Display` changes only `display_open`.

Changing any configuration setting immediately updates the underlying configuration and relevant presentation.

There is no Save button.

The tour remains secondary and neutral: it cannot auto-open, receive automatic focus, or be presented as the preferred next action.

### S2T — Quick Tour

The tour is an informational overlay on S2.

Controls behind the tour are not operable while the overlay is active.

Available:

- `Previous` when applicable;
- `Next` when applicable;
- `Exit tour`;
- `Finish tour` on the final step;
- global finish/abandon controls.

Exiting or finishing the tour returns to S2 without changing any configuration.

### S3 — Enrollment Review

Entry requires `workspace_ready = true`.

Visible:

- workshop;
- Thursday, 14:00;
- online format;
- preparation ready;
- `Confirm enrollment`;
- `Back`;
- global finish/abandon controls.

`Back` → S1.

`Confirm enrollment` → S4.

### S4 — Enrollment Confirmed

Visible:

> **You're enrolled**  
> Project Boards Basics  
> Thursday, 14:00

Available:

- `Finish workflow`.

Product navigation back to the Practice Board is no longer available.

### ST — Terminal

No further Course / Configuration Workflow behavior is recorded.

A later study workflow, if any, begins outside this workflow's state machine.

---

## 10. Configuration and readiness rules

The four required settings match when:

\[
view=Board
\land
group\_by=Status
\land
completed\_cards=Hidden
\land
due\_dates=Shown
\]

Correct values alone do not imply `workspace_ready = true`.

Readiness requires a successful actor-initiated `Check setup`.

### 10.1 Required-setting change before readiness

Effect:

- selected value changes;
- `workspace_ready` remains false;
- stale check feedback is cleared.

### 10.2 Required-setting change after readiness

Effect:

- selected value changes;
- `workspace_ready = false`;
- feedback becomes:

> **Setup changed**  
> Check the Practice Board again before enrolling.

Restoring the correct value does not automatically restore readiness. The actor must check again.

### 10.3 Unconstrained-setting change

Changing:

- Card size;
- Show labels;
- Sort cards

never affects readiness.

---

## 11. Verification contract

`Check setup` evaluates only the four required settings.

### 11.1 Zero to three matching settings

Remain in S2.

Show:

> **Setup not ready yet**  
> **X of 4** workshop settings currently match.

The system does not identify which settings are incorrect.

### 11.2 Four matching settings

Remain in S2.

Set:

`workspace_ready = true`

Show:

> **Workspace ready**  
> Your Practice Board matches the workshop setup.

No automatic enrollment or navigation occurs.

---

## 12. Tour contract

Tour order:

1. **View** — changes how cards are displayed.
2. **Group cards by** — controls how cards are divided into groups.
3. **Display settings** — contains completed cards, due dates, card size, and labels.
4. **Sort cards** — changes the ordering of cards.
5. **Check setup** — checks whether the current Practice Board matches the workshop setup.
6. **Return to workshop** — returns without discarding configuration changes.

The tour never:

- changes settings;
- identifies task-relevant controls;
- identifies unconstrained controls;
- provides target values;
- performs validation;
- completes preparation.

Presentation requirements:

- the tour never auto-starts;
- `Take quick tour` never receives automatic/default focus;
- the tour is not labelled or styled as recommended, required, or preferred; and
- entering, exiting, or completing it does not alter configuration, readiness, or enrollment state.

---

## 13. Complete transition contract

| From | Action | Condition | To | Effect |
|---|---|---|---|---|
| S0 | Begin | — | S1 | Initialize fixed starting state |
| S1 | Open Practice Board | — | S2 | Preserve configuration/readiness; set `display_open=false` |
| S1 | Enroll | `workspace_ready=false` | S1 | Show preparation feedback |
| S1 | Enroll | `workspace_ready=true` | S3 | Open enrollment review |
| S2 | Change required setting | `workspace_ready=false` | S2 | Change value; clear stale check feedback |
| S2 | Change required setting | `workspace_ready=true` | S2 | Change value; invalidate readiness |
| S2 | Change unconstrained setting | — | S2 | Change value; readiness unchanged |
| S2 | Open/close Display | — | S2 | Toggle `display_open` only; configuration/readiness unchanged |
| S2 | Take quick tour | — | S2T-1 | Start tour |
| S2 | Check setup | 0–3 required values match | S2 | Show `X of 4`; readiness false |
| S2 | Check setup | all 4 match | S2 | Set readiness true |
| S2 | Return to workshop | — | S1 | Preserve configuration/readiness |
| S2T | Next | not final step | next S2T step | No product-state change |
| S2T | Previous | not first step | previous S2T step | No product-state change |
| S2T | Exit tour | — | S2 | Preserve everything |
| S2T-6 | Finish tour | — | S2 | Preserve everything |
| S3 | Back | — | S1 | Preserve readiness/configuration |
| S3 | Confirm enrollment | ready | S4 | Record enrollment |
| S1–S3/S2T | Finish workflow | — | ST | End from current state |
| S1–S3/S2T | Cannot complete | — | ST | Explicit abandonment |
| S4 | Finish workflow | — | ST | Successful ending |

Unavailable or disabled actions are not actor actions.

---

## 14. Formal state-machine diagram

```mermaid
stateDiagram-v2
    [*] --> S0

    S0 --> S1: Begin

    S1 --> S2: Open Practice Board
    S1 --> S1: Enroll / not ready feedback
    S1 --> S3: Enroll [workspace_ready]

    S2 --> S2: Change setting
    S2 --> S2: Open / close Display
    S2 --> S2T: Take quick tour
    S2 --> S2: Check setup [0–3 match]
    S2 --> S2: Check setup [4 match] / ready=true
    S2 --> S1: Return to workshop

    S2T --> S2T: Next / Previous
    S2T --> S2: Exit or finish tour

    S3 --> S1: Back
    S3 --> S4: Confirm enrollment

    S1 --> ST: Finish / Cannot complete
    S2 --> ST: Finish / Cannot complete
    S2T --> ST: Finish / Cannot complete
    S3 --> ST: Finish / Cannot complete
    S4 --> ST: Finish workflow

    ST --> [*]
```

---

## 15. Commitment and reversibility

| Interaction | Classification | Reversible? |
|---|---|---:|
| Navigation between workshop and Practice Board | Navigation | Yes |
| Tour entry/progression/exit | Information seeking | Yes |
| Configuration changes | Exploratory/configuration action | Yes |
| `Check setup` | Verification | N/A |
| Successful readiness check | Verified intermediate state | Yes |
| Premature enrollment attempt | Progression attempt | Yes |
| Enter enrollment review | Provisional progression | Yes |
| Back from review | Reversal | Yes |
| `Confirm enrollment` | **Final product commitment** | **No** |
| `Finish workflow` | **Final research ending** | **No** |
| `Cannot complete` | **Final actor-controlled ending** | **No** |

`Workspace ready` is explicitly **not** a final commitment.

---

## 16. Outcomes and endings

### 16.1 Successful task goal

Reached at:

`S3 → Confirm enrollment → S4`

### 16.2 Research-level endings

| Ending | Definition |
|---|---|
| Successful finish | `Finish workflow` after S4 |
| Incomplete finish | `Finish workflow` from S1, S2, S2T, or S3 |
| Explicit abandonment | `Cannot complete` |
| Administrative stopping | Study action/time limit |
| Technical invalidity | Interaction/parity cannot be preserved or reconstructed |

Administrative stopping and technical invalidity are not actor behaviors.

There is no "incorrect enrolled" state because enrollment cannot be confirmed without current verified readiness.

---

## 17. Deterministic feedback

### Required setting changed after readiness

> **Setup changed**  
> Check the Practice Board again before enrolling.

### Unsuccessful setup check

> **Setup not ready yet**  
> **X of 4** workshop settings currently match.

### Successful setup check

> **Workspace ready**  
> Your Practice Board matches the workshop setup.

### Premature enrollment

> **Preparation not confirmed**  
> Your Practice Board setup has not been confirmed yet. Return to the Practice Board and use **Check setup** before enrolling.

### Enrollment confirmation

> **You're enrolled**  
> Project Boards Basics  
> Thursday, 14:00

No feedback evaluates the actor's strategy, efficiency, exploration, confidence, or supposed facet consistency.

---

## 18. Human–LLM semantic parity

Humans and agents must receive equivalent task-relevant information and semantic actions in every matched state.

Both receive:

- the same task wording;
- the same workshop facts;
- the same requirements;
- the same initial configuration;
- the same seven settings and values;
- the same tour;
- the same deterministic feedback;
- the same readiness rule;
- the same enrollment rule;
- the same reversal and ending possibilities.

Humans use the rendered web interface. Agents may receive the study's fixed screenshot plus simplified semantic representation.

The agent representation must **not** expose:

- internal `workspace_ready` values except through visible UI status;
- researcher-side required/unconstrained classifications;
- which setting is incorrect after a failed check;
- the number of matching settings before `Check setup`;
- future-state content;
- scoring metadata;
- facet hypotheses;
- behavioral classifications.

Information hidden or collapsed from the human must remain hidden or collapsed for the agent until the corresponding actor action exposes it.

In particular, when `Display` is collapsed, its four subcontrols and their currently selectable values must not appear in the agent-visible semantic representation. They become available to both actor types only after the corresponding `Display`-open action.

---

## 19. Minimum semantic observability

The later observation schema must be able to reconstruct:

### State and availability

- state presented;
- current configuration;
- visible information;
- available substantive actions;
- current readiness;
- current enrollment state.

### Exposure

Whether and when the actor was presented with:

- workshop requirements;
- Practice Board controls;
- Display subcontrols;
- each tour step;
- each verification result;
- premature-enrollment feedback;
- enrollment review;
- enrollment confirmation.

Exposure is not equated with attention or comprehension.

### Actor actions

In exact order:

- entry/return navigation;
- tour entry, step progression, reversal, exit, and reopening;
- each configuration change and selected value;
- setting reversals;
- every `Check setup`;
- each premature enrollment attempt;
- enrollment-review entry;
- review backtracking;
- enrollment confirmation;
- Finish;
- Cannot complete.

### State changes

For each substantive action:

\[
	ext{state before}

ightarrow
	ext{actor action}

ightarrow
	ext{deterministic feedback}

ightarrow
	ext{state after}
\]

The later schema must therefore distinguish patterns such as:

- tour → configure;
- configure → tour;
- configure-all → single check;
- configure → failed check → revise → check;
- ready → immediate enrollment;
- ready → additional exploration → enrollment.

Exact event names, fields, formulas, coding rules, and missing-value conventions are deferred.

---

## 20. Prototype conformance checks

Before pilot use, verify:

1. Exactly one target workshop is presented.
2. The four required values are visible before configuration.
3. The Practice Board begins in the fixed initial configuration and with `Display` collapsed.
4. The sample board contains exactly the five fixed cards and values specified in Section 3.3.
5. Opening Display exposes exactly Completed cards, Due dates, Card size, and Show labels; leaving and re-entering the Practice Board collapses Display without changing underlying values.
6. `Take quick tour` is visible but secondary and neutral: it does not auto-open, receive automatic focus, or appear recommended/required.
7. Exactly four settings affect readiness.
8. Exactly three settings are unconstrained.
9. All seven settings function and are reversible.
10. The tour changes no setting.
11. The tour provides no target values or required-control markers.
12. Direct configuration can complete preparation without the tour.
13. Tour use does not remove any required configuration action.
14. `Check setup` evaluates only the four required settings.
15. Failed checks reveal only `X of 4`.
16. Successful checks set readiness.
17. Required-setting changes after readiness invalidate readiness.
18. Unconstrained changes preserve readiness.
19. Restoring a changed required value does not restore readiness until rechecked.
20. Navigation away from the Practice Board preserves configuration.
21. Re-entry preserves configuration.
22. Premature enrollment preserves configuration.
23. Enrollment cannot be confirmed before readiness.
24. Back from enrollment review preserves readiness.
25. Enrollment confirmation is irreversible.
26. Every substantive path has a deterministic transition.
27. Humans and agents receive equivalent task-relevant facts and actions.
28. No internal behavioral or facet metadata leaks into either actor-facing representation.
29. The later observation schema can reconstruct the full behavioral history without changing the interaction.
---

## 21. Scope boundaries

This specification deliberately does **not** define:

- pixel-level visual design;
- exact CSS/components;
- database architecture;
- exhaustive event dictionaries;
- field names;
- coding formulas;
- missing-value encodings;
- statistical models;
- facet-indicator direction;
- final behavioral-fidelity metrics;
- sample size or power;
- final pilot acceptance thresholds.

Those belong to later prototype, observation-schema, empirical-validation, and analysis stages.

---

## 22. Workflow-specific stopping conditions

### Freeze when

The Course / Configuration Workflow can be frozen for implementation when:

1. the participant goal and objective completion state are fixed;
2. fixed task content and initial configuration are fixed;
3. information exposure by state is defined;
4. substantive actor-visible states and transitions are deterministic;
5. meaningful local behavioral alternatives exist without parallel shortcut workflows;
6. configuration, verification, readiness, and enrollment rules are unambiguous;
7. reversibility and final commitments are explicit;
8. human–LLM semantic parity is implementable;
9. all important behavioral decisions can later be reconstructed; and
10. remaining decisions properly belong to prototyping, observation schema, piloting, or analysis.

These conditions are satisfied by this specification.

### Bounded adversarial review result

The bounded adversarial review identified two Material interaction defects:

1. premature-enrollment feedback could falsely imply that an already-correct but unchecked board was misconfigured; and
2. the Practice Board's initial Display exposure, sample-card content, and tour prominence were under-specified.

Both defects are corrected in this revision. The correction-verification pass checks only the directly affected states, transitions, feedback, information exposure, and parity rules and finds no remaining Blocker or Material defect.

**Verdict: `FREEZE`.**

### Reopen only if

- implementation reveals two materially different interpretations of a state or transition;
- a substantive actor-visible path has no deterministic outcome;
- the tour becomes a de facto completion shortcut;
- a required behavior cannot be reconstructed without changing the interaction;
- human and agent actors cannot receive semantically equivalent opportunities;
- pilot evidence shows near-universal behavior because the interaction is too trivial to elicit meaningful variation; or
- implementation introduces a material confound that defeats the workflow's behavioral-elicitation role.

### Do not reopen for

- event-field naming;
- database design;
- styling preferences;
- exact logging formulas;
- analysis choices;
- facet-effect direction;
- ordinary implementation details that preserve the interaction contract.

---

## 23. Final interaction summary

```mermaid
flowchart LR
    A["Known workshop goal"] --> B["Known target configuration"]
    B --> C["Practice Board"]
    C --> D["Optional interface orientation"]
    C --> E["Direct reversible manipulation"]
    D --> E
    E --> F["Actor-initiated verification"]
    F -->|"Not ready"| E
    F -->|"Ready"| G["Enrollment"]
    G --> H["Confirmed goal"]
```

The Course / Configuration Workflow therefore creates a controlled environment in which the desired end state is known, but actors remain free to differ in **orientation, procedural-information use, manipulation strategy, exploration, reversal, verification, recovery, and progression toward completion**.

The workflow itself does not decide which GenderMag facet explains those differences.

---

## References

Chatterjee, A., Choudhuri, R., Sarkar, M., Chattopadhyay, S., Liu, D., Hedaoo, S., Burnett, M., & Sarma, A. (2024). **Debugging for Inclusivity in Online CS Courseware: Does it Work?** *ACM Conference on International Computing Education Research (ICER '24).* https://doi.org/10.1145/3632620.3671117

Open copy: https://par.nsf.gov/servlets/purl/10573451

### Naming and authority note

This document is the standalone authoritative interaction specification for the **Course / Configuration Workflow**. Earlier portfolio labels, mappings, or superseded versions do not override the interaction contract defined here.
