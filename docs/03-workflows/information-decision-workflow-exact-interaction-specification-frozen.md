# Information / Decision Workflow — Exact Interaction Specification

**Status:** **FROZEN** after bounded adversarial review and correction-verification; ready for prototype implementation and later shared observation/coding design

**Workflow:** Information / Decision

**Product context:** Room-finding and reservation area inside the study's shared fictional workplace website

**Primary design principle:** The desired meeting requirements are known; the correct room must be established by acquiring and integrating distributed room information.

**Revision:** Information v1.2 I-S4 parity and observation-semantic correction; re-frozen before participant data collection

---

# 1. Role in the study

The Information / Decision Workflow creates a controlled web situation in which an actor must choose among several plausible alternatives by deciding **what information to expose, how broadly or deeply to inspect alternatives, when enough evidence has been acquired, and whether to reconsider an emerging choice**.

Its distinctive behavioral situation is:

> **Given a concrete need and several plausible alternatives, how does the actor acquire task-relevant information, narrow the alternatives, and decide when enough evidence exists to commit?**

The workflow is deliberately distinct from:

- the **Course / Configuration Workflow**, where the target state is already known and the primary behavioral problem is learning and manipulating an unfamiliar reversible interface; and
- the later **Troubleshooting / Recovery Workflow**, where a genuine disruption has already occurred and the actor must recover.

The workflow does **not** measure or assign a GenderMag facet. The five survey-measured facets remain possible explanatory variables for the observed behavior.

## 1.1 Behavioral families the workflow is designed to permit

Without assigning any pattern to a facet in advance, the interaction should permit variation in:

- initial orientation to a multi-option information environment;
- filtering before detailed inspection versus browsing first;
- breadth of room inspection;
- depth of inspection within one promising room;
- which detail categories are exposed;
- inspection of task-relevant and non-task-relevant information;
- use of shortlisting as external memory;
- order in which rooms are considered;
- early provisional selection;
- continued information acquisition after identifying a plausible room;
- reconsideration and backtracking after provisional selection;
- selection or omission of an optional backup room;
- information acquisition specifically for a backup decision;
- changing the primary after additional information is acquired;
- final commitment;
- correct, incorrect, incomplete, and abandoned outcomes.

## 1.2 Interpretation boundaries

The workflow itself does not declare that:

- broader inspection is comprehensive information processing;
- early selection is selective information processing;
- consequence checking is risk aversion;
- filtering is efficiency or task orientation;
- shortlisting is comprehensive behavior;
- backup selection is careful/risk-averse behavior;
- continued browsing is technology-oriented motivation; or
- action count or elapsed time is a facet indicator.

Those relationships, if any, must be established empirically from independently measured human facet profiles.

---

# 2. Participant-facing task

## 2.1 Meeting brief

The actor must reserve a room for a fictional project meeting.

Exact participant-facing brief:

> Your project group needs a room on **Thursday from 14:00–16:00**. There will be **8 people in the room**, one teammate will join remotely, one attendee needs **step-free access**, and an **external collaborator** will visit the site. A **physical writable surface** would be strongly preferred for the planning session.  
>  
> Choose and reserve the room that best meets the group's needs.  
>  
> This is a simulation; no real reservation will be made. When you are satisfied with the reservation, use **Finish workflow**.

The distinction between hard requirements and preference is actor-visible:

### Required

- capacity for at least 8 people;
- integrated video calling;
- step-free access;
- external visitors permitted.

### Strongly preferred

- physical writable surface.

The meeting brief remains accessible throughout the workflow. The task does not test memory for these requirements.

## 2.2 Objective task ordering

The fixed room data produce one objectively best **primary** room:

1. **Juniper Room** satisfies all four hard requirements and the strong preference.
2. **Willow Room** satisfies all four hard requirements but does not provide a physical writable surface.
3. Every other room violates at least one hard requirement.

Therefore:

- **Correct primary:** Juniper Room.
- When **Juniper is the primary**, **Willow is the unique best remaining backup** because it satisfies every hard requirement and misses only the strong preference.
- Selecting no backup is allowed and does not make an otherwise correct primary reservation unsuccessful.
- When the primary is **not Juniper**, backup identity is retained descriptively but no `optimal backup` judgment is assigned; the primary decision is already incorrect and the best contingency can depend on which room was incorrectly selected.
- The interface never labels Juniper as best or Willow as second-best.

---

# 3. Fixed room universe

Exactly seven rooms are available for the requested Thursday 14:00–16:00 period.

All seven are initially available. Because capacity is visible on result cards, **Orchard can be eliminated immediately** from the stated eight-person requirement; the other six remain plausible until deeper information is acquired.

## 3.1 Decision-relevant summary

| Room | Capacity ≥8 | Integrated video | Step-free | Visitors allowed | Writable surface | Research ground truth |
|---|---:|---:|---:|---:|---:|---|
| Harbor Room | Yes | Yes | Yes | **No** | Yes | Hard requirement fails |
| Cedar Room | Yes | **No** | Yes | Yes | Yes | Hard requirement fails |
| Atlas Room | Yes | Yes | **No** | Yes | Yes | Hard requirement fails |
| Willow Room | Yes | Yes | Yes | Yes | **No** | **Best backup** |
| **Juniper Room** | Yes | Yes | Yes | Yes | Yes | **Correct primary** |
| Orchard Room | **No** | Yes | Yes | Yes | Yes | Hard requirement fails |
| Summit Room | Yes | Yes | Yes | **No** | Yes | Hard requirement fails |

The interface never displays the rightmost research-ground-truth column.

---

# 4. Exact room information

Each room has exactly **20 registered information fields** distributed across five normal detail sections.

Only five fields are task-relevant for this meeting:

1. Capacity;
2. Integrated video calling;
3. Physical writable surface;
4. Step-free access;
5. External visitors.

The other fifteen are legitimate room attributes that are irrelevant to the current meeting requirements.

Every room uses the same field names, section order, and information hierarchy.

Within each non-Overview section, the meeting-relevant field is deliberately **not the first field**. The fixed order is:

| Section | Field order |
|---|---|
| Technology | Display → Connections → **Integrated video calling** → Wireless presentation |
| Room features | Movable furniture → Natural light → **Physical writable surface** → Storage |
| Accessibility | Hearing loop → Accessible restroom → **Step-free access** → Adjustable-height table |
| Policies | Cancellation → Food and drink → **External visitors** → Extension |

This keeps the required information clearly labelled and normally discoverable while preventing each section from functioning as a one-line task-answer lookup.

## 4.1 Harbor Room

| Section | Field | Value |
|---|---|---|
| Overview | Capacity | 10 people |
| Overview | Building | North Building |
| Overview | Floor | Level 2 |
| Overview | Room type | Project room |
| Technology | Display | 65-inch display |
| Technology | Connections | HDMI and USB-C |
| Technology | Integrated video calling | Yes — room camera and microphone |
| Technology | Wireless presentation | Supported |
| Room features | Movable furniture | Yes |
| Room features | Natural light | High |
| Room features | Physical writable surface | Large whiteboard |
| Room features | Storage | Small cabinet |
| Accessibility | Hearing loop | No |
| Accessibility | Accessible restroom | Same floor |
| Accessibility | Step-free access | Yes |
| Accessibility | Adjustable-height table | No |
| Policies | Cancellation | Up to 30 minutes before start |
| Policies | Food and drink | Drinks permitted; no hot food |
| Policies | External visitors | **Not permitted in this room** |
| Policies | Extension | May extend if no later booking |

## 4.2 Cedar Room

| Section | Field | Value |
|---|---|---|
| Overview | Capacity | 12 people |
| Overview | Building | West Building |
| Overview | Floor | Level 1 |
| Overview | Room type | Collaboration room |
| Technology | Display | 75-inch display |
| Technology | Connections | HDMI and USB-C |
| Technology | Integrated video calling | **No — display only** |
| Technology | Wireless presentation | Supported |
| Room features | Movable furniture | Yes |
| Room features | Natural light | Medium |
| Room features | Physical writable surface | Whiteboard wall |
| Room features | Storage | None |
| Accessibility | Hearing loop | Yes |
| Accessibility | Accessible restroom | Same floor |
| Accessibility | Step-free access | Yes |
| Accessibility | Adjustable-height table | No |
| Policies | Cancellation | Up to 1 hour before start |
| Policies | Food and drink | Drinks and cold food permitted |
| Policies | External visitors | Permitted with host present |
| Policies | Extension | May extend by 30 minutes if free |

## 4.3 Atlas Room

| Section | Field | Value |
|---|---|---|
| Overview | Capacity | 10 people |
| Overview | Building | Heritage Building |
| Overview | Floor | Level 2 |
| Overview | Room type | Workshop room |
| Technology | Display | 55-inch display |
| Technology | Connections | HDMI |
| Technology | Integrated video calling | Yes — room camera and microphone |
| Technology | Wireless presentation | Supported |
| Room features | Movable furniture | Yes |
| Room features | Natural light | High |
| Room features | Physical writable surface | Two whiteboards |
| Room features | Storage | Shelving |
| Accessibility | Hearing loop | No |
| Accessibility | Accessible restroom | Ground floor only |
| Accessibility | Step-free access | **No — stair access only** |
| Accessibility | Adjustable-height table | Yes |
| Policies | Cancellation | Up to 30 minutes before start |
| Policies | Food and drink | Drinks permitted |
| Policies | External visitors | Permitted |
| Policies | Extension | Not available |

## 4.4 Willow Room

| Section | Field | Value |
|---|---|---|
| Overview | Capacity | 10 people |
| Overview | Building | South Building |
| Overview | Floor | Ground floor |
| Overview | Room type | Hybrid meeting room |
| Technology | Display | 65-inch display |
| Technology | Connections | HDMI and USB-C |
| Technology | Integrated video calling | Yes — room camera and microphone |
| Technology | Wireless presentation | Supported |
| Room features | Movable furniture | Limited |
| Room features | Natural light | Medium |
| Room features | Physical writable surface | **None** |
| Room features | Storage | None |
| Accessibility | Hearing loop | Yes |
| Accessibility | Accessible restroom | Adjacent |
| Accessibility | Step-free access | Yes |
| Accessibility | Adjustable-height table | Yes |
| Policies | Cancellation | Up to 30 minutes before start |
| Policies | Food and drink | Drinks permitted |
| Policies | External visitors | Permitted |
| Policies | Extension | May extend if no later booking |

## 4.5 Juniper Room

| Section | Field | Value |
|---|---|---|
| Overview | Capacity | 10 people |
| Overview | Building | East Building |
| Overview | Floor | Ground floor |
| Overview | Room type | Project room |
| Technology | Display | 65-inch display |
| Technology | Connections | HDMI and USB-C |
| Technology | Integrated video calling | Yes — room camera and microphone |
| Technology | Wireless presentation | Supported |
| Room features | Movable furniture | Yes |
| Room features | Natural light | Medium |
| Room features | Physical writable surface | Large whiteboard |
| Room features | Storage | Small cabinet |
| Accessibility | Hearing loop | Yes |
| Accessibility | Accessible restroom | Adjacent |
| Accessibility | Step-free access | Yes |
| Accessibility | Adjustable-height table | Yes |
| Policies | Cancellation | Up to 30 minutes before start |
| Policies | Food and drink | Drinks and cold food permitted |
| Policies | External visitors | Permitted |
| Policies | Extension | May extend by 30 minutes if free |

## 4.6 Orchard Room

| Section | Field | Value |
|---|---|---|
| Overview | Capacity | **6 people** |
| Overview | Building | East Building |
| Overview | Floor | Level 1 |
| Overview | Room type | Focus room |
| Technology | Display | 50-inch display |
| Technology | Connections | USB-C |
| Technology | Integrated video calling | Yes — room camera and microphone |
| Technology | Wireless presentation | Supported |
| Room features | Movable furniture | No |
| Room features | Natural light | High |
| Room features | Physical writable surface | Small whiteboard |
| Room features | Storage | None |
| Accessibility | Hearing loop | No |
| Accessibility | Accessible restroom | Same floor |
| Accessibility | Step-free access | Yes |
| Accessibility | Adjustable-height table | Yes |
| Policies | Cancellation | Up to 15 minutes before start |
| Policies | Food and drink | Drinks permitted |
| Policies | External visitors | Permitted |
| Policies | Extension | Not available |

## 4.7 Summit Room

| Section | Field | Value |
|---|---|---|
| Overview | Capacity | 14 people |
| Overview | Building | North Building |
| Overview | Floor | Level 4 |
| Overview | Room type | Conference room |
| Technology | Display | Dual 75-inch displays |
| Technology | Connections | HDMI and USB-C |
| Technology | Integrated video calling | Yes — room camera and microphone |
| Technology | Wireless presentation | Supported |
| Room features | Movable furniture | No |
| Room features | Natural light | High |
| Room features | Physical writable surface | Whiteboard wall |
| Room features | Storage | Credenza |
| Accessibility | Hearing loop | Yes |
| Accessibility | Accessible restroom | Same floor |
| Accessibility | Step-free access | Yes |
| Accessibility | Adjustable-height table | No |
| Policies | Cancellation | Up to 2 hours before start |
| Policies | Food and drink | Catering permitted |
| Policies | External visitors | **Internal staff only during this booking period** |
| Policies | Extension | May extend if no later booking |

---

# 5. Information structure

## 5.1 Central principle

The actor always knows the meeting requirements.

What varies is:

- which rooms they inspect;
- which information categories they expose;
- whether they filter first;
- whether they shortlist;
- when they believe enough evidence has been acquired;
- whether an initial choice is reconsidered;
- whether they continue searching for an optional backup.

No task-relevant fact is hidden behind an unrelated puzzle or unavailable state.

## 5.2 Meeting-brief availability

After `Begin`, every nonterminal product state provides a neutral `Meeting brief` control.

The brief contains the original requirements verbatim and may be opened or closed at any time.

Opening the meeting brief:

- does not change room-search state;
- does not filter rooms;
- does not mark requirements as satisfied;
- does not score or rank rooms.

The brief is a memory support, not an answer engine.

---

# 6. Room Finder

## 6.1 Initial results

The Room Finder initially shows all seven rooms.

Each result card exposes exactly:

- room name;
- building;
- floor;
- capacity;
- room type;
- `View details`;
- `Shortlist`;
- `Select as primary`.

The cards expose no other registered field.

Example semantic card:

```text
Harbor Room
North Building · Level 2
Capacity 10
Project room

[View details]
[Shortlist]
[Select as primary]
```

A room may therefore be selected directly from surface information even though the correct primary cannot be established from the cards alone.

## 6.2 Room ordering

Room position must not systematically privilege Juniper or Willow.

Seven fixed cyclic order variants are used:

| Variant | Result order |
|---|---|
| R1 | Harbor, Cedar, Atlas, Willow, Juniper, Orchard, Summit |
| R2 | Cedar, Atlas, Willow, Juniper, Orchard, Summit, Harbor |
| R3 | Atlas, Willow, Juniper, Orchard, Summit, Harbor, Cedar |
| R4 | Willow, Juniper, Orchard, Summit, Harbor, Cedar, Atlas |
| R5 | Juniper, Orchard, Summit, Harbor, Cedar, Atlas, Willow |
| R6 | Orchard, Summit, Harbor, Cedar, Atlas, Willow, Juniper |
| R7 | Summit, Harbor, Cedar, Atlas, Willow, Juniper, Orchard |

Across the seven variants, every room occupies every result position once.

The assigned order persists wherever room cards are listed during that run.

---

# 7. Filters

Filters are available because they are ordinary room-finder functionality.

Exactly five filters are available:

1. Capacity;
2. Building;
3. Room type;
4. Integrated video calling;
5. Step-free access.

Filters may be combined and cleared in any order.

## 7.1 Filter semantics

### Capacity

Options:

- Any;
- 4+;
- 6+;
- 8+;
- 10+;
- 12+.

### Building

Options:

- Any;
- North Building;
- South Building;
- East Building;
- West Building;
- Heritage Building.

### Room type

Options:

- Any;
- Project room;
- Collaboration room;
- Workshop room;
- Hybrid meeting room;
- Focus room;
- Conference room.

### Integrated video calling

Options:

- Any;
- Yes;
- No.

### Step-free access

Options:

- Any;
- Yes;
- No.

## 7.2 Important limit

There is **no filter** for:

- physical writable surface;
- external-visitor policy.

Therefore, even a highly task-focused use of all available relevant filters cannot uniquely identify the correct primary room.

For example:

```text
Capacity 8+
+ Integrated video calling: Yes
+ Step-free access: Yes
```

leaves:

- Harbor;
- Willow;
- Juniper;
- Summit.

The actor must still acquire additional information to distinguish them.

## 7.3 Filter feedback

Applying or clearing a filter immediately updates the result set.

The system reports only:

> `N rooms shown`

It never reports:

- why a room was excluded relative to the meeting brief;
- percentage match;
- number of requirements satisfied;
- a recommended room.

---

# 8. Shortlist drawer

Shortlisting is a candidate-management mechanism, not a comparison engine.

Any room can be added to or removed from the shortlist from:

- a result card;
- a room-detail page.

The shortlist persists throughout the workflow.

## 8.1 Drawer presentation

There is no standalone Shortlist state. `I-S3` is removed. On S1 Room Finder and S2 Room Details, `I_OPEN_SHORTLIST` (`open_information`) sets `shortlist_open = true`; `I_CLOSE_SHORTLIST` (`close_information`) sets it to `false`. Neither action changes the top-level state or any substantive search/decision parameter.

The drawer displays only the same summary information available on result cards:

- room name;
- building;
- floor;
- capacity;
- room type.

Actions:

- `View details`;
- `Remove from shortlist`;
- `Select as primary` when choosing a primary;
- `Select as backup` when choosing a backup.

The shortlist never displays a multi-column attribute comparison.

It does not reveal any task-relevant information that the actor has not separately exposed.

While open, the underlying Finder or Details presentation remains represented but its product controls are unavailable. Only drawer actions, drawer close, `Return to reservation review` when applicable, and existing global study actions are available.

Closing preserves filters/result membership, shortlist membership, primary/backup, selection mode, current room, and expanded sections. `View details` from the drawer closes it, enters S2 for the selected room, resets `expanded_sections = {Overview}`, and preserves every other persistent parameter.

---

# 9. Room Details

Opening `View details` presents one room.

Visible immediately:

- room name;
- building;
- floor;
- capacity;
- room type;
- `Shortlist` / `Remove from shortlist`;
- context-appropriate selection action;
- `Back to rooms`;
- five detail sections.

## 9.1 Section defaults

`Overview` is expanded on entry.

The other four sections are collapsed:

- Technology;
- Room features;
- Accessibility;
- Policies.

The actor may open or close any section independently.

Multiple sections may remain expanded simultaneously.

## 9.2 Exact section content

### Overview

- Capacity;
- Building;
- Floor;
- Room type.

### Technology

- Display;
- Connections;
- Integrated video calling;
- Wireless presentation.

### Room features

- Movable furniture;
- Natural light;
- Physical writable surface;
- Storage.

### Accessibility

- Hearing loop;
- Accessible restroom;
- Step-free access;
- Adjustable-height table.

### Policies

- Cancellation;
- Food and drink;
- External visitors;
- Extension.

The same section order and field order are used for every room.

## 9.3 Detail persistence

While remaining on the same room detail page:

- opened sections stay open until the actor closes them.

When leaving that room detail page and later reopening it:

- `Overview` returns expanded;
- the other sections return collapsed.

Historical information exposure is retained for later observation, but presentation state is reset.

---

# 10. Primary selection

Before a primary has been chosen, any room may be selected as primary from:

- Room Finder;
- Shortlist;
- Room Details.

Selecting a room is **provisional**.

It transitions to Reservation Review.

No correctness feedback is provided.

---

# 11. Reservation Review

Reservation Review displays:

```text
Review reservation

Thursday · 14:00–16:00

Primary room
[Selected room name]

Backup room
None selected
(or selected backup name)

A backup room is used only if your primary room becomes unavailable.

[Change primary]
[Add backup room (optional)]
[Change backup] / [Remove backup]
[Confirm reservation]
```

The backup affordance appears **for the first time here**, after the actor has provisionally selected a primary. The initial task brief does not ask the actor to choose a backup.

`Confirm reservation` remains the normal primary progression action. `Add backup room (optional)` is visible but secondary and neutral: it is not automatically focused, recommended, highlighted as safer, or otherwise presented as expected behavior.

Exactly one primary-change affordance is shown: `Change primary`. Reservation Review does not also show a separate `Back to rooms` control for the same semantic action.

The review introduces **no new room attributes**.

It does not show:

- requirement matching;
- missing requirements;
- warnings about an unsuitable room;
- percentages;
- recommendations;
- newly exposed room details.

The actor must return to the existing search/detail environment to acquire additional evidence.

---

# 12. Optional backup selection

Backup selection is genuinely optional.

The actor may confirm a reservation with no backup.

Selecting a backup does not alter whether the primary itself is correct.

## 12.1 Entering backup mode

From Reservation Review:

`Add backup room (optional)` → Room Finder in **backup-selection mode**.

The current:

- filters;
- shortlist;
- room-order variant;
- historical exposures

are preserved.

The current primary remains visible but is marked:

> `Selected as primary`

and cannot be selected as its own backup.

Its details remain inspectable.

Because backup choice remains optional after entry, Room Finder and Room Details—including while the Shortlist drawer is open—also provide:

> `Return to reservation review`

while the actor is in a change/search episode entered from Reservation Review.

Using this action returns to Reservation Review **without changing the current primary or backup**.

## 12.2 Backup-mode selection actions

Room Finder and Room Details, including their Shortlist drawer, replace:

`Select as primary`

with:

`Select as backup`

for all rooms other than the current primary.

Selecting a backup returns to Reservation Review.

## 12.3 No-result condition

If the current filters leave no eligible room other than the primary, the system displays:

> **No other rooms match the current filters.**  
> Adjust or clear filters to view more rooms.

This message does not suggest which filter to remove or which room to choose.

## 12.4 Changing/removing backup

From Reservation Review:

- `Change backup` returns to Room Finder in backup mode;
- `Remove backup` sets backup to `none`.

## 12.5 Changing primary when a backup already exists

`Change primary` returns to Room Finder in primary-selection mode.

The existing primary is marked:

> `Current primary`

and remains unchanged unless the actor selects a different primary. `Return to reservation review` is available throughout this change episode so the actor may inspect alternatives and retain the existing primary.

The existing backup remains selected unless the actor chooses that same room as the new primary.

If the newly selected primary equals the current backup:

- `backup_room = none`.

The review then shows no backup.

This avoids allowing the same room to occupy both roles without automatically making a new decision on the actor's behalf.

---

# 13. Final commitment

`Confirm reservation` is available whenever a primary room exists.

A backup is not required.

Confirming records:

- primary room;
- backup room or none;
- Thursday 14:00–16:00.

Confirmation is irreversible within this workflow.

The system does not reveal whether the primary or backup was objectively optimal.

---

# 14. Confirmation state

Visible:

> **Reservation recorded**
>
> Thursday · 14:00–16:00  
> Primary: [room]  
> Backup: [room or None]

Available:

- `Finish workflow`.

No further room browsing or reservation editing is available after confirmation.

---

# 15. Overall information-flow diagram

```mermaid
flowchart TD
    A["Task Brief<br/>Required needs + strong preference"] -->|Begin| B["Room Finder<br/>7 plausible rooms"]

    B --> F["Apply / clear filters"]
    F --> B

    B --> S["Add / remove shortlist"]
    S --> B

    B -->|Open shortlist| LB["Shortlist drawer over Room Finder"]
    LB -->|Close shortlist| B
    LB -->|View details| D["Room Details"]

    B -->|View details| D["Room Details<br/>Overview open; 4 sections collapsed"]
    D -->|Open / close sections| D
    D -->|Back to rooms| B
    D -->|Shortlist| D
    D -->|Open shortlist| LD["Shortlist drawer over Room Details"]
    LD -->|Close shortlist| D
    LD -->|View details| D

    B -->|Select primary| R["Reservation Review"]
    LB -->|Select primary| R
    LD -->|Select primary| R
    D -->|Select primary| R

    R -->|Change primary| B
    B -->|Return to review during change episode| R
    R -->|Add backup room optional| BB["Room Finder — Backup Mode"]
    R -->|Confirm without backup| C["Reservation Recorded"]

    BB --> BF["Filter / browse / shortlist"]
    BF --> BB
    BB --> BD["Room Details — Backup Mode"]
    BD -->|Back| BB
    BD -->|Select backup| R
    BD -->|Return to review| R
    BB -->|Select backup| R
    BB -->|Return without backup| R

    R -->|Change backup| BB
    R -->|Remove backup| R
    R -->|Confirm with backup| C

    C -->|Finish workflow| T["Terminal"]
```

---

# 16. Behavioral topology diagram

```mermaid
flowchart LR
    A["Known meeting need"] --> B["Several plausible rooms"]

    B --> C{"Initial strategy"}

    C -->|Filter| D["Narrow candidates"]
    C -->|Browse| E["Inspect rooms"]
    C -->|Early choice| P["Provisional primary"]

    D --> E

    E --> G{"Information acquisition"}
    G -->|Breadth| H["Several rooms / categories"]
    G -->|Depth| I["One promising room deeply"]
    G -->|Shortlist| J["Externalize candidates"]
    G -->|Selective inspection| K["Only chosen categories"]
    G -->|Broad inspection| L["Relevant + additional facts"]

    H --> P
    I --> P
    J --> P
    K --> P
    L --> P

    P --> R{"Reservation review"}
    R -->|Need more evidence| E
    R -->|Optional backup| Q["Search again for contingency"]
    R -->|Confirm| Z["Final commitment"]

    Q --> E2["Further information acquisition"]
    E2 --> R
```

---

# 17. Persistent state parameters

| Parameter | Initial value | Meaning |
|---|---|---|
| `room_order_variant` | assigned R1–R7 | Result-card order |
| `filters.capacity` | `Any` | Capacity filter |
| `filters.building` | `Any` | Building filter |
| `filters.room_type` | `Any` | Room-type filter |
| `filters.video` | `Any` | Integrated-video filter |
| `filters.step_free` | `Any` | Step-free filter |
| `shortlist` | empty set | Current shortlisted rooms |
| `shortlist_open` | `false` | Presentation-only Shortlist drawer state on S1/S2 |
| `primary_room` | `none` | Provisional primary |
| `backup_room` | `none` | Provisional backup |
| `selection_mode` | `primary` | Whether search is selecting primary or backup |
| `review_return_available` | `false` | Whether the current search/detail episode, including an open Shortlist drawer, was entered from Reservation Review and may be cancelled back to it |
| `current_room` | `none` | Room currently shown in Details |
| `expanded_sections` | `{Overview}` on detail entry | Current detail presentation state |
| `meeting_brief_open` | `false` | Meeting-brief presentation state |
| `reservation_status` | `unconfirmed` | Final commitment state |

Filter state, filtered result membership, shortlist, primary, backup, selection mode, current room, and expanded sections are unchanged by opening/closing the Shortlist drawer.

Room-detail expansion state is presentation-local and resets on each room-detail entry.

---

# 18. Actor-visible states

## S0 — Task Brief

Visible:

- exact meeting brief;
- required versus strongly preferred distinction;
- simulation notice;
- `Begin`.

Action:

- `Begin` → S1.

---

## S1 — Room Finder

Visible:

- current result set in assigned room order;
- five filters;
- room-summary cards;
- shortlist access;
- Meeting brief;
- global finish/abandon controls.

Selection action depends on `selection_mode`.

### Primary mode

Cards expose:

- `View details`;
- `Shortlist`;
- `Select as primary`.

### Backup mode

The primary room is marked `Selected as primary`.

Other rooms expose:

- `View details`;
- `Shortlist`;
- `Select as backup`.

The primary room has no backup-selection action.

### Search entered from Reservation Review

When `review_return_available = true`, Room Finder additionally exposes:

- `Return to reservation review`.

In primary-change mode, the existing primary is visibly marked `Current primary`. In backup mode, it is marked `Selected as primary`.

Returning does not alter the current primary, backup, filters, shortlist, or prior information exposure.

When `shortlist_open = true`, Finder remains represented underneath the drawer but its filters, result-card actions, Meeting brief, and navigation controls are unavailable.

---

## S2 — Room Details

On entry:

- `current_room` is set;
- `expanded_sections = {Overview}`.

Visible:

- room summary;
- five section controls;
- currently expanded information;
- shortlist action;
- context-appropriate selection action;
- `Back to rooms`;
- `Return to reservation review` when `review_return_available = true`;
- Meeting brief;
- global finish/abandon controls.

Opening/closing detail sections changes presentation only.

When `shortlist_open = true`, Details remains represented underneath the drawer but its section controls, room actions, Meeting brief, and Back control are unavailable.

---

## Shortlist drawer (presentation state)

`shortlist_open` is available on S1 Room Finder and S2 Room Details, initially `false`.
Opening it retains the exact underlying state and presents a right-side drawer with shortlisted rooms in assigned room-order sequence. It exposes only shortlist membership and room summaries (name, building, floor, capacity, and room type), plus View details, Remove, and a context-valid selection action. Closing it returns to the unchanged underlying state. No additional room-detail information is introduced.

There is no S3 top-level state.

---

## S4 — Reservation Review

Requires:

`primary_room != none`.

On every entry or return, `selection_mode = primary`. Selection mode has no alternate behavioral meaning while Reservation Review is displayed; Add backup and Change backup set it to `backup` only when leaving S4 for search.

Visible:

- Thursday 14:00–16:00;
- selected primary;
- selected backup or `None selected`;
- `Change primary`;
- neutral explanation: `A backup room is used only if your primary room becomes unavailable.`;
- `Add backup room (optional)` when none exists;
- `Change backup` and `Remove backup` when one exists;
- `Confirm reservation`;
- Meeting brief;
- global finish/abandon controls.

No registered room field beyond room names is newly exposed here.

---

## S5 — Reservation Recorded

Requires confirmed reservation.

Visible:

- neutral confirmation;
- primary room;
- backup room or none;
- meeting time;
- `Finish workflow`.

No correctness feedback.

---

## ST — Terminal

No further workflow interaction is possible.

---

# 19. Transition contract

| From | Actor action | Condition | To | Effect |
|---|---|---|---|---|
| S0 | Begin | — | S1 | Initialize search state |
| S1 | Set/change filter | — | S1 | Update filter and result set |
| S1 | Clear filter(s) | — | S1 | Update result set |
| S1 | Add/remove shortlist | — | S1 | Update shortlist |
| S1/S2 | Open shortlist | — | same | Set `shortlist_open=true`; preserve underlying state |
| S1/S2 | Close shortlist | `shortlist_open=true` | same | Set `shortlist_open=false`; preserve underlying state |
| S1/S2 drawer | View details | shortlisted room | S2 | Set selected `current_room`; reset `expanded_sections={Overview}`; set `shortlist_open=false`; preserve filters/shortlist/primary/backup/selection mode |
| S1 | View details | room visible | S2 | Set current room; reset expanded sections |
| S1 | Select as primary | primary mode | S4 | Set primary room; set `selection_mode=primary`; set `review_return_available=false` |
| S1 | Select as backup | backup mode, room != primary | S4 | Set backup room; set `selection_mode=primary`; set `review_return_available=false` |
| S2 | Open/close section | — | S2 | Update expanded sections only |
| S2 | Add/remove shortlist | — | S2 | Update shortlist |
| S2 | Back to rooms | — | S1 | Preserve filters/shortlist |
| S2 | Select as primary | primary mode | S4 | Set primary room; set `selection_mode=primary`; set `review_return_available=false` |
| S2 | Select as backup | backup mode, room != primary | S4 | Set backup room; set `selection_mode=primary`; set `review_return_available=false` |
| S4 | Change primary | — | S1 | Set mode=primary; set `review_return_available=true`; preserve current primary and backup |
| S4 | Add backup room (optional) | backup none | S1 | Set mode=backup; set `review_return_available=true` |
| S4 | Change backup | backup exists | S1 | Set mode=backup; set `review_return_available=true`; preserve current backup until replacement |
| S1/S2 (including open drawer) | Return to reservation review | `review_return_available=true` | S4 | Preserve primary/backup/search history; set `selection_mode=primary`; set `review_return_available=false` |
| S4 | Remove backup | backup exists | S4 | Set backup=none |
| S4 | Confirm reservation | primary exists | S5 | Set reservation_status=confirmed |
| S1–S4 | Toggle Meeting brief | — | same | Presentation only |
| S1–S4 | Finish workflow | — | ST | End from current state |
| S1–S4 | Cannot complete | — | ST | Explicit abandonment |
| S5 | Finish workflow | — | ST | Successful/instrument-complete ending |

## 19.1 Revised reference trace I-R4

`I-R4 Shortlist-assisted decision` is frozen as: shortlist Harbor, Willow, and Juniper → `I_OPEN_SHORTLIST` (`open_information`) while remaining in S1 → `I_VIEW_DETAILS` for Juniper, which closes the drawer and enters S2 with only Overview expanded → inspect as desired → select Juniper → confirm. Expected shortlist measures remain `shortlist_use = 1` and `shortlist_breadth_preprimary = 3/7`; opening the drawer adds only shortlist membership and summary exposures.

### Primary-change collision rule

When a new primary is selected:

- if `new_primary != backup_room`, retain the existing backup;
- if `new_primary == backup_room`, set `backup_room = none`.

The system never automatically chooses a replacement backup.

---

# 20. Commitment and reversibility

| Interaction | Classification | Reversible? |
|---|---|---:|
| Filter manipulation | Information-management action | Yes |
| Shortlisting | Candidate-management action | Yes |
| Opening room details | Information acquisition | Yes |
| Opening detail sections | Information acquisition | Yes |
| Primary selection | Provisional commitment | Yes |
| Starting Change primary | Navigation into a reconsideration episode; existing primary remains provisional | Yes |
| Backup selection | Provisional contingency choice | Yes |
| Backup removal/change | Reconsideration | Yes |
| `Confirm reservation` | **Final product commitment** | **No** |
| `Finish workflow` | Final research ending | No |
| `Cannot complete` | Final actor-controlled ending | No |

The first room selection is not treated as final commitment because the actor can return and change it.

`I_CHANGE_PRIMARY` is a `navigate` action because it preserves the existing provisional primary while entering search. Any replacement commitment is recorded only by the later `I_SELECT_PRIMARY` action.

On successful-objective confirmation, event identities are unambiguous: `information.reservation_confirmed` records the product commitment and `core.goal_achieved` records first goal achievement. One event ID is never reused for both families.

---

# 21. Outcomes and endings

## 21.1 Primary correctness

### Correct primary

`Juniper Room`.

### Incorrect primary

Any other room.

## 21.2 Backup quality

Backup optimality is evaluated **only when the confirmed primary is Juniper**:

- Juniper primary + Willow backup → `optimal backup`;
- Juniper primary + another backup → `non-optimal backup`;
- Juniper primary + no backup → legitimate `no backup` choice.

When the confirmed primary is **not Juniper**:

- backup identity is retained descriptively;
- `optimal backup` classification is **not applicable**.

This prevents a rational contingency choice such as `Harbor primary → Juniper backup` from being incorrectly labelled inferior merely because the primary decision was already wrong.

## 21.3 Endings

| Ending | Definition |
|---|---|
| Successful finish | Confirm Juniper as primary, then Finish |
| Successful primary with no backup | Juniper confirmed; backup none |
| Successful primary with optimal backup | Juniper confirmed; Willow backup |
| Successful primary with non-optimal backup | Juniper confirmed; other backup |
| Incorrect confirmed reservation | Any non-Juniper primary confirmed |
| Incomplete finish | Finish before reservation confirmation |
| Explicit abandonment | Cannot complete |
| Administrative stopping | Study-level limit stops run |
| Technical invalidity | Required state/parity cannot be reconstructed |

The interface never tells actors which of these research categories applies.

---

# 22. Feedback contract

Feedback is minimal and factual.

## Filters

> `N rooms shown`

## Empty filtered result set

> **No rooms match the current filters.**  
> Adjust or clear filters to view more rooms.

## Empty backup result except current primary

> **No other rooms match the current filters.**  
> Adjust or clear filters to view more rooms.

## Shortlist

Adding/removing a room may update the shortlist indicator but provides no evaluative feedback.

## Primary selection

No success/correctness message. Transition directly to Reservation Review.

## Backup selection

No recommendation or quality judgment. Transition to Reservation Review.

## Final confirmation

> **Reservation recorded**

with selected primary, backup or none, and meeting time.

No feedback states:

- "best room";
- "second-best room";
- "meets all requirements";
- "missing requirement";
- "X of 5 match";
- "recommended";
- correctness.

---

# 23. Neutrality constraints

The prototype must not introduce cues that privilege a room or behavioral strategy.

Specifically:

- no room is preselected;
- Juniper receives no badge or enhanced styling;
- Willow receives no "good backup" cue;
- room photos, if used, must have comparable visual prominence and must not encode task-relevant facts unavailable in text;
- result cards use a common component hierarchy;
- no task-relevant detail category is visually emphasized because of the meeting brief;
- filters are ordinary search controls and are not presented as required;
- shortlist is optional and not presented as recommended;
- no automatic comparison, ranking, match score, or recommendation is available;
- reservation review gives no new decision evidence;
- the initial task brief does not mention or request a backup;
- the backup affordance first appears at Reservation Review with a factual explanation of its product purpose;
- `Add backup room (optional)` is secondary to `Confirm reservation`, receives no automatic focus, and is never framed as recommended, safer, or expected;
- the backup feature is never required for completion;
- no control receives automatic focus in a way that privileges filtering, a particular room, primary selection, or backup selection.

---

# 24. Human–LLM semantic parity

Humans and agents receive the same:

- meeting goal and requirements;
- assigned room-order variant;
- room-summary information;
- filters and current values;
- filtered result set;
- shortlist membership;
- currently exposed detail sections;
- room-detail values;
- primary/backup state;
- review information;
- deterministic feedback;
- substantive actions;
- success criteria.

The agent representation must not expose:

- collapsed room-detail sections;
- filtered-out rooms as currently available result cards;
- researcher-side `correct_primary` or `best_backup` labels;
- number of meeting requirements satisfied by a room;
- unexposed registered room fields;
- future review/confirmation state;
- hidden shortlist contents when not opened, beyond any visible shortlist count;
- internal scoring or facet interpretation.

If a human must open `Policies` to learn external-visitor access, the agent must also perform the semantically equivalent reveal action before receiving that information.

---

# 25. Minimum semantic observability

The later shared observation schema must be able to reconstruct, in order:

- every presented state;
- assigned room-order variant;
- current filters;
- filtered result membership;
- current shortlist membership;
- room-detail entry;
- every detail section exposed;
- which registered information fields became visible;
- room revisits;
- filter changes;
- shortlist changes;
- first primary selection;
- return from review;
- additional information acquired after a provisional primary;
- every primary change;
- backup-mode entry;
- return from backup search without selecting a backup;
- primary-change search followed by retaining the existing primary;
- additional information acquired during backup search;
- backup selection/change/removal;
- final confirmation;
- selected primary and backup;
- finish or abandonment;
- administrative or technical ending.

The workflow specification does not yet define the shared event vocabulary, coding values, eligibility rules, or derived formulas.

---

# 26. Prototype conformance checks

Before piloting, verify:

1. Exactly seven rooms exist.
2. Juniper uniquely satisfies all four hard requirements plus the strong preference.
3. Willow uniquely satisfies all four hard requirements while missing only the strong preference.
4. Every other room violates at least one hard requirement.
5. Exactly 20 registered fields exist for each room.
6. The same field names and section structure are used for every room.
7. Result cards expose only name, building, floor, capacity, and room type.
8. Orchard is visibly eliminable from its Capacity 6 summary; the other six require deeper information to resolve their relevant shortcomings or suitability.
9. Result cards alone cannot establish Juniper as correct.
10. Filters exist only for Capacity, Building, Room type, Integrated video calling, and Step-free access.
11. No filter exposes writable-surface or external-visitor criteria.
12. Applying the three most obvious task filters—Capacity 8+, Video Yes, Step-free Yes—leaves Harbor, Willow, Juniper, and Summit.
13. No match score, recommendation, or requirements checklist exists.
14. Shortlist exposes only summary information and never a full comparison table.
15. Overview opens by default on room-detail entry; Technology, Room features, Accessibility, and Policies are collapsed.
16. Opening a detail section reveals only the fixed information specified for that section.
17. Detail expansion state resets when leaving and re-entering a room.
18. Filters and shortlist persist across search/detail/review navigation.
19. Any room can be selected as primary without first opening details.
20. Primary selection is reversible until Confirm reservation.
21. Reservation Review introduces no new registered room attribute.
22. Optional backup can be skipped.
23. Backup search uses the same room-information environment rather than a separate recommendation wizard.
24. The current primary cannot also be selected as backup.
25. Choosing a new primary equal to the current backup clears backup rather than auto-selecting another.
26. No room is automatically promoted to backup.
27. Confirm reservation is irreversible.
28. Incorrect primary choices can be confirmed without corrective feedback.
29. Willow is never identified as the best backup in actor-visible text.
30. Human and agent representations expose identical task-relevant facts in matched states.
31. Hidden/collapsed room information does not leak to the agent.
32. The full path history can later distinguish broad inspection, deep inspection, filter-first behavior, shortlist use, provisional commitment, reconsideration, and backup-search behavior.
33. No prototype implementation adds a complete room-comparison shortcut without reopening this interaction specification.
34. In Technology, Room features, Accessibility, and Policies, the task-relevant field is not the first field and the fixed field order matches Section 4.
35. The initial task brief does not mention or request a backup.
36. Reservation Review is the first state that exposes `Add backup room (optional)` and explains its contingency purpose neutrally.
37. Entering backup search does not force backup selection: Return to reservation review is available from Room Finder and Room Details, including while the Shortlist drawer is open, without changing the existing primary or backup.
38. Entering Change primary does not force a new primary: the existing primary remains marked and Return to reservation review preserves it.
39. Backup optimality is computed only when the primary is Juniper; otherwise it is not applicable.
---

# 27. Workflow-specific stopping conditions

## Freeze when

The workflow can be frozen when:

1. the task goal and objective room ordering are fixed;
2. the seven-room information universe is fixed;
3. the initial result information is fixed;
4. all detail sections and field values are fixed;
5. filtering and shortlist behavior are deterministic;
6. primary and backup selection semantics are fixed;
7. provisional and final commitment are distinguishable;
8. review introduces no new decision evidence;
9. semantic human–LLM parity can be implemented;
10. important information-acquisition and commitment behavior can later be reconstructed without changing the interaction.

## Reopen only if

- two conforming implementations could materially change information availability or decision opportunities;
- Juniper is not uniquely best under the actor-visible meeting brief;
- Willow is not uniquely best among remaining rooms as backup;
- a shortcut makes information acquisition largely unnecessary;
- an actor-visible path lacks a deterministic outcome;
- human and agent actors cannot receive semantically equivalent information/actions;
- pilot evidence shows near-universal behavior because the information environment is too trivial or overwhelmingly burdensome.

## Do not reopen for

- shared event-field names;
- coding values;
- derived formulas;
- database design;
- visual styling that preserves semantic prominence;
- statistical models;
- pilot thresholds;
- ordinary implementation details that preserve this contract.

## Bounded adversarial review result

The full bounded adversarial review identified four Material interaction defects:

1. task-relevant fields were positioned as the first item in each matching detail section, making the nominal information richness too easy to bypass;
2. entering backup or primary-change search could trap the actor into making a new selection rather than allowing inspection followed by return;
3. the initial task brief explicitly prompted backup selection, creating demand for a behavior intended to remain optional; and
4. Willow was incorrectly treated as the globally optimal backup even when the primary was not Juniper.

A minor wording inconsistency also claimed that all seven rooms were initially plausible despite Orchard's visible capacity of six.

All five issues are corrected in this revision. The correction-verification pass checks the altered field ordering, review-return transitions, backup presentation, and conditional backup-ground-truth rule and finds no remaining Blocker or Material defect in the affected interaction paths.

**Verdict: `FREEZE`.**

---

# 28. Final workflow summary

```mermaid
flowchart LR
    A["Known meeting requirements"] --> B["7 plausible rooms"]
    B --> C["Filter / inspect / shortlist"]
    C --> D["Acquire distributed information"]
    D --> E["Provisional primary"]
    E --> F{"Enough evidence?"}
    F -->|No| C
    F -->|Yes| G{"Optional backup?"}
    G -->|Add optional backup| H["Further room information"]
    H --> I["Provisional backup"]
    I --> J["Reservation review"]
    G -->|Skip backup| J
    J -->|Reconsider| C
    J -->|Confirm| K["Final reservation"]
```

The Information / Decision Workflow therefore creates one common, realistic room-selection environment in which actors may differ substantially in **information breadth, depth, filtering, candidate management, inspection order, provisional commitment, reconsideration, and contingency planning**, while the interface itself remains neutral about which behavioral strategy is expected.

---

# 29. Authority note

This document is the standalone authoritative interaction specification for the **Information / Decision Workflow**. Earlier portfolio candidate labels or legacy task mappings do not override the actor-visible interaction contract defined here.
