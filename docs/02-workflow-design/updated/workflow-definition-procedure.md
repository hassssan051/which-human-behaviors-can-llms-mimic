# Procedure for Defining a Controlled Web Workflow

## Purpose

Each workflow is defined as a **controlled experimental interaction**, not as a test that independently assigns or measures a GenderMag facet.

The workflow must be precise enough that:

- humans and LLM agents can receive semantically equivalent task conditions;
- meaningful behavioral variation can occur naturally;
- every important decision can later be reconstructed; and
- the interaction can be implemented without changing its research logic.

The guiding principle is:

> **Exact interaction specification, light construct attribution, exhaustive logging deferred.**

## Workflow-definition procedure

### Step 1 — Define the task goal
Specify what the actor is trying to accomplish, the exact participant-facing task instructions, and what counts as successful completion. The goal should be natural, realistic, and objectively or defensibly scorable.

### Step 2 — Fix the task content
Define all controlled fictional entities, supplied facts, options, constraints, and task-relevant values. Avoid unnecessary specialist knowledge, subjective preference, or domain expertise.

### Step 3 — Define the information structure
Specify what is initially visible, what information can be discovered, how it becomes visible, and what remains hidden until the actor takes an action. Information exposure must not be treated as attention or comprehension.

### Step 4 — Define meaningful alternatives
Identify genuinely viable ways the actor can proceed. Alternatives may include direct action versus guidance, broader information gathering versus earlier commitment, different navigation routes, optional exploration, or alternative recovery strategies.

### Step 5 — Define states and transitions
Specify every substantive actor-visible state, the information and actions available in it, and the deterministic state produced by each action.

### Step 6 — Define commitment and reversibility
Classify important actions as exploratory, reversible, provisional commitments, or final commitments. Reversals should preserve enough interaction history for later reconstruction.

### Step 7 — Define outcomes and endings
Distinguish correct completion, incorrect completion, explicit abandonment, administrative stopping, and technical invalidity. Task completion and workflow termination should be separate when post-completion behavior matters.

### Step 8 — Define deterministic feedback
Specify task-relevant confirmations, validation messages, errors, previews, help responses, and recovery feedback. Feedback must not reveal a preferred behavioral strategy.

### Step 9 — Establish human–LLM semantic parity
For every matched state, humans and agents must receive equivalent task instructions, task-relevant information, substantive actions, deterministic feedback, and outcome criteria. Sensory representation may differ, but hidden information for humans must remain hidden from agents.

### Step 10 — Define minimum semantic observability
Specify what must later be reconstructable: the presented state, exposed information, available actions, selected action, resulting state, commitments and reversals, help or recovery behavior, and final ending.

Do **not** yet define exhaustive event fields, formulas, coding rules, or missing-value encodings. Those belong to the later observation-schema stage.

## Workflow-definition layers

| Layer | What we define |
|---|---|
| **1. Task purpose** | What the actor is trying to accomplish, in normal participant-facing language. |
| **2. Fixed task content** | All facts, options, constraints, and fictional content the actor may need. |
| **3. Information structure** | What is initially visible, what is optional/discoverable, and what remains hidden until an action exposes it. |
| **4. Meaningful alternatives** | The genuinely viable ways the actor can proceed—not one correct path plus decoys. |
| **5. State and transition contract** | The substantive states, available actions in each state, and deterministic consequences of those actions. |
| **6. Commitment and reversibility** | Which actions are exploratory/reversible, which constitute provisional commitment, and which are final. |
| **7. Task outcome** | What constitutes correct completion, incorrect completion, abandonment, and other relevant endings. |
| **8. Feedback** | Exactly what the system tells the actor after important actions, including errors or confirmations. |
| **9. Human–LLM parity** | The task-relevant information and semantic actions that must be equivalent for both actor types. |
| **10. Minimum reconstructable trace** | The facts that must later let us reconstruct what the actor saw, what choices were available, what they did, and what happened afterward. |

## Flowchart

```mermaid
flowchart TD
    A[Define actor goal] --> B[Fix controlled task content]
    B --> C[Define information structure]
    C --> D[Create meaningful alternative actions]
    D --> E[Specify actor-visible states and transitions]
    E --> F[Define commitment and reversibility]
    F --> G[Define outcomes and endings]
    G --> H[Specify deterministic feedback]
    H --> I[Check human-LLM semantic parity]
    I --> J[Define minimum semantic observability]
    J --> K[Freeze exact interaction specification]
    K --> L[Later: observation schema and exhaustive logging rules]
```

## Construct-attribution rule

Workflow design should remain theoretically informed but should not assume that a particular action uniquely represents a particular GenderMag facet.

A short workflow-level rationale is sufficient:

> The workflow creates controlled opportunities for theoretically relevant web-interaction behaviors to vary. Associations between those behaviors and GenderMag facets are established empirically using independently measured Facet Survey values.

Accordingly:

- the survey measures the facets;
- workflows elicit behavior;
- behavioral traces are outcomes; and
- rationales provide secondary mechanism evidence.

## Completion criterion

A workflow is sufficiently defined when:

1. the task goal and correct outcome are unambiguous;
2. all task-relevant information is fixed;
3. meaningful alternatives exist;
4. every substantive state and action has a deterministic transition;
5. reversibility and commitments are clear;
6. endings are distinguishable;
7. humans and agents can receive semantically equivalent opportunities; and
8. all important decisions can later be reconstructed without changing the interaction.

At that point, the workflow can proceed to implementation and the observation-schema stage.
