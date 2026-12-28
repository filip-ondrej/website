'use client';

import * as React from 'react';
import clsx from 'clsx';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';
import { observeDecorativeLoop } from '@/lib/observeAnimationActivity';
import { LineAnchor } from '@/components/00_LineAnchor';
import { useScrollProgress, useChasingTypewriter } from '@/lib/titleTypewriter';

/** A run of characters within a title line; gold runs get the gradient. */
export type TitleSegment = { text: string; gold?: boolean };

type ContactTitleProps = {
    lines?: TitleSegment[][];
    className?: string;
    scale?: number;               // font size multiplier
    leftOffsetPx?: number;        // horizontal offset of the title
    reserveBelowPx?: number;      // spacing below the title section
    showAnchors?: boolean;
    debugGuides?: boolean;

    /** typing controls */
    typingMsPerChar?: number;     // default 50–75
    startThreshold?: number;      // IO threshold to start
    startRootMargin?: string;     // IO rootMargin
    startDelayMs?: number;        // delay after intersect
};

/* ================= Styles ================= */
const styles = `
.cft-wrap {
  position: relative; width: 100%;
  container-type: inline-size;
  --r-rail: var(--r-spine-content-inset);
  --cft-line-radius: calc(var(--r-line-active) / 2);
  isolation: isolate;
  z-index: 1;
  display: flex;
  flex-direction: column;
  padding-top: var(--cft-under);
  padding-bottom: var(--cft-trail);
}

/* Title block — normal flow, offset left by --cft-left */
.cft-title {
  position: relative;
  margin: 0 var(--cft-end) 0 var(--cft-left);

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

  --cft-size: calc(var(--r-type-section) * var(--cft-scale) / .785);
}
.cft-line { display:block; font-size: var(--cft-size); }
.cft-phrase { display:inline-block; max-width:100%; }
.cft-word { display:inline-block; white-space:nowrap; }

.cft-ch { display:inline-block; visibility:hidden; }
.cft-ch--v { visibility:visible; }

/* Gold run — gradient clips across the WHOLE segment (one smooth sweep over
   the word). Hidden glyphs must stay out of the parent's text clip. */
.cft-gold {
  background: linear-gradient(135deg,#FEF3C7 0%,#FDE047 25%,#FFD60A 50%,#F59E0B 75%,#B45309 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 0 12px rgba(255,214,10,0.35));
  animation: cftGoldShimmer 3s ease-in-out infinite;
}
@keyframes cftGoldShimmer { 0%,100%{filter:drop-shadow(0 0 8px rgba(255,214,10,0.4))} 50%{filter:drop-shadow(0 0 12px rgba(255,214,10,0.6))} }

.cft-cur {
  display:inline-block;
  position:absolute;
  width:0;
  border-left:3px solid rgba(255,255,255,0.9);
  height:0.9em;
  background: rgba(255,255,255,0.9);
  margin-left:4px;
  vertical-align:middle;
  opacity:0;
}
.cft-cur--typing { opacity:1; animation:none; }
.cft-cur--paused { opacity:1; animation: cftBlink .8s step-end infinite; }
.cft-cur--done   { opacity:1; animation: cftBlink .8s step-end 4, cftFade .6s ease-out 2.5s forwards; }

@keyframes cftBlink { 0%,50%{opacity:1} 51%,100%{opacity:0} }
@keyframes cftFade { to { opacity:0 } }

/* optional debug guides */
.cft-guide {
  position:absolute;
  left:0; right:0;
  height:1px;
  background: rgba(255,255,255,0.25);
  pointer-events:none;
  z-index: 100;
}
.cft-guide--mid    { top: 50%; }
.cft-guide--under  { top: var(--cft-under); }

@media (prefers-reduced-motion: reduce) {
  .cft-cur  { animation: none !important; }
  .cft-gold { animation: none !important; }
}
`;

export default function ContactTitle({
                                         // Keep the closing sentence together where it fits; compact
                                         // compositions wrap between two deliberate, unbroken phrases.
                                         lines = [[
                                             { text: 'READY', gold: true },
                                             { text: ' WHEN YOU ARE ' },
                                             { text: ';)', gold: true },
                                         ]],
                                         className,
                                         scale = 0.785,
                                         leftOffsetPx = 200,
                                         reserveBelowPx = 30,
                                         showAnchors = true,
                                         debugGuides = false,

                                         typingMsPerChar = 75,
                                         startThreshold = 0.5,
                                         startRootMargin = '0px 0px -10% 0px',
                                         startDelayMs = 0,
                                     }: ContactTitleProps) {
    const ref = React.useRef<HTMLDivElement | null>(null);

    // Respect prefers-reduced-motion. The typewriter reveal + cursor are JS-driven,
    // so the CSS @media block can't disable them; we short-circuit to the fully-typed
    // title, statically, with no scroll animation.
    const [reducedMotion, setReducedMotion] = React.useState(false);
    React.useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const apply = () => setReducedMotion(mq.matches);
        apply();
        mq.addEventListener('change', apply);
        return () => mq.removeEventListener('change', apply);
    }, []);

    // Finish at the usual 80% or at the page limit, even if a direct jump
    // skipped the intersection gate. The typewriter still types every character.
    const [lockedComplete, setLockedComplete] = React.useState(false);
    const finish = React.useCallback(() => setLockedComplete(true), []);

    // Start gate: begin typing once the section enters the viewport
    const [started, setStarted] = React.useState(false);
    React.useEffect(() => {
        const el = ref.current;
        if (!el || started || lockedComplete) return;

        const io = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    const fire = () => setStarted(true);
                    if (startDelayMs > 0) {
                        window.setTimeout(fire, startDelayMs);
                    } else {
                        fire();
                    }
                    io.disconnect();
                }
            },
            { threshold: startThreshold, rootMargin: startRootMargin },
        );

        io.observe(el);
        return () => io.disconnect();
    }, [started, lockedComplete, startThreshold, startRootMargin, startDelayMs]);

    const { progress, isPaused } = useScrollProgress(ref, lockedComplete || reducedMotion, finish);
    const gatedProgress = started ? progress : 0;

    // Per-line char counts (a line is an array of segments)
    const lineLengths = React.useMemo(
        () => lines.map((segs) => segs.reduce((a, s) => a + s.text.length, 0)),
        [lines],
    );
    const totalChars = React.useMemo(
        () => lineLengths.reduce((s, l) => s + l, 0),
        [lineLengths],
    );

    React.useEffect(() => {
        if (gatedProgress >= 0.8) finish();
    }, [gatedProgress, finish]);

    const targetChars = React.useMemo(
        () =>
            lockedComplete
                ? totalChars
                : Math.floor(gatedProgress * totalChars),
        [gatedProgress, totalChars, lockedComplete],
    );

    const animatedTyped = useChasingTypewriter(
        targetChars,
        typingMsPerChar,
        lockedComplete ? totalChars : undefined,
    );
    // Reduced motion: jump straight to the fully-typed title, no animation.
    const typedChars = reducedMotion ? totalChars : animatedTyped;

    const visible = React.useMemo(() => {
        let remaining = typedChars;
        return lineLengths.map((len) => {
            const c = Math.min(len, Math.max(0, remaining));
            remaining -= len;
            return c;
        });
    }, [typedChars, lineLengths]);

    const allDone = reducedMotion || (lockedComplete && typedChars === totalChars);

    const textKey = lines.map(segs => segs.map(seg => seg.text).join('')).join('\n');
    React.useEffect(() => {
        const el = ref.current;
        const title = el?.querySelector<HTMLElement>('.cft-title');
        const context = document.createElement('canvas').getContext('2d');
        if (!el || !title || !context) return;
        let disposed = false;
        const measure = () => {
            if (disposed) return;
            const titleBox = title.getBoundingClientRect();
            let top = Infinity, bottom = -Infinity, left = Infinity;
            for (const word of title.querySelectorAll<HTMLElement>('.cft-word')) {
                const style = getComputedStyle(word);
                context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
                context.letterSpacing = style.letterSpacing;
                const metrics = context.measureText(word.textContent ?? '');
                const probe = document.createElement('span');
                probe.style.cssText = 'display:inline-block;width:0;height:0;padding:0;margin:0;vertical-align:baseline';
                word.append(probe);
                const bounds = word.getBoundingClientRect();
                const baseline = probe.getBoundingClientRect().top;
                probe.remove();
                top = Math.min(top, baseline - metrics.actualBoundingBoxAscent - titleBox.top);
                bottom = Math.max(bottom, baseline + metrics.actualBoundingBoxDescent - titleBox.top);
                left = Math.min(left, bounds.left - titleBox.left - metrics.actualBoundingBoxLeft);
            }
            if (![top, bottom, left].every(Number.isFinite)) return;
            for (const [name, value] of [['top', top], ['bottom', titleBox.height - bottom], ['left', left]] as const) {
                const property = `--cft-ink-${name}`, length = `${value.toFixed(3)}px`;
                if (el.style.getPropertyValue(property) !== length) el.style.setProperty(property, length);
            }
            requestAnchorMeasurements();
        };
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        observer.observe(title);
        document.fonts.addEventListener('loadingdone', measure);
        void document.fonts.ready.then(measure);
        measure();
        return () => { disposed = true; observer.disconnect(); document.fonts.removeEventListener('loadingdone', measure); };
    }, [textKey, scale]);

    const wrapperStyle = {
        '--cft-scale': String(scale),
        '--cft-left': 'calc(var(--r-spine-content-inset) + var(--cft-gap) + var(--cft-line-radius) - var(--cft-ink-left, 0px))',
        '--cft-end': 'calc(var(--r-spine-content-inset) + var(--cft-gap))',
        '--cft-lead': 'var(--home-pcb)',
        '--cft-gap': `calc(var(--r-title-gap) * ${Math.max(0, leftOffsetPx - 100) / 100})`,
        '--cft-reserve': `min(${reserveBelowPx}px, max(0px, calc(var(--cft-gap) - var(--cft-ink-bottom, 0px))))`,
        '--cft-trail': 'max(0px, calc(var(--cft-gap) - var(--cft-ink-bottom, 0px) - var(--cft-reserve)))',
        '--cft-under': 'calc(var(--cft-lead) + var(--cft-gap) + var(--cft-line-radius) - var(--cft-ink-top, 0px))',
    } as React.CSSProperties;

    return (
        <div
            ref={ref}
            className={clsx('cft-wrap r-layout', className)}
            style={{
                ...wrapperStyle,
                marginBottom: 'var(--cft-reserve)',
            }}
            aria-hidden="true"
        >
            <style>{styles}</style>

            {debugGuides && (
                <>
                    <div className="cft-guide cft-guide--mid" />
                    <div className="cft-guide cft-guide--under" />
                </>
            )}

            {showAnchors && (
                <div className="pointer-events-none absolute inset-0 z-[5]">
                    <div className="absolute right-0 top-[12px]">
                        <LineAnchor id="cft-start-right-top" position="right" offsetX={100} rail="content" space="composition" />
                    </div>
                    <div className="absolute right-0 w-0" style={{ top: 'var(--cft-lead)' }}>
                        <LineAnchor id="cft-middle-right" position="right" offsetX={100} rail="content" space="composition" />
                    </div>
                    <div className="absolute left-0 w-0" style={{ top: 'var(--cft-lead)' }}>
                        <LineAnchor id="cft-middle-left" position="left" offsetX={100} rail="content" space="composition" />
                    </div>
                    <div className="absolute left-0 w-0" style={{ top: 'var(--cft-under)' }}>
                        <LineAnchor id="cft-under-left" position="left" offsetX={100} rail="content" space="composition" />
                    </div>
                    <div className="absolute left-0 bottom-[12px]">
                        <LineAnchor id="cft-bottom-left" position="left" offsetX={100} rail="content" space="composition" />
                    </div>
                </div>
            )}

            <h1 className="cft-title">
                {(() => {
                    let start = 0;
                    return lines.map((segs, li) => {
                        const lineStart = start;
                        const text = segs.map(seg => seg.text).join('');
                        start += text.length;
                        const chars = segs.flatMap(seg => seg.text.split('').map(ch => ({ ch, gold: seg.gold })));
                        const words = Array.from(text.matchAll(/\S+/g));
                        const groups = text === 'READY WHEN YOU ARE ;)' ? [words.slice(0, 2), words.slice(2)] : words.map(word => [word]);
                        return <span key={li} className="cft-line">
                            {groups.map((group, gi) => <React.Fragment key={gi}>
                                {gi > 0 && ' '}
                                <span className="cft-phrase">
                                    {group.map((word, wi) => <React.Fragment key={word.index}>
                                        {wi > 0 && ' '}
                                        <span ref={chars[word.index]?.gold ? observeDecorativeLoop : undefined}
                                              className={clsx('cft-word', chars[word.index]?.gold && 'cft-gold')}>
                                            {Array.from(word[0]).map((ch, ci) => {
                                                const index = word.index + ci;
                                                return <React.Fragment key={ci}>
                                                    <span className={clsx('cft-ch', index < visible[li] && 'cft-ch--v')}>{ch}</span>
                                                    {!allDone && index === visible[li] - 1 && typedChars > lineStart && typedChars <= lineStart + text.length &&
                                                        <span className={clsx('cft-cur', isPaused ? 'cft-cur--paused' : 'cft-cur--typing')} />}
                                                </React.Fragment>;
                                            })}
                                            {li === lines.length - 1 && gi === groups.length - 1 && wi === group.length - 1 && allDone && !reducedMotion &&
                                                <span className="cft-cur cft-cur--done" />}
                                        </span>
                                    </React.Fragment>)}
                                </span>
                            </React.Fragment>)}
                        </span>;
                    });
                })()}
            </h1>
        </div>
    );
}
