# Stage 9A.1 handover · 22 December 2026

**Stop for external review and owner approval before Stage 9A.2.** No production code, dependency, asset or deployment setting changed. The audit covered 305 tracked files. All 74 source modules and styles have an entry path, and the favicon is framework-managed. The ten confirmed groups concern individual fragments. Start with batches A–C. Hold controller fields, original media, generated art, historical evidence and dependency changes.

TypeScript passed. Strict unused checks flagged only the Hero aspectRatio binding. ESLint reported zero errors and 16 warnings. The local static export is stale. The last isolated build matches 73 of 75 current source hashes. This task did not build, send mail or run browser regressions. The Stage 8B visual decision and portrait replacement below remain open.

[Audit](.audit/2026-12-22/stage-9a1/evidence/REPORT.md) · [Findings](.audit/2026-12-22/stage-9a1/evidence/FINDINGS.md) · [Protected paths](.audit/2026-12-22/stage-9a1/evidence/PROTECTED.md) · [Batch plan](.audit/2026-12-22/stage-9a1/evidence/PLAN.md)

[Roadmap](ROADMAP.md) · 9A investigation and proposed cleanup batches → 9B engineering audit → 9C visual and UX audit → 9D corrections and consolidation → 9E regression verification → 10 content architecture and authoring workflows.

## Stage 8B handover · /collaborate

**22 December 2026 · Stage 8B remains open for final visual approval.** Stages 1–8A and the invitation wording remain approved. **Filip successfully tested email delivery. The temporary portrait is pending replacement.** The latest change caps both Other inputs at 50 characters each. The two main answers retain their 500 and 200 character limits.

[Phone counters](.audit/2026-12-22/stage-8b-limits/evidence/limits-390.png) · [Desktop counters](.audit/2026-12-22/stage-8b-limits/evidence/limits-1440.png) · [Field checks](.audit/2026-12-22/stage-8b-limits/evidence/checks.json) · [Current implementation](.audit/2026-12-22/stage-8b-limits/evidence/implementation.json)

[Native screenshot gallery](.audit/2026-12-22/stage-8b-mobile/evidence/index.html) · [Measurements](.audit/2026-12-22/stage-8b-mobile/evidence/summary.json) · [Test record](.audit/2026-12-22/stage-8b-mobile/evidence/tests.json) · [Remaining work](ROADMAP.md)

## What the owner is reviewing

Stage 8B.1 introduced the route, dependent proposal questions and the continuous left rail. The original reserved column, framed rows, bracketed action and local no-delivery notice are historical. Stage 8B.2 uses a personal invitation alongside an open form and a Netlify submission handler.

- **OVER TO YOU.** The Hero gold gradient includes the period in “YOU.” The temporary homepage portrait is followed by “Don't overthink it, just send it.” A required line break starts “I've been sleeping too well lately.” The second sentence can wrap again on narrow phones.
- The desktop 45/55 split transitions toward 40/60 as the viewport narrows from 1360px to 1100px. Below 1100px the invitation sits above the form. Mobile stacks the fields. LinkedIn, either single custom input and both written answers always use the full row.
- Keep the fields monochrome. Rajdhani Regular distinguishes entries and options from semibold labels. The compact dropdowns retain the navbar disclosure motion without numbered rows or flickering digits. The shared BOOK A CALL action retains the white hover fill, flicker and lift. Only Submit Proposal loses its arrow.
- The [style guide](STYLE_GUIDE.md) records the exact breakpoints, visual states and motion. The [content guide](CONTENT_GUIDE.md) records the approved wording, placeholders, complete options, submitted names, limits and messages.

## Current responsive evidence

Below 1100px the invitation shares a centered track of up to 42rem with the form. When that track is narrower than 26rem, **OVER TO** and **YOU.** occupy two lines on the left. The larger portrait occupies the right. After the space-2 gap the columns split 54/46. The 5∶6 frame gives the subject more room horizontally than the old 4∶5 crop. The heading grows from 15cqw to 16cqw and centers vertically. The caption now spans both columns, flush left, with the original sentence break. This replaces the 17.5rem caption rule. The form follows the invitation in normal flow.

### Before and after

Edge touch emulation at DPR 1. Measurements are CSS pixels. The [gallery](.audit/2026-12-22/stage-8b-mobile/evidence/index.html) includes both first screens and full pages. At 320px the second sentence wraps once more. At 375–480px each sentence fits on one line. The unchanged 540px composition keeps the caption beside the square portrait.

| Viewport | Invitation width | Portrait width | Caption width now | Invitation height |
| --- | ---: | ---: | ---: | ---: |
| 320 × 740 | 252.00 | 100.80 → 112.70 | 252.00 | 220.80 → 223.05 |
| 375 × 812 | 302.75 | 121.09 → 136.05 | 302.75 | 208.91 → 224.13 |
| 390 × 844 | 315.50 | 126.19 → 141.92 | 315.50 | 212.59 → 231.17 |
| 430 × 932 | 349.50 | 139.80 → 157.56 | 349.50 | 222.38 → 249.94 |
| 480 × 900 | 392.00 | 156.80 → 177.09 | 391.98 | 234.63 → 273.38 |
| 540 × 960 | 437.00 | 174.80 → 174.80 | 248.20 | 174.80 → 174.80 |

### Container and viewport boundaries

At a 16px root size the strict 26rem threshold is 416px. The Edge touch invitation measures 415.27px at 511px and 416.02px at 512px. Firefox measures 415.25px and 416px. Edge with a 15px scrollbar crosses at 526/527px. These viewport widths are test cases. The rule responds to available space. At 511px the extra caption row makes the invitation 286.25px tall. At 512px the existing square portrait and adjacent caption take 166.41px.

All 14 unaffected Edge profiles matched the baseline geometry and PNG bytes, including 540px, 639/640px, 1099/1100/1101px and 1359/1360px. At 1100px the 40/60 split leaves a 334.52px square portrait and 501.80px form. The previous option check measured 18.80px spare for “Community / organization”. The gap and insets expand toward the original 45/55 split at 1360px. The mobile rule stays inside the below-1100px layout even if the desktop invitation itself measures less than 26rem.

[Resize results](.audit/2026-12-22/stage-8b-mobile/evidence/sweep.json) · [All 7,042 measurements](.audit/2026-12-22/stage-8b-mobile/evidence/sweep.csv) · [Image inventory](.audit/2026-12-22/stage-8b-mobile/evidence/screenshots.json)

Edge resized the mounted route from 320 to 3840px and back at 900px height with both Other fields visible. The three pairs changed together at 639/640px and the outer grid changed at 1099/1100px, once each way. Both edges aligned in the stacked layout. No route overflow was measured. The footer entry anchor matched the footer in all captured profiles.

### Observations still open for review

- The shared hover/focus animation lifts the button by 1px. Separately, the action row centers it against status text. Compared with rest, the failure message moved the top down 6.23px at 1100px, 4px at 1440px, 5.31px at 1920px and 0px at 2560px. At 390px status occupies a row above the button, adding 38px while sending and 62px on failure. The right edge stayed fixed. These values came from the prior form review.
- The disabled fieldset locks all controls during sending. Both dropdowns also inherit the dependent picker's disabled treatment. Their text changes from 94% to 38% white and labels from 83% to 55%. Text inputs keep their original contrast. Failure restores editing. No decision to change this or the row alignment has been recorded.
- Existing footer image gaps are visible. Earlier narrow testing also recorded clipped footer link text. Edge blocked external requests for these captures. Check the shared footer separately. Coverage is limited to the two tested desktop browsers and emulated mobile viewports.

## Form behaviour

1. A role unlocks the proposal menu. Role Other offers all 11 unique proposals plus Other. Each Other adds a required 50-character answer. Changing the role resets both details and the proposal. Changing the proposal clears its own detail. Hidden details drop out of the request. The two main answers allow 500 and 200 characters. All four counters update live. Long textareas scroll internally until their edge.
2. Enter or Space opens a selector. Arrows, Home, End and prefix typing move the active option. Enter, Space or Tab accepts it. Escape cancels. Outside pointer input or blur closes the list. The combobox keeps focus and identifies the active listbox option with `aria-activedescendant`. The list scrolls internally and can open above the field.
3. Before an attempt, validation follows blur. The muted action stays clickable. An invalid attempt blocks the POST, announces “Please complete all required fields” and focuses the first invalid control in reading order. Show the 3px white inset on applicable unanswered fields, including visible Other inputs. Keep linked empty-field guidance screen-reader-only. Retain `aria-invalid`, `aria-describedby` and visible “Invalid email” for malformed nonempty email. Clear each highlight as its value becomes valid. Blank LinkedIn and the unavailable proposal selector stay unmarked.
4. A valid attempt builds URL-encoded form data before locking the fieldset and button. Pending sets `aria-busy`. The status region announces sending, acceptance or failure. An accepted response leaves the form locked against resubmission. HTTP failure, a recognized static fallback, a network error or a 20-second timeout restores editing with the answers intact. An edit dismisses the failure message.

## Implementation and delivery

| Source | Responsibility |
| --- | --- |
| [Page](src/app/collaborate/page.tsx) · [Route CSS](src/app/collaborate/collaborate.module.css) | Invitation, temporary portrait, local styling and responsive rules |
| [ProposalForm](src/app/collaborate/ProposalForm.tsx) · [ProposalChoice](src/app/collaborate/ProposalChoice.tsx) | Fields, state, validation, AJAX and select-only comboboxes |
| [NavigationBar](src/components/01_NavigationBar.tsx) | Shared BookAction and disclosure styling |
| [Route path](src/app/collaborate/linePath.ts) · [ProgressLine](src/components/00_ProgressLine.tsx) | Select the route path from the mounted collaborate-top anchor. Connect to footer-start-left and footer-end-left with one root line. Remeasure after form height changes. |
| [Static definition](public/__forms.html) | Netlify detection for all nine user fields including both conditional names and the bot-field honeypot |

The client posts to `/__forms.html` with `form-name=collaborate`. The sender's `name="email"` supplies Reply-To. **Filip successfully tested email delivery.** The working integration and static definition are unchanged. Keep the [Netlify setup notes](README.md#netlify-forms) for reference. This visual pass sent no live email.

## Test record and next decision

Edge at 390px and 1440px capped both inputs at 50 characters, updated the counters after deletion and cleared both details on role change. ProposalForm passed ESLint. No request was sent.

The [previous mobile invitation tests](.audit/2026-12-22/stage-8b-mobile/evidence/tests.json) cover 23 before-and-after Edge profiles and ten Firefox views. TypeScript and route ESLint passed. The [source comparison](.audit/2026-12-22/stage-8b-mobile/evidence/implementation.json) separates the earlier stylesheet change from cumulative Stage 8B work. The previous checkpoint covered form behaviour, repository lint and the isolated production build. This focused layout review used desktop browsers and emulated mobile viewports. It did not repeat the build or send a proposal.

See [remaining decisions](ROADMAP.md). Obtain final visual approval and replace the temporary portrait. No commit, push or deployment.
