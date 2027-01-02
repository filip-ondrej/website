# Content guide

[Project overview](../README.md) · [Publication decisions](ROADMAP.md#publication) · [Design](STYLE_GUIDE.md)

## Stage 10B.1 authoring copy

Open the [editing guide](../content/README.md) to find the new files. The eight sections use JSON for fixed copy and individual Markdown files for records. A project folder holds its metadata, story and original media. The base record supplies provisional facts. Check the comparison fixtures before resolving differences. Preserve missing paths, fractional event months, separate Hero layers and the original order of galleries and logos.

The production sources below remain active. Record edits to either copy so they can be reconciled. [Stage 10B.2](HANDOVER.md#stage-10b2) covered the Promo URL only. The 18-block syntax still needs owner review. [Press](HANDOVER.md#stage-10-press) and Contact photos read the authoring tree at export.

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

Keep the closing invitation exactly **READY WHEN YOU ARE ;)**. Its two unbroken phrase groups are “READY WHEN” and “YOU ARE ;)”. The four spaces count toward typing time. Verify the full 17 visible glyphs, including both punctuation marks. Keep the accessible navigation heading “Contact” separate from the decorative lettering.

Homepage media contract: featured gallery frames stay 16:9 and their photos use proportion-preserving crops to fill the frame. The complete bordered tiles are 1:1 with current concise content, including 320px. Original image files, full modal views and shared records remain unchanged. Review crops and text fit whenever changing the selected media or caption lengths. The archive keeps its separate dominant 5×5 mosaic composition.

| Domain | Current production source | Contract / limitations |
|---|---|---|
| Promo film | `src/components/02_PromoVideo.tsx` | The homepage uses both defaults. Mirror `backgroundVideoUrl` and `fullscreenVideoUrl` separately in [film.json](../content/film/film.json). Both use https://vimeo.com/1258525162. Use the numeric URL form for the current extractor. Keep Press separate. |
| Homepage projects | `src/data/projects.ts` → `PROJECTS`, selected by `HOMEPAGE_FEATURED_PROJECT_IDS`; tile copy in `HOMEPAGE_PROJECT_COPY` | Edit the ordered three-ID tuple to choose homepage projects; edit each ID's `{title, caption}` in the copy map for concise square-tile presentation. Missing copy falls back to the full shared title/blurb and can add height for legibility. Stage 4A provisionally retains Thailand, Sydney and Rescue Line; no final flagship decision. Short captions condense existing facts only; original `PROJECTS` title/blurb, galleries, tags and modal/matrix records stay intact. Shared fields: `id`, `title`, optional numeric `year`, `blurb`, `images`, optional `tags`. Rich fields: `hook`, `overview`, `challenge`, `outcome`, `metrics`, `story`, `takeaway`, `videos`, `documents`. |
| Homepage archive mosaic | Same file → `PROJECT_ARCHIVE_MEDIA` | The six-source pool repeats across 25 square-cropped cells in the current 5×5 mosaic. Use `node scripts/generate-project-mosaic.mjs --grid-5x5` (Node ≥22.18) for current 800/1600px WebPs; earlier options/outputs and originals remain intact. Twenty-five tiles do not imply twenty-five distinct projects. Direction B uses exactly “[04] · 2016–2026”, single-line “ALL PROJECTS” and “VIEW PROJECT ARCHIVE”, paired with the existing collaboration-tab open glyph on hover/focus. One whole-card `/projects` link, no separate button. Archive accents use the established light-gold palette without orange stops. |
| Project matrix | Same file → `PROJECT_MATRIX_PROJECTS` | Adds square `size: 1 \| 2 \| 3`. Currently copies four shared records by position and adds thirteen placeholders. This layout fixture is unsuitable for publishing. Archive short titles and focal points are keyed by ID in `src/app/projects/presentation.ts`. |
| Collaboration tiles | `src/data/collaborators.ts` | `name`, optional `logo`, `href`, `caption`, `storySlug`. Only `storySlug` enables story interaction. Logo-only tiles remain noninteractive. |
| Collaboration stories | `public/content/collaborations/<storySlug>.md` | Copy `_template.md`. Frontmatter: `name`, `description`; optional `established`, `duration`, `role`, `location`, `outcomes`, `tags`, `images`; Markdown body is story. First image is hero, otherwise logo fallback. Tags are reserved, not rendered. The loader normalizes integer established years to strings. |
| Timeline | `src/data/graphData.ts` | `year`, `month`, `level`, `impactType`, `category`; optional `dotSize`, `article`, `significant`. Fractional months are intentional ordering coordinates. `article` references an achievement filename without `.md`. Same-month events must still have distinct identities. |
| Achievement stories | `public/content/achievements/<article>.md` | Copy `_template.md`. `id`, `title`, `date`, optional `age`/`location`, `images`, optional `videos`, `tags`, `hook`, `pullQuote`, `challenge`, `outcome`, `metrics`, `insight`; body is story. Keep article slug and id consistent. Impact currently comes from the matching graph event. |
| Press | [Five individual records](../content/README.md#edit-a-press-video) and `content/press/section.json` | `src/lib/readPress.ts` validates the folder slug, order 1–5, year, title, optional nonblank `shortTitle`, source, provider and quoted videoId. Keep `title` as the full wording for the heading and player. Only the visible heading can use the shorter wording. The homepage renders the sorted entries with derived indices. See [title fit](HANDOVER.md#press-titles). Vimeo and YouTube share the existing modal. |
| Footer/media | `src/components/09_ContactFooter.tsx`, `content/contact/images/` | Add YYYY.webp for listed years. Captions remain component-local and share a lighter radial backing. Preserve originals; validate year/caption relationships before release. |

The two `load*.ts` functions fetch public Markdown and parse frontmatter with gray-matter. They validate the fields currently consumed, default optional values and preserve the fallback on invalid responses. Verify media separately. Unused manual `getAll*` lists/preload exports have been removed. There is no generated manifest yet.

## Story and media conventions

- Keep the accessible names “Close photograph”, “Close video” (Promo) and “Close” (Press and story header) on their buttons. The rotating X is decorative. Project videos use native controls and fullscreen. The local robotics clip is a development example only.
- The [media backdrop](STYLE_GUIDE.md#motion-dialogs-and-interaction-contracts) belongs to the viewer. Keep original photographs, captions and player URLs intact. No blurred image variants or baked-in darkening are needed.
- Public paths begin `/images/…`, `/timeline/…`, etc.; the corresponding files live under `public/`. Keep source PNG/JPG files even when runtime selects WebP.
- `npm run img` currently covers hero layers and footer year images. It writes neighboring WebPs; it is not an all-project image pipeline.
- Achievement/project stories support literal **`![IMAGE-1]`** tokens through their paragraph renderers. Indices access `images[n]` directly: `images[0]` is the hero, `IMAGE-1` is the next image. Story entries can use `path#caption`; that legacy encoding is not a universal gallery/hero convention.
- Project `![VIDEO-0]` accesses a `videos` record (`src`, optional `poster`/`caption`); current project video rendering uses native video. Project document links are `{label, href}`. Achievement `videos` is loaded but does not have the same complete renderer contract; do not assume project parity.
- Collaboration body media uses standard Markdown: `![caption](/images/example.jpg)`; Vimeo/YouTube URLs in the same syntax produce embeds. Other story renderers do not share that custom URL/provider handling yet.
- Target later convergence: explicit media records with alt, caption, poster, dimensions/provider and standard Markdown embeds, with adapters for legacy tokens. Do not migrate syntax without preserving existing renderer behavior.
- Missing media must eventually render deliberate empty states. Current renderers can show broken images. A passed build is not media validation.

Adding a collaboration today: copy `_template.md` to a new slug, fill optional metadata/body, add the matching tile/storySlug and verify the referenced files. Adding an achievement: copy its template, keep id/filename aligned, then add/link the graph event. For future project work, keep facts and story media in PROJECTS. The current matrix does not automatically include new records. Do not change components simply to populate supported fields. Footer authoring and wider build-time validation remain roadmap work.

## Collaboration form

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

Changing role clears the role detail, proposal selection and proposal detail. Reselecting the same role preserves the answers. Changing proposal clears its own detail. Keep the client options and static names synchronized.

### Feedback copy

| State | Button | Visible status |
| --- | --- | --- |
| Initial or ready | Submit Proposal | None |
| Invalid attempt | Submit Proposal | Please complete all required fields |
| Sending | Sending… | Sending your proposal… |
| Accepted response | Submitted | Thank you. Your proposal was submitted. |
| Failure | Submit Proposal | Couldn’t confirm submission. Your answers are still here. Please try again. |

After blur or an invalid attempt, associate empty-field instructions with their controls for screen readers. Keep them visually hidden. Only a nonempty malformed email shows “Invalid email” beside its label. Corrected fields clear immediately. LinkedIn stays unmarked when empty.

**Filip successfully tested email delivery.** Keep field names, options, feedback and submission handling synchronized with the static definition. Retain visual sign-off and portrait replacement as separate editorial checks. See [Netlify setup](../README.md#netlify-forms).

## Story acceptance

Published projects and achievements require at least one hero photograph. Collaboration heroes may use a photograph, original logo treatment or compact text. MTEC is valid without a photo. Use the minimum-photo validator and full publication check separately. Fictional Rook and earlier Kestrel examples are development references only.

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

Boyser currently opens the live `_template.md` preview. The matrix contains placeholders. The five Press records use the owner’s supplied titles, years and broadcasters. The 2024 award listing does not settle discrepancies in the Journey files. Keep these records/templates during cleanup, but replace or exclude them for launch. The footer gallery still needs 2020–2025. Six project and six achievement images are also referenced but absent. The CV is missing. Verify proposal delivery on Netlify before launch. The bank's “current status” is historical and needs an owner update. EU citizenship alone is not evidence of US work authorization.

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

### Current status in the historical fact bank

- B.Sc. Engineering Science (Mechatronics direction), TU Hamburg, since Oct 2023 — chosen strategically for its startup ecosystem; active in startup orgs/events.
- Goal: join a top accelerator program; **ready to relocate to San Francisco**; EU citizen.

## Content acceptance

A 90-second mobile reader should identify the top three achievements with evidence, end-to-end hardware depth, agency under pressure, the future startup/relocation goal and a working contact path. Every published factual claim needs a source; all asset/CTA references must resolve or have a deliberate fallback. Proofread visible strings, captions, metadata, CV and source attributions together.

## Production modal block authoring — Stage 7B.4

Existing project fields and achievement/collaboration Markdown require no rewrite. Each public modal data type additionally accepts optional ordered 'chapters: StoryChapter[]'. Omit it to use the domain's legacy adapter; supply it to use independently optional reusable blocks. Types live in 'src/components/story-modal/types.ts'. Each chapter defines id, optional nav/title, optional hero, enabled and ordered blocks. Disabled/empty chapters and blocks leave no navigation dot. The top-level title remains visible without hero photographs. The explicit hero chapter may contain ordinary blocks; no body-block type depends on chapter name or position.

The [18-block reference](../dev/test-samples/project-modal/CONFIGURATION.md#supported-body-blocks) describes the standalone example. Check production types and renderers against the [Stage 10A inventory](HANDOVER.md#stage-10a). Both fetched Markdown loaders currently discard chapters. Explicit chapters replace the legacy body, including its document and website links. Some typed fields are ignored and some labels refer to the fictional fixture. Production asset URLs resolve against the website root. Paragraphs support escaped text plus strong/em only. Markdown remains a legacy adapter capability, with existing indexed IMAGE/VIDEO conventions and collaboration URL media preserved. Domain metadata, achievement impact and collaboration logos remain adapter responsibilities.
