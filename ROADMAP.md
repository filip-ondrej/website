# Production roadmap

## Stage 9A.1 · Repository audit · 22 December 2026

This sequence supersedes the older stage plans below. Stages 1–8A remain approved. The owner’s outstanding Stage 8B review is preserved separately. No design decision was reopened.

| Stage | Objective and acceptance |
|---|---|
| 9A.1 | Investigation complete. Review the 305-file baseline, ten groups of confirmed dead fragments and deferred findings. No cleanup performed |
| 9A.2 | Controlled cleanup only after external review and explicit owner approval. Verify each named batch independently, retain all live contracts and compare a final isolated build. Hold controller changes separately |
| 9B | Engineering audit of hosting and install compatibility, stale harnesses, routing, lifecycle, content loaders, build and accessibility behavior. Require reproducible evidence |
| 9C | Site-wide visual and UX audit across routes, breakpoints, keyboard, touch and motion states. Compare approved references and keep the open Collaborate observations separate |
| 9D | Correct demonstrated issues and consolidate proven shared behavior with approval. Keep component ownership and domain differences explicit |
| 9E | Final regression verification of production export, navigation and history, scrolling and rails, forms, media, dialogs, accessibility and responsive states |
| 10 | Content architecture and authoring workflows, validated manifests, publication gates, factual provenance, template handling and complete media coverage |

Next decision is which [independent batches](.audit/2026-12-22/stage-9a1/evidence/PLAN.md) to authorize. The investigation grants no implementation or release permission.

[Audit](.audit/2026-12-22/stage-9a1/evidence/REPORT.md) · [Findings](.audit/2026-12-22/stage-9a1/evidence/FINDINGS.md) · [Protected paths](.audit/2026-12-22/stage-9a1/evidence/PROTECTED.md) · [Batch plan](.audit/2026-12-22/stage-9a1/evidence/PLAN.md)

## Stage 8B.2 · Collaborate · 22 December 2026

**Open pending final visual approval.** Stages 1–8A remain approved. The current Stage 8B.2 direction supersedes the earlier Stage 8B.1 frame and reserved left column. Historical pause notes below describe earlier checkpoints.

The mobile invitation now uses a 54/46 title and portrait row with the caption underneath below 26rem. The 1100px side-by-side breakpoint is unchanged. The form takes 60% of the space after the gap at 1100px, tapering to 55% at 1360px. The compact invitation and form still align below 1100px. Fluid insets removed the width drop at 640px. All 14 wider Edge screenshots matched the baseline. The mobile checks cover both directions and ten Firefox widths. Filip successfully tested email delivery. The page includes a continuous left rail, the shared footer, keyboard menus, conditional answers, quiet validation and a static Netlify definition. See [current measurements and test coverage](HANDOVER.md). Passing local checks and a verified review package do not close this stage.

### Remaining work

1. Review the [fresh screenshot matrix](.audit/2026-12-22/stage-8b-mobile/evidence/index.html) with the owner, at 320, 375, 390, 430, 480 and 540px. Check the caption wrap at 320px and the height change at 511/512px or 526/527px with a scrollbar. The two-way sweep found one transition per pair in each direction. Confirm long selections, both Other inputs, the caption break, portrait crop, keyboard focus, status wrapping, rail and footer. Physical touch, browsers beyond Edge and Firefox and live assistive technology remain unverified.
2. Decide whether to stabilize the submit row as status text wraps and whether both selectors should retain their normal contrast while locked. The shared 1px hover lift is separate. Review the existing footer image gaps independently.
3. Replace the **temporary photograph** with the owner's chosen image and check the crop and alt text at each size. Record the owner's responsive and design decision before marking Stage 8B complete.

No commit, push or deployment is part of this checkpoint.

## Timeline crossing · 21 December 2026

The excessive vertical lag through ProgressTimeline was corrected and checked in desktop and mobile layouts. Stage 8B remains paused.

[Verification](.audit/2026-12-21/timeline-line/review/REPORT.md) · [Visual comparison](.audit/2026-12-21/timeline-line/review/index.html)

## Homepage regression review · 21 December 2026

Stage 8B remains paused. The homepage geometry, lock fallback, Press sequence and gold reveals have focused desktop and mobile evidence for owner review. No deployment.

[Findings and checks](.audit/2026-12-21/regressions/review/REPORT.md) · [Visual comparisons](.audit/2026-12-21/regressions/review/index.html)

## Stage 8A.2 / Owner-approved archive integrated at /projects

**20 December 2026.** The approved archive is integrated. One isolated production build passed with ten existing warnings. Seven measured layouts matched the preview. Desktop and mobile navigation, six modal sessions and footer continuity were checked. Content population and deployment remain separate. The 390px showcase return can obscure part of the heading.

The /test and /test/archive pages are retired. Only /test/motion and /test/consolidation remain as development tools. Earlier route and approval notes below are historical. No deployment.

[Integration report](.audit/2026-12-20/archive-production/review/REPORT.md) / [Visual comparison](.audit/2026-12-20/archive-production/review/comparison.json) / [Build](.audit/2026-12-20/archive-production/review/build.json)

## Shared photo viewer — Close button rotation · visual review pending

**18 December 2026.** The shared photo viewer now rotates the square and X together. The targeted shared viewer correction is ready for visual review. Stage 7 remains complete. Stage 8A.2 has since been approved.

[Close-up comparisons](.audit/2026-12-18/photo-close-rotation/evidence/index.html) · [Verification](.audit/2026-12-18/photo-close-rotation/evidence/REPORT.md)

## Stage 8A.1 — Project Archive assessment · prior checkpoint

**18 December 2026. The owner approved Stage 7C.3. Stage 7 is complete.** This supersedes earlier pending approval and Stage 8 status notes. Stage 8A.1 assesses the existing archive at 390, 768, 1440, 1920 and 3840 CSS px. Review the proposed two-level grid and single source for published projects before any prototype, implementation or content work. The approved homepage stays unchanged.

[Assessment and direction](.audit/2026-12-18/stage-8a1/evidence/REPORT.md) · [Screenshot review](.audit/2026-12-18/stage-8a1/evidence/index.html)

## Stage 7C.3 — Production motion · owner-approved 18 December 2026

**17 December 2026.** The owner approved all 57 custom values and authorized Stage 7C.3. The owner approved the implementation on 18 December. The static export passed 55 focused checks in Edge, with one production build. Physical devices, other browsers and live Vimeo playback remain outside the check. This supersedes earlier motion and test-route status notes.

[Implementation report](.audit/2026-12-17/stage-7c3/evidence/REPORT.md) · [Approved and measured values](.audit/2026-12-17/stage-7c3/evidence/PARAMETERS.md)

## Stage 7C.2 — Owner motion preference recorded

**17 December 2026.** The owner selected the [full 57-parameter configuration](.audit/2026-12-17/stage-7c2/evidence/PREFERRED.json) for all eight scenes. It opens as Preferred on /test. This supersedes the earlier open timing questions. Retain the 200 ms binary hold and leave/blur repeat, 400 ms partner dim, 1400 ms press slide, 800 ms manual footer fade and 300/250 ms story/media exits. [Comparison specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md). Production implementation is not authorized by this preference.

## Stage 7C.2 — Motion studio at /test

**17 December 2026.** On the normal development server, open /test for the motion comparison. This supersedes separate-server instructions for this checkout. The robotics sample remains at /test-samples/project-modal/index.html. Production retains its previous test page. Motion choices and media fixtures are unchanged and await owner review. [Preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Route verification](.audit/2026-12-17/stage-7c2-test/evidence/REPORT.md)

## Stage 7C.2 — Motion comparison prototype · owner review pending

**17 December 2026.** Stage 7C.1 assessment is owner-approved. This supersedes the earlier assessment-only status. Eight interactive scenes compare the original, proposed and custom parameters. Await owner selection of timings and curves, including experimental story and media exits. Production implementation remains unauthorized.

[Local preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Motion specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md)

## Stage 7C — Unified Motion System · owner review pending

**17 December 2026.** Stages 1–7B.4 remain owner-approved. Stage 7C assessment and proposal supersede earlier unstarted status. Stage 7C has reached the owner decision on motion direction. Recommended first preview, if authorized, covers the binary sweep, shared card lift and press track. Review story progress and invitation timing separately. No preview implementation or later stage has been authorized.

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

## Stage 7B.3 — isolated prototype completed locally; final approval pending

**17 December 2026:** The current robotics design is owner-accepted. Final functional refinements are implemented only in the isolated ProjectModal prototype and await final Stage 7B.3 approval. Stages 1–7B.2 and all production components remain preserved. The owner authorizes these final image-viewer, CAD, syntax and content-configuration refinements. This advances the prototype beyond earlier “7B.3 unstarted” statements; it does not authorize production modal consolidation or architecture migration.

35 focused checks pass for close rotation, desktop/touch image gestures, exact scroll restoration, CAD fitting/lighting/native wheel behavior, code and three data-only configurations. Navigation has no automatically inserted INTRO: the hero is an explicit chapter. All 18 body block types can be placed in any chapter. [Review](.audit/2026-12-17/stage-7b3-final/evidence/REPORT.md) · [Configuration contract](public/test-samples/project-modal/CONFIGURATION.md).

**Next gate: final Stage 7B.3 owner approval. Stop here.** Focused live Edge/DPR 1 checks only, with CDP touch emulation for pinch/pan; no physical touchscreen or cross-browser certification. No broad suite or production build, aesthetic redesign, component consolidation, global motion work, commit, push or deployment.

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

## Stage 7C — Motion System (planned, after Stage 7B)

After Stage 7B, inventory and harmonize animation durations, delays, easing curves and choreography across the website. Stage 7C is planned only; implementation has not started.

Record each motion's owner, trigger, duration, easing, stagger, opening/closing sequence, interruption behavior and reduced-motion fallback. Cover navigation, titles, reveals, hover/press states, galleries, dialogs, portals and ProgressLine-related choreography. Use the existing visual language to resolve inconsistent timings and coordinate containers with their content, including rapid reversals.

Deliver a motion inventory and shared timing/easing profiles with representative desktop, phone and tablet recordings. Verify touch, keyboard and reduced motion while preserving accepted scroll behavior and owner-adjusted parameters.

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

## Current stage — Stage 5B Press & Recognition

**10 December 2026:** Stage 5A is owner-approved. The task-start working tree, including manual owner adjustments, is authoritative; older pending-5A statements below are historical. Stage 5B adapts PressRecognitionTitle and Recognition only. Preserve all approved sections, shared responsive.css/ProgressLine/LineAnchor/registry/path configuration, portal/fade source, data and media. No Phase 2, content changes, awards/newspaper split, unrelated migration, commit, push or deployment.

Implemented locally: canonical Press title/rail/optical clearance, bounded large carousel cards, readable compact cards/metadata and usable navigation. Original continuous framing, hierarchy, media proportions, colors, arrows, player/modal lifecycle and motion remain. Standard 1440px card width differs by 0.03px; large cards cap near 824px; mobile first card is about 298px. Stage 5A is accepted and preserved. Awards/newspaper separation and content population remain Phase 2 work.

[Seven native before/after compositions and production evidence](.audit/2026-12-09/stage-5b/evidence/README.md). Requested 3840/2560/1920/1440/1100/768/390px visually inspected. 140/140 focused production checks, 4/4 emulated-touch checks and 11/11 source contracts pass. One final-source build passes with the same 12 warnings. Exactly two runtime files change; approved sections and all media remain byte-identical. Vimeo restricts capture playback; no footage or physical-device certification. Stop for owner visual approval.

## Current stage — final collaboration spacing correction

**8 December 2026:** collaboration visual identity, logo strip, typography and interactions are accepted. This task changes spacing only: glyph-aware equal title clearances from one existing responsive gap, plus a lower crossing derived from the equivalent single-line composition at every width. Actual title height never feeds the lower budget. Preserve natural one-row / balanced two-row wrapping and every current owner portal/fade parameter.

Only CollaborationTitle and the immediately following incoming lead binding change at runtime. Entire responsive.css, ProgressLine, strip/logo/tape/interaction/data/media and other modules remain unchanged. Both portal strip offsets and all portal markup/appearance/animation rules are preserved. No Press & Recognition migration or performance investigation.

[Production comparisons and measurements](.audit/2026-12-08/stage-5a-final-spacing/evidence/README.md). Final production compositions at 3840/1920/1440/1100/768/390px inspected. 42 source/layout assertions pass; 81 widths confirm continuity around the 530/532px wrap transition. A forced extra line at 768px adds 46.58px above the strip while the CSS lower distance remains 141.156px. One production build against final source passes with the same 12 warnings.

Stop for owner visual approval; no commit, push, deployment or Phase 2.

## Preserved checkpoint — Stage 5A portal refinement

**8 December 2026:** the owner almost approves the restored collaboration aesthetic and requests a small responsive correction to its upper/lower portals. Both decorations now taper progressively, stay inside the viewport, share mirrored spacing near the strip and align with the canonical right rail/terminal anchors. Original ring language and animation are preserved. Strip/title composition, interactions, data/media and ProgressLine behavior remain unchanged.

Before/after screenshots cover 1440px desktop, 768px tablet, 390px mobile, plus 320px containment and 3840px alignment. Separate native close-ups show both decorations naturally opened. Ten focused source/geometry/resize/path checks and final TypeScript/title lint pass. The preceding final production build is retained without repeating it for a decorative change. Current evidence: [.audit/2026-12-08/stage-5a-portals/evidence/README.md](.audit/2026-12-08/stage-5a-portals/evidence/README.md).

Stop for visual approval. No commit, push, deployment, Press migration, Phase 2 or unrelated optimization. Preserve the restored composition below.

## Preserved checkpoint — Stage 5A aesthetic restoration

**8 December 2026 owner rejection:** the first canonical collaboration migration substantially damaged the original design and is visually rejected. Its numerical passes do not certify aesthetic fidelity. Original pre-Stage-5A source/screenshots are now the section's design reference.

The restored candidate returns the original full-width strip, density, logo proportions, thin bright tapes, typography, spacing, vertical proportions, standard-desktop title and hover behavior. Only narrow title clearance, large-title alignment to the canonical rail and a small touch story glyph remain as visual adaptations. Canonical ProgressLine coordinates, necessary Press incoming bindings, original modal architecture/content and approved stages are preserved. Compatibility sizing is intentionally retained where it preserves the original section; do not force project-grid contracts onto the tape.

Original/rejected representative sheets preceded runtime edits; seven restored previews were visually inspected before validation. Final handover leads with native three-way visual comparisons and seven final production widths. One isolated build of final runtime source passes with the same 12 warnings; 20 focused supporting, interaction and rail checks pass. Only the two collaboration components change in this refinement. Evidence: [.audit/2026-12-08/stage-5a-fidelity/evidence/README.md](.audit/2026-12-08/stage-5a-fidelity/evidence/README.md).

Stop for visual approval. Phase 2 and Press & Recognition migration remain deferred. Prioritize completing the website for content population and deployment; no unrelated optimization, content edits, commit, push or deployment in this task. Earlier Stage 4A media approval remains unrecorded.

## Prior checkpoint — Stage 4A square tiles and 16:9 media

**8 December follow-up:** fix the featured photo frames at 16:9, fill them with proportion-preserving crops and keep all four bordered outer tiles 1:1. The preceding flexible gallery/contain policy and 320px height exception are superseded for current default content. Coordinate compact text/padding and move spare height into the caption row. Preserve archive direction B, grid/rails, selection/data, interactions and other approved sections. Limit tag transitions to hover colors so resize does not animate intrinsic layout. Current evidence: `.audit/2026-12-08/stage-4a-media/evidence/`. Stop for visual approval; no Stage 4B, commit, push or deployment.

Final verification: 57/57 rendered/interaction and 11/11 source checks pass, including 12 production scenes and a 221-width resize sweep from 320–3840px. The final isolated production build passes with 12 existing warnings. A second build followed the resize-transition correction; no production test was repeated for packaging. Updated screenshots and native comparisons are registered in the current handover.

## Prior checkpoint — Stage 4A archive gateway, direction B

**8 December 2026:** the owner approves stages 1–3B, including the latest focused responsive corrections. Their pending-review language below is superseded. Preserve all approved opening/timeline/scroll behavior.

**The owner accepts the square outer dimensions, border, grid placement and responsive behavior, and requests art direction B.** Archive-only changes: restore “[04] · 2016–2026” top bar, use a 5×5 mosaic, keep “ALL PROJECTS” on one line and add “VIEW PROJECT ARCHIVE” with the existing collaboration-tab open glyph/motion. Use established light gold without orange treatment. Keep the whole card as one `/projects` link; no separate button. Stage 4B is not authorized.

Current evidence: `.audit/2026-12-08/stage-4a-archive-b/evidence/`. Seven production widths, 28/28 preservation/layout and 17/17 arrow/navigation checks pass. One isolated production build passes with the same 12 warnings. Outer geometry/featured markup are unchanged; exact copy, single-line fit, no-orange styling and 25 square mosaic cells are verified. New derivatives are 120/307KB; original media, data/selection, shared layout/controller and other sections remain unchanged. Refresh the handover and stop for archive-interior visual approval. No commit, push, deployment or `/projects` migration.

Accepted square-card checkpoint: `.audit/2026-12-08/stage-4a-square/evidence/` (one production build, fourteen widths/56 outer cards, 28 source/layout and 39 interaction/font-size checks). Its content-width columns, 300px two-column minimum, canonical gutters/rails and readable narrow-screen height policy remain in force. Stop for archive-interior visual approval. Flagship/content decisions remain provisional.

## Accepted checkpoint — three focused responsive corrections

**7 December 2026:** the owner accepts the latest caption locality and latency corrections. Preserve all caption algorithm, locality, cache and animation behavior without further optimization. The preceding caption checkpoint below is now accepted.

Current local work corrects the actual portrait slowdown causes (infeasible tall/short drop budgets, shorter normalized crossing input and 12px sampling across short entry ramps), fits the complete TitleReveal invitation on one line and decouples readable tooltip width from the info button. Portrait input integration uses 2px; valid landscape mappings/12px integration, gesture classification/damping/glides and the rAF/notification loop remain intact. Caption solver, timeline component, ProjectsMatrix and media remain unchanged.

One isolated production build passes with the same 11 warnings. The final portrait integration line followed that build and uses separate final TypeScript/live verification to honor the single-build limit. Narrow verification and production before/after evidence are in `.audit/2026-12-07/responsive-fixes/evidence/`. Owner approval is the remaining gate for these three corrections; no commit, push, deployment or other migration. Scripted wheel measurements do not certify physical touchpad/native-touch feel.

## Accepted checkpoint — year-local caption placement and responsiveness

**7 December 2026:** caption appearance/typography/colors/reveal/hover and info control are owner-accepted. The latest correction confines every caption and connector to its own expanded year. The previous full-plot routing policy is superseded. No omitted/detached/partial solution is accepted.

Implemented local hard bounds, nearby obstacle filtering, progressive deterministic joint search and exact layout/successful-size caches with geometry/content/metrics/filter invalidation. Identical expansion frames do not invoke search. Canvas measurements replace per-substring SVG insertion; actual SVG overflow remains checked. A general edge-cluster spacing reserve avoids repeating an inadequate initial expansion. The 480ms readiness timer is removed; accepted 460ms expansion and caption reveal are preserved.

Verification: 2017/2021/2022/2023 at 390/768 portrait and 1440/1920 landscape, 112/112 captions in 16 primary compositions plus eight passing repeat selections; zero omissions, detached captions, collisions or year escapes. Only 390px/2017 grows locally by 251px. 29 production interaction and 15 geometry/cache checks pass, including synthetic longer/additional captions in both orientations. Anchor lag 0px, path mismatches 0. One isolated production build passes with 11 warnings (10 preceding, one nonblocking unnecessary memo dependency). Evidence: .audit/2026-12-07/timeline-locality/evidence/.

Production feedback 2.9–39.9ms; first caption box 508.4–672.3ms including expansion; cold core 10.7–133.1ms and cached lookup 0–0.2ms. The 16ms cold target remains unmet for some compositions. All eight measured repeat lookups avoid fresh search. Matched development before/after and animation timing are documented separately. No general performance investigation or relaxed correctness claim.

The accepted caption paint/animations/info button, data, graph orientations, ProjectsMatrix, modals, registry and ProgressLine/controller are preserved. Only two runtime files change; 40 remain byte-identical. No unrelated migration/content population, commit, push or deployment.

**Owner acceptance recorded:** locality, distribution, wrapping, necessary narrow-2017 expansion and latency corrections are accepted. Finite sampled packing is not global continuous optimality; physical input/GPU and arbitrary-device latency remain unverified. Preserve this checkpoint without further optimization.

Updated 8 December 2026. The current-stage entry above owns active status; preceding checkpoint narratives preserve history.

## Completed: repository and documentation cleanup

- Consolidated README, AGENTS, STYLE_GUIDE, CONTENT_GUIDE and this roadmap. Archived seven handoffs, old goal/QA/style/README documents and scratch/layout notes with provenance.
- Removed verified obsolete components/styles/exports/starter SVGs, duplicate `next.config.ts` and public `/test`. Kept canonical `.mjs`, live loaders/path rebuilding, live dependencies, actual content/templates and source media.
- Removed unused direct dev dependencies `@tailwindcss/typography` and `autoprefixer`; retained the active Tailwind PostCSS plugin and lockfile.
- Kept live markup/styles, ProgressLine, scrolling, anchor geometry and section order unchanged. Excluded ignored `.audit/` artifacts from TypeScript/ESLint.
- Build/preservation results: `.audit/2026-12-01/CLEANUP_RESULTS.md`. No full baseline regeneration belongs to this phase.
- Technical follow-up reused that build: all 36 then-retained source modules matched the export; no unreachable retained source modules were found. Focused scrolling/lifecycle evidence is in `.audit/2026-12-01/RUNTIME_PERFORMANCE.md`, with the inventory and retained rationale added to CLEANUP_RESULTS. That investigation implemented no runtime optimization; its authorized prerequisites are now completed below.

## Completed: focused technical prerequisites

- **P02:** offscreen/hidden Tape flicker timers pause with remaining active-time delays; static slash components keep their identity through digit changes.
- **P03, decorative scope only:** tape/brand rAF work and circuit polling stop offscreen/hidden. Live reduced-motion changes stop decoration; visible drift, flicker cadence, rail dwell/inertia and circuit reveal law remain intact. ProgressLine's drawing/scroll loop and typewriter scheduling were deliberately preserved.
- **P04:** mounted registrations own their IDs and unregister safely, including replacement-effect cleanup. The two archive markers join the two shared footer anchors on `/projects`.
- **P05, batching prerequisite:** all current anchor measurements publish together once per frame, and the engine rebuilds from that publication. Initial/delayed settle, font/media/body/press/resize/visual-viewport healing remain; later/reentrant invalidations are not discarded. Same-paint imperative drawing, path topology and scroll handling are preserved.
- Targeted implementation/build evidence: `.audit/2026-12-01/PREREQUISITES_RESULTS.md`. Earlier baseline/performance records remain diagnostic history, not an accepted responsive composition. No responsive styling, media conversion or shared visual component extraction was included.

## Opening-scroll corrections: loader retained, Promo sizing superseded

- `00_LoadingAnimation.tsx` retains the 600ms reveal through a viewport cover, removing the full-document opacity animation without delaying the bar, unlock or navigation entrance. Preserve this successful correction. The accompanying PromoVideo box-sizing implementation was rejected by the owner for stepped enlargement and is superseded below.
- Matched visible Edge/Iris Xe production captures at ~120Hz: first-pass p95 **16.6→8.5ms**, p99 **33.4→8.5ms**, intervals >12.5ms **37→4**; repeat intervals **24→2**. Iframe surface-deadline waits **20/22→0/0**. Final artwork delivery, fade appearance, video geometry, modal behavior, fractional/stepped wheel and same-paint line synchronization were checked; production build passes with the same nine lint warnings.
- `.audit/2026-12-01/FIRST_PASS_SCROLL_RESULTS.md` retains those historical pacing/static-geometry results; they did not certify motion continuity or owner acceptance. No responsive styling, media transformations, scroll-engine rewrite or new dependencies were included. Native scroll-timeline/layer-hint experiments were not shipped.

## Accepted and deployed: PromoVideo motion correction

- `02_PromoVideo.tsx` restores a fixed iframe viewport and fractional transform enlargement, removing scroll-progress React commits and repeated layout/icon/filter sizing. `00_ProgressLine.tsx` adds only a notification after its existing frame update so Promo reads the final live scroll before the same paint. Controller movement, easing, navigation, drawing, topology and all unrelated runtime sources remain unchanged.
- Visible ~120Hz production comparison measures frame-to-frame video bounds: maximum width-curve error **14.45→0.00021 CSS px**, width-step error **12.56→0.00038px**, and **164/168→1/1** iframe client sizes. Primary first/repeat p99 **9.0/8.5ms**; no recurring surface waits in that capture. Cold 16.6–41.7ms intervals remain, and a separate stress capture contains one deadline event. Do not call this zero stutter.
- Full evidence, controls, interaction checks and build: `.audit/2026-12-01/PROMO_MOTION_RESULTS.md`. LoadingAnimation is byte-identical to the successful version; production build passes with the same nine lint warnings. No media/dependency/responsive changes were made.
- **Owner acceptance recorded:** the owner accepts the PromoVideo animation and current scrolling quality and confirms successful deployment. The physical-input gate for these corrections is satisfied; historical timing outliers and cross-device limits remain diagnostic facts. No further PromoVideo work is requested.

## Accepted and deployed: global scroll interpolation

- Focused displacement measurements confirmed that the small/fractional wheel handler moved only at input cadence: at ~120Hz, 60Hz slow input held 50.25% of sampled positions despite steady rAF callbacks. The 12px chunks are numerical slowdown integration, not visible scroll writes; their mapping and the existing timestep calculation remain unchanged.
- `00_ProgressLine.tsx` now accumulates all controlled input into the existing target and writes scrolling on rAF. Small input uses a 32ms exponential glide with a fractional finish; stepped wheel/navigation retain 110ms. Keep fractional integration separate from browser-applied `scrollY`; line drawing and the existing notification use the applied position. Exact self-echo matching adopts small external moves; new wheel/navigation ownership clears inherited external tip catch-up.
- Verified visible Edge/Iris Xe production captures: slow repeated positions **50.25→0%**, fractional 120/s **17.35→0.92%**, and controlled tip/stroke errors **0px** after correction. Slowdown traversal endpoints, navigation, locks, rail ownership, reduced motion and noncancelable input pass. Only ProgressLine changed; PromoVideo, Loader and all other source modules are byte-identical to the starting snapshot. Build passes with the same nine warnings.
- Evidence/native comparison and limits: `.audit/2026-12-01/SCROLL_ENGINE_RESULTS.md`. The owner accepts the current scrolling quality and confirms successful deployment. Cold rendering stalls remain in historical measurements; the fast capture's rAF p95 worsened and no pacing improvement or zero-stutter claim is justified. Later ~60Hz captures are recorded separately from ~120Hz evidence. No section animation, responsive or general performance work was included.

## Owner-approved: aggressive touchpad input tuning and continuity

- High-velocity input on the existing touchpad path now meets progressive resistance above 2.5 raw px/ms, using a 40ms rate average. Excess queued document lead is softened above 120 CSS px; reversing input clears opposite queued movement. The response has a continuous slope rather than a hard velocity cutoff, with no added timer or longer stopping glide.
- Normal/slow input, mouse-wheel classification and behavior, 32ms interpolation, slowdown mapping, navigation, native scrollbar adoption and same-paint drawing remain intact. PromoVideo and other sections are unchanged. This tuning is local; the deployment confirmation above refers to the previously accepted corrections.
- Initial distance-focused checks passed, but the owner rejected jumpy physical swipes. A focused replay found that a continuous large-integer touchpad stream expired the latch, switched interpolation/damping modes twice and then recompressed its accumulated target abruptly. The local correction refreshes an established touchpad latch for continuing pixel input less than 80ms apart; sparse wheel input and idle expiry retain their behavior. The interpolation, damping/slowdown math, navigation and drawing remain unchanged.
- Corrected replay removes both mode switches and the 681px target retreat. Two short visible hardware-accelerated browser captures corroborate the event-shape cause; normal/mouse controls and the production build pass. **Owner acceptance recorded 3 December 2026:** all preceding scrolling, PromoVideo and touchpad corrections, including this revised tuning, are approved; preserve their behavior during responsive work. Isolated rendering gaps and cross-device limits remain. Evidence: `.audit/2026-12-01/TOUCHPAD_CONTINUITY_RESULTS.md`; the original distance results remain historical. Acceptance does not establish deployment of the later local tuning. No general performance investigation or responsive work was performed in those corrections.

## Remaining technical debt and responsive constraints

The focused investigations and bounded scroll correction do not authorize a broader engine rewrite or speculative optimization. Preserve existing behavior and use targeted before/after checks for subsequent corrections:

- **P05 residual complexity:** the unread normalized path result is still the explicit rebuild state signal, with bubble/render geometry calculated separately. Fanout is fixed; this bounded duplication was retained to avoid changing engine math in a scheduling-only correction. Replace the notification coupling deliberately before removing `generateDynamicPath()`; do not classify it as dead while the caller remains live.
- **P03 remaining scope:** cheap global engine polling and typewriter pause timers were not changed. Preserve proven scroll behavior; pursue further scheduling changes only with demonstrated benefit.
- **P1 / delivered media (P07):** establish source-preserving derivative/payload budgets. The uncached scroll pass transferred ~26MB local resources; two project JPEGs are ~6.7MB each. Plan responsive candidates with the coming reflow system; opacity-hidden stacked images remain load-eligible.
- Keep lifecycle/memory claims evidence-based: corrected Puppeteer handle disposal removed apparent modal DOM growth; five controlled cycles had stable nodes/listeners. No project-modal leak was demonstrated. SDK-player teardown/real playback remains an open source-level risk, not a measured leak.

During responsive implementation, carry explicit render budgets for circuit/media/blur/filter composition and graph/line painting. Large-desktop circuit-region p95 was 33ms (P01); verified mobile 4×-CPU graph scrolling had p95 33ms and 19/106 gaps>25ms (P06), while its corrected circuit sample was steadier. No valid phase had a >50ms top-main RunTask. Exclude the unsuccessful synthetic-touch attempt; exact filter/GPU/line/media attribution remains unresolved. Graph expansion had 48 Timeline commits and increased large-screen layout/paint work despite smooth desktop p95. Preserve animation/hit-testing and optimize demonstrated work. Cheap engine polls are not proof that the engine needs replacement.

After responsive contracts, consolidate duplicated visual/story renderers and content structures. Preserve source originals and live dependencies; no remaining import-unreachable components were found. Four currently unreferenced media/logo assets and overlapping historical scripts require provenance/tooling review, not automatic deletion. Every item above maps to file locations, evidence and limitations in the runtime report.

## Approved architecture and stages 1/2 — preceding implementation history

**Owner decision, 3 December 2026:** the **2560px composition candidate is approved**, including tapering type/spacing/line growth, an independently bounded 2240px media grid and 62ch reading width. The limit study in `.audit/2026-12-01/responsive-proposal/composition-limits/` is closed; 1920/2880 are comparison history.

Stage 1 implements canonical `--r-*` tokens, a stable 100% root, bounded frame/content rails and typography roles; the existing project title and selected cards are the first migrated section. Their line anchors measure CSS-positioned markers through the unchanged registry. Stroke widths consume responsive tokens; right-angle handoffs join the bounded rails to unmigrated neighbors without adding slowdown phases. Readable portrait reflow, uncropped 16:9 images and existing reveal/gallery/modal choreography remain.

Unmigrated rem sizes and graph/anchor scale reads explicitly use the former root formula as `--legacy-rem`, preserving their current layouts during staged adoption. No content/media source changes or shared visual component extraction are included. Accepted input/controller behavior, loader timing and Promo synchronization remain protected.

**Owner approval recorded 4 December 2026:** stage 1 production visuals are approved to proceed. Its build, focused checks and seven-width evidence remain in `.audit/2026-12-01/responsive-stage-1/`.

**Stage 2 — refinement implemented locally, visual approval pending:** the owner is broadly satisfied with 1100–1920px and requested further work elsewhere. Preserve that reference range and the approved 2560px architecture. Large Hero artwork now blends to full-viewport immersion, while bounded copy/rails remain. Compact density jointly controls typography, rail gaps, leading and media geometry; portrait Hero loses the forced height/empty band. Compact film is wider and its centered stage/scroll travel are shorter. Registered CSS lengths supply the cached JS progress budget. Original copy/media, Hero motion, title blades/stagger, Promo fractional curve/synchronization and player lifecycle remain; unrelated runtime source and base token declarations are unchanged.

Current comparisons at 3840×2160, 2560×1600, 1024×768, 768×1024 and 390×844, plus the preserved 1100/1440/1920 reference measurements, are in `.audit/2026-12-01/responsive-stage-2-refinement/`. The prior stage-two pass is comparison history. The production build and focused geometry/modal/source checks pass. Vimeo still restricts the capture connection; playback footage needs review on an allowed connection. This is not a production-host conclusion. No scrolling optimization, general audit, performance investigation or unrelated migration is included.

**4 December focused opening correction — local, visual approval pending:** rail transfers now occur within existing crossings rather than adding steps on vertical connectors. CSS names opening/content/legacy rail insets; six handoff markers carry incoming rails into the timeline, projects and collaboration crossings. Legacy content layouts and the controller remain unchanged. Hero display/intro/copy width grow together above 1920px, reaching a 180px headline at 3840 while preserving immersive art and bounded content. A permanent bottom blend removes the tabletop boundary independently of the scroll fade. The statement and media-sized film stage form one sequence, with height-derived centering/lead and a complete sticky budget; film dimensions, motion curves and player lifecycle remain intact.

Current nine-width sequences, conflicting anchor coordinates, before/after spacing and focused results: `.audit/2026-12-01/opening-corrections/evidence/`. The prior refinement is comparison history. One isolated production build passed with nine existing warnings. A final 1px right-coordinate rounding correction followed it; final source passed TypeScript and focused browser checks without a second production build. Final captures use that isolated development source. Vimeo's capture restriction remains visible. No profiling, general audit, unrelated migration, media/content changes or push.

**Owner acceptance and final spacing refinement, 4 December:** the latest four opening corrections are satisfactory. The final requested minor adjustment applies only below 1000 CSS px: more breathing room before TitleReveal, less film-to-timeline whitespace, using existing space-12 and a blend that reaches zero at 1000 and full compact rhythm at 768. Visible artwork/fade and film/text boundaries determine the balance. Existing proportions, rail X, crossings, title gap and all animation/controller code remain. The final production build passes with nine existing warnings and matches all final runtime sources, including the prior rounding fix. Affected captures and concise results: `.audit/2026-12-01/opening-spacing/evidence/`. The 1000/1024/1440 controls remain unchanged; no extensive testing or profiling was repeated.

**This preceding opening checkpoint is now owner-approved.** Stage 3 timeline/graph is authorized subject to the portrait proposal decision recorded above. Navigation, matrix, other dialogs, collaboration, press, circuit and footer remain future work. Preserve accepted proportions; no push is authorized.

**Fundamental problem:** typography, media, containers and section geometry scale independently and inconsistently, particularly below approximately **1200px** and above **2500px**. The fluid root scale, individual clamp lock points, unrestricted media growth, different container systems, portrait reflow and JS/SVG measurements do not maintain a coherent composition. Treating this as isolated mobile defects or a final font-size pass would preserve the underlying problem.

**Evidence is not approval:** audit captures record failures/tradeoffs. “No horizontal scrollbar” does not establish fit when overflow is hidden. Existing screenshot proportions are not an accepted target. **1440 × 900 CSS pixels is a design reference, not an immutable constraint.** Preserve identity and intentional hierarchy while allowing justified reference refinements.

Remaining work after this stage's review:

1. Extend the established type, readable minima, content measures, gutters, spacing and media sizing/reflow contracts to the remaining surfaces when authorized. Separate CSS viewport dimensions from physical resolution/DPR/OS scaling.
2. Define remaining layout modes/transitions for navigation, timeline/graph, matrix, press, other dialogs, collaboration, circuit and footer. Preserve the approved project and opening architecture. Mobile/portrait and ultrawide belong to the same system.
3. Define how layout/type/media changes notify anchor and graph measurements. Preserve line topology, slowdown, same-paint drawing and hit-testing. Address right-edge anchors/tunnels, clipped graph labels/controls, contact word breaks and narrow-hero clipping within that model.
4. Establish representative acceptance compositions and implement incrementally. Explain deliberate changes at 1440 × 900. Do not extract shared visual components before scaling/reflow contracts stabilize.

Acceptance:

- Type, media, containers and section geometry maintain intentional hierarchy across small, intermediate and very large CSS viewports; readable text is not sacrificed to fit layout.
- No unintended document-width excess, clipping, mid-word title breaks, unusable controls or accidental media crops. Deliberate carousel overflow remains contained/accessible.
- Section spacing follows coherent content/reflow rules. Title/line symmetry, graph measurement and hit-testing remain correct after fonts, media, resize and zoom settle.
- Preserve journey behavior/identity; review reference refinements. Old screenshots diagnose differences, not impose pixel identity.
- Reuse existing evidence while planning. For implementation, check affected boundaries near 1200/2500 plus the established viewport matrix as appropriate; limit detailed interactions to one desktop/mobile. Do not regenerate a full baseline without changed implementation to validate.

## After responsive contracts: shared components and content architecture

Extract dialog shell, section title, media/empty state, story renderer and corner glyph **after** the responsive system is established. Keep domain adapters/anchor-owning wrappers; avoid freezing old clamp formulas into shared APIs.

Move content types out of components, converge canonical project records, derive validated story manifests and move press records out of the carousel. Support legacy image tokens during migration; preserve optional project sections and story-backed tile gating.

Acceptance: minimal/rich entries render without component edits; optional sections leave no dead navigation dots; primitives implement settled responsive rules without changing scroll/anchor contracts.

## Interaction, lifecycle and accessibility correctness

Known release defects require focused behavior work, separate from cleanup and visual extraction:

- Stage 7B.2 focus entry/containment/restoration and native scrolling fixes are completed and owner-approved; broader semantics, screen-reader/device checks and graph keyboard navigation remain separate release work (arrows, Enter/Space lock, Escape; story activation parity).
- Menu/loader scroll ownership alongside reference-counted `useScrollLock`; preserve position on close/yield wheel input. Maintain the completed anchor-ownership contract through future route/reflow work.
- Reduced-motion counters and other remaining interaction policies, iframe autoplay policy and meaningful focus indication. Tape/brand/circuit decoration gating is complete; player visibility/lifecycle remains separate work.
- Stage 3B verifies caption routing/wipe geometry in focused dense and synthetic cases; the owner's real Windows scrollbar-drag feel remains unverified. Simulated wheel results cannot settle physical input quality.

Acceptance: focused desktop/mobile checks confirm keyboard/focus parity, locks, native dialog scrolling, stable page position, reduced-motion final states and no line lag/regression. Keep scope explicit if behavior changes must accompany responsive implementation.

## Content and release gates

- Resolve CONTENT_GUIDE factual conflicts with owner evidence. Replace matrix/press/Boyser placeholders; correct malformed achievement body metadata through an authorized content pass.
- Supply 21 missing referenced images and the CV. Preserve original inputs and provide deliberate fallbacks, alt text, captions and provenance. Check Netlify acceptance and email delivery at release.
- Record current circuit-art acceptance before further art direction; do not restore the rejected card composition.
- Align Netlify's Node 18 pin with the toolchain (sharp ≥20.9, Puppeteer ≥22.12); review SPA fallback for static routing/status codes. Deployment settings remain unchanged in cleanup.
- Repair harness assumptions before reuse: graph bands .2/.8 are stale versus runtime .25/.75; matrix `.pm-row` no longer exists. Parameterize URL/browser/output paths; fail missing targets. Preserve historical scripts/results until useful cases are consolidated.
- Finish OpenGraph/canonical metadata, no-JS/prerender visibility and intended-host playback checks. Loader HTML contains content but hides it before JS. Headless Vimeo 401s do not independently prove a production-host defect.
- Recover/document circuit-art generation. Keep source originals/live art until provenance is established.

Release acceptance: published assets/CTAs resolve, no exposed templates/unsupported claims, accurate route status codes, supported deployment runtime, meaningful keyboard/reduced-motion behavior, and a 90-second mobile skim communicates achievements, hardware depth, agency, future goal and contact.

## Deferred source notes

Unconfirmed collaboration candidates: Slovakiatech Expo, IPC, ICKK and Future Founder; Junior Akademia logo review. Archived “12 launches, 7 awards, press in X” copy is unverified placeholder text, not a factual claim.
