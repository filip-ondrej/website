'use client';

import * as React from 'react';
import clsx from 'clsx';
import { LineAnchor } from '@/components/00_LineAnchor';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';

export type CollaborationTitleProps = {
    lines?: string[];
    className?: string;
    scale?: number;               // font size multiplier
    rightOffsetPx?: number;       // horizontal offset of the title FROM THE RIGHT EDGE
    reserveBelowPx?: number;      // spacing below the title block
    showAnchors?: boolean;
    debugGuides?: boolean;
};

/* ================= Styles ================= */
const styles = `
.ct-wrap {
  position: relative;
  width: 100%;
  --ct-line-radius: calc(var(--r-line-active) / 2);
  --ct-right: calc(var(--ct-spine-x) + var(--ct-gap) + var(--ct-line-radius) - var(--ct-ink-right, 0px));
  container-type: inline-size;
  isolation: isolate;
  z-index: 1;
  /* One visible clearance on all three sides. Font insets compensate the
     line box; the reserve is part of the strip clearance, never added to it. */
  display: flex;
  flex-direction: column;
  padding-top: calc(var(--ct-lead) + var(--ct-gap) + var(--ct-line-radius) - var(--ct-ink-top, 0px));
  padding-bottom: var(--ct-trail);
}

/* Title block — normal flow, RIGHT-aligned, offset from the right by --ct-right */
.ct-title {
  position: relative;
  align-self: flex-end;
  margin: 0 var(--ct-right) 0 0;
  max-width: calc(100% - var(--ct-right) - 20px);

  display: flex;
  flex-direction: column;
  gap: 0.04em;
  text-align: right;

  font-family: var(--font-sans, Rajdhani), monospace;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  line-height: 0.92;
  color: rgba(255,255,255,0.94);
  font-weight: 900;
  pointer-events: none;

  /* Preserve the original section-specific display size and weight. */
  --ct-size: calc(var(--ct-scale) * clamp(64px, 8.4cqi, 160px));
}
@supports not (font-size: 1cqi) {
  .ct-title { --ct-size: calc(var(--ct-scale) * clamp(64px, 8.4vw, 160px)); }
}

/* Lines inherit the big size */
.ct-line {
  display: block;
  font-size: var(--ct-size);
  overflow: hidden;
}
.ct-phrase { display: inline-block; white-space: nowrap; }

/* Word slide-up animation */
.ct-word {
  display: inline-block;
  opacity: 0;
  transform: translateY(100%);
  transition:
    transform 0.8s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: calc(var(--ct-i, 0) * 80ms);
}

/* When visible, all words slide up in sequence */
.ct-title.ct-visible .ct-word {
  opacity: 1;
  transform: translateY(0);
}

/* optional debug guides */
.ct-guide {
  position:absolute;
  left:0;
  right:0;
  height:1px;
  background: rgba(255,255,255,0.25);
  pointer-events:none;
  z-index: 100;
}
.ct-guide--mid    { top: 50%; }
.ct-guide--under  { top: var(--ct-under); }

/* ---------------------- TUNNEL ELLIPSE (SVG) ---------------------- */
.ct-tunnel-svg {
  position: absolute;
  bottom: calc(var(--r-collab-portal-gap) - var(--ct-reserve-below));
  /* Track the spine exactly — one source of truth (--ct-spine-x, set inline on .ct-wrap). */
  right: var(--ct-spine-x);
  width: var(--r-collab-portal-width);
  height: calc(var(--r-collab-portal-width) / 5);
  transform: translate(50%, 50%);
  pointer-events: none;
  overflow: visible;
}

.ct-tunnel-ellipse {
  transform-origin: center;
  transform: scale(0);
  transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

/* grow / shrink depending on line progress */
.ct-wrap--tunnel-ready .ct-tunnel-ellipse {
  transform: scale(1);
}

@media (prefers-reduced-motion: reduce) {
  .ct-word {
    transition: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
  .ct-tunnel-ellipse {
    transition: none !important;
  }
}
`;

/** how many px BEFORE the anchor the tunnel opens */
const TUNNEL_OFFSET_PX = 100;

interface WindowWithLine extends Window {
    lineAnchors?: Record<string, { x: number; y: number }>;
    progressTipY?: number;
}

export default function CollaborationTitle({
                                               lines = ['TRUSTED BY THE BEST'],
                                               className,
                                               scale = 0.785,
                                               rightOffsetPx = 200,
                                               reserveBelowPx = 30,
                                               showAnchors = true,
                                               debugGuides = false,
                                           }: CollaborationTitleProps) {
    const ref = React.useRef<HTMLDivElement | null>(null);

    const [visible, setVisible] = React.useState(false);
    const [tunnelReady, setTunnelReady] = React.useState(false);

    React.useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const followingTitle = el.closest('#collaborate')?.nextElementSibling?.querySelector<HTMLElement>('.prt-wrap');
        const property = '--ct-single-line-reference';
        let ownedReference = '';
        const context = document.createElement('canvas').getContext('2d');
        let disposed = false;
        const syncReference = () => {
            if (disposed) return;
            const title = el.querySelector<HTMLElement>('.ct-title');
            const line = el.querySelector<HTMLElement>('.ct-line');
            const crossing = el.querySelector<HTMLElement>('[data-line-anchor="ct-middle-right"]');
            if (context && title && line && crossing) {
                const lineHeight = parseFloat(getComputedStyle(line).lineHeight);
                let top = Infinity, bottom = Infinity, right = Infinity;
                const titleRight = title.getBoundingClientRect().right;
                for (const word of title.querySelectorAll<HTMLElement>('.ct-word')) {
                    const style = getComputedStyle(word);
                    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
                    context.letterSpacing = style.letterSpacing;
                    const metrics = context.measureText(word.textContent ?? '');
                    // A zero-size inline probe gives the real DOM baseline, including
                    // the font's leading. Its Y animation cancels against its parent.
                    const probe = document.createElement('span');
                    probe.style.cssText = 'display:inline-block;width:0;height:0;padding:0;margin:0;vertical-align:baseline';
                    word.append(probe);
                    const bounds = word.getBoundingClientRect();
                    const baseline = probe.getBoundingClientRect().top - bounds.top;
                    probe.remove();
                    top = Math.min(top, baseline - metrics.actualBoundingBoxAscent);
                    bottom = Math.min(bottom, lineHeight - baseline - metrics.actualBoundingBoxDescent);
                    right = Math.min(right, titleRight - bounds.left - metrics.actualBoundingBoxRight);
                }
                if (![top, bottom, right].every(Number.isFinite)) return;
                for (const [name, value] of [['top', top], ['bottom', bottom], ['right', right]] as const) {
                    const property = `--ct-ink-${name}`;
                    const length = `${value.toFixed(3)}px`;
                    if (el.style.getPropertyValue(property) !== length) el.style.setProperty(property, length);
                }
                // Equivalent one-line composition: top clearance + one line's ink
                // + bottom clearance. Actual wrapped title height never enters it.
                const titleGap = title.getBoundingClientRect().top - crossing.getBoundingClientRect().top;
                const wrapper = getComputedStyle(el);
                const trail = parseFloat(wrapper.paddingBottom) + parseFloat(wrapper.marginBottom);
                if (followingTitle && Number.isFinite(lineHeight) && Number.isFinite(trail)) {
                    const reference = `${(titleGap + lineHeight + trail).toFixed(3)}px`;
                    if (followingTitle.style.getPropertyValue(property) !== reference) {
                        followingTitle.style.setProperty(property, reference);
                    }
                    ownedReference = reference;
                }
            }
            requestAnchorMeasurements();
        };
        const observer = new ResizeObserver(syncReference);
        observer.observe(el);
        document.fonts.addEventListener('loadingdone', syncReference);
        void document.fonts.ready.then(syncReference);
        syncReference();
        return () => {
            disposed = true;
            observer.disconnect();
            document.fonts.removeEventListener('loadingdone', syncReference);
            if (followingTitle?.style.getPropertyValue(property) === ownedReference) {
                followingTitle.style.removeProperty(property);
            }
        };
    }, [reserveBelowPx]);

    // Title words: start when this section enters viewport
    React.useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const io = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (entry?.isIntersecting) {
                    setVisible(true);
                    io.disconnect();
                }
            },
            { rootMargin: '0px 0px -30% 0px', threshold: 0.5 }
        );

        io.observe(el);
        return () => io.disconnect();
    }, []);

    // Tunnel open/close: based on line tip Y vs ct-bottom-right anchor Y
    React.useEffect(() => {
        const handleProximity = () => {
            if (typeof window === 'undefined') return;
            const win = window as WindowWithLine;

            const anchors = win.lineAnchors;
            if (!anchors) return;

            const bottomAnchor = anchors['ct-bottom-right'];
            if (!bottomAnchor) return;

            const tipY = win.progressTipY;
            if (typeof tipY !== 'number') return;

            // open once the tip gets within 100px ABOVE the anchor,
            // stay open while tip is at/ below that (scrolling down),
            // close only when tip goes back above that threshold.
            const shouldBeReady = tipY >= bottomAnchor.y - TUNNEL_OFFSET_PX;

            setTunnelReady(shouldBeReady);
        };

        handleProximity();
        window.addEventListener('scroll', handleProximity, { passive: true });
        window.addEventListener('anchors-updated', handleProximity);

        return () => {
            window.removeEventListener('scroll', handleProximity);
            window.removeEventListener('anchors-updated', handleProximity);
        };
    }, []);

    // Split lines into words for the slide-up animation
    const allLines = React.useMemo(
        () => lines.map((line) => line.split(' ').filter(Boolean)),
        [lines]
    );
    const renderWords = (words: string[], lineIdx: number, offset = 0) => words.map((word, wordIdx) => (
        <React.Fragment key={`${lineIdx}-${offset + wordIdx}-${word}`}>
            <span className="ct-word" style={{ '--ct-i': lineIdx * 10 + offset + wordIdx } as React.CSSProperties}>{word}</span>
            {wordIdx < words.length - 1 && ' '}
        </React.Fragment>
    ));

    // Keep the original section lead and responsive optical gap. Ink insets and
    // stroke radius turn that one gap into equal visible clearances; wrapped
    // lines add normal-flow height above the strip only.
    const wrapperStyle: React.CSSProperties & {
        ['--ct-scale']: string;
        ['--ct-reference-right']: string;
        ['--ct-spine-x']: string;
        ['--ct-lead']: string;
        ['--ct-gap']: string;
        ['--ct-trail']: string;
        ['--ct-under']: string;
        ['--ct-reserve-below']: string;
    } = {
        ['--ct-scale']: String(scale),
        // Fluid right-edge offset (see --ct-right in styles): floors at gutter, caps at rem,
        // tracks vw so it stays glued to the spine on resize. No-op at 1440.
        ['--ct-reference-right']: `clamp(var(--gutter), ${rightOffsetPx / 14.4}vw, calc(${rightOffsetPx / 16} * var(--legacy-rem)))`,
        // Canonical viewport rail, shared with every title anchor and the tunnel.
        ['--ct-spine-x']: 'var(--r-spine-content-inset)',
        // lead-in (space above the line) — compact, the gap from the previous section
        ['--ct-lead']: 'clamp(140px, 26vh, 300px)',
        // Retain the original responsive optical spacing, shared by every side.
        ['--ct-gap']: 'calc(var(--ct-reference-right) - clamp(18px, min(6.944vw, calc(6.25 * var(--legacy-rem))), 160px))',
        ['--ct-trail']: 'max(0px, calc(var(--ct-gap) - var(--ct-ink-bottom, 0px) - var(--ct-reserve-below)))',
        // title top / under-anchor point
        ['--ct-under']: 'calc(var(--ct-lead) + var(--ct-gap) + var(--ct-line-radius) - var(--ct-ink-top, 0px))',
        ['--ct-reserve-below']: `min(${reserveBelowPx}px, max(0px, calc(var(--ct-gap) - var(--ct-ink-bottom, 0px))))`,
    };

    return (
        <>
            <div
                ref={ref}
                className={clsx(
                    'ct-wrap',
                    className,
                    visible && 'ct-wrap--visible',
                    tunnelReady && 'ct-wrap--tunnel-ready'
                )}
                style={{ ...wrapperStyle, marginBottom: 'var(--ct-reserve-below)' }}
                aria-hidden="true"
            >
                <style>{styles}</style>

                {debugGuides && (
                    <>
                        <div className="ct-guide ct-guide--mid" />
                        <div className="ct-guide ct-guide--under" />
                    </>
                )}

                {showAnchors && (
                    <div className="pointer-events-none absolute inset-0 z-[5]">
                        {/* MIRRORED: start/top on the LEFT */}
                        <div className="absolute left-0 top-[12px]">
                        <LineAnchor id="ct-start-left-top" position="left" offsetX={100} rail="content" />
                        </div>
                        {/* Middle horizontal line - rides the title's lead-in (Bounded Journey) */}
                        <div className="absolute left-0 w-0" style={{ top: 'var(--ct-lead)' }}>
                        <LineAnchor id="ct-middle-left" position="left" offsetX={100} rail="content" />
                        </div>
                        <div className="absolute right-0 w-0" style={{ top: 'var(--ct-lead)' }}>
                            <LineAnchor id="ct-middle-right" position="right" offsetX={100} rail="content" />
                        </div>
                        {/* Under anchor on the RIGHT */}
                        <div className="absolute right-0 w-0" style={{ top: 'var(--ct-under)' }}>
                            <LineAnchor id="ct-under-right" position="right" offsetX={100} rail="content" />
                        </div>
                        {/* Bottom anchor on the RIGHT */}
                        <div className="absolute right-0" style={{ bottom: 'calc(var(--r-collab-portal-gap) - var(--ct-reserve-below) - var(--r-collab-portal-depth))' }}>
                            <LineAnchor id="ct-bottom-right" position="right" offsetX={100} rail="content" />
                        </div>

                        {/* SVG Tunnel ellipse around bottom anchor - layered rings with strokes */}
                        <svg
                            className="ct-tunnel-svg"
                            viewBox="0 0 100 20"
                            preserveAspectRatio="xMidYMid meet"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <defs>
                                {/* Main tunnel boundary - clips everything to the base ellipse */}
                                <clipPath id="tunnel-boundary">
                                    <ellipse cx="50" cy="10" rx="50" ry="10" />
                                </clipPath>
                            </defs>

                            {/* Group all rings inside the main tunnel boundary */}
                            <g clipPath="url(#tunnel-boundary)">
                                {/* Fill the base to create solid background */}
                                <ellipse
                                    className="ct-tunnel-ellipse"
                                    cx="50"
                                    cy="10"
                                    rx="50"
                                    ry="10"
                                    fill="rgba(255,255,255,0.05)"
                                />

                                {/* Ring outlines - each is a stroke showing the "step" */}
                                <ellipse
                                    className="ct-tunnel-ellipse"
                                    cx="50"
                                    cy="10"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.24)"
                                    strokeWidth="2.5"
                                />

                                <ellipse
                                    className="ct-tunnel-ellipse"
                                    cx="50"
                                    cy="11.5"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.20)"
                                    strokeWidth="1"
                                />

                                <ellipse
                                    className="ct-tunnel-ellipse"
                                    cx="50"
                                    cy="13"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.16)"
                                    strokeWidth="1"
                                />

                                <ellipse
                                    className="ct-tunnel-ellipse"
                                    cx="50"
                                    cy="14.5"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.12)"
                                    strokeWidth="1"
                                />

                                <ellipse
                                    className="ct-tunnel-ellipse"
                                    cx="50"
                                    cy="16"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.08)"
                                    strokeWidth="1"
                                />

                                <ellipse
                                    className="ct-tunnel-ellipse"
                                    cx="50"
                                    cy="17.5"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.05)"
                                    strokeWidth="0.8"
                                />
                            </g>
                        </svg>
                    </div>
                )}

                <h1 className={clsx('ct-title', visible && 'ct-visible')}>
                    {allLines.map((words, lineIdx) => (
                        <span key={lineIdx} className="ct-line">
                            {allLines.length === 1 && words.join(' ') === 'TRUSTED BY THE BEST' ? <>
                                <span className="ct-phrase">{renderWords(words.slice(0, 2), lineIdx)}</span>{' '}
                                <span className="ct-phrase">{renderWords(words.slice(2), lineIdx, 2)}</span>
                            </> : renderWords(words, lineIdx)}
                        </span>
                    ))}
                </h1>
            </div>
        </>
    );
}
