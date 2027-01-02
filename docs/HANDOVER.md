# Contact captions · 2 January 2027

## Contact captions

Lightened the Contact caption gradient for every year. The three black opacity stops changed from 72%, 68% and 32% to 61%, 59% and 22%. All four photos were checked at 1440×900 and 390×844 in Edge on localhost. Estimated minimum 2018 caption contrast was 4.61:1 on desktop and 4.56:1 on mobile. See deliverables/contact-lighter/REPORT.md in REVIEW for both versions. Measurements cover the settled 2016–2019 photos. No production build or deployment for this opacity change.

## Previous Press review

**Stage 10 adaptive Press titles are ready for owner review.** Keep the documented storage exception for future external backup. No commit, push or deployment. [Decisions and outstanding findings](ROADMAP.md) · [Workflow](../AGENTS.md#mandatory-ownerexternal-review-handover) · [Build and checks](../README.md#development-and-verification).

## Press titles

Each Press card keeps its full title whenever it fits. All five fit one line at 390px using four alternatives. At 320px all five wrap to two lines. Checked every integer width from 320 to 2560px and back in Edge. All 22,410 card checks agreed with independent measurements. No premature shortening, clipping or direction-dependent differences.

| Card | Full title | Alternative | Short shown (px) | Full shown (px) | Two lines (px) |
|---|---|---|---|---|---|
| 01 | Slovak Ministry of Education Award | Education Ministry Award | 320–358, 359–562 | 563–2560 | 320–358 |
| 02 | From School to the World Stage | From Class to Champion | 320–344, 345–460 | 461–2560 | 320–344 |
| 03 | RoboCup World Champions | — | — | 320–375, 376–2560 | 320–375 |
| 04 | Best Hardware at RoboCup World Finals | Best Hardware at Worlds | 320–352, 353–747 | 748–2560 | 320–352 |
| 05 | RoboCup Slovak National Finals | Slovak Robotics Finals | 320–322, 323–459 | 460–2560 | 320–322 |

These ranges reflect the tested Rajdhani font in Edge. Each card measures its own heading. The same resize sequence produced 16 ResizeObserver warnings at identical widths in the previous and current builds. The titles changed only when expected. The screenshots and 15 interaction checks used a local robotics clip. Live provider playback was outside this pass.

The isolated production build, static export verification, typecheck and lint passed. Lint reported eight existing warnings. See audit/2026-12-31/adaptive-press/evidence/REPORT.md in private storage for the twelve screenshots, measurements and font checks. The earlier full-title comparison remains in audit/2026-12-30/press-titles/evidence/.

## Stage 10 Press

The following results refer to the earlier population pass. The original evidence is in audit/2026-12-30/stage-10-press/evidence/. The [Press guide](../content/README.md#edit-a-press-video) explains the five live records and their order. Only Press has switched to the new authoring tree. The five obsolete fixtures and component array were removed. Promo, subtitles and other editorial sections remain untouched.

The isolated export passed [build and Press checks](../README.md#stage-10-press-verification). Controlled clip results are separate from provider results. Live YouTube playback advanced in Edge. All four Vimeo previews and dialogs returned HTTP 401 locally. Verify playback and sound on the intended host before release. No deployment or further migration is authorized.

## Stage 10B.2

The original Promo checks are under audit/2026-12-29/stage-10b2-promo/evidence/. Both defaults in `src/components/02_PromoVideo.tsx` and both [Film fields](../content/film/film.json) use https://vimeo.com/1258525162. The owner’s component bytes are unchanged. The homepage passes no overrides and still reads its component defaults.

The in-memory check verified each iframe URL, flags and independent prop binding. Direct Vimeo requests returned 401 for both frames. Live playback needs confirmation on the intended host. There was no production build or browser test. At that stage the previous ID remained in 13 places, including the Press samples. Stage 10 Press subsequently replaced those samples and updated the video verification fixtures.

## Stage 10B.1

For the earlier migration, read REPORT.md in its original evidence folder and compare the [authoring guide](../content/README.md) with inventory.json, migration.json, copy.json and assets.json in the evidence folder. The original evidence is under audit/2026-12-29/stage-10b1/evidence/. The 10B.1 review included all 93 authoring files. Its upload carried the text, original paths and hashes, with a labelled substitution for one template image and a verbatim text copy in template-source.json.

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

Review the copied facts, comparisons, unresolved references and ownership before deciding how to author the 18 blocks in a later stage. Defer discovery and publication to a separate stage. Keep E02 open, B06 and D06 held, V10 closed and all [publication gates](ROADMAP.md#publication) in force. The unresolved Windows access restriction belongs to the future independent backup.
