# Content guide

This document owns mission, copy rules, content locations and the owner-supplied fact bank. [STYLE_GUIDE.md](STYLE_GUIDE.md) owns presentation; [ROADMAP.md](ROADMAP.md) owns unfinished work. Repository cleanup does not change published content or media.

## Audience and voice

Convince EF, YC and Founders Inc. recruiters, founders and collaborators within a **60–90 second skim** that Filip builds hardware end to end, ships quickly, learns under pressure and is building toward a startup. Positioning: a hardware engineer with a decade of competition/building experience, from PCBs to autonomous robots. Evidence, commercial work, leadership and external validation must support that impression.

- Prefer numbers, concrete outcomes and attributed external proof over self-praise. Verify dates, rankings, quantities and source quotations.
- Use at most two short sentences per prose block; longer stories still need short paragraphs, H2 chapters and H3 subchapters.
- Labels are short/uppercase; body copy is clear English with active verbs. Use bold for load-bearing phrases and quotes for attributed third-party voices.
- No invented metrics, unsourced dialogue or placeholders presented as achievements. Draft examples must be removed or deliberately withheld before release.
- Existing section order is preserved; the old goal's suggested content map does not authorize section additions/reordering. GitHub's absence is intentional. Make contact, future goal and top achievements easy to find.

## Current records and renderers

| Domain | Edit content here | Contract / limitations |
|---|---|---|
| Homepage projects | `src/data/projects.ts` → `PROJECTS` | `id`, `title`, optional numeric `year`, `blurb`, `images`, optional `tags`. Rich fields: `hook`, `overview`, `challenge`, `outcome`, `metrics`, `story`, `takeaway`, `videos`, `documents`. ProjectModal omits absent optional sections. |
| Project matrix | Same file → `PROJECT_MATRIX_PROJECTS` | Adds square `size: 1 \| 2 \| 3`. Currently spreads/overrides homepage records and contains temporary entries. Update data, not `ProjectsMatrix.tsx`; canonical identity/facts must agree across both views. Dense packing still depends on composition/order. |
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

Adding a collaboration today: copy `_template.md` to a new slug, fill optional metadata/body, add the matching tile/storySlug and verify the referenced files. Adding an achievement: copy its template, keep id/filename aligned, then add/link the graph event. Adding a project: add data and select/override its matrix presentation. Do not change components simply to populate supported fields. Fully content-only press/footer authoring and build-time schemas/manifests remain roadmap work.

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

Boyser currently opens the live `_template.md` preview; matrix/press contain placeholders. Keep these records/templates during cleanup, but replace or exclude them for launch. Footer gallery currently lacks nine year images; six project and six achievement images are also referenced but absent. CV and `/collaborate` remain missing. The bank's “current status” is historical and needs an owner update; EU citizenship alone is not evidence of US work authorization.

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
