# Researcher Operations Guide

This application does not have a researcher or admin web UI. All research operations, data inspections, and exports are managed securely via Supabase.

## 1. Creating a Participant Access Code

Participants use a random 8-digit numeric access code (e.g. `58319427`) to log into the study. 
To create a participant and generate a code:

1. Generate a random 8-digit number locally.
2. Hash it with the `CODE_PEPPER` from your environment variables:
   ```js
   const crypto = require('crypto');
   const hash = crypto.createHash('sha256').update(`${process.env.CODE_PEPPER}:58319427`).digest('hex');
   console.log(hash);
   ```
3. In Supabase SQL Editor, insert the new participant using the RPC function or an `INSERT` statement:
   ```sql
   -- Call the convenience function
   SELECT create_participant('YOUR-COHORT-UUID', 'GENERATED_HASH');
   ```
4. Securely provide the unhashed `58319427` code to the participant.

## 2. Inspecting Participant Progress

Use the `research_participant_status` view to track progress:
```sql
SELECT * FROM research_participant_status WHERE active = true;
```
This view shows assigned workflow counterbalancing order (`assigned_order`), completion status, and active stage.

## 3. Disabling a Participant

To block a participant from continuing (e.g. due to withdrawal or compromise):
```sql
UPDATE participants SET active = false WHERE id = 'PARTICIPANT-UUID';
```

## 4. Exporting Data

You can export data directly from Supabase via CSV export or by querying the created views:

**Observations Export:**
```sql
SELECT * FROM research_observation_export;
```

**Derived Measures Export:**
```sql
SELECT * FROM research_measure_export;
```

**Run Status Export:**
```sql
SELECT * FROM research_run_status;
```
