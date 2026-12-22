# Visual identity and design decisions

## Stage 9A.1 · Repository audit · 22 December 2026

The approved visual system remains unchanged. The style scan counted 1,288 application rules, 4,495 declarations and 27 keyframe definitions. Review D07–D10 individually. Preserve live selector branches, hover and reduced-motion behavior, generated syntax classes, Tailwind spacing and measured rail tokens. The existing archive and navbar overrides need computed-style comparisons before any simplification. Keep the 1px button lift distinct from status wrapping and locked selector contrast.

[Audit](.audit/2026-12-22/stage-9a1/evidence/REPORT.md) · [Findings](.audit/2026-12-22/stage-9a1/evidence/FINDINGS.md) · [Protected paths](.audit/2026-12-22/stage-9a1/evidence/PROTECTED.md) · [Batch plan](.audit/2026-12-22/stage-9a1/evidence/PLAN.md)

[Roadmap](ROADMAP.md) · 9A investigation and proposed cleanup batches → 9B engineering audit → 9C visual and UX audit → 9D corrections and consolidation → 9E regression verification → 10 content architecture and authoring workflows.

## Stage 8B.2 · Collaborate · 22 December 2026

**Stage 8B awaits final visual approval.** Use the [current views and measurements](HANDOVER.md). The earlier single-frame, table-like rows, gold corners and reserved photo column are superseded.

### Composition and breakpoints

- Preserve the existing navbar, single continuous left ProgressLine and shared contact footer. Keep the form open without an outer frame.
- **Desktop, 1360px and up.** Retain 45% invitation and 55% form after the existing gap. At 1360px “Community / organization” leaves about 14px of spare text space after padding, gap and chevron.
- **Narrow desktop, 1100px to below 1360px.** Start at 40/60 after the gap. Increase the invitation share linearly to 45% as the viewport approaches 1360px. Over this interval multiply the existing space-12 gap and space-8 inset beyond the content rail by a factor growing from one to two. At 1100px this leaves a 42px gap and a 334.52px square portrait in Edge. Keep the existing type tokens and portrait crop. The form retains at least 501px in the measured sweep.
- **Below 1100px.** Use a single centered grid track up to 42rem wide. The invitation and form share both edges. Inline start grows from 3rem to 4rem with 10cqw. Inline end grows from 1.25rem to 4rem with 15cqw minus 2rem. These insets reserve the left rail without switching at the field breakpoint.
- **Stacked invitation at least 26rem wide.** Keep the title and caption on the left and a square portrait in the right 40%.
- **Stacked invitation below 26rem.** Query the parent track to set the invitation grid. Split the space after the space-2 gap into 54% for the two-line heading and 46% for the 5∶6 portrait. Center the 16cqw heading vertically with gold “YOU.” on line two. Use the same small gap above the left-aligned caption, spanning both columns without a character-width cap. Keep the existing caption size and sentence break. The [comparisons](.audit/2026-12-22/stage-8b-mobile/evidence/index.html) show both sides of the container threshold.
- **Field pairing.** Retain pairs from 640px. Stack all three pairs below 640px. At 639px and 640px the Edge touch profiles measured 511.27px and 512px for the form. See [visual review](HANDOVER.md). Filip confirmed email delivery. Preserve submission behaviour during future visual changes.
- Apply the Hero gold gradient to **YOU.** including the period. Keep “OVER TO” white. The 700-weight heading scales to its container. On desktop the **temporary** homepage portrait uses a square frame capped at 450 responsive units, cover at 95% center, 1.09× scale from bottom center and a lower fade from 86%. Place the approved caption directly below, at most 39ch wide. Below 1100px use cover without extra scaling. The optional portrait focus variable belongs to the asset. Remove it for a centered replacement or adjust it after checking the new crop.
- Break the caption between the two sentences. Let each sentence wrap naturally on small screens.
- Name/Email, the selectors and the two Other inputs use a single viewport rule. A single Other always spans the row. The 36rem container query controls label tracking only. Keep LinkedIn and the resizable answers full width with counters beside the answer labels.

### Fields and menus

Use Rajdhani Regular (400) for entered text, selected values and options. Labels are uppercase at 600. Use subtle square hairlines, dark surfaces, muted white chevrons, neutral counters including the current count, and readable neutral validation. Focus brightens the border and turns the label white. Preserve the forced-colors outline. Keep filled and selected fields free of persistent gold.

Reuse the navbar disclosure opening and reverse fold, masks and stagger. Rows open over 440ms with 50ms stagger and close over 240ms with 20ms reverse stagger. Keep compact sentence case, normal tracking, fine separators and no indices or digit flicker in the list. At 1440px the rows measure 40px with 8px padding. Preserve coarse-pointer minimum targets. A 2px white left edge marks selection, a lighter surface marks hover and an inset outline shows keyboard position. Match the field's outer edges. Limit the list to available room and 50svh, opening above when less than 360px remains below and more room exists above.

### Feedback and action

An invalid editor gets a bright border and a 3px inset white left edge, without moving the editor. Keep empty-field explanations visually hidden, the summary visible and malformed email feedback beside the label. See [field rules](CONTENT_GUIDE.md).

Reuse BOOK A CALL proportions, type, white fill, letter flicker, transitions, focus outline and 1px hover/focus lift. Hide only the Submit Proposal arrow and its gap. The navbar keeps its arrow. Align the button right, full width below 1000px. The incomplete action stays muted and clickable. Sending and sent lock the controls. Preserve reduced-motion handling.

The flex row currently centers the button against its status message. Wrapping can shift its top edge while the right edge stays fixed. Disabled styling also dims both dropdowns during submission. These are [review findings](HANDOVER.md), separate from the shared hover motion.

## Timeline crossing · 21 December 2026

The timeline uses the ordinary 50px drift allowance. The graph can extend below the fold at the corner. This supersedes the earlier requirement to fit the full chart during the crossing.

[Verification](.audit/2026-12-21/timeline-line/review/REPORT.md) · [Visual comparison](.audit/2026-12-21/timeline-line/review/index.html)

## Homepage regression review · 21 December 2026

Measure responsive rails inside the scrollbar gutter. The Press strip ends at the fifth card and wraps on navigation. Preserve the 1400ms slide. Keep gradient lettering in layout with visibility hidden until its typewriter step. Portal sizing and motion stay unchanged.

[Findings and checks](.audit/2026-12-21/regressions/review/REPORT.md) · [Visual comparisons](.audit/2026-12-21/regressions/review/index.html)

## Stage 8A.2 / Owner-approved archive integrated at /projects

**20 December 2026.** The centred register and square matrix share tracks. Preserve equal outer spacing around the register, the 1.03x lift and the vertical content rail into the footer. The 3, 5, 6, 8, 9, 10 and 12 column layouts start at container widths of 0, 33, 50, 74, 108, 120 and 135rem. Keep 16:9 flagship and 3:2 smaller frames. Compact cards have two text rows and gallery controls only in the story.

The /test and /test/archive pages are retired. Only /test/motion and /test/consolidation remain as development tools. Earlier route and approval notes below are historical. No deployment.

[Integration report](.audit/2026-12-20/archive-production/review/REPORT.md) / [Visual comparison](.audit/2026-12-20/archive-production/review/comparison.json) / [Build](.audit/2026-12-20/archive-production/review/build.json)

## Shared photo viewer — Close button rotation · visual review pending

**18 December 2026.** The shared photo viewer now rotates the square and X together. The bordered square, background, keyboard focus outline and SVG turn together 90° on hover with --motion-turn. The transparent button keeps its 44 px hit area stationary. This supersedes glyph-only rotation in the shared photo viewer.

[Close-up comparisons](.audit/2026-12-18/photo-close-rotation/evidence/index.html) · [Verification](.audit/2026-12-18/photo-close-rotation/evidence/REPORT.md)

## Stage 8A.1 — Project Archive assessment · prior checkpoint

**18 December 2026. The owner approved Stage 7C.3. Stage 7 is complete.** This supersedes earlier pending approval and Stage 8 status notes. Keep the approved homepage, 2560 px composition, 2240 px media ceiling, 16∶9 project previews and shared motion timings. The archive assessment recommends a short featured row followed by an ordered standard grid. This remains a proposal for review.

[Assessment and direction](.audit/2026-12-18/stage-8a1/evidence/REPORT.md) · [Screenshot review](.audit/2026-12-18/stage-8a1/evidence/index.html)

## Stage 7C.3 — Production motion · owner-approved 18 December 2026

**17 December 2026.** Preferred supersedes Proposed. Reuse src/app/motion.css for settling, lift, edge, control, dim, gallery, word, scrim, zoom and turn timings. Keep local delays and staggers with the component. Use src/lib/layerExit.ts for the 300 ms story and 250 ms media exits. Keep the active layer mounted through exit. Reduced motion bypasses exits and removes delays. The story bar follows scroll immediately. Keep ProgressLine, timeline captions, loading, PromoVideo and automatic schedules independent. This supersedes earlier motion and test-route status notes.

[Implementation report](.audit/2026-12-17/stage-7c3/evidence/REPORT.md) · [Approved and measured values](.audit/2026-12-17/stage-7c3/evidence/PARAMETERS.md)

## Stage 7C.2 — Owner motion preference recorded

**17 December 2026.** The owner selected the [full 57-parameter configuration](.audit/2026-12-17/stage-7c2/evidence/PREFERRED.json) for all eight scenes. It opens as Preferred on /test. This supersedes the earlier open timing questions. Retain the 200 ms binary hold and leave/blur repeat, 400 ms partner dim, 1400 ms press slide, 800 ms manual footer fade and 300/250 ms story/media exits. [Comparison specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md). Production implementation is not authorized by this preference.

## Stage 7C.2 — Motion studio at /test

**17 December 2026.** On the normal development server, open /test for the motion comparison. This supersedes separate-server instructions for this checkout. The robotics sample remains at /test-samples/project-modal/index.html. Production retains its previous test page. Motion choices and media fixtures are unchanged and await owner review. [Preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Route verification](.audit/2026-12-17/stage-7c2-test/evidence/REPORT.md)

## Stage 7C.2 — Motion comparison prototype · owner review pending

**17 December 2026.** Stage 7C.1 assessment is owner-approved. This supersedes the earlier assessment-only status. The 7C.2 specification adds experimental 250–350 ms exits and live timing comparisons for owner evaluation only. Immediate dismissal and all approved site motion remain in force.

[Local preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Motion specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md)

## Stage 7C — Unified Motion System · owner review pending

**17 December 2026.** Stages 1–7B.4 remain owner-approved. Stage 7C assessment and proposal supersede earlier unstarted status. The proposed roles preserve duration differences between direct input, small state changes, surface movement, reading reveals and cinematic sequences. The existing split blades, typewriter, portal rings, caption path and overlay depth remain references. Proposed timing changes are pending owner review and are not active style rules.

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

## Accepted robotics design — final Stage 7B.3 interaction refinement

The current robotics design is owner-accepted. Final functional refinements are implemented only in the isolated ProjectModal prototype and await final Stage 7B.3 approval. Stages 1–7B.2 and all production components remain preserved.

The close-button investigation reproduces a moving-edge hover loop, not competing authored rotation declarations. PromoVideo’s original 90° / 300ms cubic-bezier(.23,1,.32,1) animation now rotates an internal visual face, with a stationary 44px hit target. Its original backgrounds, border, blur, glyph rotations and immediate close remain. No production PromoVideo change is made.

Fullscreen image transforms are uniform and bounded (1–8×), with wheel/pinch zoom, drag pan and gallery/reset/keyboard controls. Opening retains the approved fade/scale. The native CAD assembly now fills about 82% of canvas width versus 35%; projected bounds fit both dimensions, including exploded offsets. Soft fill plus the key improves dark face readability without changing model geometry/colors. Source code retains the existing four token colors and typography for C/C++/Arduino, Python and JSON.

No hero/header/shell/type/gallery/reveal/chapter/progress choreography is redesigned. Existing reference CSS snapshots are unchanged. [Current comparisons and recordings](.audit/2026-12-17/stage-7b3-final/evidence/index.html) · [Configuration contract](public/test-samples/project-modal/CONFIGURATION.md). Focused live Edge/DPR 1 checks only, with CDP touch emulation for pinch/pan; no physical touchscreen or cross-browser certification. No broad suite or production build, aesthetic redesign, component consolidation, global motion work, commit, push or deployment. Stop for final Stage 7B.3 approval.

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

## Current review — Stage 5B Press & Recognition

**10 December 2026:** Stage 5A is owner-approved. The task-start working tree, including manual owner adjustments, is authoritative; older pending-5A statements below are historical. Stage 5B adapts PressRecognitionTitle and Recognition only. Preserve all approved sections, shared responsive.css/ProgressLine/LineAnchor/registry/path configuration, portal/fade source, data and media. No Phase 2, content changes, awards/newspaper split, unrelated migration, commit, push or deployment.

Preserve continuous carousel framing, thin existing rules, dark stacked caption/title/16:9 media/source cards, square chevrons, hierarchy and animations. Desktop retains two primary frames plus a teaser near the 1440 reference. Frame width reads available canonical rails, caps at 56rem (824.31px card width at default root), and progressively becomes a main card/preview on mobile. Horizontal rules and carousel overflow continue to the viewport edge; vertical divisions and the measured Press exit follow complete cell boundaries. Do not apply project-grid/card rules.

Use the canonical section display: 95.04px/700/.96 at 1440, existing .05em tracking, color and reveal, and balanced PRESS & / RECOGNITION wrapping. Card titles floor at 22px, metadata at 12px; navigation targets floor at 44px while standard-desktop faces retain their original size. One canonical title gap compensates real glyph top/bottom/left insets and active stroke radius. Reserve belongs within the following gap; incoming crossing remains the collaboration-owned one-line budget. At 1440 the three clearances are 100.13/100.00/99.98px; at 390 they are 27.75/28.00/27.98px.

[Seven native before/after compositions and production evidence](.audit/2026-12-09/stage-5b/evidence/README.md). Requested 3840/2560/1920/1440/1100/768/390px visually inspected. 140/140 focused production checks, 4/4 emulated-touch checks and 11/11 source contracts pass. One final-source build passes with the same 12 warnings. Exactly two runtime files change; approved sections and all media remain byte-identical. Vimeo restricts capture playback; no footage or physical-device certification. Stop for owner visual approval.

## Active review — glyph-based collaboration spacing

**8 December 2026:** the collaboration identity, strip, typography and interactions are owner-accepted. Preserve exact title font size/weight/tracking/leading and word reveal. Keep one row where it fits, otherwise two unbroken groups TRUSTED BY / THE BEST.

One existing responsive optical gap now governs visible upper, adjacent and strip clearances. Compensate actual glyph top/bottom/right insets and half the active ProgressLine stroke; CSS line-box equality alone is insufficient. Trailing reserve is included in the gap. Lower crossing space mirrors one line's ink composition at all widths, without the prior compact/desktop blend or rendered title-height dependency. At 1440px the three clearances are 100.25/99.96/99.95px; the lower crossing is 262.81px. At 390px they are 26.83/27.08/27.06px; lower crossing is 88.91px.

This deliberately refines desktop spacing while retaining the accepted single-line title, typography, strip size and balanced mirrored composition. At 1440px visible title top moves about 8px up and strip about 9px down; the lower crossing mirrors the resulting one-line upper budget. Owner manual portal/fade source parameters remain exact, with both offsets from the strip unchanged. Entire responsive.css/ProgressLine and all strip/tape/interaction source remain byte-identical. Press changes only its existing incoming lead binding.

[Production comparisons and measurements](.audit/2026-12-08/stage-5a-final-spacing/evidence/README.md). Six production widths visually inspected, 42 focused source/layout assertions, 81-width transition sweep and a fixed-width extra-line check pass. One final-source build passes with 12 existing warnings. Font rasterization/whole-pixel anchor publication can differ by subpixels; production CSS minification yields up to 1/64px of protected portal dimension quantization versus development. Stop for visual approval; no push/deployment.

## Preserved geometry — responsive collaboration portal boundaries

**8 December 2026 owner follow-up:** the restored collaboration aesthetic is almost approved; refine only its two portal boundaries. Treat them as responsive decorations, retaining the original layered ellipse strokes/colors, shape, clipping paths and opening animation.

Use one scoped portal width and mirrored center-to-strip distances. Representative width/gap pairs: 1440px → 100/48px; 768px → 48/25.6px; 390px → 32/16px; 320px → 26.25/16px. Size scales continuously through the canonical gutter transitions, with a 4px minimum viewport clearance. Both centers match the canonical right rail and their associated ProgressLine terminal. Keep standard desktop size/spacing; do not move the title or strip.

The upper ring moves within the existing title reserve; the lower ring follows the same gap from the bottom strip edge. The Press entry ring now uses canonical content X rather than its old legacy inset; Press title layout keeps its original inset. Terminal anchor Y follows each ring center while all controller/path/14px fade behavior remains intact. No portal redesign, collaboration restyling, Press migration or Phase 2 work.

[Native before/after and naturally opened portal details](.audit/2026-12-08/stage-5a-portals/evidence/README.md). Visual approval pending; no push/deployment.

## Preserved composition — original collaboration aesthetic restored

**8 December 2026:** the owner visually rejects the first Stage 5A migration. Restore the pre-Stage-5A aesthetic; that original source and screenshots govern this section. The rejected numerical layout pass is not approval.

Preserve the continuous viewport-wide logo strip, original logo density/dimensions/relative hierarchy, 6:5 tiles and unpadded contain image boxes. Restore original thin bright white tape rules, slash/code/label type, contrast, gaps and vertical thickness. No content-grid width cap/gutter, logo-slot padding, added strip trail or project-card sizing belongs here. Background/strip breadth is a deliberate section-specific composition.

Keep the original title display formula, requested weight 900, .92 line height, letter spacing, standard-desktop X/Y, viewport-height lead/trail and 30px reserve below. The 1100/1440/1920px title boxes match the original. The title still naturally fits one row at tablet and wraps at narrow mobile; no forced tablet grouping. Retain the original detail sizing/compatibility units for fidelity rather than forcing canonical body/label minima onto decoration. Uniform canonical style migration of this surface is not complete.

Preserve the original hover peer dimming, gradient, caption, nine-path arrow and its entrance/timing, logo opacity, 40px/s rail drift, 15px/s tape drift, 600ms wheel dwell/inertia and modal architecture. On touch, only a small existing open glyph persists on story tiles, without permanent glass backgrounds/captions. Direct horizontal browsing retains pan-y for native page gestures. Plain logos remain noninteractive.

Canonical content ProgressLine coordinates remain on all collaboration title anchors and tunnel. Necessary Press incoming bindings stay unchanged through its existing crossing. Above 1920px the title follows the bounded right rail using the original optical gap; the full-width strip and original 230px desktop tile cap remain. Narrow title receives a 20px left clearance without changing its glyph size. These minimal adaptations preserve the original visual system.

Current native original/rejected/restored comparisons: [.audit/2026-12-08/stage-5a-fidelity/evidence/README.md](.audit/2026-12-08/stage-5a-fidelity/evidence/README.md). Seven final production widths inspected, one final-source build passes with 12 existing warnings. Visual approval pending; no push/deployment.

## Prior review — Stage 4A homepage showcase, 8 December 2026

**Stages 1–3B and Stage 4A square outer cards/grid/responsive behavior are owner-approved.** The current follow-up requires fixed 16:9 featured photos inside 1:1 bordered tiles. Preserve the archive's direction B interior. Stage 4B remains unauthorized.

Use three provisional featured projects followed by “ALL PROJECTS” in a square-led collection. Preserve the 2560px composition/2240px media limits, content rails, section title and grid gaps. The one/two-column grid still uses an 18.75rem preferred card minimum and a two-column cap. At base font size two cards fit at 632px of tablet grid width (about 728px viewport). At 727/728px widths are 631/300px; at 959/960px they are 415.5/304.84px. The remaining 960px width step belongs to protected canonical gutters/rails, not a new grid breakpoint.

The complete bordered tile is 1:1 and the featured gallery frame is always 16:9. Featured photos fill that frame with proportion-preserving `cover` crops; never stretch them or use `contain` letterboxing. The caption row takes remaining square-card space. A square spacer spans the five content rows; no fixed-height clipping or hidden text establishes fit. Homepage-only copy remains in `HOMEPAGE_PROJECT_COPY`; full original titles/blurbs remain in modals and the matrix.

At 1440×900 all four cards measure 496×496px with 494×277.875px gallery frames. At 390px the outer tiles are 322×322px and media 320×180px. At 320px all four now fit 252×252px, with 250×140.625px gallery frames. The previous narrow extra-height exception is superseded for current default content. Larger accessibility font settings and future longer content must remain readable rather than clipped.

At card content widths up to 400px, container queries coordinate padding (4.5–10px), metadata/tags (10–12px), titles (18–24px) and body (14px/1.25). Wider typography/padding remain unchanged. Preserve existing controls and hit areas, border/glow/reveal, crossfade and modal interactions. Tag hover transitions animate only color and border-color; font/padding transitions must not create temporary wrapping during resize. Current evidence: `.audit/2026-12-08/stage-4a-media/evidence/`.

The archive keeps its approved outer size/border and grid placement. Restore the neutral top bar with exactly “[04] · 2016–2026”. Below it a dominant 5×5 mosaic supports a single-line “ALL PROJECTS” heading and secondary “VIEW PROJECT ARCHIVE” invitation. The heading has a content-width fit cap and nowrap; no clipping establishes fit. This remains a distinct archive gateway, not an ordinary project story card. One native `/projects` anchor is the complete card; no separate button.

Pair the navigation line with the collaboration-tab open glyph verbatim: nine paths, .75 stroke, rounded caps/joins. Its inline slot reserves space while the existing entrance starts at opacity 0 and `translate(-6px,6px) scale(.25)` from bottom-left; hover/focus reveal to identity with .28s opacity ease-out and .45s transform `cubic-bezier(.2,.8,.2,1)`. Reduced motion removes transform animation. Preserve the card lift and reveal/focus outline. The obsolete archive intrinsic minimum is removed so its existing interior fits the square at 320px too.

No orange treatment belongs to this archive version. The top bar uses shared neutral metadata colors; the invitation clips the established light-gold stops `#FEF3C7 → #FDE047 → #FFD60A`, omitting the amber/orange stops. The heading remains white and the reused arrow keeps its existing white stroke. Other sections and featured-card accent styling stay unchanged.

The 5×5 collage uses 25 square-cropped cells from the same six-source pool; no new project claims. One lazy responsive WebP loads: 800×800 at 119,636 bytes or 1600×1600 at 306,564 bytes. The image occupies the card beneath the top bar; square cell crops preserve source proportions without the preceding portrait-shaped cells. All previous derivatives and original photos remain intact. Current archive-interior evidence: `.audit/2026-12-08/stage-4a-archive-b/evidence/`; approved outer-card evidence: `.audit/2026-12-08/stage-4a-square/evidence/`.

## Current focused responsive review — 7 December 2026

The latest year-local caption distribution, locality, latency corrections, caches and animations are now owner-accepted. Preserve them without further optimization; older pending-caption statements below describe preceding checkpoints.

The current local changes await owner approval: keep “LOOKS LIKE? WATCH THIS.” on one line, scale both smaller statement rows coherently within the existing content width and preserve the desktop composition, gold/white roles and three reveal groups. The forced portrait invitation row is superseded. The help tooltip now uses its full controls row as its containing block, an independent width up to 26rem and 14px/1.5 readable wrapping. Preserve the info face, 44px minimum hit area, pulse, toggle and auto-hide behavior.

Portrait ProgressLine sweeps normalize input distance to the viewport long axis. Repair an infeasible sweep budget using both horizontal and drop phase lengths; sample portrait input in 2px steps so short ramps are not skipped. Landscape keeps 12px and its valid mappings; accepted gesture classification, damping, glides and synchronization remain unchanged. This is a geometry/progression correction, not a new controller. Production visual/geometry comparisons and final live input checks: `.audit/2026-12-07/responsive-fixes/evidence/`. No other responsive migration is included.

## Current review — Stage 3B captions on the preserved graph architectures

**5 December 2026:** stages 1/2 remain approved. Stage 3 requires owner visual approval. Current refinement is integrated locally with the actual ProgressLine; compact A and the viewport-fitted standalone portrait graph are superseded design studies. Evidence: .audit/2026-12-05/timeline-vertical-refinement/evidence/.

Use one upward graph for narrow screens below 768px and portrait below 1100px. Keep the successful horizontal desktop/wider-landscape graph. Chronology runs from 2016 at bottom-left to the latest year at the top; impact levels 0–6 run horizontally. Preserve the original polyline, impact palette/gradients, dot/caption paint and story interactions. Do not add a second graph or year-button dashboard.

The portrait graph is intentionally taller than a viewport. Default year height is 140 CSS px; selection expands a year based on its original achievement count without compressing its neighbors. The default 1632px plot grows to 2098px for 2019 (eight achievements), 2290px for 2021 (eleven). Each year label is 16px/700 and centered vertically in its region. Numeric month labels 01–12 are 12px/500 in a separate left-side column, with faint month rules below stronger year boundaries and impact axes. Direct tap/click/keyboard selection toggles the same year region; existing focused story dots open AchievementModal. The original filter/info controls remain; no new control surface is added.

ProgressLine enters from the approved opening rail, crosses right-to-left above TimelineTitle, enters the graph on that measured left rail and crosses to the canonical content right rail. It descends outside the graph and meets the project entry on the same rail. At 3840px, the 2560px composition spans x=640–3200, while the actual outgoing rail is x=3048.381. Necessary downstream coordinate bindings changed; project/card composition and all other section visuals retain their accepted source. Crossings, portals and controller are preserved.

**7 December owner acceptance:** preserve the current caption appearance, typography, impact paint, single-progress reveal/hover animation and 44px info control. The detached list remains removed. Every caption and every connector must stay within its corresponding expanded year region, including the full .9–1.14 pinned hover envelope. The previous whole-plot placement policy is superseded.

Use all directions/entry sides and multi-bend orthogonal routes with joint backtracking and hard collision rejection. Prioritize existing local whitespace. Expand the corresponding year when source clearance or complete packing requires it; never cross unrelated years or accept missing/detached labels. A geometry-based boundary-cluster reserve avoids a second expansion for an already evident source-clearance bottleneck. Successful dimensions and valid exact-input layouts are cached; content, geometry, font metrics and filter changes invalidate them. Preserve normal-flow registry synchronization and both accepted graph orientations.

Accepted evidence: .audit/2026-12-07/timeline-locality/evidence/. All 112 primary captions remain connected/local with zero reported collisions across 16 scenes. Only narrow 390px/2017 needs 251px additional year height; all other primary scenes retain their starting dimensions. Selection feedback is 2.9–39.9ms; the existing expansion/reveal is intentionally preserved. The owner now accepts the locality, distribution and latency corrections as well as the earlier styling.

## Identity and composition

Dark, calm, engineered. Evidence and numbers carry the portfolio; technical structure is visible through indices, hairlines, cages, tapes and the continuous journey line. Preserve this identity during consolidation and future responsive work.

**1440 × 900 CSS pixels is a composition reference, not an immutable constraint.** The owner approved the **2560px composition candidate** on 3 December 2026 and subsequently approved stage 1 production visuals. Stage 2, including its final compact spacing refinement, is owner-approved. Stage 3 remains unapproved; the owner requested a simpler single upward portrait graph proposal. Other sections retain their earlier layout through explicit compatibility units. Shared visual extraction remains deferred.

## Approved responsive architecture — stage 1

`src/app/responsive.css` owns the canonical `--r-*` tokens. At the default 16px root, `V` is CSS viewport width, `C=min(V,2560)`, `D=max(V−1920,0)`, `T=min(V,1920)/1440 + .32D/(D+1440)`, and `S=clamp(.875,T,1.653333)`. The root is stable at `100%`; browser zoom and the user's base font preference remain available.

- The centered composition caps at **160rem (2560px)**; media grids independently cap at **140rem (2240px)** and reading text at **62ch**. Backgrounds remain full width. The opening sequence and approved project section use this frame.
- Desktop local rail `R=min(C/14.4,100S)`; content inset `I=max(R+100S,(C−2240)/2)`. Titles/cards share `I`; the crossing-to-title gap equals `I−R`. CSS positions the actual anchor markers; JavaScript reads them through the existing registry, without recreating the formulas.
- Rhythm is `4S × {2,3,4,6,8,12,16,24}` px. Lead `144S`, title trail/grid gap `48S`, section trail `96S`. Height follows content rather than viewport height.
- Type at 1440: section **95.04px / 700**, project title **24px / 700**, body **18px / 400**, labels **12px / 600**. Body/labels floor at **16/12px**; card titles at **22px**. The section display uses `95.04T` with a 48px floor, allowing narrow desktop headings to fit independently of the rhythm floor. Body line height stays 1.6; display .96. All existing copy is retained.
- Below **960px**, the rail/title gap/right gutter remain **32/32/32px**. Stage 4A refines card reflow to one/two columns based on actual grid width with a preferred 300px card minimum; it no longer forces one column throughout this range. Below **640px**, rails/title gap/right gutter become **20/28/20px** and the title groups into “THE PROJECTS / THAT WON / WORLD CUPS”. The 390px card remains 322px wide and is now 322px tall. Stage 4A replaces the fixed 16:9 media panel with a flexible allocation inside the square tile; photographs remain uncropped `contain` on black. Existing crossfade, gallery controls, modal opening and hover/reveal timing remain.
- Active line thickness is `clamp(3,4S,6.614)` CSS px; baseline is half. Radius tokens follow the same scale; no new bloom is added to the core line. Portals retain their existing **14px** screen-space dissolve. Hairlines stay 1px. Temporary rail handoffs at the migrated section's two boundaries use right-angle routes in reserved whitespace, with matching path lengths and no new anchor sequence, portal or slowdown phase.

`--legacy-rem` is a temporary, registered length reproducing the former 11–22px fluid root. Unmigrated literal/rem-template sizes and old viewport anchors explicitly read it; opening/project/timeline styles never do. Navigation, matrix, other dialogs, circuit and footer are still unmigrated; collaboration retains its original visual sizing with canonical anchor bindings as recorded above. Remove each consumer only when that surface is deliberately migrated. Stage 1 evidence: `.audit/2026-12-01/responsive-stage-1/`.

## Opening sequence — owner-approved stage 2

**4 December owner acceptance:** the preceding continuity/composition corrections in `.audit/2026-12-01/opening-corrections/evidence/` are satisfactory. The final compact spacing refinement is in `.audit/2026-12-01/opening-spacing/evidence/`. The 2560px composition, independent 2240px media grid and 62ch reading measure remain distinct contracts; the cinematic Hero background fills the viewport.

- **Final spacing below 1000px:** `B=clamp(0,(1000−V)/232,1)` adds `B×space-12` before the complete TitleReveal section and blends TimelineTitle lead from its existing `clamp(140px,26vh,300px)` toward space-12. At the compact scale the added breathing room is 42px; film-bottom → timeline-content distance falls from about 294→116px at 390 and 366→141px at 768. The permanent/scroll artwork fade is evaluated visually as part of the upper boundary, so the two sides are optically balanced rather than assigned identical padding. Preserve rail X, crossing topology and crossing-to-title distance; vertical coordinates follow normal layout. The blend reaches zero at 1000px, leaving all layouts at and above that threshold unchanged.

- **Rail continuity:** opening, content-grid and legacy rails have named CSS viewport-inset tokens in `responsive.css`. Their coordinates intentionally differ during staged migration. Carry the incoming opening rail through the timeline's right entry and into its existing right-to-left crossing; carry the canonical content right rail through the graph exit and project entry/crossing; carry the project left rail into the collaboration crossing. Change rail families only on those intentional horizontal runs. Straight connectors no longer add horizontal steps. Legacy content, title insets, graph geometry, crossing IDs, portals, path mapping and controller behavior stay intact. Round legacy final X coordinates, including the right side, rather than rounding their insets first.
- **Cinematic Hero type:** above 1920px, `Q=clamp(0,(V−1920)/1920,1)` coordinates display size `89.6S + 44.15Q`, intro `22S + 4Q`, and copy-width allowance `760S + 280Q` CSS px at the default root. At 3840px the display is 180px and intro about 37.4px. At 3440px the display is about 169.1px. These roles remain inside the bounded frame and reading measure, clear of the portrait. The successful Hero type, copy/art geometry and immersion through 1920px remain unchanged.
- **Statement → film sequence:** retain the statement's content-driven layout and reveal. For every opening mode, film stage height is `H=min(viewport height, media height + 2×64S)`, centered sticky offset `T=(viewport height−H)/2`. Lead `L=T+50vh` compensates for that centering so growth begins on approach. Existing travel `D` remains 110vh, blended toward the existing compact `clamp(18rem,55svh,36rem)`. Section height is `T+H+max(0,D−L)+48S`, reserving the sticky offset through growth completion. Film width, 16:9 viewport, cubic scale, rise, opacity and player synchronization are unchanged. At the matched join view, statement-to-film space falls from 349→169px at 1100, 166→100px at 768 and 147→98px at 390. This deliberately refines film spacing at the 1440 reference too (361→221px), without changing the Hero or statement composition.
- **Tabletop boundary:** a permanent 9%-high bottom blend, bounded to 48–144px, ends in the next section's background. It spans the immersive artwork and remains independent of the existing 30% scroll-driven fade. Original layers, hands, portrait, parallax, zoom and fade timing are preserved. Reduced-motion captures verify the boundary without the scroll fade.
- **Evidence/limits:** the accepted correction folder retains the nine-width sequences. Final spacing captures at 390/768/960 and threshold/desktop measurements at 999/1000/1024/1440 are in the spacing folder. Its final production build passes with nine existing warnings and matches every runtime source, resolving the earlier build/rounding boundary. No extensive regression suite or profiling was repeated for this minor change. Vimeo restricts this capture connection; footage is not substituted. Final spacing is ready for owner review; no push.

The compact density factor still blends opening rails, type and rhythm from 1100 to 768px. Portrait Hero retains normal-flow copy/art without a viewport-height floor. TitleReveal keeps its three animation groups and content-width emphasis fit; the latest focused correction keeps the complete invitation on one line. Hero parallax multipliers/zoom/fade, title threshold/blades/stagger and Promo fractional transform/same-paint activity/player lifecycle remain unchanged. Other surfaces retain legacy compatibility; site-wide migration is incomplete.

Current order remains Hero → TitleReveal → PromoVideo → TimelineTitle/graph → ProjectTitle/projects → CollaborationTitle/rail → PressRecognitionTitle/press → circuit → ContactTitle/footer. Projects-before-graph was tried and reverted; navigation gives projects skim access. GitHub was intentionally removed from contact links. Current circuit artwork is live, with final acceptance unrecorded.

## Line and structural language

- One continuous journey, top to bottom. Only designed portals interrupt it: 14px dissolve, no visible rounded cap, sockets or ornaments. Horizontal crossings alternate sides.
- Imperative same-paint drawing and horizontal-run slowdown are part of the experience. Never introduce scroll-snap.
- Gap symmetry connects crossings and titles: vertical line-to-title gap relates to horizontal title-to-spine inset.
- Bounded rhythm: compact lead-in, content, smaller trailing space. Tall screens may show the next section; sections need not fill a viewport.
- Indices, expanding graph years, impact dots, slash/binary tapes, typewriters, bracket/arrow glyphs, footer cages and `//` story subheadings form the signature vocabulary.
- Only story-backed graph dots/collaboration tiles advertise interaction. Empty entries should not look clickable.

## Color and typography

| Role | Intent / current values |
|---|---|
| Background | Black section surfaces (`#000`, `#050505`); global `#0b0b0d` and some card/chrome treatments remain differences. Do not silently recolor in cleanup. |
| Text | White opacity ladder: 1 / .9 / .75 / .6 / .5 / .32. |
| Hairlines | 1px rules, generally white at .08–.15 opacity; this range is intentional. |
| Gold | `linear-gradient(135deg,#FEF3C7 0%,#FDE047 25%,#FFD60A 50%,#F59E0B 75%,#B45309 100%)`; solid amber `#F59E0B` / `rgba(255,214,10,…)`. |
| Impact | Graph/achievement semantic color scale from `graphData.ts`; retain impact-colored glass captions. |

Gold marks earned achievements, invitations and current position: `EVERY WIN.`, `READY`, collaboration/CV accents, active nav index and locked graph year. Pure web-yellow `rgb(255,215,0)` is not intended gold; an existing graph use remains future visual debt.

Rajdhani 400/600/700 is loaded, with monospace fallback. Labels are uppercase/tracked; body text uses sentence case, generally 1.6–1.75 line height. Georgia quote glyphs and requested 800/900 weights are existing exceptions to reconcile explicitly. Establish readable type roles in the responsive phase rather than retaining tiny text because the old root scale produces it.

| Element | Existing relationship at 1440px |
|---|---|
| Legacy unit | Former root formula retained only as `--legacy-rem`; actual root is now stable at 100%. |
| Hero title / subtitle | 5.6rem (~89.6px) / 1.375rem (~22px); intentionally quieter over the portrait. |
| TitleReveal | Dramatic ~79.5 / 159 / 79.5px three-line hierarchy; intentionally differs from section titles. |
| Unmigrated section titles | `0.785 × clamp(64px,8.4cqi,160px)` ≈95px; project title uses the approved tokens above. |
| Content gutter | `clamp(2rem,8.5vw,6.25rem)` ≈100px. |
| Spine inset mirror | `clamp(18px,min(6.944vw,6.25rem),160px)`. |

Mixed rem, cqi, vw, fixed-pixel, viewport-height and JS measurements do **not** form a coherent responsive system. Per-element lock points and height-coupled page type caused previous failures; these lessons do not justify freezing the current formula. Coordinate type, readable line length, media aspect/crop, container bounds, reflow and anchor-bearing geometry in the next phase.

Navigation switches at 1000px based on content fit. Graph controls use 1100px and the selected homepage projects reflow at 960px. The archive uses the container widths recorded above.

## Motion, dialogs and interaction contracts

- Calm ease-out: `cubic-bezier(.16,1,.3,1)`, generally .3–.6s. Graph caption duration is length-driven; do not normalize blindly. Reveals commonly use opacity plus 40px rise. No perpetual bouncing.
- Scroll drives titles, graph focus and the line. Ambient tape/gallery motion should pause appropriately and respect reduced motion. Current rail/counter/autoplay exceptions are known defects, not approved exemptions.
- Preserve the owner-approved desktop square envelope, bounded by `min(90vmin,900px)` with the existing narrower-desktop cap, and the separate near-full-screen compact portrait composition. Preserve current interiors, centered story column and single-row sticky context/chapter/close header. Component consolidation remains deferred.
- Preserve Stage 7B.2 dialog behavior: Escape closes, arrows navigate/scroll, Tab stays inside, focus enters and returns to the opener, and background scrolling yields through the shared lock. Prior focused interaction evidence remains; the final composition check does not repeat accessibility certification.
- Use visible keyboard-only focus (`:focus-visible`), such as the thin white outline or equivalent expansion/glow. Removing default rectangles does not authorize invisible focus.
- Group-hover dimming, small lifts and corner glyphs preserve layout. Graph caption hover scales (1.14/.9) and dot growth are intentional exceptions to generic small-hover guidance.

Copy/media rules and provisional facts are in [CONTENT_GUIDE.md](CONTENT_GUIDE.md). Missing media should eventually produce deliberate empty states; that contract is not universally implemented. No visual/responsive fixes belong to repository cleanup.
