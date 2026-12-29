# Initial content migration handover · 29 December 2026

**Stage 10A is approved. Stage 10B.1 is ready for review. Stop before 10B.2.** Keep the documented storage exception for future external backup. No commit, push or deployment. [Decisions and outstanding findings](ROADMAP.md) · [Workflow](../AGENTS.md#mandatory-ownerexternal-review-handover) · [Build and checks](../README.md#development-and-verification).

## Stage 10B.1

Start in REVIEW/LATEST.md or the ZIP’s LATEST.md. Read deliverables/stage-10b1/REPORT.md, then compare the [authoring guide](../content/README.md) with inventory.json, migration.json, copy.json and assets.json in the evidence folder. The original evidence is under audit/2026-12-29/stage-10b1/evidence/. The full review includes all 93 authoring files. The upload carries the text, original paths and hashes, with a labelled substitution for one template image and a verbatim text copy in template-source.json.

The new tree holds eight sections, site settings, templates and fixtures. All four base projects, 13 placeholder rows, 52 events, two achievements, 17 partners and five provisional Press records were reconciled. All 30 copied originals and 309 protected files matched their source hashes. The working copy adds 56,304,240 bytes. The 22 missing files are still missing. No production source switch or test build took place. The site continues to use the original inputs.

## Stage 10A

The approved assessment remains under audit/2026-12-29/stage-10a/evidence/ in private storage. Read REPORT.md, MAP.md, BLOCKS.md, EXAMPLES.md and PLAN.md. The four JSON ledgers preserve record projections, file hashes, copy locations and ordering comparisons.

Four base projects feed 17 archive rows, including 13 fixtures. The two fetched story loaders omit explicit chapters. All 115 public files were inventoried and 22 local references remain missing. The linked Boyser template and unverified embed remain separate findings. No application content, layout, motion, dependencies or build behavior changed.

Source checks covered 42 packing cases and both example parses. The existing fictional Rook fixture exercised all 18 body renderers in Node. No production or browser tests were repeated for this assessment. The owner subsequently approved year or year-month dates, size/date/slug ordering with interlocking and the current homepage selections. Final galleries, shared media policy, story syntax, featured gaps and public URLs remain open.

The review exporter now distinguishes Windows drive letters from HTTPS URLs in Markdown and JSON. This correction preserves public media and partner references in the inventory and the example links. It does not affect the site export.

## Prior media correction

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

Review the copied facts, comparisons, unresolved references and ownership before deciding how to author the 18 blocks in 10B.2. Defer discovery and publication to a separate stage. Keep E02 open, B06 and D06 held, V10 closed and all [publication gates](ROADMAP.md#publication) in force. The unresolved Windows access restriction belongs to the future independent backup.
