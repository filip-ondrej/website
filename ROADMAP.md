# Production roadmap

Updated 2 December 2026. This is the single active status/sequence document. The original `.audit/2026-12-01/` report remains historical diagnostic evidence; its proposed implementation order is superseded below.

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
- **P04:** mounted registrations own their IDs and unregister safely, including replacement-effect cleanup. Only the global footer's two anchors remain after a client return to `/projects`.
- **P05, batching prerequisite:** all current anchor measurements publish together once per frame, and the engine rebuilds from that publication. Initial/delayed settle, font/media/body/press/resize/visual-viewport healing remain; later/reentrant invalidations are not discarded. Same-paint imperative drawing, path topology and scroll handling are preserved.
- Targeted implementation/build evidence: `.audit/2026-12-01/PREREQUISITES_RESULTS.md`. Earlier baseline/performance records remain diagnostic history, not an accepted responsive composition. No responsive styling, media conversion or shared visual component extraction was included.

## Opening-scroll corrections: loader retained, Promo sizing superseded

- `00_LoadingAnimation.tsx` retains the 600ms reveal through a viewport cover, removing the full-document opacity animation without delaying the bar, unlock or navigation entrance. Preserve this successful correction. The accompanying PromoVideo box-sizing implementation was rejected by the owner for stepped enlargement and is superseded below.
- Matched visible Edge/Iris Xe production captures at ~120Hz: first-pass p95 **16.6→8.5ms**, p99 **33.4→8.5ms**, intervals >12.5ms **37→4**; repeat intervals **24→2**. Iframe surface-deadline waits **20/22→0/0**. Final artwork delivery, fade appearance, video geometry, modal behavior, fractional/stepped wheel and same-paint line synchronization were checked; production build passes with the same nine lint warnings.
- `.audit/2026-12-01/FIRST_PASS_SCROLL_RESULTS.md` retains those historical pacing/static-geometry results; they did not certify motion continuity or owner acceptance. No responsive styling, media transformations, scroll-engine rewrite or new dependencies were included. Native scroll-timeline/layer-hint experiments were not shipped.

## Implemented: PromoVideo motion correction; owner acceptance pending

- `02_PromoVideo.tsx` restores a fixed iframe viewport and fractional transform enlargement, removing scroll-progress React commits and repeated layout/icon/filter sizing. `00_ProgressLine.tsx` adds only a notification after its existing frame update so Promo reads the final live scroll before the same paint. Controller movement, easing, navigation, drawing, topology and all unrelated runtime sources remain unchanged.
- Visible ~120Hz production comparison measures frame-to-frame video bounds: maximum width-curve error **14.45→0.00021 CSS px**, width-step error **12.56→0.00038px**, and **164/168→1/1** iframe client sizes. Primary first/repeat p99 **9.0/8.5ms**; no recurring surface waits in that capture. Cold 16.6–41.7ms intervals remain, and a separate stress capture contains one deadline event. Do not call this zero stutter.
- Full evidence, controls, interaction checks and build: `.audit/2026-12-01/PROMO_MOTION_RESULTS.md`. LoadingAnimation is byte-identical to the successful version; production build passes with the same nine lint warnings. No media/dependency/responsive changes were made.
- **Gate before responsive implementation:** owner replay must accept both continuous enlargement and pacing. Static bounds, rAF percentiles or Lighthouse scores alone cannot satisfy that gate. Reuse the focused diagnostics if further correction is needed; do not rerun the audit or screenshot matrix.

## Implemented: global scroll interpolation; physical-input acceptance pending

- Focused displacement measurements confirmed that the small/fractional wheel handler moved only at input cadence: at ~120Hz, 60Hz slow input held 50.25% of sampled positions despite steady rAF callbacks. The 12px chunks are numerical slowdown integration, not visible scroll writes; their mapping and the existing timestep calculation remain unchanged.
- `00_ProgressLine.tsx` now accumulates all controlled input into the existing target and writes scrolling on rAF. Small input uses a 32ms exponential glide with a fractional finish; stepped wheel/navigation retain 110ms. Keep fractional integration separate from browser-applied `scrollY`; line drawing and the existing notification use the applied position. Exact self-echo matching adopts small external moves; new wheel/navigation ownership clears inherited external tip catch-up.
- Verified visible Edge/Iris Xe production captures: slow repeated positions **50.25→0%**, fractional 120/s **17.35→0.92%**, and controlled tip/stroke errors **0px** after correction. Slowdown traversal endpoints, navigation, locks, rail ownership, reduced motion and noncancelable input pass. Only ProgressLine changed; PromoVideo, Loader and all other source modules are byte-identical to the starting snapshot. Build passes with the same nine warnings.
- Evidence/native comparison and limits: `.audit/2026-12-01/SCROLL_ENGINE_RESULTS.md`. The 32ms response lag needs physical-input acceptance. Cold rendering stalls remain; the fast capture's rAF p95 worsened and no pacing improvement or zero-stutter claim is justified. Later ~60Hz captures are recorded separately from ~120Hz evidence. No section animation, responsive or general performance work was included.

## Remaining technical debt and responsive constraints

The focused investigations and bounded scroll correction do not authorize a broader engine rewrite or speculative optimization. Preserve existing behavior and use targeted before/after checks for subsequent corrections:

- **P05 residual complexity:** the unread normalized path result is still the explicit rebuild state signal, with bubble/render geometry calculated separately. Fanout is fixed; this bounded duplication was retained to avoid changing engine math in a scheduling-only correction. Replace the notification coupling deliberately before removing `generateDynamicPath()`; do not classify it as dead while the caller remains live.
- **P03 remaining scope:** cheap global engine polling and typewriter pause timers were not changed. Preserve proven scroll behavior; pursue further scheduling changes only with demonstrated benefit.
- **P1 / delivered media (P07):** establish source-preserving derivative/payload budgets. The uncached scroll pass transferred ~26MB local resources; two project JPEGs are ~6.7MB each. Plan responsive candidates with the coming reflow system; opacity-hidden stacked images remain load-eligible.
- Keep lifecycle/memory claims evidence-based: corrected Puppeteer handle disposal removed apparent modal DOM growth; five controlled cycles had stable nodes/listeners. No project-modal leak was demonstrated. SDK-player teardown/real playback remains an open source-level risk, not a measured leak.

During responsive implementation, carry explicit render budgets for circuit/media/blur/filter composition and graph/line painting. Large-desktop circuit-region p95 was 33ms (P01); verified mobile 4×-CPU graph scrolling had p95 33ms and 19/106 gaps>25ms (P06), while its corrected circuit sample was steadier. No valid phase had a >50ms top-main RunTask. Exclude the unsuccessful synthetic-touch attempt; exact filter/GPU/line/media attribution remains unresolved. Graph expansion had 48 Timeline commits and increased large-screen layout/paint work despite smooth desktop p95. Preserve animation/hit-testing and optimize demonstrated work. Cheap engine polls are not proof that the engine needs replacement.

After responsive contracts, consolidate duplicated visual/story renderers and content structures. Preserve source originals and live dependencies; no remaining import-unreachable components were found. Four currently unreferenced media/logo assets and overlapping historical scripts require provenance/tooling review, not automatic deletion. Every item above maps to file locations, evidence and limitations in the runtime report.

## Next: coherent responsive architecture

**Fundamental problem:** typography, media, containers and section geometry scale independently and inconsistently, particularly below approximately **1200px** and above **2500px**. The fluid root scale, individual clamp lock points, unrestricted media growth, different container systems, portrait reflow and JS/SVG measurements do not maintain a coherent composition. Treating this as isolated mobile defects or a final font-size pass would preserve the underlying problem.

**Evidence is not approval:** audit captures record failures/tradeoffs. “No horizontal scrollbar” does not establish fit when overflow is hidden. Existing screenshot proportions are not an accepted target. **1440 × 900 CSS pixels is a design reference, not an immutable constraint.** Preserve identity and intentional hierarchy while allowing justified reference refinements.

Work for the next phase, not this cleanup:

1. Specify coordinated type roles, minimum readable text/control sizes, content widths/line lengths, gutters, spacing and media sizing/crop policy. Decide which values scale, cap or reflow together; distinguish short/tall, portrait/landscape and large/ultrawide needs. Separate CSS viewport dimensions from physical resolution/DPR/OS scaling.
2. Define layout modes/transitions for hero, titles, graph, projects/matrix, press, dialogs and footer. Fix the root system instead of accumulating local overrides. Mobile/portrait and ultrawide belong to the same system.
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

- Collaboration/Achievement dialog focus, semantics/restoration; graph keyboard navigation (arrows, Enter/Space lock, Escape; story activation parity).
- Menu/loader scroll ownership alongside reference-counted `useScrollLock`; preserve position on close/yield wheel input. Maintain the completed anchor-ownership contract through future route/reflow work.
- Reduced-motion counters and other remaining interaction policies, iframe autoplay policy and meaningful focus indication. Tape/brand/circuit decoration gating is complete; player visibility/lifecycle remains separate work.
- Graph wipe origin/crowded captions and owner's real Windows scrollbar-drag feel remain unverified. Simulated wheel results cannot settle physical input quality.

Acceptance: focused desktop/mobile checks confirm keyboard/focus parity, locks, native dialog scrolling, stable page position, reduced-motion final states and no line lag/regression. Keep scope explicit if behavior changes must accompany responsive implementation.

## Content and release gates

- Resolve CONTENT_GUIDE factual conflicts with owner evidence. Replace matrix/press/Boyser placeholders; correct malformed achievement body metadata through an authorized content pass.
- Supply 21 missing referenced images, CV and a decision/implementation for `/collaborate`; preserve original inputs. Provide deliberate fallbacks and alt/caption/provenance.
- Record current circuit-art acceptance before further art direction; do not restore the rejected card composition.
- Align Netlify's Node 18 pin with the toolchain (sharp ≥20.9, Puppeteer ≥22.12); review SPA fallback for static routing/status codes. Deployment settings remain unchanged in cleanup.
- Repair harness assumptions before reuse: graph bands .2/.8 are stale versus runtime .25/.75; matrix `.pm-row` no longer exists. Parameterize URL/browser/output paths; fail missing targets. Preserve historical scripts/results until useful cases are consolidated.
- Finish OpenGraph/canonical metadata, no-JS/prerender visibility and intended-host playback checks. Loader HTML contains content but hides it before JS. Headless Vimeo 401s do not independently prove a production-host defect.
- Recover/document circuit-art generation. Keep source originals/live art until provenance is established.

Release acceptance: published assets/CTAs resolve, no exposed templates/unsupported claims, accurate route status codes, supported deployment runtime, meaningful keyboard/reduced-motion behavior, and a 90-second mobile skim communicates achievements, hardware depth, agency, future goal and contact.

## Deferred source notes

Unconfirmed collaboration candidates: Slovakiatech Expo, IPC, ICKK and Future Founder; Junior Akademia logo review. Archived “12 launches, 7 awards, press in X” copy is unverified placeholder text, not a factual claim.
