# Filip Ondrej portfolio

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
- `/test`: retired demonstration route; no longer exported.
- `/collaborate` and `/cv/filip-ondrej-cv.pdf`: linked but currently missing; release blockers.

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
