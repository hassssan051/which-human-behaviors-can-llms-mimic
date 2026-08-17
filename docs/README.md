# Research Documentation Index

This index lists the active research authorities for the three-workflow human study and separates them from historical design material.

## Active authority order

1. [Course / Configuration exact interaction specification](03-workflows/course-configuration-workflow-exact-interaction-specification.md)
2. [Information / Decision exact interaction specification](03-workflows/information-decision-workflow-exact-interaction-specification-frozen.md)
3. [Troubleshooting / Recovery exact interaction specification](03-workflows/troubleshooting-recovery-workflow-exact-interaction-specification-frozen.md)
4. `04-observation/frozen-three-workflow-observation-coding-specification.docx`
5. [Research web application requirements](05-application/research-web-application-requirements.md)

The interaction specifications control actor-visible states, content, actions, transitions, feedback, commitments, reversibility, and outcomes. The frozen observation/coding specification controls canonical observation, exposure, action/system-event vocabularies, atomic coding, predefined measures, endings, quality, interpretation metadata, and reference traces. If an implementation contradiction appears, report it rather than inventing research behavior.

## Supporting documents

The `01-foundations` and `02-workflow-design/updated` directories contain the current methodological framing, construct separation, workflow-definition procedure, and literature grounding. Other older workflow-selection documents are research history and do not define the active application.

The `archive` directory is non-executable historical material. It is not linked by the workflow registry, participant routes, admin previews, exports, or active application requirements.

## Repository map

| Path | Purpose |
|---|---|
| `docs/03-workflows/` | Three frozen actor-visible interaction specifications. |
| `docs/04-observation/` | Frozen shared observation/coding authority and supporting requirements. |
| `docs/05-application/` | Implemented application requirements. |
| `src/workflows/core/` | Shared pure research contract, observation semantics, registry, and fixtures. |
| `src/workflows/*-*/` | Three explicit TypeScript workflow modules. |
| `src/lib/study/` | Server execution, assignment, session, survey, export, and policy infrastructure. |
| `src/app/` | Generic participant, admin, and route-handler surfaces. |
| `src/db/` | Active Drizzle schema. |
| `supabase/migrations/` | Versioned PostgreSQL/RLS migrations. |
| `e2e/` | Browser-level foundation checks. |
