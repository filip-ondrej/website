# ProjectModal prototype — content configuration

Canonical sample: `public/test-samples/project-modal/`. The default robotics record is `content.js`; data-only examples are in `configurations.js`. Production project records and modals do not consume this experimental format yet.

Preview the records without changing rendering components:

- Current comprehensive robotics case: http://localhost:3000/test
- Minimal: one chapter, one block: http://localhost:3000/test?configuration=minimal
- Medium: three chapters, C and Python: http://localhost:3000/test?configuration=medium
- Explicit comprehensive selection: http://localhost:3000/test?configuration=comprehensive

The standalone sample also accepts `?configuration=medium` on its `index.html`. The same-origin frame reads the parent query for selection; the `/test` wrapper is unchanged. Unknown selections fall back to the current robotics example. There is no new navigation UI on the portfolio.

## Record structure

```js
const project = {
  title: 'Rook — from sketch to motion.',
  hook: 'Optional introductory description.',
  meta: ['PERSONAL BUILD', 'ROBOTICS / REV B', '2026'],
  hero: [
    { src: 'assets/rook/rook-built.jpg', alt: 'The assembled robot.',
      caption: 'Optional fullscreen caption.' },
  ],
  chapters: [
    { id: 'opening', nav: 'INTRO', title: 'Introduction',
      hero: true, blocks: [] },
    { id: 'making', nav: 'BUILD', title: 'Making the machine', blocks: [
      { type: 'overview', heading: 'What was built.',
        paragraphs: ['Body text with optional <strong>emphasis</strong>.'] },
      { type: 'photo', src: 'assets/rook/rook-pcb.jpg',
        alt: 'The carrier PCB.', caption: 'Optional caption.', width: 'wide' },
    ] },
  ],
};
```

`title` supplies the dialog's accessible name. `hook`, `meta`, `hero` and all content blocks are optional. `chapters` is the ordered list of actual chapters. The renderer does not invent an INTRO dot, section name, navigation label or required conclusion.

## Chapters, ordering and optional content

- Give chapters unique stable `id` values, suitable for HTML IDs. Avoid the sample's `case-*`/`preview-*` IDs and the generated `<chapter-id>-content` ID. Navigation targets use those IDs; titles and labels can change independently.
- `title` is the visible chapter heading. `nav` is the short navigation label. If `nav` is absent it falls back to `title`, then `id`; absent IDs receive `chapter-1`, etc. Explicit IDs and concise labels are recommended. Long/extra labels scroll in their own lane when needed, preserving Close.
- Array order determines chapter order and block order. The ordinary chapter numbers follow their rendered order. No chapter ID selects a special engineering component or conclusion layout.
- Set at most one chapter's `hero:true` to present the record's hero gallery there. This chapter is explicit data, can be renamed/reordered, and receives one ordinary navigation dot. Its optional `blocks` appear immediately after the hero. The invitation targets that content or the next present chapter. When no hero images are supplied, that chapter behaves as an ordinary chapter if it has blocks, or disappears if empty.
- Without a `hero:true` chapter, top-level gallery images do not generate a hero or navigation dot. This makes a text-only project a complete configuration.
- Remove a block/chapter or set `enabled:false`. Empty and unsupported blocks are skipped; a chapter with no usable blocks and no rendered hero is skipped. Navigation is generated exclusively from the remaining chapter list, in that order. There is no empty placeholder dot.
- Any supported block may appear in any chapter, including the hero chapter. Blocks have no chapter-specific placement rules. The minimal/medium/comprehensive fixtures and reordered/renamed cases were verified with the same renderer, including all 18 types in arbitrary ordinary and hero chapters.

## Supported body blocks

All rows below accept `enabled:false`. Text and attribute values are escaped; only `<strong>` and `<em>` are supported in narrative paragraph strings. Do not supply arbitrary HTML.

| `type` | Content fields | Optional presentation / behavior |
|---|---|---|
| `overview` | `paragraphs: string[]` and/or `heading` | `eyebrow` |
| `story` | `paragraphs: string[]`, `heading` and/or `subheading` | Native chapter heading and // subheading styles |
| `facts` | `items: [[label, value], …]` | Definition pairs |
| `cards` | `items: [{label, text}, …]` | First item challenge, subsequent items outcome style |
| `metrics` | `items: [[value, unit, label], …]` | `note`; native numeric reveal |
| `specs` | `items: [[label, value], …]` | `title`, `note` |
| `photo` | `src`, `alt` | `caption`, `width:'wide'`, `technical:true` for contained diagrams |
| `pair` | `images: [{src, alt, caption?}, …]` | `width:'wide'`; stacks on phones |
| `gallery` | `images: [{src, alt, caption?}, …]` | `width:'wide'`; homepage controls and crossfade |
| `video` | `src`, `poster`, `captions` (WebVTT URL) | `caption`; inline controls, preload none |
| `cad` | `model`, `poster` | `title`, `text`, `width:'wide'`, `upAxis:'Z'` for Z-up OBJ/STL |
| `code` | `code: string` | `filename`, `language`, `previewLines`, `collapsible:false`, `download` |
| `downloads` | `items: [{title, href, meta?}, …]` | `title`; natural button widths, row wraps |
| `links` | `items: [{title, href, label?}, …]` | External links open in a new tab |
| `results` | `columns: string[]`, `rows: string[][]` | `title`, `note`; first cell is the row heading |
| `quote` | `text` | `by`, `role` |
| `insight` | `heading` and/or `paragraphs` | Optional centered editorial conclusion |
| `closing` | `text` | `note`; Back to Start follows the first present chapter |

Use the complete examples in `content.js` for payload details. Keep table rows aligned with their column count, arrays nonempty, `previewLines` a positive integer and asset URLs local or valid external destinations. This is a prototype configuration contract, not a CMS schema validator.

## Code and technical media

Code languages: `cpp` / `c++` / `arduino` / `cc` / `hpp`, `c` / `h`, `python` / `py`, and `json`. Omitted/other languages render escaped plain text. C/Python highlighting is an inert lexical tokenizer for comments, strings, keywords and numbers; Python f-string interpolation is colored as one string. It does not execute, compile or validate code. Copy always returns the original source text. Longer snippets collapse after 12 lines by default; `previewLines` changes that threshold, `collapsible:false` disables folding, and `download` supplies an optional original source file.

All hero/inline/gallery images open the same viewer. Wheel/pinch zooms from 1× to 8×; drag pans when zoomed. Double-click/double-tap toggles zoom; +/- keys zoom and 0 or the percentage button resets. A new gallery image starts at 1×. Arrow keys/buttons retain gallery navigation; an unzoomed swipe changes photos. Escape/X/backdrop close the photograph, restore focus and retain the exact story scroll position. Image transforms preserve aspect ratio and pan bounds; resize refits the base image.

CAD remains lazy and event-driven. Fitting derives from projected part bounds in both viewport dimensions, including exploded offsets; Reset/Top/Front/Explode refit, and resize preserves relative zoom. Key/fill lighting improves face separation. Controls and native story wheel scrolling are preserved. For actual export formats, units and model preparation, see [CAD workflow](assets/rook/build-notes.md#practical-workflow-for-actual-cad-exports).

The current robotics photos, geometry, firmware and simulation remain illustrative fictional content. Configuration validation here establishes rendering flexibility, not hardware performance or physical-device certification.
