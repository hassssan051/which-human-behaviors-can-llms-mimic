# GenderMag Behavioral Indicators for Technology-Interaction Studies

## Systematic scoping review and operationalization catalogue

**Documentation area:** Research foundations and evidence  

**Evidence cut-off:** 10 August 2026  
**Review status:** Complete targeted scoping review; indicator selection deliberately deferred  
**Purpose:** Establish what the literature does—and does not—support as observable indicators of the five GenderMag facets in usability-testing workflows.  
**Relationship to the project decision record:** This is a standalone evidence document. No candidate in this document has been accepted into the running research decision document.

---

## Executive summary

The literature supports using the validated GenderMag Facet Survey to measure a human participant's five facet values. It does **not** supply a validated five-part clickstream scale that can simply be reused. GenderMag's principal method is an inspection method: evaluators reason from a persona's facet values to possible barriers in a specified workflow. Its empirical studies then measure outcomes such as action failures, inclusivity-bug encounters, help-seeking, task completion, and think-aloud explanations. Most of those outcomes are influenced by several facets at once.

The central result of this review is therefore asymmetric:

1. **Learning style has the strongest direct interaction evidence.** Nam et al. measured participants' GenderMag information-processing and learning styles and instrumented an IDE. Process-oriented participants made significantly more follow-up LLM queries than tinkerers. Foundational spreadsheet studies also provide precise event definitions for on/off probes, tinkering episodes, exploratory versus repeated tinkering, and reflection pauses.
2. **Computer self-efficacy has strong theory and qualitative behavioral evidence, but few survey-to-trace validations.** Persistence, alternative-strategy generation, familiar-feature fallback, help-seeking, abandonment, and self-blame are grounded in self-efficacy theory and appear in GenderMag user studies. However, each is also affected by learning style, risk, experience, and interface difficulty.
3. **Motivation and attitude toward risk have direct task evidence but are commonly inseparable.** In the 2024 courseware study, ambiguous purpose disproportionately affected participants with task-oriented motivation and/or risk aversion; clarifying purpose changed whether participants reached and completed an activity. This is usable evidence for a joint, affordance-dependent indicator—not evidence that a skipped activity uniquely identifies either facet.
4. **Information-processing style has a clear theoretical sequence but weak direct trace validation.** Comprehensive processing predicts broad information gathering before commitment; selective processing predicts committing to the first promising option and backtracking if needed. The most direct GenderMag-linked event-log study tested follow-up-query use and found no significant information-processing effect. Pre-action coverage, breadth-before-depth, and backtracking are defensible candidates, but remain Tier C until validated against facet-survey scores.
5. **Risk has the weakest facet-specific behavioral operationalization.** Trying an unfamiliar option, seeking consequence information, preferring a familiar path, hesitation, and avoidance are theoretically appropriate. Direct GenderMag studies mostly combine risk with self-efficacy, motivation, learning, or information processing. No reviewed study validated a general-purpose "technology risk-aversion click metric."

Three measures can be reused most directly, although only the first currently satisfies this review's strict Tier A definition for a specific GenderMag facet:

- **Follow-up information-query count or rate** for process-oriented versus tinkering learning (Tier A; ready to adapt).
- **On/off probe and tinkering-episode measures** (Tier B foundational direct task evidence; ready to adapt, but must be validated against the modern facet survey).
- **Action failure**, defined as one minute without discovering the required action/subgoal or an explicit request for help (Tier A/B global usability outcome; reusable as an outcome, not as a facet-specific indicator).

The practical conclusion is not that the other facets are unmeasurable. It is that the project must treat their clickstream definitions as **candidate operationalizations requiring construct validation**, measure all five facets simultaneously, and design workflows that provide comparable opportunities to express each behavior.

---

## 1. Review questions and construct scope

### 1.1 Primary question

For each GenderMag facet, what observable action, action sequence, outcome, or coded rationale has been theoretically proposed, empirically observed, or quantitatively associated with a person's facet value during interaction with technology?

### 1.2 Secondary questions

- How was the person's facet value measured or assigned?
- What event or verbalization was observed, and how was it calculated or coded?
- What interface affordance was necessary for the behavior to occur?
- Is the behavior specific to one facet or plausibly generated by several facets?
- Is the measure ready to reuse, in need of adaptation and validation, or unsupported?

### 1.3 Facets retained

This review uses the five spectra in the current GenderMag framework:

1. computer self-efficacy;
2. motivation for technology use (task-oriented to technology-oriented);
3. learning by process versus learning by tinkering;
4. comprehensive versus selective information processing; and
5. risk-averse versus risk-tolerant technology use.

"Learning style" here means the narrow GenderMag process-versus-tinkering facet, not visual/auditory/kinesthetic learning-style theories. General risk taking, general self-esteem, need for cognition, field dependence, spatial ability, hedonic motivation, and technology anxiety were not treated as equivalent constructs unless a source supplied a defensible theoretical bridge.

---

## 2. Reproducible search protocol

### 2.1 Authoritative seed corpus

The review began with the following primary sources and official materials:

- Burnett et al.'s 2016 GenderMag method paper.
- Vorvoreanu et al.'s 2019 empirical redesign study.
- Hamid et al.'s 2024 Facet Survey validation chapter.
- Anderson et al.'s 2024 *Measuring User Experience Inclusivity* study.
- The [official GenderMag research bibliography](https://gendermag.org/research.php), [facet foundations](https://gendermag.org/foundations.php), [Design Catalog](https://gendermag.org/dc/), persona/facet materials, and survey materials.
- Every foundational reference listed on the official facet-foundations page.

Backward references were followed from the 2016, 2019, 2022, and 2024 papers. Forward-citation searches were conducted for the method paper, empirical redesign paper, Facet Survey chapter, and the main direct-behavior studies.

### 2.2 Sources searched

ACM Digital Library, IEEE Xplore, SpringerLink, ScienceDirect, Semantic Scholar, OpenAlex/Crossref-linked records, DBLP, institutional repositories, authors' publication repositories, and ordinary scholarly web indexes were searched. Publisher records were used for metadata; empirical claims were checked against accessible primary full text whenever available.

The search interface did not expose stable, exportable result totals for every database. Consequently, this document reports an auditable manually screened corpus rather than presenting database result estimates as a PRISMA census.

### 2.3 Query families

Queries were run separately for each endpoint and combined with technology and behavioral terms. The reusable query template was:

```text
(FACET OR ENDPOINT-SYNONYM)
AND (web OR interface OR software OR usability OR navigation OR interaction OR HCI)
AND (click OR action OR sequence OR persistence OR exploration OR backtracking
     OR help-seeking OR abandonment OR error OR recovery OR think-aloud
     OR behavioral-measure OR interaction-log)
```

Principal query strings included:

| Facet | Terms searched |
|---|---|
| Self-efficacy | `"computer self-efficacy"`, `task-specific self-efficacy`, confidence, persistence, coping, alternative strategy, unfamiliar feature, abandonment, help seeking |
| Motivation | `task-oriented motivation`, `technology-oriented motivation`, feature exploration, goal-directed technology use, optional feature use, intrinsic technology motivation |
| Learning | `process-oriented learning`, tinkering, exploratory tinkering, trial and error, tutorial use, wizard use, help/documentation use, reflection pause |
| Information processing | `comprehensive information processing`, `selective information processing`, selectivity model, information coverage, depth-first, breadth-first, backtracking, comparison, information acquisition |
| Risk | `technology risk aversion`, `risk-tolerant technology use`, unfamiliar feature choice, ambiguity, uncertain action, safe/familiar option, time risk, privacy risk |

Dedicated title searches were also performed for all known direct GenderMag applications, including OSS onboarding, courseware, Human–AI interaction, IDE/debugger use, robot teleoperation, and AI explanation work.

### 2.4 Eligibility rules

A source was included as behavioral evidence when it:

- defined or invoked a GenderMag facet or a demonstrably related construct;
- connected the construct to technology use, problem solving, or usability;
- reported an observable action, action sequence, coded verbalization, interaction outcome, or reusable measurement procedure; and
- provided enough detail to determine what was observed and how.

Sources were excluded from the indicator evidence when they:

- used gender alone as if it were an individual's facet value;
- used a similarly named but theoretically different construct;
- measured only attitude, intention, preference, or perceived UX without an interaction behavior;
- used a webpage only to administer a non-technological decision task; or
- asserted a design recommendation without empirical or theoretical grounding.

Some sources that met one exclusion rule were retained as **foundation or measurement transfer** evidence, but never upgraded to direct facet–behavior validation.

### 2.5 Screening accounting

The manually auditable corpus contained:

- **37 unique publications** on the official GenderMag research bibliography current at the evidence cut-off;
- **41 foundational entries** on the official GenderMag foundations page;
- **24 additional candidate records** identified through database queries and backward/forward citation searching;
- **102 unique records screened** in total;
- **46 records retained** for full-text or detailed-method inspection;
- **31 evidence-bearing sources included** in the synthesis (the 28 bibliographic works and three official GenderMag evidence resources listed below); and
- **15 records excluded or segregated after detailed inspection**.

The 53 records not advanced from title/abstract/metadata screening were primarily teaching evaluations without user-facet behavior, conceptual inclusivity papers, demographic-only gender studies, or papers about unrelated constructs. Detailed-stage exclusions/segregations were:

| Reason | Count |
|---|---:|
| Attitude, preference, or perceived UX only; no observable interaction behavior | 4 |
| Gender used as the only proxy and no reusable behavioral definition | 3 |
| Adjacent construct was not demonstrably equivalent | 3 |
| Analytical walkthrough/design guidance without participant behavior | 2 |
| Insufficient methodological detail for an indicator | 2 |
| Non-technological risk task administered online | 1 |
| **Total** | **15** |

Snowballing stopped after a final facet-by-facet round yielded additional contextual sources but no new direct facet-survey-to-interaction operationalization. This is evidence saturation for the stated question, not a claim that every paper ever citing GenderMag was downloaded.

### 2.6 Search log

| Date | Search activity | Outcome |
|---|---|---|
| 8–10 Aug 2026 | Official GenderMag bibliography, foundations, survey, and Design Catalog | Seed corpus established; all five facet definitions and foundational citations recorded |
| 8–10 Aug 2026 | Backward references from Burnett 2016 and Hamid 2024 | Found self-efficacy scales, selectivity research, risk foundations, and exact tinkering measures |
| 8–10 Aug 2026 | Forward/citing searches for Burnett 2016, Vorvoreanu 2019, Guizani 2022, Hamid 2024 | Found courseware, OSS, IDE/LLM, HAI, and debugger applications |
| 9 Aug 2026 | Learning/tinkering + interaction-log queries | Located Beckwith/Burnett event definitions and Nam et al.'s facet-survey-to-log regression |
| 9 Aug 2026 | Information-processing + web/navigation/think-aloud queries | Located Arcand & Nantel and web-navigation measurement transfers; found Nam et al.'s null result |
| 9 Aug 2026 | Self-efficacy + unfamiliar-feature/persistence/recovery queries | Located task-specific CSE measures and theory-linked behavior; no modern general clickstream scale found |
| 9–10 Aug 2026 | Motivation + optional-feature/goal-directed-use queries | Direct evidence remained mostly GenderMag qualitative or motivation–risk joint effects |
| 9–10 Aug 2026 | Risk + unfamiliar-feature/uncertainty/HCI queries | Found HAI UX and usable-security adjacencies, but no validated general GenderMag risk trace measure |
| 10 Aug 2026 | 2024–2026 update search | Added the 2024 courseware before/after study and 2026 PyCharm debugger study |
| 10 Aug 2026 | Final exact-title and citation round | No additional direct facet-survey-to-trace measures found; saturation reached |

---

## 3. Evidence classification

### 3.1 Tiers

- **Tier A — Direct quantitative evidence:** A measured facet value is empirically associated with a defined technology-interaction behavior or outcome.
- **Tier B — Direct qualitative or task evidence:** Participant actions, failures, or verbalizations are explicitly coded or explained using the facet, but the association is not a clean quantitative facet–indicator test.
- **Tier C — Theory-supported transfer:** GenderMag, its foundations, or adjacent HCI evidence predicts the behavior, but no direct facet–indicator association has been established.
- **Unsupported proposal:** Plausible but inadequately grounded, directionally ambiguous, or not separable from alternative mechanisms.

### 3.2 Quality dimensions

Each result was judged on:

1. construct measurement validity;
2. whether real interaction rather than a vignette was observed;
3. sample adequacy;
4. behavioral definition reproducibility;
5. task realism;
6. whether competing facets and experience were controlled; and
7. whether the finding was replicated.

Tier and quality are not identical. A small-n direct association can be Tier A but still require replication. A large foundational gender study can be high quality for theory while remaining Tier C for assigning a GenderMag value to an individual.

---

## 4. What the validated Facet Survey measures

The [GenderMag Facet Survey chapter](https://doi.org/10.1007/978-1-4842-9651-6_27) describes a Likert instrument that assigns **five self-reported facet scores** to each respondent. The current form contains 14 numbered questions, with Question 1 containing seven conditions, for **20 scored responses** on nine-point agreement scales.

Scoring is:

1. encode responses from 1 (completely disagree) to 9 (completely agree);
2. reverse Questions 2 and 9–13 using the tens' complement;
3. sum the items belonging to each facet;
4. calculate each facet's median within the relevant peer group; and
5. describe scores above versus at/below that median as Tim-like versus Abi-like, optionally using Pat-like for the median.

Question mapping is: 1a–1g and 2 for self-efficacy; 3–5 motivation; 6–8 learning; 9–11 information processing; and 12–14 risk (Hamid et al., 2024, pp. 5–7, Figs. 1-2 and 1-3).

Validation included provenance from earlier scales, iterative development, 1,000 Microsoft customers (500 women and 500 men), reliability analysis, cross-population work, cluster-based shortening, demographic-distribution checks, and comparison with in-situ verbalizations. Cronbach's alpha exceeded .80 for information processing and self-efficacy, exceeded .70 for motivation and risk, and was .691 for learning. In Guizani et al.'s think-aloud data, 78% of in-situ facet verbalizations aligned with survey classifications (Hamid et al., 2024, pp. 9–12).

**Boundary:** This validates a facet-profile measurement instrument. It does not validate clicks as the survey's replacements, and it does not imply that a single event can be used to infer a facet. In fact, Culas et al. explicitly report that observed behavior did not always align with survey-based persona assignment and that median splits can be unstable in a cognitively homogeneous sample (2026, pp. 20–21).

For the proposed study, the survey scores should therefore be the human construct measurements. Behavioral logs should be treated as outcomes whose relationships to all five scores must be estimated.

---

## 5. Core empirical evidence records

### 5.1 Direct GenderMag and close foundational studies

| Source | Population and setting | Facet assignment | Observed behavior/outcome | Finding | Tier and limitations | Exact location |
|---|---|---|---|---|---|---|
| Burnett et al. (2016) | UX practitioners applying GenderMag walkthroughs | Fixed research-based persona values | Evaluator predictions about subgoals/actions; facet references; discovered usability issues | Established the five-facet analytical mechanism; it did not measure end-user click traces | Framework foundation; evaluator behavior, not participant indicator validation | pp. 3–8; Table 2; pp. 13–17 |
| Beckwith et al. (2006); consolidated in Burnett et al. (2011) | 76 spreadsheet-debugging participants in low-cost/high-support interfaces | Task-specific CSE; gender analyses; no modern Facet Survey | On/off probes, episodes, rate, repeated/exploratory tinkering, pauses, bugs fixed, testedness, understanding | Precise behavioral definitions; exploratory and reflective tinkering could help, repeated tinkering could harm | Tier B for learning; direct behavior but no learning-facet score; gender interactions limit transport | Burnett et al. 2011, pp. 8–11, Table 5; pp. 11–12 |
| Burnett et al. (2011), Study 1 | 51 spreadsheet users | Adapted Compeau–Higgins task CSE | Familiar/taught/untaught feature use, edits/toggles, task performance | Lower CSE among women predicted familiar-feature reliance and performance; effects differed by gender | Tier A for task CSE in that setting; moderation and old instrument require adaptation | pp. 5–7; Tables 1–2; p. 14 generalization |
| Burnett et al. (2010) | Nearly 3,000 users across five industry studies | Confidence/CSE and attitude questions; mostly demographic grouping | Application/feature use, wizard preference, new-tech exploration, workarounds | Feature use and exploration varied; CSE explained some but not all variation | Tier C for modern facets; large sample but not Facet Survey and often attitudinal outcomes | pp. 3–8; Tables 3–9 |
| Vorvoreanu et al. (2019) | 20 university researchers using original versus redesigned academic-search prototypes | Subset of Microsoft Facet Survey; five scores; balanced conditions | **Action failure:** no correct action/subgoal within one minute or request for help; audio and observer notes | 13 failures in original versus 6 after redesign; predicted facet mapping validated in 75% of cases, but effects were often multi-facet | Tier A for facet profiles and task failures; small n, paper prototype, no isolated single-facet coefficients | pp. 4–5; Tables 3–4; pp. 7–10; Table 5 |
| Guizani et al. (2022) | 18 OSS newcomers, 9 original/9 redesigned infrastructure | Facet questionnaire plus in-situ think-aloud facet coding | Inclusivity-bug encounters, wrong links, issue selection, help-seeking, confusion, possible abandonment | Bug encounters fell from 20 to 2; 78% survey/verbalization alignment later reported; most bugs mapped to 2–3 facets | Tier B; strong qualitative trace, but small n and combined facets | pp. 4–10; Tables 3–5; Fig. 6; Fig. 10 |
| Hamid et al. (2024) | 1,000 Microsoft customers plus cross-validation studies | Validated 20-response Facet Survey | Reliability, demographic distribution, survey/verbalization alignment | Validates facet measurement, not behavioral indicators | Measurement foundation | pp. 5–12; Figs. 1-2–1-7 |
| Nam et al. (2024) | 32 developers performing two code-understanding tasks with an instrumented IDE | GenderMag-derived survey classifying information and learning styles; AI-tool familiarity control | Counts and order of GILT feature events: prompt, context prompt, follow-up prompt, overview, API/concept/usage buttons | Process-oriented learning significantly predicted more follow-up prompts (coefficient .60, SE .29, p<.05); information style did not; overall use did not | **Tier A** learning indicator; single small developer study, binary style coding, task/time constraints | pp. 4–5, 7–9; Fig. 3; Table 3 |
| Anderson et al. (2024) | 16 usable 2×2 online vignette experiments; 1,016 final facet-analysis participants | Validated Facet Survey with experiment-relative medians | Ten seven-point UX reports: control, security, adequacy, certainty, productivity, usefulness, suspicion, harm, reliability, trust | Strong evidence facets disaggregate perceived HAI UX; risk-related feelings varied together | Tier A for survey-to-self-report outcomes, **not behavior**; retained for mechanism and confounds. The article's conclusion says 1,106, but its methods and attention-check accounting give 1,016; this review uses the auditable methods value. | pp. 13–17; Table 2; pp. 32–36; limitations pp. 36–37 |
| Chatterjee et al. (2024) | 20 students, 10 original/10 fixed CS1 courseware; remote think-aloud | Facet Survey before tasks | Bug encounters, external help, self-blame, reaching/performing course activity, verbalized confusion | Bugs fell 19→4. Process-oriented participants encountering one bug fell 4→0; no original participant reached the activity, all fixed-version participants did; motivation and risk jointly predicted ambiguity barriers | Tier A for profile/outcome patterns; small n, between-version changes, several facets manipulated together | pp. 8–12; Tables 3–4; Fig. 4 |
| Culas et al. (2026) | 24 novice SE students completing six PyCharm-debugging tasks | Validated 14-question Facet Survey; median and quartile persona bands | Think-aloud actions and 21 discoverability/learnability inclusivity bugs; help, hints, wrong commands, repeated restarts, abandonment | Low CSE, low motivation, risk aversion, process learning, and selective processing faced most challenges; tinkering aided discoverability. Authors could not test statistical facet differences | Tier B; rich actions and all five survey values, but qualitative, small n, facets not independently coded to events | pp. 5–9; Tables 1–2; pp. 9–20; limitations pp. 20–22 |

### 5.2 Adjacent or theory-transfer studies

| Source | Construct and setting | Reusable measure | Relevance and limit | Tier | Location |
|---|---|---|---|---|---|
| Compeau & Higgins (1995) | Computer self-efficacy and computer use | Ten conditional capability judgments; usage and outcome expectations | Foundation for GenderMag CSE and later task-specific adaptations; largely survey/use rather than trace sequence | C / measurement foundation | MIS Quarterly 19(2), pp. 189–211 |
| Bandura (1986) | Self-efficacy theory | Effort, persistence, coping, alternative strategies under challenge | Supplies mechanism and expected direction; not computer-interface operationalization | C | Self-efficacy theory chapters; cited by GenderMag foundations |
| Meyers-Levy & Maheswaran (1991); Darley & Smith (1995) | Selectivity model in consumer/advertising tasks | Cue use, comprehension/elaboration, heuristic versus comprehensive processing | Theoretical foundation for comprehensive/selective facet; not web click traces | C | JCR 18(1), pp. 63–70; J. Advertising 24(1), pp. 41–56 |
| Arcand & Nantel (2012) | 95 usable participants doing goal-oriented website search with think-aloud | Total thought units, product thoughts, elaborative and relational thought proportions | Direct online behavior/rationale measurement consistent with selectivity theory, but gender—not facet score—was predictor | C | pp. 109–116; Tables 3–5 |
| Burnett et al. (2011), generalization studies | Email sorter, mashup programming, Excel | Keywords supplied, time, barrier transitions, familiar versus unfamiliar feature use | Shows candidate events in technology, but often gender/CSE rather than modern five-score profile | B/C | pp. 14–16 |
| O'Brien & Toms (2010); O'Brien (2010) | User engagement and utilitarian/hedonic online-shopping motivation | Self-report engagement/motivation dimensions | Useful only as adjacent measurement; hedonic/utilitarian is not identical to GenderMag task/technology motivation | C; segregated from behavioral catalogue | JASIST 61(1), pp. 50–69; Interacting with Computers 22(5), pp. 344–352 |
| Weber et al. (2002); Dohmen et al. (2011); Charness & Gneezy (2012) | Domain-specific/general risk | Stated and incentivized risk-choice measures | Foundations for risk differences, but not equivalent to risk in unfamiliar technology use | C / construct boundary | J. Behavioral Decision Making 15, 263–290; JEEA 9(3), 522–550; Economic Behavior & Organization 83, 50–58 |
| Schmidt & Biessmann (2020) | Risk preferences, transparency, and human–AI decisions | Incentivized choice, reliance/trust decisions | Candidate workflow pattern for eliciting consequential uncertainty; construct is broader than GenderMag technology risk | C | IUI 2020 proceedings |
| Bravo-Lillo et al. (2013) | Usable-security warning decisions | Ignore/proceed versus informed decision under manipulated warnings | Demonstrates how to create observable uncertain/unsafe choices; does not measure GenderMag risk | C | SOUPS 2013 experiments 1–3 |

---

## 6. Facet 1 — Computer self-efficacy

### 6.1 Definition and boundary

Computer self-efficacy is confidence in one's ability to perform unfamiliar computing tasks relative to peers. GenderMag predicts that lower-CSE users are more likely to blame themselves and may give up when a technology problem occurs; higher-CSE users are more likely to blame the technology and may try numerous approaches (Burnett et al., 2016, pp. 3–4 and Table 2; Hamid et al., 2024, p. 4).

It is not general confidence, skill, prior experience, anxiety, or task success. Those variables can correlate with CSE but must be measured separately.

### 6.2 Mechanism

Self-efficacy theory predicts differences most clearly **after difficulty begins**: effort, persistence, generation of alternative strategies, willingness to abandon a faulty strategy, coping, and eventual performance. In interface studies, low CSE can also make surprise produce avoidance rather than curiosity and can inhibit unfamiliar-feature adoption (Burnett et al., 2011, pp. 3–4).

### 6.3 Direct observations

- Task-specific CSE predicted use of familiar rather than unfamiliar features and spreadsheet-debugging outcomes for women in the foundational studies; it did not operate identically for men (Burnett et al., 2011, pp. 5–7 and p. 14).
- In courseware, a low-CSE participant explicitly treated difficulty as personal fault; original-version participants sought outside help, whereas fixed-version participants did not (Chatterjee et al., 2024, pp. 10–11).
- OSS participants described themselves as insufficiently capable and said they would not contribute when instructions were unclear (Guizani et al., 2022, pp. 8–9).
- Debugger participants with low CSE were quicker to seek help or self-blame in some cases, but the authors explicitly report cross-facet interaction and imperfect survey–behavior alignment (Culas et al., 2026, pp. 18–21).

### 6.4 Candidate specifications

Let a **difficulty episode** begin at a pre-registered event such as an error message, invalid action, wrong state, or failure to reduce task distance for a fixed interval. Let it end at recovery, help, or abandonment.

| Candidate | Observable events and exact rule | Expected direction | Required affordance | Confounds / do not confuse with | Tier | Readiness |
|---|---|---|---|---|---|---|
| Alternative-strategy breadth after difficulty | Count distinct pre-coded strategy classes attempted between difficulty onset and recovery/help/abandonment. Normalize per difficulty episode. | Higher CSE → more alternatives | A task with at least two viable recovery strategies | Expertise, selective processing, tinkering, system discoverability | C, with B examples | Adapt and validate |
| Persistence to terminal response | Actions or seconds from difficulty onset to recovery, explicit help, or abandonment; analyze terminal type jointly with duration | Higher CSE generally → longer productive persistence | Genuine but recoverable impasse; controlled maximum time | Process learners may seek help appropriately; long duration may mean confusion, not persistence | C/B | Adapt and validate; never interpret duration alone |
| Familiar-feature fallback | Familiar recovery actions divided by all recovery actions after difficulty; familiarity established in pre-study inventory | Lower CSE → greater familiar fallback | Familiar and unfamiliar routes with comparable utility | Risk aversion, motivation, prior exposure | A in task-specific spreadsheet setting; C for general web use | Adapt and cross-validate |
| Self-blame rationale | Number of difficulty episodes with self-attribution codes divided by episodes with any attribution. Codebook examples: "my fault," "I'm bad at this," apology for inability | Lower CSE → more self-blame | Think-aloud or stimulated recall | Social desirability, anxiety, politeness/culture | B | Ready for a coded-rationale pilot; not click-only |
| Technology-blame rationale | Technology-attribution codes / attribution episodes | Higher CSE → more system blame | Think-aloud or recall | Actual system defect severity | B/C | Pair with self-blame; validate |
| Action-failure rate | Required actions meeting Vorvoreanu criterion / required actions: ≥60 seconds without discovering action/subgoal **or** explicit help request | Lower CSE may show more failures | Identifiable required actions/subgoals | All five facets and usability; it is primarily an outcome | A/B global | Reuse as global outcome, not CSE score |
| Unfamiliar-feature adoption | First meaningful unfamiliar-feature uses / visible unfamiliar-feature opportunities; require continued use or task benefit to separate adoption from one-off probing | Higher CSE → more adoption | Equally visible familiar and unfamiliar alternatives | Risk, motivation, learning style | B/C | Adapt and validate multivariately |

### 6.5 Evidence gap

No reviewed paper establishes a context-general threshold such as "three retries means high CSE." Continuous task-specific counts are more defensible. The modern Facet Survey score must remain the construct label during validation.

---

## 7. Facet 2 — Motivation for technology use

### 7.1 Definition and boundary

The GenderMag spectrum ranges from using technology chiefly to accomplish the task to enjoying or pursuing technology and its new capabilities for their own sake. It concerns the **purpose of technology engagement**, not general conscientiousness, persistence, intrinsic interest in the task domain, or hedonic enjoyment broadly defined (Burnett et al., 2016, p. 3 and Table 2).

### 7.2 Mechanism

Task-oriented users protect focus on the primary goal and may treat learning an unfamiliar feature as a detour. Technology-oriented users may value the feature exploration itself. Therefore, the facet can only be expressed when a workflow offers a meaningful distinction between goal-required actions and optional technology exploration.

### 7.3 Direct observations

- GenderMag's method paper predicts differences in which features people choose and why (2016, p. 3).
- In the academic-search study, analysts predicted task-oriented users would avoid an unfamiliar-looking filter; observed failures supported most predicted facet mappings, but not uniquely motivation (Vorvoreanu et al., 2019, pp. 6–8).
- In courseware, unclear purpose caused task-oriented and/or risk-averse participants to regard required "Exploration" content as optional. After the purpose was made explicit, activity engagement increased (Chatterjee et al., 2024, pp. 10–12).
- The 2026 debugger study found low motivation among the facet profiles with the most barriers, but could not test isolated statistical effects (Culas et al., 2026, pp. 18–22).

### 7.4 Candidate specifications

| Candidate | Observable events and exact rule | Expected direction | Required affordance | Confounds | Tier | Readiness |
|---|---|---|---|---|---|---|
| Goal-extraneous exploration ratio | Meaningful uses of optional, non-required features divided by all meaningful feature uses. Optionality and task relevance must be defined before data collection. | Technology-oriented → higher | Visible optional features with no completion benefit | Tinkering, risk tolerance, high CSE, spare time | C/B | Adapt and validate |
| Purpose-dependent engagement | Difference in completion/entry rate for a task-relevant activity when its purpose is explicit versus ambiguous, modeled as `motivation score × purpose condition` | Task-oriented users should gain more from explicit purpose | Equivalent workflows with randomized purpose cue | Risk aversion and information completeness | A for joint motivation/risk pattern | Ready for factorial validation, not standalone scoring |
| Detour avoidance | Proportion of tasks completed without entering pre-defined optional feature branches | Task-oriented → higher | Optional branches visible during a primary goal | Expertise/efficient strategy; risk; time pressure | C | Adapt and validate |
| Novel-feature dwell after task completion | Seconds/actions spent exploring technology after the required outcome has already been achieved, capped and opportunity-normalized | Technology-oriented → higher | Post-completion exploration window without penalty | Demand characteristics, curiosity, available time | C | Pilot only |
| Goal rationale code | Proportion of feature-choice rationales coded "needed for task" versus "wanted to see/learn what it does" | Task-oriented → goal codes; technology-oriented → curiosity codes | Think-aloud or immediate recall at choice points | Rationalization after action | B/C | Use to validate action indicators |

### 7.5 Evidence gap

Generic action count or path efficiency is not a valid motivation measure: a technology-oriented person can take a direct path, and a task-oriented person can make many actions because the interface is difficult. The task must explicitly distinguish optional technology learning from task necessities.

---

## 8. Facet 3 — Process-oriented versus tinkering learning

### 8.1 Definition and boundary

Process-oriented learners prefer explicit processes, tutorials, step sequences, or explanations. Tinkerers learn by trying new features; reflective tinkering can be productive, while excessive or repeated tinkering can distract (Burnett et al., 2016, pp. 3–4 and Table 2).

This facet is not a claim that a person learns only in one way, and it is not the discredited educational notion that instruction must match visual/auditory learner types.

### 8.2 Direct quantitative evidence

Nam et al. instrumented the GILT IDE and recorded each feature activation and its order. In a regression controlling information-processing style and prior AI-tool familiarity, process-oriented learning significantly predicted follow-up-query count (coefficient .60, SE .29, p<.05). The learning score did not significantly predict all prompting or total tool use. The valid inference is therefore specific: **within that information-support design, process-oriented participants requested more follow-up information** (Nam et al., 2024, pp. 7–9, Table 3).

The foundational spreadsheet work operationalized tinkering as an immediate on/off feature probe and distinguished:

- **frequency:** number of tinkering instances;
- **episode:** one or more instances ending with a content edit or task end;
- **episode count:** consistency of tinkering;
- **rate:** frequency per episode;
- **repeated tinkering:** two or more consecutive probes of the same feature on the same object;
- **exploratory tinkering:** total minus repeated instances; and
- **reflection pause:** at least three seconds of inactivity after an action.

Those definitions are highly reusable, but the original studies did not measure the modern GenderMag learning-facet score. They validate the events as varieties of tinkering, not as a complete classifier of a person's facet value (Burnett et al., 2011, pp. 8–12, Table 5).

### 8.3 Candidate specifications

| Candidate | Observable events and exact rule | Expected direction | Required affordance | Confounds | Tier | Readiness |
|---|---|---|---|---|---|---|
| Follow-up information-query rate | Follow-up questions submitted after an initial information response divided by initial-response opportunities; also report raw count with exposure offset | Process-oriented → higher | Conversational/documentation system supporting follow-ups and direct action | Information need, expertise, answer quality, AI familiarity | **A** | **Ready to adapt and preregister** |
| Information-before-modification ratio | Information-acquisition events before first task modification divided by all pre-modification events | Process-oriented → higher | Both guidance and direct manipulation available | Comprehensive processing; low CSE; risk | B/C | Adapt and validate |
| On/off probe count | Count a probe when a reversible feature is activated and immediately deactivated before any task-state edit | Tinkering → higher | Safe reversible controls with visible feedback | Risk tolerance, curiosity, accidental clicks | B | Reuse definition; validate against survey |
| Tinkering episode count | Maximal sequences of ≥1 on/off probes terminated by a substantive edit, navigation to a new task state, or task end | Tinkering → higher | Same as above | Interface density and feature opportunities | B | Reuse with exposure normalization |
| Exploratory probe proportion | `(all probes − same-feature/same-object repeated probes) / all probes` | Reflective/Pat-like tinkering expected higher than excessive repeated tinkering | Repeated opportunities on identifiable objects | Motor error, UI latency | B | Reuse definition; endpoint direction needs validation |
| Repeated probe proportion | Same-feature/same-object consecutive probes / all probes | Excessive tinkering → higher; not necessarily all tinkerers | Same as above | Confusion and system feedback failure | B | Treat as tinkering quality, not facet magnitude |
| Pauseful tinkering | Tinkering instances followed by ≥3-second inactivity / all tinkering instances | Reflective tinkering → higher | Timestamped event log | Reading may occur during pause; latency | B | Reuse cautiously; add viewport/think-aloud evidence |
| Explicit guidance use before first attempt | Tutorial, example, step list, or help views before the first direct task attempt / available guidance opportunities | Process-oriented → higher | Discoverable guidance and direct-tinker routes | CSE, risk, comprehensive processing | B/C | Adapt and validate |

### 8.4 Negative evidence

Do not use **total tool interactions** as the learning indicator: Nam et al. found no significant learning-style difference in total GILT use. Use the specific follow-up behavior the study supported.

---

## 9. Facet 4 — Comprehensive versus selective information processing

### 9.1 Definition and boundary

Comprehensive processors gather and integrate fairly complete information before acting. Selective processors follow the first promising cue, pursue it more deeply, and backtrack if needed (Burnett et al., 2016, pp. 3–4; Guizani et al., 2022, Table 1).

The construct is not equivalent to visual search ability, spatial/field dependence, reading speed, need for cognition, or indiscriminate information consumption.

### 9.2 Direct and adjacent evidence

- In the 2019 search prototype, a comprehensive participant traced through an option-dense filter panel until finding the needed option; analysts predicted a selective user would follow the first promising but wrong cue (Vorvoreanu et al., 2019, pp. 6–8).
- OSS participants needed fuller issue descriptions and command explanations, but the same barriers also implicated risk and self-efficacy (Guizani et al., 2022, pp. 6–9).
- In an email-sorter generalization study, women provided more keywords and spent more time, behavior interpreted through comprehensive processing, but individual facet scores were not measured (Burnett et al., 2011, p. 15).
- Arcand and Nantel's website think-aloud study operationalized comprehension effort as total thought units, product thoughts, and elaborative-thought proportion. Women produced more of each; this supports a rationale-coding transfer, not individual GenderMag classification (2012, pp. 109–116, Table 5).
- Nam et al. hypothesized that selective participants would use follow-up queries more, but found **no significant information-processing association** (2024, pp. 7–9, Table 3). This is important negative evidence against treating follow-up count as an information-processing indicator.

### 9.3 Candidate specifications

Before data collection, divide each workflow into a finite set of **relevant information units** and identify the first **commitment action** whose consequences move the user down one solution branch.

| Candidate | Observable events and exact rule | Expected direction | Required affordance | Confounds | Tier | Readiness |
|---|---|---|---|---|---|---|
| Pre-commitment information coverage | Unique relevant information units visibly opened and exposed before first commitment / total relevant units available | Comprehensive → higher | Multiple relevant units accessible before action; viewport/scroll logging | Reading cannot be inferred from a click; process learning; risk | C with B examples | High-priority validation candidate |
| Breadth-before-depth index | Number of distinct sibling categories/options inspected before the first second-level/committing action, divided by available siblings | Comprehensive → higher; selective → lower | A branch structure with comparable options | Salience and ordering; domain knowledge | C | High-priority validation candidate |
| Information–action burst length | Mean length of consecutive information-acquisition events immediately before substantive actions | Comprehensive → longer acquisition bursts | Clear distinction between information and task actions | UI pagination and reading speed | C | Adapt and validate |
| First-promising-option commitment | Rank position of the chosen option in exposure order and number of alternatives inspected before it | Selective → earlier commitment/fewer alternatives | Several plausible options; controlled presentation order | Preference strength and option quality | C | Adapt and validate |
| Backtracking after commitment | Returns to a previously visited decision state after pursuing a branch / committed branches | Selective → higher if first choice fails | Reversible branches and state history | Poor information scent, system errors, exploratory learning | B/C | Adapt and validate |
| Comparison/recombination behavior | Pairwise comparisons, pinned items, side-by-side views, or revisits used before commitment / comparison opportunities | Comprehensive → higher | Comparison/pinning affordance | Task difficulty and memory support | C | Adapt and validate |
| Elaborative rationale proportion | Elaborative or relational thought codes / all task-relevant thought units | Comprehensive → higher | Think-aloud or immediate recall | Verbosity; reactive effects of think-aloud | C (adjacent direct evidence) | Use as validation channel |

### 9.4 Evidence gap

No reviewed study validates a comprehensive/selective score from ordinary page count, dwell time, or back-button count alone. A valid test must know what information was available, relevant, visible, and encountered before commitment. Dwell time by itself is especially unsafe because it may represent reading, confusion, distraction, or latency.

---

## 10. Facet 5 — Risk-averse versus risk-tolerant technology use

### 10.1 Definition and boundary

GenderMag's risk facet concerns willingness to use unfamiliar technology when benefits, costs, time, privacy, reversibility, or outcomes are uncertain. Risk-averse users prefer familiar, predictable features; risk-tolerant users are more willing to explore new ones (Burnett et al., 2016, pp. 3–4 and Table 2; Anderson et al., 2024, pp. 3–5).

It is narrower than general financial, health, ethical, recreational, or gambling risk. The DOSPERT and general-risk studies establish that risk is domain-sensitive; they do not justify substituting a lottery choice for technology risk.

### 10.2 Direct observations

- GenderMag studies repeatedly predict avoidance of ambiguous or unfamiliar actions, desire for consequence information, and preference for known paths. These predictions are usually shared with CSE, motivation, learning, or information processing.
- In the courseware study, ambiguous purpose disproportionately affected participants with task-oriented motivation and/or risk aversion. Clarifying purpose increased activity engagement, but the two facets were not isolated (Chatterjee et al., 2024, pp. 10–12).
- In the OSS study, risk appeared with insufficient issue/command information and possible abandonment; affected participants also had comprehensive, process, or low-CSE values (Guizani et al., 2022, pp. 6–9).
- Anderson et al. found risk-relevant differences in control, certainty, suspicion, and trust across HAI vignettes, especially when personal data were involved. These are self-reported UX outcomes, not actual technology choices (2024, pp. 32–36).
- Culas et al. found qualitative trends in debugger hesitation, help-seeking, and exploration, but risk-averse profiles were mixed with other facets and behavior sometimes contradicted survey tags (2026, pp. 18–21).

### 10.3 Candidate specifications

| Candidate | Observable events and exact rule | Expected direction | Required affordance | Confounds | Tier | Readiness |
|---|---|---|---|---|---|---|
| Uncertain/unfamiliar feature attempt rate | Meaningful first attempts of pre-rated unfamiliar/uncertain features / visible opportunities | Risk-tolerant → higher | Familiar safe path and uncertain novel path with matched expected utility | CSE, motivation, tinkering | B/C | Adapt and validate multivariately |
| Familiar-path preference under matched utility | Choices of familiar/predictable path / trials where familiar and unfamiliar routes have equal stated payoff and reversibility | Risk-averse → higher | Controlled choice trials embedded in realistic workflow | Habit and prior experience; must measure familiarity | C | High-priority factorial candidate |
| Pre-action consequence checking | Views of consequence, privacy, preview, permissions, undo, or cost information before uncertain actions / uncertain-action opportunities | Risk-averse → higher | Consequence information must be optional but accessible | Comprehensive processing; process learning | C/B | Adapt and validate |
| Ambiguity-confirmation request | Explicit confirmation/help requests before an ambiguous but task-relevant action / ambiguity opportunities | Risk-averse → higher | Controlled ambiguity; help channel | Low CSE, process learning | B | Use only with all facets modeled |
| Ambiguous-activity avoidance | Failure to enter an ambiguously labeled task-relevant activity / opportunities | Risk-averse and task-oriented → higher | Ambiguous versus explicit-purpose manipulation | Motivation is inseparable without factorial design | A for joint pattern | Use as joint indicator, not risk-only |
| Uncertain-action latency | Time from first exposure to an uncertain choice until action, minus matched familiar-choice latency | Risk-averse → hypothesized higher | Matched familiar/uncertain trials | Reading, motor delay, distraction | Unsupported as a GenderMag indicator | Research gap only |
| Rollback/undo after novel action | Undo/rollback events after unfamiliar action / unfamiliar attempts | Direction ambiguous: tolerant users attempt more; averse users may reverse more quickly | Reversible action and complete event log | Error, tinkering, regret, interface feedback | Unsupported direction | Do not use without new validation |

### 10.4 Evidence gap

The literature does not justify inferring risk tolerance merely because a participant clicked something new. A novel click can be caused by confidence, curiosity, selective processing, misunderstanding, or a tinkerer's learning strategy. A risk workflow should explicitly manipulate uncertainty while holding utility, visibility, and effort as constant as possible.

---

## 11. Cross-facet comparison matrix

| Observable signal | CSE | Motivation | Learning | Information processing | Risk | Interpretation rule |
|---|---:|---:|---:|---:|---:|---|
| Tries unfamiliar feature | Strong | Strong | Strong | Possible | Strong | Never assign to one facet; model all five and familiarity |
| Requests help | Strong | Possible | Strong | Possible | Strong | Separate appropriate process-guidance use from failure/abandonment |
| Persists after error | Strong | Possible | Possible | Possible | Strong | Measure strategy quality and terminal outcome, not duration alone |
| Explores optional branches | Possible | Strong | Strong | Possible | Strong | Requires task relevance and opportunity normalization |
| Reads broadly before action | Possible | Possible | Strong | Strong | Strong | Primary candidate for information processing only after controlling other facets |
| Acts on first promising cue | Possible | Possible | Possible | Strong | Possible | Control cue salience, order, and expertise |
| Backtracks | Possible | Possible | Strong | Strong | Possible | Distinguish exploratory probe from correction after failed commitment |
| Uses tutorial/step list | Possible | Possible | Strong | Strong | Strong | Process learning is primary hypothesis; alternatives remain plausible |
| Self-blames after difficulty | Strong | Weak | Possible | Weak | Possible | Best as rationale evidence for low CSE, with cultural/social controls |
| Avoids ambiguous task-relevant page | Possible | Strong | Possible | Possible | Strong | Treat as motivation × risk candidate |
| Follow-up information queries | Possible | Possible | **Direct A evidence** | Direct null result | Possible | Use for learning; do not use as supported information-processing indicator |
| Fails required action | Strong | Strong | Strong | Strong | Strong | Global usability outcome only |

This matrix is the main reason single-indicator facet assignment is inappropriate. The same behavior can arise through different mechanisms. Construct validity must come from a pattern of measures, controlled elicitation, and multivariate association with survey scores.

---

## 12. Ranked indicator catalogue

Ranking prioritizes directness of facet measurement, reproducibility of the event rule, relevance to web/interactive workflows, and degree of cross-facet ambiguity.

| Rank | Indicator | Intended use | Tier | Status | Reason |
|---:|---|---|---|---|---|
| 1 | Follow-up information-query rate | Process-oriented vs tinkering learning | A | **Ready to adapt** | Direct regression from measured learning style to instrumented event count; exact behavior and direction reported |
| 2 | Purpose-dependent task-relevant activity engagement | Motivation × risk interaction | A | **Ready for factorial adaptation** | Direct Facet Survey profiles and observed engagement; not facet-specific |
| 3 | Action-failure rate (≥60 s or help) | Cross-facet usability outcome | A/B | **Ready to reuse as outcome** | Exact reproducible rule and repeated use; explicitly not a facet indicator |
| 4 | On/off probes, episodes, exploratory/repeated probes | Tinkering behavior family | B | **Ready to adapt and validate** | Precise established event rules and outcome associations; modern learning-facet link still needed |
| 5 | Self-blame versus technology-blame rationale | CSE validation channel | B | **Ready for coded pilot** | Repeated direct qualitative evidence; requires think-aloud/recall and reliability checks |
| 6 | Familiar-feature fallback after difficulty | CSE primary, risk secondary | A in task-specific legacy study; C generally | **Adapt and validate** | Direct task-CSE foundation, but gender moderation and facet overlap |
| 7 | Pre-commitment information coverage | Information-processing candidate | C/B | **Highest-priority new validation** | Close match to construct definition and observable with viewport logs; no direct survey–trace validation |
| 8 | Breadth-before-depth / first-option commitment | Information-processing candidate | C | **High-priority new validation** | Mechanistically specific when workflow is controlled; current evidence is qualitative/theoretical |
| 9 | Alternative-strategy breadth after difficulty | CSE candidate | C/B | **High-priority new validation** | Strong self-efficacy mechanism; strategy taxonomy and expertise controls needed |
| 10 | Explicit-guidance-before-first-attempt | Learning candidate | B/C | **Adapt and validate** | Strong face/theory validity but overlaps with information, risk, and CSE |
| 11 | Uncertain-feature attempt under matched utility | Risk candidate | C/B | **High-priority factorial validation** | Appropriate only when uncertainty is experimentally defined and alternatives matched |
| 12 | Goal-extraneous exploration ratio | Motivation candidate | C/B | **Adapt and validate** | Requires a defensible task/optional-feature ontology; overlaps with learning and risk |
| 13 | Pre-action consequence checking | Risk candidate | C/B | **Adapt and validate** | Mechanistically plausible; comprehensive processing is a strong competing cause |
| 14 | Elaborative rationale proportion | Information-processing validation channel | C | **Use as triangulation** | Online think-aloud precedent, but no individual GenderMag facet link |

No lower-ranked candidate should be used to infer a participant's facet value before it is validated against the Facet Survey.

---

## 13. Unsupported indicators and research gaps

The following ideas are plausible but should not be described as literature-established GenderMag indicators:

| Proposal | Why unsupported or unsafe |
|---|---|
| Raw click count | Conflates interface complexity, error, exploration, expertise, and task length |
| Total completion time | Can reflect reading, confusion, carefulness, latency, motor ability, or distraction; direction is not facet-specific |
| Mouse movement or hover count | No reviewed GenderMag validation; highly interface-dependent |
| Dwell time as "information processed" | Visibility is not attention, and attention is not comprehension |
| Back-button count alone | Can represent selective backtracking, poor navigation, memory failure, or deliberate comparison |
| Number of errors as self-efficacy | Error generation reflects skill and interface difficulty; CSE is belief/coping, not error rate |
| Immediate help request as low CSE | Can be an efficient process-oriented strategy or a rational response to time pressure |
| New-feature click as risk tolerance | Also predicted by technology motivation, tinkering, CSE, and misunderstanding |
| Undo/rollback as risk aversion | Both tolerant experimentation and averse regret can produce it; direction is unresolved |
| Shortest path as task-oriented motivation | Expertise and discoverability can dominate; task-oriented users can take long paths involuntarily |
| Survey replacement by trace clustering | No reviewed evidence that unsupervised trace clusters recover the five validated constructs |
| Inferring facets from gender | Explicitly contrary to GenderMag's facet-centered purpose and invalid at the individual level |

Major research gaps are:

1. a large, preregistered study relating all five continuous survey scores to event logs from the same realistic workflows;
2. replication of Nam et al.'s learning result in non-programming and ordinary web tasks;
3. direct validation of pre-commitment coverage and breadth/depth measures for information processing;
4. controlled technology-risk tasks that distinguish risk from unfamiliarity, confidence, and curiosity;
5. controlled motivation tasks that vary optional technology exploration separately from primary-task value;
6. temporal stability and cross-workflow generalizability of facet–behavior relationships; and
7. evidence that LLM-agent actions express the same construct mechanisms rather than merely matching aggregate event counts.

---

## 14. Required validation before human–LLM comparison

### 14.1 Preserve continuous construct scores

Retain each participant's summed Facet Survey scores. Median-based Abi/Tim labels can be used for plots or balanced recruitment, but should not discard within-group information in the main models. Peer-relative classification is particularly fragile in a homogeneous student or technical sample, as Culas et al. observed.

### 14.2 Pre-register an event ontology

For each workflow, define before seeing data:

- required actions and subgoals;
- optional versus task-relevant features;
- familiar versus unfamiliar routes;
- relevant information units;
- sibling branches and commitment actions;
- difficulty-onset, recovery, help, and abandonment events;
- reversible probes versus substantive state changes; and
- each opportunity denominator.

Without denominators, a user offered ten optional features will appear more exploratory than one offered two.

### 14.3 Model competing facets together

For each candidate behavior, estimate a multilevel model of the form:

```text
indicator ~ CSE + motivation + learning + information_processing + risk
          + prior_experience + task_order + workflow_condition
          + (1 | participant) + (1 | task)
```

Use count, binary, duration, or ordinal link functions appropriate to the outcome. Add theoretically motivated interactions only when powered—especially motivation × purpose clarity and risk × uncertainty. This is the minimum defense against labeling a shared signal "facet-specific."

### 14.4 Build elicitation into workflows

At least two independent opportunities per facet are needed:

- **CSE:** recoverable difficulty with several viable strategies;
- **Motivation:** optional technology exploration separable from the main goal, plus explicit/ambiguous purpose manipulation;
- **Learning:** both step guidance and safe direct manipulation; conversational follow-up opportunity;
- **Information processing:** multiple relevant units and plausible branches before commitment; and
- **Risk:** matched familiar and unfamiliar routes with controlled uncertainty, payoff, effort, and reversibility.

### 14.5 Use action and rationale channels

Collect event logs, final outcomes, and a low-reactivity rationale channel. Concurrent think-aloud is useful but can change information gathering and timing. A strong compromise is event-triggered brief probes or stimulated recall from a screen recording. Develop a codebook and report inter-rater agreement on at least a double-coded subset.

### 14.6 Validate in stages

1. **Pilot:** verify events are observable and opportunities are balanced.
2. **Exploratory human study:** estimate directions and identify cross-facet overlap.
3. **Confirmatory human replication:** preregister retained indicators and coefficients.
4. **LLM study:** give the model the same facet definitions, tasks, visible state, and action constraints.
5. **Human–LLM comparison:** compare outcomes, state/action sequences, and the validated indicator vector. Do not treat textual self-description by the LLM as evidence that the behavior mechanism was instantiated.

### 14.7 Recommended comparison outputs

Once indicators are validated, report at least:

- final outcome match;
- required-subgoal/action-failure match;
- normalized action-sequence edit distance;
- state-visit overlap;
- facet-conditioned indicator distance, standardized on the human distribution; and
- rationale-code agreement, analyzed separately from action agreement.

The primary comparison should be distributional: whether LLM runs conditioned on a profile fall within the corresponding human behavioral distribution—not whether one LLM trajectory exactly copies one participant.

---

## 15. Conclusions for indicator selection

The evidence supports the five facets as measured human constructs and supports several behaviors as candidates. It does not support five simple one-to-one click metrics.

The strongest initial human validation battery is:

1. follow-up information-query rate and information-before-modification for learning;
2. on/off probe, episode, repeated/exploratory, and pauseful-tinkering measures for learning quality;
3. pre-commitment coverage, breadth-before-depth, first-option commitment, and backtracking for information processing;
4. alternative-strategy breadth, familiar fallback, terminal response, and attribution rationale for CSE;
5. purpose-dependent engagement and post-goal optional exploration for motivation; and
6. matched-utility unfamiliar choice and pre-action consequence checking for risk.

Action failure should be retained as a global usability outcome across all profiles. Purpose-dependent engagement should initially be treated as a motivation–risk interaction. Unfamiliar-feature use should initially be treated as a shared signal of CSE, motivation, learning, and risk.

Only after the human study shows that a candidate relates to its intended facet while competing facets and experience are controlled should it enter the project's final operational definition set.

---

## Bibliography

Anderson, A., Noa Guevara, J., Moussaoui, F., Li, T., Vorvoreanu, M., & Burnett, M. (2024). Measuring user experience inclusivity in Human–AI interaction via five user problem-solving styles. *ACM Transactions on Interactive Intelligent Systems, 14*(3), Article 21. [https://doi.org/10.1145/3663740](https://doi.org/10.1145/3663740)

Arcand, M., & Nantel, J. (2012). Uncovering the nature of information processing of men and women online: The comparison of two models using the think-aloud method. *Journal of Theoretical and Applied Electronic Commerce Research, 7*(2), 106–120. [https://doi.org/10.4067/S0718-18762012000200010](https://doi.org/10.4067/S0718-18762012000200010)

Bandura, A. (1986). *Social Foundations of Thought and Action: A Social Cognitive Theory*. Prentice-Hall.

Beckwith, L., Burnett, M., Wiedenbeck, S., Cook, C., Sorte, S., & Hastings, M. (2005). Effectiveness of end-user debugging software features: Are there gender issues? In *CHI 2005*, 869–878. [https://doi.org/10.1145/1054972.1055094](https://doi.org/10.1145/1054972.1055094)

Beckwith, L., Kissinger, C., Burnett, M., Wiedenbeck, S., Lawrance, J., Blackwell, A., & Cook, C. (2006). Tinkering and gender in end-user programmers' debugging. In *CHI 2006*, 231–240. [https://doi.org/10.1145/1124772.1124808](https://doi.org/10.1145/1124772.1124808)

Bravo-Lillo, C., Cranor, L. F., Komanduri, S., Downs, J. S., Reeder, R. W., Schechter, S., & Sleeper, M. (2013). Your attention please: Designing security-decision UIs to make genuine risks harder to ignore. In *SOUPS 2013*. [USENIX paper page](https://www.usenix.org/conference/soups2013/technical-sessions/presentation/bravo-lillo)

Burnett, M., Fleming, S. D., Iqbal, S., Venolia, G., Rajaram, V., Farooq, U., Grigoreanu, V., & Czerwinski, M. (2010). Gender differences and programming environments: Across programming populations. In *ESEM 2010*. [https://doi.org/10.1145/1852786.1852824](https://doi.org/10.1145/1852786.1852824)

Burnett, M., Beckwith, L., Wiedenbeck, S., Fleming, S. D., Cao, J., Park, T. H., Grigoreanu, V., & Rector, K. (2011). Gender pluralism in problem-solving software. *Interacting with Computers, 23*(5), 450–460. [https://doi.org/10.1016/j.intcom.2011.06.004](https://doi.org/10.1016/j.intcom.2011.06.004)

Burnett, M., Stumpf, S., Macbeth, J., Makri, S., Beckwith, L., Kwan, I., Peters, A., & Jernigan, W. (2016). GenderMag: A method for evaluating software's gender inclusiveness. *Interacting with Computers, 28*(6), 760–787. [https://doi.org/10.1093/iwc/iwv046](https://doi.org/10.1093/iwc/iwv046)

Charness, G., & Gneezy, U. (2012). Strong evidence for gender differences in risk taking. *Journal of Economic Behavior & Organization, 83*(1), 50–58. [https://doi.org/10.1016/j.jebo.2011.06.007](https://doi.org/10.1016/j.jebo.2011.06.007)

Chatterjee, A., Letaw, L., Garcia, R., Reddy, D. U., Choudhuri, R., Kumar, S. S., Morreale, P., Sarma, A., & Burnett, M. (2022). Inclusivity bugs in online courseware: A field study. In *ICER 2022*, 356–372. [https://doi.org/10.1145/3501385.3543973](https://doi.org/10.1145/3501385.3543973)

Chatterjee, A., Choudhuri, R., Sarkar, M., Chattopadhyay, S., Liu, D., Hedaoo, S., Burnett, M., & Sarma, A. (2024). Debugging for inclusivity in online CS courseware: Does it work? In *ICER 2024*. [https://doi.org/10.1145/3632620.3671117](https://doi.org/10.1145/3632620.3671117)

Compeau, D. R., & Higgins, C. A. (1995). Computer self-efficacy: Development of a measure and initial test. *MIS Quarterly, 19*(2), 189–211. [https://doi.org/10.2307/249688](https://doi.org/10.2307/249688)

Culas, F., Singh, A., Arankalle, A., Dhopade, P., & Blincoe, K. (2026). Newcomers' experiences during debugging: A cognitive inclusivity perspective using GenderMag. *Information and Software Technology, 190*, 107932. [https://doi.org/10.1016/j.infsof.2025.107932](https://doi.org/10.1016/j.infsof.2025.107932)

Darley, W. K., & Smith, R. E. (1995). Gender differences in information processing strategies: An empirical test of the selectivity model in advertising response. *Journal of Advertising, 24*(1), 41–56. [https://doi.org/10.1080/00913367.1995.10673467](https://doi.org/10.1080/00913367.1995.10673467)

Dohmen, T., Falk, A., Huffman, D., Sunde, U., Schupp, J., & Wagner, G. G. (2011). Individual risk attitudes: Measurement, determinants, and behavioral consequences. *Journal of the European Economic Association, 9*(3), 522–550. [https://doi.org/10.1111/j.1542-4774.2011.01015.x](https://doi.org/10.1111/j.1542-4774.2011.01015.x)

Durndell, A., & Haag, Z. (2002). Computer self efficacy, computer anxiety, attitudes towards the Internet and reported experience with the Internet, by gender, in an East European sample. *Computers in Human Behavior, 18*(5), 521–535. [https://doi.org/10.1016/S0747-5632(02)00006-7](https://doi.org/10.1016/S0747-5632(02)00006-7)

Grigoreanu, V., Cao, J., Kulesza, T., Bogart, C., Rector, K., Burnett, M., & Wiedenbeck, S. (2008). Can feature design reduce the gender gap in end-user software development environments? In *VL/HCC 2008*, 149–156. [https://doi.org/10.1109/VLHCC.2008.4639077](https://doi.org/10.1109/VLHCC.2008.4639077)

Guizani, M., Steinmacher, I., Emard, J., Fallatah, A., Burnett, M., & Sarma, A. (2022). How to debug inclusivity bugs? A debugging process with information architecture. In *ICSE-SEIS 2022*, 90–101. [https://doi.org/10.1145/3510458.3513009](https://doi.org/10.1145/3510458.3513009)

Hamid, M. M., Chatterjee, A., Guizani, M., Anderson, A., Moussaoui, F., Yang, S., Escobar, I. T., Sarma, A., & Burnett, M. (2024). How to measure diversity actionably in technology. In *Equity, Diversity, and Inclusion in Software Engineering*, chapter 27. Apress. [https://doi.org/10.1007/978-1-4842-9651-6_27](https://doi.org/10.1007/978-1-4842-9651-6_27)

Meyers-Levy, J., & Maheswaran, D. (1991). Exploring differences in males' and females' processing strategies. *Journal of Consumer Research, 18*(1), 63–70. [https://doi.org/10.1086/209241](https://doi.org/10.1086/209241)

Nam, D., Macvean, A., Hellendoorn, V. J., Vasilescu, B., & Myers, B. A. (2024). Using an LLM to help with code understanding. In *ICSE 2024*, Article 97, 1–13. [https://doi.org/10.1145/3597503.3639187](https://doi.org/10.1145/3597503.3639187)

O'Brien, H. L. (2010). The influence of hedonic and utilitarian motivations on user engagement: The case of online shopping experiences. *Interacting with Computers, 22*(5), 344–352. [https://doi.org/10.1016/j.intcom.2010.04.001](https://doi.org/10.1016/j.intcom.2010.04.001)

O'Brien, H. L., & Toms, E. G. (2010). The development and evaluation of a survey to measure user engagement. *Journal of the American Society for Information Science and Technology, 61*(1), 50–69. [https://doi.org/10.1002/asi.21229](https://doi.org/10.1002/asi.21229)

Schmidt, P., & Biessmann, F. (2020). Calibrating human–AI collaboration: Impact of risk, ambiguity and transparency on algorithmic bias. In *IUI 2020*. [https://doi.org/10.1145/3377325.3377487](https://doi.org/10.1145/3377325.3377487)

Stumpf, S., Peters, A., Bardzell, S., Burnett, M., Busse, D., Cauchard, J., & Churchill, E. (2020). Gender-inclusive HCI research and design: A conceptual review. *Foundations and Trends in Human–Computer Interaction, 13*(1), 1–69. [https://doi.org/10.1561/1100000056](https://doi.org/10.1561/1100000056)

Vorvoreanu, M., Zhang, L., Huang, Y.-H., Hilderbrand, C., Steine-Hanson, Z., & Burnett, M. (2019). From gender biases to gender-inclusive design: An empirical investigation. In *CHI 2019*, Article 53, 1–14. [https://doi.org/10.1145/3290605.3300283](https://doi.org/10.1145/3290605.3300283)

Weber, E. U., Blais, A.-R., & Betz, N. E. (2002). A domain-specific risk-attitude scale: Measuring risk perceptions and risk behaviors. *Journal of Behavioral Decision Making, 15*(4), 263–290. [https://doi.org/10.1002/bdm.414](https://doi.org/10.1002/bdm.414)

GenderMag Project. (2026). *Research bibliography*. Evidence cut-off version accessed 10 August 2026. [https://gendermag.org/research.php](https://gendermag.org/research.php)

GenderMag Project. (2026). *The foundations of GenderMag facets*. Evidence cut-off version accessed 10 August 2026. [https://gendermag.org/foundations.php](https://gendermag.org/foundations.php)

GenderMag Project. (2026). *GenderMag Design Catalog*. Evidence cut-off version accessed 10 August 2026. [https://gendermag.org/dc/](https://gendermag.org/dc/)

---

## Appendix A — Extraction template for the next selection phase

When candidates are discussed facet by facet, record decisions in this table; do not transfer them to the running decision document until accepted.

| Field | Entry |
|---|---|
| Facet | |
| Candidate indicator | |
| Accepted / rejected / revise | |
| Construct mechanism | |
| Exact event rule | |
| Opportunity denominator | |
| Expected direction | |
| Required workflow affordance | |
| Competing explanations | |
| Human validation model | |
| Evidence tier and sources | |
| LLM-observability constraints | |
| Final wording approved for decision document | |

## Appendix B — Review-level cautions

1. "Facet value associated with a failure" is not the same as "failure measures that facet."
2. A design change that helps one facet group does not prove the targeted facet caused every original difficulty.
3. Median splits are descriptive conveniences, not natural construct boundaries.
4. Think-aloud data can reveal mechanisms but can also alter timing and information processing.
5. Event definitions must be bound to interface state and opportunity; raw counts do not transfer cleanly across workflows.
6. The human construct should be measured independently of the behavior used to evaluate the LLM. Otherwise the study becomes circular.
7. Matching a human trace does not by itself establish matching cognition; conclusions should be limited to behavioral mimicry under the observed conditions.
