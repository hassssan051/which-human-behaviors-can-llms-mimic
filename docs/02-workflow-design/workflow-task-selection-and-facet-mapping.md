# Workflow Task Selection and Facet Mapping

**Status:** Shortlist and smallest-adequate-portfolio decisions complete  
**Documentation area:** Workflow portfolio selection  
**Date:** August 10, 2026  
**Purpose:** Decide which of the 24 candidate task archetypes should remain eligible for the study, map accepted tasks to the GenderMag facets, and select the smallest task set that preserves adequate construct coverage, evidence, separation, diversity, and feasibility.

## 1. Scope of this decision

This document first creates the **portfolio-selection pool** (the tasks judged scientifically suitable enough to remain under consideration) and then reduces that pool to the **smallest adequate portfolio** (the fewest tasks that jointly meet all construct, replication, and study-design requirements). Acceptance into the pool does not by itself mean that a task will be administered.

The two judgments remain separate: Sections 3–11 decide whether each task is scientifically suitable, and Section 12 decides whether it is necessary once the contributions of the other suitable tasks are considered.

The evidence base is the completed systematic review in `gendermag-behavioral-indicators-literature-review.md`, and the candidate definitions and requirements are in `workflow-and-behavioral-indicators-working-document.md`.

## 2. Terms used in this document

- **Portfolio-selection pool** (all tasks judged suitable enough to remain under consideration): this is the accepted shortlist, not the final task set.
- **Acceptance rubric** (the fixed scoring rules used to evaluate every candidate consistently): it prevents selecting tasks only because they appear intuitively attractive.
- **Hard requirement** (a condition that cannot be compensated for by strengths elsewhere): a task cannot be accepted if it cannot be made safe, standardized, observable, or equivalent for humans and LLMs.
- **Diagnostic strength** (how clearly a task creates the mechanism needed for a facet-related behavior to appear): this is stronger than merely allowing the facet to affect performance.
- **Confound** (another plausible cause of the same observed behavior): examples include experience, literacy, curiosity, risk, or another GenderMag facet.
- **Primary facet mapping** (a facet deliberately targeted by a task episode with a literature-grounded mechanism): it is a testable hypothesis, not a claim of exclusivity.
- **Secondary facet mapping** (another facet likely to influence the same behavior without being the episode's principal target): it must be measured and controlled.
- **Operational shape** (the planned numerator, denominator, event boundary, or coding structure of an indicator before final task-specific values are fixed): it shows that the indicator can be calculated without prematurely locking its exact implementation.
- **Anchor task** (a particularly strong candidate likely to carry an essential construct opportunity): this label describes scientific strength, not guaranteed final inclusion.
- **Complementary task** (a candidate that supplies an independent context, mechanism, or replication opportunity): it may be selected instead of or alongside an anchor.
- **Retained substitute** (an accepted task that covers the rejected task's useful mechanism with fewer confounds or lower implementation cost): it makes the rejection rationale explicit.
- **Multivariate validation** (testing a proposed indicator against all five facet scores and relevant control variables together): this is needed because one behavior can have several facet-related causes.
- **Factorial validation** (testing how a measured facet score interacts with a deliberately varied task condition): for example, whether risk score predicts different behavior under familiar versus unfamiliar routes.
- **Counterbalancing** (varying task, option, or condition order across participants so that one fixed order does not cause the result): this is required when exposure to one route could affect later behavior.
- **Coverage constraint** (a requirement that the selected tasks must collectively satisfy): here, every facet must have at least two independent task contexts.
- **Lower bound** (the smallest number of tasks that could possibly satisfy all coverage constraints): proving it prevents us from calling a larger convenient set “smallest.”
- **Forced task** (a task present in every possible minimum solution because removing it makes a coverage constraint impossible): this describes mathematical necessity under the current mappings, not permanent scientific privilege.
- **Feasible minimum set** (a task combination that has the lower-bound size and satisfies every coverage constraint): several such sets can exist, requiring qualitative comparison.
- **Reserve task** (an accepted task excluded from the minimum portfolio but retained as the preferred replacement if a selected task fails during prototyping or piloting): it remains scientifically suitable.
- **Replacement trigger** (a pre-defined pilot result that causes a selected task to be replaced or supplemented): for example, an intended behavior never varying across participants.
- **Second-pass audit** (a review of the accepted set for construct coverage and facet separation after individual scoring): it asks whether the set works collectively.
- **Third-pass audit** (a review of the accepted set against the overall human–LLM research goal, feasibility, and later reducibility): it asks whether the shortlist is suitable for the actual study rather than merely good task design.

## 3. First-pass acceptance method

### 3.1 Hard requirements

Every accepted task must be capable of satisfying all four requirements:

1. **Safe and reversible:** no real purchase, account alteration, privacy disclosure, or unrecoverable consequence.
2. **Standardizable:** content, state, option order, feedback, and errors can be frozen or generated deterministically.
3. **Observable:** relevant opportunities, actions, state changes, and outcomes can be logged.
4. **Human–LLM equivalent:** both receive materially the same goal, content, controls, feedback, and stopping rules.

A task that fails in its ordinary public-web form may still pass if a controlled prototype removes the failure without destroying realism.

### 3.2 Scored criteria

Each criterion is scored using the candidate as specified, including its proposed controls.

| Criterion | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Construct diagnostic strength | No defensible facet mechanism | Facet could influence behavior but episode is non-specific | Clear theory-grounded opportunity with manageable overlap | Clear opportunity closely supported by direct evidence or unusually strong mechanism |
| Confound control | Dominant confounds cannot be controlled | Important confounds remain | Main confounds can be measured, matched, or manipulated | Not applicable; maximum is 2 |
| Behavioral observability | Main behavior cannot be reliably captured | Partial or inference-heavy capture | Events, exposure, state, and outcome can be logged | Not applicable; maximum is 2 |
| Standardization and human–LLM parity | Equivalent task cannot be created | Equivalence requires a major compromise | Controlled equivalent prototype is feasible | Not applicable; maximum is 2 |
| Limited prerequisite burden | Specialist knowledge dominates | Common but variable knowledge could matter | All needed knowledge can be supplied with ordinary web skills sufficient | Not applicable; maximum is 2 |
| Non-redundant coverage | A retained candidate covers the same mechanism better | Adds a minor contextual variation | Adds an independent construct opportunity or interaction family | Not applicable; maximum is 2 |
| Web-usability realism | Artificial choice detached from normal web use | Plausible but unusual | Common or clearly credible web goal | Not applicable; maximum is 2 |

The maximum is 15. A candidate is accepted with a score of at least 12 and all hard requirements satisfied. A lower-scoring task is rejected from the portfolio-selection pool even if it could be made into a valid standalone usability task.

### 3.3 First-pass results

| ID | Candidate | Score / 15 | Decision | Main rationale |
|---|---|---:|---|---|
| C01 | Browse–filter–compare–select | 15 | **Accept** | Strongest ordinary-web structure for controlled information coverage, branch breadth, commitment, and backtracking |
| C02 | Evidence search and source synthesis | 9 | **Reject** | Reading, source trust, writing, and unequal human–LLM language capabilities dominate; C01 and C20 provide cleaner information-acquisition tests |
| C03 | Plan or subscription selection | 14 | **Accept** | Supports matched familiar/uncertain routes and finite pre-commitment information while remaining realistic and objectively scorable |
| C04 | Multi-step form or application | 15 | **Accept** | Highly observable, familiar web structure supporting standardized difficulty, recovery, guidance, and direct action |
| C05 | Appointment scheduling/rescheduling | 11 | **Reject** | Useful but adds mostly a calendar-specific version of C03/C04/C19 mechanisms, with extra date and urgency confounds |
| C06 | Simulated checkout | 11 | **Reject** | Financial sensitivity, promotion-seeking, and shopping habits weaken construct interpretation; C03 and C04 cover its useful choices more cleanly |
| C07 | Return/refund/exchange | 10 | **Reject** | Policy literacy, fairness, and loss framing complicate behavior; C01 and C19 retain its information and recovery mechanisms |
| C08 | Course/event enrollment with exploratory activity | 14 | **Accept** | Best direct transfer of GenderMag's purpose-clarity evidence and provides both joint motivation–risk and optional-exploration opportunities |
| C09 | Analytics dashboard/report configuration | 14 | **Accept** | Strong reversible environment for guidance use, follow-up questions, and precisely coded tinkering behavior |
| C10 | Visual page/content builder | 10 | **Reject** | Aesthetic preference, creativity, and drag-and-drop skill add noise; C09 provides the same learning/tinkering affordances with objective success criteria |
| C11 | Rule/automation builder | 11 | **Reject** | Logical and programming-like expertise can dominate; C09 and C20 provide cleaner learning evidence and C19 cleaner recovery evidence |
| C12 | Data import and field mapping | 11 | **Reject** | Data-schema experience and terminology impose specialist burden; C03, C04, and C19 jointly cover its risk, form, and recovery mechanisms |
| C13 | AI-assisted drafting/analysis | 8 | **Reject** | A nested AI system introduces output stochasticity, AI trust, prompting skill, and an asymmetric human–LLM interaction that threatens construct interpretation |
| C14 | Privacy and data-retention settings | 14 | **Accept** | Controlled target policy makes success objective while preserving consequence checking, information coverage, and uncertain-feature choice |
| C15 | Security/account-protection setup | 10 | **Reject** | Cybersecurity knowledge, prior victimization, and security anxiety are unusually strong; C16 provides cleaner technology-risk choices |
| C16 | Sharing and collaboration permissions | 15 | **Accept** | Common, objective, reversible, consequence-bearing setting task with clear previews and matched simple/advanced routes |
| C17 | Third-party integration authorization | 11 | **Reject** | Brand trust and general privacy concern dominate, and its purpose/risk manipulation is already covered more cleanly by C08, C14, and C16 |
| C18 | Notification and preference configuration | 14 | **Accept** | Supplied preference brief neutralizes personal choice while preserving optional exploration, presets, direct control, and reversible probing |
| C19 | Recoverable upload/processing failure | 15 | **Accept** | Cleanest general-web self-efficacy episode: identical difficulty, multiple viable recovery strategies, explicit help, and a clear terminal outcome |
| C20 | Help-center/support-path resolution | 14 | **Accept** | Strong ordinary-web transfer for follow-up information requests, guidance use, information breadth, backtracking, and applied problem resolution |
| C21 | Account-access recovery | 10 | **Reject** | Security emotion and experience add unnecessary noise; C19 supplies a safer and cleaner recovery episode |
| C22 | Version-conflict recovery | 11 | **Reject** | Version-control concepts and loss aversion raise prerequisite burden; C01 and C19 cover comparison and recovery with less specialization |
| C23 | Cloud-file/content organization | 10 | **Reject** | Personal taxonomy and organization preferences weaken objective interpretation; C09 and C18 provide cleaner reversible manipulation and optional exploration |
| C24 | Interactive onboarding/feature learning | 10 | **Reject** | It activates nearly every facet at once and creates demand characteristics; C09 and C20 separate direct experimentation from process guidance more clearly |

**First-pass result:** 10 tasks are accepted and 14 are rejected.

## 4. Rejection record

This section supplies the full rationale for every rejected candidate, including what was useful and why that usefulness does not justify retention.

### C02. Evidence search and source synthesis — rejected

- **Useful mechanism:** Broad versus selective source inspection before answering.
- **Reason for rejection:** Success depends heavily on reading comprehension, source evaluation, memory, synthesis, and written response quality. LLMs also have a native language-processing advantage that is not equivalent to a human's web search behavior. These factors would make behavioral similarity difficult to attribute to the GenderMag information-processing facet.
- **Retained substitute:** C01 preserves finite information units, option breadth, commitment, and backtracking without requiring prose synthesis. C20 preserves search and follow-up behavior inside a problem-resolution task.

### C05. Appointment scheduling and rescheduling — rejected

- **Useful mechanism:** Recovery after a slot conflict and choice between familiar and unfamiliar scheduling routes.
- **Reason for rejection:** Date arithmetic, calendar literacy, urgency, location preference, and scheduling habits add domain-specific variance. Its core events are already represented by selection under uncertainty, form completion, and recoverable failure.
- **Retained substitute:** C03 covers matched routes and commitment; C04 covers form behavior; C19 covers standardized recovery.

### C06. Simulated checkout — rejected

- **Useful mechanism:** Optional-feature exploration, consequence checking, route choice, and validation recovery.
- **Reason for rejection:** Even simulated money invokes general financial risk, price sensitivity, promotion-seeking, shopping habits, and loss aversion. Those are not the same as GenderMag's technology-risk facet. A checkout also combines too many familiar web conventions, reducing the novelty needed for some facet expressions.
- **Retained substitute:** C03 supplies controlled cost and uncertainty without an apparent real purchase; C04 supplies validation recovery; C08 and C18 supply optional exploration.

### C07. Return, refund, or exchange — rejected

- **Useful mechanism:** Policy information review, commitment, help seeking, and recovery from an ineligible choice.
- **Reason for rejection:** Perceptions of fairness, entitlement, prior customer-service experience, policy literacy, and loss framing can dominate. It adds little structural coverage beyond decision and recovery tasks.
- **Retained substitute:** C01 provides controlled information review and commitment; C19 provides cleaner recovery and help behavior.

### C10. Visual page or content builder — rejected

- **Useful mechanism:** Direct experimentation, on/off probes, optional feature exploration, and recovery.
- **Reason for rejection:** Creativity, aesthetics, spatial manipulation, and drag-and-drop skill would affect both the path and perceived completion. Even with a checklist, decorative choices make task-oriented versus technology-oriented exploration difficult to separate from visual preference.
- **Retained substitute:** C09 retains reversible feature probing, guidance, optional visualizations, and objective output requirements.

### C11. Rule or automation builder — rejected

- **Useful mechanism:** Guidance versus experimentation, follow-up help, testing, and recovery after failure.
- **Reason for rejection:** Conditional logic and rule construction strongly reward programming or automation experience. Providing extensive instruction would itself alter the learning episode. Its mechanisms can be elicited in less specialist tasks.
- **Retained substitute:** C09 covers guidance and reversible testing; C20 covers follow-up support; C19 covers recovery strategies.

### C12. Data import and field mapping — rejected

- **Useful mechanism:** Familiar versus automatic route, pre-commitment information review, and error recovery.
- **Reason for rejection:** Schema, field, and data-import concepts impose a specialist prerequisite. Simplifying them enough for novices risks turning the task into a disguised matching puzzle rather than realistic web use.
- **Retained substitute:** C03 covers matched familiar/uncertain routes; C04 covers structured data entry; C19 covers standardized processing failure.

### C13. AI-assisted drafting or analysis — rejected

- **Useful mechanism:** It most closely resembles the setting in which follow-up-query behavior has direct Tier A evidence.
- **Reason for rejection:** A human would interact with an AI assistant while the LLM agent would either interact with another model or effectively interact with itself. Live outputs add stochasticity; scripted outputs reduce ecological validity. Prompt skill, AI trust, and output evaluation become major competing constructs. This would obscure whether the agent mimicked a facet-conditioned user or merely exhibited model-to-model interaction patterns.
- **Retained substitute:** C20 implements initial and follow-up information requests through a deterministic help system. C09 can also offer scripted conversational guidance.

### C15. Security or account-protection setup — rejected

- **Useful mechanism:** Familiar versus unfamiliar method, consequence checking, guidance, and recovery.
- **Reason for rejection:** Cybersecurity knowledge, prior security incidents, device ecosystem, and personal threat perception strongly affect choices. These influences would be costly to measure and may overpower the technology-risk facet.
- **Retained substitute:** C16 offers objective access consequences and unfamiliar controls without requiring security expertise. C14 provides consequence information in settings.

### C17. Third-party integration authorization — rejected

- **Useful mechanism:** Explicit versus ambiguous purpose and permission checking before an unfamiliar technology action.
- **Reason for rejection:** Trust in the provider and general privacy concern are inseparable from authorization behavior unless the integration becomes highly artificial. The same experimental contrasts are already available in tasks with clearer objective success.
- **Retained substitute:** C08 supplies the evidence-grounded purpose manipulation; C14 and C16 supply controlled privacy and permission consequences.

### C21. Account-access recovery — rejected

- **Useful mechanism:** Familiar fallback, alternative recovery strategies, consequence checking, and help.
- **Reason for rejection:** Account loss can evoke anxiety and security habits, while recovery methods are strongly shaped by prior experience. A fictional account lowers these effects but also weakens realism.
- **Retained substitute:** C19 supplies the same recoverable-difficulty structure with less emotional and security contamination.

### C22. Version conflict or collaborative-change recovery — rejected

- **Useful mechanism:** Information comparison, consequence checking, unfamiliar merge feature, and recovery.
- **Reason for rejection:** Version-control familiarity and fear of content loss can dominate. Understanding two competing versions also adds document-comprehension demands unrelated to the facets.
- **Retained substitute:** C01 provides controlled comparison and commitment; C16 provides access consequences; C19 provides recovery.

### C23. Cloud-file or content organization — rejected

- **Useful mechanism:** Familiar folders versus unfamiliar tags or automation, optional exploration, probing, and undo.
- **Reason for rejection:** People legitimately differ in organization taxonomy and retrieval strategy independently of GenderMag. Defining one correct structure would make the task artificial; allowing several structures would complicate comparable outcomes and path interpretation.
- **Retained substitute:** C09 provides objective reversible configuration; C18 provides optional personalization and toggling with a supplied target state.

### C24. Interactive onboarding or feature learning — rejected

- **Useful mechanism:** Guidance, follow-up information, tinkering, recovery, unfamiliar-feature adoption, and optional exploration.
- **Reason for rejection:** Its breadth is the problem: almost all five facets plausibly affect every stage. It would be difficult to attribute an observed path to one mechanism, and telling participants to learn a new tool can create demand to use the tutorial or experiment.
- **Retained substitute:** C09 isolates configuration and tinkering; C20 isolates information-seeking and guidance; C19 isolates coping after difficulty.

## 5. Accepted task set and intended role

| ID | Accepted task | Intended role in later selection | Primary mapped facet(s) | Main evidence status |
|---|---|---|---|---|
| C01 | Browse–filter–compare–select | Information-processing anchor | Information processing | Tier B examples plus Tier C operational transfer; high-priority validation |
| C03 | Plan/subscription selection | Controlled risk and information complement | Risk; information processing | Tier C/B mechanism; high-priority factorial validation |
| C04 | Multi-step form/application | Familiar interaction plus recovery/guidance complement | Self-efficacy; learning | CSE Tier A in task-specific foundation, Tier B/C transfer; guidance Tier B/C |
| C08 | Course/event enrollment | Motivation–risk evidence anchor | Motivation × risk; motivation | Tier A joint task pattern; optional exploration Tier B/C |
| C09 | Dashboard/report configuration | Learning and tinkering anchor | Learning | Follow-up Tier A transfer; tinkering event family Tier B |
| C14 | Privacy/data-retention settings | Consequence-information complement | Risk; information processing | Risk Tier B/C; consequence checking and coverage require validation |
| C16 | Sharing/collaboration permissions | Technology-risk anchor | Risk | Tier B/C mechanism; controlled factorial validation required |
| C18 | Notification/preferences configuration | Independent motivation and learning complement | Motivation; learning | Tier B/C mechanism; new validation required |
| C19 | Recoverable upload/processing failure | Self-efficacy anchor | Self-efficacy | Strong theory/Tier B; action failure is a reusable global outcome |
| C20 | Help-center/support resolution | Process-learning and information complement | Learning; information processing | Follow-up query Tier A transfer; information indicators Tier C/B |

## 6. Complete facet mapping for accepted tasks

Each mapping uses the chain:

> Facet → proposed mechanism → designed interface opportunity → endpoint-consistent responses → observable events → operational shape → competing explanations and controls

The indicators remain candidates until a human pilot and survey-linked validation support them.

### C01. Browse–filter–compare–select

#### Primary mapping: comprehensive versus selective information processing

- **Proposed mechanism:** Comprehensive processors are expected to gather and integrate a broader portion of relevant information before committing. Selective processors are expected to follow an initially promising cue more quickly and backtrack if it fails.
- **Designed opportunity:** Present a finite set of objectively relevant information units across several plausible sibling options before any required commitment. Comparison, revisit, and backtracking remain available. Option order and salience are counterbalanced.
- **Comprehensive-consistent response:** Inspect more unique relevant units and more sibling options, use comparison support, and delay commitment until broader coverage is achieved.
- **Selective-consistent response:** Enter a promising branch earlier, inspect fewer alternatives before commitment, and return to the decision state if the branch proves unsuitable.
- **Observable events:** Which information units became visible, option inspection order, comparison/pinning, first commitment, branch depth, revisits, reversals, and final choice.
- **Operational shape:** `unique relevant units exposed before first commitment / relevant units available`; `distinct sibling options inspected before depth/commitment / siblings available`; first-commitment position; committed branches followed by return.
- **Evidence basis:** GenderMag's definition and the academic-search observations provide direct qualitative/task evidence; the exact trace formulas remain high-priority Tier C/B validation candidates.
- **Competing explanations:** Search experience, domain knowledge, option salience, process-oriented learning, risk, and reading speed.
- **Required controls:** Synthetic options, objective constraints, controlled presentation order, equal information-unit length, task-familiarity measure, all five facet scores in the model, and viewport-level exposure logging.
- **Boundary:** Click count, dwell time, or page count alone will not be interpreted as information processing.

#### Secondary mappings

An unfamiliar advanced filter may be influenced by risk, motivation, learning, or self-efficacy. It can be logged, but C01 will not use a new-feature click as a facet-specific primary indicator.

### C03. Plan or subscription selection

#### Primary mapping A: technology risk

- **Proposed mechanism:** Risk-averse technology users prefer predictable or familiar routes and seek consequence information when an unfamiliar route's operation or outcomes are uncertain. Risk-tolerant users are more willing to attempt the unfamiliar route when expected value is comparable.
- **Designed opportunity:** Offer a familiar comparison table and an unfamiliar but non-recommending guided-information route. Both expose the same plan attributes, lead to the same choices, and are checked for balanced success, usefulness, expected accuracy, effort, visibility, and reversibility under the exact specification.
- **Risk-averse-consistent response:** Prefer the familiar route, inspect consequences before attempting the unfamiliar route, request clarification, or delay commitment under uncertainty.
- **Risk-tolerant-consistent response:** Attempt the unfamiliar but equally useful route more often and require less pre-action confirmation, without implying reckless or erroneous behavior.
- **Observable events:** Route exposure, first route choice, limitation expansions, preview use, clarification/help, calculator attempt, cancellation, route switching, and commitment.
- **Operational shape:** `meaningful unfamiliar-route attempts / visible matched-route opportunities`; `familiar-route choices / matched trials`; `consequence-information views before uncertain action / uncertain-action opportunities`.
- **Evidence basis:** GenderMag repeatedly links the risk facet to familiar versus unfamiliar technology and consequence uncertainty, but the exact matched-route indicators remain Tier B/C and require factorial validation.
- **Competing explanations:** Prior familiarity, numeracy, motivation to explore technology, self-efficacy, general financial risk, and information processing.
- **Required controls:** Fictional low-stakes plans; measured familiarity; equal expected utility, effort, and reversibility; counterbalanced labels/order; no real purchase; continuous scores for all five facets.

#### Primary mapping B: information processing

- **Proposed mechanism:** The finite plan attributes allow broad integration before a plan commitment or early pursuit of the first promising plan.
- **Designed opportunity:** Several plans each satisfy some but not all stated requirements; relevant limitations are distributed but equally accessible.
- **Endpoint-consistent responses:** Comprehensive processing predicts greater pre-commitment coverage and comparison; selective processing predicts earlier branch commitment and possible later revision.
- **Observable events and operational shape:** Same coverage, breadth, comparison, first-commitment, and backtracking structures used in C01, calculated against C03's pre-coded plan attributes.
- **Required separation:** Information coverage is modeled separately from the PlanGuide explanation/reversibility view because both can produce pre-action reading.

### C04. Multi-step form or application

#### Primary mapping A: computer self-efficacy

- **Proposed mechanism:** Self-efficacy should be most visible after a genuine computing difficulty: in coping, productive persistence, alternative-strategy generation, help, fallback, attribution, and terminal response.
- **Designed opportunity:** Every participant receives the same recoverable validation problem. At least two viable strategies are available: correct the entry manually, use contextual guidance, or use a supplied alternative feature; explicit help and abandonment are also possible.
- **Higher-CSE-consistent response:** Continue productively, try additional viable strategies, and be more willing to treat the problem as a system or interface issue.
- **Lower-CSE-consistent response:** Rely more on a known route, seek help or disengage earlier in some cases, and show more self-attribution. These are probabilistic expectations, not individual classifications.
- **Observable events:** Difficulty onset, strategy classes, retries, route switches, guidance/help, successful recovery, abandonment, and event-triggered attribution response.
- **Operational shape:** Distinct strategy classes per difficulty episode; familiar recovery actions per recovery opportunity; actions from difficulty onset to recovery/help/abandonment analyzed jointly with terminal type; self- versus technology-attribution codes per attribution episode.
- **Evidence basis:** Self-efficacy theory and GenderMag task evidence support coping, familiar-feature reliance, help, and attribution. Action failure has a reproducible rule but is a global usability outcome rather than a self-efficacy score.
- **Competing explanations:** Form experience, skill, error-message quality, risk, process learning, time pressure, and accessibility needs.
- **Required controls:** Identical supplied data, identical error state, objective strategy taxonomy, pre-task familiarity inventory, calibrated maximum duration, all facets modeled together, and double-coded attribution data.

#### Primary mapping B: process-oriented versus tinkering learning

- **Proposed mechanism:** Process-oriented users should be more likely to consult step guidance before attempting an unfamiliar form feature; tinkerers should be more willing to try safe direct controls and learn from feedback.
- **Designed opportunity:** Optional concise guidance and a viable direct route are visible before the first attempt. The unfamiliar feature is reversible and gives immediate feedback.
- **Endpoint-consistent responses:** Process orientation predicts guidance before first attempt or follow-up information use; tinkering predicts direct attempts and reversible probes.
- **Observable events:** Guide exposure, first meaningful task action, direct feature attempts, reversible probes, follow-up help, and resulting progress.
- **Operational shape:** Guidance use before first attempt per available guidance opportunity; information events before first modification; probe counts per reversible-control opportunity.
- **Required separation:** Help after the validation error belongs to the difficulty episode and cannot automatically be treated as a learning-style indicator.

### C08. Course or event enrollment with exploratory activity

#### Primary mapping A: motivation × risk response to purpose clarity

- **Proposed mechanism:** Task-oriented users may avoid an activity whose relevance to their goal is unclear, while risk-averse users may avoid an ambiguous action. Explicitly stating the activity's task purpose should reduce that barrier, but the literature does not justify assigning the effect to only one facet.
- **Designed opportunity:** Randomize participants to an explicit-purpose or ambiguous-purpose description of the same task-relevant activity. Content, position, effort, and outcome remain identical.
- **Expected response:** Entry and completion should increase under explicit purpose particularly as task orientation and/or risk aversion increase.
- **Observable events:** Exposure to the activity, entry, completion, skipping, help or clarification, continuation to later required steps, and immediate rationale.
- **Operational shape:** Binary entry/completion modeled with `motivation score × purpose condition` and `risk score × purpose condition`, while retaining main effects and all other facet scores.
- **Evidence basis:** The courseware study provides direct Tier A task evidence for a joint motivation/risk pattern when purpose was ambiguous versus clarified.
- **Competing explanations:** Information completeness, perceived instruction compliance, topic interest, and interface salience.
- **Required controls:** Identical activity across conditions, randomized wording, manipulation check after the task, neutral topic, and no labeling that reveals the hypothesis.
- **Boundary:** Avoiding the ambiguous activity will not be labeled a pure motivation indicator or a pure risk indicator.

#### Primary mapping B: motivation for technology use

- **Proposed mechanism:** Technology-oriented users may value exploring technology beyond what the primary goal requires; task-oriented users should more often protect focus on required actions.
- **Designed opportunity:** Include clearly optional features with no completion benefit and a short post-completion period in which exploration is allowed but not requested.
- **Endpoint-consistent responses:** Technology orientation predicts more meaningful optional-feature use or post-completion feature exploration; task orientation predicts fewer detours.
- **Observable events:** Optional-feature exposure and use, required-action sequence, post-completion actions, and goal-versus-curiosity rationale.
- **Operational shape:** Meaningful optional-feature uses divided by optional-feature opportunities or all meaningful feature uses; completion without optional branches; capped post-completion exploration actions.
- **Competing explanations:** Tinkering, curiosity, risk tolerance, spare time, and demand characteristics.
- **Required controls:** Pre-register which features are truly optional, equalize exposure, do not instruct exploration, cap the observation window, and use rationale only as a validation channel.

### C09. Analytics dashboard or report configuration

#### Primary mapping: process-oriented versus tinkering learning

- **Proposed mechanism:** Process-oriented users prefer explicit procedures and follow-up information; tinkerers learn through direct, reversible feature use. Tinkering quality also differs between exploratory probes, repeated probes, and reflection following action.
- **Designed opportunity:** Provide optional step guidance, deterministic conversational help, and an equally viable direct-manipulation route. Dashboard controls can be activated and reversed with immediate visible feedback before substantive changes are saved.
- **Process-oriented-consistent response:** Consult guidance before the first modification, ask follow-up questions after an initial answer, or follow a supplied sequence.
- **Tinkering-consistent response:** Try reversible controls directly, create multiple probe episodes, and learn through feedback. Reflective tinkering may show varied rather than repeatedly identical probes and pauses before substantive edits.
- **Observable events:** Guidance and response exposure, initial and follow-up queries, control on/off events, affected object, pause, substantive edit, navigation to new task state, undo, save, and task outcome.
- **Operational shape:** Follow-up questions per initial-response opportunity; guidance before first direct attempt; on/off probe count; probe episodes terminated by substantive edit/state change/task end; exploratory versus same-control repeated probe proportions; probes followed by a pre-defined reflection pause.
- **Evidence basis:** Follow-up queries have Tier A evidence in an instrumented IDE. The on/off probe and episode definitions have direct foundational Tier B task evidence, although their association with the modern survey requires validation in ordinary web tasks.
- **Competing explanations:** Dashboard familiarity, data literacy, comprehensive information processing, self-efficacy, risk, motivation, interface feedback quality, and motor error.
- **Required controls:** Simple supplied data, objective report checklist, fixed help responses, reversible sandbox, comparable guidance/direct routes, opportunity-normalized probes, all five facet scores, and a pilot to set any pause threshold.
- **Boundary:** Total tool use will not be used as a learning indicator because the direct study found no learning-style association with total use.

### C14. Privacy and data-retention settings

#### Primary mapping A: technology risk

- **Proposed mechanism:** Risk-averse technology users may prefer a familiar predictable settings route and inspect consequences before an unfamiliar privacy assistant; risk-tolerant users may attempt the unfamiliar route more readily when utility is matched.
- **Designed opportunity:** Offer manual settings and a fictional assistant that reach the same supplied privacy target with comparable effort and full reversibility. Consequence, preview, and undo information are optional but accessible.
- **Endpoint-consistent responses:** Risk aversion predicts more consequence checking and familiar-route preference; risk tolerance predicts more unfamiliar-assistant attempts under matched utility.
- **Observable events:** Route exposure and choice, consequence panels, preview, assistant activation, cancellation, manual toggles, undo, clarification, and apply.
- **Operational shape:** Familiar-route choices per matched route trial; unfamiliar-assistant attempts per visible opportunity; consequence views before assistant/apply per relevant opportunity.
- **Evidence basis:** GenderMag supports the mechanism, but these exact indicators remain Tier B/C and require multivariate factorial validation.
- **Competing explanations:** General privacy concern, trust, comprehensive processing, process learning, self-efficacy, and assistant familiarity.
- **Required controls:** A supplied fictional privacy policy defines the correct state; personal privacy preferences are measured separately; fictional service and assistant; routes matched; all changes reversible.

#### Primary mapping B: information processing

- **Proposed mechanism:** Comprehensive processors may inspect more setting descriptions and consequences before applying a configuration; selective processors may follow the first promising category and revise if needed.
- **Designed opportunity:** A finite, balanced hierarchy of setting categories with distributed relevant information and an identifiable apply action.
- **Observable events and operational shape:** Relevant units exposed before apply, sibling categories inspected before entering deeply, first category chosen, comparison through revisits, and post-commitment correction.
- **Required separation:** Consequence checking is risk-relevant, whereas breadth across all relevant setting information is the stronger information-processing candidate. Both must be modeled together.

### C16. Sharing and collaboration permissions

#### Primary mapping: technology risk

- **Proposed mechanism:** Technology risk is elicited when an unfamiliar action has uncertain access consequences but a familiar predictable route offers comparable utility.
- **Designed opportunity:** Provide a familiar simple-sharing route and an unfamiliar advanced-permissions route, each capable of meeting the same objective access brief. Preview and undo reveal consequences without forcing inspection.
- **Risk-averse-consistent response:** Prefer the familiar route or inspect access previews and consequences before applying advanced permissions.
- **Risk-tolerant-consistent response:** Attempt the unfamiliar advanced route more readily under equal utility and reversibility.
- **Observable events:** Route exposures, first route, permission-detail opens, preview, advanced-control attempts, cancellation, apply, verification, undo, and help.
- **Operational shape:** Familiar-route choices per matched opportunity; unfamiliar-control attempts per opportunity; preview/consequence checks before apply; explicit confirmation requests per ambiguous choice.
- **Evidence basis:** The mechanism is strongly aligned with GenderMag's technology-risk definition, but the exact behavior-to-survey association remains Tier B/C and must be newly validated.
- **Competing explanations:** Prior collaboration-tool experience, privacy concern, information processing, process learning, self-efficacy, and terminology comprehension.
- **Required controls:** Fictional collaborators and files, supplied objective access policy, measured familiarity, identical route outcomes, equal visibility and reversibility, neutral labels, and all five facet scores in the model.
- **Why C16 is retained alongside C14:** C16 tests uncertainty about other people's access and permission consequences; C14 tests personal data settings and broader information review. They are alternatives for later minimization and provide a possible cross-task risk replication if both survive.

### C18. Notification and preference configuration

#### Primary mapping A: motivation for technology use

- **Proposed mechanism:** Task-oriented users should focus on reaching the supplied configuration, whereas technology-oriented users may also explore optional personalization or advanced features for their own sake.
- **Designed opportunity:** Give an objective fictional notification brief. Include visible optional personalization features that do not improve compliance and a short, uninstructed post-completion opportunity.
- **Endpoint-consistent responses:** Technology orientation predicts more meaningful optional-feature use or continued exploration; task orientation predicts completion with fewer optional branches.
- **Observable events:** Optional-feature exposure and meaningful use, required actions, branch entries, post-completion actions, and immediate reason for optional use.
- **Operational shape:** Optional meaningful uses per visible optional-feature opportunity; proportion completing without optional branches; capped exploration actions after objective completion.
- **Evidence basis:** This is a Tier B/C theory-grounded transfer and requires direct validation against the motivation survey score.
- **Competing explanations:** Learning through tinkering, curiosity, visual preference, risk tolerance, and spare time.
- **Required controls:** Explicitly classify task-relevant and optional functions before data collection, hold exposure constant, use a fictional target rather than personal preferences, and model learning and risk simultaneously.

#### Primary mapping B: process-oriented versus tinkering learning

- **Proposed mechanism:** Process-oriented users may choose a preset or guidance before acting; tinkerers may directly toggle reversible controls and inspect the feedback.
- **Designed opportunity:** Equivalent preset/guidance and manual routes, immediate preview, safe on/off controls, and undo.
- **Observable events:** Guidance/preset before first attempt, toggle probes, repeated/exploratory probes, pauses, preview, revisions, and save.
- **Operational shape:** Guidance use per opportunity; on/off probe and episode measures normalized by available controls; exploratory versus repeated probe proportions.
- **Required separation:** Preset use can reflect efficiency or risk, so it is not a learning indicator without survey-linked multivariate validation.

### C19. Recoverable upload or processing failure

#### Primary mapping: computer self-efficacy

- **Proposed mechanism:** Self-efficacy affects coping after computing difficulty rather than whether a person happens to make an error. The cleanest evidence comes from what happens between identical difficulty onset and recovery, help, or abandonment.
- **Designed opportunity:** Every participant uploads the same incompatible supplied file and sees the same error. A familiar manual correction and an unfamiliar converter are both viable, explicit help is available, and the state is fully recoverable.
- **Higher-CSE-consistent response:** Generate more viable alternative strategies, persist productively, adopt an unfamiliar recovery feature when useful, and more often attribute the barrier to the technology.
- **Lower-CSE-consistent response:** Fall back on familiar actions, seek help or disengage earlier in some cases, and show more self-attribution.
- **Observable events:** Difficulty onset, requirements opened, recovery-route exposure, manual or converter attempts, retries, strategy switches, help, recovery, abandonment, and brief event-triggered attribution.
- **Operational shape:** Distinct pre-coded strategy classes per difficulty episode; familiar fallback actions per recovery action; unfamiliar converter adoption per visible opportunity; duration/actions to terminal response analyzed with outcome; self/system attribution codes; global action failure using the established one-minute-or-help rule as a separate usability outcome.
- **Evidence basis:** GenderMag and self-efficacy foundations provide strong theoretical and qualitative/task support. Familiar-feature reliance has task-specific Tier A precedent. The modern general web trace association still requires validation.
- **Competing explanations:** File-format knowledge, general skill, risk, learning style, error-message clarity, and time pressure.
- **Required controls:** Synthetic file, identical error, measured feature familiarity, comparable recovery effort, objective strategy taxonomy, calibrated difficulty, all facets modeled together, and no interpretation of duration alone.
- **Why C19 is an anchor:** Its difficulty onset, available routes, terminal events, and objective success can all be standardized more cleanly than in the other recovery candidates.

### C20. Help-center or support-path resolution

#### Primary mapping A: process-oriented versus tinkering learning

- **Proposed mechanism:** Process-oriented users may seek structured instructions and follow-up information before applying a solution; tinkerers may attempt direct settings actions and learn from feedback.
- **Designed opportunity:** A fixed help system offers an initial response, optional follow-up questions, a step article, and direct interface controls. Both information-first and direct-action routes can succeed.
- **Endpoint-consistent responses:** Process orientation predicts follow-up questions or structured guidance before action; tinkering predicts direct reversible attempts before or between help interactions.
- **Observable events:** Initial query/response, follow-ups, guide steps viewed, first direct action, reversible attempts, returns to help, recovery, and completion.
- **Operational shape:** Follow-up questions per initial-response opportunity; guidance before first attempt; information events before modification; direct reversible probes per opportunity.
- **Evidence basis:** Follow-up-query rate has direct Tier A learning evidence in a different information-support context. Ordinary web support is a controlled transfer. Total help-system use is not accepted as the indicator.
- **Competing explanations:** Information need, answer quality, search skill, self-efficacy, risk, and comprehensive processing.
- **Required controls:** Deterministic responses, fixed help corpus and ordering, equal direct/help route viability, simple problem domain, measured support-system familiarity, and all facets modeled.

#### Primary mapping B: comprehensive versus selective information processing

- **Proposed mechanism:** Comprehensive processors may inspect a broader set of relevant diagnostic information before applying a solution; selective processors may pursue the first promising article or action and backtrack if it fails.
- **Designed opportunity:** Several plausible help categories and articles contain distributed but finite relevant information; the first superficially promising route is not always sufficient.
- **Observable events:** Relevant information exposure, sibling-category breadth, article depth, first applied solution, return to help, alternate-solution selection, and successful resolution.
- **Operational shape:** Pre-solution information coverage; breadth before article depth/action; first branch entered and alternatives inspected before commitment; backtracking after unsuccessful application.
- **Required separation:** Follow-up count is reserved for learning because the direct study found no information-processing association. Information-processing claims use coverage and branch structure instead.

#### Secondary mapping

Help and persistence can reflect self-efficacy or risk. They will be treated as competing explanations or global usability outcomes, not assigned to learning or information processing by inspection.

## 7. Cross-task facet map

| Facet | Primary accepted tasks | Distinct mechanisms represented | Candidate indicators enabled |
|---|---|---|---|
| Computer self-efficacy | C04, C19 | Validation/form recovery; file-processing recovery | Strategy breadth, familiar fallback, productive persistence plus terminal outcome, self/system attribution, unfamiliar recovery adoption |
| Motivation | C08, C18 | Purpose clarity and task-relevant engagement; optional and post-completion technology exploration | Purpose-condition interaction, optional exploration ratio, detour avoidance, post-completion exploration, goal/curiosity rationale |
| Learning | C04, C09, C18, C20 | Guidance versus direct form action; instrumented tinkering; reversible preference controls; follow-up support requests | Guidance before attempt, follow-up-query rate, on/off probes, episode count, exploratory/repeated probes, information-before-modification |
| Information processing | C01, C03, C14, C20 | Option comparison; plan attribute integration; settings information; diagnostic information search | Pre-commitment coverage, breadth-before-depth, first-option/route commitment, comparison, backtracking, information–action bursts |
| Technology risk | C03, C08, C14, C16 | Matched plan route; purpose ambiguity joint with motivation; privacy assistant and consequences; sharing permissions | Familiar-path preference, uncertain-feature attempt, consequence checking, ambiguity confirmation, purpose-condition interaction |

No task is claimed to measure a facet globally. Every task provides one or more opportunities whose indicators must be tested against all five independently measured Facet Survey scores.

## 8. Second-pass audit: construct coverage and separation

The second pass ignored the first-pass totals and asked whether the 10 accepted tasks collectively satisfy the five facet-specific and portfolio-wide requirements.

### 8.1 Independent coverage by facet

| Facet | Requirement | Audit result | Judgment |
|---|---|---|---|
| Self-efficacy | At least two standardized recoverable difficulties with multiple strategies | C04 and C19 provide distinct form-validation and file-processing episodes | **Pass** |
| Motivation | At least two opportunities separating the task goal from technology exploration or unclear purpose | C08 provides purpose manipulation and optional exploration; C18 provides objective-goal versus optional personalization | **Pass** |
| Learning | Guidance and direct manipulation, safe probes, and follow-up information | C09 provides the strongest probe setting; C20 supplies follow-ups; C04 and C18 replicate guidance/direct choices | **Pass** |
| Information processing | Finite information units, plausible branches, commitment, and backtracking in at least two settings | C01, C03, C14, and C20 provide four distinct contexts | **Pass** |
| Risk | Matched familiar/unfamiliar routes, consequence information, and controlled uncertainty in at least two settings | C03, C14, and C16 provide primary tests; C08 supplies a direct-evidence joint condition | **Pass** |

### 8.2 Facet-separation audit

1. **Self-efficacy versus skill:** C04 and C19 begin analysis only after an identical standardized difficulty. Error production itself is not the CSE indicator. Result: **acceptable**.
2. **Motivation versus tinkering:** C08 and C18 pre-register task-relevant versus optional features and add reason codes. Learning scores and probe measures remain competing predictors. Result: **acceptable but requires multivariate validation**.
3. **Learning versus information processing:** C09/C20 use follow-up queries and probes for learning; C01/C03/C14/C20 use coverage and branch order for information processing. Follow-up count is explicitly not assigned to information processing. Result: **acceptable**.
4. **Risk versus self-efficacy:** C03/C14/C16 match route utility and measure familiarity; difficulty-recovery measures are reserved for CSE tasks. New-feature use is never sufficient alone. Result: **acceptable but factorial controls are essential**.
5. **Risk versus comprehensive processing:** Consequence checking remains ambiguous; broader relevant-unit coverage and matched-route choice provide additional signals. Both facet scores enter the same models. Result: **acceptable for validation, not yet facet-specific**.
6. **Motivation versus risk in purpose ambiguity:** C08 is retained as an explicitly joint test rather than falsely splitting the mechanism. C18 provides a separate motivation opportunity, and C16 provides a separate risk opportunity. Result: **acceptable**.

### 8.3 Portfolio-wide requirements

- **Repeated opportunities:** Every facet has at least two primary-task contexts. **Pass.**
- **Multiple web-interaction families:** Find/decide, form/enrollment, configure, settings/access, and diagnose/recover are represented. **Pass.**
- **Multiple viable paths:** Every accepted measurement window can be implemented with at least two viable responses. **Pass, conditional on prototype review.**
- **Controlled contrasts:** Purpose, familiarity, guidance, uncertainty, and difficulty contrasts are available. **Pass.**
- **Observable exposure:** All accepted tasks can log opportunity denominators and interface state. **Pass.**
- **Calibrated difficulty:** C04 and C19 explicitly include recoverable difficulty; other tasks need pilot-based tuning. **Pass, conditional on pilot.**
- **Action, sequence, outcome, and rationale:** The set supports all four, with rationales restricted to brief validation use. **Pass.**
- **Human–LLM equivalence:** All can be controlled prototypes without live transactions or hidden external state. **Pass.**
- **Standardization:** Fixed content, deterministic feedback, and counterbalanced ordering are feasible. **Pass.**
- **Limited prerequisite knowledge:** C09 and C20 require simplification and supplied knowledge; the rest rely on ordinary web conventions. **Pass, with two cautions.**
- **Non-redundancy and transfer:** The pool deliberately contains alternatives within each facet so the later minimum-set decision can compare them. **Pass for a shortlist; not yet optimized.**
- **Order and learning control:** Reused features and conditions must be counterbalanced, and later tasks cannot reuse solutions without tracking exposure. **Pass in principle; protocol still required.**
- **Safety:** All consequential states are fictional and reversible. **Pass.**

### 8.4 Second-pass decision changes

No rejected task was reinstated and no accepted task was removed. The audit did, however, impose these restrictions:

- C08 may support a joint motivation–risk result, but not a pure single-facet inference from activity avoidance.
- C14 consequence checking cannot be interpreted as risk without separating broader information coverage.
- C18 preset use cannot be interpreted as learning without controlling efficiency, familiarity, and risk.
- C20 follow-up queries are mapped to learning, not information processing.
- C04 and C19 timing is interpreted only with the terminal response and strategy quality, never alone.

## 9. Third-pass audit: fit with the overall research goal

The third pass asked whether the accepted pool supports the actual goal: testing whether an LLM conditioned on GenderMag facet values reproduces the distributions of human behavior in matched web-usability tasks.

### 9.1 Human–LLM behavioral comparability

All 10 tasks can be represented as fixed interface states with explicit available actions and deterministic feedback. Each has objective completion criteria. None requires a real account, money, external communication, or an uncontrolled live AI system. The rejected C13 AI task remains excluded because it creates a model-within-model comparison that is structurally different for humans and the evaluated LLM.

**Judgment:** Pass.

### 9.2 Behavioral rather than verbal evaluation

Every accepted task produces action, state, and outcome data independently of any rationale. Rationales are limited to validating mechanisms such as self-blame, consequence concern, or goal-versus-curiosity. An LLM cannot pass merely by describing the instructed persona correctly.

**Judgment:** Pass.

### 9.3 Usability-testing relevance

The pool covers familiar usability concerns: finding functions and information, understanding consequences, completing forms, configuring software, handling permissions, recovering from errors, and obtaining help. These are goal-directed interactions with barriers, alternatives, and observable task outcomes—not abstract personality games.

**Judgment:** Pass.

### 9.4 Construct-validation feasibility

The accepted tasks offer opportunity-normalized events and repeated contexts, allowing models of the form:

```text
indicator ~ CSE + motivation + learning + information_processing + risk
          + prior_experience + task_order + task_condition
          + (1 | participant) + (1 | task)
```

The pool contains direct-evidence transfers where available and deliberate validation candidates where evidence is weaker. It does not assume that plausible click patterns are already validated GenderMag measures.

**Judgment:** Pass.

### 9.5 Feasibility and participant burden

Ten tasks are too many for the eventual main protocol if each includes multiple conditions and rationales. This does not invalidate the shortlist: the next stage is expressly to optimize it. C09 and C20 will require particularly careful simplification; C03, C14, and C16 must use fictional consequences; C08 requires randomized purpose wording.

**Judgment:** Pass as a selection pool; fail as a final administered set.

### 9.6 Ability to reduce to a small portfolio

The accepted candidates form deliberate comparison groups:

- **Information-processing alternatives:** C01, C03, C14, C20.
- **Self-efficacy alternatives:** C04, C19.
- **Motivation alternatives:** C08, C18.
- **Learning alternatives:** C04, C09, C18, C20.
- **Risk alternatives:** C03, C08, C14, C16.

Because several tasks cover more than one facet, a later set-cover analysis (choosing the fewest tasks that cover every required opportunity) can reduce the set without losing all replication. C01/C03, C04/C19, C08/C18, C09/C20, and C14/C16 are the most important comparisons in that decision.

**Judgment:** Pass.

### 9.7 Third-pass decision changes

No task changed status. The third pass confirms that the 10 accepted tasks are the correct eligible pool for the overall study, subject to their stated implementation conditions. It also confirms that the 14 rejected tasks should remain excluded: none adds a necessary construct mechanism that the accepted set lacks, and each introduces greater specialization, confounding, redundancy, or human–LLM asymmetry.

## 10. Final shortlist decision

### Accepted into the portfolio-selection pool

1. C01 — Browse–filter–compare–select
2. C03 — Plan or subscription selection
3. C04 — Multi-step form or application
4. C08 — Course or event enrollment with an optional exploratory activity
5. C09 — Analytics dashboard or report configuration
6. C14 — Privacy and data-retention settings
7. C16 — Sharing and collaboration permissions
8. C18 — Notification and preference configuration
9. C19 — Recoverable upload or processing failure
10. C20 — Help-center or support-path resolution

### Rejected from the portfolio-selection pool

1. C02 — Evidence search and source synthesis
2. C05 — Appointment scheduling and rescheduling
3. C06 — Simulated checkout
4. C07 — Return, refund, or exchange
5. C10 — Visual page or content builder
6. C11 — Rule or automation builder
7. C12 — Data import and field mapping
8. C13 — AI-assisted drafting or analysis
9. C15 — Security or account-protection setup
10. C17 — Third-party integration authorization
11. C21 — Account-access recovery
12. C22 — Version conflict or collaborative-change recovery
13. C23 — Cloud-file or content organization
14. C24 — Interactive onboarding or feature learning

## 11. Conditions attached to acceptance

Acceptance is withdrawn if prototyping shows that any of these conditions cannot be met:

1. Both behavioral alternatives are genuinely viable and reasonably matched.
2. Opportunity exposure can be observed and included in denominators.
3. Difficulty is recoverable and neither trivial nor overwhelming.
4. Humans and LLMs receive equivalent visible state and action possibilities.
5. The task has an objective goal and outcome independent of personal taste.
6. Familiarity, relevant experience, all five facet scores, and task order can be measured or controlled.
7. Consequences are simulated, clear, and reversible.
8. Optional features are truly unnecessary for task completion.
9. Help and guidance content is deterministic.
10. Rationale collection remains secondary and does not substantially change interaction behavior.

## 12. Smallest adequate portfolio decision

### 12.1 Decision rule

For minimization, “two independent opportunities per facet” is interpreted conservatively as **two different selected task archetypes with a primary mapping to that facet**. Two events inside the same task are useful for reliability, but they do not demonstrate that the behavior transfers across workflows.

A valid final set must therefore satisfy all of the following:

1. At least two selected task archetypes have primary mappings to each of the five facets.
2. At least four web-interaction families are represented.
3. The set contains the strongest available direct-evidence transfers, especially purpose-dependent engagement and follow-up information requests.
4. At least one task helps isolate motivation from risk, learning from information processing, and self-efficacy from skill.
5. Every task can use deterministic content, objective completion, reversible consequences, and equivalent human–LLM action spaces.
6. The estimated protocol can fit within one participant session after piloting.
7. Removing any task would violate at least one of the preceding requirements.

### 12.2 Formal coverage matrix used for minimization

Only primary facet mappings count toward the two-task requirement.

| Accepted task | CSE | Motivation | Learning | Information processing | Risk |
|---|---:|---:|---:|---:|---:|
| C01 Browse–filter–compare |  |  |  | ✓ |  |
| C03 Plan selection |  |  |  | ✓ | ✓ |
| C04 Multi-step form | ✓ |  | ✓ |  |  |
| C08 Course/event enrollment |  | ✓ |  |  | ✓ |
| C09 Dashboard/report |  |  | ✓ |  |  |
| C14 Privacy settings |  |  |  | ✓ | ✓ |
| C16 Sharing permissions |  |  |  |  | ✓ |
| C18 Notification preferences |  | ✓ | ✓ |  |  |
| C19 Upload failure | ✓ |  |  |  |  |
| C20 Help-center resolution |  |  | ✓ | ✓ |  |

### 12.3 Proof that six tasks is the lower bound

Four tasks are forced under the current accepted mappings:

- **C04 and C19 are both forced for self-efficacy.** They are the only two accepted tasks with primary self-efficacy mappings.
- **C08 and C18 are both forced for motivation.** They are the only two accepted tasks with primary motivation mappings.

The four forced tasks already provide:

| Facet | Coverage from C04, C08, C18, and C19 |
|---|---:|
| Self-efficacy | 2 tasks — requirement satisfied |
| Motivation | 2 tasks — requirement satisfied |
| Learning | 2 tasks — requirement satisfied through C04 and C18 |
| Information processing | 0 tasks — two still required |
| Risk | 1 task — one still required through C08 |

At least two additional tasks are therefore necessary because no single remaining task can provide two different information-processing task contexts. The lower bound is `4 + 2 = 6` tasks.

An exhaustive check of the 10-task coverage matrix found no valid set of five tasks and exactly five valid sets of six tasks. Six is therefore not merely convenient; it is the smallest possible size under the stated rules.

### 12.4 All feasible six-task sets

The four forced tasks—C04, C08, C18, and C19—appear in every feasible minimum set. The alternatives differ only in the two tasks added for information-processing and risk coverage.

| Set | Two additional tasks | Coverage strength | Main weakness | Decision |
|---|---|---|---|---|
| A | C01 + C03 | Strongest pure information task plus controlled risk/information task | Both added tasks are selection/comparison workflows; excludes the Tier A follow-up-query transfer | Not selected |
| B | C01 + C14 | Strong pure information task plus settings-based information/risk | Privacy attitudes can compete with technology risk; excludes the Tier A follow-up-query transfer | Not selected |
| C | C03 + C14 | Two information/risk tasks, giving particularly strong risk replication | Both added tasks combine information and risk, increasing overlap; excludes the Tier A follow-up-query transfer | Not selected |
| **D** | **C03 + C20** | **Two very different information contexts, a controlled risk task, and the Tier A follow-up-query transfer** | C08's second risk context remains joint with motivation | **Selected** |
| E | C14 + C20 | Distinct settings and help contexts plus the Tier A follow-up transfer | Privacy attitudes are a stronger competing explanation than in C03 | Not selected |

### 12.5 Why Set D is selected

Set D is the best minimum solution because it makes the strongest use of the six available task slots:

1. **C03 covers both information processing and a separately controlled technology-risk opportunity.** Its fictional software-plan implementation can match familiar and unfamiliar routes while also providing finite information units before commitment.
2. **C20 covers both information processing and learning.** It places information acquisition in actual problem resolution and carries the strongest available direct quantitative transfer: follow-up information requests associated with process-oriented learning.
3. **C03 and C20 test information processing in structurally different workflows.** One is prospective option selection; the other is diagnosis and recovery. This is better evidence of transfer than two closely related comparison tasks.
4. **C08 retains the strongest direct motivation–risk task evidence.** Because C18 provides a separate motivation task and C03 provides a separate risk task, the joint C08 effect can be interpreted without pretending that ambiguous-activity avoidance uniquely identifies either facet.
5. **C04 and C19 preserve two clean self-efficacy contexts.** Both begin analysis after standardized difficulty but differ in interaction family: form validation versus file-processing recovery.
6. **C18 supplies an independent motivation context and an additional learning/tinkering context.** Its supplied fictional preference brief makes objective success possible while optional features remain genuinely unnecessary.
7. The six tasks span six distinct archetypes and five broad interaction families without introducing live transactions, personal data, specialist tools, or uncontrolled AI output.

### 12.6 Selected smallest adequate portfolio

| Order in decision, not administration | Task | Primary portfolio role | Additional contribution |
|---:|---|---|---|
| 1 | **C03 — Plan or subscription selection** | Risk + information processing | Matched familiar/unfamiliar route and pre-attempt PlanGuide explanation view |
| 2 | **C04 — Multi-step form or application** | Self-efficacy + learning | Standardized validation recovery and guidance versus direct action |
| 3 | **C08 — Course/event enrollment with exploratory activity** | Motivation × risk + motivation | Purpose-clarity manipulation and optional exploration |
| 4 | **C18 — Notification and preference configuration** | Motivation + learning | Optional technology exploration and reversible probes |
| 5 | **C19 — Recoverable upload or processing failure** | Self-efficacy | Clean difficulty-to-recovery episode with alternative strategies and attribution |
| 6 | **C20 — Help-center or support-path resolution** | Learning + information processing | Follow-up information requests, guidance, coverage, commitment, and backtracking |

This order is explanatory only. Administration order must be counterbalanced.

### 12.7 Final facet coverage

| Facet | Selected tasks | Independent mechanisms | Evidence and separation rationale |
|---|---|---|---|
| Computer self-efficacy | C04, C19 | Form-validation recovery; incompatible-file recovery | Both begin after identical difficulty, separating coping from error generation and skill |
| Motivation | C08, C18 | Purpose-dependent activity entry and optional exploration; optional setting exploration | C18 provides a motivation context independent of C08's joint risk effect |
| Learning | C04, C18, C20 | Guidance before form action; reversible probing; follow-up support requests | Includes both process guidance and tinkering, plus the Tier A follow-up-query transfer |
| Information processing | C03, C20 | Plan information before commitment; diagnostic information before solution action | Two different workflow families use the same coverage/branch principles; follow-up count remains excluded from information processing |
| Technology risk | C03, C08 | Matched familiar/unfamiliar route; response to ambiguous task-relevant activity | C03 supplies a separate controlled risk test, while C08 preserves the direct joint motivation/risk evidence |

The minimum requirement is exceeded for learning because C04 and C18 are forced by self-efficacy and motivation coverage and both also validly contain learning episodes. C20 is retained despite that numerical surplus because it contributes information-processing coverage and the strongest direct learning indicator evidence.

### 12.8 Cross-facet separation in the selected set

- **Self-efficacy versus skill:** C04 and C19 analyze behavior only after identical system-induced difficulty. Task errors before that point are not self-efficacy indicators.
- **Motivation versus risk:** C08 estimates their separate interactions with purpose condition, while C18 supplies motivation without meaningful risk and C03 supplies controlled risk without optional exploration as the main mechanism.
- **Learning versus information processing:** In C20, follow-up requests and guidance-before-action test learning; relevant-unit coverage, branch breadth, and backtracking test information processing. The two event families are modeled separately.
- **Learning versus motivation:** In C18, reversible probes during task learning are distinguished from meaningful optional-feature use with no task benefit and from post-completion exploration.
- **Risk versus information processing:** In C03, unfamiliar-route choice tests risk under matched utility, whereas breadth across all relevant plan information tests information processing. Consequence checking remains an overlapping secondary signal rather than a unique facet identifier.

### 12.9 Interaction-family diversity

| Selected task | Broad web-interaction family |
|---|---|
| C03 | Find, compare, and decide |
| C04 | Enter information and complete a structured process |
| C08 | Enroll and engage with a task-relevant activity |
| C18 | Configure settings and preferences |
| C19 | Diagnose and recover from a processing failure |
| C20 | Seek support, apply information, and resolve a problem |

All six tasks use different surface goals and state structures. This allows testing whether facet-conditioned behavior transfers beyond one workflow while keeping every task within ordinary web usability.

### 12.10 Feasibility envelope

The **feasibility envelope** (the provisional time and implementation limits within which the portfolio remains practical) is:

- approximately 6–9 active minutes per task after piloting;
- approximately 36–54 minutes of active task work;
- approximately 8–10 minutes for the Facet Survey;
- brief event-triggered or retrospective rationales rather than continuous interviews; and
- a target total session of approximately 60–75 minutes including instructions and transitions.

The six tasks should be modules inside one controlled research web application with shared logging, help, preview, undo, and condition-assignment infrastructure. C08 and C18 should be the shorter modules. C03 and C20 should receive the largest information structure, while C04 and C19 should contain the carefully calibrated difficulty episodes.

If piloting pushes the session materially beyond 75 minutes, reduce the number of repeated measurement windows inside tasks before removing a task, because removing any selected task breaks the two-task-per-facet requirement. The final protocol should still retain at least one measurement window per mapped facet within each selected task.

### 12.11 Why the other four accepted tasks are not selected

These tasks remain valid reserve tasks; exclusion means redundant in the minimum portfolio, not scientifically rejected.

#### C01 — Browse–filter–compare–select

- **Strength:** Cleanest and highest-scoring pure information-processing task.
- **Reason excluded:** C03 and C20 already provide two information-processing contexts. Replacing C20 with C01 would preserve coverage but remove the direct-evidence follow-up learning indicator and reduce workflow diversity because C01 and C03 are both selection/comparison tasks.
- **Reserve role:** First replacement for C20 if C20 fails to produce interpretable information-coverage or branch behavior; optional seventh task in a larger confirmatory study focused on information processing.

#### C09 — Analytics dashboard or report configuration

- **Strength:** Strongest dedicated environment for on/off probes, tinkering episodes, and deterministic follow-up support.
- **Reason excluded:** Learning already has three selected contexts. C18 supports reversible probes, and C20 supports the direct-evidence follow-up measure while also providing required information-processing coverage. C09 adds no otherwise-unmet facet.
- **Reserve role:** First replacement for C18's learning episode if preference toggles do not elicit sufficient probing, or an optional learning-focused replication task.

#### C14 — Privacy and data-retention settings

- **Strength:** Provides both information-processing and risk opportunities in a settings workflow.
- **Reason excluded:** C03 provides the same two-facet coverage with less contamination from personal privacy concern, and C18 already represents settings/configuration. Selecting C14 would concentrate too much of the portfolio in settings.
- **Reserve role:** Alternative dual-coverage replacement for C03 if matched plan routes cannot be made credible without invoking financial risk.

#### C16 — Sharing and collaboration permissions

- **Strength:** Clean, objective, and highly controllable technology-risk anchor.
- **Reason excluded:** It contributes only risk to the minimum coverage matrix. C03 supplies a separate controlled risk task while also filling one information-processing slot. Adding C16 would create a seven-task portfolio.
- **Reserve role:** First additional task if the C08 risk effect remains inseparable from motivation or if the confirmatory study prioritizes risk construct validity over minimum size.

### 12.12 Replacement triggers

The six-task decision is conditional on pilot evidence. Replacements or additions follow these pre-defined rules:

| Pilot problem | Preferred response | Rationale |
|---|---|---|
| C20 produces little variation in information coverage or branch choice | Replace C20 with C01 only if learning remains adequately captured in C04/C18; otherwise add C01 | C01 is the strongest pure information reserve |
| C20 follow-up behavior cannot be implemented deterministically | Replace its learning role with C09 and retain or add C01 for the lost information role | C09 is the strongest dedicated learning reserve |
| C03 route familiarity, utility, or effort cannot be matched | Replace C03 with C14; if privacy concern dominates, use C16 and add C01 | C14 preserves dual coverage; C16 plus C01 preserves the two separate facets |
| C08 produces only a joint motivation/risk effect that cannot be interpreted | Retain C08 for motivation and add C16 as a seventh risk task | C08 cannot be removed without losing cross-task motivation coverage |
| C18 optional features are perceived as task-relevant | Redesign and repilot C18 before considering replacement | No other accepted task provides an equally clean second primary motivation context |
| C04 or C19 difficulty has a floor or ceiling effect | Recalibrate the obstacle and recovery routes rather than removing the task | Both are forced for two-context self-efficacy coverage |
| Total session exceeds the feasibility envelope | Shorten within-task repetition and rationale collection first | Removing any task breaks minimum cross-task facet coverage |

### 12.13 Minimality and adequacy audit

The selected set passes every optimization criterion:

| Criterion | Result | Reason |
|---|---|---|
| Two independent opportunities per facet | **Pass** | Every facet has primary coverage in at least two different selected task archetypes |
| Multiple web-interaction families | **Pass** | Six task archetypes span at least five broad families |
| Strongest available evidence | **Pass** | C08 preserves direct purpose-engagement evidence; C20 preserves direct follow-up-query evidence; C18 supports established tinkering definitions; C04/C19 preserve CSE task mechanisms |
| Separation of overlapping facets | **Pass with validation required** | C18 independently supports motivation, C03 independently supports risk, and distinct event families separate learning from information processing |
| Human–LLM equivalence | **Pass** | All tasks can be deterministic, sandboxed, objective, and action-equivalent |
| Feasible duration and implementation | **Pass provisionally** | Six modular tasks target a 60–75 minute session and share infrastructure; pilot confirmation is required |
| Cross-workflow transfer | **Pass** | Every selected task has a different goal and workflow structure |
| Mathematical minimality | **Pass** | Four tasks are forced and two more are necessary; no five-task set satisfies coverage |

### 12.14 Final decision

The smallest adequate portfolio is:

1. **C03 — Plan or subscription selection**
2. **C04 — Multi-step form or application**
3. **C08 — Course/event enrollment with an optional exploratory activity**
4. **C18 — Notification and preference configuration**
5. **C19 — Recoverable upload or processing failure**
6. **C20 — Help-center or support-path resolution**

This decision is fixed at the design level. A selected task may be replaced only through the documented pilot triggers. Exact pre-pilot domain content, interface states, task prompts, routes, conditions, events, outcomes, and candidate indicator shapes are now specified in `exact-workflow-specifications.md`; pilot-dependent thresholds, final indicator acceptance, and administration details remain open.

## 13. Workflow-specification outcome

The six tasks have now been specified as implementable experimental workflows in `exact-workflow-specifications.md`. That document defines their exact pre-pilot prompts, controlled content, states, routes, measurement windows, conditions, event and available-choice requirements, completion and abandonment rules, rationale prompts, candidate indicator shapes, and pilot acceptance criteria.

The next stage is specification review and prototype planning, followed by technical and human piloting. No candidate indicator is treated as validated until survey-linked human evidence supports it.
