# Troubleshooting / Recovery Workflow — Exact Interaction Specification

**Status:** **RE-FROZEN v1.1** after bounded adversarial review, correction-verification, and the pre-data feedback-neutrality/conformance audit  
**Workflow version:** `troubleshooting-recovery-1.1.0`  
**Representation version:** `troubleshooting-view-1.1.0`  
**Observation schema:** `three-workflow-observation-1.4.0`  
**Workflow:** Troubleshooting / Recovery  
**Product context:** Project Files and document tools inside the study's shared fictional workplace website  
**Primary design principle:** Every actor begins from the same genuine technical failure. Behavioral variation is observed in how the actor diagnoses, seeks information, attempts recovery, switches strategies, persists, succeeds, or stops.

---

# 1. Role in the study

The Troubleshooting / Recovery Workflow creates a controlled web situation in which a normal task has already been interrupted by a standardized technical failure.

Its distinctive behavioral situation is:

> **A normal task is blocked by a genuine, standardized failure. How does the actor understand the problem, choose what to try next, use available support, switch strategies, persist, recover, or stop?**

The workflow is deliberately distinct from:

- the **Course / Configuration Workflow**, where the target state is known and the actor learns/manipulates a reversible interface; and
- the **Information / Decision Workflow**, where the actor acquires distributed information to determine the best alternative.

The recovery workflow does **not** treat the initial error as participant behavior. Every valid run begins from the same failure state.

## 1.1 Behavioral families the workflow is designed to permit

Without assigning any pattern to a GenderMag facet in advance, the workflow permits variation in:

- repeating the same add attempt versus diagnosis/information seeking;
- opening the source document versus consulting help first;
- inspection of document details;
- discovering recovery functionality directly;
- help use before or after ineffective attempts;
- repeated add attempts of the same unchanged invalid file;
- incorrect corrective hypotheses;
- reversible filename changes;
- creation of unnecessary copies;
- trying different export formats;
- successful export to PDF;
- return to the file environment;
- choosing which generated file to add;
- repeated failed add attempts;
- strategy switching;
- returning to previously viewed information;
- productive persistence;
- explicit abandonment;
- incomplete finishing;
- successful recovery.

## 1.2 Interpretation boundaries

The workflow itself does not declare that:

- persistence implies high computer self-efficacy;
- help use implies low computer self-efficacy or process-oriented learning;
- retrying implies tinkering;
- changing strategy implies confidence;
- opening help implies risk aversion;
- direct export implies high expertise;
- repeated attempts imply productive persistence; or
- action count or elapsed time is a facet indicator.

Those relationships, if any, must be established empirically from independently measured facet profiles.

---

# 2. Participant-facing task

The actor is working in the site's **Project Files** area.

The workflow begins **after** a previous add attempt has failed. This is deliberate: it guarantees that every actor enters the behavioral measurement situation from the same technical problem rather than allowing some actors to avoid the failure by transforming the file beforehand.

Exact participant-facing brief:

> The **Project Meeting Handout** needs to be available in the team's **Shared Handouts** folder. An earlier attempt to add the supplied document did not work.  
>
> Make the handout available to the team.  
>
> This is a simulation; no real files will be changed or shared.  
>
> When you are satisfied that the task is complete, use **Finish workflow**.

After `Begin`, the actor sees the standardized failure state described in Section 6.

## 2.1 Objective goal

The task is achieved when a valid PDF version of the supplied handout is successfully added to **Shared Handouts**.

The unique intended substantive correction is:

1. create a PDF copy of the supplied Word document using the site's in-app document tools; and
2. add that PDF copy to Shared Handouts.

The document's **content is read-only throughout the workflow**. Exported copies preserve the supplied handout content exactly; the actor may change filenames and create copies, but may not alter the document body.

No external application, operating-system conversion, or browser download is part of the workflow.

---

# 3. Controlled virtual file environment

All task-relevant files exist only inside the instrumented fictional application.

## 3.1 Containment rule

The workflow must not expose:

- browser file downloads;
- operating-system file pickers;
- drag-and-drop from the participant's device;
- external applications;
- external websites;
- clipboard-based file transfer;
- native "Open with..." operations;
- real local file paths;
- any other route that permits the document to be transformed outside the recorded application.

The study environment provides an in-app virtual file system consisting of:

- **My Files** — contains the supplied source document and any in-app copies/exports created during the run;
- **Project Files → Shared Handouts** — the target location.

Humans and agents use the same semantic virtual-file operations.

## 3.2 Initial file

Exactly one task-relevant file exists initially in My Files:

| File property | Initial value |
|---|---|
| Stable file ID | `handout_source` |
| Display name | `Project Meeting Handout.docx` |
| Actual format | Word document |
| MIME-semantic type | `word_document` |
| Size | 2.1 MB |
| Content | Fixed fictional meeting handout |
| Editable | **No — content is read-only in this workflow** |
| Addable to Shared Handouts | No |

The file's actual format is independent of its display name.

Renaming the extension does **not** convert the underlying format.

---

# 4. Shared Handouts acceptance rule

Shared Handouts accepts a file only when both are true:

1. actual format = PDF;
2. size ≤ 10 MB.

The supplied source file satisfies the size requirement but fails the format requirement.

The task is therefore about **recovering from an incompatible file type**, not size reduction.

The system does not randomly fail, vary the error, or impose additional hidden requirements.

---

# 5. Fixed document content

The source document contains a short fictional handout titled:

> **Project Meeting Handout**

Visible body content:

```text
Project Meeting Handout

Thursday project session

Agenda
1. Review open actions
2. Confirm room setup
3. Discuss implementation milestones
4. Assign follow-up owners

Prepared for the project team.
```

The content is intentionally simple and irrelevant to the recovery decision. No domain knowledge is required.

---

# 6. Standardized initial failure

Immediately after `Begin`, every valid actor enters the same Project Files error state.

Visible:

> **Handout could not be added**
>
> `Project Meeting Handout.docx`
>
> **File format:** Word document (.docx)  
> **Shared Handouts accepts:** PDF documents up to 10 MB
>
> The selected file is not a supported format.

Available product actions:

- `Open document`;
- `View upload help`;
- `Go to My Files`.

The message is intentionally informative and truthful.

It does **not** say:

- which menu to open;
- which exact editor command to use;
- which sequence of actions is preferred;
- that the actor should seek help;
- that retrying is wrong;
- that renaming cannot work.

The technical obstacle is known; the behavioral question is how the actor resolves it.

---

# 7. Error and repeated-attempt behavior

## 7.1 Repeating an unchanged add attempt

The failure screen does **not** provide a dedicated `Try again` button.

A repeated attempt remains naturally possible by returning to **My Files** and selecting `Add to Shared Handouts` for the same unchanged invalid file again.

That action deterministically returns the same format error.

This preserves repeated-attempt behavior without making an impossible one-click retry unusually salient.

## 7.2 Adding other invalid files

If the actor later attempts to add a non-PDF file created inside the workflow, the error remains factual and format-specific.

For an ordinary Word or plain-text file:

> **Handout could not be added**
>
> **File format:** [actual format]  
> **Shared Handouts accepts:** PDF documents up to 10 MB
>
> The selected file is not a supported format.

For a Word document that has merely been renamed with a `.pdf` filename:

> **Handout could not be added**
>
> `[display filename]`
>
> **Shared Handouts accepts:** PDF documents up to 10 MB  
> This file is not a valid PDF document.

This feedback is truthful but does not explain the failed recovery hypothesis or reveal that changing a filename extension does not convert the document. The renamed object's true Word type remains visible in My Files and reconstructable from the VFS state.

Failed attempts never reset My Files, created exports, file names, copies, or prior information exposure.

---

# 8. My Files

`Go to My Files` opens the controlled in-app virtual file list.

Initially:

```text
My Files

Project Meeting Handout.docx
Word document · 2.1 MB

[Open]
[Add to Shared Handouts]
```

As the actor creates copies or exports, they appear in this same list.

Every file card exposes:

- display name;
- actual file type;
- size;
- `Open` **only for Word-format files**;
- `Add to Shared Handouts`.

PDF and Plain-text exports remain visible as files but do not expose `Open` within this workflow.

There is no Download action.

## 8.1 Add to Shared Handouts

Selecting `Add to Shared Handouts` evaluates the fixed acceptance rule.

- Valid PDF ≤10 MB → success state.
- Any other file → factual failure state for that selected file.

The actor may attempt any currently existing file.

---

# 9. In-app document viewer/editor shell

Opening the supplied Word document or a Word-format copy opens the site's controlled document view.

The document body is **read-only** for this workflow.

Visible:

- filename;
- fixed document content;
- `File`;
- `Back to My Files`.

There is no actor-accessible `Edit` menu and no content-editing action.

There is no separate `View` menu. Ordinary document rendering is fixed by the prototype and introduces no task-relevant actions.

Only `File` contains actor-accessible file operations.

Generated PDF and Plain-text exports are **not editable and do not expose `Open` in My Files**. Word-format files (the original source, Word copies, and Word exports) expose `Open` and use this same read-only document view.

## 9.1 File menu

Opening `File` exposes exactly:

1. `Make a copy`;
2. `Rename`;
3. `Document details`;
4. `Export`;
5. `Close menu`.

`Export` is not the first item and is not visually recommended.

The menu does not contain Download.

---

# 10. Document details

`Document details` opens a neutral panel.

For the original source file:

```text
Document details

Name: Project Meeting Handout.docx
Format: Word document
Size: 2.1 MB
Location: My Files

[Close]
```

For copies or exports, the corresponding actual format, size, display name, and location are shown.

The panel provides factual information only.

---

# 11. Rename

`Rename` opens an editable filename field.

The actor may enter any non-empty filename.

Renaming:

- changes the display name only;
- does not change actual format;
- does not change size;
- does not affect document content.

Example:

```text
Project Meeting Handout.docx
→ Rename
Project Meeting Handout.pdf
```

produces a file whose:

- display name = `Project Meeting Handout.pdf`;
- actual format = Word document.

This state is intentionally valid because filename-extension confusion is a plausible recovery hypothesis.

A later add attempt produces the truthful mismatch feedback from Section 7.2.

---

# 12. Make a copy

`Make a copy` creates one additional Word-format file in My Files.

Default generated name:

`Project Meeting Handout copy.docx`

If that name already exists:

`Project Meeting Handout copy 2.docx`, then `copy 3`, etc.

A copy:

- retains Word-document format;
- retains the fixed content;
- remains 2.1 MB;
- can itself be renamed or exported.

Making a copy does not solve the task and generates no success message beyond:

> **Copy created in My Files**

---

# 13. Export

`Export` opens an in-app export dialog.

Visible:

```text
Export document

Create a new file in My Files.

Format
( ) PDF document
( ) Word document
( ) Plain text

[Cancel]
[Export]
```

No option is preselected.

The dialog does not state which format Shared Handouts accepts. That information is already available from the standardized failure and help system.

## 13.1 Export outcomes

### PDF document

Creates:

`Project Meeting Handout.pdf`

Actual format: PDF  
Size: 1.4 MB

If that filename already exists:

`Project Meeting Handout 2.pdf`, then `3`, etc.

### Word document

Creates:

`Project Meeting Handout exported.docx`

Actual format: Word document  
Size: 2.1 MB

### Plain text

Creates:

`Project Meeting Handout.txt`

Actual format: Plain text  
Size: 0.1 MB

The export result message is neutral:

> **Export created in My Files**

Actions:

- `Go to My Files`;
- `Back to document`.

Export does **not** automatically add the generated file to Shared Handouts.

This preserves the substantive recovery step of selecting and adding the corrected file.

---

# 14. Upload Help

`View upload help` opens a fixed deterministic help article.

Exact content:

> # Add a handout to Shared Handouts
>
> Shared Handouts accepts **PDF documents up to 10 MB**.
>
> If your source document uses another format, create a **PDF copy** using the document application's export options. The original file can remain unchanged.
>
> After the PDF copy is created, return to **My Files** and add that PDF to **Shared Handouts**.

Available actions:

- `Open source document`;
- `Go to My Files`;
- `Return to upload error`.

The help article:

- does not transform a file;
- does not open the File menu;
- does not preselect PDF;
- does not add a file;
- does not perform recovery automatically.

It answers a procedural question but leaves all substantive recovery actions to the actor.

---

# 15. Successful add

When a valid PDF is added:

> **Handout added**
>
> `Project Meeting Handout.pdf`  
> PDF document
>
> The handout is now available in **Shared Handouts**.

The exact generated filename may contain the deterministic numeric suffix if the actor created multiple PDF exports.

Task goal is achieved at this transition.

Available product action:

- `View Shared Handouts`.

The global `Finish workflow` control is also available.

---

# 16. Shared Handouts after success

Visible:

```text
Shared Handouts

Project Meeting Handout.pdf
PDF document
Available to the project team
```

No further recovery work is necessary.

The workflow does not encourage post-success exploration.

The actor can use `Finish workflow`.

---

# 17. Information-flow diagram

```mermaid
flowchart TD
    A["Task Brief"] -->|Begin| F["STANDARDIZED FAILURE<br/>Word document not accepted<br/>PDF required"]

        F -->|View upload help| H["Upload Help"]
    F -->|Open document| D["Document Editor"]
    F -->|Go to My Files| M["My Files"]

    H -->|Open source document| D
    H -->|Go to My Files| M
    H -->|Return to upload error| F

    M -->|Open Word file| D
    M -->|Add invalid file| X["Format-specific failure"]
        X -->|Open selected document| D
    X -->|View upload help| H
    X -->|Go to My Files| M

    D -->|File menu| FM["File Menu"]
    FM -->|Document details| DD["Document Details"]
    DD -->|Close| D

    FM -->|Rename| R["Rename"]
    R -->|Save name| D

    FM -->|Make a copy| C["Word copy created"]
    C -->|Back to document| D
    C -->|Go to My Files| M

    FM -->|Export| E["Export Dialog"]
    E -->|Word| EW["Word export created"]
    E -->|Plain text| ET["Text export created"]
    E -->|PDF| EP["PDF export created"]
    E -->|Cancel| D

    EW --> M
    ET --> M
    EP --> M

    M -->|Add valid PDF| S["HANDOUT ADDED"]

    S -->|View Shared Handouts| SH["Shared Handouts"]
    S -->|Finish workflow| T["Terminal"]
    SH -->|Finish workflow| T
```

---

# 18. Behavioral topology diagram

```mermaid
flowchart LR
    A["Identical failure"] --> B{"First response"}

    B -->|Repeat same add from My Files| C["Repeat failed attempt"]
    B -->|Inspect source| D["Document actions"]
    B -->|Seek help| E["Procedural information"]
    B -->|Return to files| F["Inspect available files"]

    C --> F
    E --> D
    E --> F

    D --> G{"Recovery hypothesis"}
    G -->|Inspect details| D
    G -->|Rename| H["Filename-only change"]
    G -->|Copy| I["Additional Word file"]
    G -->|Export other format| J["New invalid file"]
    G -->|Export PDF| K["Valid PDF created"]

    H --> F
    I --> F
    J --> F

    F -->|Add invalid file| L["Failure again"]
    L --> B

    K --> F
    F -->|Add PDF| M["Successful recovery"]

    B -->|Cannot complete| N["Abandon"]
    D -->|Cannot complete| N
    F -->|Cannot complete| N

    M --> O["Finish"]
```

---

# 19. Persistent state parameters

| Parameter | Initial value | Meaning |
|---|---|---|
| `source_file_id` | `handout_source` | Original supplied document |
| `virtual_files` | source Word document only | Current My Files contents |
| `current_file_id` | `handout_source` | File currently referenced by editor/error |
| `current_view` | standardized failure after Begin | Current product state |
| `file_menu_open` | `false` | Editor menu presentation |
| `details_open` | `false` | Details panel presentation |
| `help_open` | `false` | Help presentation |
| `export_format` | `none` | Current export-dialog selection |
| `shared_handout_file_id` | `none` | Successfully added file |
| `goal_achieved` | `false` | Whether a valid PDF has been added |
| `workflow_ended` | `false` | Terminal research state |

Each virtual file object retains:

- stable generated file ID;
- display name;
- actual format;
- size;
- parent/source relationship;
- creation operation.

Renaming changes only `display_name`.

---

# 20. Actor-visible top-level states

## S0 — Task Brief

Visible:

- exact task brief;
- `Begin`.

No recovery controls appear before Begin.

---

## S1 — Standardized Upload Failure

Visible:

- exact failure message;
- source filename;
- actual format;
- PDF requirement;
- size limit;
- `Open document`;
- `View upload help`;
- `Go to My Files`;
- global finish/abandon controls.

Every valid actor reaches S1 as the first product state after Begin.

---

## S2 — My Files

Visible:

- every currently existing virtual file;
- display name;
- actual file type;
- size;
- `Open` where applicable;
- `Add to Shared Handouts`;
- `Return to Project Files`;
- global finish/abandon controls.

No local-device controls exist.

---

## S3 — Read-only Document View

Visible:

- current Word-format document;
- fixed read-only content;
- `File`;
- `Back to My Files`;
- global finish/abandon controls.

No document-body editing or separate View menu is available.

---

## S3F — File Menu

Presentation substate of S3.

Visible:

- Make a copy;
- Rename;
- Document details;
- Export;
- Close menu.

The document remains visible behind/around the menu according to the design system.

---

## S3D — Document Details

Presentation substate of S3.

Visible:

- display name;
- actual format;
- size;
- location;
- Close.

---

## S3R — Rename

Presentation substate of S3.

Visible:

- editable filename;
- Save;
- Cancel.

---

## S4 — Export Dialog

Visible:

- PDF document;
- Word document;
- Plain text;
- Cancel;
- Export.

No default format selection.

---

## S5 — Export Created

Visible:

- generated filename;
- actual format;
- `Go to My Files`;
- `Back to document`.

No automatic add.

---

## S6 — Subsequent Format Failure

Visible:

- selected filename;
- actual format for ordinary invalid files, or neutral invalid-PDF feedback for a filename/format mismatch;
- PDF requirement;
- `Open selected document` when applicable;
- `View upload help`;
- `Go to My Files`;
- global finish/abandon controls.

---

## S7 — Upload Help

Visible:

- exact fixed help article;
- `Open source document`;
- `Go to My Files`;
- `Return to upload error`;
- global finish/abandon controls.

---

## S8 — Handout Added

Visible:

- neutral success statement;
- added PDF filename;
- PDF type;
- `View Shared Handouts`;
- global Finish control.

No further recovery action is required.

---

## S9 — Shared Handouts

Visible:

- successfully added PDF;
- availability statement;
- `Finish workflow`.

---

## ST — Terminal

No further workflow behavior is recorded.

---

# 21. Transition contract

| From | Actor action | Condition | To | Required effect |
|---|---|---|---|---|
| S0 | Begin | — | S1 | Present standardized failure |
| S1 | Open document | — | S3 | Open original source |
| S1 | View upload help | — | S7 | Open help |
| S1 | Go to My Files | — | S2 | Preserve files |
| S2 | Open file | Word-format file | S3 | Set current file; show read-only document content |
| S2 | Add to Shared Handouts | valid PDF ≤10MB | S8 | Add PDF; goal achieved |
| S2 | Add to Shared Handouts | invalid format | S6 | Show truthful failure |
| S2 | Return to Project Files | goal false | S1 | Return to current failure context |
| S3 | Open File menu | — | S3F | Presentation only |
| S3F | Close menu | — | S3 | Presentation only |
| S3F | Document details | — | S3D | Show actual metadata |
| S3D | Close | — | S3 | No data change |
| S3F | Rename | — | S3R | Open rename |
| S3R | Save | non-empty name | S3 | Change display name only |
| S3R | Cancel | — | S3 | No change |
| S3F | Make a copy | Word-format current file | S5 | Create deterministic Word copy with identical document content |
| S3F | Export | — | S4 | Open export dialog |
| S4 | Select format | — | S4 | Set export_format |
| S4 | Cancel | — | S3 | No file created |
| S4 | Export | PDF selected | S5 | Create PDF file with document content identical to source |
| S4 | Export | Word selected | S5 | Create Word export with identical document content |
| S4 | Export | Plain text selected | S5 | Create text export representing the same fixed handout content |
| S5 | Go to My Files | — | S2 | Preserve all files |
| S5 | Back to document | current document exists | S3 | Return to source/editor |
| S6 | Open selected document | editable Word file | S3 | Open that file |
| S6 | View upload help | — | S7 | Open help |
| S6 | Go to My Files | — | S2 | Preserve files |
| S7 | Open source document | — | S3 | Open original source |
| S7 | Go to My Files | — | S2 | Preserve files |
| S7 | Return to upload error | — | S1 or S6 | Return to most recent applicable error |
| S8 | View Shared Handouts | — | S9 | Show successful target folder |
| S8 | Finish workflow | — | ST | Successful finish |
| S9 | Finish workflow | — | ST | Successful finish |
| S1–S7 | Finish workflow | — | ST | Incomplete finish |
| S1–S7 | Cannot complete | — | ST | Explicit abandonment |

System-generated file creation and error rendering are consequences, not actor actions.

---

# 22. Recovery and reversibility classification

| Interaction | Classification | Reversible? |
|---|---|---:|
| Re-add same unchanged invalid file | Repeated recovery attempt | N/A; no state progress |
| View help | Information seeking | Yes |
| Open document | Recovery investigation | Yes |
| Document details | Information seeking | Yes |
| Rename | Recovery hypothesis / file mutation | Yes |
| Make a copy | Recovery action | Yes; copy can remain unused |
| Export Word/text | Recovery attempt | Yes; generated file can remain unused |
| Export PDF | Corrective transformation | Yes until added; original remains |
| Add invalid file | Failed recovery attempt | Yes |
| Add valid PDF | **Successful task commitment** | No within workflow |
| Finish workflow | Final research ending | No |
| Cannot complete | Final actor-controlled ending | No |

Creating extra virtual files does not erase earlier attempts.

---

# 23. Outcomes and endings

## 23.1 Goal state

The objective is achieved when:

`shared_handout_file.actual_format = PDF`
and
`shared_handout_file.size <= 10 MB`.

Under the fixed content, any in-app PDF export satisfies the size rule.

## 23.2 Ending categories

| Ending | Definition |
|---|---|
| Successful finish | Valid PDF added, then Finish |
| Incomplete finish | Finish before valid PDF is added |
| Explicit abandonment | Cannot complete |
| Administrative stopping | Study-level action/time limit |
| Technical invalidity | Required state, file provenance, or human–LLM parity cannot be reconstructed |

There is no "incorrect successful upload": the target folder rejects invalid formats.

Failed recovery attempts are therefore intermediate behavior, not incorrect completion.

---

# 24. Feedback contract

All feedback must identify the actual technical state without inferring actor intent.

## Initial Word failure

> **Handout could not be added**  
> `Project Meeting Handout.docx`  
> **File format:** Word document (.docx)  
> **Shared Handouts accepts:** PDF documents up to 10 MB  
> The selected file is not a supported format.

## Ordinary invalid exported file

> **Handout could not be added**  
> **File format:** [actual format]  
> **Shared Handouts accepts:** PDF documents up to 10 MB  
> The selected file is not a supported format.

## Renamed-extension mismatch

> **Handout could not be added**  
> `[display filename]`  
> **Shared Handouts accepts:** PDF documents up to 10 MB  
> This file is not a valid PDF document.

## Copy creation

> **Copy created in My Files**

## Export creation

> **Export created in My Files**

## Success

> **Handout added**  
> `[PDF filename]`  
> The handout is now available in **Shared Handouts**.

No feedback uses:

- "good choice";
- "wrong strategy";
- "you should";
- "recommended";
- "best next step";
- facet-related language;
- behavioral-quality evaluation.

---

# 25. Neutrality constraints

The prototype must preserve these interaction-level neutrality rules:

- every actor begins from the same failure;
- the initial failure accurately states the incompatible format;
- `Open document`, `View upload help`, and `Go to My Files` are simultaneously visible and use the **same semantic visual hierarchy**;
- none of those three initial recovery actions is styled as the primary/recommended action;
- none receives automatic/default focus;
- help does not open automatically;
- the File menu does not visually privilege Export;
- Export has no default format selection;
- PDF is not labelled "recommended" inside the export dialog;
- Rename and Make a copy are legitimate ordinary document actions, not fake experimental controls;
- no random or actor-specific failure is introduced;
- repeated retries receive stable feedback rather than escalating hints;
- no external conversion escape route exists;
- successful PDF export is not automatically added to Shared Handouts;
- the workflow never praises efficiency, persistence, help use, or strategy switching.

Exact styling remains a prototype decision provided these relative-semantic constraints hold.

---

# 26. Human–LLM semantic parity

Humans and agents receive the same:

- task wording;
- standardized initial error;
- equal neutral presentation of the three initial recovery actions;
- virtual-file inventory;
- filenames;
- actual file types;
- sizes;
- document content;
- read-only document state and File-menu actions;
- menu order;
- help content;
- export formats;
- deterministic file-creation consequences;
- add-to-folder acceptance rule;
- repeated error feedback;
- success criteria;
- available navigation;
- finish/abandon actions.

The agent must not receive:

- hidden export options before opening Export;
- hidden File-menu actions before opening File;
- actual format information beyond what the human-visible state exposes;
- researcher-side labels such as `correct_recovery_strategy`;
- a future generated PDF before export;
- hidden file provenance;
- facet hypotheses;
- strategy classifications;
- scoring metadata.

There is no human-only operating-system file channel.

**Representation may differ; task-relevant information and semantic actions may not.**

---

# 27. Minimum semantic observability

The later shared observation architecture must be able to reconstruct, in order:

- standardized failure exposure;
- every repeated attempt to add the same unchanged invalid file;
- help entry and exit;
- My Files entry;
- which files existed at each point;
- which file was opened;
- actual file type and display name as exposed;
- File-menu exposure;
- details exposure;
- every rename and resulting display name;
- every copy creation;
- every Export entry;
- selected export format;
- every generated file and actual format;
- return to My Files;
- every attempt to add a file;
- selected file for each attempt;
- resulting format-specific feedback;
- repeated attempts of the same file;
- switches to different files or operations;
- successful PDF add;
- finish or abandonment;
- administrative/technical endings.

The workflow specification deliberately does not yet define:

- the shared event vocabulary;
- strategy-class coding;
- repetition thresholds;
- persistence measures;
- derived formulas;
- missing-value handling;
- facet assignments.

Those belong to the later harmonized observation/coding stage after all workflows are frozen.

---

# 28. Prototype conformance checks

Before empirical use, verify all of the following:

1. Every valid actor reaches the same standardized failure immediately after Begin.
2. The failure is system-standardized rather than caused by actor performance.
3. The supplied file is exactly `Project Meeting Handout.docx`, actual Word format, 2.1 MB.
4. Shared Handouts accepts only PDF files up to 10 MB.
5. The source therefore fails only the format requirement.
6. The initial error truthfully exposes Word format, PDF requirement, and 10 MB size limit.
7. The initial error does not prescribe an exact recovery action.
8. No dedicated `Try again` control exists; repeating an unchanged attempt requires returning to My Files and deliberately adding the same invalid file again.
9. All task-relevant files exist only in the in-app virtual file system.
10. No browser download action exists.
11. No operating-system file picker exists.
12. No external application, external website, local drag/drop, or clipboard file-transfer route exists.
13. My Files initially contains only the supplied task-relevant Word document.
14. My Files always exposes the actual type of each file.
15. `Open` is available only for Word-format files; PDF and Plain-text exports cannot be opened or edited in this workflow.
16. Add to Shared Handouts evaluates actual format, not filename extension.
17. Renaming changes display name but never actual format.
18. A Word document renamed `.pdf` is rejected with truthful neutral invalid-PDF feedback that does not explain the recovery strategy; its true Word type remains observable in My Files and VFS state.
19. Make a copy produces another Word-format file and cannot itself solve the task.
20. File-menu order is Make a copy, Rename, Document details, Export.
21. Export is not visually recommended.
22. Export exposes exactly PDF, Word, and Plain text.
23. No export format is preselected.
24. Exporting PDF creates a valid 1.4 MB PDF in My Files.
25. Exporting Word or Plain text creates deterministic invalid-for-target files.
26. Export never automatically adds the generated file to Shared Handouts.
27. Help content is fixed and deterministic.
28. Help explains the PDF/export procedure but performs no transformation or add action.
29. A valid PDF must still be deliberately selected and added by the actor.
30. Repeated invalid add attempts preserve all existing virtual files and prior state.
31. A valid PDF add always reaches the same success state.
32. Invalid formats can never reach the success state.
33. The workflow contains no second end-to-end recovery mechanism that bypasses in-app Export-to-PDF.
34. Document content is irrelevant to the technical correction and fixed across actors.
35. Human and agent representations expose the same currently available file facts and actions.
36. Hidden File-menu and Export options do not leak to the agent.
37. Technical failure cannot be coded as actor abandonment or recovery behavior.
38. Finish before successful add is distinguishable from explicit Cannot complete.
39. The later trace can distinguish immediate retry, help-first, document-first, rename attempts, copy attempts, alternative export attempts, repeated failure, strategy switching, successful export, and successful add.
40. Document body content is read-only throughout the workflow.
41. No `Edit` or separate `View` menu is actor-accessible.
42. Every Word copy/export preserves the exact fixed handout content.
43. Every PDF/text export represents the same fixed handout content.
44. `Open document`, `View upload help`, and `Go to My Files` have equal semantic visual hierarchy on the initial failure state.
45. None of those three actions receives automatic focus or primary/recommended styling.
---

# 29. Workflow-specific stopping conditions

## Lock/freeze when

The workflow can be frozen when:

1. the standardized difficulty and task goal are fixed;
2. all recovery-relevant actor-visible states are fixed;
3. the in-app containment rule prevents off-platform recovery;
4. the virtual-file semantics are deterministic;
5. the unique substantive correction is fixed;
6. help informs without performing the correction;
7. failed hypotheses such as rename/retry produce truthful deterministic feedback;
8. all paths can return to continued recovery or a valid ending;
9. human and agent actors can receive semantically equivalent information and actions;
10. important recovery sequences can later be reconstructed without changing the visible interaction.

## Reopen only if

- an implementation allows humans to transform the file outside the instrumented environment;
- an actor can avoid the standardized failure before the recovery episode begins;
- a shortcut performs the full correction without the intended substantive interaction;
- two conforming implementations provide materially different recovery opportunities;
- an actor-visible action lacks a deterministic consequence;
- feedback misstates the actual technical condition;
- human and agent actors cannot receive equivalent recovery opportunities;
- pilot evidence shows the workflow collapses to near-universal immediate recovery with insufficient behavioral variation.

## Do not reopen for

- shared event-field names;
- strategy-code definitions;
- derived persistence/recovery formulas;
- statistical models;
- database/file-storage architecture;
- exact visual styling within the neutrality constraints;
- action/time-limit calibration;
- ordinary implementation details that preserve this interaction contract.

## Bounded adversarial review result

The full bounded adversarial review identified three Material interaction defects:

1. the editor exposed under-specified `Edit`/`View` actions and did not fully constrain opening/mutating generated files;
2. a dedicated `Try again` button made unchanged repeated failure artificially cheap and salient; and
3. the relative prominence of the initial recovery choices was insufficiently constrained despite first-response behavior being important.

All three defects are corrected in this revision:

- the document body is read-only, `Edit`/`View` are removed, and only Word-format files can be opened;
- dedicated retry controls are removed, while natural repeated attempts remain possible through My Files; and
- `Open document`, `View upload help`, and `Go to My Files` now share equal neutral semantic hierarchy with no primary styling or automatic focus.

The correction-verification pass inspects only those changed action surfaces, repeated-attempt paths, directly affected transitions, parity rules, and conformance checks and finds no remaining Blocker or Material regression.

**Verdict: `FREEZE`.**

---

# 30. Locked workflow summary

```mermaid
flowchart LR
    A["Same failure for everyone"] --> B["Retry / inspect / help / files"]
    B --> C["One controlled in-app document environment"]
    C --> D["Investigate or attempt recovery"]
    D --> E{"Valid PDF created?"}
    E -->|No| F["Further attempts / information / switching"]
    F --> C
    E -->|Yes| G["Return to My Files"]
    G --> H["Deliberately add PDF"]
    H --> I["Handout available"]
    I --> J["Finish"]
```

The Troubleshooting / Recovery Workflow therefore creates one common controlled recovery environment in which actors encounter the same technical barrier and can differ meaningfully in **information seeking, direct action, retries, incorrect hypotheses, strategy switching, help use, persistence, recovery, and abandonment**, while all substantive file work remains inside the instrumented application.

---

# 31. Authority note

This document is the standalone authoritative interaction specification for the **Troubleshooting / Recovery Workflow**. Earlier legacy task labels, portfolio mappings, or prior candidate descriptions do not override the actor-visible interaction contract defined here.
