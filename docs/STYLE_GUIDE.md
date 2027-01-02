# Visual identity and design decisions

[Overview](../README.md) · [Technical contracts](../AGENTS.md#protected-runtime-dependencies) · [Authoring](CONTENT_GUIDE.md)

## Identity and composition

Dark, calm, engineered. Evidence and numbers carry the portfolio; technical structure is visible through indices, hairlines, cages, tapes and the continuous journey line. Preserve this identity during consolidation and future responsive work.

Use 1440 × 900 CSS pixels for composition review. Preserve each surface’s established layout and motion. Check both gutters, short windows, keyboard focus, reduced motion and reflow in both directions from 320 to 3840px.

## Approved responsive architecture — stage 1

`src/app/responsive.css` owns the canonical `--r-*` tokens. At the default 16px root, `V` is CSS viewport width, `C=min(V,2560)`, `D=max(V−1920,0)`, `T=min(V,1920)/1440 + .32D/(D+1440)`, and `S=clamp(.875,T,1.653333)`. The root is stable at `100%`; browser zoom and the user's base font preference remain available.

- The centered composition caps at **160rem (2560px)**; media grids independently cap at **140rem (2240px)** and reading text at **62ch**. Backgrounds remain full width. The opening sequence and approved project section use this frame.
- Desktop local rail `R=min(C/14.4,100S)`; content inset `I=max(R+100S,(C−2240)/2)`. Titles/cards share `I`; the crossing-to-title gap equals `I−R`. CSS positions the actual anchor markers; JavaScript reads them through the existing registry, without recreating the formulas.
- Rhythm is `4S × {2,3,4,6,8,12,16,24}` px. Lead `144S`, title trail/grid gap `48S`, section trail `96S`. Height follows content rather than viewport height.
- Type at 1440: section **95.04px / 700**, project title **24px / 700**, body **18px / 400**, labels **12px / 600**. Body/labels floor at **16/12px**; card titles at **22px**. The section display uses `95.04T` with a 48px floor, allowing narrow desktop headings to fit independently of the rhythm floor. Body line height stays 1.6; display .96. All existing copy is retained.
- Below **960px**, the rail/title gap/right gutter remain **32/32/32px**. Stage 4A refines card reflow to one/two columns based on actual grid width with a preferred 300px card minimum; it no longer forces one column throughout this range. Below **640px**, rails/title gap/right gutter become **20/28/20px** and the title groups into “THE PROJECTS / THAT WON / WORLD CUPS”. The 390px card remains 322px wide and is now 322px tall. Featured media uses 16:9 cover crops within square tiles. Existing crossfade, gallery controls, modal opening and hover/reveal timing remain.
- Active line thickness is `clamp(3,4S,6.614)` CSS px; baseline is half. Radius tokens follow the same scale; no new bloom is added to the core line. Portals retain their existing **14px** screen-space dissolve. Hairlines stay 1px.

Use `--legacy-rem` only for compatibility. Keep full-bleed cinematic surfaces distinct from bounded grids and reading widths.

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

## Homepage spacing at ProgressLine crossings

This replaces the earlier equal-total-gap rule. The horizontal ProgressLine is the visual divider. Measure from the last visible edge to the **center of the stroke**, then independently from that center to the next heading or artwork. Report both dimensions and the total. Keep each heading’s existing optical inset. Totals can vary with typography and title geometry.

| Home property | Comparable clearances | Responsive rule |
|---|---|---|
| `--home-cinematic` | Faded hero edge and released film edge to their respective crossings | Keep a compact 6rem approach. Grow with width and taper above the desktop range. Limit growth in short windows using 29.5svh with a minimum allowance for the stroke. Deduct the fade or existing stage inset only. |
| `--home-content` | Last plotted marks, last card border and tape edge to the next crossing | Blend the compact approach with the desktop unit scale. Restrict desktop growth using 23.5svh and allow for existing grid padding. The graph deducts its 4px or 23px tail and bottom padding. Cards deduct the trailing grid padding. Press starts at the tape edge. |
| `--home-pcb` | Press bottom stroke to first copper, last copper to the Contact stroke | Follow the shorter lower clearance. Use a 5rem floor, 12vw growth, the responsive unit cap and a 23svh short-window limit with a padding allowance. Deduct Press padding and the difference in transparent board edges above. The lower lead owns the shared amount directly. |

Keep the approach spread within 30 CSS px per group. Aim for equal copper clearances. At 1920 × 816 with a classic gutter the main approaches are about 192 / 191 / 191px and both PCB clearances are about 187px. Preserve title-to-content spacing inside sections, including the Journey-to-filters crossing. Do not add crossings between the statement and film, titles and cards, tape, Press controls or footer panels. The screenshot ruler scale is independent of CSS pixels.

V10 remains an accepted readability exception. Do not change the approved responsive compositions to disguise Home’s 1–2px marker overhang. Check both visual viewport movement and document width after any future marker work.

## Opening and navigation

- **Rail continuity:** opening, content-grid and legacy rails have named CSS viewport-inset tokens in `responsive.css`. Their coordinates intentionally differ during staged migration. Carry the incoming opening rail through the timeline's right entry and into its existing right-to-left crossing; carry the canonical content right rail through the graph exit and project entry/crossing; carry the project left rail into the collaboration crossing. Change rail families only on those intentional horizontal runs. Straight connectors no longer add horizontal steps. Legacy content, title insets, graph geometry, crossing IDs, portals, path mapping and controller behavior stay intact. Round legacy final X coordinates, including the right side, rather than rounding their insets first.
- **Cinematic Hero type:** above 1920px, `Q=clamp(0,(V−1920)/1920,1)` coordinates display size `89.6S + 44.15Q`, intro `22S + 4Q`, and copy-width allowance `760S + 280Q` CSS px at the default root. At 3840px the display is 180px and intro about 37.4px. At 3440px the display is about 169.1px. These roles remain inside the bounded frame and reading measure, clear of the portrait. The successful Hero type, copy/art geometry and immersion through 1920px remain unchanged.
- **Statement → film sequence:** retain the statement's content-driven layout and reveal. For every opening mode, film stage height is `H=min(viewport height, media height + 2×64S)`, centered sticky offset `T=(viewport height−H)/2`. Lead `L=T+50vh` compensates for that centering so growth begins on approach. Existing travel `D` remains 110vh, blended toward the existing compact `clamp(18rem,55svh,36rem)`. Section height is `T+H+max(0,D−L)+48S`, reserving the sticky offset through growth completion. Film width, 16:9 viewport, cubic scale, rise, opacity and player synchronization are unchanged. At the matched join view, statement-to-film space falls from 349→169px at 1100, 166→100px at 768 and 147→98px at 390. This deliberately refines film spacing at the 1440 reference too (361→221px), without changing the Hero or statement composition.
- **Tabletop boundary:** a permanent 9%-high bottom blend, bounded to 48–144px, ends in the next section's background. It spans the immersive artwork and remains independent of the existing 30% scroll-driven fade. Original layers, hands, portrait, parallax, zoom and fade timing are preserved. Reduced-motion captures verify the boundary without the scroll fade.

The compact density factor still blends opening rails, type and rhythm from 1100 to 768px. Portrait Hero retains normal-flow copy/art without a viewport-height floor. TitleReveal keeps its three animation groups and content-width emphasis fit; the latest focused correction keeps the complete invitation on one line. Hero parallax multipliers/zoom/fade, title threshold/blades/stagger and Promo fractional transform/same-paint activity/player lifecycle remain unchanged.

In the immersive hero, use the actual artwork box to detect ratios above 16∶9. Size the subject from the box height, anchored right and bottom. For each layer, widen only its left 40% of clear tabletop to fill the remaining span. Preserve the bottom-centered 1.12 zoom, the one-pixel join overlap, opacity, independent parallax, existing mask and both fades. Ordinary aspect ratios keep the approved composition.

Use two inset highlights on .glass-nav. Keep the translucent gradients, 28px blur, saturation, brightness, 1px bottom border and progress indicator. Leave the page directly below the hairline free of any external navbar shadow.

At 1000px switch to desktop. Preserve the 2560px cap, equal contiguous link areas, 12px label floor and compact interpolation up to 1400px. Keep permanent PROJECTS, add COLLABORATE only when measured space permits and retain all six indexed items in the menu. Keep the 44px MENU/CLOSE target, 260/240ms binary rewrite, 14px shortcut gap and 21px separation. The dropdown fills phones and caps at 420px from 640px aligned to MENU. Synchronize row opening with 60ms lead, 50ms stagger, 440ms rise and 800/380ms reveal/close. Preserve Escape, outside click, synchronous lock release, inert closure and reduced motion.

From 1000px, use 20 responsive units of inline padding per side on the desktop booking link. Keep the label centered, the right edge on its rail and the existing height. Below 1000px, fill the menu row.

Keep the booking label centered without an arrow on desktop and in the mobile disclosure. Preserve the booking link, binary wave and hover fill.

Keep animated display lettering decorative. Nonvisual section headings provide programmatic focus without adding a Tab stop, visible rectangle or layout height. The next interactive element keeps its own focus treatment. No changes to J03–J06, V01–V09 or the accepted V10 deviation.

Preserve the centered 280 × 2 px track, percentage, shimmer, four critical image URLs and font gate. Keep the 95% ceiling before completion, 0.35 approach with a 2.5 point minimum, 99.5 completion threshold and 120 ms hold. At reveal, enable interaction and let the original fixed cover fade for 600 ms with ease-out. Keep navigation tied to the same reveal mark. The page stays mounted at full opacity. Reserve only the scrollbar space actually released.

Static reading rules apply only when the startup marker is absent. They put project summaries and Press entries in normal flow without the interactive controls. Keep these rules isolated from approved hydrated geometry, type and motion.

The timeline gold line, timeline help face and the two gold words in Contact retain their three-second loops and existing easing. Pause them in place offscreen or in a hidden document. Resume on return. The desktop teaser keeps its original two-to-five-second availability window and two-second pulse. Pause its animation when outside the viewport without extending the window. Keep hover suppression and reduced motion. The typewriters, cursor, graphic geometry, anchor flow, ProgressLine and scroll behavior retain their approved rules.

## Timeline

Keep level 6, 50px crossing allowance and the upward single graph below 768px or portrait below 1100px. Use 140px base years, 2px gaps, expanded minimum max(base, 384px, (events+1) × 64px), 5px expanded gap, month and year columns on one side. Retain 460ms rAF expansion, deterministic year-local routing, coordinated leaders, all-direction joint search, 48-entry exact cache, two bounded retries and no partial publication. Keep the 14px help text at 1.5 line height within 26rem.

Preserve Rajdhani, label weight and active scale, the 44px help target, switch and impact legend. The portrait control row supplies its own width. Below 20.25rem the filter takes a centered row and the existing help floats below it. Below 17rem use two balanced lines per label at the same font size with 1.25 line height. The added row moves the plot and lower anchors together in normal flow.

Use a text underline in the caption’s existing color only for events with stories. Keep the dot’s focus treatment and the original leader, wipe, hover and expansion motion. No new icon, Tab stop or routing space.

Keep impact-colored glass, 13-unit Rajdhani text, the existing weight, 1.3 line spacing, dot hit areas, hover scale, 460ms expansion and leader-driven wipes. Keep every leader and enlarged caption inside its selected year.

For vertical plots under 320 CSS px wide, try ordinary wrapping first. In tight spaces allow 6 units of horizontal padding per side in place of 12, followed by measured discretionary word breaks where needed. The plot width excludes the rails and scrollbar. Preserve unbroken source names. Review these breaks at a 320px viewport with a classic scrollbar. Exact routes and line breaks may differ as the solver chooses a complete arrangement.

Keep the graph’s original label positions, impact colors, motion and transparent pointer hit circles. Keyboard focus uses a gold underlined year with a soft glow. A white circular stroke with a gold halo follows the article dot, using its existing dot and caption emphasis. The filter highlights the rounded track. Preserve the round information control.

## Projects and archive

**[Stage 10 Press](HANDOVER.md#stage-10-press).** Retain the existing index and year, title, 16:9 preview and broadcaster badge. Use the full [Press title](HANDOVER.md#press-titles) whenever it fits its own row on one line. Measure the full wording with matching typography and width independently of the visible choice. If needed, show the supplied alternative. Let the displayed title wrap naturally when space runs out. Never shrink or truncate text or select titles by viewport breakpoint. Measure the tallest card for the track so the adjacent badge stays visible. Preserve the existing typography, padding, control wrap, 1400ms slide and 250ms dialog exit. Both providers use the same visual treatment.

**[Stage 10B.2 Promo](HANDOVER.md#stage-10b2).** Only the video reference changed. Preserve the muted loop, fullscreen playback, 16:9 framing, scroll-linked scale and rise, same-paint draw and dialog behavior. Press retains independent video choices.

**Stage 10B.1 authoring copy.** The [working files](../content/README.md) preserve title groups, caption roles, independent Hero layers and slide focus. The component sources still drive the site. Future size, date and slug ordering applies before interlocking. Preserve within-size order and the existing layout across sizes. The earlier packing study did not validate a new visual order. See [handover](HANDOVER.md#stage-10b1).

Keep three featured tiles plus the single archive link. Use 1:1 cards, 16:9 cover crops, spare caption height, color-only tag transitions, 44px controls, 450ms dissolve, 5×5 neutral mosaic and gold invitation. Preserve shorter copy, hover and keyboard operation, focal points, full original story assets and downloads.

**20 December 2026.** The centred register and square matrix share tracks. Preserve equal outer spacing around the register, the 1.03x lift and the vertical content rail into the footer. The 3, 5, 6, 8, 9, 10 and 12 column layouts start at container widths of 0, 33, 50, 74, 108, 120 and 135rem. Keep 16:9 flagship and 3:2 smaller frames. Compact cards have two text rows and gallery controls only in the story.

Retain the square archive cards, 16∶9 feature frames, 3∶2 smaller frames, cover fit and presentation.ts focal points. Generate uncropped derivatives. Budget pixels for horizontal overflow, the 1.03 hover scale and device density. The two large feature cards use a 1152px starting candidate to retain small details. Preserve thin colored drawing lines with lossless WebP at the original resolution.

Keep the visible slide, pressed dot and story opener synchronized while the requested photo loads. Only the latest selection may start the existing 450ms opacity dissolve. Previously shown slides stay mounted for reverse navigation. The same arrows, dots, touch targets and card motion remain in place.

Retain project badge typography, reveal and counting motion. Project headings keep their existing layout and activate the preview without extra affordances or Tab stops. Preserve the readable 320px Home card height accepted under V10.

## Collaboration rail and Press

Keep the unpadded viewport-wide strip, thin bright tape and native swipe. Measure glyph insets from actual baselines. Preserve the one-line lower reference, independent of wrapping, mirrored portal offsets and phone enlargement. The line crosses the first rim and fades just before the opposite rim. Keep the rings aligned to the live tip. Press horizontal rules run edge to edge. The exit equals left rail plus complete cells times pitch. Preserve all five records, finite strip with wrapping controls and real vertical divisions.

Keep TRUSTED BY and THE BEST intact. Use a single line wherever both groups fit. The reveal mask accounts for the measured container, 20px left clearance and optical offset beside the rail. Allow the space within a group to contract only when necessary. Preserve glyph size, tracking, leading, weight, 800ms word motion and 80ms stagger. Keep the portal and Press reference independent of the wrapping.

Stage 9B.10 preserves the 6∶5 tile, unpadded contain fit, original masks, transparency and proportions. Leave the rail and its tapes in flow with the same dimensions before artwork arrives. Keep the 0.85 resting opacity, hover and focus treatments, stagger-free loading, 40px/s drift, 15px/s tape, 600ms dwell and reduced-motion policy. Do not restart or delay motion for image decoding.

The rail uses the existing visibility gate for movement and an independent 1,800px lead for image requests. The same tile owns focus before and after the image mounts. Keep the original and clone rows visually interchangeable. In static reading the original row displays the same marks on centered, contained backgrounds.

An actionable collaboration uses the existing card, corner glyph and caption. On keyboard focus the logo stays bright with a gold edge and lower inset highlight. Hold the original tile at center, including through reflow. Resume the existing drift on blur when motion is enabled. Avoid generic graphical focus rectangles. Keep the contact footer and its rails unchanged.

Preserve the open-ended Press strip, 16∶9 visuals, cell pitch, cage, existing controls and focus treatment. The current and next cards can be pointer targets even when a preview is cropped. For Tab, compare transformed card edges with the actual horizontal clip and allow 5px for the 2px outline and 3px offset. Keep the status of each stop current through the 1400ms glide, hover scaling, cancellation and reduced motion. The measured fit widths are examples only.

When keyboard focus needs vertical clearance on entry or reflow, allow 12px below the header and above the bottom edge. Return to the opener when possible, then a fully visible action or Next.

Keep the underlying black surfaces and existing controls for an initial reduced-motion visit. A live preference change pauses mounted previews in place. On return, resume only exposed previews. A video dialog suppresses its section’s loops through closing. Deliberate foreground playback remains available. No substitute artwork or changes to other motion.

An active video leaving native fullscreen requests the existing scroll and resize refresh. Closing or replacing the dialog cancels pending refresh work. An unavailable SDK must leave the frame and close button usable. Do not substitute footage in review captures.

## Board and footer

The closing Contact title follows scroll in both directions until completion. Finish at the first of 80% gated progress or the actual page limit, within one CSS pixel for rounding. A direct jump may skip the title's entry region. Type the remaining text at the original 75ms per character, including spaces, with half-delay deletion before completion. Retain the completed sentence on return. Keep the cursor blink and fade, the gold READY and wink, the two phrase groups and the existing gap to the footer. Reduced motion shows the whole heading without a cursor or shimmer.

Preserve original copper art, live reveal, right-rail bindings, height and responsive growth caps. Keep 16px minimum narrow clearance. Preserve five equal contact rows, ten year choices, one pressed year, 16:9 gallery and manual retry. Stack below 680px usable frame width. Hide the secondary tagline below 800px usable width.

Keep the 1.2∶1 footer panels at 680px of frame width and above. In the contact panel, reduce the extra value indent between 320 and 304px. Below 304px keep a single destination per link, with the category above and the arrow spanning both lines. Preserve the original type, hover colors, horizontal hover movement, focus treatment and gold gradient.

In the gallery, reserve 32px per year plus two outside rules. Below 322px of panel width use two rows of five. Keep the active type and top border. Inactive labels use at least 11px and 62% white. Use a single radial gradient on .info::before behind the caption group. Use 61%, 59% and 22% black at the center, halfway and 72% of the radius. Fade to transparent before the visible edges of the backing. Keep the photo free of brightness filters. Keep the 16∶9 crop and position, and brighten only the age and caption on a ready photograph. This supersedes the earlier always-inline contact and single-row year notes at narrow widths.

Selection changes the metadata immediately. A ready photo fades in using the existing 800ms ease for automatic selections and 800ms motion-settle for manual selections. The preceding photo fades out on selection. Keep the four-second schedule, picture hover pause, offscreen pause and reduced-motion behavior. A slow first response can leave the frame text-only until the photo is ready.

## Collaboration form

### Composition and breakpoints

- Preserve the existing navbar, single continuous left ProgressLine and shared contact footer. Keep the form open without an outer frame.
- **Desktop, 1360px and up.** Retain 45% invitation and 55% form after the existing gap. At 1360px “Community / organization” leaves about 14px of spare text space after padding, gap and chevron.
- **Narrow desktop, 1100px to below 1360px.** Start at 40/60 after the gap. Increase the invitation share linearly to 45% as the viewport approaches 1360px. Over this interval multiply the existing space-12 gap and space-8 inset beyond the content rail by a factor growing from one to two. At 1100px this leaves a 42px gap and a 334.52px square portrait in Edge. Keep the existing type tokens and portrait crop. The form retains at least 501px in the measured sweep.
- **Below 1100px.** Use a single centered grid track up to 42rem wide. The invitation and form share both edges. Inline start grows from 3rem to 4rem with 10cqw. Inline end grows from 1.25rem to 4rem with 15cqw minus 2rem. These insets reserve the left rail without switching at the field breakpoint.
- **Stacked invitation at least 26rem wide.** Keep the title and caption on the left and a square portrait in the right 40%.
- **Stacked invitation below 26rem.** Query the parent track to set the invitation grid. Split the space after the space-2 gap into 54% for the two-line heading and 46% for the 5∶6 portrait. Center the 16cqw heading vertically with gold “YOU.” on line two. Use the same small gap above the left-aligned caption, spanning both columns without a character-width cap. Keep the existing caption size and sentence break.
- **Field pairing.** Retain pairs from 640px. Stack all three pairs below 640px. At 639px and 640px the Edge touch profiles measured 511.27px and 512px for the form. Filip confirmed email delivery. Preserve submission behaviour during future visual changes.
- Apply the Hero gold gradient to **YOU.** including the period. Keep “OVER TO” white. The 700-weight heading scales to its container. On desktop the **temporary** homepage portrait uses a square frame capped at 450 responsive units, cover at 95% center, 1.09× scale from bottom center and a lower fade from 86%. Place the approved caption directly below, at most 39ch wide. Below 1100px use cover without extra scaling. The optional portrait focus variable belongs to the asset. Remove it for a centered replacement or adjust it after checking the new crop.
- Break the caption between the two sentences. Let each sentence wrap naturally on small screens.
- Name/Email, the selectors and the two Other inputs use a single viewport rule. A single Other always spans the row. The 36rem container query controls label tracking only. Keep LinkedIn and the resizable answers full width with counters beside the answer labels.

### Fields and menus

Use Rajdhani Regular (400) for entered text, selected values and options. Labels are uppercase at 600. Use subtle square hairlines, dark surfaces, muted white chevrons, neutral counters including the current count, and readable neutral validation. Focus brightens the border and turns the label white. Preserve the forced-colors outline. Keep filled and selected fields free of persistent gold.

Reuse the navbar disclosure opening and reverse fold, masks and stagger. Rows open over 440ms with 50ms stagger and close over 240ms with 20ms reverse stagger. Keep compact sentence case, normal tracking, fine separators and no indices or digit flicker in the list. At 1440px the rows measure 40px with 8px padding. Preserve coarse-pointer minimum targets. A 2px white left edge marks selection, a lighter surface marks hover and an inset outline shows keyboard position. Match the field's outer edges. Limit the list to available room and 50svh, opening above when less than 360px remains below and more room exists above.

### Feedback and action

An invalid editor gets a bright border and a 3px inset white left edge, without moving the editor. Keep empty-field explanations visually hidden, the summary visible and malformed email feedback beside the label. See [field rules](CONTENT_GUIDE.md).

Reuse BOOK A CALL proportions, type, white fill, letter flicker, transitions, focus outline and 1px hover/focus lift. Keep both actions arrowless. Align the button right, full width below 1000px. The incomplete action stays muted and clickable. Sending and sent lock the controls. Preserve reduced-motion handling.

Keep the existing control typography, validation colors and arrowless Submit action with its binary wave and 1px focus lift. At desktop widths the message shares the row beside the button. Below 1000px the longest response sets the space above it using the actual font and wrapping width. Reuse the existing margin toward that space. Keep both elements in the final group after the answers. The status precedes Submit visually and in the DOM, even near the navbar.

Reveal a clipped bottom group in one native scroll on sending. Keep its document position across failure, retry and confirmation. No extra action, reversed order or inserted row among inputs.

## Motion, dialogs and interaction contracts

- Calm ease-out: `cubic-bezier(.16,1,.3,1)`, generally .3–.6s. Graph caption duration is length-driven; do not normalize blindly. Reveals commonly use opacity plus 40px rise. No perpetual bouncing.
- Scroll drives titles, graph focus and the line. Ambient tape/gallery motion should pause appropriately and respect reduced motion. Current rail/counter/autoplay exceptions are known defects, not approved exemptions.
- Preserve the owner-approved desktop square envelope, bounded by `min(90vmin,900px)` with the existing narrower-desktop cap, and the separate near-full-screen compact portrait composition. Preserve current interiors, centered story column and single-row sticky context/chapter/close header.
- Preserve Stage 7B.2 dialog behavior: Escape closes, arrows navigate/scroll, Tab stays inside, focus enters and returns to the opener, and background scrolling yields through the shared lock. Prior focused interaction evidence remains; the final composition check does not repeat accessibility certification.
- Use visible keyboard-only focus (`:focus-visible`), such as the thin white outline or equivalent expansion/glow. Removing default rectangles does not authorize invisible focus.
- Group-hover dimming, small lifts and corner glyphs preserve layout. Graph caption hover scales (1.14/.9) and dot growth are intentional exceptions to generic small-hover guidance.

Copy/media rules and provisional facts are in [CONTENT_GUIDE.md](CONTENT_GUIDE.md). Missing media should eventually produce deliberate empty states; that contract is not universally implemented. No visual/responsive fixes belong to repository cleanup.

**17 December 2026.** Preferred supersedes Proposed. Reuse src/app/motion.css for settling, lift, edge, control, dim, gallery, word, scrim, zoom and turn timings. Keep local delays and staggers with the component. Use src/lib/layerExit.ts for the 300 ms story and 250 ms media exits. Keep the active layer mounted through exit. Reduced motion bypasses exits and removes delays. The story bar follows scroll immediately. Keep ProgressLine, timeline captions, loading, PromoVideo and automatic schedules independent. This supersedes earlier motion and test-route status notes.

Photo, Promo and Press use the existing 98% black full-screen backdrop without blur. Keep the 10px blur on each Close face and the narrow project header. Preserve the backdrop fade and the media entrance and exit.

Photo, Promo and Press keep a stationary transparent Close button. Its inner face turns the border, fill and X together through 90° about the center. Use `--motion-turn` (300ms, cubic-bezier(.23,1,.32,1)) both ways, with no animated travel under reduced motion. Retain the photograph’s SVG and inset focus outline, the videos’ line glyphs and native button focus, and Press’s hover-capable device rule.

Photo and Promo use the 44px control token. Press retains `clamp(32px, 4.9vmin, 44px)`. Keep the top and right insets at `clamp(12px, 2.2vmin, 20px)` with Promo’s 12px override through 768px. The story header keeps its own smaller face.

Keep the single-row story header. In the four-chapter layout only, below 304px of inner width, taper gaps from 5 to 2px and horizontal button padding from 4 to 2px over 15px. Retain label type and the 44px minimum targets. The 28–32px bordered Close face turns within its fixed 44px button at the original center.

Keep the approved single-row header, hit areas, cumulative illuminated dots, hover lift and existing transitions. One chapter owns aria-current="location". The opening position selects the first chapter. During reading, compare the midpoint with the chapter layout offsets, independent of reveal transforms. Within one CSS pixel of a positive scroll limit the final chapter wins, even when its heading is below the midpoint. Preserve a distinct reading position for a preceding chapter that would otherwise land at the same limit.

Keep the 810px smaller desktop cap. Hero media keeps a 4:3 minimum with natural growth for long text, bottom-aligned introduction, 12px invitation gap and independent 1.5rem copy offset. Preserve native scrolling in short windows. Use `dev/motion/PREFERRED.json` for all 57 owner choices. Keep the 200ms binary hold, leave/blur repeat, 400ms partner dim, 1400ms Press slide and 800ms manual footer fade.
