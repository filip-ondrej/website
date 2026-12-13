'use client';

import * as React from 'react';
import clsx from 'clsx';
import { LineAnchor } from '@/components/00_LineAnchor';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';

export type PressRecognitionTitleProps = {
    lines?: string[];
    className?: string;
    scale?: number;               // font size multiplier
    leftOffsetPx?: number;        // reference optical inset at 1440px
    reserveBelowPx?: number;      // spacing below the title block
    showAnchors?: boolean;
    debugGuides?: boolean;
};

/* pixels before the anchor where the tunnel opens */
const TUNNEL_OFFSET_PX = 100;

/* for reading globals written by ProgressLine */
interface WindowWithLine extends Window {
    lineAnchors?: Record<string, { x: number; y: number }>;
    progressTipY?: number;
}

/* ================= Styles ================= */
const styles = `
.prt-wrap {
  position: relative;
  width: 100%;
  --r-rail: var(--r-spine-content-inset);
  container-type: inline-size;
  isolation: isolate;
  z-index: 1;
  display: flex;
  flex-direction: column;
  --prt-line-radius: calc(var(--r-line-active) / 2);
  padding-top: var(--prt-under);
  padding-bottom: var(--prt-trail);
}

/* Title block — normal flow, LEFT-aligned, offset left by --prt-left */
.prt-title {
  position: relative;
  margin: 0 var(--prt-end) 0 var(--prt-left);

  display: flex;
  flex-direction: column;
  gap: 0.04em;

  font-family: var(--font-sans, Rajdhani), monospace;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  line-height: 0.96;
  color: rgba(255,255,255,0.94);
  font-weight: 700;
  pointer-events: none;

  --prt-size: calc(var(--r-type-section) * var(--prt-scale) / .785);
}
.prt-phrase { display: inline-block; white-space: nowrap; }

/* Lines inherit the big size */
.prt-line {
  display: block;
  font-size: var(--prt-size);
  overflow: hidden;
}

/* Word slide-up animation */
.prt-word {
  display: inline-block;
  opacity: 0;
  transform: translateY(100%);
  transition:
    transform 0.8s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: calc(var(--prt-i, 0) * 80ms);
}

/* When visible, all words slide up in sequence */
.prt-title.prt-visible .prt-word {
  opacity: 1;
  transform: translateY(0);
}

/* optional debug guides */
.prt-guide {
  position:absolute;
  left:0;
  right:0;
  height:1px;
  background: rgba(255,255,255,0.25);
  pointer-events:none;
  z-index: 100;
}
.prt-guide--mid    { top: 50%; }
.prt-guide--under  { top: var(--prt-under); }

/* ---------------------- TUNNEL ELLIPSE (SVG) - TOP ENTRY ---------------------- */
.prt-tunnel-svg {
  position: absolute;
  top: var(--r-collab-portal-gap);
  /* Match the incoming canonical rail and the approved collaboration portal. */
  right: var(--r-spine-content-inset);
  width: var(--r-collab-portal-width);
  height: calc(var(--r-collab-portal-width) / 5);
  transform: translate(50%, -50%);
  pointer-events: none;
  overflow: visible;
}

.prt-tunnel-ellipse {
  transform-origin: center;
  transform: scale(0);
  transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

/* open state */
.prt-wrap--tunnel-ready .prt-tunnel-ellipse {
  transform: scale(1);
}

@media (prefers-reduced-motion: reduce) {
  .prt-word {
    transition: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
  .prt-tunnel-ellipse {
    transition: none !important;
  }
}
`;

export default function PressRecognitionTitle({
                                                  lines = ['PRESS & RECOGNITION'],
                                                  className,
                                                  scale = 0.785,
                                                  leftOffsetPx = 200,
                                                  reserveBelowPx = 30,
                                                  showAnchors = true,
                                                  debugGuides = false,
                                              }: PressRecognitionTitleProps) {
    const ref = React.useRef<HTMLDivElement | null>(null);
    const [visible, setVisible] = React.useState(false);
    const [tunnelReady, setTunnelReady] = React.useState(false);

    React.useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        let disposed = false;
        const context = document.createElement('canvas').getContext('2d');
        const measure = () => {
            if (disposed || !context) return;
            const line = el.querySelector<HTMLElement>('.prt-line');
            const title = el.querySelector<HTMLElement>('.prt-title');
            if (!line || !title) return;
            const lineHeight = parseFloat(getComputedStyle(line).lineHeight);
            let top = Infinity, bottom = Infinity, left = Infinity;
            const titleLeft = title.getBoundingClientRect().left;
            for (const word of title.querySelectorAll<HTMLElement>('.prt-word')) {
                const style = getComputedStyle(word);
                context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
                context.letterSpacing = style.letterSpacing;
                const metrics = context.measureText(word.textContent ?? '');
                const probe = document.createElement('span');
                probe.style.cssText = 'display:inline-block;width:0;height:0;padding:0;margin:0;vertical-align:baseline';
                word.append(probe);
                const bounds = word.getBoundingClientRect();
                const baseline = probe.getBoundingClientRect().top - bounds.top;
                probe.remove();
                top = Math.min(top, baseline - metrics.actualBoundingBoxAscent);
                bottom = Math.min(bottom, lineHeight - baseline - metrics.actualBoundingBoxDescent);
                left = Math.min(left, bounds.left - titleLeft - metrics.actualBoundingBoxLeft);
            }
            if (![top, bottom, left].every(Number.isFinite)) return;
            for (const [name, value] of [['top', top], ['bottom', bottom], ['left', left]] as const) {
                const property = `--prt-ink-${name}`, length = `${value.toFixed(3)}px`;
                if (el.style.getPropertyValue(property) !== length) el.style.setProperty(property, length);
            }
            requestAnchorMeasurements();
        };
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        document.fonts.addEventListener('loadingdone', measure);
        void document.fonts.ready.then(measure);
        measure();
        return () => { disposed = true; observer.disconnect(); document.fonts.removeEventListener('loadingdone', measure); };
    }, [lines, scale]);

    // Title animation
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

    // Tunnel open/close based on line tip vs prt-start-right-top anchor
    React.useEffect(() => {
        const handleProximity = () => {
            if (typeof window === 'undefined') return;
            const win = window as WindowWithLine;

            const anchors = win.lineAnchors;
            if (!anchors) return;

            const startAnchor = anchors['prt-start-right-top'];
            if (!startAnchor) return;

            const tipY = win.progressTipY;
            if (typeof tipY !== 'number') return;

            // open once tip gets within 100px ABOVE that anchor
            // and stay open while tip is below it;
            // close again when tip moves more than 100px above.
            const shouldBeReady = tipY >= startAnchor.y - TUNNEL_OFFSET_PX;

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

    const allLines = React.useMemo(
        () => lines.map((line) => line.split(' ').filter(Boolean)),
        [lines]
    );

    const wrapperStyle: React.CSSProperties & {
        ['--prt-scale']: string;
        ['--prt-left']: string;
        ['--prt-spine-x']: string;
        ['--prt-lead']: string;
        ['--prt-base-lead']: string;
        ['--prt-gap']: string;
        ['--prt-trail']: string;
        ['--prt-under']: string;
        ['--prt-end']: string;
        ['--prt-reserve-below']: string;
    } = {
        ['--prt-scale']: String(scale),
        // One optical gap from the canonical rail; compensate actual glyph ink.
        ['--prt-left']: 'calc(var(--r-spine-content-inset) + var(--prt-gap) + var(--prt-line-radius) - var(--prt-ink-left, 0px))',
        // The existing portal and crossing share this canonical viewport rail.
        ['--prt-spine-x']: 'var(--r-spine-content-inset)',
        ['--prt-base-lead']: 'clamp(140px, 26vh, 300px)',
        // Collaboration owns only this incoming crossing budget. One-line ink
        // composition stays independent of title wrapping at every width.
        ['--prt-lead']: 'var(--ct-single-line-reference, var(--prt-base-lead))',
        // Top, side and following clearance share the canonical title gap.
        // The optional inset keeps its 1440px reference meaning.
        ['--prt-gap']: `calc(var(--r-title-gap) * ${Math.max(0, leftOffsetPx - 100) / 100})`,
        ['--prt-trail']: 'max(0px, calc(var(--prt-gap) - var(--prt-ink-bottom, 0px) - var(--prt-reserve-below)))',
        ['--prt-under']: 'calc(var(--prt-lead) + var(--prt-gap) + var(--prt-line-radius) - var(--prt-ink-top, 0px))',
        ['--prt-end']: 'calc(var(--r-spine-content-inset) + var(--prt-gap))',
        ['--prt-reserve-below']: `min(${reserveBelowPx}px, max(0px, calc(var(--prt-gap) - var(--prt-ink-bottom, 0px))))`,
    };

    return (
        <>
            <div
                ref={ref}
                className={clsx(
                    'prt-wrap r-layout',
                    className,
                    tunnelReady && 'prt-wrap--tunnel-ready'
                )}
                style={{ ...wrapperStyle, marginBottom: 'var(--prt-reserve-below)' }}
                aria-hidden="true"
            >
                <style>{styles}</style>

                {debugGuides && (
                    <>
                        <div className="prt-guide prt-guide--mid" />
                        <div className="prt-guide prt-guide--under" />
                    </>
                )}

                {showAnchors && (
                    <div className="pointer-events-none absolute inset-0 z-[5]">
                        {/* TOP RIGHT start anchor */}
                        <div className="absolute right-0" style={{ top: 'calc(var(--r-collab-portal-gap) - var(--r-collab-portal-depth))' }}>
                            <LineAnchor id="prt-start-right-top" position="right" offsetX={100} rail="content" />
                        </div>
                        {/* Middle anchors */}
                        <div className="absolute right-0 w-0" style={{ top: 'var(--prt-lead)' }}>
                            <LineAnchor id="prt-middle-right" position="right" offsetX={100} rail="content" />
                        </div>
                        <div className="absolute left-0 w-0" style={{ top: 'var(--prt-lead)' }}>
                            <LineAnchor id="prt-middle-left" position="left" offsetX={100} rail="content" />
                        </div>
                        {/* Under + bottom */}
                        <div className="absolute left-0 w-0" style={{ top: 'var(--prt-under)' }}>
                            <LineAnchor id="prt-under-left" position="left" offsetX={100} rail="content" />
                        </div>
                        <div className="absolute left-0 bottom-[12px]">
                            <LineAnchor id="prt-bottom-left" position="left" offsetX={100} rail="content" />
                        </div>

                        {/* SVG Tunnel ellipse at top anchor - entry point (built upward) */}
                        <svg
                            className="prt-tunnel-svg"
                            viewBox="0 0 100 20"
                            preserveAspectRatio="xMidYMid meet"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <defs>
                                {/* Main tunnel boundary - clips everything to the base ellipse */}
                                <clipPath id="tunnel-boundary-top">
                                    <ellipse cx="50" cy="10" rx="50" ry="10" />
                                </clipPath>
                            </defs>

                            {/* Group all rings inside the main tunnel boundary */}
                            <g clipPath="url(#tunnel-boundary-top)">
                                {/* Fill the base to create solid background */}
                                <ellipse
                                    className="prt-tunnel-ellipse"
                                    cx="50"
                                    cy="10"
                                    rx="50"
                                    ry="10"
                                    fill="rgba(255,255,255,0.05)"
                                />

                                {/* Ring outlines - shifted UPWARD (negative direction) */}
                                <ellipse
                                    className="prt-tunnel-ellipse"
                                    cx="50"
                                    cy="10"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.24)"
                                    strokeWidth="2.5"
                                />

                                <ellipse
                                    className="prt-tunnel-ellipse"
                                    cx="50"
                                    cy="8.5"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.20)"
                                    strokeWidth="1"
                                />

                                <ellipse
                                    className="prt-tunnel-ellipse"
                                    cx="50"
                                    cy="7"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.16)"
                                    strokeWidth="1"
                                />

                                <ellipse
                                    className="prt-tunnel-ellipse"
                                    cx="50"
                                    cy="5.5"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.12)"
                                    strokeWidth="1"
                                />

                                <ellipse
                                    className="prt-tunnel-ellipse"
                                    cx="50"
                                    cy="4"
                                    rx="50"
                                    ry="10"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.08)"
                                    strokeWidth="1"
                                />

                                <ellipse
                                    className="prt-tunnel-ellipse"
                                    cx="50"
                                    cy="2.5"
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

                <h1 className={clsx('prt-title', visible && 'prt-visible')}>
                    {allLines.map((words, lineIdx) => (
                        <span key={lineIdx} className="prt-line">
                            {(words.join(' ') === 'PRESS & RECOGNITION' ? [words.slice(0, 2), words.slice(2)] : [words]).map((phrase, phraseIdx, phrases) => (
                                <React.Fragment key={phraseIdx}>
                                    <span className="prt-phrase">
                                        {phrase.map((word, wordIdx) => (
                                            <React.Fragment key={wordIdx}>
                                                <span className="prt-word" style={{ '--prt-i': lineIdx * 10 + (phraseIdx ? 2 : 0) + wordIdx } as React.CSSProperties}>{word}</span>
                                                {wordIdx < phrase.length - 1 && ' '}
                                            </React.Fragment>
                                        ))}
                                    </span>
                                    {phraseIdx < phrases.length - 1 && ' '}
                                </React.Fragment>
                            ))}
                        </span>
                    ))}
                </h1>
            </div>
        </>
    );
}
