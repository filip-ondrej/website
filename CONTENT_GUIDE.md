# Content guide

## Stage 9A.1 · Repository audit · 22 December 2026

The [asset ledger](.audit/2026-12-22/stage-9a1/evidence/assets.json) separates 21 absent image references and one missing CV from four illustrative achievement template paths. Keep original media, both templates, Boyser’s live sample, Rook fixtures, alternate logos and historical mosaics pending owner review. Seven stories passed the limited hero check. The Markdown loaders currently select fields without forwarding chapters. Direct chapter support in the modal types does not guarantee frontmatter support. Preserve the reserved fields for Stage 10. The Netlify definition matches all nine user names and the honeypot. No form submission occurred.

[Audit](.audit/2026-12-22/stage-9a1/evidence/REPORT.md) · [Findings](.audit/2026-12-22/stage-9a1/evidence/FINDINGS.md) · [Protected paths](.audit/2026-12-22/stage-9a1/evidence/PROTECTED.md) · [Batch plan](.audit/2026-12-22/stage-9a1/evidence/PLAN.md)

[Roadmap](ROADMAP.md) · 9A investigation and proposed cleanup batches → 9B engineering audit → 9C visual and UX audit → 9D corrections and consolidation → 9E regression verification → 10 content architecture and authoring workflows.

## Stage 8B.2 · Collaborate · 22 December 2026

### Approved invitation copy

- Headline — **OVER TO YOU.** Include the period in the gold “YOU.” treatment.
- Caption with a required line break between sentences at every width

  > Don't overthink it, just send it.\
  > I've been sleeping too well lately.

  Keep the wording and punctuation. Each sentence can wrap naturally on narrow phones. At 1100px and above the caption follows the portrait. In the stacked layout it sits beside the square portrait until the invitation measures less than 26rem. Then place “OVER TO” above “YOU.” and set the caption full width below the title and portrait, aligned left. The second sentence wraps again at 320px. Preserve the two sentences and the gold period at all widths.
- The photograph is **temporary**. The current homepage asset is `/images/filip-layer-1.webp`, with alt text “Filip Ondrej”. Replace it with the chosen portrait and review the description and crop. The invitation supersedes “WHAT'S NEXT?” and its provisional caption.
- Page title — “Collaborate — Filip Ondrej”. Description — “Propose a collaboration with Filip Ondrej.”

### Fields in reading order

| Label | Submitted name | Prompt | Requirement |
| --- | --- | --- | --- |
| NAME | `name` | Your name | Required |
| EMAIL | `email` | you@example.com | Required, browser email validity, Reply-To |
| LINKEDIN · OPTIONAL | `linkedin` | linkedin.com/in/… | Optional text with URL keyboard hint |
| WHO ARE YOU? | `role` | Select your role | Required |
| WHAT DO YOU HAVE IN MIND? | `intent` | Select a role first → Select an option | Required once enabled |
| YOUR ROLE | `custom-role` | Specify your role | Required for role Other, 50 characters |
| YOUR PROPOSAL | `custom-intent` | Specify your idea | Required for proposal Other, 50 characters |
| TELL ME A LITTLE ABOUT IT. | `description` | Describe your idea… | Required, 500 characters |
| WHY DID YOU THINK OF ME? | `reason` | How do you see me being involved? | Required, 200 characters |

The four limited answers show live current and maximum counts. Whitespace alone cannot satisfy a required field. Keep the final prompt exactly as shown. Only active custom inputs are submitted.

### Dependent options

The selector displays sentence case after the slash. The widest visible role and proposal in the current measurements are “Community / organization” and “Build something together”. Both fit at 1100px. Preserve the wording and test future additions at that width. Preserve the original role values below in the POST. Append **Other** to each proposal list. The proposal entries stay in the order shown.

| Submitted role | Available proposals before Other |
| --- | --- |
| Engineer / Maker | Propose an idea · Build something together · Get technical help · Paid engineering work · Ask for advice |
| Founder / Startup | Propose an idea · Explore co-founding · Collaborate on a startup · Paid engineering work · Ask for advice |
| Community / Organization | Propose an idea · Invite me to join · Invite me to an event · Start a joint initiative |
| Company / Research team | Propose an idea · Paid engineering work · Collaborate on a project · Ask for advice |
| Other | All 11 distinct proposals in order of first appearance across the four rows |

Changing role clears the role detail, proposal selection and proposal detail. Reselecting the same role preserves the answers. Changing proposal clears its own detail. Keep the [client options](src/app/collaborate/ProposalForm.tsx) and [static names](public/__forms.html) synchronized.

### Feedback copy

| State | Button | Visible status |
| --- | --- | --- |
| Initial or ready | Submit Proposal | None |
| Invalid attempt | Submit Proposal | Please complete all required fields |
| Sending | Sending… | Sending your proposal… |
| Accepted response | Submitted | Thank you. Your proposal was submitted. |
| Failure | Submit Proposal | Couldn’t confirm submission. Your answers are still here. Please try again. |

After blur or an invalid attempt, associate empty-field instructions with their controls for screen readers. Keep them visually hidden. Only a nonempty malformed email shows “Invalid email” beside its label. Corrected fields clear immediately. LinkedIn stays unmarked when empty.

**Filip successfully tested email delivery.** The current visual pass preserves all field names, options, feedback and submission handling. The responsive checks passed. Stage 8B awaits final visual approval and the temporary portrait still needs replacement. See [Netlify setup](README.md#netlify-forms) and [open review](HANDOVER.md).

## Homepage regression review · 21 December 2026

Press displays each video record once. The existing five records share a placeholder Vimeo source. The navigation fix changes no media, titles or story records.

[Findings and checks](.audit/2026-12-21/regressions/review/REPORT.md) · [Visual comparisons](.audit/2026-12-21/regressions/review/index.html)

## Stage 8A.2 / Owner-approved archive integrated at /projects

**20 December 2026.** The archive keeps all 17 entries, including 13 placeholders. PROJECT_MATRIX_PROJECTS in src/data/projects.ts remains the source. Archive.tsx preserves the approved Thailand and Field Notes gallery selections. Presentation choices use stable project IDs in src/app/projects/presentation.ts. No records or photographs changed.

The /test and /test/archive pages are retired. Only /test/motion and /test/consolidation remain as development tools. Earlier route and approval notes below are historical. No deployment.

[Integration report](.audit/2026-12-20/archive-production/review/REPORT.md) / [Visual comparison](.audit/2026-12-20/archive-production/review/comparison.json) / [Build](.audit/2026-12-20/archive-production/review/build.json)

## Shared photo viewer — Close button rotation · visual review pending

**18 December 2026.** The shared photo viewer now rotates the square and X together. Projects, achievements and collaborations use the same close control when a photograph is enlarged. No changes to content or media requirements.

[Close-up comparisons](.audit/2026-12-18/photo-close-rotation/evidence/index.html) · [Verification](.audit/2026-12-18/photo-close-rotation/evidence/REPORT.md)

## Stage 8A.1 — Project Archive assessment · prior checkpoint

**18 December 2026. The owner approved Stage 7C.3. Stage 7 is complete.** This supersedes earlier pending approval and Stage 8 status notes. Four shared PROJECTS records feed the current archive through positional copies and overrides. Thirteen additional entries are placeholders. Six shared gallery paths are absent. A future content pass should resolve projects by stable ID, verify complete galleries and facts, and keep editorial selection separate. No records have changed.

[Assessment and direction](.audit/2026-12-18/stage-8a1/evidence/REPORT.md) · [Screenshot review](.audit/2026-12-18/stage-8a1/evidence/index.html)

## Stage 7C.3 — Production motion · owner-approved 18 December 2026

**17 December 2026.** The motion update leaves all records, imagery, captions and hero requirements intact. The optional story subtitle uses the third reveal step when present. The comparison studio and consolidation routes now exist only in development. Existing public robotics sample files remain available. This supersedes earlier motion and test-route status notes.

[Implementation report](.audit/2026-12-17/stage-7c3/evidence/REPORT.md) · [Approved and measured values](.audit/2026-12-17/stage-7c3/evidence/PARAMETERS.md)

## Stage 7C.2 — Motion studio at /test

**17 December 2026.** On the normal development server, open /test for the motion comparison. This supersedes separate-server instructions for this checkout. The robotics sample remains at /test-samples/project-modal/index.html. Production retains its previous test page. Motion choices and media fixtures are unchanged and await owner review. [Preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Route verification](.audit/2026-12-17/stage-7c2-test/evidence/REPORT.md)

## Stage 7C.2 — Motion comparison prototype · owner review pending

**17 December 2026.** Stage 7C.1 assessment is owner-approved. This supersedes the earlier assessment-only status. Motion fixtures use existing site stills in missing gallery and footer slots and a local sample video instead of Vimeo. They do not update published records, dates, claims or media requirements.

[Local preview instructions](.audit/2026-12-17/stage-7c2/evidence/START.txt) · [Motion specification](.audit/2026-12-17/stage-7c2/evidence/MOTION.md)

## Stage 7C — Unified Motion System · owner review pending

**17 December 2026.** Stages 1–7B.4 remain owner-approved. Stage 7C assessment and proposal supersede earlier unstarted status. Motion assessment only. No content or publication policy changed. Preserve the Stage 7B.4 domain-specific hero requirements. The proposed treatment of optional badges and reading cues awaits review. Legacy project metric data and collaboration inline-media visibility are flagged for separate verification.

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

## Stage 7B.3 — configurable robotics project template

The current Rook robotics design is accepted; final functional refinements await Stage 7B.3 approval. Its fictional build, generated photos, simulated video, conceptual geometry and current default /test preview remain. Published records are untouched.

[CONFIGURATION.md](public/test-samples/project-modal/CONFIGURATION.md) is the configuration contract for future content templates; [configurations.js](public/test-samples/project-modal/configurations.js) contains minimal, medium and comprehensive data-only records. Chapter IDs, headings, navigation labels and chapter/block array orders control rendering. A hero is an explicit optional chapter; navigation contains only enabled/nonempty present chapters. All 18 supported block types may appear in ordinary or hero chapters. No required metrics, cards or conclusion are inserted.

The medium example demonstrates C firmware and Python log inspection using the same code block style/copy/folding behavior. Both are illustrative content, not hardware validation. 35 focused checks include renamed/reordered chapters and blocks, all types in arbitrary chapters and both responsive configurations. [Evidence](.audit/2026-12-17/stage-7b3-final/evidence/index.html). Focused live Edge/DPR 1 checks only, with CDP touch emulation for pinch/pan; no physical touchscreen or cross-browser certification. No broad suite or production build, aesthetic redesign, component consolidation, global motion work, commit, push or deployment. **Stop for final Stage 7B.3 approval.**

## Rook robotics prototype — owner review

**17 December 2026 owner direction:** The owner accepts the overall AchievementModal-inspired visual direction. The isolated /test sample now tells one fictional Arduino robotics build, with a custom carrier PCB, printed mechanical parts and C++ control software. These requested refinements await owner review; production components and Stages 1–7B.2 remain preserved.

Hero galleries use the homepage tile’s actual pagination faces, 6px spacing, 44px targets, hover choreography and 450ms crossfade. Chevrons are capped at 80px; hero dots sit above the stationary editorial copy. All hero, inline, paired and gallery photographs open an aspect-preserving viewer using PromoVideo’s exact 300ms backdrop / 400ms scale-in / X hover and immediate close. Escape closes only the photograph and restores the exact story scroll position. Highlighted C++ snippets support optional filenames, copy, collapse and source downloads. Download buttons retain natural widths and wrap horizontally. Captions are clearer; optional wide technical media and a two-level CAD control hierarchy are demonstrated. Wheel input scrolls the story; CAD starts only on activation and renders on demand.

31 focused checks pass, including actual OBJ rendering, ASCII STL import, content-derived navigation, all 18 independently optional body-block types and seven download links. Exact image-close scroll restoration is recorded at 1314 → 1314px. Desktop/mobile full-story captures, representative compositions, interaction recordings and component inventory are in the [current review](.audit/2026-12-17/robotics-refinement/evidence/index.html). The actual CAD export workflow is in [the build notes](public/test-samples/project-modal/assets/rook/build-notes.md). Preview: **http://localhost:3000/test**.

Live headless Edge / DPR 1 only. Scripted desktop/mobile recordings demonstrate real UI frames and choreography, not physical-device frame pacing. No cross-browser/device certification, hardware validation, production build or broad test suite. Photos are generated, video simulated and meshes conceptual. No architecture consolidation, global motion work, commit, push or deployment. **Stop for owner review.**

The current sample supersedes Kestrel. Rook is fictional and separate from published project records. Its Arduino/C++ code, custom carrier architecture and printable-part design decisions are representative content, not an actual owner project. The quote is attributed to the fictional build notebook; optional numerical metrics describe configuration, and the results table records design revisions rather than invented field-trial performance. Native CAD/STEP and actual KiCad files are not fabricated; the included OpenSCAD and display meshes are explicitly conceptual.

This document owns mission, copy rules, content locations and the owner-supplied fact bank. [STYLE_GUIDE.md](STYLE_GUIDE.md) owns presentation; [ROADMAP.md](ROADMAP.md) owns unfinished work. Repository cleanup does not change published content or media.

## Project modal sample location — 17 December 2026

The current fictional engineering case study is accessible at /test. Edit its standalone record in public/test-samples/project-modal/content.js. This is the canonical test sample; the older ignored prototype remains historical evidence. Its fictional names, claims, generated photos, simulated video and concept-file limitations remain unchanged. Published project records are untouched.

## Fictional prototype refinement — 14 December 2026

The isolated case study now follows AchievementModal’s visual/motion language. Its shortened March 2026 / Rev C / Hamburg metadata remains fictional. Published records/media and all engineering content capabilities are preserved; visual approval remains pending. [Current review](.audit/2026-12-13/engineering-modal-refinement/evidence/REPORT.md).

## Fictional engineering prototype — 13 December 2026

Kestrel is an isolated local design study, not a published project or owner achievement. All project names, people, roles, trial metrics, results and the attributed quote are invented. The three photos are generated illustrations of the same fictional rover; the inline video is a silent simulated seam-crossing animation. The parametric source, meshes and dimensioned schematic are simplified concept examples, not manufacturing or certification documents. Existing published records and assets remain unchanged. [Prototype and provenance](.audit/2026-12-13/engineering-modal/deliverable/README.md).

## Stage 7B.2 visual completion — 13 December 2026

Stages 1–7A and Stage 7B.2 responsive modals are completed and owner-approved. Final sizing inspection retains the existing desktop square/floating-window and mobile portrait compositions without runtime, content or media edits. Visual approval does not verify factual claims or resolve the content observations below. [Completion report](.audit/2026-12-13/stage-7b2-complete/evidence/REPORT.md).

## Sydney visual investigation — 13 December 2026

RoboCup World Cup Sydney (2019-06-sydney) is the explicit responsive-modal reproduction case. Its existing hero-podium.jpg decodes at 4000×3000; content, file bytes and case identity are preserved. This visual/layout work does not fact-check or rewrite the article. [Rendered composition report](.audit/2026-12-13/stage-7b2-sydney/evidence/REPORT.md).

## Stage 7B content assessment — 12 December 2026

Stage 7A and Stage 7B.2 visual presentation are owner-approved; the following assessment content observations remain unresolved. Existing Thailand/Sydney matrix examples are temporary preview copy. The Boyser story trigger currently resolves to the collaboration template; MTEC supplies a real alternate structure. Saint Gorazd’s article contains an extra metadata-like block in the narrative and three absent additional photo references. Vimeo returned 401 during capture. These are recorded observations, not content edits or fact approval. [Assessment and case limitations](.audit/2026-12-12/stage-7b-assessment/evidence/REPORT.md). No published copy or media changed.

## Audience and voice

Convince EF, YC and Founders Inc. recruiters, founders and collaborators within a **60–90 second skim** that Filip builds hardware end to end, ships quickly, learns under pressure and is building toward a startup. Positioning: a hardware engineer with a decade of competition/building experience, from PCBs to autonomous robots. Evidence, commercial work, leadership and external validation must support that impression.

- Prefer numbers, concrete outcomes and attributed external proof over self-praise. Verify dates, rankings, quantities and source quotations.
- Use at most two short sentences per prose block; longer stories still need short paragraphs, H2 chapters and H3 subchapters.
- Labels are short/uppercase; body copy is clear English with active verbs. Use bold for load-bearing phrases and quotes for attributed third-party voices.
- No invented metrics, unsourced dialogue or placeholders presented as achievements. Draft examples must be removed or deliberately withheld before release.
- Existing section order is preserved; the old goal's suggested content map does not authorize section additions/reordering. GitHub's absence is intentional. Make contact, future goal and top achievements easy to find.

## Navigation labels and destinations

Stage 7A.2 keeps PROJECTS permanently in the mobile header and adds gold COLLABORATE only when the loaded text fits with comfortable gaps. Desktop and dropdown navigation always use the same complete canonical order and indices: [01] PROJECTS · [02] FILM · [03] JOURNEY · [04] PRESS · [05] COLLABORATE · [06] CONTACT. Header shortcuts do not remove or renumber dropdown entries. COLLABORATE links to /collaborate. Other anchors and the BOOK A CALL destination remain unchanged. This responsive stage does not populate routes or change factual content.

## Current records and renderers

Homepage media contract: featured gallery frames stay 16:9 and their photos use proportion-preserving crops to fill the frame. The complete bordered tiles are 1:1 with current concise content, including 320px. Original image files, full modal views and shared records remain unchanged. Review crops and text fit whenever changing the selected media or caption lengths. The archive keeps its separate dominant 5×5 mosaic composition.

| Domain | Edit content here | Contract / limitations |
|---|---|---|
| Homepage projects | `src/data/projects.ts` → `PROJECTS`, selected by `HOMEPAGE_FEATURED_PROJECT_IDS`; tile copy in `HOMEPAGE_PROJECT_COPY` | Edit the ordered three-ID tuple to choose homepage projects; edit each ID's `{title, caption}` in the copy map for concise square-tile presentation. Missing copy falls back to the full shared title/blurb and can add height for legibility. Stage 4A provisionally retains Thailand, Sydney and Rescue Line; no final flagship decision. Short captions condense existing facts only; original `PROJECTS` title/blurb, galleries, tags and modal/matrix records stay intact. Shared fields: `id`, `title`, optional numeric `year`, `blurb`, `images`, optional `tags`. Rich fields: `hook`, `overview`, `challenge`, `outcome`, `metrics`, `story`, `takeaway`, `videos`, `documents`. |
| Homepage archive mosaic | Same file → `PROJECT_ARCHIVE_MEDIA` | The six-source pool repeats across 25 square-cropped cells in the current 5×5 mosaic. Use `node scripts/generate-project-mosaic.mjs --grid-5x5` (Node ≥22.18) for current 800/1600px WebPs; earlier options/outputs and originals remain intact. Twenty-five tiles do not imply twenty-five distinct projects. Direction B uses exactly “[04] · 2016–2026”, single-line “ALL PROJECTS” and “VIEW PROJECT ARCHIVE”, paired with the existing collaboration-tab open glyph on hover/focus. One whole-card `/projects` link, no separate button. Archive accents use the established light-gold palette without orange stops. |
| Project matrix | Same file → `PROJECT_MATRIX_PROJECTS` | Adds square `size: 1 \| 2 \| 3`. Currently copies four shared records by position and adds thirteen placeholders. This layout fixture is unsuitable for publishing. Archive short titles and focal points are keyed by ID in `src/app/projects/presentation.ts`. |
| Collaboration tiles | `src/data/collaborators.ts` | `name`, optional `logo`, `href`, `caption`, `storySlug`. Only `storySlug` enables story interaction. Logo-only tiles remain noninteractive. |
| Collaboration stories | `public/content/collaborations/<storySlug>.md` | Copy `_template.md`. Frontmatter: `name`, `description`; optional `established`, `duration`, `role`, `location`, `outcomes`, `tags`, `images`; Markdown body is story. First image is hero, otherwise logo fallback. Tags are reserved, not rendered. Current string typing/numeric YAML year mismatch needs validation work. |
| Timeline | `src/data/graphData.ts` | `year`, `month`, `level`, `impactType`, `category`; optional `dotSize`, `article`, `significant`. Fractional months are intentional ordering coordinates. `article` references an achievement filename without `.md`. Same-month events must still have distinct identities. |
| Achievement stories | `public/content/achievements/<article>.md` | Copy `_template.md`. `id`, `title`, `date`, optional `age`/`location`, `images`, optional `videos`, `tags`, `hook`, `pullQuote`, `challenge`, `outcome`, `metrics`, `insight`; body is story. Keep article slug and id consistent. Impact currently comes from the matching graph event. |
| Press | `VIDEOS` inside `src/components/08_PressRecognition.tsx` | Current component-local `id`, `title`, `source`, `date`, `url`, optional `vimeoUrl`/`year`. Extraction to domain records is future work; do not claim content-only authoring is already achieved here. |
| Footer/media | `src/components/09_ContactFooter.tsx`, `public/timeline/` | Year/caption/image entries remain component-local. Preserve originals; validate year/caption relationships before release. |

The two `load*.ts` functions fetch public Markdown and parse frontmatter with gray-matter. They default missing values and return fallback records on fetch failure; they do not validate schemas or guarantee media exists. Unused manual `getAll*` lists/preload exports have been removed. There is no generated manifest yet.

## Story and media conventions

- Public paths begin `/images/…`, `/timeline/…`, etc.; the corresponding files live under `public/`. Keep source PNG/JPG files even when runtime selects WebP.
- `npm run img` currently covers hero layers and footer year images. It writes neighboring WebPs; it is not an all-project image pipeline.
- Achievement/project stories support literal **`![IMAGE-1]`** tokens through their paragraph renderers. Indices access `images[n]` directly: `images[0]` is the hero, `IMAGE-1` is the next image. Story entries can use `path#caption`; that legacy encoding is not a universal gallery/hero convention.
- Project `![VIDEO-0]` accesses a `videos` record (`src`, optional `poster`/`caption`); current project video rendering uses native video. Project document links are `{label, href}`. Achievement `videos` is loaded but does not have the same complete renderer contract; do not assume project parity.
- Collaboration body media uses standard Markdown: `![caption](/images/example.jpg)`; Vimeo/YouTube URLs in the same syntax produce embeds. Other story renderers do not share that custom URL/provider handling yet.
- Target later convergence: explicit media records with alt, caption, poster, dimensions/provider and standard Markdown embeds, with adapters for legacy tokens. Do not migrate syntax without preserving existing renderer behavior.
- Missing media must eventually render deliberate empty states. Current renderers can show broken images. A passed build is not media validation.

Adding a collaboration today: copy `_template.md` to a new slug, fill optional metadata/body, add the matching tile/storySlug and verify the referenced files. Adding an achievement: copy its template, keep id/filename aligned, then add/link the graph event. For future project work, keep facts and story media in PROJECTS. The current matrix does not automatically include new records. Do not change components simply to populate supported fields. Fully content-only press/footer authoring and build-time schemas/manifests remain roadmap work.

## Provenance and unresolved facts

The bank below is preserved from the owner's original resume/life-story brief. It is **provisional source material, not independent verification**. Keep the archived original for provenance; resolve discrepancies with owner evidence before changing published claims.

| Conflict | Required resolution |
|---|---|
| St. Gorazd | Bank says 2024; story slug/date and graph say July 2023. Confirm date and retain link migration if a slug later changes. |
| MTEC | Bank says May–August 2024 autonomous sailing; current story describes ongoing MEMS/microsystems work. Confirm institute, role, period and actual work. |
| Timeline/footer | Statue 20m versus graph 30m; TUHH start October 2023 versus graph 2024; Sydney/Montreal/Thailand footer captions use inconsistent years. |
| Heat pump | Current project scale/dispute amount adds claims not substantiated by the bank. Verify before publishing. |
| Achievement body | Saint Gorazd file has YAML-like metadata after the frontmatter closing delimiter; it renders as story text. Correct during content work, not repository cleanup. |
| Templates | Old achievement template asks for self-quotes/2–3-sentence blocks; follow the current attributed-proof/two-short-sentence voice rules above. Do not invent quotes to fill it. |

Boyser currently opens the live `_template.md` preview. The matrix and Press contain placeholders. Keep these records/templates during cleanup, but replace or exclude them for launch. The footer gallery lacks nine year images. Six project and six achievement images are also referenced but absent. The CV is missing. Verify proposal delivery on Netlify before launch. The bank's “current status” is historical and needs an owner update. EU citizenship alone is not evidence of US work authorization.

## Owner-supplied fact bank

### Headline achievements

| Fact | Detail |
|---|---|
| RoboCup World Champion | 1st place, Rescue Simulation, World Cup 2021 (online), vs teams from 20 countries |
| Best Hardware Solution ×2 | RoboCup Rescue Line — European Championship (Guimarães, Portugal) **and** World Cup (Bangkok, Thailand), 2022. Fully custom robot: own PCBs, CAD, mechanics |
| St. Gorazd Award | Highest moral award of the Slovak Ministry of Education, 2024. ~20 students selected nationally. Ceremony broadcast live on national TV |
| Young Creator of the Year ×2 | 1st place national awards: Ministry of Economics (2021/2022, Nitra) and again in 2023 |
| LUX Mention | Prestige award from the Chairman of the Prešov Self-Governing Region for best students (2022) |
| 5 of 6 | Won 5 of 6 entered categories at RoboCup national round 2023 with a 4-person team (2nd in the sixth) |
| 4th place, RoboCup World Cup Sydney 2019 | Rescue Simulation — after qualifying via national win |
| 1st place, national 3D modeling/printing competition | IT Akadémia, 2021 — precision design to blueprint, functional 3D-printed air-pump assembly with self-defined tolerances |
| Valedictorian | Secondary Technical School of Electrotechnical Engineering, Prešov. HZB 1.0 (2023) |

### War stories (project cards / "how I work" material)

- **The France sprint:** Final PCBs arrived faulty a week before the 2023 World Cup (Bordeaux, France). Reordered boards shipped directly to France, picked them up on landing, finished the robot on site, competed days later. Newspaper: *"delivering the impossible within three days."*
- **The 20-ton heat pump (age ~17):** At BOYSER s.r.o., a 20 t / 17 m industrial heat pump arrived from a Spanish manufacturer with misplaced valves. Read the technical drawings management couldn't, 3D-printed an exact scale replica proving the manufacturing error. The model was used in liability negotiations; the unit was returned to Spain for reconstruction.
- **The rewrite:** After 3 years of iterating in Rescue Simulation, deleted the legacy codebase and rebuilt from scratch for speed and clarity — then won the world championship.
- **Built in 8th grade, shown in Singapore:** Binary-numbers teaching robot built for his teacher; presented at a worldwide educators' conference in Singapore.
- **Monument digitization (client work):** For the mayor of Haniska pri Prešove — photogrammetry of a 192-year-old, 20 m monument, surface reconstruction, then a small production line of 1:80 3D-printed replicas for sponsors and investors (2021).
- **Working 3D printer built from Lego**, programmed in the Lego IDE (elementary school era).
- **Origin story (one line max):** Switched schools within 4 days at age 10 to join a robotics lab. 10 years of robotics since.

### Work experience

- **Research Assistant — MTEC Institute, TU Hamburg (May–Aug 2024):** Autonomous sailing boats. 3D tools, servo-calibration process, wiring documentation, modified Dijkstra pathfinding, state machine for reliable map movement, technical support for master students.
- **3D Printing Engineer — BOYSER s.r.o. (2021–2022):** Heat pump story above; printer-fleet maintenance; designed promotional products.
- **Project Developer (internship) — Vectorealism, Milan (2022):** Redesigned educational Raspberry Pi robots used at a Milan university; supervised implementation and manufacturing of new parts.
- **Robotics Trainer — ABC-Centrum Prešov (2022):** Taught robotics and algorithmic thinking to 15 students.
- **Team Leader — Robotics Team Prešov (2020–2023):** Weekly meetings, workload distribution, school/company funding cooperation, deadlines.
- **Erasmus VALT project:** 5 educational videos with 5 European partner schools (Greece, Sweden, France, Bulgaria, Czechia).

### Skills (for a compact skills strip — no skill soup)

CAD: Autodesk Inventor, Fusion 360 · PCB: Autodesk EAGLE, home prototyping/soldering · Simulation: NI Multisim · Embedded: C/C++, Arduino, Raspberry Pi, PLC, FPGA, MyDAQ/MyRIO · Industrial: Siemens TIA Portal, LabVIEW · Manufacturing: FFF/FDM 3D printing, photogrammetry

### Current status

- B.Sc. Engineering Science (Mechatronics direction), TU Hamburg, since Oct 2023 — chosen strategically for its startup ecosystem; active in startup orgs/events.
- Goal: join a top accelerator program; **ready to relocate to San Francisco**; EU citizen.

## Content acceptance

A 90-second mobile reader should identify the top three achievements with evidence, end-to-end hardware depth, agency under pressure, the future startup/relocation goal and a working contact path. Every published factual claim needs a source; all asset/CTA references must resolve or have a deliberate fallback. Proofread visible strings, captions, metadata, CV and source attributions together.

## Production modal block authoring — Stage 7B.4

Existing project fields and achievement/collaboration Markdown require no rewrite. Each public modal data type additionally accepts optional ordered 'chapters: StoryChapter[]'. Omit it to use the domain's legacy adapter; supply it to use independently optional reusable blocks. Types live in 'src/components/story-modal/types.ts'. Each chapter defines id, optional nav/title, optional hero, enabled and ordered blocks. Disabled/empty chapters and blocks leave no navigation dot. The top-level title remains visible without hero photographs. The explicit hero chapter may contain ordinary blocks; no body-block type depends on chapter name or position.

The approved [18-block field contract](public/test-samples/project-modal/CONFIGURATION.md#supported-body-blocks) supplies the payload fields; production uses the same block renderers and behavior. Production asset URLs resolve against the website root: use /images/... or another existing absolute public URL rather than the standalone sample's relative asset paths. Paragraphs support escaped text plus strong/em only. Markdown remains a legacy adapter capability, with existing indexed IMAGE/VIDEO conventions and collaboration URL media preserved. Domain metadata, achievement impact and collaboration logos/website links remain adapter responsibilities.
