# Stage 8B handover · /collaborate

**22 December 2026 · Stage 8B.2 is open.** Responsive review and explicit owner approval are pending. The invitation copy is approved. **The photograph is temporary. Email delivery remains unverified.** Stages 1–8A remain approved. This handover changes documentation and evidence only.

[Native screenshot gallery](.audit/2026-12-22/stage-8b-handover/review/index.html) · [Measurements](.audit/2026-12-22/stage-8b-handover/review/checks.json) · [Submission states](.audit/2026-12-22/collaborate-states/review/REPORT.md) · [Remaining work](ROADMAP.md)

## What the owner is reviewing

Stage 8B.1 introduced the route, dependent proposal questions and the continuous left rail. The original reserved column, framed rows, bracketed action and local no-delivery notice are historical. Stage 8B.2 uses a personal invitation alongside an open form and a Netlify submission handler.

- **OVER TO YOU.** The Hero gold gradient includes the period in “YOU.” The temporary homepage portrait is followed by “Don't overthink it, just send it. I've been sleeping too well lately.”
- Keep the 45/55 split after the gap. Name and Email share a row, LinkedIn spans the next, then the two menus share a row where they fit. Custom fields come next, followed by two stacked answers and the right-aligned action. The small-screen layout places the invitation first.
- Keep the fields monochrome. Rajdhani Regular distinguishes entries and options from semibold labels. The compact dropdowns retain the navbar disclosure motion without numbered rows or flickering digits. The shared BOOK A CALL action retains the white hover fill, flicker and lift. Only Submit Proposal loses its arrow.
- The [style guide](STYLE_GUIDE.md) records the exact breakpoints, visual states and motion. The [content guide](CONTENT_GUIDE.md) records the approved wording, placeholders, complete options, submitted names, limits and messages.

## Current responsive evidence

Local Edge 159 at DPR 1, with touch emulation at 390px. Measurements are CSS pixels, rounded to two decimals. The form and button measurements below are for the initial empty state. All four views showed zero horizontal overflow, zero measured rail join gap and a button flush with the form's right edge.

| Viewport and native view | Form width | Portrait side | Name/Email and selectors | Button width × height | Button top from document |
| --- | ---: | ---: | --- | ---: | ---: |
| [390 × 844](.audit/2026-12-22/stage-8b-handover/review/390-first-screen.png) · [full page](.audit/2026-12-22/stage-8b-handover/review/390-overview.png) | 322 | 322 | Stacked | 322 × 44 | 1309 |
| [1440 × 900](.audit/2026-12-22/stage-8b-handover/review/1440-overview.png) | 551.70 | 450 | Paired | 158.70 × 40 | 697.98 |
| [1920 × 1080](.audit/2026-12-22/stage-8b-handover/review/1920-overview.png) | 737.95 | 600 | Paired | 210.91 × 53.33 | 926.83 |
| [2560 × 1440](.audit/2026-12-22/stage-8b-handover/review/2560-overview.png) | 1065.88 | 644.30 | Paired | 226.39 × 57.27 | 994.42 |

At 390px, showing both custom answers stacked increases form height from 744.72 to 925.22px. At 1440px the equal columns increase it from 624.98 to 726.48px. The 12-option proposal menu measured 322px and 263.86px wide respectively. The [earlier seven-width pass](.audit/2026-12-21/collaborate-validation/review/checks.json) includes a 477.13px form at 1250px, just under the 30rem pairing threshold at the default font size. The viewport alone does not determine pairing.

### Observations still open for review

- The shared hover/focus animation lifts the button by 1px. Separately, the action row centers it against status text. Compared with rest, the failure message moved the top down 4px at 1440px, 5.31px at 1920px and 0px at 2560px. At 390px status occupies a row above the button, adding 38px while sending and 62px on failure. The right edge stayed fixed. [Measured positions and screenshots](.audit/2026-12-22/collaborate-states/review/REPORT.md)
- The disabled fieldset locks all controls during sending. Both dropdowns also inherit the dependent picker's disabled treatment. Their text changes from 94% to 38% white and labels from 83% to 55%. Text inputs keep their original contrast. Failure restores editing. No decision to change this or the row alignment has been recorded.
- Existing footer image gaps are visible. Earlier narrow testing also recorded clipped footer link text. External requests were blocked for the current captures. Check the shared footer separately. No physical-device, current cross-browser or live screen reader certification is claimed.

## Form behaviour

1. A role unlocks the proposal menu. Role Other offers all 11 unique proposals plus Other. Each Other adds a required 100-character answer. Changing the role resets both details and the proposal. Changing the proposal clears its own detail. Hidden details drop out of the request. The two main answers allow 500 and 200 characters. All four counters update live. Long textareas scroll internally until their edge.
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

The client posts to `/__forms.html` with `form-name=collaborate`. The sender's `name="email"` supplies Reply-To. Configure detection and an email notification for **collaborate** in Netlify. Follow the [setup and controlled live check](README.md#netlify-forms). Local preview does not deliver email. No live success, notification recipient, inbox receipt, spam handling or Reply-To header has been confirmed.

## Test record and next decision

| Checkpoint | Evidence and scope |
| --- | --- |
| 21 Dec · form integration | [Static build](.audit/2026-12-21/stage-8b2/review/build.json) and [browser checks](.audit/2026-12-21/stage-8b2/review/checks.json) covered static detection markup, field parity, encoded values, limits, retries, HTTP 405, network failure and rail continuity. |
| 21 Dec · controls | [Shared control checks](.audit/2026-12-21/collaborate-controls/review/checks.json) and [isolated build](.audit/2026-12-21/collaborate-controls/review/build.json) covered keyboard use, wheel isolation and transitions. Both recorded builds passed with ten existing warnings each. These snapshots predate later styling and copy. |
| 21 Dec · compact lists and validation | [48 states at seven widths](.audit/2026-12-21/collaborate-validation/review/checks.json) and [empty-field feedback](.audit/2026-12-21/collaborate-quiet/review/checks.json). TypeScript and scoped lint passed at those checkpoints. |
| 22 Dec · copy and action | [Copy and error handling](.audit/2026-12-22/collaborate-copy/review/checks.json) and [arrow comparison](.audit/2026-12-22/collaborate-button/review/REPORT.md). Earlier images labelled previous show superseded states. |
| 22 Dec · current review | [Current geometry](.audit/2026-12-22/stage-8b-handover/review/checks.json) and [submission state measurements](.audit/2026-12-22/collaborate-states/review/checks.json). The current capture sent no POST. The separate pending-state check intercepted and aborted local requests. No successful response was simulated. |

The full Stage 8B [implementation comparison](.audit/2026-12-22/stage-8b-handover/review/implementation.json) uses the pre-stage revision. No production build was repeated for packaging. Review the [remaining tasks](ROADMAP.md), choose the replacement portrait and record the owner's decision after responsive review. Keep Stage 8B open until then. No commit, push or deployment.
