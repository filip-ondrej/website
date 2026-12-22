# Filip Ondrej portfolio

## Stage 9A.1 · Repository audit · 22 December 2026

Start with [the handover](HANDOVER.md). The audit reached every application source module through production or development entries. Keep all 20 direct dependencies. Project TypeScript passed and repository ESLint reported 16 warnings without errors. The last isolated build predates two source edits. The existing local `out/` contains a retired test page and lacks Collaborate and its form definition, so `npm start` cannot verify the current site from that directory. Use an isolated build for future release checks. Older matrix and /test instructions below are historical.

[Audit](.audit/2026-12-22/stage-9a1/evidence/REPORT.md) · [Findings](.audit/2026-12-22/stage-9a1/evidence/FINDINGS.md) · [Protected paths](.audit/2026-12-22/stage-9a1/evidence/PROTECTED.md) · [Batch plan](.audit/2026-12-22/stage-9a1/evidence/PLAN.md)

[Roadmap](ROADMAP.md) · 9A investigation and proposed cleanup batches → 9B engineering audit → 9C visual and UX audit → 9D corrections and consolidation → 9E regression verification → 10 content architecture and authoring workflows.

## Stage 8B.2 · Collaborate · 22 December 2026

**Stage 8B awaits final visual approval.** Start with [HANDOVER.md](HANDOVER.md) for the current screenshots, measurements, implementation and known issues. The portrait is temporary. Filip successfully tested email delivery.

Run `npm run dev` and open `/collaborate` directly or from the shared navigation or footer. The page uses the existing layout, one continuous left ProgressLine and the shared contact footer. [Style decisions](STYLE_GUIDE.md) and [approved copy, fields and options](CONTENT_GUIDE.md) describe the current design.

### Checking the form locally

Resize from 320px up to 3840px and back with both Other inputs showing. The invitation and form share a row from 1100px. The split goes from 40/60 at 1100px to the original 45/55 at 1360px. The gap grows with it. Below 1100px the invitation and form share a track capped at 42rem. When it measures less than 26rem, check the two-line title and portrait in a 54/46 split above a full-width, left-aligned caption. With a 16px root, compare 511/512px without a scrollbar and 526/527px with a 15px gutter. At and above 26rem the caption stays beside the square portrait. Only below 640px do Name/Email, the selectors and the two Other inputs stack. Each pair should change once each way. A single Other spans the form. The caption starts its second sentence on a new line at every width.

[Current native captures](.audit/2026-12-22/stage-8b-mobile/evidence/index.html) · [Measured transitions](.audit/2026-12-22/stage-8b-mobile/evidence/sweep.json) · [Per-pixel measurements](.audit/2026-12-22/stage-8b-mobile/evidence/sweep.csv)

1. Tab through the controls. Blank required fields show an inset edge after blur or a failed attempt. Click the muted Submit Proposal button to check the single summary, focus on the first invalid control and absence of a POST. Fix each value to clear its highlight. LinkedIn can stay blank.
2. Select a role to enable the dependent menu. At 1100px, check “Community / organization” and then choose Engineer / maker to check “Build something together”. Each should fit on one line. Try both Other options, enter custom values and switch roles. The form clears dependent answers. Check the counters and keyboard controls described in [HANDOVER.md](HANDOVER.md).
3. The browser sends a valid proposal by AJAX. Local Next and static preview servers do not process Netlify Forms. Keep test data local. A failed request preserves answers and allows retry. The local build writes `out/collaborate.html` and `out/__forms.html`.

All 14 wider Edge views matched their baseline PNGs exactly. The mobile checks include 23 Edge comparisons and ten Firefox views. TypeScript and route lint passed. Final visual approval and the permanent portrait are pending.

### Netlify Forms

**Filip successfully tested email delivery.** Leave the current configuration intact. These setup notes are for a new environment or an authorized configuration change. Local verification intercepted requests without sending mail.

1. Enable form detection for the project before a separately authorized deployment. Netlify publishes `out/`. After that deployment, confirm that **collaborate** appears in Forms and has honeypot protection. See [form detection](https://docs.netlify.com/manage/forms/setup/) and [spam filters](https://docs.netlify.com/manage/forms/spam-filters/).
2. In **Forms → Submission notifications**, add an email notification for new submissions, choose **collaborate**, enter the intended recipient and save. Complete recipient confirmation if requested. Use a verified team member if the account restricts recipients. The website contains no notification recipient. See [email notifications](https://docs.netlify.com/manage/forms/notifications/).
3. After release authorization, use a controlled sender to submit a real proposal with both Other fields. Confirm one verified record with the expected values, the success feedback, inbox receipt and the actual Reply-To header. Check the spam list if necessary. The sender's `name="email"` supplies Reply-To. An HTTP success alone cannot establish inbox delivery.

Keep [public/__forms.html](public/__forms.html) and [ProposalForm.tsx](src/app/collaborate/ProposalForm.tsx) synchronized. The hidden static definition declares `data-netlify="true"` and `netlify-honeypot="bot-field"`. The client posts URL-encoded fields to `/__forms.html` with `form-name=collaborate` and a blank `bot-field`. The client rejects non-OK responses, the definition page and Next fallback HTML even on HTTP 200. Avoid a redirect to a Next success page under this check. Check Netlify for duplicates before retrying an ambiguous 20-second timeout.

### Independent review

Update `scripts/review-package.json` and the original evidence. Run `npm run review:export` followed by `npm run review:verify` from the frontend root. Open [the generated handover](REVIEW/LATEST.md) and use `REVIEW/REVIEW_UPLOAD.zip` for independent ChatGPT review. The generated package is separate from the published site.

## Timeline crossing · 21 December 2026

The ProgressLine stays visible across the graph and continues down the right rail as the chart comes into view.

[Verification](.audit/2026-12-21/timeline-line/review/REPORT.md) · [Visual comparison](.audit/2026-12-21/timeline-line/review/index.html)

## Homepage regression review · 21 December 2026

On the homepage, compare the film exit, both collaboration rings and the Press exit with a classic scrollbar. Opening a project or Press overlay must preserve page position. The last Press card stands alone. Next returns to the first card. Both gold title runs follow the cursor.

[Findings and checks](.audit/2026-12-21/regressions/review/REPORT.md) · [Visual comparisons](.audit/2026-12-21/regressions/review/index.html)

## Stage 8A.2 / Owner-approved archive integrated at /projects

**20 December 2026.** Run npm run dev and open /projects, or select All Projects on the homepage. The site name returns home and Projects returns to the homepage showcase. The matrix, packing, short titles and archive rail configuration live in src/app/projects.

The /test and /test/archive pages are retired. Only /test/motion and /test/consolidation remain as development tools. Earlier route and approval notes below are historical. No deployment.

[Integration report](.audit/2026-12-20/archive-production/review/REPORT.md) / [Visual comparison](.audit/2026-12-20/archive-production/review/comparison.json) / [Build](.audit/2026-12-20/archive-production/review/build.json)

## Shared photo viewer — Close button rotation · visual review pending

**18 December 2026.** The shared photo viewer now rotates the square and X together. On the development server, open /projects, select the Sydney photo, enlarge it and hover over the top-right close button. The button closes the photo and returns to the story.

[Close-up comparisons](.audit/2026-12-18/photo-close-rotation/evidence/index.html) · [Verification](.audit/2026-12-18/photo-close-rotation/evidence/REPORT.md)

## Stage 8A.1 — Project Archive assessment · prior checkpoint

**18 December 2026. The owner approved Stage 7C.3. Stage 7 is complete.** This supersedes earlier pending approval and Stage 8 status notes. Run `npm run dev` and open `/projects` to inspect the existing archive. Its 17 entries include 13 placeholders. The review contains the five-width assessment and an offline screenshot viewer. No site or content changes were made.

[Assessment and direction](.audit/2026-12-18/stage-8a1/evidence/REPORT.md) · [Screenshot review](.audit/2026-12-18/stage-8a1/evidence/index.html)

## Stage 7C.3 — Production motion · owner-approved 18 December 2026

**17 December 2026.** Use npm run dev for the homepage, /projects and the development motion studio at /test/motion. Preferred is the production selection. Original and Proposed remain frozen comparisons. /test/motion and /test/consolidation use page.dev.tsx and are absent from static production output. The studio needs the local Stage 7C.2 review assets. The standalone comparison is retained in the historical Stage 7C.2 evidence. This supersedes earlier motion and test-route status notes.

[Implementation report](.audit/2026-12-17/stage-7c3/evidence/REPORT.md) · [Approved and measured values](.audit/2026-12-17/stage-7c3/evidence/PARAMETERS.md)

## Stage 7C.2 — Owner motion preference recorded

**17 December 2026.** The owner selected the [full 57-parameter configuration](.audit/2026-12-17/stage-7c2/evidence/PREFERRED.json) for all eight scenes. It opens as Preferred on /test. This supersedes the earlier open timing questions. Retain the 200 ms binary hold and leave/blur repeat, 400 ms partner dim, 1400 ms press slide, 800 ms manual footer fade and 300/250 ms story/media exits. [Comparison specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md). Production implementation is not authorized by this preference.

## Stage 7C.2 — Motion studio at /test

**17 December 2026.** On the normal development server, open /test for the motion comparison. This supersedes separate-server instructions for this checkout. The robotics sample remains at /test-samples/project-modal/index.html. Production retains its previous test page. Motion choices and media fixtures are unchanged and await owner review. [Preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Route verification](.audit/2026-12-17/stage-7c2-test/evidence/REPORT.md)

## Stage 7C.2 — Motion comparison prototype · owner review pending

**17 December 2026.** Stage 7C.1 assessment is owner-approved. This supersedes the earlier assessment-only status. Run node .audit/2026-12-17/stage-7c2/evidence/serve.cjs from frontend and open localhost port 4722. The standalone preview has no site route or production dependency. The ZIP also runs after extraction with Node alone.

[Local preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Motion specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md)

## Stage 7C — Unified Motion System · owner review pending

**17 December 2026.** Stages 1–7B.4 remain owner-approved. Stage 7C assessment and proposal supersede earlier unstarted status. The Stage 7C review includes an offline viewer with six current-site recordings, an implementation inventory and a proposed motion specification. All 263 compared runtime, public, script and configuration inputs match task start. The press recording demonstrates carousel movement only. No runtime edits or deployment.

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

## Final Stage 7B.3 prototype review

The current robotics design is owner-accepted. Final functional refinements are implemented only in the isolated ProjectModal prototype and await final Stage 7B.3 approval. Stages 1–7B.2 and all production components remain preserved.

Preview: **http://localhost:3000/test**. Data-only examples: minimal: http://localhost:3000/test?configuration=minimal, medium with C/Python: http://localhost:3000/test?configuration=medium, comprehensive: http://localhost:3000/test?configuration=comprehensive. The regular dev server and existing /test wrapper remain unchanged.

Final refinements fix close-button hover stability, add image zoom/pan, fit/light CAD more clearly and extend code highlighting to C/Python. Chapter navigation is generated only from explicit present chapters; names, labels and ordering come from data. [Configuration documentation](public/test-samples/project-modal/CONFIGURATION.md) · [Review evidence](.audit/2026-12-17/stage-7b3-final/evidence/index.html). 35 focused checks pass; production inputs outside the sample are byte-identical.

Focused live Edge/DPR 1 checks only, with CDP touch emulation for pinch/pan; no physical touchscreen or cross-browser certification. No broad suite or production build, aesthetic redesign, component consolidation, global motion work, commit, push or deployment. **Stopped for final Stage 7B.3 approval.**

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

## Current responsive review — Stage 5B

**10 December 2026:** Stage 5A is owner-approved. The task-start working tree, including manual owner adjustments, is authoritative; older pending-5A statements below are historical. Stage 5B adapts PressRecognitionTitle and Recognition only. Preserve all approved sections, shared responsive.css/ProgressLine/LineAnchor/registry/path configuration, portal/fade source, data and media. No Phase 2, content changes, awards/newspaper split, unrelated migration, commit, push or deployment.

[Seven native before/after compositions and production evidence](.audit/2026-12-09/stage-5b/evidence/README.md). Requested 3840/2560/1920/1440/1100/768/390px visually inspected. 140/140 focused production checks, 4/4 emulated-touch checks and 11/11 source contracts pass. One final-source build passes with the same 12 warnings. Exactly two runtime files change; approved sections and all media remain byte-identical. Vimeo restricts capture playback; no footage or physical-device certification. Stop for owner visual approval.

## Development and verification

Run repository commands from this directory (`filipondrej-site/frontend`), not the JetBrains agent directory. Confirm with `git rev-parse --show-toplevel`.

The installed toolchain requires Node **22.12 or newer** (Puppeteer). Cleanup verification uses Node **26.13.1** and npm **11.20.0**. Use the committed npm lockfile. Netlify still pins Node 18: this is an unresolved deployment risk, not the supported local tooling requirement.

```sh
npm ci
npm run dev
npm run build
npm start
```

| Command | Purpose |
|---|---|
| `npm run dev` | Development server; use the port printed by Next. |
| `npm run build` | Compile, lint, typecheck and export to `out/`. |
| `npm start` | Serve static `out/`. |
| `npm run img` | Generate hero/footer WebP from original PNG/JPG inputs. Writes media; run only when intended. |
| `npm run review:export` | Refresh complete `REVIEW/` and generate lightweight `REVIEW/REVIEW_UPLOAD.zip`. |
| `npm run review:verify` | Verify both packages: payload hashes, ZIP integrity, local links and exclusions. |

Do not build against the `.next/` used by an active development server. Use an isolated temporary source snapshot with existing dependencies when necessary; keep that snapshot outside this repository. No dependency installation is needed for cleanup verification.

## Routes and source map

- `/`: Hero → TitleReveal → film → timeline title/graph → project title/cards → collaboration title/rail → press title/carousel → circuit artwork → contact title. Global navigation, loader, ProgressLine and footer live in `src/app/layout.tsx`.
- `/projects`: matrix and shared project modal, with the global shell/footer.
- `/test/motion` and `/test/consolidation`: development-only tools. Shared sample assets remain in `public/test-samples/project-modal`.
- `/collaborate` uses [Netlify Forms](#netlify-forms) for proposals. The linked `/cv/filip-ondrej-cv.pdf` is still missing.

`src/app/` owns pages, `src/components/` live UI, `src/data/` domain records, `public/content/` story Markdown, and `src/lib/` loaders/typewriter/scroll lock/path helper. `next.config.mjs` is the single Next configuration (`output: 'export'`, unoptimized images). `netlify.toml` publishes `out/`; its legacy SPA fallback needs a static-routing review.

## Documentation and diagnostics

The mandatory end-of-task handover is [REVIEW/LATEST.md](REVIEW/LATEST.md). Every Codex session must refresh it, regardless of task scope or starting directory; follow [AGENTS.md](AGENTS.md#mandatory-ownerexternal-review-handover). It contains a current summary, cumulative changelog, synchronized canonical docs and **all** current review deliverables, including associated images/assets and necessary comparisons. REVIEW is an automatically refreshed export; the source documents below remain authoritative. It is Git-ignored and excluded from production builds/deployments.

The reusable [exporter](scripts/export-review.mjs) reads [task/artifact registration](scripts/review-package.json), includes entire registered directories without filename/type restrictions, resolves local review dependencies and replaces superseded output. From another working directory, invoke that script by its absolute path; it resolves the website root itself. Run it at task completion and verify the package. Do not rerun implementation tests or copy temporary builds/raw traces merely for packaging.

For external upload, use **`frontend/REVIEW/REVIEW_UPLOAD.zip`**, generated inside the existing REVIEW folder by the same command at every task completion. It targets under 20 MB where practical and retains review Markdown, canonical documentation, specifications, tables, measurements, changed source, comparison sheets and representative full-resolution screenshots. New deliverables join automatically; upload rules exclude unchanged implementation, duplicate original media, superseded executable prototypes, diagnostics and redundant captures. Inside the ZIP, start with `LATEST.md`; `UPLOAD_NOTES.md` and its manifest explain omissions and substituted links. The full REVIEW export remains available locally. Both outputs are Git-ignored and stay outside deployment assets.

| Document | Authority |
|---|---|
| [AGENTS.md](AGENTS.md) | Workflow, runtime dependencies and technical lessons. |
| [STYLE_GUIDE.md](STYLE_GUIDE.md) | Identity, accepted design decisions and implementation exceptions. |
| [CONTENT_GUIDE.md](CONTENT_GUIDE.md) | Schemas, authoring conventions and owner-supplied fact bank. |
| [ROADMAP.md](ROADMAP.md) | Priorities, unresolved risks and acceptance criteria. |
| [Archive index](docs/archive/README.md) | Superseded handoffs and provenance; historical instructions are not active policy. |

Audit evidence remains under ignored `.audit/`. **Stages 1–3B, including the latest focused responsive corrections, are owner-approved (8 December 2026).** Preserve their controller, solver, caching, year bounds and animations without further optimization. The accepted 112-caption locality evidence remains in `.audit/2026-12-07/timeline-locality/evidence/`.

Stage 4A's square outer cards, border/grid placement and responsive behavior are approved. The current follow-up fixes featured gallery frames at **16:9**, with proportional `cover` crops replacing black-band letterboxing, while all four complete bordered tiles remain **1:1**, including 320px. Spare height belongs to the caption row; narrow typography/padding fit the square without hiding text. Tag transitions now affect hover colors only, preventing layout growth during resize. The archive retains direction B's top bar, 5×5 mosaic, single-line title, gold invitation and existing arrow. Data/selection, gallery/modal logic, grid/gutters, other sections and ProgressLine sources remain unchanged.

Current evidence: `.audit/2026-12-08/stage-4a-media/evidence/`. Twelve production scenes, a 221-width resize sweep and gallery/modal/archive checks pass (57/57), with 11/11 source-preservation checks. The final isolated production build passes with the same 12 warnings; a second build followed the resize-transition correction. Earlier archive evidence remains at `.audit/2026-12-08/stage-4a-archive-b/evidence/`. Stop for visual approval; no Stage 4B, commit, push or deployment.

Configure the unchanged ordered three homepage IDs through `HOMEPAGE_FEATURED_PROJECT_IDS` and short tile copy through `HOMEPAGE_PROJECT_COPY` in `src/data/projects.ts`; full shared records and `/projects` presentation remain intact. `node scripts/generate-project-mosaic.mjs --grid-5x5` (Node ≥22.18) generates the current archive's 800/1600px WebPs with 25 square-cropped cells from the same six-source pool. Prior outputs and all original media remain intact. One lazy responsive image loads. Featured galleries/modals, global tokens and controller code remain unchanged. `/projects` migration and final flagship/content decisions remain deferred. **1440 × 900 remains a composition reference.**

Historical `scripts/measure-*.mjs`, `scripts/shot-*.mjs` and `scripts/shots/` remain available. Some hardcode ports/paths or obsolete selectors; consult the roadmap before using their output as proof. Do not regenerate the full baseline for documentation or dead-code cleanup.

The owner accepts the four opening corrections recorded in `.audit/2026-12-01/opening-corrections/evidence/`. The owner-approved final minor spacing refinement below 1000 CSS px is in `.audit/2026-12-01/opening-spacing/evidence/`; it increases the Hero/statement breathing room and reduces the film/timeline gap with existing spacing tokens. The final production build passes and matches every runtime source, including the earlier rounding fix. Affected captures and the unchanged 1000/1024/1440 controls are recorded there. No extensive tests, profiling, further migration or push.

Stage 5A’s first migration was visually rejected. The current candidate restores the original full-width logo strip, density/proportions, thin bright tape, spacing, title and hover choreography. Canonical ProgressLine/Press incoming bindings remain intact. Native original/rejected/restored comparisons at seven widths lead the handover; visual approval is pending. One final-source build passes with 12 existing warnings and focused interactions/rails pass. [Current results](.audit/2026-12-08/stage-5a-fidelity/evidence/README.md). Phase 2 remains deferred; no commit, push or deployment.

The owner is almost satisfied with Stage 5A’s restoration. The current [small portal refinement](.audit/2026-12-08/stage-5a-portals/evidence/README.md) scales and aligns both boundary rings without changing the title/strip/interactions. Desktop/tablet/mobile screenshots and focused checks are ready; visual approval remains pending.

The current [portal fade correction](.audit/2026-12-08/stage-5a-portal-fade/evidence/README.md) keeps the line solid up to each collaboration mouth, then fades inside it. Portal size/position and restored composition are unchanged; visual approval pending.

The owner clarified that the line should cross the first portal rim and fade just before the opposite rim. The [current crossing refinement](.audit/2026-12-08/stage-5a-portal-crossing/evidence/README.md) implements that mirrored treatment while retaining portal geometry and restored composition. Visual approval pending.

The current [phone portal adjustment](.audit/2026-12-08/stage-5a-phone-portals/evidence/README.md) enlarges both rings by 25%, preserving alignment and the current crossing/fade proportions. Tablet/desktop reference sizes remain unchanged; visual approval pending.

The current [final collaboration typography/spacing refinement](.audit/2026-12-08/stage-5a-title-spacing/evidence/README.md) preserves title size, balances necessary wraps, and makes compact space below the strip independent of rendered title height. Single-line desktop composition and the owner’s manual portal/fade settings are unchanged. Visual approval pending; no push.
