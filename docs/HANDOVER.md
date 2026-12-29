# Media backdrop handover · 29 December 2026

**Stage 9F is approved and closed. Stop before Stage 10.** The media Close correction awaits external review. Keep the documented storage exception for future external backup. No commit, push or deployment. [Decisions and outstanding findings](ROADMAP.md) · [Workflow](../AGENTS.md#mandatory-ownerexternal-review-handover) · [Build and checks](../README.md#development-and-verification).

## What changed

Removed the full-screen backdrop filter from the photograph, Promo and Press overlays. Each retains 98% black, a stationary Close target and the 10px local face blur. No change to the 300ms rotation, project header, zoom and pan, players or dismissal handlers. The earlier video corner correction is part of the comparison baseline.

## Verification

**Verified locally.** At 1920 × 980, Firefox 162 rose from 6–7 intermediate samples on the panned 299% photograph and 8–9 on video entry to 33 throughout. Edge 159 retained 33. Both matched the project header on entry and exit. The eight settled screenshot pairs had identical button pixels and a maximum difference of 5/255 per color channel anywhere.

The [focused checks](../README.md#media-close-verification), matched images and three-declaration patch are in audit/2026-12-29/media-backdrop/evidence. The previous diagnosis, rapid reversal, reduced motion and touch checks remain in audit/2026-12-28/media-close/evidence. The earlier Contact correction and its 22-profile results remain recorded in the roadmap and audit/2026-12-28/contact-title/evidence.

Both headless browsers also exercised rotation during controlled local WebM playback. All seven simulated video checks passed in Edge. Physical presentation, live Vimeo playback and the earlier 24 publication findings remain separate.

## Recovery

Within the private root use backups/2026-12-28-pre-9F2. Read ROLLBACK.md and the split-tree instructions in audit/2026-12-28/stage-9f2/evidence/RECOVERY.md before recovery. The split procedure supersedes the whole-directory reversal in step 3. Restore to an empty location and verify SHA-256 against the manifest before replacing anything. Preserve subsequent changes. Do not modify archived bytes or permanently retire evidence until independent recovery is verified.

The 9F.1 REVIEW is parked intact in REVIEW-9F1. The original 9F.2 upload is preserved in backups/2026-12-28-pre-9F2-retry. The approved move accounted for 19,333 files. The new audit tree had another 14 original 9F.2 evidence files at retry time.

After the restart, Windows returned error 5 (access denied) for every no-overwrite directory rename. All 52 sources remain under frontend/.audit and their destinations are vacant. Of 37,736 files there, 24,588 matched by SHA-256. The other 13,148 under Default matched by file ID, length and modification time only. The access lists and available Windows events did not identify the enforcing component. No permissions were changed and no evidence was deleted.

See audit/2026-12-28/stage-9f2-retry/evidence/REPORT.md in private storage. Keep the split recovery procedure in effect. Before any future move, recheck access, file hashes, empty destinations and both inventories. Remove the legacy directory only after it is completely empty.

## Review priorities

Review the turn at a corner, including when entering by keyboard first. Keep E02 open, B06 and D06 held, V10 closed and all [publication gates](ROADMAP.md#publication) in force. The unresolved Windows access restriction belongs to the future independent backup.
