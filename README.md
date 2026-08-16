# Human Workflow Study

Single-study Next.js application for collecting pseudonymous human workflow traces. The application implements C03 and deliberately blocks the five workflows whose exact specifications are not yet frozen.

## Documentation

Start with the [Research Documentation Index](docs/README.md). It identifies the canonical specifications, the five workflows remaining after C03, deferred observation artifacts, and the purpose of every research document.

The running application implements the earlier C03 prototype. The redesigned C03 interaction specification is now authoritative, but implementation realignment is intentionally deferred until the workflow-specification stage and harmonized observation-schema stage are complete.

## Local researcher testing

Use Node 22 or newer.

```powershell
pnpm install
pnpm dev
```

Open `http://127.0.0.1:3000/admin/preview/c03`. The preview supports every C03 condition without writing research data. The participant-style practice and demo begin at `/study/practice`.

## Collected-study configuration

1. Copy `.env.example` to `.env.local` and supply the Supabase/PostgreSQL, session, code-pepper, and researcher-allowlist values.
2. Apply the SQL migrations in `supabase/migrations` to a dedicated Supabase project.
3. Create the single allowlisted researcher account in Supabase Auth.
4. Insert approved, versioned consent content and link it to a cohort.
5. Create immutable participant assignments and hashed codes. Externally surveyed cohorts require all 20 raw responses before code activation.

Do not use production collection until the official GenderMag wording, familiarity wording, approved consent, and C08 debrief have been supplied or source-verified.

## Verification

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

The test suite encodes the C03 reference oracle: 14 end-to-end traces, parameterized state transitions, condition invariance, reload continuity, survey scoring, and invalid/exclusion behavior. Chrome and Edge UI tests verify first-S1 exposure and accessibility.
