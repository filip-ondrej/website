# Visual identity and design decisions

This document owns identity and accepted design intent. [ROADMAP.md](ROADMAP.md) owns unfinished work; [AGENTS.md](AGENTS.md) owns technical constraints. Historical formulas below explain the implementation, not certify its responsiveness.

## Identity and composition

Dark, calm, engineered. Evidence and numbers carry the portfolio; technical structure is visible through indices, hairlines, cages, tapes and the continuous journey line. Preserve this identity during consolidation and future responsive work.

**1440 × 900 CSS pixels is a composition reference, not an immutable constraint.** Future responsive work may deliberately refine it. The baseline is diagnostic evidence, not accepted design. Typography, media, containers and section geometry scale inconsistently, particularly below approximately 1200px and above 2500px. Establish coherent scaling/reflow before shared visual component extraction; neither is implemented in cleanup.

Current order remains Hero → TitleReveal → PromoVideo → TimelineTitle/graph → ProjectTitle/projects → CollaborationTitle/rail → PressRecognitionTitle/press → circuit → ContactTitle/footer. Projects-before-graph was tried and reverted; navigation gives projects skim access. GitHub was intentionally removed from contact links. Current circuit artwork is live, with final acceptance unrecorded.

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
| Root | `clamp(.6875rem,.25rem + .833vw,1.375rem)` ≈16px; clamps at 11–22px. |
| Hero title / subtitle | 5.6rem (~89.6px) / 1.375rem (~22px); intentionally quieter over the portrait. |
| TitleReveal | Dramatic ~79.5 / 159 / 79.5px three-line hierarchy; intentionally differs from section titles. |
| Five section titles | `0.785 × clamp(64px,8.4cqi,160px)` ≈95px. |
| Content gutter | `clamp(2rem,8.5vw,6.25rem)` ≈100px. |
| Spine inset mirror | `clamp(18px,min(6.944vw,6.25rem),160px)`. |

Mixed rem, cqi, vw, fixed-pixel, viewport-height and JS measurements do **not** form a coherent responsive system. Per-element lock points and height-coupled page type caused previous failures; these lessons do not justify freezing the current formula. Coordinate type, readable line length, media aspect/crop, container bounds, reflow and anchor-bearing geometry in the next phase.

Keep purposeful breakpoints until that system is designed: nav 980px, footer columns 640px, graph controls 1100px, projects 1200/900px and the matrix's 8→3-column sequence. Matrix 1/2/3-square density and hidden compact-card details are deliberate current presentation, not proof of legibility everywhere.

## Motion, dialogs and interaction contracts

- Calm ease-out: `cubic-bezier(.16,1,.3,1)`, generally .3–.6s. Graph caption duration is length-driven; do not normalize blindly. Reveals commonly use opacity plus 40px rise. No perpetual bouncing.
- Scroll drives titles, graph focus and the line. Ambient tape/gallery motion should pause appropriately and respect reduced motion. Current rail/counter/autoplay exceptions are known defects, not approved exemptions.
- Preserve existing square dialogs (`min(90vmin,900px)`), vmin interiors, centered story column and sticky context/navigation/close header. They share intent but duplicate implementation. Defer visual extraction until responsive architecture is settled.
- Target dialog behavior: Escape closes, arrows navigate/scroll, Tab stays inside, focus enters and returns to the opener, background scrolling yields through the shared lock. ProjectModal is the behavioral reference; other dialogs do not meet every requirement yet.
- Use visible keyboard-only focus (`:focus-visible`), such as the thin white outline or equivalent expansion/glow. Removing default rectangles does not authorize invisible focus.
- Group-hover dimming, small lifts and corner glyphs preserve layout. Graph caption hover scales (1.14/.9) and dot growth are intentional exceptions to generic small-hover guidance.

Copy/media rules and provisional facts are in [CONTENT_GUIDE.md](CONTENT_GUIDE.md). Missing media should eventually produce deliberate empty states; that contract is not universally implemented. No visual/responsive fixes belong to repository cleanup.
