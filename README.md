# Filip Ondrej portfolio

Robotics and engineering portfolio for accelerator recruiters, founders and collaborators. Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, styled-jsx and Rajdhani; deployed as a static export.

## Development and verification

Run repository commands from this directory (`filipondrej-site/frontend`), not the JetBrains agent directory. Confirm with `git rev-parse --show-toplevel`.

The installed toolchain requires Node **22.12 or newer** (Puppeteer). Cleanup verification uses Node **26.13.1** and npm **11.20.0**. Use the committed npm lockfile. Netlify still pins Node 18: this is an unresolved deployment risk, not the supported local tooling requirement.

```sh
npm ci
npm run dev
npm run build
npm start
```

| Command | Purpose |
|---|---|
| `npm run dev` | Development server; use the port printed by Next. |
| `npm run build` | Compile, lint, typecheck and export to `out/`. |
| `npm start` | Serve static `out/`. |
| `npm run img` | Generate hero/footer WebP from original PNG/JPG inputs. Writes media; run only when intended. |

Do not build against the `.next/` used by an active development server. Use an isolated temporary source snapshot with existing dependencies when necessary; keep that snapshot outside this repository. No dependency installation is needed for cleanup verification.

## Routes and source map

- `/`: Hero → TitleReveal → film → timeline title/graph → project title/cards → collaboration title/rail → press title/carousel → circuit artwork → contact title. Global navigation, loader, ProgressLine and footer live in `src/app/layout.tsx`.
- `/projects`: matrix and shared project modal, with the global shell/footer.
- `/test`: retired demonstration route; no longer exported.
- `/collaborate` and `/cv/filip-ondrej-cv.pdf`: linked but currently missing; release blockers.

`src/app/` owns pages, `src/components/` live UI, `src/data/` domain records, `public/content/` story Markdown, and `src/lib/` loaders/typewriter/scroll lock/path helper. `next.config.mjs` is the single Next configuration (`output: 'export'`, unoptimized images). `netlify.toml` publishes `out/`; its legacy SPA fallback needs a static-routing review.

## Documentation and diagnostics

| Document | Authority |
|---|---|
| [AGENTS.md](AGENTS.md) | Workflow, runtime dependencies and technical lessons. |
| [STYLE_GUIDE.md](STYLE_GUIDE.md) | Identity, accepted design decisions and implementation exceptions. |
| [CONTENT_GUIDE.md](CONTENT_GUIDE.md) | Schemas, authoring conventions and owner-supplied fact bank. |
| [ROADMAP.md](ROADMAP.md) | Priorities, unresolved risks and acceptance criteria. |
| [Archive index](docs/archive/README.md) | Superseded handoffs and provenance; historical instructions are not active policy. |

Audit reports, screenshots and diagnostics are in ignored `.audit/2026-12-01/`; start with its `README.md`. These captures are **diagnostic evidence, not an accepted responsive design**. Typography, media, containers and section geometry scale inconsistently, particularly below approximately 1200px and above 2500px. Establish coherent scaling and reflow before extracting shared visual components. The **1440 × 900 CSS-pixel composition is a design reference, not an immutable constraint**.

Historical `scripts/measure-*.mjs`, `scripts/shot-*.mjs` and `scripts/shots/` remain available. Some hardcode ports/paths or obsolete selectors; consult the roadmap before using their output as proof. Do not regenerate the full baseline for documentation or dead-code cleanup.
