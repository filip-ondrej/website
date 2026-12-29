# Editing the portfolio

**Stage 10B.1 is a working copy for review.** Editing these files does not change the website yet. The site still uses its original files. Keep both sets until the switch is approved. Record any edits made to either set so they can be reconciled.

## Find the right file

| To edit | Open |
|---|---|
| Name, navigation, page headings and default metadata | [site.json](site.json) |
| Opening question, subtitle and four image layers | [hero/hero.json](hero/hero.json) |
| Film introduction, preview and full video | [film/film.json](film/film.json) |
| Journey title, chapter lines, filters and hints | [journey/section.json](journey/section.json) |
| Graph entries and their story links | [journey/events.json](journey/events.json) and `journey/achievements/<slug>/achievement.md` |
| Project heading, archive invitation and page metadata | [projects/section.json](projects/section.json) |
| One project, including its card copy and story | `projects/<slug>/project.md`, for example [Rescue Line](projects/robocup-line/project.md) |
| Partner heading and tape, organisation, logo or story | [collaborations/section.json](collaborations/section.json) and `collaborations/<slug>/collaboration.md`, for example [MTEC](collaborations/mtec/collaboration.md) |
| Press heading and video controls | [press/section.json](press/section.json). All five sample records are in `_fixtures/press/`. |
| Closing invitation, contact links, CV and yearly photos | [contact/contact.json](contact/contact.json) |
| Proposal page, portrait and form wording | [collaborate/page.json](collaborate/page.json) and [collaborate/form.json](collaborate/form.json) |

Keep JSON text in double quotes and preserve list order. Separate title or caption lines often mark intentional breaks. The calendar link in Contact also supplies the navigation booking destination. Keep form option values distinct from their display labels. Other combines the unique proposals in first-use order.

## Prepare a project

1. Copy the [project template](_templates/project/project.md) into a new folder such as `projects/my-project/project.md`. Use letters a–z, digits and single hyphens. The folder name is the permanent identifier. There is no registration list.
2. Fill in the fields between the two `---` lines. Keep the full title and short description. Quote the date as `"2022"` or `"2022-07"` according to the evidence. Choose a square tile size of 3, 2 or 1. Omit `featured` for archive only. The three homepage positions are 1, 2 and 3, each used once. Tags are optional.
3. Put the first photo in `images/` beside the file and set `cover` to its relative path, for example `images/cover.jpg`. If using a gallery, start with the cover. Keep the photo order. The optional `mosaicRank` on an image records its position in the existing archive collage.
4. Use `home` for short homepage copy and `archive` for the archive version. Focal points such as `"50% 60%"` follow the archive gallery, left to right. The future archive will sort by size (largest first) and date (newest first), then by folder name A–Z. Different tile sizes can interlock.
5. Write any story below the second `---` line. Keep existing headings, image references and optional fields intact. Stage 10B.2 will settle how to write the 18 detailed story blocks. Stage 10B.3 is the proposed connection to the site, subject to approval. Discovery and publishing are still pending.

## Media and shared files

Create folders only when needed. Use `images/` for original photos, layers, logos and posters, `videos/` for local clips and caption tracks, `models/` for 3D previews, `code/` for source files and `downloads/` for files to offer visitors, including CAD originals. Keep hosted video links as URLs. Leave generated thumbnails, WebPs and mosaics out of these folders.

Paths start at the file that uses them. Each `../` goes up one folder. Keep a shared original with its owner. The proposal portrait references Hero layer 1 and the Sydney archive references the Journey podium photo. The four Hero layers are separate editable files even though their bytes currently match.

Keep missing paths visible until the authentic files arrive. Only 2018 has a Contact photo. Other years retain their current website URLs. The CV and some project and achievement photos are missing too.

## Records, templates and comparisons

- Section folders contain the current editorial records. Some facts still need confirmation. Keep graph months fractional and in order. An event’s `article` matches an achievement folder. A partner can have a logo without a story. Keep `tileName` separate from a longer story name.
- `_templates/` contains starting files and two preserved legacy examples. Treat the old instructions and example claims in the achievement and collaboration templates as historical. Ignore the old registration steps. Use supplied evidence only.
- `_fixtures/` keeps the 13 sample projects, the old archive variations and note, the five provisional Press items and the Boyser preview link. The preview points to a sample organisation. It is not a Boyser story. The comparison fields `legacyPosition`, `matrixGallery` and `effectiveGallery` document the old order, declared slides and slides actually shown.
