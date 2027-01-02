# Filip Ondrej portfolio

[Working rules](AGENTS.md) · [Design](docs/STYLE_GUIDE.md) · [Authoring](docs/CONTENT_GUIDE.md) · [Roadmap](docs/ROADMAP.md) · [Handover](docs/HANDOVER.md)

Stage 9 is complete and Stage 10A is approved. [Stage 10B.1](docs/HANDOVER.md#stage-10b1) put the [authoring files](content/README.md) in `frontend/content/`. The [Press records](content/README.md#edit-a-press-video) now feed the static homepage. Contact also uses `content/contact/` for its yearly WebPs. Include that folder in isolated builds. The production source map and commands below still apply. [Stage 10B.2](docs/HANDOVER.md#stage-10b2) synchronized both Promo references with the owner’s component defaults. Story syntax and further integration remain pending.

## Development and verification

Run repository commands from this directory (`filipondrej-site/frontend`), not the JetBrains agent directory. Confirm with `git rev-parse --show-toplevel`.

Use Node **24.19.0** from `.nvmrc` and npm **11.17.0**. Select that Node release in your version manager. If needed, install `npm@11.17.0` in that selected runtime. Confirm both with `node -v` and `npm -v`. Keep package engines, packageManager, the lockfile root, .nvmrc and Netlify environment in sync. The build checks both versions. No system-wide runtime change is required.

For production checks, use a new directory outside the repository. Copy the current working versions of src, dev, public, content/press, scripts, .nvmrc, netlify.toml, package.json, package-lock.json, tsconfig.json, eslint.config.mjs, next.config.mjs and postcss.config.js. Include untracked implementation files. Start without node_modules, .next or out. Use a physical public copy. The Rajdhani build can require network access. Run the following commands there. Keep development in its own working directory.

```sh
npm ci
npm run typecheck
npm run lint
npm run build
npm run verify:build
npm run verify:stories
npm run verify:site
node scripts/verify-story-ui.mjs
node scripts/verify-output-controls.mjs
node scripts/validate-story-heroes.mjs
npm run verify:media
```

The last command deliberately exits nonzero while published references are missing or unverified. Use `npm run verify:media -- --report media.json` for details. The minimum-photo rule is narrower. The story checks use the built homepage as an invalid response. The output controls use disposable copies and expect a clean build without environment files.

Run `npm start` in that build directory for manual review. It checks `.next/portfolio-export.json` against the Next build ID, hashed source, public assets, configuration and every file under out before serving. If the record is missing or mismatched, use a fresh isolated build. Only out is published. The record identifies the local artifact and does not attest to a remote deployment.

Browser checks start a temporary loopback server themselves. Set `BROWSER_PATH` to a Chromium executable if Edge is outside the default Windows location. Optional `CHECK_URL` selects an already running local preview of the identical export. Set `CHECK_OUTPUT` for a custom evidence root. Each run gets its own directory under that root or `.portfolio-local/audit/checks`. No external player or form delivery is attempted.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server; use the port printed by Next. |
| `npm run build` | Compile, lint, typecheck and export to `out/`. |
| `npm start` | Verify the build record and serve static `out/`. |
| `npm run img` | Generate hero/footer WebP from original PNG/JPG inputs. Writes media; run only when intended. |
| `npm run review:export` | Refresh complete `.portfolio-local/REVIEW/` and generate lightweight `.portfolio-local/REVIEW/REVIEW_UPLOAD.zip`. |
| `npm run review:verify` | Verify both packages: payload hashes, ZIP integrity, local links and exclusions. |

Never share .next between development and production checks.

## Routes and source map

- `/`: Hero → TitleReveal → film → timeline title/graph → project title/cards → collaboration title/rail → press title/carousel → circuit artwork → contact title. Global navigation, loader, ProgressLine and footer live in `src/app/layout.tsx`.
- `/projects`: matrix and shared project modal, with the global shell/footer.
- `/test/motion` and `/test/consolidation`: development-only tools. Shared sample assets remain in `dev/test-samples/project-modal`.
- `/collaborate` uses [Netlify Forms](#netlify-forms) for proposals. The linked `/cv/filip-ondrej-cv.pdf` is still missing.

`src/app/` owns pages, `src/components/` live UI, `src/data/` domain records, `public/content/` story Markdown, and `src/lib/` loaders/typewriter/scroll lock/path helper. `next.config.mjs` is the single Next configuration (`output: 'export'`, unoptimized images). `netlify.toml` publishes `out/`; the former SPA rewrite is removed.

## Local tools and review storage

Use the configured audit directory for new evidence. The legacy `.audit/` directory contains 52 historical browser profiles that Windows still denies permission to move. Keep it private and excluded. See [storage recovery](docs/HANDOVER.md#recovery).

After `npm ci` use `npm run dev`. Open `/test/motion` for the eight scenes and Preferred configuration in `dev/motion`. Exercise `/test/consolidation?domain=project`, achievement and collaboration, including `&minimal` or `&blocks`. The development route serves `/test-samples/project-modal/index.html` and its assets from dev. The former /test and /test/archive pages are retired. Keep these tools out of public and out.

The checkout builds and runs without private storage. For review work use `.portfolio-local/{audit,REVIEW,backups}`. For another disk set `$env:PORTFOLIO_LOCAL_DIR` to a dedicated absolute directory outside the checkout before running commands. This selects a location without moving files. Restore the registered evidence there first, verify its hashes, then generate a fresh REVIEW. Clear the variable to use the default. Avoid shared roots and redirected paths. Keep backups private. Follow the [mandatory handover](AGENTS.md#mandatory-ownerexternal-review-handover).

## Collaboration

### Checking the form locally

Resize from 320px up to 3840px and back with both Other inputs showing. The invitation and form share a row from 1100px. The split goes from 40/60 at 1100px to the original 45/55 at 1360px. The gap grows with it. Below 1100px the invitation and form share a track capped at 42rem. When it measures less than 26rem, check the two-line title and portrait in a 54/46 split above a full-width, left-aligned caption. With a 16px root, compare 511/512px without a scrollbar and 526/527px with a 15px gutter. At and above 26rem the caption stays beside the square portrait. Only below 640px do Name/Email, the selectors and the two Other inputs stack. Each pair should change once each way. A single Other spans the form. The caption starts its second sentence on a new line at every width.

1. Tab through the controls. Blank required fields show an inset edge after blur or a failed attempt. Click the muted Submit Proposal button to check the single summary, focus on the first invalid control and absence of a POST. Fix each value to clear its highlight. LinkedIn can stay blank.
2. Select a role to enable the dependent menu. At 1100px, check “Community / organization” and then choose Engineer / maker to check “Build something together”. Each should fit on one line. Try both Other options, enter custom values and switch roles. The form clears dependent answers. Check the [submitted fields](docs/CONTENT_GUIDE.md#fields-in-reading-order) and [keyboard behavior](#form-keyboard-and-request-checks).
3. The browser sends a valid proposal by AJAX. Local Next and static preview servers do not process Netlify Forms. Keep test data local. A failed request preserves answers and allows retry. The local build writes `out/collaborate.html` and `out/__forms.html`.

### Form keyboard and request checks

1. A role unlocks the proposal menu. Role Other offers all 11 unique proposals plus Other. Each Other adds a required 50-character answer. Changing the role resets both details and the proposal. Changing the proposal clears its own detail. Hidden details drop out of the request. The two main answers allow 500 and 200 characters. All four counters update live. Long textareas scroll internally until their edge.
2. Enter or Space opens a selector. Arrows, Home, End and prefix typing move the active option. Enter, Space or Tab accepts it. Escape cancels. Outside pointer input or blur closes the list. The combobox keeps focus and identifies the active listbox option with `aria-activedescendant`. The list scrolls internally and can open above the field.
3. Before an attempt, validation follows blur. The muted action stays clickable. An invalid attempt blocks the POST, announces “Please complete all required fields” and focuses the first invalid control in reading order. Show the 3px white inset on applicable unanswered fields, including visible Other inputs. Keep linked empty-field guidance screen-reader-only. Retain `aria-invalid`, `aria-describedby` and visible “Invalid email” for malformed nonempty email. Clear each highlight as its value becomes valid. Blank LinkedIn and the unavailable proposal selector stay unmarked.
4. A valid attempt builds URL-encoded form data before locking the fieldset and button. Pending sets `aria-busy`. The status region announces sending, acceptance or failure. An accepted response leaves the form locked against resubmission. HTTP failure, a recognized static fallback, a network error or a 20-second timeout restores editing with the answers intact. An edit dismisses the failure message.

### Netlify Forms

**Filip successfully tested email delivery.** Leave the current configuration intact. These setup notes are for a new environment or an authorized configuration change. Local verification intercepted requests without sending mail.

1. Enable form detection for the project before a separately authorized deployment. Netlify publishes `out/`. After that deployment, confirm that **collaborate** appears in Forms and has honeypot protection. See [form detection](https://docs.netlify.com/manage/forms/setup/) and [spam filters](https://docs.netlify.com/manage/forms/spam-filters/).
2. In **Forms → Submission notifications**, add an email notification for new submissions, choose **collaborate**, enter the intended recipient and save. Complete recipient confirmation if requested. Use a verified team member if the account restricts recipients. The website contains no notification recipient. See [email notifications](https://docs.netlify.com/manage/forms/notifications/).
3. After release authorization, use a controlled sender to submit a real proposal with both Other fields. Confirm one verified record with the expected values, the success feedback, inbox receipt and the actual Reply-To header. Check the spam list if necessary. The sender's `name="email"` supplies Reply-To. An HTTP success alone cannot establish inbox delivery.

Keep `public/__forms.html` and `src/app/collaborate/ProposalForm.tsx` synchronized. The hidden static definition declares `data-netlify="true"` and `netlify-honeypot="bot-field"`. The client posts URL-encoded fields to `/__forms.html` with `form-name=collaborate` and a blank `bot-field`. The client rejects non-OK responses, the definition page and Next fallback HTML even on HTTP 200. Avoid a redirect to a Next success page under this check. Check Netlify for duplicates before retrying an ambiguous 20-second timeout.

## Focused regression protocols

### Media Close verification

In Firefox and Edge, compare intermediate animation-frame samples on entry and exit with the project header at the same viewport. Check the full-screen overlay for a 98% black background and no backdrop filter. The Close face and project header retain their local 10px blur. Record the actual image transform after zoom and pan. Stable hover and a completed transition alone do not establish smooth motion.

For the 1920 × 980 comparison, enlarge the Thailand photograph, press = six times and drag 115px right and 60px down. Confirm about 299% zoom. Compare settled captures against the previous build in the same browser at the same scroll position. Inspect the photograph, controls and exposed dark margins separately. Report player fixtures separately from live footage.

Use a [verified isolated export](#development-and-verification). Open a project photograph, Promo and Press. With a mouse, hold two CSS pixels inside each corner and at each edge midpoint. Repeat pointer moves at the same point during the turn. Check `elementFromPoint` throughout, since a stationary pointer can miss a temporary loss of coverage. Expect one forward and one reverse transform transition on the face, a constant button rectangle and a fixed center. Reverse mid-turn and reopen each viewer.

Repeat after zooming and dragging the photograph. Check keyboard focus, Enter, Escape, focus return, touch dismissal and reduced motion. Compare 1440 × 900, 768 × 1024 and 390 × 844. For project video use the separate development route `/test/consolidation?domain=project&blocks`. Play the local WebM, enter and leave native fullscreen, then check the story Close control. Local overlay checks do not establish Vimeo playback.

### Contact title verification

From a [verified isolated export](#development-and-verification), run each command separately. The default matrix covers phone through ultrawide sizes and emulated touch. The classic run adds a visible scrollbar and the footer layout boundary. The entry run starts with reduced motion before scrolling, restores normal motion, checks each remaining glyph after End, resizes the viewport and opens the Contact fragment from another page.

```sh
node scripts/verify-contact-title.mjs
node scripts/verify-contact-title.mjs --classic
node scripts/verify-contact-title.mjs --entry
```

At 768 × 1024 confirm that forward and reverse input change the partial text. At the scroll limit all 17 glyphs must appear, including the gold wink. After completion they stay visible on return. Reduced motion displays the whole title without the cursor. Compare document height, title bounds and footer frame against the baseline. Use `--baseline` only with the earlier affected build. For a dedicated temporary Edge profile set `CONTACT_CHECK_PROFILE` outside the checkout.

### Stage 9B.13 verification

In an isolated source copy on Node 24.19.0 and npm 11.17.0 run `npm ci`, `npm run build` and `npm run verify:build`. Run `npm run typecheck` and `npm run lint`. The local browser harness uses Edge, with optional `BROWSER_PATH`, `CHECK_OUTPUT` and a fresh `RENDER_PROFILE`. Run the following groups individually with `node scripts/measure-rendering.mjs` and the listed flag.

- `--startup` measures all routes at desktop, phone and ultrawide sizes plus a throttled phone. Compare paint, opaque coverage, shifts with and without recent input, reveal and fade.
- `--controls` captures slow HTML delivery and exercises an injected visible shift. Use `--baseline` alongside the group flag only against the approved 9B.12 export.
- `--idle` records layout, style, DOM, React and anchor work. `--focused` checks loop timing, return and reduction. `--teaser` measures the short desktop pulse during its timed window. Baseline mode adds pause and isolation experiments.
- `--pacing` checks sampled cadence, scroll, tip and decoded images. `--trace` separately collects desktop layout attribution. Trace overhead makes those timings unsuitable for a speed comparison.

Run `node scripts/verify-startup.mjs --normal --delayed --disabled --hydration` for the cover and reading paths. `npm run verify:media` should still report the outstanding publication failures.

### Stage 9B.12 verification

Use an isolated project copy with Node 24.19.0 and npm 11.17.0. Run `npm ci`, `npm run build`, `npm run verify:build`, `npm run typecheck` and `npm run lint`. The browser harness uses Edge by default. Override `BROWSER_PATH` as needed. Optional `CHECK_OUTPUT` and `VIDEO_CHECK_PROFILE` select the evidence root and a fresh browser profile.

- `node scripts/measure-video-activity.mjs` compares visible, hidden, covered, offscreen and reduced-motion states at 1440 and 390px. Use `--baseline` only with the prior Stage 9B.11 export.
- Run the same script with `--rapid` for track reversals, wrapping, section jumps and deliberate playback under reduction. Run it again with `--readiness` for delayed replies and SDK failure recovery.
- `node scripts/verify-video.mjs` runs the seven simulated SDK lifecycle groups, including the cleanup negative control.

### Stage 10 Press verification

With the verified export, run `node scripts/measure-video-activity.mjs --pressCards`. Check the five ordered records, indices, years, badges and wrapping at seven widths, navigation in both directions, keyboard and pointer activation, dialog playback, closing, focus and preview resumption. Run the three activity groups above and the simulated lifecycle suite. The harness uses the current Press records and separate Promo URL. The static export verifier includes `content/press/`. A change there requires a rebuild. For [adaptive titles](docs/HANDOVER.md#press-titles), compare each visible heading against an independent full heading at the same text width and font. Resize in both directions, delay fonts and narrow one card in isolation. Verify that the full wording returns as soon as it fits.

The measurement script needs the public Vimeo SDK and the existing robotics WebM. It intercepts player documents and decodes a muted local clip with the real Vimeo SDK and a simulated YouTube API. Verify live embeds independently. See [Press findings](docs/HANDOVER.md#stage-10-press).

### Stage 9B.11 verification

In an isolated copy with Node 24.19.0 and npm 11.17.0, run `npm ci`, `npm run build` and `npm run verify:build`. Use the existing local browser harness and set `BROWSER_PATH` if needed.

- `node scripts/measure-footer.mjs` exercises all three routes at desktop, tablet and phone widths. Use `--baseline` only against the approved Stage 9B.10 export.
- `node scripts/verify-footer.mjs` checks failures, delayed loading and scheduling. Individual groups use `--failures`, `--delayed` or `--schedule`.
- `npm run verify:media` deliberately checks every publication reference. The previous inventory reported 24 findings, including nine missing footer photos. Recheck after the WebP additions. Keep this failure visible.

The legacy footer probes assume only 2018 is available under /timeline/. Update them for /contact/images/ and the current years before reuse. For [caption checks](docs/HANDOVER.md#contact-captions), compare the lighter backing on bright and dark photos at desktop and mobile widths after each fade settles. Keep the complete publication check independent of runtime availability.

### Stage 9B.10 verification

Use Node 24.19.0 with the locked dependencies. After editing an original, run `node scripts/generate-rail-logos.mjs`. Use `node scripts/generate-rail-logos.mjs --check` to verify the generated map and smaller lossless files. In an isolated production copy run `npm run build` and `npm run verify:build` before the browser checks.

- `node scripts/measure-logos.mjs` checks three layouts, cache reuse, rapid and throttled approaches and immediate jumps. Use `--baseline` only with the previous verified export.
- `node scripts/verify-rail-logos.mjs` compares six rendered sizes per logo, verifies static reading and the trigger boundary, and measures a throttled instant jump.
- `node scripts/verify-keyboard.mjs --partners --pointer` checks the interactive loop. Use `BROWSER_PATH` for a different compatible local executable.

The current probes expect the 17 approved marks and 600 × 500 SVG canvases. Update the inventory expectations when changing those inputs.

### Stage 9B.9 verification

Use the pinned Node 24 installation and an isolated production copy. Run `npm run build`, `npm run verify:build`, then `node scripts/measure-startup.mjs`. Use `--visits`, `--delay`, `--navigation` or `--controls` to isolate a group. The optional `--baseline` mode checks the earlier four-request contract against its previous verified build.

Run `node scripts/verify-startup.mjs --normal --failed --delayed --overlap --interrupted --stalled --disabled --hydration` and `node scripts/verify-site.mjs` for the matching safeguards. The archive tests delay real font responses. The negative image check blocks the first Hero source. All four elements must decode against their individual original file hashes. Do not count cached encoded sizes as transferred bytes.

### Stage 9B.8 verification

Use the pinned Node 24 setup. Run `node scripts/generate-archive-previews.mjs` after changing source images or the generator. It writes `src/app/projects/previews.json` and `public/images/projects/archive/previews/`. Keep both outputs with the source. The generator retains old files and skips upscaling. Review obsolete variants separately. No live image service or hosting change is needed.

In an isolated installation run `npm run build`, `npm run verify:build`, then `node scripts/verify-archive-media.mjs`. Select `--cold`, `--hydration`, `--controls` or `--interaction` individually. The local export check requires Chromium, defaults to Edge and accepts BROWSER_PATH and CHECK_OUTPUT. For a baseline against the previous implementation, run only the cold group with the baseline flag set in a separate copy of the test. The cold run separates total transfer from project media. The other groups exercise pre-hydration image completion, interrupted loading, carousel controls, the selected story image, zoom and return focus.

### Stage 9B.7 verification

Use the pinned Node 24 environment in an isolated checkout with a production build. Run `npm run verify:build` and `node scripts/verify-proposal.mjs`. Individual groups are `--primary`, `--responsive`, `--network`, `--origin`, `--validation` and `--controls`. The network group waits for the actual 20-second timeout. BROWSER_PATH selects a Chromium browser and CHECK_OUTPUT selects the evidence directory.

The harness checks the local export, intercepts POST to /__forms.html and blocks unexpected POSTs. The success fixture exercises the local UI only. Never use a real proposal to run these checks. A timeout leaves remote receipt uncertain. The existing [Netlify setup](#netlify-forms) and confirmation rules are unchanged.

### Stage 9B.6 verification

From the pinned Node 24 checkout with a verified isolated production export, run `npm run verify:build`, then `node scripts/verify-video.mjs`. Choose individual groups with `--blocked`, `--slow`, `--cycles`, `--recovery`, `--isolation`, `--fullscreen` or `--controls`. The harness checks the local HTML against the export, blocks external traffic by default and supplies controlled GET responses. Use BROWSER_PATH for an alternate Chromium executable and CHECK_OUTPUT for an evidence directory.

The separate real SDK check passed with controlled iframe messages. Actual embedded documents returned HTTP 401 in the live probe. Playback, sound and Vimeo’s own fullscreen controls still require a connection that can play the film.

### Stage 9B.5 verification

In the pinned Node 24 environment, use the isolated build workflow above and run `npm run verify:build`. Run `node scripts/verify-captions.mjs` for all profiles or pass individual groups, for example `--classic390 --overlay375 --controls`. Both examples target 311px plots on the tested Edge configuration. The matrix expects a 15px classic gutter and a zero-width overlay gutter. It checks the actual layout width. Set BROWSER_PATH for another Chromium binary. Use CHECK_OUTPUT for a separate results directory.

Each profile selects every year twice under each filter and validates the source events, label fit, routes, hover envelopes, hit circles and anchor positions. Compare compute time separately from the full selection time including the 460ms animation. Run `node scripts/verify-keyboard.mjs --timeline --resize --narrow` for the corresponding key and modal flows.

### Stage 9B.4 verification

Use the pinned Node 24 environment and the isolated build workflow above. Run `node scripts/verify-keyboard.mjs` after `npm run verify:build`. The eight optional switches are `--timeline`, `--partners`, `--resize`, `--pointer`, `--landmarks`, `--controls`, `--semantics` and `--narrow`. The harness serves local HTML, checks its bytes and records the build ID. Use BROWSER_PATH for an alternate Chromium executable. Use the caption harness separately for narrow routing.

### Stage 9B.3 verification

Use the [pinned toolchain and isolated build](#development-and-verification). Run `node scripts/verify-startup.mjs` in that copy. To isolate a group use its name with two hyphens, for example `node scripts/verify-startup.mjs --delayed --overlap`. The remaining groups are normal, nested, failed, interrupted, stalled, disabled, hydration and controls. Allow time for the real deadlines. The controls group exercises a classic scrollbar on Windows. Set BROWSER_PATH to a compatible Chromium executable if needed. The harness checks the production record and served page hashes, blocks external requests and POSTs, and writes results and PNGs beneath CHECK_OUTPUT or .portfolio-local/audit/checks.

The existing measure-load, shot-nav-entrance, shot-nav-mobile, measure-nav-jump and verify-site scripts cover the related navigation and image checks. Missing media, live hosting and delivery remain separate gates.

Historical `scripts/measure-*.mjs`, `scripts/shot-*.mjs` and `scripts/shots/` remain available. Some hardcode ports/paths or obsolete selectors; consult the roadmap before using their output as proof. Do not regenerate the full baseline for documentation or dead-code cleanup.
