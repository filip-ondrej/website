# Permanent owner review handover

For every future Codex task/session, regardless of task scope or current working directory, follow the **Mandatory owner/external review handover** workflow in:

`C:/Users/ondre/Desktop/PROJECTS/PersonalBrand/filipondrej-site/frontend/AGENTS.md`

Prepare the centralized package at `frontend/REVIEW/` at task completion. Update the original export inputs and run:

```powershell
node C:/Users/ondre/Desktop/PROJECTS/PersonalBrand/filipondrej-site/frontend/scripts/export-review.mjs
node C:/Users/ondre/Desktop/PROJECTS/PersonalBrand/filipondrej-site/frontend/scripts/export-review.mjs --verify
```

Include all relevant current-task artifacts recursively, keep necessary comparisons, synchronize canonical documentation, and verify self-contained relative links/assets. Do not copy raw diagnostic traces, temporary builds, caches or unrelated history. The generated package is not a second source of truth. Do not interrupt ongoing implementation or repeat production tests just to package existing evidence.

This global pointer applies the handover workflow across working directories; other repository-specific implementation instructions apply when working on that repository.
