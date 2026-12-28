# Permanent owner review handover

For every future Codex task/session, regardless of task scope or current working directory, follow the **Mandatory owner/external review handover** workflow in:

`C:/Users/ondre/Desktop/PROJECTS/PersonalBrand/filipondrej-site/frontend/AGENTS.md`

Prepare the centralized package at `frontend/.portfolio-local/REVIEW/` at task completion. When PORTFOLIO_LOCAL_DIR is set, use its REVIEW subdirectory. Keep evidence in the sibling audit directory, and never export backups. Read the active guides under frontend/docs along with root AGENTS.md and README.md. Update the original export inputs and run these commands.

```powershell
node C:/Users/ondre/Desktop/PROJECTS/PersonalBrand/filipondrej-site/frontend/scripts/export-review.mjs
node C:/Users/ondre/Desktop/PROJECTS/PersonalBrand/filipondrej-site/frontend/scripts/export-review.mjs --verify
```

Include all relevant current-task artifacts recursively, keep necessary comparisons, synchronize canonical documentation, and verify self-contained relative links/assets. Do not copy raw diagnostic traces, temporary builds, caches or unrelated history. The generated package is not a second source of truth. Do not interrupt ongoing implementation or repeat production tests just to package existing evidence.

This global pointer applies the handover workflow across working directories; other repository-specific implementation instructions apply when working on that repository.
