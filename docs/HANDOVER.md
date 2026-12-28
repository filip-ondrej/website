# Contact title handover · 28 December 2026

**Stage 9F is approved and closed. Stop before Stage 10.** The Contact correction is ready for review. Keep the documented storage exception for future external backup. No commit, push or deployment. [Decisions and outstanding findings](ROADMAP.md) · [Workflow](../AGENTS.md#mandatory-ownerexternal-review-handover) · [Build and checks](../README.md#development-and-verification).

## What changed

At 768 × 1024 the previous title reached only 74.6% of its scroll animation. The last five glyphs never appeared. A direct jump could also miss the entry observer entirely. Contact now uses the existing completion state when the document ends or the normal 80% threshold is reached. Typing, pre-completion reversal, the final cursor, spacing, footer and controller retain their existing behavior.

## Verification

The pinned isolated production builds reproduced the defect and verified the correction. In 22 matched profiles, all 17 glyphs appeared in normal and reduced motion. Document height and the title, wrapper, footer and frame bounds matched the earlier build. The [focused checks](../README.md#contact-title-verification) also covered the End key, reverse motion, reduced motion before scrolling, orientation change and direct fragment entry. Evidence is under audit/2026-12-28/contact-title/evidence in private storage.

The earlier sitewide verification and 24 publication findings remain on record. The Contact checks used local Edge with emulated touch. Physical-device, live delivery, provider and deployment verification remain separate.

## Recovery

Within the private root use backups/2026-12-28-pre-9F2. Read ROLLBACK.md and the split-tree instructions in audit/2026-12-28/stage-9f2/evidence/RECOVERY.md before recovery. The split procedure supersedes the whole-directory reversal in step 3. Restore to an empty location and verify SHA-256 against the manifest before replacing anything. Preserve subsequent changes. Do not modify archived bytes or permanently retire evidence until independent recovery is verified.

The 9F.1 REVIEW is parked intact in REVIEW-9F1. The original 9F.2 upload is preserved in backups/2026-12-28-pre-9F2-retry. The approved move accounted for 19,333 files. The new audit tree had another 14 original 9F.2 evidence files at retry time.

After the restart, Windows returned error 5 (access denied) for every no-overwrite directory rename. All 52 sources remain under frontend/.audit and their destinations are vacant. Of 37,736 files there, 24,588 matched by SHA-256. The other 13,148 under Default matched by file ID, length and modification time only. The access lists and available Windows events did not identify the enforcing component. No permissions were changed and no evidence was deleted.

See audit/2026-12-28/stage-9f2-retry/evidence/REPORT.md in private storage. Keep the split recovery procedure in effect. Before any future move, recheck access, file hashes, empty destinations and both inventories. Remove the legacy directory only after it is completely empty.

## Review priorities

Review the normal-motion tablet comparison and the keyboard sequence. Keep E02 open, B06 and D06 held, V10 closed and all [publication gates](ROADMAP.md#publication) in force. The unresolved Windows access restriction belongs to the future independent backup.
