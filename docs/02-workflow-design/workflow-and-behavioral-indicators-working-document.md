# Workflow and Behavioral Indicators — Working Document

**Status:** Exact pre-pilot workflows specified; behavioral indicators remain candidates pending pilot and human validation  
**Documentation area:** Workflow design history  
**Last updated:** August 11, 2026  
**Role of this document:** Maintain the decisions and candidates concerning study workflows and the behavioral indicators that those workflows could support. It is separate from the main research decision document and the completed literature review.

## 1. Current boundary

The five GenderMag facets are fixed as the study's behavioral constructs. Candidate generation, portfolio minimization, and pre-pilot workflow specification are complete. Six exact controlled workflows are now defined. The current boundary is to review and prototype those specifications, pilot their opportunities and instrumentation, and then retain only behavioral indicators that receive adequate human construct-validation evidence.

The catalogue below is exhaustive at the level of **task archetypes** (structurally different kinds of web tasks), not at the level of every possible website or subject matter. For example, comparing hotels and comparing products are different domain versions of the same browse–filter–compare structure and therefore do not need to be treated as separate experiments.

## 2. Working terminology

- **Portfolio** (the small final set of tasks administered in the study): the selected collection of web-usability tasks, not the full candidate catalogue.
- **Candidate task** (a task design being considered but not yet selected): a structurally specified activity that might enter the final portfolio.
- **Task archetype** (a reusable task structure independent of its subject matter): for example, browse–filter–compare–select can be implemented with products, hotels, courses, or service providers.
- **Domain version** (the subject-matter implementation of a task archetype): for example, travel booking is one version of a compare-and-select task.
- **Task** (the goal given to the participant): for example, “choose the option meeting these requirements.”
- **Workflow** (the interface states, possible routes, and actions through which the task can be completed): this includes the intended route and reasonable alternatives, rather than only the participant's observed path.
- **Observed path** (the actual sequence produced by one participant or LLM run): one realization within the workflow.
- **Elicitation requirement** (an interface situation needed to give a facet-related behavioral difference a fair chance to appear): for example, both guidance and direct manipulation must be available if learning approach is to be studied.
- **Diagnostic episode** (a pre-defined portion of a task containing one interpretable behavioral opportunity): for example, the interval from an error appearing until recovery, help, or abandonment.
- **Behavioral opportunity** (a point at which at least two reasonable actions could express different tendencies): it is the denominator against which an observed behavior is counted.
- **Affordance** (an action possibility made available by the interface): for example, preview, undo, filtering, help, or direct editing.
- **Information unit** (one pre-defined, relevant piece of task information that can be exposed to the user): examples include a product attribute, policy statement, or plan limitation.
- **Commitment action** (an action that meaningfully advances into one option or makes reversal more costly): examples include selecting a plan, applying a setting, or continuing after a permission warning.
- **Difficulty episode** (the period beginning at a pre-defined obstacle and ending in recovery, help, or abandonment): the obstacle must be real but recoverable.
- **Matched alternatives** (two routes designed to be comparable on usefulness, effort, visibility, and reversibility except for the property being studied): these are needed particularly for risk and familiarity comparisons.
- **Experimental condition** (a deliberately varied version of otherwise equivalent task material): for example, explicit versus ambiguous explanation of why a feature is relevant.
- **Primary mapping** (the facet for which a measurement window was deliberately designed): it is a hypothesis, not a claim that the resulting behavior is exclusive to that facet.
- **Secondary mapping** (another facet that could plausibly influence the same episode): it records competing explanations that must be measured and modeled.
- **Opportunity-normalized measure** (a behavioral count divided by the number of times that behavior could reasonably occur): this prevents interfaces with more buttons or branches from mechanically producing larger counts.
- **Domain skin** (surface content placed over the same controlled interaction structure): it allows the same task logic to appear as shopping, travel, education, administration, or another realistic activity.

## 3. Decision: are the original elicitation requirements complete?

No. The original five requirements captured the central situation for each facet, but they omitted several conditions needed to interpret behavior, separate overlapping facets, and compare humans with LLMs. The expanded requirements below are complete enough for candidate generation. They may still be revised after prototyping and piloting.

### 3.1 Facet-specific coverage requirements

#### E1. Computer self-efficacy

The portfolio must include:

1. an unfamiliar but learnable computing action;
2. a genuine, standardized, and recoverable difficulty;
3. at least two viable recovery strategies, plus help and abandonment;
4. a known or familiar fallback route where possible;
5. observable recovery, strategy switching, persistence, help, and terminal outcome; and
6. a minimally disruptive way to capture self-attribution versus technology-attribution after difficulty.

The difficulty must not merely test skill. The design must distinguish encountering an error from coping with it.

#### E2. Motivation for technology use

The portfolio must include:

1. a clear primary task goal;
2. visible optional features that are genuinely unnecessary for completion;
3. a task-relevant activity whose purpose can be presented explicitly or ambiguously in matched conditions;
4. at least one safe opportunity to continue exploring after the required goal is achieved; and
5. rationale evidence capable of distinguishing “needed for my goal” from “wanted to explore or learn the technology.”

Optional features must not accidentally provide a hidden completion advantage, and exploration must not be forced by the instructions.

#### E3. Process-oriented versus tinkering learning

The portfolio must include:

1. accessible process guidance such as a tutorial, worked example, or step list;
2. an equally viable direct-manipulation route;
3. controls that are safe, reversible, and give immediate visible feedback;
4. opportunities for initial guidance use, follow-up information requests, on/off probes, repeated probes, and reflective pauses; and
5. a novel feature whose operation can reasonably be learned within the task.

The interface must not make guidance mandatory or make tinkering the only possible route.

#### E4. Comprehensive versus selective information processing

The portfolio must include:

1. a finite, pre-coded set of relevant information units;
2. several plausible options or sibling branches visible before commitment;
3. controlled ordering and salience of those options;
4. an identifiable first commitment action;
5. the ability to compare, revisit, or backtrack; and
6. logging that distinguishes information being available, visible, opened, and revisited.

A page view or dwell time alone cannot be treated as evidence that information was read or integrated.

#### E5. Risk-averse versus risk-tolerant technology use

The portfolio must include:

1. a technology-related choice involving unfamiliarity or uncertainty;
2. a familiar/predictable alternative;
3. matched expected usefulness, effort, visibility, and reversibility across the alternatives;
4. optional access to consequence, permission, privacy, cost, preview, or undo information before action;
5. meaningful but simulated and ethically harmless consequences; and
6. a pre-task familiarity measure for the relevant feature types.

The study must manipulate or pre-rate uncertainty rather than infer risk tolerance from any click on a new feature.

### 3.2 Portfolio-wide coverage requirements

#### E6. Repeated opportunities

Provide at least two independent measurement windows for every facet, preferably in different task archetypes. A single event cannot establish a stable facet–behavior relationship.

#### E7. Multiple web-interaction families

Cover more than one kind of web use—for example, information selection, configuration, and recovery—so that results are not merely properties of one interface pattern.

#### E8. Multiple reasonable paths

Every measurement window must allow at least two defensible responses. If one path is plainly correct and all others are mistakes, it measures discoverability or skill more than a behavioral tendency.

#### E9. Controlled contrasts

Use matched experimental conditions when the mechanism requires one: explicit versus ambiguous purpose, familiar versus unfamiliar route, guidance versus direct manipulation, or low versus controlled uncertainty.

#### E10. Observable exposure and denominators

Record whether each participant actually had an opportunity to act. Indicator calculations must use opportunity denominators rather than raw counts wherever exposure differs.

#### E11. Calibrated difficulty

Include easy baseline segments, moderately difficult diagnostic segments, and recoverable obstacles. Pilot results must avoid floor effects (almost nobody exhibits the behavior) and ceiling effects (almost everybody exhibits it).

#### E12. Action, sequence, outcome, and rationale channels

Across the portfolio, collect observable actions, their order, task outcomes, and limited post-event explanations. Not every task must use every channel, but each proposed construct should have more than one evidential channel where feasible.

#### E13. Human–LLM equivalence

Humans and LLM agents must receive the same task goal, initial state, visible content, available controls, feedback, and stopping rules. Human motor timing and LLM computation time will not be treated as equivalent.

#### E14. Standardization and reproducibility

Prefer a controlled prototype or frozen local copy over a changing public website. All task states, content, errors, option ordering, and consequences must be reproducible.

#### E15. Limited prerequisite knowledge

Tasks should rely on common web skills or provide all needed domain information. Prior experience and relevant feature familiarity must still be measured.

#### E16. Non-redundancy and transfer

The final portfolio should contain the smallest set that covers the requirements while retaining at least some structurally different tasks. Repeated domain skins of the same archetype are useful for replication but do not add structural coverage by themselves.

#### E17. Order and learning control

Repeated exposure must not reveal later solutions or turn an unfamiliar route into a familiar one without being recorded. Task order, condition order, and reuse of interface features must be counterbalanced or separated.

#### E18. Ethical and practical safety

No task should create real purchases, disclose real personal data, alter real accounts, or impose unrecoverable consequences. Consequences must be simulated while remaining understandable and behaviorally meaningful.

## 4. Basis for admitting a candidate task

A task enters this catalogue only if it passes all of the following candidate-stage gates:

1. It represents a common or credible web-usability goal.
2. It can contain at least one measurement window grounded in a GenderMag mechanism.
3. It permits multiple reasonable actions or routes.
4. Its relevant actions and interface states can be instrumented.
5. It can be standardized for humans and LLMs.
6. It can be completed without real-world harm or specialist knowledge.
7. Its main confounds can be named and, at least in principle, controlled.

Admission to the catalogue does not imply selection for the final portfolio. Later selection should be based on coverage, discriminating value, realism, observability, feasibility, and non-redundancy.

## 5. Candidate-generation method

Candidates were generated by crossing six broad **goal families** (classes of user goals) with the five facet-specific elicitation patterns:

1. find, compare, and decide;
2. enter information and transact;
3. configure, create, and automate;
4. manage settings, permissions, and access;
5. diagnose, recover, and seek help; and
6. organize and learn.

Only structurally distinct candidates are listed. Changing products to hotels, or courses to insurance plans, is recorded as a domain version rather than a new task unless it changes the uncertainty, consequences, information structure, or required actions.

## 6. Complete candidate-task catalogue

The mappings below are provisional design hypotheses. They indicate what each task could elicit; they do not establish valid indicators before human piloting.

### C01. Browse–filter–compare–select

- **Credible goal:** Find and choose an option satisfying a short set of requirements.
- **Possible domain versions:** Products, accommodation, courses, insurance policies, utilities, software plans, or service providers.
- **Starting state:** A results page with multiple items, basic sort controls, a conventional filter, a less familiar advanced filter, comparison support, and optional exploratory features.
- **Completion state:** One qualifying option is selected and the participant can explain or verify why it meets the requirements.
- **Required subgoals:** Interpret criteria; narrow or inspect options; acquire relevant information; commit to one option.
- **Measurement windows:** Review before first filter or item commitment; conventional versus unfamiliar filtering; optional comparison or recommendation tool; recovery from a deliberately unhelpful first branch.
- **Experimental conditions:** Counterbalance option order; match familiar and unfamiliar filters on utility; optionally vary whether the advanced feature's purpose is explicit.
- **Observable events:** Queries, filters, item opens, information-unit exposure, comparison actions, option order, commitment, backtracking, help, and completion.
- **Candidate indicators enabled:** Pre-commitment coverage, breadth-before-depth, first-option commitment, comparison/recombination, backtracking, unfamiliar-feature attempt, detour avoidance, and action failure.
- **Facet mapping:** Primary—information processing; secondary—risk, motivation, learning, and self-efficacy.
- **Main confounds:** Product preference, prior domain knowledge, option salience, reading speed, and search expertise.
- **Design note:** Use synthetic options with objectively checkable eligibility so that preference does not dominate.

### C02. Evidence search and source synthesis

- **Credible goal:** Answer a practical question using several short sources available within a controlled web search system.
- **Possible domain versions:** Choosing a policy, identifying eligibility rules, comparing technical recommendations, or planning an activity.
- **Starting state:** A search page returning a controlled set of relevant, partially relevant, and misleading-but-plausible results.
- **Completion state:** A short answer supported by the required evidence units.
- **Required subgoals:** Formulate or choose a query; inspect sources; reconcile relevant facts; submit an answer.
- **Measurement windows:** Search-result breadth before opening deeply; first-result branch entry and early commitment; source comparison; revision after contradictory information; optional use of search tips.
- **Experimental conditions:** Counterbalance result order and surface salience; hold source length and authority constant where possible.
- **Observable events:** Queries, result exposures, source opens, scrolling, tabs or pins, revisits, evidence selections, answer revisions, and help use.
- **Candidate indicators enabled:** Breadth-before-depth, information coverage, information–action bursts, first-option branch entry and early commitment, comparison/recombination, backtracking, and explicit-guidance use.
- **Facet mapping:** Primary—information processing; secondary—learning, self-efficacy, and risk.
- **Main confounds:** Literacy, topical knowledge, trust in sources, reading speed, and memory.
- **Design note:** Keep sources short and make the correct answer depend on integration rather than one hidden fact.

### C03. Plan or subscription selection under controlled uncertainty

- **Credible goal:** Select the plan that meets stated usage and budget requirements.
- **Possible domain versions:** Mobile plans, cloud storage, software subscriptions, memberships, delivery plans, or simulated insurance.
- **Starting state:** A plan table with several relevant attributes, expandable limitations, one familiar route, and one unfamiliar recommendation or calculator route.
- **Completion state:** A plan is selected with no real purchase.
- **Required subgoals:** Determine likely usage; inspect limitations; compare total consequences; commit.
- **Measurement windows:** Optional consequence checking; familiar table versus unfamiliar calculator; ambiguous versus explicit explanation of the calculator; reconsideration after a revealed constraint.
- **Experimental conditions:** Match both routes on expected utility and effort; vary uncertainty explanation without changing actual payoff.
- **Observable events:** Attribute exposure, expansions, calculator use, previews, plan switches, commitment, reversals, and rationale codes.
- **Candidate indicators enabled:** Consequence checking, familiar-path preference, uncertain-feature attempts, purpose-dependent engagement, coverage, and backtracking.
- **Facet mapping:** Primary—risk and information processing; secondary—motivation, learning, and self-efficacy.
- **Main confounds:** Numeracy, financial attitudes, brand familiarity, and perceived real-world stakes.
- **Design note:** Use fictional services and explicitly simulated costs.

### C04. Multi-step form or application

- **Credible goal:** Complete and submit a multi-page application from information supplied in the task brief.
- **Possible domain versions:** Event registration, permit application, university request, benefit eligibility, job application, or service signup.
- **Starting state:** An empty form with sections, optional guidance, save-and-resume, validation, and one unfamiliar autofill or import feature.
- **Completion state:** A valid simulated submission.
- **Required subgoals:** Interpret requested information; enter supplied data; resolve validation; review; submit.
- **Measurement windows:** Guidance versus direct entry; familiar manual entry versus unfamiliar import; standardized validation failure; optional non-required profile customization.
- **Experimental conditions:** Hold data-entry volume equal across routes; vary purpose clarity for the import feature; standardize the validation message.
- **Observable events:** Field order, help opens, import attempts, edits, validation failures, recovery actions, section revisits, review behavior, and submission.
- **Candidate indicators enabled:** Explicit guidance before first attempt, familiar-feature fallback, alternative-strategy breadth, persistence terminal response, self/system attribution, information coverage, and action failure.
- **Facet mapping:** Primary—self-efficacy and learning; secondary—risk and information processing.
- **Main confounds:** Typing ability, accessibility needs, form familiarity, and supplied-information complexity.
- **Design note:** Provide fictional participant data to avoid privacy concerns and knowledge differences.

### C05. Appointment scheduling and rescheduling

- **Credible goal:** Book an appointment satisfying date, location, and service constraints, then accommodate a controlled conflict.
- **Possible domain versions:** Healthcare, advising, equipment booking, repair service, or public appointment.
- **Starting state:** A calendar/list interface with filters, waitlist, help, and alternative locations.
- **Completion state:** A qualifying appointment is reserved in simulation and, if required, successfully changed.
- **Required subgoals:** Find availability; evaluate constraints; select; respond to the conflict; confirm.
- **Measurement windows:** Calendar versus list exploration; unfamiliar waitlist feature; information review before booking; recovery after the chosen slot becomes unavailable.
- **Experimental conditions:** Match waitlist and alternate-location routes on expected success; vary consequence clarity and reversibility information.
- **Observable events:** Date/location views, filters, slot opens, waitlist information, booking attempts, conflict response, help, backtracking, and completion.
- **Candidate indicators enabled:** Coverage, familiar-path preference, consequence checking, alternative-strategy breadth, persistence, help, and action failure.
- **Facet mapping:** Primary—risk and self-efficacy; secondary—information processing and learning.
- **Main confounds:** Calendar literacy, urgency preferences, real healthcare anxiety, and date arithmetic.
- **Design note:** Use a neutral fictional service to reduce emotionally loaded risk.

### C06. Simulated checkout with delivery and discount choices

- **Credible goal:** Complete a purchase simulation within a given total-cost and delivery constraint.
- **Possible domain versions:** Retail checkout, ticketing, meal delivery, or equipment rental.
- **Starting state:** A prepared cart with delivery choices, optional account creation, a promotional tool, expandable costs, and a recoverable payment validation problem.
- **Completion state:** A confirmation page clearly marked as simulated.
- **Required subgoals:** Review cart; choose delivery; resolve costs or promotion; enter supplied payment data; recover from validation; confirm.
- **Measurement windows:** Optional promotion exploration; cost/consequence checking; guest checkout versus unfamiliar accelerated route; payment-error recovery.
- **Experimental conditions:** Equalize total value of route alternatives; ensure no real charge; vary explicitness of optional-tool purpose.
- **Observable events:** Cost expansions, route choice, optional-feature use, field actions, errors, recovery strategies, review, and confirmation.
- **Candidate indicators enabled:** Goal-extraneous exploration, detour avoidance, consequence checking, unfamiliar-route attempt, alternative strategies, and self/system attribution.
- **Facet mapping:** Primary—motivation, risk, and self-efficacy; secondary—learning and information processing.
- **Main confounds:** Shopping habits, sensitivity to money, promotion-seeking, and checkout familiarity.
- **Design note:** The monetary framing may increase realism but also introduce general financial risk; analyze cautiously or use low-stakes fictional credits.

### C07. Return, refund, or exchange initiation

- **Credible goal:** Resolve a supplied order problem using the most suitable remedy.
- **Possible domain versions:** Product return, service cancellation, ticket change, or warranty claim.
- **Starting state:** An order-details page with return, exchange, support, and policy information.
- **Completion state:** The correct simulated remedy is initiated and its consequences understood.
- **Required subgoals:** Locate the relevant order; interpret eligibility; choose a remedy; complete the request.
- **Measurement windows:** Policy coverage before commitment; familiar support route versus unfamiliar self-service route; ambiguous eligibility; recovery from an ineligible first selection.
- **Experimental conditions:** Match support and self-service routes on likely outcome and stated effort; counterbalance remedy order.
- **Observable events:** Policy opens, option inspections, support/help, remedy selections, reversals, error recovery, and completion.
- **Candidate indicators enabled:** Pre-commitment coverage, first-option commitment, backtracking, familiar-feature fallback, ambiguity-confirmation request, and action failure.
- **Facet mapping:** Primary—information processing and self-efficacy; secondary—risk and learning.
- **Main confounds:** Consumer experience, perceived fairness, loss sensitivity, and policy comprehension.
- **Design note:** State the fictional order facts explicitly and keep policy language short.

### C08. Course or event enrollment with an optional exploratory activity

- **Credible goal:** Enroll in a suitable course or event and complete the preparation needed for participation.
- **Possible domain versions:** Online course, workshop, employee training, conference session, or software onboarding event.
- **Starting state:** An overview page containing required enrollment, an activity with either explicit or ambiguous purpose, optional feature exploration, and instructions.
- **Completion state:** Enrollment and required preparation are complete.
- **Required subgoals:** Understand requirements; enter the relevant activity; complete enrollment; optionally explore further.
- **Measurement windows:** Entry into the purpose-manipulated activity; optional technology exploration; guidance use; behavior after primary completion.
- **Experimental conditions:** Randomize explicit versus ambiguous purpose while keeping activity content identical.
- **Observable events:** Activity entry, dwell and actions within it, skips, optional branches, guidance opens, completion, and immediate rationale.
- **Candidate indicators enabled:** Purpose-dependent engagement, detour avoidance, goal-extraneous exploration, post-completion exploration, and guidance use.
- **Facet mapping:** Primary—motivation × risk; secondary—learning and information processing.
- **Main confounds:** Interest in the course topic, compliance with researcher expectations, available time, and perceived requirement strength.
- **Design note:** This is the closest ordinary-web transfer of the strongest direct GenderMag motivation/risk evidence.

### C09. Analytics dashboard or report configuration

- **Credible goal:** Build a view that answers a supplied question and save or export it.
- **Possible domain versions:** Personal finance, fitness, energy use, sales, website analytics, or project status.
- **Starting state:** A default dashboard with documentation, templates, direct controls, advanced filters, and optional visualizations.
- **Completion state:** A report containing the required data, scope, and format.
- **Required subgoals:** Identify relevant measures; configure scope; choose representation; verify; save.
- **Measurement windows:** Template/guidance versus direct configuration; safe reversible visualization probes; optional advanced features; recoverable misconfiguration.
- **Experimental conditions:** Match template and manual routes on steps and output quality; standardize the misconfiguration.
- **Observable events:** Documentation, follow-up questions if present, control toggles, probes, pauses, edits, optional features, undo, recovery, and save.
- **Candidate indicators enabled:** Follow-up query rate, guidance-before-attempt, on/off probes, tinkering episodes, exploratory/repeated probes, goal-extraneous exploration, and alternative-strategy breadth.
- **Facet mapping:** Primary—learning; secondary—motivation, self-efficacy, information processing, and risk.
- **Main confounds:** Data literacy, chart familiarity, visual preference, and prior dashboard experience.
- **Design note:** Use simple supplied data and a clearly checkable target report.

### C10. Visual page or content builder

- **Credible goal:** Create or modify a page so that it satisfies a short design brief.
- **Possible domain versions:** Website editor, newsletter builder, slide-like web editor, profile page, or survey builder.
- **Starting state:** A partially completed artifact with direct manipulation, a step guide, unfamiliar advanced component, undo, preview, and optional decorative tools.
- **Completion state:** The artifact contains all required elements and is previewed or saved.
- **Required subgoals:** Add or edit content; arrange components; configure one behavior; verify output.
- **Measurement windows:** Tutorial versus experimentation; reversible toggles; optional decorative exploration; unfamiliar component versus familiar manual construction; recovery after a visible layout problem.
- **Experimental conditions:** Equalize final output quality and approximate effort across advanced and manual routes.
- **Observable events:** Guide use, component selection, toggles, repeated probes, pauses, previews, undo, optional additions, recovery, and completion.
- **Candidate indicators enabled:** Tinkering family, explicit guidance, unfamiliar-feature adoption, goal-extraneous exploration, alternative strategies, and persistence.
- **Facet mapping:** Primary—learning and motivation; secondary—self-efficacy and risk.
- **Main confounds:** Design skill, aesthetic preference, drag-and-drop ability, and creativity.
- **Design note:** Score required structural elements, not aesthetic quality.

### C11. Rule or automation builder

- **Credible goal:** Configure an automated rule that handles a supplied recurring situation.
- **Possible domain versions:** Email filter, task automation, notification rule, calendar rule, or smart-home simulation.
- **Starting state:** A rule builder with a template, manual construction, examples, test mode, undo, and an advanced recommendation feature.
- **Completion state:** The rule passes a deterministic test set.
- **Required subgoals:** Understand trigger and action; construct or adapt rule; test; diagnose failure; save.
- **Measurement windows:** Template/guidance versus direct building; exploratory tests; standardized failed test; unfamiliar recommendation; consequence preview before activation.
- **Experimental conditions:** Match template and manual route outcomes; vary visibility or purpose explanation without making either route dominant.
- **Observable events:** Help/examples, rule components, test runs, revisions, probes, follow-up queries, preview, activation, errors, and recovery.
- **Candidate indicators enabled:** Guidance use, follow-up queries, tinkering episodes, strategy breadth, persistence, consequence checking, and unfamiliar-feature adoption.
- **Facet mapping:** Primary—learning and self-efficacy; secondary—risk, information processing, and motivation.
- **Main confounds:** Logical reasoning, programming experience, and familiarity with rule syntax.
- **Design note:** Use a visual no-code rule and provide all terminology in the interface.

### C12. Data import and field mapping

- **Credible goal:** Import a supplied dataset and correctly map its fields into a web application.
- **Possible domain versions:** Contacts, inventory, survey responses, calendar events, or project records.
- **Starting state:** An import screen offering manual entry, a guided wizard, an automatic mapper, preview, and undo.
- **Completion state:** Records are imported with all required fields correctly mapped.
- **Required subgoals:** Choose route; inspect data; map ambiguous fields; preview; resolve an error; commit.
- **Measurement windows:** Familiar manual route versus unfamiliar automatic route; information review before mapping; recoverable mismatch; consequence checking before commit.
- **Experimental conditions:** Match routes on expected accuracy and approximate effort; standardize one ambiguous field and one recoverable error.
- **Observable events:** Route choice, wizard/help, mapping order, preview, automatic suggestions, corrections, retries, rollback, and completion.
- **Candidate indicators enabled:** Familiar-path preference, uncertain-feature attempt, coverage, first-option commitment, alternative-strategy breadth, persistence, and consequence checking.
- **Facet mapping:** Primary—risk, self-efficacy, and information processing; secondary—learning and motivation.
- **Main confounds:** Spreadsheet/data experience, terminology knowledge, and perceived data loss.
- **Design note:** Use synthetic data and reversible sandbox imports.

### C13. AI-assisted drafting or analysis

- **Credible goal:** Produce a specified artifact using an embedded AI assistant and conventional controls.
- **Possible domain versions:** Drafting an email, summarizing supplied documents, creating a plan, classifying records, or editing content.
- **Starting state:** A workspace with direct editing, initial AI prompting, follow-up prompting, examples, undo, and optional advanced AI functions.
- **Completion state:** The artifact meets an objective checklist.
- **Required subgoals:** Inspect inputs; choose how to begin; request or create content; evaluate; revise; finalize.
- **Measurement windows:** Guidance versus direct use; initial and follow-up queries; optional AI exploration; accepting versus checking uncertain output; recovery from a deliberately incomplete answer.
- **Experimental conditions:** Fix model outputs or use scripted responses for human–LLM comparability; counterbalance initial suggestion quality.
- **Observable events:** Prompt types, follow-ups, document inspection, manual edits, suggestion acceptance, verification, optional features, undo, and completion.
- **Candidate indicators enabled:** Follow-up query rate, guidance-before-attempt, information coverage, consequence or verification checking, goal-extraneous exploration, and alternative strategies.
- **Facet mapping:** Primary—learning; secondary—information processing, risk, motivation, and self-efficacy.
- **Main confounds:** AI familiarity, prompt skill, trust, writing ability, and variable model output.
- **Design note:** A scripted assistant is methodologically cleaner than a live stochastic model when studying humans.

### C14. Privacy and data-retention settings

- **Credible goal:** Configure an account to satisfy a supplied privacy policy while retaining specified functionality.
- **Possible domain versions:** Social platform, health portal, productivity suite, smart-device dashboard, or cloud service.
- **Starting state:** A settings hub with conventional toggles, an unfamiliar privacy assistant, consequence explanations, preview, and reversible changes.
- **Completion state:** Settings meet the stated policy and are saved.
- **Required subgoals:** Locate controls; inspect consequences; choose settings; verify; apply.
- **Measurement windows:** Familiar manual settings versus unfamiliar assistant; optional consequence information; several information units before commitment; recovery from an over-restrictive configuration.
- **Experimental conditions:** Match routes on final privacy level, effort, and reversibility; vary uncertainty or explanation clarity.
- **Observable events:** Setting navigation, explanation opens, toggles, assistant attempts, previews, revisions, help, and apply.
- **Candidate indicators enabled:** Familiar-path preference, uncertain-feature attempts, pre-action consequence checking, ambiguity-confirmation, coverage, tinkering probes, and backtracking.
- **Facet mapping:** Primary—risk and information processing; secondary—learning and self-efficacy.
- **Main confounds:** General privacy concern, institutional trust, familiarity with privacy controls, and moral preference.
- **Design note:** Supply the target privacy policy so success does not depend on participants' personal privacy preferences; measure personal concern separately.

### C15. Security setup or account-protection configuration

- **Credible goal:** Configure an account to meet supplied security and recovery requirements.
- **Possible domain versions:** Multi-factor authentication, recovery options, session management, or passkey setup.
- **Starting state:** A security page with a familiar method, unfamiliar newer method, setup guide, consequence details, backup codes, and reversible sandbox state.
- **Completion state:** The simulated account satisfies the stated security requirements and retains recovery access.
- **Required subgoals:** Compare methods; select; follow or discover setup; handle a standardized setup issue; verify recovery.
- **Measurement windows:** Familiar versus unfamiliar method under matched utility; guidance use; consequence checking; recovery after a setup failure.
- **Experimental conditions:** Avoid claiming one real method is objectively equivalent; use fictional methods with experimentally controlled properties.
- **Observable events:** Method information, route selection, guide/help, attempts, error recovery, backup inspection, verification, and completion.
- **Candidate indicators enabled:** Familiar-path preference, consequence checking, guidance use, persistence, alternative-strategy breadth, and self/system attribution.
- **Facet mapping:** Primary—risk and self-efficacy; secondary—learning and information processing.
- **Main confounds:** Cybersecurity knowledge, prior victimization, general risk perception, and device familiarity.
- **Design note:** Do not ask participants to alter a real account or disclose credentials.

### C16. Sharing and collaboration permissions

- **Credible goal:** Share a document or workspace with specified people while meeting access restrictions.
- **Possible domain versions:** Cloud document, photo album, project workspace, calendar, or dataset.
- **Starting state:** An item with simple sharing, advanced permissions, access preview, help, and undo.
- **Completion state:** Every fictional collaborator has the correct permission and no unintended access exists.
- **Required subgoals:** Identify recipients; choose permission levels; inspect consequences; apply; verify.
- **Measurement windows:** Familiar simple-share route versus unfamiliar advanced route; consequence preview; information review; recovery from a deliberately conflicting permission.
- **Experimental conditions:** Match both routes on achievable outcome; control recipient ordering and terminology.
- **Observable events:** Permission information, route selection, previews, recipient changes, advanced-feature attempts, errors, undo, help, and completion.
- **Candidate indicators enabled:** Consequence checking, familiar-feature fallback, uncertain-action attempts, coverage, alternative-strategy breadth, and action failure.
- **Facet mapping:** Primary—risk; secondary—information processing, self-efficacy, and learning.
- **Main confounds:** Collaboration-platform experience, privacy concern, organizational norms, and terminology comprehension.
- **Design note:** Use fictional people and files with no real disclosure.

### C17. Third-party integration authorization

- **Credible goal:** Connect a fictional external application while granting only the permissions needed for a supplied purpose.
- **Possible domain versions:** Calendar integration, cloud import, analytics connector, payment sandbox, or productivity add-on.
- **Starting state:** An integration page with purpose information, a permission list, customizable access, a conventional manual alternative, and cancellation.
- **Completion state:** The required data transfer is enabled with appropriate permissions, or the task is correctly completed by the manual route.
- **Required subgoals:** Understand purpose; inspect permissions; compare routes; authorize or choose the alternative; verify.
- **Measurement windows:** Purpose explicitness; optional permission details; unfamiliar integration versus familiar manual route; commitment at authorization.
- **Experimental conditions:** Match utility and effort as closely as possible; manipulate uncertainty or purpose wording while holding permissions constant.
- **Observable events:** Permission exposure, expansions, route choice, customization, authorization, cancellation, help, and rationale.
- **Candidate indicators enabled:** Purpose-dependent engagement, consequence checking, familiar-path preference, uncertain-action attempt, coverage, and ambiguity confirmation.
- **Facet mapping:** Primary—risk × motivation; secondary—information processing and self-efficacy.
- **Main confounds:** General privacy concern, trust in the named provider, prior integration experience, and security literacy.
- **Design note:** Use fictional brands to control trust and avoid real authorization.

### C18. Notification and preference configuration

- **Credible goal:** Configure notifications to satisfy a supplied communication brief without unwanted interruptions.
- **Possible domain versions:** Project app, healthcare portal, courseware, retail account, or collaboration tool.
- **Starting state:** A preference page with presets, manual controls, advanced scheduling, previews, and optional personalization.
- **Completion state:** The final configuration matches an objective checklist.
- **Required subgoals:** Interpret categories; select route; configure; preview; save.
- **Measurement windows:** Preset versus unfamiliar rule; breadth of information review; reversible toggling; optional personalization; post-completion exploration.
- **Experimental conditions:** Match preset and manual outcomes; counterbalance category order; make optional features genuinely unnecessary.
- **Observable events:** Information sections, toggles, on/off probes, presets, advanced scheduling, preview, optional features, revisions, and save.
- **Candidate indicators enabled:** Tinkering episodes, pre-commitment coverage, familiar-path preference, goal-extraneous exploration, and post-completion exploration.
- **Facet mapping:** Primary—learning and motivation; secondary—information processing and risk.
- **Main confounds:** Personal notification preferences, current app habits, and sensitivity to interruptions.
- **Design note:** Give participants an explicit fictional preference brief rather than asking for personal settings.

### C19. Recoverable upload or processing failure

- **Credible goal:** Upload or process a supplied file and obtain the required result despite a standardized failure.
- **Possible domain versions:** Document conversion, image upload, dataset submission, résumé upload, or media processing.
- **Starting state:** An upload page with format requirements, help, converter, manual correction guidance, and a supplied incompatible file.
- **Completion state:** The compatible file is successfully processed.
- **Required subgoals:** Attempt upload; interpret feedback; choose a recovery strategy; correct or convert; retry.
- **Measurement windows:** Difficulty begins at the standardized error; familiar manual correction versus unfamiliar converter; help; strategy switching; attribution recall.
- **Experimental conditions:** Ensure at least two viable recovery routes with comparable effort; keep the error message and file identical.
- **Observable events:** Requirement views, upload attempts, error exposure, converter attempt, manual actions, help, retries, strategy classes, recovery, abandonment, and rationale.
- **Candidate indicators enabled:** Alternative-strategy breadth, persistence to terminal response, familiar-feature fallback, unfamiliar-feature adoption, help, self/system attribution, and action failure.
- **Facet mapping:** Primary—self-efficacy; secondary—learning, risk, and information processing.
- **Main confounds:** File-management skill, format knowledge, device familiarity, and error-message clarity.
- **Design note:** This provides the cleanest general-web difficulty episode if recovery actions can be fully instrumented.

### C20. Help-center or support-path resolution

- **Credible goal:** Resolve a supplied software problem using embedded help resources and available direct actions.
- **Possible domain versions:** Billing setting, missing feature, sync problem, account preference, or content recovery.
- **Starting state:** A problem state with searchable help, step-by-step article, conversational support, direct settings, and optional community content.
- **Completion state:** The problem is resolved in the interface, not merely described.
- **Required subgoals:** Diagnose; choose information or direct action; apply a solution; verify.
- **Measurement windows:** Guidance versus direct experimentation; initial versus follow-up help queries; source breadth; recovery after one plausible but unsuitable article.
- **Experimental conditions:** Control answer quality, search ordering, and whether the first promising result is correct.
- **Observable events:** Queries, follow-ups, article opens, information exposure, direct attempts, backtracking, help escalation, recovery, and completion.
- **Candidate indicators enabled:** Follow-up query rate, explicit-guidance use, coverage, first-option commitment, backtracking, alternative strategies, and action failure.
- **Facet mapping:** Primary—learning and information processing; secondary—self-efficacy and risk.
- **Main confounds:** Search skill, reading comprehension, prior product knowledge, and article quality.
- **Design note:** Script the help corpus and support responses so every run receives equivalent information.

### C21. Account-access recovery

- **Credible goal:** Regain access to a fictional account using supplied identity and recovery information.
- **Possible domain versions:** Password reset, lost second factor, expired session, or username recovery.
- **Starting state:** A failed login state with several recovery routes, consequence explanations, help, and one route that becomes unavailable.
- **Completion state:** Access to the sandbox account is restored.
- **Required subgoals:** Diagnose access issue; choose recovery route; handle an unavailable route; verify access.
- **Measurement windows:** Familiar versus unfamiliar recovery method; consequence checking; standardized obstacle; alternative strategies; help or abandonment.
- **Experimental conditions:** Match viable routes on stated effort and success; use only fictional credentials and identity data.
- **Observable events:** Route inspections, information opens, attempts, errors, switches, help, recovery, abandonment, and rationale.
- **Candidate indicators enabled:** Familiar fallback, consequence checking, strategy breadth, persistence, ambiguity confirmation, attribution, and action failure.
- **Facet mapping:** Primary—self-efficacy and risk; secondary—learning and information processing.
- **Main confounds:** Security expertise, prior account-loss experience, memory habits, and perceived sensitivity.
- **Design note:** Emotion and general security risk may be unusually strong; this may be better as a later transfer task than an initial validation task.

### C22. Version conflict or collaborative-change recovery

- **Credible goal:** Reconcile a controlled editing conflict without losing specified content.
- **Possible domain versions:** Document versions, code-free page editor, project record, shared notes, or cloud file conflict.
- **Starting state:** A conflict screen showing local and remote versions, comparison support, guidance, preview, and rollback.
- **Completion state:** A merged or correctly chosen version contains all required content.
- **Required subgoals:** Understand conflict; inspect versions; choose or merge; verify; commit.
- **Measurement windows:** Information coverage before commitment; familiar restore route versus unfamiliar merge tool; consequence checking; recovery after a deliberately incomplete merge.
- **Experimental conditions:** Match route outcomes and make rollback available; counterbalance version presentation.
- **Observable events:** Version opens, comparisons, merge-tool attempts, previews, choices, rollback, corrections, help, and completion.
- **Candidate indicators enabled:** Coverage, comparison/recombination, first-option commitment, familiar-path preference, consequence checking, alternative strategies, and persistence.
- **Facet mapping:** Primary—information processing, risk, and self-efficacy; secondary—learning.
- **Main confounds:** Version-control knowledge, loss aversion, document comprehension, and visual comparison ability.
- **Design note:** Use a short artifact with objectively checkable required content.

### C23. Cloud-file or content organization

- **Credible goal:** Organize supplied items so they satisfy a retrieval and sharing brief.
- **Possible domain versions:** Cloud files, bookmarks, photos, knowledge-base articles, contacts, or project resources.
- **Starting state:** An unorganized collection with folders, tags, search, bulk actions, automatic organization, preview, and undo.
- **Completion state:** Every required item is retrievable through the specified structure.
- **Required subgoals:** Inspect items; choose an organization strategy; apply it; verify retrieval.
- **Measurement windows:** Familiar folders versus unfamiliar tags/automatic organization; optional technology exploration; reversible probes; recovery from a misclassification.
- **Experimental conditions:** Match strategies on attainable success and approximate effort; provide a fixed item set.
- **Observable events:** Item exposure, folder/tag actions, automation attempts, previews, probes, undo, corrections, optional features, and completion.
- **Candidate indicators enabled:** Familiar-path preference, unfamiliar-feature adoption, tinkering episodes, goal-extraneous exploration, strategy breadth, and information coverage.
- **Facet mapping:** Primary—learning and motivation; secondary—risk, self-efficacy, and information processing.
- **Main confounds:** Personal organization preference, prior platform use, categorization ability, and spatial memory.
- **Design note:** Define success from retrieval requirements rather than imposing one universally correct taxonomy.

### C24. Interactive onboarding or feature-learning task

- **Credible goal:** Learn enough of an unfamiliar web tool to complete a short production task.
- **Possible domain versions:** Diagramming, project management, data visualization, form building, or scheduling.
- **Starting state:** A novel but simple tool with optional tour, searchable documentation, examples, direct manipulation, undo, and safe sandbox content.
- **Completion state:** A specified artifact or configuration is produced successfully.
- **Required subgoals:** Choose how to learn; discover controls; apply them; correct mistakes; complete the artifact.
- **Measurement windows:** Tour/guidance before first attempt; direct tinkering; follow-up questions; reversible probes; response to first recoverable error; post-completion exploration.
- **Experimental conditions:** The tour must be optional and the direct route viable; standardize tool novelty through pre-screening and a fictional interface.
- **Observable events:** Tour use, documentation, queries, probes, pauses, attempts, errors, strategy switches, optional exploration, and completion.
- **Candidate indicators enabled:** Guidance-before-attempt, follow-up query rate, full tinkering family, alternative-strategy breadth, persistence, unfamiliar-feature adoption, and post-completion exploration.
- **Facet mapping:** Primary—learning; secondary—self-efficacy, motivation, risk, and information processing.
- **Main confounds:** General software experience, interface resemblance to known tools, curiosity, and demand characteristics.
- **Design note:** This task has exceptionally broad coverage but weak facet separation unless its episodes are carefully isolated.

## 7. Candidate coverage matrix

The matrix records where an archetype can deliberately provide a primary measurement window. A secondary influence is not counted as coverage here.

| Candidate | CSE | Motivation | Learning | Information processing | Risk | Main web-use family |
|---|---:|---:|---:|---:|---:|---|
| C01 Browse–filter–compare |  |  |  | ✓ |  | Find/decide |
| C02 Evidence search |  |  |  | ✓ |  | Find/decide |
| C03 Plan selection |  |  |  | ✓ | ✓ | Find/decide |
| C04 Multi-step form | ✓ |  | ✓ |  |  | Enter/transact |
| C05 Scheduling | ✓ |  |  |  | ✓ | Enter/transact |
| C06 Simulated checkout | ✓ | ✓ |  |  | ✓ | Enter/transact |
| C07 Return/refund | ✓ |  |  | ✓ |  | Enter/transact/recover |
| C08 Course/event enrollment |  | ✓ |  |  | ✓ | Enter/learn |
| C09 Dashboard/report |  |  | ✓ |  |  | Configure/create |
| C10 Visual builder |  | ✓ | ✓ |  |  | Configure/create |
| C11 Automation builder | ✓ |  | ✓ |  |  | Configure/create |
| C12 Data import/mapping | ✓ |  |  | ✓ | ✓ | Configure/recover |
| C13 AI-assisted work |  |  | ✓ |  |  | Configure/create |
| C14 Privacy settings |  |  |  | ✓ | ✓ | Settings/access |
| C15 Security setup | ✓ |  |  |  | ✓ | Settings/access |
| C16 Sharing permissions |  |  |  |  | ✓ | Settings/access |
| C17 Integration authorization |  | ✓ |  |  | ✓ | Settings/access |
| C18 Notification preferences |  | ✓ | ✓ |  |  | Settings/configure |
| C19 Upload failure | ✓ |  |  |  |  | Diagnose/recover |
| C20 Help-center resolution |  |  | ✓ | ✓ |  | Diagnose/recover |
| C21 Account recovery | ✓ |  |  |  | ✓ | Diagnose/recover |
| C22 Version-conflict recovery | ✓ |  |  | ✓ | ✓ | Diagnose/recover |
| C23 Content organization |  | ✓ | ✓ |  |  | Organize |
| C24 Interactive onboarding |  |  | ✓ |  |  | Learn/create |

This matrix deliberately does not award a primary mapping merely because a facet could affect performance. The later selection stage must inspect the measurement windows, not maximize the number of checkmarks.

## 8. Catalogue completeness and limits

The 24 candidates cover all structurally distinct combinations presently needed across:

- the six goal families;
- the five expanded facet-specific elicitation requirements;
- ordinary information, transaction, creation, settings, recovery, organization, and learning interactions;
- action, sequence, outcome, and rationale evidence; and
- controlled contrasts involving guidance, purpose, familiarity, uncertainty, information breadth, optional exploration, and recoverable difficulty.

Additional website ideas should be added as new domain versions of an existing candidate unless they introduce a genuinely new workflow structure or a new mechanism not represented here. This rule keeps the catalogue expandable without confusing surface subject matter with experimental coverage.

## 9. Resolved portfolio, exact workflow specification, and remaining decisions

The smallest adequate portfolio contains six task archetypes:

1. C03 — Plan or subscription selection
2. C04 — Multi-step form or application
3. C08 — Course or event enrollment with an optional exploratory activity
4. C18 — Notification and preference configuration
5. C19 — Recoverable upload or processing failure
6. C20 — Help-center or support-path resolution

The complete minimality proof, comparison of all five feasible six-task sets, facet mappings, reserve tasks, and pilot replacement triggers are documented in `workflow-task-selection-and-facet-mapping.md`.

The exact pre-pilot task prompts, fictional content, states, routes, measurement windows, conditions, events, available-choice denominators, outcomes, rationale prompts, interpretation boundaries, and pilot criteria are documented in `exact-workflow-specifications.md`.

The following remain undecided or empirically contingent:

- visual layout and the final shared-prototype architecture;
- exact human time limits, agent action budgets, and viewport exposure threshold, which require pilot distributions;
- final behavioral-indicator acceptance and validated direction;
- the number of within-task repetitions beyond the required measurement windows;
- which candidate measures become primary versus secondary outcomes;
- the final rationale sampling rate and coding procedure;
- pilot, validation, and agent-run sample sizes;
- the exact profile-conditioning prompt, history policy, and action syntax;
- the calibration-versus-evaluation split beyond the prohibition on workflow-trace leakage; and
- final behavioral-fidelity aggregation and reporting metrics.

The next stage is to review and freeze the six workflow specifications for prototyping, then conduct technical and human pilots before finalizing the preregistered indicator catalogue.
