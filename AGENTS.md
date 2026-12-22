# Repository working instructions

## Stage 9A.1 · Repository audit · 22 December 2026

Stage 9A.1 is investigation only. Preserve the owner’s uncommitted changes, all approved behavior and the Stage 8B review evidence. Stop for external review and explicit owner approval before any 9A.2 batch. The [protection register](.audit/2026-12-22/stage-9a1/evidence/PROTECTED.md) includes the ProgressLine state signal, 51 anchor call sites, story sessions, motion studio inputs under .audit, original media and static form. Keep the three unused Bubble copies out of routine cleanup. No production, dependency or deployment changes were made.

[Audit](.audit/2026-12-22/stage-9a1/evidence/REPORT.md) · [Findings](.audit/2026-12-22/stage-9a1/evidence/FINDINGS.md) · [Protected paths](.audit/2026-12-22/stage-9a1/evidence/PROTECTED.md) · [Batch plan](.audit/2026-12-22/stage-9a1/evidence/PLAN.md)

[Roadmap](ROADMAP.md) · 9A investigation and proposed cleanup batches → 9B engineering audit → 9C visual and UX audit → 9D corrections and consolidation → 9E regression verification → 10 content architecture and authoring workflows.

## Stage 8B.2 · Collaborate · 22 December 2026

**Stage 8B remains open for final visual approval.** Stages 1–8A remain approved. This entry and [HANDOVER.md](HANDOVER.md) supersede earlier paused, reserved-column, framed-form and provisional-copy notes. Preserve the current working tree, including the owner's latest copy and the arrowless submit button. The photograph is temporary. Filip successfully tested email delivery. Preserve the working integration.

- Keep /collaborate local to its route. Preserve the navbar, shared BookAction and disclosure motion, one root ProgressLine through the contact footer, and the existing homepage and archive paths. Keep selector styling, arrow suppression and validation specific to this form.
- At 1360px and wider keep the 45/55 split. From 1100px to below 1360px interpolate the split from 40/60 toward 45/55, with the column gap and extra inset increasing in step. Use the existing type and spacing tokens. Below 1100px use one fluid content column for the invitation and form. At 26rem of invitation width and above in this stacked layout, keep the caption beside the square portrait. Below 26rem use a 54/46 first row with a two-line title and a 5∶6 portrait. Set the caption full width below them, aligned left. From 640px keep all three pairs together. Below 640px stack them together. Use the same pair class for Name/Email, selectors and conditional answers, with a single Other spanning the row. Preserve the caption break after “just send it.”
- For future breakpoint changes, sweep 320 → 3840 → 320 in CSS pixels with both Other fields visible. Check each pair changes once each way. Refresh the [native screenshot matrix](.audit/2026-12-22/stage-8b-mobile/evidence/index.html), including both sides of each boundary and full pages.
- Preserve the [approved content and field names](CONTENT_GUIDE.md), [responsive layout and controls](STYLE_GUIDE.md) and [Netlify setup](README.md#netlify-forms). Synchronize the static definition with the client, including conditional answers. Never simulate successful delivery.
- Review status wrapping and disabled dropdown contrast separately from the intentional 1px button lift. These observations remain open for review. See the [next steps](ROADMAP.md) before changing any shared behaviour.
- Use the mandatory handover workflow below. Include the current native captures, measurements, dated tests and Stage 8B implementation in the upload. The mobile pass compared 23 Edge profiles and checked ten Firefox widths. Preserve the 511/512px touch and 526/527px scrollbar comparisons at the default root size. Review [remaining visual checks](HANDOVER.md) before closing the stage. No commit, push or deployment is authorized by this handover.

## Timeline crossing · 21 December 2026

Keep Stage 8B paused. The timeline crossing uses the ordinary 50px allowance. Preserve the existing scroll controller and other crossing rules.

[Verification](.audit/2026-12-21/timeline-line/review/REPORT.md) · [Visual comparison](.audit/2026-12-21/timeline-line/review/index.html)

## Homepage regression review · 21 December 2026

Keep Stage 8B paused for owner review. Use the measured page width for named rail coordinates and Press geometry. Reserve only the gutter released by a lock. Both collaboration rings follow the drawn tip. Preserve the existing portal parameters and scroll controller.

[Findings and checks](.audit/2026-12-21/regressions/review/REPORT.md) · [Visual comparisons](.audit/2026-12-21/regressions/review/index.html)

## Stage 8A.2 / Owner-approved archive integrated at /projects

**20 December 2026.** Use /projects for the approved archive. Keep the existing homepage gallery gateway, showcase navigation, shared story lifecycle and single root ProgressLine. Select the vertical content rail from the mounted archive anchors. The homepage path stays unchanged.

The /test and /test/archive pages are retired. Only /test/motion and /test/consolidation remain as development tools. Earlier route and approval notes below are historical. No deployment.

[Integration report](.audit/2026-12-20/archive-production/review/REPORT.md) / [Visual comparison](.audit/2026-12-20/archive-production/review/comparison.json) / [Build](.audit/2026-12-20/archive-production/review/build.json)

## Shared photo viewer — Close button rotation · visual review pending

**18 December 2026.** The shared photo viewer now rotates the square and X together. This owner request supersedes the earlier glyph-only correction and the archive checkpoint freeze for this viewer control alone. Use one rotating visual face with a stationary 44 px hit area. Keep the existing motion token, focus, gestures and layer lifecycle. Archive approval is separate. No build, commit or deployment.

[Close-up comparisons](.audit/2026-12-18/photo-close-rotation/evidence/index.html) · [Verification](.audit/2026-12-18/photo-close-rotation/evidence/REPORT.md)

## Stage 8A.1 — Project Archive assessment · prior checkpoint

**18 December 2026. The owner approved Stage 7C.3. Stage 7 is complete.** This supersedes earlier pending approval and Stage 8 status notes. Preserve the approved homepage, motion settings and shared story lifecycle. Stage 8A.1 covers assessment of /projects only. Stop for owner review before prototyping, implementation, content population, production build, commit, push or deployment.

[Assessment and direction](.audit/2026-12-18/stage-8a1/evidence/REPORT.md) · [Screenshot review](.audit/2026-12-18/stage-8a1/evidence/index.html)

## Stage 7C.3 — Production motion · owner-approved 18 December 2026

**17 December 2026.** The owner authorized production implementation of Preferred across the eight comparison scenes. The 57 custom settings supersede Proposed. Keep the shared CSS tokens and per-layer exit lifecycle. Preserve the controller, ProgressLine, timeline, loading, PromoVideo, activity gates and automatic schedules. The implementation received owner approval on 18 December. This supersedes earlier motion and test-route status notes.

[Implementation report](.audit/2026-12-17/stage-7c3/evidence/REPORT.md) · [Approved and measured values](.audit/2026-12-17/stage-7c3/evidence/PARAMETERS.md)

## Stage 7C.2 — Owner motion preference recorded

**17 December 2026.** The owner selected the [full 57-parameter configuration](.audit/2026-12-17/stage-7c2/evidence/PREFERRED.json) for all eight scenes. It opens as Preferred on /test. This supersedes the earlier open timing questions. Retain the 200 ms binary hold and leave/blur repeat, 400 ms partner dim, 1400 ms press slide, 800 ms manual footer fade and 300/250 ms story/media exits. [Comparison specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md). Production implementation is not authorized by this preference.

## Stage 7C.2 — Motion studio at /test

**17 December 2026.** On the normal development server, open /test for the motion comparison. This supersedes separate-server instructions for this checkout. The robotics sample remains at /test-samples/project-modal/index.html. Production retains its previous test page. Motion choices and media fixtures are unchanged and await owner review. [Preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Route verification](.audit/2026-12-17/stage-7c2-test/evidence/REPORT.md)

## Stage 7C.2 — Motion comparison prototype · owner review pending

**17 December 2026.** Stage 7C.1 assessment is owner-approved. This supersedes the earlier assessment-only status. The isolated prototype is the only authorized implementation. Preserve Stages 1–7B.4 and all production inputs. Stop before production motion changes, broad testing, commit, push or deployment.

[Local preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Motion specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md)

## Stage 7C — Unified Motion System · owner review pending

**17 December 2026.** Stages 1–7B.4 remain owner-approved. Stage 7C assessment and proposal supersede earlier unstarted status. Owner authorized assessment and proposal only. Preserve the current runtime, including all scroll ownership, same-paint ProgressLine and film synchronization, timeline geometry and expansion, activity gating, responsive layout and cinematic effects. Stop for owner review before prototyping, implementation, broad performance work, commit, push or deployment.

[Recordings and review](.audit/2026-12-17/stage-7c/evidence/index.html) · [Inventory](.audit/2026-12-17/stage-7c/evidence/INVENTORY.md) · [Proposal](.audit/2026-12-17/stage-7c/evidence/SPEC.md)

## Stage 7B.4 — completed and owner-approved

**17 December 2026 owner approval:** Stage 7B.4 production modal consolidation, including the final lifecycle refinements and domain-specific hero requirement correction, is completed and owner-approved. This supersedes earlier pending-review statements and the universal hero-image requirement below; those entries preserve checkpoint history. Stage 7C remains unstarted and is not authorized.

Published ProjectModal and AchievementModal stories require at least one hero photograph; their compact text introductions remain defensive fallbacks. CollaborationModal photographs are optional: a photograph, the original logo treatment or the existing compact text introduction are intentional layouts. Missing collaboration imagery is not a publication blocker. MTEC is valid without a photograph; the earlier Stage 10 missing-MTEC-imagery finding is superseded. The content validator now passes all seven current stories.

The shared responsive shell, approved styles/animations, 18 optional blocks and stable keyed reading lifecycle remain preserved. Twelve focused collaboration layout/lifecycle checks pass at desktop/mobile sizes; TypeScript and scoped lint pass. Earlier consolidation and lifecycle evidence remains supporting history; no extensive tests or build are repeated for this correction.

[Completion report and layouts](.audit/2026-12-17/stage-7b4-complete/evidence/REPORT.md). No unrelated changes, Stage 7C, commit, push or deployment.


## Earlier Stage 7B.4 refinement — approval and hero policy superseded

One keyed SharedStoryModal mount now owns one stable reading session. Ordinary parent renders preserve initial content, runtime bindings and the rendered HTML subtree; they cannot reinitialize scrolling/reveals, replace active media/CAD nodes or steal focus. The close callback follows the latest committed parent callback. A new story ID or close/reopen starts a new session; live replacement of a mounted story's content requires a new key. Gallery and code-toggle listeners explicitly clean up for repeated effect setup on the same DOM.

Published projects and achievements require at least one hero photograph; their missing-media introductions are defensive. Collaborations intentionally support an optional photograph, logo or compact text introduction. Run the Stage 10 gate with node scripts/validate-story-heroes.mjs; collaboration imagery is optional and MTEC has no missing-imagery publication blocker. Existing-media compositions, animation declarations and records are preserved.

[Focused refinement report](.audit/2026-12-17/stage-7b4-refinement/evidence/REPORT.md). Stage 7B.4 awaits final owner approval. No Stage 7C, extensive testing, broader performance work, commit, push or deployment.


## Stage 7B.4 — production modal consolidation, owner review pending

**17 December 2026 owner decision:** Stage 7B.3, including the stationary-frame SVG-X correction, is owner-approved. Stage 7B.4 production consolidation is now authorized and implemented for review. This status supersedes earlier pending Stage 7B.3 / migration-unstarted notes below; they retain historical provenance.

ProjectModal, AchievementModal and CollaborationModal now use one responsive SharedStoryModal. Header, data-driven chapter navigation, reading progress, native scrolling, reveals/counters, gallery, photograph zoom/pan, focus, keyboard and lifecycle behavior share one owner. Existing record shapes, Markdown conventions, loaders and triggers remain supported by domain adapters. The 18 approved blocks are independently optional in ordered chapters; media-free projects retain their title. Approved Achievement styling, robotics block styling and Stage 7B.2 geometry remain the visual authorities.

Review preview: http://localhost:3000/test/consolidation?domain=project (also achievement/collaboration; add &minimal or &blocks). The original /test robotics reference remains unchanged. [Architecture and migration report](.audit/2026-12-17/stage-7b4/evidence/ARCHITECTURE.md) · [Visual comparisons and focused results](.audit/2026-12-17/stage-7b4/evidence/index.html).

Stage 7B.4 awaits owner review. Stage 7C, unrelated migration and performance investigation are unstarted. No commit, push or deployment.


## Correction — zoomed photograph X hover

**17 December 2026 owner correction:** The owner rejects the previous close animation. The rotating bordered face is removed: only one rigid SVG X rotates, while the button frame and hit target stay stationary. Original PromoVideo quarter-turn timing and easing are retained. The earlier boxed-face correction is superseded; its hover/angle checks did not establish the requested visual result.

Verified on zoomed photographs at 173% and 299% in fresh Edge and Firefox instances: the frame stays axis-aligned, the X turns monotonically to 90°, moving corner hover stays stable, Escape closes only the photo, and clicking X restores the exact story scroll position. Only the isolated image-viewer close markup and close CSS change; all other source/public inputs remain byte-identical. [Close-up frames and recording](.audit/2026-12-17/zoomed-close-fix/evidence/index.html). Preview: http://localhost:3000/test — refresh the page to load the updated sample. Focused desktop browser checks only; no broad testing, redesign, production-component edits, commit, push or deployment. Final Stage 7B.3 approval remains pending.

## Stage 7B.3 — final refinement, approval pending

**17 December 2026 owner authorization:** The current robotics design is owner-accepted. Final functional refinements are implemented only in the isolated ProjectModal prototype and await final Stage 7B.3 approval. Stages 1–7B.2 and all production components remain preserved. This supersedes older “Stage 7B.3 unstarted” notes for this isolated prototype only; production architecture migration is not authorized.

The fullscreen close defect is reproduced with moving pointer input at a corner: rotating the clickable button destabilized its own hover boundary. Keep the target stationary and rotate its visual face with PromoVideo’s original 300ms curve, backgrounds, border and glyphs. Wheel/pinch zoom and drag pan preserve aspect, gallery controls, Escape and exact immediate story-scroll restoration. CAD fits projected model bounds, uses readable key/fill lighting and retains native story wheel scrolling. C/Python highlighting shares existing code styling/copy/folding.

Navigation now follows explicit chapter data, including an optional hero chapter. Names, labels and both chapter/block orders are data-driven; all 18 block types work in arbitrary ordinary/hero chapters. Minimal, medium and comprehensive configurations use the same renderer. [Configuration contract](public/test-samples/project-modal/CONFIGURATION.md) · [Final evidence](.audit/2026-12-17/stage-7b3-final/evidence/index.html). 35 focused checks pass; all 100 source/public/config files outside the sample retain task-start bytes.

Focused live Edge/DPR 1 checks only, with CDP touch emulation for pinch/pan; no physical touchscreen or cross-browser certification. No broad suite or production build, aesthetic redesign, component consolidation, global motion work, commit, push or deployment. **Stop for final Stage 7B.3 owner approval.**

## Rook robotics prototype — owner review

**17 December 2026 owner direction:** The owner accepts the overall AchievementModal-inspired visual direction. The isolated /test sample now tells one fictional Arduino robotics build, with a custom carrier PCB, printed mechanical parts and C++ control software. These requested refinements await owner review; production components and Stages 1–7B.2 remain preserved.

Hero galleries use the homepage tile’s actual pagination faces, 6px spacing, 44px targets, hover choreography and 450ms crossfade. Chevrons are capped at 80px; hero dots sit above the stationary editorial copy. All hero, inline, paired and gallery photographs open an aspect-preserving viewer using PromoVideo’s exact 300ms backdrop / 400ms scale-in / X hover and immediate close. Escape closes only the photograph and restores the exact story scroll position. Highlighted C++ snippets support optional filenames, copy, collapse and source downloads. Download buttons retain natural widths and wrap horizontally. Captions are clearer; optional wide technical media and a two-level CAD control hierarchy are demonstrated. Wheel input scrolls the story; CAD starts only on activation and renders on demand.

31 focused checks pass, including actual OBJ rendering, ASCII STL import, content-derived navigation, all 18 independently optional body-block types and seven download links. Exact image-close scroll restoration is recorded at 1314 → 1314px. Desktop/mobile full-story captures, representative compositions, interaction recordings and component inventory are in the [current review](.audit/2026-12-17/robotics-refinement/evidence/index.html). The actual CAD export workflow is in [the build notes](public/test-samples/project-modal/assets/rook/build-notes.md). Preview: **http://localhost:3000/test**.

Live headless Edge / DPR 1 only. Scripted desktop/mobile recordings demonstrate real UI frames and choreography, not physical-device frame pacing. No cross-browser/device certification, hardware validation, production build or broad test suite. Photos are generated, video simulated and meshes conceptual. No architecture consolidation, global motion work, commit, push or deployment. **Stop for owner review.**

## Project modal sample — /test

**17 December 2026 owner request:** the current engineering modal prototype is now accessible on the website at **/test** (http://localhost:3000/test during development). Start the normal website development server; a separate preview server is no longer required. The route embeds the complete sample in a full-viewport same-origin frame so its existing styling, responsive geometry, animations and interactions remain isolated. The parent uses the existing shared scroll lock.

The canonical editable sample now lives in public/test-samples/project-modal, with its local media, CAD, downloads and licensed fonts. Its 27 files retain the previous prototype’s bytes; only the two route-wrapper files are new implementation. The older ignored prototype is a historical snapshot; its optional helper server now serves the canonical public sample when run in this repository. No existing project records, production modal components or shared design rules change. The new route has noindex metadata.

[Route verification](.audit/2026-12-17/test-page/evidence/REPORT.md). Desktop/mobile composition, gallery, CAD, video, six downloads and close/reopen pass on /test without requests to port 4520; TypeScript passes. Visual approval remains pending. No commit, push or deployment.

## Current design review — Achievement-based engineering prototype

**14 December 2026:** the owner rejects the initial engineering prototype’s visual identity and animations while retaining its content capabilities. The isolated refinement now uses the current AchievementModal as its primary visual/motion authority. Its exact component CSS is snapshotted locally; ProjectModal supplies its actual gallery and document-button rules. The production modals, records and shared CSS remain unchanged. Stages 1–7B.2 remain owner-approved.

The refined hero restores Achievement typography, metadata, gradient, spacing and READ THE STORY SVG invitation. Native editorial headings, 550px/90% prose, badges, image/quote borders, card choreography and document controls replace the initial generic styling. Actual opening, stagger, one-shot/hover arrow, section/image reveals, counters, cumulative chapter state and immediate close behavior are retained. The five-entry narrow header now fits its labels and keeps Close in a separate lane. All 17 optional body block types, galleries, video, on-demand CAD and six downloads remain.

[Native comparisons and recordings](.audit/2026-12-13/engineering-modal-refinement/evidence/index.html) · [Report](.audit/2026-12-13/engineering-modal-refinement/evidence/REPORT.md) · [Motion contract](.audit/2026-12-13/engineering-modal-refinement/evidence/MOTION_CONTRACT.md). Live preview remains http://127.0.0.1:4520/.

Five representative viewport profiles retain identical shell/header bounds and hero gradients; all labels fit, with no horizontal overflow. All 975 sampled style declarations match. Focused capability checks pass; all 98 production/public/config hashes match task start. Native desktop/mobile side-by-side animation recordings and refreshed full-story captures are included. Live Edge/DPR 1 only; no cross-browser/device certification, build or broad suite. **Stop for owner visual/motion review. No production changes, consolidation, global motion harmonization, commit, push or deployment.**

## Rejected visual candidate — initial engineering prototype

**13 December 2026:** Stages 1–7B.2 remain owner-approved. The owner authorizes a separate comprehensive fictional engineering Project modal for selecting future reusable content components. Kestrel is a complete inspection-rover case study, served only at http://127.0.0.1:4520/ from an ignored audit folder. No production routes, project records, existing modal components or shared CSS are modified; all 98 runtime/public/config input hashes match task start.

The prototype preserves the approved shell geometry through a task-start CSS snapshot, the original desktop aesthetic, single-row chapter/close header, 4:3 hero, independent 24px copy position and native modal scrolling. Five entries are generated from available chapters. Seventeen optional body block types plus the hero demonstrate the requested editorial/media/engineering components. Three illustrative generated photographs crossfade beneath stationary typography; an on-demand WebGL assembly, local simulated video and six genuine downloadable concept files are included. No dependencies were added.

[Preview and review report](.audit/2026-12-13/engineering-modal/deliverable/README.md) · [Component inventory](.audit/2026-12-13/engineering-modal/deliverable/COMPONENTS.md) · [Screenshots](.audit/2026-12-13/engineering-modal/deliverable/index.html) · [3D viewer evaluation](.audit/2026-12-13/engineering-modal/deliverable/VIEWER_EVALUATION.md).

Focused live Edge/DPR 1 checks and full-length desktop/mobile captures pass. The model and video are concept demonstrations; the story, metrics and quote are fictional. No production build or broad regression suite was needed because production inputs are unchanged. **Stop for owner design review. Shared architecture/consolidation and production Stage 7B.3 remain unstarted. No commit, push or deployment.**

## Completed and owner-approved — Stage 7B.2 responsive modals

**13 December 2026 owner approval:** Stages 1–7A and Stage 7B.2 are completed and owner-approved, including the restored original desktop design, single-row responsive header and latest hero positioning. The current working tree, including manual owner adjustments, is authoritative. This status supersedes earlier pending/rejected checkpoint language below; those entries preserve history.

The final sizing check retains the existing shared shell for ProjectModal, AchievementModal and CollaborationModal. Desktop stays 1:1, bounded by 90% of the shorter viewport dimension and 900px, with the approved narrower-desktop 810px cap retained. This already satisfies the requested min(90vmin, 900px) upper limit and leaves intentional background around the focused floating window. The separate near-full-screen portrait composition remains intact. No runtime edits were needed; internal proportions, type, chapters, hero geometry, animations and interactions are preserved exactly.

Quick live Edge/DPR 1 inspection covers all three types at 390×844, 1440×900, 1920×1080 and 3440×1440, with an additional 1200×1200 sizing sample. Desktop shells are 810×810 or 900×900; phone shells are 376×813.6875. All 98 runtime/public/config input hashes match task start. This is a focused composition check, not new Firefox, physical-device or accessibility certification. No build or extensive tests were repeated.

[Completion report](.audit/2026-12-13/stage-7b2-complete/evidence/REPORT.md) · [Current compositions](.audit/2026-12-13/stage-7b2-complete/evidence/index.html).

**Stop here. Stage 7B.3, component consolidation and Stage 7C motion work remain unstarted. No commit, push or deployment.**

## Approved implementation history — independent modal hero-copy position

**13 December2026 owner direction:** move title, description and invitation/arrow lower independently of container/picture sizing. A dedicated --r-modal-copy-offset:1.5rem moves the complete hero copy group24px through its existing relative positioning. It adds no flow height: modal,4:3 photo, hero and first-section bounds remain identical. Intro can paint into the next section's existing empty top padding; original hero clipping resumes when positive scroll progress and the existing chapter state indicate reading, keeping reading states clear of a trailing arrow. No component state or animation timing changes.

All24 scenes across three modal types and eight320–3840px viewport profiles show exactly24px group movement, unchanged header/geometry/type/gaps and at least14px between invitation and next heading. Native before/after entry/reading comparisons include actual Sydney Achievement. Only hero CSS and one data attribute per modal change;88 other source/media hashes match. Reversing the attributes reproduces all task-start component bytes; TypeScript passes. Live Edge159/DPR1 only; Firefox remains unverified. No build, broad tests, unrelated work, Stage7B.3, commit, push or deployment. Stop for owner visual review.

[Native comparisons](.audit/2026-12-13/stage-7b2-copy-offset/evidence/index.html) · [Measurements and limits](.audit/2026-12-13/stage-7b2-copy-offset/evidence/REPORT.md).

## Prior candidate — explicit4:3 modal media; chapter entry restored

**13 December2026 owner direction:** fix the modal photograph and the following first section moving lower. The hero now has one content-driven row with a4:3 minimum. Remove the mandatory24px desktop / up-to160px portrait copy row and its top-padding reserve. Bottom-align the complete text/invitation group inside the hero with6–8px clearance; only genuinely long text can add flow height. Photo/gallery owners explicitly set aspect-ratio:4/3 independently of absolute-grid containing-block behavior. A black continuation below the photo adds no layout height.

All three modals share this geometry. Only modal-hero CSS changes; header/shell, type declarations, gaps, image fit/crop/gradients, animation and components are preserved. At1920×1080 the photo remains898×673.5 and first chapter rises24px; at900×1800 the photo remains808×606 and first chapter rises144px.24 matched scenes at eight portrait/square/landscape profiles have native before/after hero/reading views, including actual Sydney Achievement. Four homepage/archive Project openers confirm actual image bounds at1920×1080. All header measurements and shell bounds match.91 other source/media hashes match.

Quick live Edge159/DPR1 verification only; Firefox rendering remains unverified and the older372-case matrix was not rerun for this hero change. Owner visual review pending. No new build, unrelated tests, Stage7B.3, commit, push or deployment.

[Native comparisons](.audit/2026-12-13/stage-7b2-photo-frame/evidence/index.html) · [Measurements and limitations](.audit/2026-12-13/stage-7b2-photo-frame/evidence/REPORT.md).

## Prior investigation — ProjectModal image mismatch remained unresolved

The owner reports a non-4:3 ProjectModal image at1920×1080. All three homepage Project openers and archive Sydney now have actual active-image measurements at that exact CSS viewport in Edge159:898×673.5px frames (4:3),900×900 shells. Native original/current and opener comparisons are retained. Earlier wrapper-only/archive-only checks were insufficient. These Edge results do not resolve the owner's rejected view.

A separate temporary headless Firefox162 instance was attempted without accessing the existing window/profile. Both Firefox automation interfaces failed with a discarded browsing context before site/layout inspection; no Firefox screenshot or modal measurement was obtained. This does not establish a Firefox CSS cause. **No runtime changes were made; all92 source/media hashes match.** Approved header, imagery, geometry and animations remain unchanged. Actual failing-page evidence remains required; no fix or cross-browser completion is claimed. No build, commit, push or deployment.

[Native Project comparisons and measurements](.audit/2026-12-13/stage-7b2-project-route/evidence/index.html) · [Findings and blocker](.audit/2026-12-13/stage-7b2-project-route/evidence/REPORT.md).

## Prior review — modal width/height composition; Firefox verification open

**13 December 2026 owner direction:** responsive modal design must account for both viewport dimensions, rather than selected widths at one height. The prior checks were insufficient. The approved header and original desktop identity remain protected; the Firefox 1200×1200 report is still unverified because native browser inspection was blocked.

A width/height matrix reproduced a separate real defect in Edge: below 1440px, an 810px width persisted while shell height was clipped. In short windows the nominally 4:3 photo extended below the visible shell and the title/invitation could disappear. The fix changes only the shared shell envelope. Width now derives from both the available height and the composition aspect. Landscape/square windows fit a square within the existing90dvh budget; compact portrait windows unfold continuously toward the available viewport with canonical margins. The 810/900px caps, header CSS, hero/type/spacing/image/animation declarations and native scrolling logic are unchanged.

**Coverage:** 372 final rendered combinations across all three modal types: a 22-width × five-height grid plus square-to-portrait boundaries. Widths span320–3840px; main heights are480/720/900/1200/1800px. Native hero/reading captures cover29 portrait/square/landscape profiles, including short400px and tall2160px windows:87 modal scenes,174 final images,29 native composition sheets and21 before/after sheets. The actual Sydney Achievement is used throughout. All29 profile sheets and original desktop references were visually inspected. The 1920×1920 reference matches before/after geometry/type/header exactly. Only responsive.css changes; other source/media hashes match.

The recorded Edge geometry/reading checks pass. This does **not** close the Firefox discrepancy or constitute cross-browser/device certification. Preserve native scroll for very small320×319–321 cases where the invitation needs a small initial scroll. No editorial redesign, component consolidation, animation changes, Stage7B.3, build, commit, push or deployment. **Stop for owner visual review; Firefox verification remains open.**

[Native width/height viewer](.audit/2026-12-13/stage-7b2-matrix/evidence/index.html) · [Coverage, findings and limits](.audit/2026-12-13/stage-7b2-matrix/evidence/REPORT.md).

## Prior investigation — Firefox 1200px discrepancy remains unverified

**13 December 2026 owner report:** the photograph fills the square modal at 1200×1200. This is an unresolved visual rejection, not an accepted responsive implementation. Preserve the approved header and unrelated website sections.

No runtime CSS changes were made in this investigation. Actual Sydney was captured in Edge at 1200×1200, 1199×1200, 1280×1280, 1440×900 and 1920×1920. A separate fresh entry at 1200×1200 was captured without resizing or internal scrolling. In these Edge captures, the 1200px shell is 810×810px, the photo is 808×606px, and the next chapter is visible. This does not reproduce or resolve the owner's reported full-square image.

Native app inventory identifies the open site window as **Filip Ondrej — Mozilla Firefox**. Previous automated checks used Edge; Firefox was not verified. Attempting to inspect that exact window was blocked by Computer Use: “browser URL policy enforcement is not yet supported for the current Windows browser.” Native browser inspection stopped. No alternate access or speculative CSS patch followed the block. The rendering difference and its cause remain unconfirmed.

**Do not claim this issue is fixed or cross-browser responsive behavior is established.** The next step is to obtain permitted evidence of the actual Firefox rendering and computed layout, compare it with the recorded Edge state, and correct the demonstrated cause. No build, broad tests, commit, push or deployment.

[Diagnostic captures and blocker](.audit/2026-12-13/stage-7b2-square1200/evidence/index.html) · [Report](.audit/2026-12-13/stage-7b2-square1200/evidence/REPORT.md).

## Prior candidate — original modal photograph sizing; Firefox report unresolved

**13 December 2026 owner correction:** restore the original photograph sizing. The previous responsive photo allowance was a misunderstanding; it must not continue pushing the composition and following chapters down. Preserve the approved header and the separately requested text-position adjustments.

Remove the added photo-room token and its coupled three-times top-padding reserve. The photograph again occupies a fixed 4:3 grid row. The separate copy row can grow for long text, keeping the image ratio intact without overlap. Existing portrait copy-drop settings and the slight 24px desktop drop remain independent of image size. Typography, internal gaps, image assets/fit/position, gradient declarations, animations, shell and header are unchanged.

Actual Sydney is inspected at 900×1800, 768×1536, 390×844, 320×740 and 1920×1920. At 900px, the photo returns from 808×686px to 808×606px, removing the unwanted 80px and lifting the following content accordingly. All sampled frames are exactly 4:3, including 320px with longer copy flowing into the separate text row. The 1920×1920 view retains its current photo size and 24px text adjustment unchanged. Project and Collaboration each confirm an 808×606px frame at 900×1800.

Only responsive.css changes at runtime; all other source/media hashes match. Quick live-development Edge/DPR 1 checks only, no build or extensive tests. **Stop for owner visual review; no unrelated work, commit, push or deployment.**

[Native Sydney comparisons](.audit/2026-12-13/stage-7b2-original-photo/evidence/index.html) · [Measurements](.audit/2026-12-13/stage-7b2-original-photo/evidence/REPORT.md).

## Prior review — slight desktop hero copy adjustment

**13 December 2026 owner direction:** the desktop text composition may also sit slightly lower. This supersedes the earlier instruction to freeze desktop hero copy placement; the header, square shell, image dimensions/crop, typography, internal spacing and animations remain preserved.

The shared copy track now adds one small canonical spacing step, capped at 24px, at desktop sizes. It blends from zero through the existing 1280–1440px responsive composition factor. Metadata, title, description and invitation move together; media stays in its original grid row. The stronger portrait allowance below 1000px is unchanged.

Actual Sydney before/after views at 1920×1920 and 1440×900 show the complete group exactly 24px lower, with unchanged photo/header/shell dimensions and internal gaps. A 900×1800 control retains its previous 144px portrait adjustment with zero additional movement. Only responsive.css changes; all other source/media hashes match. Quick live-development Edge/DPR 1 checks only, no build or extensive tests. **Stop for owner visual review; no unrelated work, commit, push or deployment.**

[Native Sydney comparisons](.audit/2026-12-13/stage-7b2-desktop-copy/evidence/index.html) · [Measurements](.audit/2026-12-13/stage-7b2-desktop-copy/evidence/REPORT.md).

## Prior review — portrait hero copy placement; approved header preserved

**13 December 2026 owner clarification:** do not make the photograph taller. Below 1000 CSS px, only when viewport height exceeds width, move metadata, title, description and invitation lower together. Keep square/desktop placement unchanged, particularly the approved 1920×1920 composition. The existing modal header remains visually approved and must be preserved exactly.

A shared normal-flow copy row lowers the group by 16% of the extra portrait viewport height, capped at 160px. Media and gallery controls remain in the original photographic grid row, preserving exact dimensions and crop. Typography, internal gaps, bottom clearance, imagery, gradients and animations are unchanged. The new copy row continues the black fade; it does not enlarge the photograph. Native scrolling retains access to the following chapter.

[Native Sydney before/after comparisons](.audit/2026-12-13/stage-7b2-tall-portrait/evidence/index.html) · [Measurements and scope](.audit/2026-12-13/stage-7b2-tall-portrait/evidence/REPORT.md). At the owner-reported 900×1800 viewport, every copy element moves down 144px while the photo remains 808×686px. Phone/tablet checks at 390×844 and 768×1536 move the group by 72.63/122.88px. Controls at 900×900, 1000×1800 and 1920×1920 remain unchanged. Project and Collaboration share the same 144px drop at 900×1800 with unchanged media/header bounds. Only responsive.css changes; removing the new query reproduces its task-start bytes, and all other source/media hashes match. Quick live-development verification only; no build or broad test suite. **Stop for owner hero review. No unrelated work, Stage 7B.3, commit, push or deployment.**

## Superseded placement approach — photographic room; header approval retained

**13 December 2026 owner decision: the current modal header composition is visually approved. Preserve it exactly.** This approval supersedes earlier pending header status. Current authorization changes only the responsive hero photographic track.

One shared expression changes from clamp(32px, 6cqw, 48px) to clamp(32px, 10cqw, 80px), retaining the existing desktop taper. Sydney's tablet allowance is 58.4px at 600px, 75.2px at 768px and 80px at the wider tablet size; it tapers to 40px at 1360px and zero at 1440px. The complete text/invitation group stays bottom-anchored. Typography, internal spacing, 12px description gap, bottom clearance, image fit/proportions and animations are unchanged. The expression is shared across all three modal types.

[Native Sydney before/after comparisons](.audit/2026-12-13/stage-7b2-photo-room/evidence/index.html) · [Measurements and crop review](.audit/2026-12-13/stage-7b2-photo-room/evidence/REPORT.md). Quick views at 320/390/600/768/800/1000/1440px plus a computed 1360px taper probe. Header geometry/styles match the approved baseline; restoring this single expression reproduces the entire task-start CSS. Only responsive.css changes; other runtime/media hashes match. Tablet cover crops tighten by about 2.2% per side; Sydney's main facial features and Opera House sails remain visible without stretching or object-position changes. No build/test suite was repeated. **Header approval is preserved; hero visual review remains pending. No unrelated work, commit, push or deployment.**

## Prior review — Sydney rendered modal composition

**13 December 2026 owner direction:** the preceding candidate remains visually rejected. Reproduce RoboCup World Cup Sydney Achievement and inspect actual rendered CSS at 320/390/600/768/799/800/900/999/1000/1440px. Sydney's real timeline record, World-Class status, hook and 4000×3000 hero are used throughout; no alternate story or Project preview substitutes for it.

The investigation confirms a 53→60px header/title return at 800px, a 985→708.75px shell drop at 1000px, and a later styled-jsx context-shift rule defeating the global reset. Current source replaces those competing rules with one shell envelope and modal-width header role variables. All headers keep one horizontal row; the secondary story title/shift are removed. Actual 799/800 and 999/1000 geometry is continuous. A real photographic track lowers the entire responsive hero group meaningfully while preserving the 12px invitation gap and intrinsic growth. Original 1440px desktop entry bounds/type/media are unchanged; reading intentionally loses the secondary title.

[Ten-width Sydney native comparisons](.audit/2026-12-13/stage-7b2-sydney/evidence/index.html) · [Diagnosis](.audit/2026-12-13/stage-7b2-sydney/evidence/REPORT.md) · [Computed dimensions](.audit/2026-12-13/stage-7b2-sydney/evidence/MEASUREMENTS.md). All ten hero/reading states visually inspected, with matched before/after CSS retained. 92 focused checks, TypeScript, scoped lint and one final isolated build pass; existing five scoped/12 build warnings remain. Shared contract applies to all three existing components; Sydney is the visual case. Only modal owners/responsive CSS change; approved sections, ProgressLine/lock and media are preserved. Live Edge/DPR 1, no physical-device/cross-browser certification or broad suite. **Stop for owner visual review; no unrelated work, component consolidation, Stage 7B.3, commit, push or deployment.**

## Rejected checkpoint — viewport-based single-row candidate

**13 December 2026 owner direction:** below 800 CSS px, keep one header row with context/status left, centered chapters and Close right; remove the dynamic story title and lower the complete hero composition. Current narrow headers are 53px with separated 44px hit areas and compact context labels where needed. The two-row layout is removed. Project's context label is narrow-only; desktop stays unchanged.

The hero group moves lower through normal-flow padding: 6–6.56px in roomy scenes and 26px at 320px with canonical photographic headroom. Bottom padding is 6px; description-to-invitation spacing remains 12px. Intrinsic growth accommodates longer copy without overlap or smaller typography. Imagery, focus/native scrolling, animations and desktop square proportions are preserved.

[Fifteen native before/after pairs](.audit/2026-12-13/stage-7b2-single-row/evidence/index.html) · [Concise report and dimensions](.audit/2026-12-13/stage-7b2-single-row/evidence/REPORT.md). All three types visually inspected at 320/390/600/768/800px, with 768/800 scrolled-title controls and three long-copy probes. 49 focused checks, TypeScript and scoped lint pass; two existing Project image warnings remain. 800px geometry matches before; desktop CSS remains unchanged. Only responsive.css and narrow Project context markup change; 90 other runtime/media hashes match task start. No new build or extensive suite. **Stop for owner review; no unrelated work, Stage 7B.3, commit, push or deployment.**

## Prior checkpoint — Stage 7B.2 focused header and hero spacing

**13 December 2026:** Two focused follow-ups to the restored modal design. Achievement/Collaboration two-row phone headers reduce from 97px to 69px while preserving centered chapters, original type/close faces and separate 44px hit areas. Project's single-row phone header and all 768/1440px single-row headers remain. Hero invitations now occupy their own normal-flow box below the description with a measured 12px gap, rather than an absolute bottom overlay. A preferred 4:3 grid minimum can grow for long copy without shrinking typography; desktop square bounds, imagery and every animation declaration are preserved.

[Twelve native before/after comparisons](.audit/2026-12-13/stage-7b2-spacing/evidence/index.html) · [Concise report and dimensions](.audit/2026-12-13/stage-7b2-spacing/evidence/REPORT.md). All three types checked at 320/390/768/1440px; three 320px long-copy probes and three real invitation clicks retained clearance/native scrolling/lock. 60 focused checks, TypeScript and scoped lint pass with five existing image warnings. Live-development evidence; no new build or extensive suite. Only three modals and modal-specific responsive CSS change; 88 other runtime/media hashes match. **Stop for owner review; no broader redesign, Stage 7B.3, commit, push or deployment.**

## Preserved checkpoint — Stage 7B.2 original modal design restored

**13 December 2026 owner direction:** the first Stage 7B.2 candidate is visually rejected. The pre-7B.2 desktop modals are the visual authority. This refinement restores that design while retaining hero CSS isolation, reliable focus/native scrolling, visible content, containment and tall mobile portraits. Stage 7A and all approved sections remain preserved.

The current local candidate restores the original 810px square at 1440 × 900 and 900px square cap at 1920/3840, centered chapters with original dot faces/gaps/labels/glow, original close face/alignment, per-modal type hierarchy, margins and 4:3 hero/next-chapter balance. Original desktop visual dimensions are preserved; portrait scales the same rules through one modal unit and reflows narrow headers only when side information/chapters need room. Project's original empty left slot is restored; Achievement and Collaboration retain their impact/type differences. No editorial redesign, consolidation or animation timing changes.

[Native original/restored comparisons](.audit/2026-12-13/stage-7b2-refinement/evidence/index.html) · [Visual report](.audit/2026-12-13/stage-7b2-refinement/evidence/REPORT.md) · [Dimensions and visual assessment](.audit/2026-12-13/stage-7b2-refinement/evidence/MEASUREMENTS.md). All three modal types have original/candidate hero and reading states at 320/390/768/1440/1920/3840px; three original/rejected/restored desktop sheets make the correction explicit. The original reference changes only the required hero class name, exposing intended 4:3 geometry instead of the known homepage collision. 206 focused checks, TypeScript, scoped lint and final isolated production build pass; existing five scoped/12 build warnings remain. Two completed builds; final one retains original 3840px sizing. Only three modals and modal-specific responsive CSS change; 88 other runtime/media hashes match task start. Captures are live development source matching final build; no physical-device/screen-reader/cross-browser certification. **Stop for owner visual review. Stage 7B.3 and global motion work remain unstarted. No commit, push or deployment.**

## Rejected checkpoint — first Stage 7B.2 candidate

**12 December 2026 owner authorization:** implement ProjectModal, AchievementModal and CollaborationModal shells from the latest assessment. Stage 7A remains owner-approved in full. All approved sections and owner parameters are preserved. This authorization supersedes the earlier assessment-only stop for this stage; subsequent editorial/consolidation/motion work remains deferred.

Current local candidate uses canonical modal sizing/spacing: centered desktop width 800–1100px, height at most 90dvh; phone/tablet portrait uses the safe inset viewport with small margins. Isolated modal heroes restore 4:3 framing. Consistent sticky headers retain context, chapters, progress and Close; readable narrow navigation and Close have 44px targets. Stable focus lifecycles fix Project's callback-triggered scroll reset and contain Tab in all three. Scrollport-rooted intersection reveals make long-story entry visible without changing existing animation declarations. Native internal scrolling and shared background/ProgressLine locking remain.

[Native before/after comparisons](.audit/2026-12-12/stage-7b2/evidence/index.html) · [Report](.audit/2026-12-12/stage-7b2/evidence/REPORT.md) · [Measurements](.audit/2026-12-12/stage-7b2/evidence/MEASUREMENTS.md). All requested five widths have hero/reading states; 320px primary and Sydney story containment retained. 162 focused checks, TypeScript, scoped lint and final isolated production build pass; existing five scoped/12 build warnings remain. Two completed builds because visual review exposed a first-candidate shell specificity conflict. Captures use live development source matching final build hashes. Only the three modals and modal-only additions in responsive.css change; 88 other runtime/media hashes match task start. No physical-device/screen-reader/cross-browser certification. Existing template/metadata/media issues are unchanged. **Stop for owner review; no commit, push or deployment. No editorial redesign, consolidation or global timing changes. Stage 7C remains planned.**

## Prior assessment — Stage 7B Modals and dialogs

**12 December 2026 owner decision: Stage 7A is owner-approved in full. Preserve the current desktop/mobile navigation, MENU component, responsive header architecture, dropdown and motion.** This approval supersedes all earlier pending/rejected Stage 7A checkpoint status statements; historical candidate details remain provenance. Approval does not extend to other pending stages.

Stage 7B is **visual and structural assessment only** for ProjectModal, AchievementModal and CollaborationModal. Fifteen representative case/viewport combinations at 390/768/1440/1920/3840px include entry/reading views and native-pixel side-by-side sheets. Secondary Sydney/MTEC and inline photo/video views cover alternate structures. Computed dimensions/type/spacing/media/header/motion and six focused keyboard/focus/scroll-lock samples are recorded.

Confirmed concerns: global opening-section `hero-section` height rules leak into all three desktop dialogs (2160px hero inside a 900px shell at 3840); the project-matrix keyboard opener shows repeated focus/scroll reset; focus escapes all three in the sampled paths; compact square shells devote substantial reading space to headers. Long Achievement story entry initially remains invisible until further scrolling. Placeholder content, malformed narrative metadata and unavailable media/player responses are labelled separately. Duplication is inventoried without extraction.

[Concise report](.audit/2026-12-12/stage-7b-assessment/evidence/REPORT.md) · [Visual comparisons](.audit/2026-12-12/stage-7b-assessment/evidence/index.html) · [Computed dimensions and motion](.audit/2026-12-12/stage-7b-assessment/evidence/MEASUREMENTS.md). All 92 task-start runtime/media hashes match, including NavigationBar; **no implementation, redesign, refactor, build, commit, push or deployment**. Live development/Edge assessment only; no physical-device, screen-reader or cross-browser certification. **Stop for owner assessment review before Stage 7B implementation. Stage 7C remains planned after Stage 7B, unimplemented.**

## Approved checkpoint — Stage 7A.2 coordinated phone/tablet disclosure

**12 December 2026 owner direction:** desktop navigation, MENU design and responsive header architecture are accepted and preserved. Header shortcuts now use the desktop primary-label role/tracking and 21px spacing. MENU restores the booking control’s hover/focus/leave/blur binary wave while preserving its 260/240ms activation rewrite and 72.30×44px geometry.

Phones remain full-width. From 640px until desktop navigation, the dropdown caps at 420px and ends at MENU’s right edge; its CTA is 378px. All six canonical entries and [01]–[06] indices remain in the dropdown regardless of header shortcuts. Real row-height expansion shares each text mask’s primary easing, 60ms lead, 50ms stagger and 440ms rise. This removes the expanded empty phase while preserving the 800ms complete reveal and 380ms close.

[Phone/tablet recordings, native screenshots and measurements](.audit/2026-12-12/stage-7a2-coordination/evidence/index.html). Representative phones/tablets and 639/640, 999/1000 and 439/440 fit transitions inspected, plus accepted desktop controls. 18 focused checks, TypeScript and scoped lint pass. Only NavigationBar runtime changes; other sources/media and owner parameters match task start. Stage 7C — Motion System is planned after Stage 7B in ROADMAP only; implementation has not started. Live development evidence; no new build or physical-device/cross-browser certification. **Stop for owner review; no commit, push or deployment.**
## Preserved checkpoint — Stage 7A.2 mobile refinement

**12 December 2026 owner direction:** the preceding Stage 7A.2 candidate is not approved. This refinement preserves the existing language and awaits owner review. MENU and BOOK A CALL now use one NavAction component, canonical padding/type/border/hover rules and the same 44px mobile height. Cap-height boxes center the label precisely; MENU/CLOSE stay 72.30px wide. Quick links have a 14px gap and a deliberate 21px separation before MENU. Gold COLLABORATE joins the header only when loaded-content measurement includes a spacing-token reserve (430px in the reviewed font); otherwise it is first in the dropdown.

The primary easing family now coordinates a 260/240ms MENU/CLOSE rewrite, 500ms panel unfold including a 60ms lead, 50ms text stagger and 380ms row rise. BOOK A CALL finishes last at 800ms narrow / 750ms wide; closing takes 380ms. Panel padding is 21px and rows are 51px. Compact desktop gaps increase continuously to 17.5/20.13/24.33px at 1000/1100/1260px, preserving the approved composition from 1400px.

[Native screenshots, old/new real recordings and measurements](.audit/2026-12-12/stage-7a2-refinement/evidence/index.html). All nine requested widths visually inspected, including 429/430px invitation fit, 999/1000px navigation and neighboring 1260/1400 values. 20 focused checks, TypeScript and scoped lint pass. Only NavigationBar changes at runtime; shared tokens/controller/registry, homepage sections, footer candidate and owner-adjusted parameters match task-start hashes. Live development evidence; no new build or physical-device/cross-browser certification. Existing /collaborate remains missing. **Stop for owner review; no commit, push or deployment.**

## Rejected checkpoint — Stage 7A.2 Mobile navigation and desktop refinement

**12 December 2026:** Implemented locally; stop for owner review. The 1000–1400px desktop fit blend uses existing type/spacing roles, with a 12px primary-label floor and equal contiguous link spacing. The 1260px jump is removed; mobile starts below 1000px, preserving measured spare room. Approved desktop geometry/type above 1400px is unchanged.

Mobile now keeps FILIP ONDREJ left and permanent PROJECTS + MENU right. MENU reuses BOOK A CALL styling and the existing binary wave to rewrite MENU/CLOSE with a stable 65.30px width; the hamburger/cross is removed. The compact indexed dropdown retains colors/hairlines/gold, grows downward with its bottom rule and uses masked staggered title rises. Opening/closing CSS durations are 480/320ms; BOOK A CALL finishes last at 478ms. Shared scroll-lock ownership, synchronous release before spine navigation, inert closed links, Escape focus restoration, outside close and breakpoint cleanup cover rapid input. Reduced motion removes delay and movement.

[Visual report, native screenshots and actual WebM recording](.audit/2026-12-12/stage-7a2/evidence/index.html). Requested 320/390/768/1000/1100/1260/1400/1920px and breakpoint boundaries inspected, with 1440/3840 preservation controls. 16 focused checks, TypeScript and navbar lint pass. Live development evidence; no new production build or extensive suite, no physical-device certification. Only NavigationBar changes at runtime; shared tokens/controller/registry, homepage sections, footer candidate and owner-adjusted parameters match task-start hashes. Existing /collaborate route remains missing. **No commit, push or deployment.**

## Prior checkpoint — Stage 7A.1 Desktop Navigation

**10 December 2026:** Desktop navbar migration is implemented locally; design approval is pending. Preserve the existing glass, Rajdhani/tracking, colors, borders, gold COLLABORATE, right-side cluster and all hover/scroll behavior. The frame/progress track now use the canonical 2560px composition cap, with name/CTA aligned to canonical content rails. Desktop typography and dimensions consume existing responsive tokens. Items are PROJECTS · FILM · JOURNEY · PRESS · COLLABORATE · CONTACT, with equal visible gaps and contiguous hover targets. COLLABORATE uses the requested native /collaborate link; its destination page remains missing. BOOK A CALL retains its original URL/new-tab behavior.

[Visual report and dimensions](.audit/2026-12-10/stage-7a1/evidence/index.html). Visually inspected 1100/1440/1920/2560/3840px, 981/980px transition and 390px menu. 12 focused checks, TypeScript and scoped lint pass. Evidence uses live development source; no new production build or extensive suite. Only NavigationBar changes at runtime; shared tokens/controller, homepage sections, footer candidate and owner parameters match task-start hashes. Mobile dropdown/toggle design and animation declarations remain unchanged; shared item order/destination follow the request. Footer visual approval remains unrecorded. **Stop for owner design review; no commit, push or deployment.**

## Current review — Footer responsive composition

**10 December 2026 owner direction:** Stage 6B footer remains visually unapproved. The accepted ContactTitle and ProgressLine geometry, gallery interactions/icons, ten years and owner portal/fade adjustments are preserved. Resolve the footer as a complete responsive composition. No unrelated runtime changes, commit, push or deployment.

The current candidate retains the original 1920px balance: 1.2:1 adjacent panels, 16:9 gallery and five equal contact rows. Panel-width container scales coordinate values, categories, icons, spacing and year labels. At 1920px values are 28.56px and inactive years 13.98px; gallery including its selector and contact panel both total 561.36px. Remove former footer legacy-rem/vh sizing and conflicting compact overrides.

Panels remain adjacent at 680px of usable frame width (744px viewport with the current rails), including 768px tablet. Below that they stack; categories, complete values and icons remain side by side. At 390px contact rows are 44px, values 15px and categories 11px. Equal centered year cells preserve active border alignment. The copyright strip becomes one 41px row on mobile; its secondary precision tagline is hidden below 800px usable width.

[Original reference, native six-width comparisons and transition](.audit/2026-12-10/footer-composition/evidence/README.md). Final production at 390/768/1000/1440/1920/3840px and 743/744px was visually inspected. Sixteen focused checks, TypeScript/scoped lint and one actual production build pass with 12 existing warnings. After the build, indentation was removed from five blank JSX lines only; normalized source matches the built snapshot, so the existing production screenshots/checks remain valid without another build. Only ContactFooter changes at runtime; all other task-start runtime/media hashes match, including accepted ContactTitle, ProgressLine, shared tokens/registry, PCB, Press and portal/fades. Existing missing gallery photos/CV/collaborate destinations remain; no physical-device certification. **Stop for owner visual approval.**

## Prior review — Stage 6A PCB / CircuitBoard

**10 December 2026 owner direction:** stages 1–5B are owner-approved. The task-start working tree, including manual adjustments, is authoritative and supersedes older pending-review statements and historical Press exit coordinates below. Preserve original PCB artwork, visual identity, reveal and ProgressLine integration; preserve the successful standard-desktop composition. No controller changes, artwork regeneration, project-grid treatment or footer redesign.

Current candidate: desktop artwork bounds and Press gap are unchanged at 1440/1920; the earlier large PCB candidate used a 56.7rem × canonical-detail cap (1031.61px at 3840 instead of 1814.39px). The later owner-adjusted task-start cap is min(84vh, 56.7rem × (1 + 3.7 × (canonical detail growth − 1))); Stage 6B preserves and builds this latest formula byte-for-byte. Narrow art keeps its original ratio with 16px clearance inside the canonical rails. Compact Press trailing space uses space-12, blended below 1100 and complete at 768: visible mobile join falls from 235.11 to 101.35px. Only CircuitBoard and the following Press-spacing declaration change. Existing task-start canonical right-rail bindings are preserved from Press through PCB to contact entry; fractional PCB bounds use the existing registry.

[Five-width native comparisons and results](.audit/2026-12-10/stage-6a/evidence/README.md). All requested before/after compositions visually inspected. 56/56 focused checks pass, including live-tip reveal in both directions, local resize invalidation, rail continuity and source preservation. One final-source production build passes with the same 12 warnings. Artwork/media, shared responsive tokens/controller/registry/path sources, footer and other approved sections remain byte-identical. No physical-device certification. **Stop for owner visual approval; no push or deployment.**


## Current review — Press cell geometry

**10 December 2026 clarified owner direction:** preserve four roles: horizontal rules to full viewport width; real vertical cell divisions; open-ended card previews to the viewport edge; one measured Press exit at the relevant cell boundary. Preserve the accepted frame width/card pitch, card dimensions and positions, controls, typography, responsive sizing and motion. Count complete cells within the canonical content span and use xL + count × pitch as the local Press exit. Its CSS-positioned markers and vertical rule share that coordinate. Do not retain a separate fixed-inset vertical through a preview, stretch cell spacing, or clip the carousel/horizontal rules at the exit. Global rail tokens and other sections remain unchanged.

The Press exit is 344.063px at 390px width, 480.453px at 768px, 1340px at 1440px and 1786.641px at 1920px. Both bottom crossing markers share fractional composition Y through the existing registry. No shared controller, registry or path source changes.

[Original references, visual-first previews and final comparisons](.audit/2026-12-10/stage-5b-cell-geometry/evidence/README.md). Primary 390px/1920px checked before broader work; final 768/1440 confirmation retained. 33/33 focused production checks and seven preservation/build contracts pass. Final-source build passes with the same 12 warnings; three refinement builds are documented. Only Recognition changes at runtime. Stop for owner approval; no push.


## Superseded checkpoint — framing-only overflow restoration

The preceding restoration kept card overflow but ended horizontal background rules at the rail and retained an independent vertical division. The owner's clarified geometry below supersedes those endpoint/rail instructions. [Prior evidence](.audit/2026-12-10/stage-5b-overflow-restore/evidence/README.md).

## Rejected checkpoint — Press rail clipping

**10 December 2026 owner rejection:** coupling the carousel viewport to the exit rail destroyed intentional overflow. The clipped version and its former alignment claims are rejected. The current restoration above supersedes that instruction. Earlier diagnostic evidence remains [here](.audit/2026-12-10/stage-5b-right-edge/evidence/README.md).

## Active review — Stage 5B Press & Recognition

**10 December 2026:** Stage 5A is owner-approved. The task-start working tree, including manual owner adjustments, is authoritative; older pending-5A statements below are historical. Stage 5B adapts PressRecognitionTitle and Recognition only. Preserve all approved sections, shared responsive.css/ProgressLine/LineAnchor/registry/path configuration, portal/fade source, data and media. No Phase 2, content changes, awards/newspaper split, unrelated migration, commit, push or deployment.

The continuous carousel/cage, card hierarchy, 16:9 media, existing arrow styles, hover/play reveal, track easing, looping players and modal lifecycle remain. Canonical viewport rails, section title typography and glyph-measured equal top/side/following clearances replace legacy sizing. Preserve the CollaborationTitle-owned incoming one-line reference. Local ResizeObservers consume CSS-resolved rail/frame/rhythm probes and request the existing batched registry; no controller rewrite or synthetic global resize for card sizing. Large carousel frames cap at 56rem; mobile shows a readable main card plus a preview and 44px controls. This is a carousel-specific composition, independent of project-grid sizing.

[Seven native before/after compositions and production evidence](.audit/2026-12-09/stage-5b/evidence/README.md). Requested 3840/2560/1920/1440/1100/768/390px visually inspected. 140/140 focused production checks, 4/4 emulated-touch checks and 11/11 source contracts pass. One final-source build passes with the same 12 warnings. Exactly two runtime files change; approved sections and all media remain byte-identical. Vimeo restricts capture playback; no footage or physical-device certification. Stop for owner visual approval.

## Active review — final collaboration spacing correction

**8 December 2026 owner direction:** collaboration visual identity, logo strip, typography and interactions are accepted. Only spacing changes. This supersedes the earlier mixed line-box/trail/reserve geometry and compact-only following-lead blend. Preserve the current title font declarations, balanced TRUSTED BY / THE BEST grouping, word reveal and all accepted stages.

Use the existing responsive optical gap as the single spacing source. Measure real font glyph insets against a DOM baseline with Canvas actualBoundingBox metrics; include half the active stroke width for top/adjacent visible clearance. Effective bottom reserve shares the same gap rather than adding to it. The local ResizeObserver/font-ready update owns these insets and the following incoming lead reference; request measurements through the existing batched registry. Never derive that reference from rendered title block height. Lower crossing distance is two gaps + half stroke + one line's ink height at every width. Extra title rows add flow height above the strip only.

**Owner task-start portal/fade adjustments are authoritative.** Entire responsive.css and ProgressLine sources, both portal SVG/position/appearance/animation blocks, all LineAnchor tags, strip/tape/logo/interaction/data/media and other runtime modules remain byte-identical. Only CollaborationTitle and the following title's incoming lead binding change; Press content/type migration remains unauthorized. Portal offsets from the strip are preserved.

[Production comparisons and measurements](.audit/2026-12-08/stage-5a-final-spacing/evidence/README.md). Six requested final production widths (3840/1920/1440/1100/768/390) visually inspected; 42 source/layout assertions pass. Clearances agree within 0.4px of rounded anchor geometry. An 81-width 480–640 sweep transitions between 530/532px without a line-height jump below the strip. Forced two-line 768px adds 46.58px above the strip while the CSS lower distance stays 141.156px. One final-source production build passes with the same 12 warnings; its source matches the working tree. Stop for visual approval.

## Preserved checkpoint — Stage 5A responsive portals

**8 December 2026:** the owner is almost satisfied with the restored collaboration aesthetic and authorizes only a small portal refinement. Preserve that restored strip/title composition, content, hover/touch/modal interactions and all approved stages. Current portal visuals await approval; no commit, push or deployment.

The two original ring decorations share scoped responsive width and mirrored center distances to the strip via portal-only variables in responsive.css. At 1440px retain 100px width and 48px gaps; at 768px use 48px width/25.6px gaps; at 390px use 32px width/16px gaps, with a 4px viewport safety bound. Preserve exact ellipse/ring markup, colors, clip paths and opening callbacks/animation. Both SVG centers use the canonical content rail; the Press entry decoration no longer uses its legacy inset. Press title layout remains unchanged.

Only ct-bottom-right and prt-start-right-top Y positions follow their portal centers. Anchor IDs/order, canonical X, portal gap, 14px dissolve, controller/slowdown and registry behavior remain unchanged. The upper portal uses the existing 30px reserve below the title; removing the old clipping on ct-wrap allows it into that reserve without moving normal-flow content. Title/strip/Press title geometry is unchanged.

Evidence: [.audit/2026-12-08/stage-5a-portals/evidence/README.md](.audit/2026-12-08/stage-5a-portals/evidence/README.md). Desktop/tablet/mobile before/after plus 320px and 3840px checks; separate native naturally opened portal close-ups. Final isolated development source passes TypeScript and focused title lint; ten source/geometry/resize/live-path checks pass. The preceding final production build is retained, not repeated for this decorative refinement. Only two title owners and appended scoped responsive CSS change; Collaboration strip source, assets/data, interactions and other sections remain byte-identical.

## Preserved checkpoint — Stage 5A visual fidelity restoration

**8 December 2026 owner rejection:** the first Stage 5A responsive migration is visually rejected. Its project-grid caps/gutters, padded smaller logos, thicker dim tape, title retyping/repositioning and enlarged compact tiles are superseded. Passing numerical checks did not establish aesthetic acceptance. Use the pre-Stage-5A source/screenshots as the visual authority.

The current restored candidate returns the original continuous viewport-wide logo strip, density, 6:5 dimensions, unpadded logo boxes, thin bright tape, typography, internal spacing, vertical proportions and desktop title/hover choreography. At 1100/1440/1920px title bounds match the original; strip/tile dimensions and vertical bounds match at all seven reviewed widths. Preserve original section-specific sizing, including compatibility detail units where needed for fidelity. Do not force project-grid sizing/type/rhythm onto this decorative strip or claim a completed uniform canonical style migration.

Minimal adaptations: all five title anchors/tunnel retain canonical content rail coordinates, and the two existing Press incoming bindings remain untouched. Above 1920px only title X follows that canonical rail with the original optical gap; the decorative strip remains viewport-wide. Narrow title gets 20px left clearance. Touch retains direct swiping/pan-y and a small original story glyph, with no permanent glass card/caption treatment. Keep original drift, activity gating, wheel dwell/inertia, hover entrance, story gating and modal architecture. No Press migration, Phase 2, unrelated optimization, content changes, commit, push or deployment.

Evidence: [.audit/2026-12-08/stage-5a-fidelity/evidence/README.md](.audit/2026-12-08/stage-5a-fidelity/evidence/README.md). Original/rejected representative screenshots were preserved, inspected and assembled before runtime edits; restored seven-width previews were visually inspected before the final build. Native original/rejected/restored comparisons lead this handover. One isolated production build of final runtime source passes with the same 12 warnings; 20 focused supporting/interaction/rail checks pass. Only the two collaboration components change from task start; all other source/media including approved stages and Press bindings are byte-identical. Stop for visual approval.

## Prior review — Stage 4A square tiles with 16:9 photos

**8 December 2026 follow-up:** the owner requires the featured photographs to fill fixed 16:9 frames and the complete bordered cards to remain 1:1. This supersedes the flexible media/contain policy and the previous 320px additional-height exception for current default content. The archive's direction B interior remains intact; its obsolete intrinsic minimum is removed so it also fits its square at 320px.

Only `04_Projects.tsx` changes at runtime. The media row has an explicit 16:9 aspect ratio with proportion-preserving `cover` crops rather than letterboxing. Spare square-card space belongs to the caption row. A card-width container query coordinates narrow text/padding without truncating content. Tag hover transitions affect color/border only, so animated font/padding cannot briefly grow a tile during resize. Gallery handlers, fades, controls, modal behavior, data/selection, archive copy/mosaic/glyph, grid/gutters, other sections and ProgressLine sources are preserved. No Stage 4B, commit, push or deployment.

Evidence and final verification: `.audit/2026-12-08/stage-4a-media/evidence/`. All 57 rendered/interaction checks and 11 source contracts pass: 12 representative production scenes and a 221-width resize sweep from 320 to 3840px retain square outer cards, 16:9 photos and readable text. The final isolated production build passes with the same 12 warnings; two builds were run because the resize sweep identified the tag transition issue after the first build. Retain the preceding archive evidence as comparison/history; the current media policy is authoritative.

## Prior checkpoint — Stage 4A archive gateway, direction B

**8 December 2026 owner decision:** stages 1–3B are approved, including the latest focused responsive corrections. This supersedes older pending-approval statements below. Preserve all accepted sections, controller/rail geometry, timeline solver/caches and animations.

**The square outer cards, border/grid placement and responsive behavior are approved. Current authorization refines the archive interior only using the approved art direction B; this does not authorize Stage 4B.** Preserve all three featured cards, their markup/styles/content/interactions and the existing composition/ProgressLine geometry. Homepage selection/data and `/projects` remain unchanged.

Restore the top bar with exactly “[04] · 2016–2026”. Use a dominant 5×5 mosaic, single-line “ALL PROJECTS” and secondary “VIEW PROJECT ARCHIVE” invitation paired with the existing collaboration-tab open glyph/hover entrance. Keep the whole card as one native `/projects` link; no separate button. Remove archive orange/amber styling: the top bar uses neutral shared metadata styling and the invitation uses the light-gold stops already present in the site palette. Preserve border, reveal, hover lift, focus outline and reduced-motion behavior.

Keep the established square/intrinsic minimum, content-width grid and canonical tokens unchanged. New 5×5 variants use 25 square-cropped cells from the same six-source pool, one lazy responsive image and no stretching. Generate only those variants with `node scripts/generate-project-mosaic.mjs --grid-5x5`; original media and earlier derivatives remain untouched. Only `04_Projects.tsx` changes among existing runtime files; the generator gains the 5×5 option and two assets are added.

Current evidence: `.audit/2026-12-08/stage-4a-archive-b/evidence/`; accepted outer-card evidence: `.audit/2026-12-08/stage-4a-square/evidence/`. Seven production widths, 28 preservation/layout and 17 arrow/navigation checks pass. Outer bounds are identical to the preceding archive version; single-line fit, exact copy and no-orange archive styling are verified. One isolated production build passes with the same 12 warnings. Stop for archive-interior visual approval without commit, push, deployment or Stage 4B. Historical checkpoints below retain provenance, not active approval gates.

## Current review — three focused responsive corrections

**7 December 2026 owner acceptance:** the latest caption locality and latency corrections are accepted. Preserve the solver, year bounds, caches, measurements and animations without further optimization. This acceptance supersedes the pending caption-review language in earlier checkpoints below.

The current authorized work corrects ProgressLine's portrait slowdown mapping, keeps TitleReveal's complete invitation on one line and gives the timeline help tooltip an independent readable width. Only `00_ProgressLine.tsx`, `02_TitleReveal.tsx` and `responsive.css` change at runtime. Timeline/solver/ProjectsMatrix/media remain byte-identical to task start.

Measured cause: the tall portrait graph's half-drop sweep budget exceeds its narrow horizontal distance; the sweep slope clamp then over-integrates progress. Short portrait drops also receive a 50px preferred minimum greater than their own length, prematurely completing at the bubble boundary. Additionally, literal narrow-axis path pixels consume less input for the same normalized crossing. Portrait sweep input distance now uses the viewport long-axis ratio; the existing budget is repaired only when phase feasibility fails. A 2px portrait integration step avoids crossing an entire short entry ramp before sampling its slowdown; landscape retains 12px. The existing 64-step guard covers the maximum 120px effective input in 60 steps. Valid landscape mappings, input classification, damping, 32/110ms glides, tip adoption, rAF drawing and same-paint notification remain unchanged.

TitleReveal retains three blade/rise groups and its colors/hierarchy; the smaller lines share a content-width fit cap and nowrap, with the forced mobile invitation row removed. Tooltip width belongs to the full controls row (up to 26rem), wraps at 14px/1.5 and stays inside its responsive content bounds; button sizing and timers/toggling remain untouched.

Evidence: `.audit/2026-12-07/responsive-fixes/evidence/`. One isolated production build passes with the same 11 warnings. The final portrait-only integration line followed that build; final TypeScript/live checks are recorded separately rather than repeating the requested single build. Focused geometry, input and tooltip checks are documented there. Stop for owner approval; no commit, push or deployment. Scripted checks do not certify physical scrolling or native touch presentation.

## Current review — year-local captions and responsiveness

**7 December 2026:** accepted caption styling, typography, impact paint, reveal/hover animation and info button are preserved. Placement now has a hard year-local boundary: every caption and every leader node must stay inside its selected expanded year. The earlier full-plot policy is superseded; no detached/partial layout is successful.

The shared deterministic solver retains joint constraint search, all directions/entry sides and multiple orthogonal bends. It uses progressive candidate tiers, exact 48-entry layout caching and local obstacle filtering. Geometry/content/metrics/filter changes invalidate route inputs; identical font notifications do not restart expansion/reveal. Canvas glyph measurement removes per-substring SVG layout. The successful space budget is cached separately. Caption layout runs after final dimensions settle, without the prior independent 480ms timer; the accepted 460ms rAF expansion and leader/wipe choreography are unchanged.

A general edge-cluster clearance reserve puts necessary local growth into the initial expansion. Failed complete searches can add space only within the selected year's composition; portrait neighbors keep base heights. Horizontal fallback uses selected-year width capacity before additional plot height. No year/event exceptions. In the 16 primary production scenes only 390px/2017 adds space (251px, 704px region including the gap); 768px/2017 and every dense-year scene need 0px extra.

Evidence: .audit/2026-12-07/timeline-locality/evidence/. 2017/2021/2022/2023 at 390/768 portrait and 1440/1920 landscape: 112/112 primary connected captions, eight repeat selections, zero omissions/detachment/collisions/year escapes. 29 production interaction and 15 geometry/cache checks pass, including 12-event synthetic stress in both orientations. Production feedback 2.9–39.9ms, first box 508.4–672.3ms, cold core 10.7–133.1ms, cached lookup 0–0.2ms. The 16ms cold goal is not universal; hard correctness constraints take priority. One production build passes with 11 warnings (10 preceding, one unnecessary memo dependency). Only two runtime files change; 40 others and all media are preserved. Owner visual approval pending. No commit, push, deployment or unrelated investigation.

## Prior refinement checkpoint — preserved graph architecture and rails

**5 December 2026: stages 1/2 remain approved; stage 3 remains unapproved.** The current owner request authorizes refinement of the single upward portrait graph and real canonical rail integration, including necessary downstream anchor bindings. It supersedes the earlier standalone-only proposal gate and legacy project-entry restriction. The Stage 3B authorization above supersedes this earlier caption-routing deferral. No unrelated visual migration, performance investigation, scroll-controller change, deployment, commit or push.

Current local source replaces compact A with one upward graph below 768px, and below 1100px in portrait. Wider landscape/desktop retains the horizontal graph. Each portrait year starts at 140 CSS px plus a 2px gap; selected year height is max(base, 6×64px, (achievement count+1)×64px), with a 5px expanded gap. Other years retain their base height. The plot is 1632px by default, 2098px for dense 2019 and 2290px for very dense 2021. Years are centered in their regions; years and numeric months 01–12 use two columns on the same left side. Preserve original data, impact paint, DotItem/CaptionItem and story destinations.

The graph's existing crossing transfers from the measured opening left rail to the canonical content right rail. Graph exit and project right entry/crossing use content; project left anchors and collaboration entry share content. The press exit is bounded by its own responsive trail, removing narrow-screen backward geometry. No path IDs/order, crossings, portal configuration or controller changed. At 3840px outgoing X is 3048.381 instead of 3703.

For normal-flow vertical expansion, requestAnchorLayoutFrame in the existing registry runs the timeline's synchronous layout commit immediately before the single batched measurement; publication synchronously commits rebuilt paths for that animation frame. Ordinary measurement scheduling remains unchanged. Do not restore independent geometry/progress rAF ordering or publish anchors directly. Cancellation guards prevent obsolete callbacks after resize/unmount.

Evidence: .audit/2026-12-05/timeline-vertical-refinement/evidence/. Fourteen production before/after scenes at 3840, 3440, 1920, 1100, 1024 portrait, 768 and 390px; dense expanded years, actual intermediate expansion/collapse frames, entry/exit captures and 104 focused assertions pass. Timeline/project anchor error is 0px, path mismatches 0; all sampled vertical segments descend, crossings share Y, publication count is one per sampled animation frame. Additional 959/960/999/1000/1024-landscape and mid-expansion resize checks pass. Final isolated production build passes (11 lint warnings: nine existing and two nonblocking memo dependency warnings). Approved opening CSS prefix/runtime, horizontal SVG content, data, modal, ProjectsMatrix and controller are preserved. Caption routing/collisions remain deferred. Stop for owner visual approval.

## Scope and authority

Operate from the actual website root, `filipondrej-site/frontend`; verify with `git rev-parse --show-toplevel`. The JetBrains agent directory is not this repository. Preserve unrelated user changes. Current user instructions take precedence over these documents and archived handoffs.

Read [README.md](README.md) for commands, [STYLE_GUIDE.md](STYLE_GUIDE.md) for identity, [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for content and [ROADMAP.md](ROADMAP.md) for sequencing. `docs/archive/` preserves history/rejected approaches; its status claims and permission rules are superseded.

## Mandatory owner/external review handover

**At the end of every task, every future Codex session must refresh `frontend/REVIEW/` and generate `frontend/REVIEW/REVIEW_UPLOAD.zip`, regardless of task scope or working directory.** Keep upload ZIPs inside the existing REVIEW directory, never beside website files at the frontend root. This includes implementation, documentation, investigation and review-only work. The package is for the owner and external ChatGPT design/engineering review. Do not interrupt ongoing implementation or repeat production tests solely to create it.

1. Keep canonical documentation in its original locations. Update task summary/results/decisions/limitations/questions and concise cumulative progress in [scripts/review-package.json](scripts/review-package.json). REVIEW is a generated export, never a second source of truth; do not edit it by hand or use stale exported docs as authority.
2. Register all current-task artifact directories under `artifactRoots` in that file. Retain only comparison/decision evidence still needed. The exporter recursively includes **every filename and file type** in registered directories, including newly created or updated artifacts and associated assets. Add new roots when work produces artifacts elsewhere; do not maintain a fixed deliverable filename/extension allowlist. An additional root can be registered with `--artifact SOURCE deliverables/TARGET`.
3. Export **all** relevant documents, proposals, dimensions, design specifications, reports, measurements, screenshots and other review artifacts. Preserve meaningful directory structure, HTML/CSS/JS/font/image dependencies and relative links. Include referenced artifacts; never hand the reviewer a dependency on an unprovided local file. Keep raw diagnostic traces, temporary builds, caches, stale drafts and unrelated history outside REVIEW. Remove superseded roots/artifacts unless required for comparison or an ongoing decision.
4. Run `npm run review:export`, then `npm run review:verify` from the website root. This refreshes both the complete REVIEW export and the lightweight upload ZIP. From any other working directory use the absolute entry point: `node C:/Users/ondre/Desktop/PROJECTS/PersonalBrand/filipondrej-site/frontend/scripts/export-review.mjs`, followed by the same command with `--verify`. The script resolves its own website root and safely replaces generated output; it does not depend on the caller's directory.
5. Before ending the task, verify that REVIEW contains `LATEST.md`, `CHANGELOG.md`, synchronized `docs/`, dynamic `deliverables/`, and a passing `VERIFICATION.json` with complete hashes/local references. Also verify the upload ZIP's integrity, links and reported size. Mention the ZIP and handover links in the final reply. If an artifact is missing or a dependency cannot be packaged, resolve it or state the concrete limitation; do not claim a complete package.
6. Keep the complete REVIEW system intact. The additional ZIP defaults to including all new deliverables regardless of filename/type, all current review Markdown/canonical docs/specifications/tables/measurements, and relevant changed source (Git HEAD differences, staged/unstaged and untracked). Maintain semantic upload exclusions and representative screenshot series under `upload` in the same source config; never switch to a fixed filename allowlist. Exclude unchanged implementation, duplicated original media, superseded executable prototypes, raw diagnostics and redundant screenshots. Prioritize readable comparison sheets and representative full-resolution captures without downsampling. Aim below **20 MB** where practical; retain necessary information and explain any overage. Its own manifest records every omission and link substitution; omitted references must resolve to included comparison evidence or labelled selection notes, never broken external paths. Do not edit generated ZIP content manually.

REVIEW and its REVIEW_UPLOAD.zip stay Git-ignored and outside production routes/assets/deployments. TypeScript, ESLint and Next output tracing exclude the REVIEW directory, including its ZIP. Netlify publishes only `out/`. Never copy either handover into `public/` or `out/`, force-add it to Git, or deploy it. Export inputs and the reusable [exporter](scripts/export-review.mjs) remain reviewable source. A global Codex instruction pointer carries this handover rule into sessions started outside the repository; the other implementation constraints in this file retain their repository scope.

If earlier approved work remains uncommitted, `upload.implementationChanges` may point to a generated task-start comparison (`taskId` and a REVIEW-relative report path with a `changed` source-path array). This dynamically narrows implementation in the ZIP to the current stage. It applies only when task IDs match; other tasks automatically fall back to Git changes. Full local REVIEW retains complete source. Update this selection with the task metadata rather than using a permanent source-file allowlist.

Completed: repository/documentation cleanup and the authorized P02/P03 (offscreen decoration only)/P04/P05 scheduling and anchor-lifecycle prerequisites. Results: `.audit/2026-12-01/PREREQUISITES_RESULTS.md`. The owner approved the 2560px architecture and stage 1 production visuals, then authorized stage 2: Hero, TitleReveal and PromoVideo only. This does not authorize section-order changes, a scroll-engine rewrite or shared visual extraction.

LoadingAnimation's opening-scroll correction is preserved. The subsequent owner rejected PromoVideo's layout-based resizing for stepped motion; the old static geometry checks did not establish continuity. The replacement and current evidence are in `.audit/2026-12-01/PROMO_MOTION_RESULTS.md`: fixed iframe viewport, fractional transforms and explicit post-controller synchronization. Measured frame-step width error is below 0.0004 CSS px; primary p99 is 9.0/8.5ms at ~120Hz, with isolated cold 16.6–41.7ms intervals remaining. The owner now accepts the current scrolling quality and PromoVideo animation and confirms successful deployment; this physical-input gate is satisfied. No zero-stutter or cross-device claim is justified.

For future profiling, reject captures with main-renderer `SetVisible(false)` or missing critical images. Preserve actual CSS viewport/DPR, hardware renderer, input cadence and measured refresh cadence. CDP network blocking on a main-page session did not cover the Vimeo OOP frame; verify actual blocked requests before drawing a player-startup conclusion. Do not infer a GPU-driver hang from an occluded-window timeout.

The subsequent focused global-scroll correction is in `.audit/2026-12-01/SCROLL_ENGINE_RESULTS.md`. Small/fractional input now uses a 32ms rAF glide; mouse/navigation retain 110ms. Preserve fractional target/integration positions while drawing and notifying from browser-applied `scrollY`, exact self-scroll echo matching and explicit controlled-input tip ownership. The 12px slowdown integration and timestep math remain unchanged. Slow-input sampled holds fell 50.25→0% at ~120Hz; the owner accepts the response tradeoff, while historical cold rendering stalls remain. Native scripted wheel and later ~60Hz controls have separate limits; do not infer perfect presentation from position-update rates. Minor local touchpad tuning progressively damps high input speed and excessive queued lead without changing these contracts; focused checks are in `.audit/2026-12-01/TOUCHPAD_TUNING_RESULTS.md`.

The local tuning's initial physical continuity was rejected. Its focused follow-up, `.audit/2026-12-01/TOUCHPAD_CONTINUITY_RESULTS.md`, fixes the touchpad latch expiring during continuous large-integer input: established pixel gestures refresh it at intervals below 80ms, while sparse notches and idle expiry remain. Preserve stable gesture classification so damping and interpolation do not switch midway and abruptly recompress the accumulated target. **Owner acceptance recorded 3 December 2026:** all preceding scrolling, PromoVideo and touchpad corrections, including the revised continuity tuning, are approved. Preserve their current behavior. This acceptance does not assert zero stutter or cross-device certification, or establish deployment of the later local tuning.

## Responsive direction

**Owner acceptance, 4 December 2026:** the preceding four opening corrections are satisfactory. Their evidence remains `.audit/2026-12-01/opening-corrections/evidence/`. The final minor spacing refinement is `.audit/2026-12-01/opening-spacing/evidence/`: below 1000 CSS px, add up to space-12 before the complete TitleReveal section and blend TimelineTitle's lead toward space-12. One factor is zero at 1000 and full at 768. Preserve rail X, crossing order and crossing-to-title distance; vertical positions follow normal section spacing. At and above 1000, the existing layout is unchanged. No further migration or push is authorized.

Preserve the approved base declarations and separate cinematic/content-grid/reading compositions. Hero display/intro/copy width scale together above 1920px (180px headline at 3840); immersive art and standard-desktop Hero geometry remain. A permanent 48–144px bottom gradient blends the tabletop independently of the existing scroll fade. Film uses a media-height stage in all modes: centered offset T, lead T+50vh and section height T+stage+max(0,travel−lead)+48S. Keep the existing travel blend, reveal, fractional scale/rise/fade and player synchronization.

CSS `--r-spine-{opening,content,legacy}-inset` tokens name viewport rail coordinates. `LineAnchor rail` carries the incoming family through six entry/crossing markers: timeline-title right uses opening; graph outgoing/project right and collaboration incoming left use content. Transfer between families only along those existing intentional crossings. Do not restore orthogonal steps on their vertical handoffs. Other legacy anchors retain their old law; round final legacy X (especially the right side), not the inset. Keep legacy content/graph/tunnel layout, path IDs, portals and all scroll-controller code intact. The approved base project layout remains unchanged.

The final spacing task's production build passes with the nine existing warnings and matches all final runtime sources, including the preceding 1px rounding correction. Final affected captures use that production export. Only spacing CSS and the TimelineTitle lead binding changed in this task; no extensive tests or profiling were repeated. Final spacing is ready for owner review; no deployment claim is added.

The baseline in `.audit/2026-12-01/` is diagnostic evidence, not design approval. Inconsistent typography, media, container and section-geometry scaling below roughly 1200px and above 2500px is a fundamental responsive architecture problem, not just mobile polish.

**Owner-approved architecture and stage 1:** 2560px composition, independently bounded 2240px media grid, 62ch reading width, stable root and coordinated tapering growth above 1920px. The composition-limit study is closed and stage 1 is approved to proceed. Preserve its base tokens, formulas and project title/cards. Stage 2 migrates Hero, TitleReveal and PromoVideo; its local implementation must stop for visual review. No unrelated migration, shared visual extraction, content edits or Git push are authorized. Use 1440 × 900 CSS pixels as a composition reference and explain deliberate refinements.

- `src/app/responsive.css` owns `--r-*` tokens and `.r-frame` / `.r-layout` / `.r-content`. Opening Hero/TitleReveal/PromoVideo and the title/card section opt in. Keep background surfaces outside width caps; scoped opening reflow rules do not alter the approved base declarations.
- The actual root is 100%. `--legacy-rem` explicitly preserves old rem values for unmigrated styles, Tailwind spacing, graph metrics and viewport anchor owners. This compatibility must not leak into migrated components. Existing legacy modules have only mechanical unit substitutions (plus the graph's explicit legacy-length read).
- `LineAnchor space="composition"` measures its CSS-positioned marker directly through the existing registry; default viewport owners retain their legacy positions. New layout changes request measurements through component ResizeObservers, not direct publications. Keep fractional composition coordinates.
- `spineSegmentGeometry.ts` keeps mixed-space boundary connectors orthogonal. Its rendered path and measured length must agree. Horizontal transfer occurs at the source Y, so the existing progress mapping cannot draw below the live tip. Preserve anchor order, slowdown phases, all controller/input code, the 14px portal fade, and same-paint Promo synchronization.
- Stage 1 evidence is in `.audit/2026-12-01/responsive-stage-1/` and owner-approved. Current opening refinements, comparisons and checks are in `.audit/2026-12-01/responsive-stage-2-refinement/`; the earlier stage-two folder is comparison history. The owner is broadly satisfied with 1100–1920px; overall stage-two visual approval remains pending. Remaining surfaces retain legacy compatibility; site-wide migration is not complete.
- Opening frames share measured rails. The successful 1100–1920px reference composition is preserved. Above 1920px, one immersion factor reaches full-viewport Hero height/art/fade at 2560px; only the background artwork bleeds beyond the bounded content/rails, keeping the tabletop continuous. Below 1100px, one density factor coordinates rails, type, gaps, leading and film budgets, reaching its compact target at 768px. Portrait Hero uses tight normal-flow copy/art without a forced viewport-height floor. Preserve original assets, parallax multipliers, zoom/fade and copy.
- TitleReveal is content-driven with bounded canonical lead/gap, the existing statement roles and a content-width fit cap on its emphasis line. Portrait groups the invitation on its own row without adding an animation group. Preserve the visibility threshold, blade/rise curves and stagger.
- PromoVideo keeps fractional drawing, activity gating, scheduling, synchronization and player/modal lifecycle unchanged. Geometry invalidation now reads the registered CSS length budgets `--r-promo-lead` / `--r-promo-travel` used by its responsive stage; do not restore separate viewport formulas in JS. Reference budgets remain 50vh/110vh; compact travel blends to `clamp(18rem,55svh,36rem)`, with a media-sized centered sticky stage and shorter section. Compact media can extend toward the unused left rail but maintains at least 12px clearance from the live right rail. The .5→1 cubic scale, 12vh rise, fade and post-controller notification remain untouched. Vimeo's local capture restriction is not a production finding; do not substitute fake frames.

## Protected runtime dependencies

- `src/app/page.tsx` owns section order; `layout.tsx` mounts the global loader, navigation, ProgressLine and footer on both routes.
- `00_LineAnchor.tsx` registers a mounted measurement owner with `src/lib/lineAnchorRegistry.ts`; `00_linePathConfig.ts` defines segment order/IDs. The registry reads all current owners and publishes `window.lineAnchors` plus one `anchors-updated` event per animation frame. Cleanup removes only the owning registration, so homepage anchors cannot survive a client return to `/projects`; global footer owners remain live.
- Request geometry through `requestAnchorMeasurements()`, including resize/startup work. Do not dispatch `anchors-updated` directly or restore a rebuild per anchor/native resize listener. ProgressLine rebuilds once per publication; requests during publication run next frame. Preserve the delayed mount settle and font/media/body/visual-viewport/press resize healing, including later updates whose coordinates happen to match (viewport budgets may differ).
- `00_ProgressLine.tsx` is also the global wheel/scroll controller. Navigation dispatches `spine-navigate`; do not introduce a competing scroll engine. `progressTipY` drives title tunnels and circuit reveal.
- `useScrollLock` sets body overflow and `data-scroll-locked`, yielding wheel ownership to overlays. The rail separately uses `data-rail-hijack`. Preserve existing behavior during cleanup.
- TimelineTitle's seam uses the 25px graph-crossing offset plus an 8px optical correction and `reserveBelowPx={0}` in the page. Graph measurement, SVG coordinates, hit-testing and anchor geometry must agree.
- `generateDynamicPath()` remains live: its call/state update participates in rebuilding although the normalized result is unread. Do not delete it or its caller as presumed dead code.
- `08_CircuitBoardArt.ts` is live generated data. Preserve it and all source media; its artwork generation workflow is not documented.
- PromoVideo keeps a fixed centered 16:9 iframe viewport and directly updates its fractional `translateY + scale` and opacity. Preserve the original grow/rise/fade, icon/shadow/hover choreography and player timing. Do not restore per-frame layout/iframe/icon sizing or scroll-progress React state: steady frame intervals and matching static positions did not prevent the rejected stepping. `spine-scroll-frame` is emitted after ProgressLine's scroll/draw work when browser-applied scroll changes; Promo consumes it before the same paint. A separate rAF can precede the engine after anchor rebuilds and reproduce the lag. Native scroll events remain covered; visibility/reduced-motion gating removes inactive listeners, and resize/anchor/section-size invalidation refreshes cached geometry. Preserve this small synchronization contract without rewriting the engine or extracting shared visual APIs.
- LoadingAnimation keeps its reveal time and 600ms ease-out, fading a viewport-sized background cover instead of a whole-document opacity group. The progress UI disappears and scrolling unlocks at the original reveal point; the fading cover ignores pointer input and is then removed. Preserve that compositor boundary, timing, same-background blend and cleanup; do not lengthen the loader to hide startup work.
- `observeAnimationActivity.ts` gates decorative work by intersection, document visibility and live reduced-motion preference. Tape flicker preserves remaining active-time delays offscreen; marquee phases pause without accumulating hidden elapsed time. Keep stable `Slashes` identity and same-paint clone placement. Normal visible drift remains tape 15px/s, brands 40px/s, with the original 600ms rail dwell/inertia. Reduced motion is static decoration with direct user-controlled rail movement; the scroll engine itself remains active.

## Technical lessons

1. Keep layout-critical height/custom properties present at first paint. Dynamic styled-jsx previously applied late, collapsing anchor-bearing sections and drawing the line through content.
2. Font/media/layout shifts require remeasurement. Existing ResizeObserver, font-ready/load/visual-viewport hooks and press-specific resize nudges solve real failures. Total document height alone cannot detect every internal redistribution.
3. Spine SVG height stays `100%`; pixel `scrollHeight` created a self-reinforcing height ratchet and scrolling into empty space.
4. Preserve same-paint imperative dash drawing. Per-frame React state caused tip lag/idle reconciliation. Exact external-scroll adoption avoids drag quantization. Non-cancelable-wheel guards and stepped-wheel/trackpad paths are intentional. Headless checks cannot certify real scrollbar feel.
5. Never add scroll-snap, body `position:fixed` locks, portal sockets or exposed caps. Fixed-body locking collapsed geometry and caused post-modal jumps. Portals dissolve over 14px; crossings alternate sides.
6. Keep graph level 6 and rAF expansion feel. Level-5 cropping treated a padding/letterbox measurement bug as a composition problem; CSS geometry transitions flattened accepted expansion. Subtract wrap padding when measuring content width; keep `yearBounds` synchronized if animation implementation changes.
7. Caption identities must be unique per event, not `year.month`. One MotionValue drives leader/wipe continuity; coordinated group fade prevents orphaned dots. Side leaders connect at the near side's midpoint. Preserve impact-colored glass captions.
8. Framer SVG `x/y` can mean transforms; bare `attrX/attrY` leaked into DOM. Use supported targets or transform scaling. A plain wrapping `g` was needed for motion-path opacity. Do not sequence the wipe with an independent fixed delay.
9. Compound styled-jsx `:global()` selectors lost intended scoping/specificity. Inspect compiled behavior before changing them. CSS `text-anchor` can override SVG attributes. ContactTitle contains literal NBSP characters.
10. Projects-before-graph was reverted because the crossing cut the chart. Keep graph-before-projects. The rejected circuit card composition is not the current copper artwork; current-art acceptance is unresolved, not grounds for deletion/redesign.

## Verification and artifacts

- Verify references before removing files/exports/dependencies; App Router routes are entry points even without imports. Preserve original image inputs used by `npm run img`.
- Run the production build after source/config/dependency cleanup. Never share `.next/` with an active dev server: use an external isolated source snapshot and existing dependencies. Save logs/results under ignored `.audit/2026-12-01/`; keep snapshots/browser caches outside the repository. `.audit/` is excluded from TypeScript/ESLint.
- Copy static assets into isolated snapshots and verify delivery/decoding before measuring. A later temporary export lost Hero files despite a successful build; the final snapshot uses a real `public/` copy and verifies byte identity plus natural dimensions. A successful compiler exit or an image `complete` flag alone does not establish a valid visual/performance test.
- For removal-only work, compare retained runtime/media hashes and remaining function bodies, verify route export and build. Avoid redundant unit tests or repeating the full screenshot baseline.
- The graph-crossing harness has stale tip bands; the old matrix screenshot harness targets removed `.pm-row` nodes. Repair separately before treating them as current assertions. Existing measurements do not certify every interaction/viewport.
- Defer shared visual abstractions until responsive contracts are established; do not freeze inconsistent scaling rules into reusable APIs.
- For these runtime contracts, reuse `.audit/2026-12-01/prerequisites/` checks and the earlier measured evidence. Assert zero offscreen Tape commits, DOM/registry ownership after a client history round trip, one publication/rebuild per frame, subsequent late-layout/resize updates, visible motion and scroll/lock behavior. A short targeted pass is sufficient; do not regenerate the full baseline for scheduling-only changes. Headless results cannot certify physical input feel or GPU presentation.
