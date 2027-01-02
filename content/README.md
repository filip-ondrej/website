# Editing the portfolio

**Press and Contact photos are connected to the website.** Rebuild to see changes. All other sections are working copies for review. Keep their existing website files in place and record edits to either copy until the switch is approved.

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
| Press heading and video controls | [press/section.json](press/section.json). Each video has its own `press/<slug>/press.md`, for example [Reflex](press/reflex-robotics-spse-presov/press.md). |
| Closing invitation, contact links, CV and yearly photos | [contact/contact.json](contact/contact.json) |
| Proposal page, portrait and form wording | [collaborate/page.json](collaborate/page.json) and [collaborate/form.json](collaborate/form.json) |

Stage 10B.2 synchronized both Film links with the website. Keep the background and fullscreen choices separate. Use a numeric Vimeo link such as https://vimeo.com/1258525162. Press has its own video settings.

Keep JSON text in double quotes and preserve list order. Separate title or caption lines often mark intentional breaks. The calendar link in Contact also supplies the navigation booking destination. Keep form option values distinct from their display labels. Other combines the unique proposals in first-use order.

## Edit a Press video

Open its `press.md` and keep the folder name stable. Use the [Press template](_templates/press/press.md) when replacing an entry. Set `title` and `source` exactly as they should appear, including accents. Use a four-digit `year` and each `order` from 1 to 5 once. The site generates 01–05 automatically in that order.

Keep the full wording in `title`. For an optional shorter version, add a line such as `shortTitle: "Education Ministry Award"` directly below it. The card uses this only when the full title would wrap. Omit the line to keep the full wording at every width. Either version can wrap on very narrow screens.

Set `provider` to `"vimeo"` or `"youtube"`. Put just the quoted ID in `videoId`, for example `"1258581795"` or `"krTMeFxWs28"`. The preview and full player use that same record. Check that the provider allows embedding on the website. The Promo film is independent.

## Prepare a project

1. Copy the [project template](_templates/project/project.md) into a new folder such as `projects/my-project/project.md`. Use letters a–z, digits and single hyphens. The folder name is the permanent identifier. There is no registration list.
2. Fill in the fields between the two `---` lines. Keep the full title and short description. Quote the date as `"2022"` or `"2022-07"` according to the evidence. Choose a square tile size of 3, 2 or 1. Omit `featured` for archive only. The three homepage positions are 1, 2 and 3, each used once. Tags are optional.
3. Put the first photo in `images/` beside the file and set `cover` to its relative path, for example `images/cover.jpg`. If using a gallery, start with the cover. Keep the photo order. The optional `mosaicRank` on an image records its position in the existing archive collage.
4. Use `home` for short homepage copy and `archive` for the archive version. Focal points such as `"50% 60%"` follow the archive gallery, left to right. The future archive will sort by size (largest first) and date (newest first), then by folder name A–Z. Different tile sizes can interlock.
5. Write any story below the second `---` line. Keep existing headings, image references and optional fields intact. The format for the 18 detailed story blocks is still pending. Project discovery and publishing still need approval.

## Media and shared files

Create folders only when needed. Use `images/` for original photos, layers, logos and posters, `videos/` for local clips and caption tracks, `models/` for 3D previews, `code/` for source files and `downloads/` for files to offer visitors, including CAD originals. Keep hosted video links as URLs. Leave generated thumbnails, WebPs and mosaics out of these folders.

Paths start at the file that uses them. Each `../` goes up one folder. Keep a shared original with its owner. The proposal portrait references Hero layer 1 and the Sydney archive references the Journey podium photo. The four Hero layers are separate editable files even though their bytes currently match.

Keep missing paths visible until the authentic files arrive. Add Contact photos directly as `contact/images/YYYY.webp` and rebuild. The same soft shading appears behind the caption for every year. The CV and some project and achievement photos are missing too.

## Records, templates and comparisons

- Section folders contain the current editorial records. Some facts still need confirmation. Keep graph months fractional and in order. An event’s `article` matches an achievement folder. A partner can have a logo without a story. Keep `tileName` separate from a longer story name.
- `_templates/` contains starting files and two preserved legacy examples. Treat the old instructions and example claims in the achievement and collaboration templates as historical. Ignore the old registration steps. Use supplied evidence only.
- `_fixtures/` keeps the 13 sample projects, the old archive variations and note and the Boyser preview link. The preview points to a sample organisation. It is not a Boyser story. The comparison fields `legacyPosition`, `matrixGallery` and `effectiveGallery` document the old order, declared slides and slides actually shown.
