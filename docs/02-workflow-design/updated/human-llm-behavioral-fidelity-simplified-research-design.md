# Human–LLM Behavioral Fidelity Study: Simplified Research Design

## 1. Study objective

The study investigates how well Large Language Models (LLMs), when conditioned on independently measured GenderMag facet profiles, reproduce the web-interaction behavior of humans with corresponding profiles.

The primary research question is:

> **Which of the five GenderMag facets can an LLM reproduce most faithfully in terms of human web-interaction behavior and usability outcomes?**

The five GenderMag facets are:

1. computer self-efficacy;
2. motivation for technology use;
3. process-oriented versus tinkering learning;
4. comprehensive versus selective information processing; and
5. risk-averse versus risk-tolerant technology use.

These facet values are measured independently using the validated GenderMag Facet Survey. Workflow behavior is therefore treated as an outcome, not as the source of the participant's facet values.

---

## 2. Core study structure

The study has three conceptually separate components.

### A. Facet measurement

Each human participant completes the GenderMag Facet Survey.

This produces a five-dimensional profile:

\[
X_i = (x_{i1}, x_{i2}, x_{i3}, x_{i4}, x_{i5})
\]

The survey is the construct measurement. Workflow behavior does not redefine or assign these values.

### B. Behavioral elicitation

Participants complete a small set of controlled web-usability workflows.

The workflows create meaningful opportunities for different interaction behaviors, including:

- gathering more or less information before acting;
- committing early or reconsidering;
- using guidance or acting directly;
- exploring optional functionality or focusing only on the task goal;
- checking consequences before uncertain actions;
- trying different strategies after difficulty;
- requesting help;
- backtracking or recovering; and
- completing, incorrectly finishing, or abandoning the task.

These behaviors are observed without assuming that any single action uniquely represents a GenderMag facet.

### C. Human–LLM behavioral comparison

LLM agents receive:

- the same task;
- the same task-relevant interface state and available semantic actions; and
- a representation of a five-facet GenderMag profile.

The LLM does not receive the human participant's workflow actions, trajectory, or rationales.

Each profile–workflow condition can be run repeatedly so that the LLM produces a behavioral distribution rather than a single trajectory.

---

## 3. Role of the workflows

The workflows are **facet-sensitive behavioral environments**, rather than independent facet-measurement instruments.

Their purpose is to create controlled opportunities in which theoretically relevant interaction behaviors can occur.

The study does not need to assume that a workflow “measures” one particular facet. Instead, the independently measured survey scores are related empirically to observed behavior across the workflows.

The portfolio should collectively expose several broad behavioral opportunity families:

| Opportunity family | Example behaviors |
|---|---|
| Information acquisition | information coverage, comparison, breadth before commitment |
| Commitment and reconsideration | early selection, revision, backtracking |
| Guidance and experimentation | structured help, direct manipulation, reversible probing |
| Optional exploration | task-focused completion versus non-required feature use |
| Technological uncertainty | consequence checking, clarification, familiar/unfamiliar route use |
| Difficulty and recovery | persistence, help, strategy switching, successful recovery, abandonment |

The workflows should remain diverse enough that behavioral relationships can be examined across different ordinary web-interaction contexts.

---

## 4. Human behavioral model

For each participant, the study observes a behavioral trace \(Y_i\) while already knowing the participant's independently measured facet profile \(X_i\).

The human phase therefore estimates relationships of the form:

\[
P_H(Y \mid X, W)
\]

where:

- \(X\) is the five-dimensional GenderMag profile;
- \(W\) is the workflow; and
- \(Y\) is the observed behavior.

All five facet values can be considered simultaneously because the same behavior may plausibly have several explanations.

For example, optional exploration could relate to motivation, but it could also relate to tinkering, self-efficacy, curiosity, or risk tolerance. The human data determine which relationships are actually supported.

---

## 5. LLM behavioral model

The LLM receives a facet profile represented in a controlled form and completes the same workflows.

For a given profile and workflow, repeated runs estimate:

\[
P_A(Y \mid X, W)
\]

where \(P_A\) is the agent's behavioral distribution.

The central comparison is therefore between:

\[
P_H(Y \mid X, W)
\quad \text{and} \quad
P_A(Y \mid X, W)
\]

The study asks whether variation in a particular facet produces corresponding variation in human and agent behavior.

---

## 6. Behavioral fidelity

Behavioral fidelity can be evaluated at more than one level.

### Next-action similarity

The study can measure whether the LLM selects actions similar to humans from matched interface states.

This provides a useful local behavioral measure.

### Higher-level behavioral similarity

The stronger analysis compares distributions of meaningful behavior, including:

- route choices;
- information acquisition;
- commitment points;
- reversals;
- help use;
- optional exploration;
- recovery strategies;
- task outcomes; and
- action or state sequences.

The primary target is therefore not exact reproduction of one individual's trajectory. Multiple valid paths can lead to the same outcome.

The central question is whether the LLM reproduces the **conditional behavioral distributions** associated with different facet profiles.

---

## 7. Comparing fidelity across facets

The five facets can be compared by examining how faithfully the agent reproduces the human relationship between a facet and behavior.

Conceptually, for facet \(j\):

\[
\text{Human effect of } x_j \text{ on behavior}
\quad \leftrightarrow \quad
\text{Agent effect of } x_j \text{ on behavior}
\]

A facet is reproduced more faithfully when the agent shows behavioral changes across that facet that resemble the changes observed among humans, while accounting for the other facet values and task conditions.

This supports a study-level comparison of which of the five GenderMag facets are most faithfully represented in LLM behavior.

---

## 8. Participant rationales

A limited set of post-task rationales can be collected for important decisions.

Rationales are secondary mechanism evidence.

They can help distinguish different explanations for the same observed action. For example, inspecting additional information before an uncertain action could reflect concern about consequences, a preference for comprehensive information, or simple confusion.

The roles of the three data sources are therefore distinct:

- **Facet Survey:** measures the participant's GenderMag profile.
- **Behavioral trace:** provides the primary interaction outcomes.
- **Rationale:** provides secondary evidence about why selected actions may have occurred.

Rationales are not used to assign facet values.

---

## 9. Workflow specification requirements

Although workflows do not function as facet tests, they still require precise experimental specification.

Each workflow should define:

- a clear and natural participant goal;
- fixed fictional content;
- objective or defensibly scorable outcomes;
- meaningful alternative actions or routes;
- what information is initially visible and what can be discovered;
- reversible and irreversible actions;
- deterministic feedback;
- completion, incorrect finishing, abandonment, and technical invalidity;
- the interaction states and transitions needed for exact replay; and
- semantic human–LLM parity.

The workflows should be experimentally exact while remaining theoretically modest about what any individual action means.

---

## 10. Human–LLM equivalence

Humans and agents do not need identical sensory representations, but they must receive equivalent task-relevant information and action opportunities.

For matched states, both actor types should have access to:

- the same task instructions;
- the same currently available information;
- the same substantive choices;
- the same deterministic system feedback;
- the same ability to backtrack, seek help, finish, or abandon; and
- the same objective outcome criteria.

Hidden information for humans must remain hidden from agents.

---

## 11. Profile conditioning

The LLM is conditioned on a representation of the participant's five GenderMag facets.

The exact encoding remains a methodological decision.

Possible representations include:

- facet names, definitions, and continuous or normalized scores;
- interpretable relative descriptions of each measured value; or
- a richer representation derived from the survey.

The primary conditioning representation should remain clearly tied to the five GenderMag constructs.

Raw survey-item responses may be considered as a secondary conditioning variant, but they represent more information than the five final facet scores alone.

---

## 12. Use of individual participants

Individual participants can be used for illustrative or secondary participant-level comparisons, but the main study target is distributional.

A participant with an extreme score on one facet is still characterized by:

- four other facet values;
- prior experience;
- skill;
- familiarity; and
- individual behavioral variation.

Accordingly, facet fidelity is best assessed from the relationship between facet values and behavior across the participant population rather than by treating a single extreme participant as the unique representative of a facet.

---

## 13. Overall methodological logic

The study can be summarized as:

\[
\text{GenderMag Survey}
\rightarrow
\text{Five-dimensional human facet profile}
\]

\[
\text{Facet profile}
+
\text{controlled workflows}
\rightarrow
\text{human behavioral distributions}
\]

\[
\text{same facet representation}
+
\text{same workflows}
\rightarrow
\text{LLM behavioral distributions}
\]

\[
\text{human–LLM distributional comparison}
\rightarrow
\text{facet-conditioned behavioral fidelity}
\]

The central empirical question is not whether a workflow itself constitutes a validated measure of a particular facet.

It is whether independently measured facet differences are associated with behavioral differences in humans, and whether facet-conditioned LLM agents reproduce those same behavioral patterns across controlled web interactions.
