'use client';

import { useState, useEffect, useLayoutEffect, useRef, ReactNode } from 'react';
import Link from 'next/link';
import { acquireScrollLock } from '@/lib/useScrollLock';

// Only a running parser script can opt the static page into loading. Arm the
// escape before blocking anything, independently of React and its bundles.
const bootstrap = `(() => {
    const site = document.currentScript.parentElement;
    if (!('inert' in site)) return;
    site.startupTimer = setTimeout(() => {
        site.inert = false;
        delete site.dataset.startup;
    }, 8000);
    site.dataset.startup = 'pending';
    site.inert = true;
})();`;

export default function LoadingScreen({ children }: { children: ReactNode }) {
    const siteRef = useRef<HTMLDivElement & {startupTimer?: number}>(null);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState(0);
    const [coverVisible, setCoverVisible] = useState(true);

    useLayoutEffect(() => {
        if (!loading) return;
        const site = siteRef.current!;
        const marks: Record<string, number> = {};
        (window as Window & {__loaderPerf?: typeof marks}).__loaderPerf = marks;
        const mark = (name: string) => { marks[name] ??= Math.round(performance.now()); };
        mark('mounted');
        window.clearTimeout(site.startupTimer);
        const guarded = !!site.dataset.startup;
        site.dataset.startup = 'live'; // withdraw the parser's CSS lock before measuring
        if (!guarded) {
            // Already reading (blocked bootstrap, expired deadline or client mount).
            mark('skipped');
            mark('reveal');
            setCoverVisible(false);
            setLoading(false);
            return;
        }

        site.inert = true;
        const release = acquireScrollLock();
        let finished = false;
        let raf = 0;
        let hold = 0;
        let settled = 0;
        let failed = false;
        let fontsReady = false;
        let target = 0;
        let displayed = 0;
        // Observe this document's actual priority images. The archive needs
        // only fonts. The portrait and all four Hero slots own their URLs.
        const images = site.querySelectorAll<HTMLImageElement>('img[data-startup-image]');
        const total = images.length;

        function reveal() {
            if (finished) return;
            finished = true;
            mark('reveal');
            setLoading(false);
            console.info('[loader] ms since navigation:', JSON.stringify(marks));
        }

        // Keep the original asset deadline and sweep. Also bound a stalled rAF
        // or interrupted React update without touching another owner's lock.
        const deadline = window.setTimeout(() => {
            if (!finished && target < 100) {
                mark('timeout');
                target = 100;
            }
        }, 8000);
        const escape = window.setTimeout(() => {
            mark('interrupted');
            site.inert = false;
            release();
            reveal();
        }, 9000);

        function recompute() {
            if (settled === total && fontsReady) {
                mark('assets-settled');
                if (!failed) mark('assets-ready');
                target = 100;
            } else {
                target = total ? Math.min((settled / total) * 100, 95) : 0;
            }
        }

        const listeners = new AbortController();
        images.forEach((img, index) => {
            let counted = false;
            const done = () => {
                if (counted) return;
                counted = true;
                if (finished || marks.timeout !== undefined) return;
                if (!img.naturalWidth || !img.naturalHeight) {
                    failed = true;
                    mark('img-failed-' + (index + 1));
                }
                mark('img' + ++settled);
                recompute();
            };
            // Preloads can settle before hydration, including failures.
            if (img.complete) done();
            else {
                img.addEventListener('load', done, { signal: listeners.signal });
                img.addEventListener('error', done, { signal: listeners.signal });
            }
        });

        function fontsDone(ok: boolean) {
            if (finished || marks.timeout !== undefined) return;
            fontsReady = true;
            failed ||= !ok;
            mark(ok ? 'fonts' : 'fonts-failed');
            recompute();
        }
        if (document.fonts?.ready) {
            document.fonts.ready.then(fonts => fontsDone(!Array.from(fonts).some(face => face.status === 'error')),
                () => fontsDone(false));
        } else fontsDone(true);

        function tick() {
            displayed = Math.min(target, displayed + Math.max((target - displayed) * 0.35, target > displayed ? 2.5 : 0));
            if (target >= 100 && displayed >= 99.5) {
                setProgress(100);
                mark('hold');
                hold = window.setTimeout(reveal, 120);
            } else {
                setProgress(displayed);
                raf = requestAnimationFrame(tick);
            }
        }
        raf = requestAnimationFrame(tick);
        return () => {
            finished = true;
            cancelAnimationFrame(raf);
            window.clearTimeout(hold);
            window.clearTimeout(deadline);
            window.clearTimeout(escape);
            listeners.abort();
            site.inert = false;
            release();
        };
    }, [loading]);

    // Release at reveal. Only the viewport cover remains for the fade.
    useEffect(() => {
        if (loading || !coverVisible) return;
        const timer = window.setTimeout(() => setCoverVisible(false), 600);
        return () => window.clearTimeout(timer);
    }, [loading, coverVisible]);

    return (
        <>
            {/* Stream the cover before the large page can paint during parsing. */}
            {coverVisible && (
                /* Critical layout is INLINE so it's centered on the first paint
                   (no top-left flash before styled-jsx applies). */
                <div
                    data-startup-cover=""
                    aria-hidden={!loading}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        display: loading ? 'none' : 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--color-bg, #0b0b0d)',
                        zIndex: 9999,
                        opacity: loading ? 1 : 0,
                        transition: 'opacity 0.6s ease-out',
                        pointerEvents: loading ? 'auto' : 'none',
                    }}
                >
                    {loading && <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '16px',
                        }}
                    >
                        <div
                            style={{
                                width: '280px',
                                height: '2px',
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: '1px',
                                overflow: 'hidden',
                                position: 'relative',
                            }}
                        >
                            <div
                                className="progress-fill"
                                style={{
                                    height: '100%',
                                    width: `${progress}%`,
                                    background: 'rgba(255, 255, 255, 0.9)',
                                    transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                                    position: 'relative',
                                }}
                            />
                        </div>
                        <p
                            style={{
                                margin: 0,
                                fontFamily: "var(--font-sans, Rajdhani), monospace",
                                fontSize: '13px',
                                fontWeight: 400,
                                letterSpacing: '0.15em',
                                textTransform: 'uppercase',
                                color: 'rgba(255, 255, 255, 0.6)',
                            }}
                        >
                            {Math.round(progress)}%
                        </p>
                    </div>}

                    {/* Decorative shimmer only — pseudo-element, can't be inline. */}
                    <style jsx>{`
                        .progress-fill::after {
                            content: '';
                            position: absolute;
                            top: 0;
                            right: 0;
                            width: 40px;
                            height: 100%;
                            background: linear-gradient(
                                to right,
                                transparent,
                                rgba(255, 255, 255, 0.4)
                            );
                            animation: shimmer 1s ease-in-out infinite;
                        }
                        @keyframes shimmer {
                            0%, 100% { opacity: 0; }
                            50% { opacity: 1; }
                        }
                        @media (prefers-reduced-motion: reduce) {
                            .progress-fill { transition: none !important; }
                            .progress-fill::after { animation: none; }
                        }
                    `}</style>
                </div>
            )}

            {/* The page mounts immediately and downloads its assets BEHIND the
                overlay, so the reveal is into an already-loaded, smooth page. */}
            <div id="site-content" ref={siteRef} suppressHydrationWarning>
                <script dangerouslySetInnerHTML={{__html: bootstrap}} />
                <nav className="reading-links" aria-label="Static navigation">
                    <Link prefetch={false} href="/">Home</Link> · <Link prefetch={false} href="/projects">Projects</Link> · <Link prefetch={false} href="/collaborate">Collaborate</Link>
                    <p>Reading view. Stories and the form require JavaScript. Contact details are below.</p>
                </nav>
                {children}
            </div>
        </>
    );
}
