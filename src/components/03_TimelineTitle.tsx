'use client';

import * as React from 'react';
import clsx from 'clsx';
import { observeDecorativeLoop } from '@/lib/observeAnimationActivity';
import { LineAnchor } from '@/components/00_LineAnchor';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';
import { useScrollProgress, useChasingTypewriter } from '@/lib/titleTypewriter';

type TitleHeaderProps = {
    lines?: string[];
    className?: string;
    reserveBelowPx?: number;      // real spacing below the title section to separate timeline (default 96)
    showAnchors?: boolean;
    debugGuides?: boolean;

    /** NEW — typing controls */
    typingMsPerChar?: number;     // default 50
    startThreshold?: number;      // IntersectionObserver threshold to start (default 0.35)
    startRootMargin?: string;     // IO rootMargin (default '0px 0px -10% 0px')
    startDelayMs?: number;        // optional start delay after intersect (default 0)
};

/* ================= Styles ================= */
const styles = `
.tt-wrap { position: relative; isolation: isolate; z-index: 1; display: flex; flex-direction: column; }
.tt-title {
  position: relative; text-align: left; display: flex; flex-direction: column;
  align-items: flex-start; gap: .04em;
  font-family: var(--font-sans, Rajdhani), monospace;
  text-transform: uppercase; letter-spacing: .05em; line-height: .96;
  color: rgba(255,255,255,.94); font-weight: 700; pointer-events: none;
}
.tt-line { display: block; font-size: var(--tt-size); }

.tt-gold {
  background: linear-gradient(135deg,#FEF3C7 0%,#FDE047 25%,#FFD60A 50%,#F59E0B 75%,#B45309 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 0 12px rgba(255,214,10,0.35));
  animation: ttGoldShimmer 3s ease-in-out infinite;
}
@keyframes ttGoldShimmer { 0%,100%{filter:drop-shadow(0 0 8px rgba(255,214,10,0.4))} 50%{filter:drop-shadow(0 0 12px rgba(255,214,10,0.6))} }

/* Hidden glyphs must also stay out of the parent gradient's text clip. */
.tt-ch { display:inline-block; visibility:hidden; }
.tt-ch--v { visibility:visible; }

/* Cursor takes ZERO net layout width (margin-right compensates width+gap):
   it overhangs after the last typed char instead of widening the line, so
   line widths stay identical whether or not they carry the cursor. */
.tt-cur { display:inline-block; width:3px; height:0.9em; background: rgba(255,255,255,0.9); margin-left:4px; margin-right:-7px; vertical-align:middle; opacity:0; }
.tt-cur--typing { opacity:1; animation:none; }
.tt-cur--paused { opacity:1; animation: ttBlink .8s step-end infinite; }
.tt-cur--done   { opacity:1; animation: ttBlink .8s step-end 4, ttFade .6s ease-out 2.5s forwards; }
@keyframes ttBlink { 0%,50%{opacity:1} 51%,100%{opacity:0} }
@keyframes ttFade { to { opacity:0 } }

/* optional debug guides */
.tt-guide { position:absolute; left:0; right:0; height:1px; background: rgba(255,255,255,0.25); pointer-events:none; z-index: 100; }
.tt-guide--mid    { top: 50%; }
.tt-guide--under  { top: var(--tt-under); }

@media (prefers-reduced-motion: reduce) {
  .tt-gold { animation: none !important; }
  .tt-cur  { animation: none !important; }
}
`;

export default function TimelineTitle({
                                          lines = ['Every Lesson.', 'Every Pivot.', 'Every Win.'],
                                          className,
                                          reserveBelowPx = 96,
                                          showAnchors = true,
                                          debugGuides = false,

                                          // NEW defaults
                                          typingMsPerChar = 75,
                                          startThreshold = 0.5,
                                          startRootMargin = '0px 0px -10% 0px',
                                          startDelayMs = 0,
                                      }: TitleHeaderProps) {
    const ref = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        if (!ref.current) return;
        const observer = new ResizeObserver(requestAnchorMeasurements);
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    // Respect prefers-reduced-motion. The typewriter reveal + cursor are JS-driven,
    // so the CSS @media block can't disable them; we short-circuit to the fully-typed
    // title, statically, with no scroll animation. (Same a11y gap as §3 PromoVideo.)
    const [reducedMotion, setReducedMotion] = React.useState(false);
    React.useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const apply = () => setReducedMotion(mq.matches);
        apply();
        mq.addEventListener('change', apply);
        return () => mq.removeEventListener('change', apply);
    }, []);

    // One-time completion latch (set at 80% of gated progress, below). Declared up
    // here so it can freeze the scroll listener once typing is done.
    const [lockedComplete, setLockedComplete] = React.useState(false);

    // Start gate: begin typing only once the section actually enters the viewport
    const [started, setStarted] = React.useState(false);
    React.useEffect(() => {
        const el = ref.current;
        if (!el || started) return;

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
            { threshold: startThreshold, rootMargin: startRootMargin }
        );

        io.observe(el);
        return () => io.disconnect();
    }, [started, startThreshold, startRootMargin, startDelayMs]);

    const { progress, isPaused } = useScrollProgress(ref, lockedComplete || reducedMotion);
    const gatedProgress = started ? progress : 0;

    const totalChars = React.useMemo(
        () => lines.reduce((s, l) => s + l.length, 0),
        [lines]
    );

    // Latch completion once we're 80% through the gated scroll progress.
    React.useEffect(() => {
        if (!lockedComplete && started && gatedProgress >= 0.8) setLockedComplete(true);
    }, [gatedProgress, started, lockedComplete]);

    const targetChars = React.useMemo(
        () => (lockedComplete ? totalChars : Math.floor(gatedProgress * totalChars)),
        [gatedProgress, totalChars, lockedComplete]
    );

    const animatedTyped = useChasingTypewriter(
        targetChars,
        typingMsPerChar,
        lockedComplete ? totalChars : undefined
    );
    // Reduced motion: jump straight to the fully-typed title, no animation.
    const typedChars = reducedMotion ? totalChars : animatedTyped;

    const visible = React.useMemo(() => {
        let remaining = typedChars;
        return lines.map(line => {
            const c = Math.min(line.length, Math.max(0, remaining));
            remaining -= line.length;
            return c;
        });
    }, [typedChars, lines]);

    const allDone = reducedMotion || (lockedComplete && typedChars === totalChars);

    return (
        <>
            <div
                ref={ref}
                className={clsx('tt-wrap r-frame timeline-layout', className)}
                style={{ marginBottom: reserveBelowPx }}
                aria-hidden="true"
            >
                <style>{styles}</style>

                {debugGuides && (
                    <>
                        <div className="tt-guide tt-guide--mid" />
                        <div className="tt-guide tt-guide--under" />
                    </>
                )}

                {/* Anchors — the line arrives from PromoVideo on the RIGHT, crosses R→L
                    above the title, and descends the LEFT side into the graph. */}
                {showAnchors && (
                    <div className="pointer-events-none absolute inset-0 z-[5]">
                        <div className="absolute right-0 top-[12px]">
                        <LineAnchor id="tt-start-right-top" position="right" space="composition" rail="opening" />
                        </div>
                        {/* Middle horizontal line - rides the title's lead-in (Bounded Journey) */}
                        <div className="absolute right-0 w-0" style={{ top: 'var(--tt-lead)' }}>
                        <LineAnchor id="tt-middle-right" position="right" space="composition" rail="opening" />
                        </div>
                        <div className="absolute left-0 w-0" style={{ top: 'var(--tt-lead)' }}>
                            <LineAnchor id="tt-middle-left" position="left" space="composition" />
                        </div>
                        {/* Under anchor - at the title top (lead + gap), on the descending side */}
                        <div className="absolute left-0 w-0" style={{ top: 'var(--tt-under)' }}>
                            <LineAnchor id="tt-under-left" position="left" space="composition" />
                        </div>
                        <div className="absolute left-0 bottom-[12px]">
                            <LineAnchor id="tt-bottom-left" position="left" space="composition" />
                        </div>
                    </div>
                )}

                {/* Title — in normal flow (Bounded Journey), offset left by --tt-left */}
                <h1 className="tt-title">
                    {/* Line 1 */}
                    <span className="tt-line">
                        {lines[0].split('').map((ch, i) => (
                            <React.Fragment key={`l0-${i}`}>
                                <span className={clsx('tt-ch', i < (visible[0] ?? 0) && 'tt-ch--v')}>
                                    {ch === ' ' ? '\u00A0' : ch}
                                </span>
                                {/* Show cursor right after this character if it's the last visible one */}
                                {!allDone &&
                                    i === (visible[0] ?? 0) - 1 &&
                                    typedChars > 0 &&
                                    typedChars <= lines[0].length && (
                                        <span className={clsx('tt-cur', isPaused ? 'tt-cur--paused' : 'tt-cur--typing')} />
                                    )}
                            </React.Fragment>
                        ))}
                    </span>

                    {/* Line 2 */}
                    <span className="tt-line">
                        {lines[1].split('').map((ch, i) => (
                            <React.Fragment key={`l1-${i}`}>
                                <span className={clsx('tt-ch', i < (visible[1] ?? 0) && 'tt-ch--v')}>
                                    {ch === ' ' ? '\u00A0' : ch}
                                </span>
                                {/* Show cursor right after this character if it's the last visible one */}
                                {!allDone &&
                                    i === (visible[1] ?? 0) - 1 &&
                                    typedChars > lines[0].length &&
                                    typedChars <= lines[0].length + lines[1].length && (
                                        <span className={clsx('tt-cur', isPaused ? 'tt-cur--paused' : 'tt-cur--typing')} />
                                    )}
                            </React.Fragment>
                        ))}
                    </span>

                    {/* Line 3 — gold */}
                    <span ref={observeDecorativeLoop} className={clsx('tt-line', 'tt-gold')}>
                        {lines[2].split('').map((ch, i) => (
                            <React.Fragment key={`l2-${i}`}>
                                <span className={clsx('tt-ch', i < (visible[2] ?? 0) && 'tt-ch--v')}>
                                    {ch === ' ' ? '\u00A0' : ch}
                                </span>
                                {/* Show cursor right after this character if it's the last visible one */}
                                {!allDone &&
                                    i === (visible[2] ?? 0) - 1 &&
                                    typedChars > lines[0].length + lines[1].length &&
                                    typedChars <= totalChars && (
                                        <span className={clsx('tt-cur', isPaused ? 'tt-cur--paused' : 'tt-cur--typing')} />
                                    )}
                            </React.Fragment>
                        ))}
                        {/* Final cursor animation when done (skipped under reduced motion) */}
                        {allDone && !reducedMotion && <span className="tt-cur tt-cur--done" />}
                    </span>
                </h1>
            </div>
        </>
    );
}
