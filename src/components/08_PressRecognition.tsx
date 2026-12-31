'use client';

import React from 'react';
import { onVimeoApproach, vimeoBackground, watchVimeoDialog } from '@/lib/vimeoPlayer';
import { LineAnchor } from '@/components/00_LineAnchor';
import { createLayerExit } from '@/lib/layerExit';
import { useScrollLock } from '@/lib/useScrollLock';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';
import type { PressVideo } from '@/lib/readPress';
import { pressEmbed, youtubePlayer } from '@/lib/pressVideo';
import labels from '../../content/press/section.json';

// The carousel extends past the section on compact layouts. Test the
// transformed card against both clips, including the existing 2px outline
// and 3px offset. Vertical page scrolling must still be able to reach Press.
function updateCardStops(section: HTMLElement) {
    const viewport = section.querySelector<HTMLElement>('.carouselViewport')!.getBoundingClientRect();
    const bounds = section.getBoundingClientRect();
    const left = Math.max(viewport.left, bounds.left, 0) + 5;
    const right = Math.min(viewport.right, bounds.right, document.documentElement.clientWidth) - 5;
    const cards = Array.from(section.querySelectorAll<HTMLElement>('.videoCard'));
    const stops = cards.filter(card => {
        if (!card.classList.contains('clickable')) return false;
        const rect = card.getBoundingClientRect();
        return rect.left >= left && rect.right <= right;
    });
    for (const card of cards) {
        const index = stops.includes(card) ? 0 : -1;
        if (card.tabIndex !== index) card.tabIndex = index;
    }
    return stops;
}

// A resize can move Press behind the header or below the fold, even
// when the horizontal card selection is correct. Leave pointer and
// ordinary scrolling alone. Only reveal keyboard focus on entry/reflow.
function revealKeyboardCard(card: HTMLElement) {
    if (!card.matches('.videoCard:focus-visible') || document.documentElement.hasAttribute('data-scroll-locked')) return;
    const rect = card.getBoundingClientRect();
    const top = (document.querySelector('.glass-nav')?.getBoundingClientRect().bottom ?? 0) + 12;
    const bottom = window.innerHeight - 12;
    const delta = rect.top < top || rect.height > bottom - top ? rect.top - top : Math.max(0, rect.bottom - bottom);
    if (delta) window.scrollBy({top: delta < 0 ? Math.floor(delta) : Math.ceil(delta), behavior: 'instant'});
}

function focusCard(section: HTMLElement, preferred: HTMLElement, stops = updateCardStops(section)) {
    const target = stops.includes(preferred) ? preferred : stops[0] ?? section.querySelector<HTMLElement>('.navBtn:last-child');
    target?.focus({preventScroll: true});
}

export default function Recognition({ videos }: { videos: PressVideo[] }) {
    // CSS resolves canonical rails/rhythm and a carousel-specific frame width.
    // Read the probes, never duplicate the canonical formulas in JavaScript.
    const layoutProbeRef = React.useRef<HTMLDivElement | null>(null);
    const [layout, setLayout] = React.useState({ vw: 1440, inset: 100, frame: 620, nav: 32, pad: 12, trail: 200 });
    React.useLayoutEffect(() => {
        const el = layoutProbeRef.current;
        if (!el) return;
        const measure = () => {
            const [rail, frame, nav, pad, trail] = Array.from(el.children).map(child => child.getBoundingClientRect().width);
            const nextLayout = { vw: el.getBoundingClientRect().width, inset: rail, frame, nav, pad, trail };
            setLayout(previous => Object.keys(nextLayout).every(key => Math.abs(previous[key as keyof typeof previous] - nextLayout[key as keyof typeof nextLayout]) < .01) ? previous : nextLayout);
        };
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        for (const child of el.children) observer.observe(child);
        measure();
        return () => observer.disconnect();
    }, []);
    const { vw, inset: INSET, frame: frameWidth, nav: NAV_SIZE, pad: HEADER_PAD, trail: EXTRA_BOTTOM_SPACE } = layout;
    const TOP_Y = NAV_SIZE + HEADER_PAD * 2;
    const CAP_OFFSET = TOP_Y;
    const xL = INSET;
    // Card dividers follow the cell pitch independently of ProgressLine.
    const cellPitch = frameWidth;
    const xM = xL + cellPitch;
    const CARD_SCALE = .92;
    const cardOuterW = frameWidth * CARD_SCALE;
    const sideGap = (frameWidth - cardOuterW) / 2;
    const cardOffsetX = sideGap;
    const [measuredCardH, setMeasuredCardH] = React.useState<number | null>(null);
    const cardHeight = measuredCardH ?? cardOuterW * 9 / 16 + 130;
    const frameHeight = cardHeight + sideGap * 2;
    const verticalPadding = sideGap;
    const yTop = TOP_Y, yBottom = yTop + frameHeight, yCap = yTop - CAP_OFFSET;
    const svgHeight = yBottom + EXTRA_BOTTOM_SPACE;

    /* ---------------------------------
       carousel state
    --------------------------------- */
    const total = videos.length;
    // The strip ends at the final card. Only the controls wrap.
    const [currentSlide, setCurrentSlide] = React.useState(0);

    // Gate the track's slide transition: OFF for the first paint so the carousel is
    // placed instantly at its correct position (no animating-into-place from the
    // half-settled initial geometry), then ON so user navigation still glides.
    const [animateTrack, setAnimateTrack] = React.useState(false);
    React.useEffect(() => {
        if (animateTrack) return;
        let secondFrame = 0;
        const firstFrame = requestAnimationFrame(() => {
            secondFrame = requestAnimationFrame(() => setAnimateTrack(true));
        });
        return () => { cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame); };
    }, [animateTrack]);

    // Mount the five looping card players only once the section is within one
    // viewport of view (loading speed: 5 player boots on page load for a section
    // several viewports down). One-shot. Combined with animateTrack this also
    // guarantees the iframes mount into settled geometry (the half-frame-shift fix).
    const sectionElRef = React.useRef<HTMLElement | null>(null);
    const [playersReady, setPlayersReady] = React.useState(false);
    React.useEffect(() => {
        const el = sectionElRef.current;
        if (!el) return;
        return onVimeoApproach(el, () => setPlayersReady(true));
    }, []);

    const prev = () => setCurrentSlide(i => (i + total - 1) % total);
    const next = () => setCurrentSlide(i => (i + 1) % total);

    /* ---------------------------------
       header band geometry
    --------------------------------- */
    const headerX = xL;
    const headerY = yCap;
    const headerW = cellPitch;
    const headerH = yTop - yCap;
    const headerPadX = HEADER_PAD;
    const headerPadY = HEADER_PAD;

    /* ---------------------------------
       viewport / track geometry
    --------------------------------- */
    // Keep the continuous strip reaching the viewport edge even after card
    // growth stops on large screens. Extra cards retain the original teaser role.
    const viewportW = Math.max(frameWidth * 2.2, vw - xL);
    const trackW = cellPitch * total;
    const trackTranslateX = currentSlide * cellPitch;

    // Start with no card stops until measured. Follow real slide and hover
    // transforms only while they run, including reversals and cancellations.
    React.useLayoutEffect(() => {
        const section = sectionElRef.current!;
        const track = section.querySelector<HTMLElement>('.carouselTrack')!;
        let frame = 0;
        const follow = () => {
            const stops = updateCardStops(section);
            const active = document.activeElement;
            if (active instanceof HTMLElement && track.contains(active) && active.matches('.videoCard') && !stops.includes(active)) {
                focusCard(section, active, stops);
            }
            frame = track.getAnimations({subtree: true}).some(animation =>
                animation instanceof CSSTransition && animation.transitionProperty === 'transform'
            ) ? requestAnimationFrame(follow) : 0;
        };
        const start = (event: TransitionEvent) => {
            if (event.propertyName === 'transform' && !frame) frame = requestAnimationFrame(follow);
        };
        track.addEventListener('transitionrun', start);
        follow();
        // Upstream sections can finish reflow after the carousel resizes.
        // Recheck only when the Press boundary or viewport actually moves.
        let previousY: number | undefined;
        let previousHeight = 0;
        const recheck = () => {
            const y = window.lineAnchors?.['recognition-bottom-left']?.y;
            if (previousY === y && previousHeight === window.innerHeight) return;
            previousY = y;
            previousHeight = window.innerHeight;
            const focused = document.activeElement;
            if (focused instanceof HTMLElement && track.contains(focused)) revealKeyboardCard(focused);
        };
        recheck();
        window.addEventListener('anchors-updated', recheck);
        return () => {
            window.removeEventListener('anchors-updated', recheck);
            track.removeEventListener('transitionrun', start);
            cancelAnimationFrame(frame);
        };
    }, [currentSlide, layout]);

    // Measure a separate copy at each heading's exact content width. Its
    // line boxes never depend on which wording is visible or on card height.
    const renderedFrame = React.useRef(frameWidth);
    const fitTitles = React.useCallback(() => {
        // Responsive padding can change before React applies the new frame.
        // Let the layout effect below handle that resize in one pass.
        if (layoutProbeRef.current!.children[1].getBoundingClientRect().width !== renderedFrame.current) return;
        const probes = sectionElRef.current!.querySelectorAll<HTMLElement>('.titleProbe');
        const choices = Array.from(probes, probe => {
            const lines = probe.querySelector('span')!.getClientRects();
            // A single line can include fractional trailing spacing beyond
            // the row. Follow the browser's line breaks and actual overflow.
            const shorten = Array.from(lines).some(line => line.top !== lines[0].top)
                || probe.scrollWidth > probe.clientWidth;
            return { heading: probe.parentElement!.querySelector('.cardTitle')!, shorten };
        });
        for (const { heading, shorten } of choices) {
            const [full, short] = heading.children;
            full.toggleAttribute('hidden', shorten);
            short.toggleAttribute('hidden', !shorten);
        }
    }, []);

    // Resolve new card widths before measuring the strip. Observe the full
    // copy for font swaps and changes to padding or type at a fixed width.
    React.useLayoutEffect(() => {
        renderedFrame.current = frameWidth;
        fitTitles();
    }, [fitTitles, frameWidth, videos]);
    React.useLayoutEffect(() => {
        const observer = new ResizeObserver(fitTitles);
        sectionElRef.current!.querySelectorAll('.titleProbe > div').forEach(probe => observer.observe(probe));
        document.fonts.addEventListener('loadingdone', fitTitles);
        return () => {
            observer.disconnect();
            document.fonts.removeEventListener('loadingdone', fitTitles);
        };
    }, [fitTitles, videos]);

    // A wrapped title on the adjacent card must fit inside the same clip.
    React.useLayoutEffect(() => {
        const cards = Array.from(sectionElRef.current!.querySelectorAll<HTMLElement>('.videoCard'));
        const measure = () => {
            const h = Math.max(...cards.map(card => card.offsetHeight));
            setMeasuredCardH(previous => previous === h ? previous : h);
        };
        measure();
        const ro = new ResizeObserver(measure);
        cards.forEach(card => ro.observe(card));
        return () => ro.disconnect();
    }, []);

    React.useLayoutEffect(() => { requestAnchorMeasurements(); }, [layout, measuredCardH]);

    /* ---------------------------------
       video hover + fullscreen
    --------------------------------- */
    const [hoveredVideoId, setHoveredVideoId] = React.useState<string | null>(
        null,
    );
    const [fullscreenVideo, setFullscreenVideo] = React.useState<PressVideo | null>(null);
    const isFullscreen = fullscreenVideo !== null;
    const youtubeDialog = React.useRef<ReturnType<typeof youtubePlayer> | null>(null);
    const fullscreenIframeRef = React.useRef<HTMLIFrameElement | null>(null);
    const backdropRef = React.useRef<HTMLDivElement | null>(null);
    const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);

    const previews = React.useRef<ReturnType<typeof vimeoBackground>[]>([]);
    React.useEffect(() => {
        const section = sectionElRef.current;
        if (!section || !animateTrack || !playersReady) return;
        const loops = Array.from(section.querySelectorAll<HTMLIFrameElement>('.videoVisual iframe'), frame =>
            frame.dataset.provider === 'youtube' ? youtubePlayer(frame) : vimeoBackground(frame));
        previews.current = loops;
        return () => {
            previews.current = [];
            loops.forEach(loop => loop.dispose());
        };
    }, [animateTrack, playersReady, videos]);

    React.useEffect(() => {
        if (!isFullscreen) return;
        const loops = previews.current;
        loops.forEach(loop => loop.cover());
        return () => loops.forEach(loop => loop.uncover());
    }, [isFullscreen, animateTrack, playersReady, videos]);

    const exitRef = React.useRef<ReturnType<typeof createLayerExit> | null>(null);
    const closeFullscreen = React.useCallback(() => {
        const exit = exitRef.current;
        if (!exit || exit.closing) return;
        if (youtubeDialog.current) youtubeDialog.current.cover();
        else fullscreenIframeRef.current?.contentWindow?.postMessage({method: 'pause'}, 'https://player.vimeo.com');
        exit.close();
    }, []);

    // Shared page lock (body overflow hidden + data-scroll-locked so the
    // ProgressLine wheel engine yields). Replaces the legacy body
    // position:fixed hack, which collapsed the document height — the spine's
    // settle observer rebuilt the path against the collapsed page (line
    // vanished) and the wheel engine's target was left at 0, so the first
    // scroll after closing teleported back to the top.
    useScrollLock(isFullscreen);

    React.useEffect(() => {
        const layer = backdropRef.current;
        const section = sectionElRef.current;
        const panel = layer?.querySelector<HTMLElement>('.lightbox-container');
        const frame = fullscreenIframeRef.current;
        if (!fullscreenVideo || !layer || !panel || !frame) return;
        const exit = createLayerExit(layer, panel, 'media', () => {
            setFullscreenVideo(null);
        });
        exitRef.current = exit;

        const handleKeydown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeFullscreen();
                return;
            }
            // Focus trap: keep Tab cycling inside the dialog.
            if (e.key === 'Tab' && backdropRef.current) {
                const focusables = backdropRef.current.querySelectorAll<HTMLElement>(
                    'button, [href], iframe, [tabindex]:not([tabindex="-1"])'
                );
                if (focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        // A11y: remember what was focused, then move focus into the dialog.
        const previouslyFocused = document.activeElement as HTMLElement | null;
        closeBtnRef.current?.focus({preventScroll: true});

        const youtube = fullscreenVideo.provider === 'youtube' ? youtubePlayer(frame, closeFullscreen) : null;
        youtubeDialog.current = youtube;
        const stop = youtube ? youtube.dispose
            : watchVimeoDialog(frame, exit.close, () => exit.closing || exitRef.current !== exit);

        document.addEventListener('keydown', handleKeydown);

        return () => {
            stop();
            youtubeDialog.current = null;
            exitRef.current = null;
            exit.dispose();
            document.removeEventListener('keydown', handleKeydown);

            // A resize or a pointer preview can leave the opener clipped.
            if (section && previouslyFocused?.matches('.videoCard')) focusCard(section, previouslyFocused);
            else previouslyFocused?.focus({preventScroll: true});
            // useScrollLock releases the page; overflow:hidden preserves the
            // scroll position natively, so no restore/nudge dance is needed.
        };
    }, [fullscreenVideo, closeFullscreen]);

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === backdropRef.current) {
            closeFullscreen();
        }
    };

    return (
        <>
            <section className="recog-wrap" ref={sectionElRef}>
                <div ref={layoutProbeRef} className="recog-layout-probe" aria-hidden="true">
                    {['--r-spine-content-inset', '--rec-frame', '--rec-nav', '--rec-pad', '--rec-trail'].map(property => <i key={property} style={{ width: `var(${property})` }} />)}
                </div>
                {/* LINE ANCHORS OVERLAY */}
                <div className="pointer-events-none absolute inset-0 z-[25]">
                    {/* small top-left anchor */}
                    <div className="absolute left-0 top-[12px]">
                        <LineAnchor
                            id="recognition-start-left-top"
                            position="left"
                            offsetX={100}
                            rail="content"
                        />
                    </div>

                    {/* anchors exactly on bottom card line */}
                    <div
                        className="absolute left-0 w-0"
                        style={{ top: yBottom }}
                    >
                        <LineAnchor
                            id="recognition-bottom-left"
                            position="left"
                            offsetX={100}
                            rail="content"
                            space="composition"
                        />
                    </div>
                    <div
                        className="absolute inset-x-0"
                        style={{ top: yBottom }}
                    >
                        <LineAnchor
                            id="recognition-bottom-right"
                            position="right"
                            rail="content"
                            space="composition"
                        />
                    </div>

                    {/* Exit stays inside the section's responsive trail. The old
                        fixed 100px overshot that trail on narrow viewports. */}
                    <div
                        className="absolute inset-x-0"
                        style={{ top: yBottom + Math.min(100, EXTRA_BOTTOM_SPACE) }}
                    >
                        <LineAnchor
                            id="recognition-under-right"
                            position="right"
                            rail="content"
                            space="composition"
                        />
                    </div>
                </div>

                {/* ===================== STATIC GRID LINES ===================== */}
                <svg
                    className="gridSvg"
                    width={vw}
                    height={svgHeight}
                    style={{ height: svgHeight }}
                >
                    {Array.from({ length: Math.ceil((vw - xL) / cellPitch) }, (_, index) => {
                        const x = xL + (index + 1) * cellPitch;
                        return <line key={index} x1={x} y1={yTop} x2={x} y2={yBottom} className="gridLine" />;
                    })}
                    <line
                        x1={xL}
                        y1={yTop}
                        x2={vw}
                        y2={yTop}
                        className="gridLine"
                    />
                    <line
                        x1={xL}
                        y1={yBottom}
                        x2={vw}
                        y2={yBottom}
                        className="gridLine"
                    />
                    <line
                        x1={xL}
                        y1={yCap}
                        x2={xM}
                        y2={yCap}
                        className="gridLine"
                    />
                    <line
                        x1={xM}
                        y1={yCap}
                        x2={xM}
                        y2={yTop}
                        className="gridLine"
                    />
                </svg>

                {/* ===================== HEADER BAND ===================== */}
                <div
                    className="headerBand"
                    style={{
                        left: headerX,
                        top: headerY,
                        width: headerW,
                        height: headerH,
                    }}
                >
                    <div
                        className="bandInner"
                        style={{
                            padding: `${headerPadY}px ${headerPadX}px`,
                        }}
                    >
                        <div className="counterBlock">
                            <span className="counterText">
                                [{String(currentSlide + 1).padStart(2, '0')}/
                                {String(total).padStart(2, '0')}]
                            </span>
                        </div>

                        <div className="navBlock">
                            <button
                                className="navBtn"
                                onClick={prev}
                                aria-label={labels.previous}
                            >
                                <span className="navBtnInner">
                                    <svg
                                        width={Math.max(20, NAV_SIZE - 12)}
                                        height={Math.max(20, NAV_SIZE - 12)}
                                        viewBox="0 0 24 24"
                                        className="chevronIcon"
                                    >
                                        <path
                                            d="M14 7L9 12L14 17"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="square"
                                            strokeLinejoin="miter"
                                            vectorEffect="non-scaling-stroke"
                                        />
                                    </svg>
                                </span>
                            </button>

                            <button
                                className="navBtn"
                                onClick={next}
                                aria-label={labels.next}
                            >
                                <span className="navBtnInner">
                                    <svg
                                        width={NAV_SIZE - 12}
                                        height={Math.max(20, NAV_SIZE - 12)}
                                        viewBox="0 0 24 24"
                                        className="chevronIcon"
                                    >
                                        <path
                                            d="M10 7L15 12L10 17"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="square"
                                            strokeLinejoin="miter"
                                            vectorEffect="non-scaling-stroke"
                                        />
                                    </svg>
                                </span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* ===================== CAROUSEL VIEWPORT ===================== */}
                <div
                    className="carouselViewport"
                    style={{
                        left: xL,
                        top: yTop,
                        width: viewportW,
                        height: frameHeight,
                    }}
                >
                    <div
                        className="carouselTrack"
                        style={{
                            width: trackW,
                            height: '100%',
                            transform: `translateX(-${trackTranslateX}px)`,
                            // Only animate once mounted (see animateTrack) so the initial
                            // placement is instant and correct, not eased-in from a half-
                            // settled position.
                            transition: animateTrack
                                ? 'transform 1400ms var(--motion-settle)'
                                : 'none',
                        }}
                    >
                        {videos.map((vid, rawIndex) => {
                            const frameLeft = rawIndex * cellPitch;
                            const indexLabel = String(rawIndex + 1).padStart(2, '0');
                            const isMain = rawIndex === currentSlide;

                            // Preserve the current and next pointer targets, including side previews.
                            const isClickable = isMain || rawIndex === currentSlide + 1;

                            const handleClick = () => {
                                if (isClickable) setFullscreenVideo(vid);
                            };

                            return (
                                <article
                                    key={vid.id}
                                    className={`videoCard ${
                                        isClickable ? 'clickable' : 'teaser'
                                    }`}
                                    style={{
                                        left: frameLeft + cardOffsetX,
                                        top: verticalPadding,
                                        width: cardOuterW,
                                    }}
                                    onMouseEnter={() => {
                                        if (isClickable) setHoveredVideoId(vid.id);
                                    }}
                                    onMouseLeave={() => {
                                        if (hoveredVideoId === vid.id) {
                                            setHoveredVideoId(null);
                                        }
                                    }}
                                    onFocus={e => revealKeyboardCard(e.currentTarget)}
                                    onClick={handleClick}
                                    role={isClickable ? 'button' : undefined}
                                    tabIndex={-1}
                                    onKeyDown={(e) => {
                                        if (!isClickable || e.currentTarget.tabIndex !== 0) return;
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            handleClick();
                                        }
                                    }}
                                >
                                    {/* caption bar */}
                                    <div className="cardCaption">
                                        <span className="capIndex">
                                            [{indexLabel}]
                                        </span>
                                        {typeof vid.year === 'number' && (
                                            <>
                                                <span className="capDot" />
                                                <span className="capYear">
                                                    {vid.year}
                                                </span>
                                            </>
                                        )}
                                    </div>

                                    {/* title row */}
                                    <div className="cardTitleRow">
                                        <h3 className="cardTitle">
                                            <span>{vid.title}</span>
                                            {vid.shortTitle && <span hidden>{vid.shortTitle}</span>}
                                        </h3>
                                        {vid.shortTitle && (
                                            <div className="titleProbe" aria-hidden="true" style={{ visibility: 'hidden', height: 0, contain: 'strict' }}>
                                                <div><span>{vid.title}</span></div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Wait for settled geometry before mounting the preview. */}
                                    <div className="videoVisual">
                                        {animateTrack && playersReady && (
                                            <iframe
                                                title={`${vid.title} background`}
                                                tabIndex={-1}
                                                aria-hidden="true"
                                                data-provider={vid.provider}
                                                src={pressEmbed(vid, true)}
                                                allow="autoplay; fullscreen; picture-in-picture"
                                                style={{
                                                    position: 'absolute',
                                                    inset: 0,
                                                    width: '100%',
                                                    height: '100%',
                                                    border: 'none',
                                                    display: 'block',
                                                    pointerEvents: 'none',
                                                    background: '#000',
                                                }}
                                            />
                                        )}

                                        {/* Play overlay with new design */}
                                        <div
                                            className={
                                                isClickable &&
                                                hoveredVideoId === vid.id
                                                    ? 'playOverlay visible'
                                                    : 'playOverlay'
                                            }
                                        >
                                            <svg
                                                className="playIcon"
                                                viewBox="0 0 100 100"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <defs>
                                                    <filter id={`softGlow-${vid.id}-${rawIndex}`}>
                                                        <feGaussianBlur
                                                            stdDeviation="2"
                                                            result="coloredBlur"
                                                        />
                                                        <feMerge>
                                                            <feMergeNode in="coloredBlur" />
                                                            <feMergeNode in="SourceGraphic" />
                                                        </feMerge>
                                                    </filter>
                                                </defs>
                                                <path
                                                    d="M 25 15 L 25 85 L 85 50 Z"
                                                    fill="white"
                                                    opacity="0.9"
                                                    filter={`url(#softGlow-${vid.id}-${rawIndex})`}
                                                />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* footer – source tag only */}
                                    <div className="cardFooter">
                                        <span className="videoSourceTag">
                                            {vid.source}
                                        </span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>

                {/* spacer */}
                <div style={{ height: svgHeight }} />

                <style jsx>{`
                    .recog-wrap {
                        --rec-compact: clamp(0, calc((1100px - 100vw) / 710px), 1);
                        --rec-columns: calc(2 - .92 * var(--rec-compact));
                        --rec-frame: min(56rem, calc((var(--r-page-width) - 2 * var(--r-spine-content-inset)) / var(--rec-columns)));
                        --rec-nav: clamp(2rem, calc(32 * var(--r-unit)), 3rem);
                        --rec-pad: var(--r-space-3);
                        /* Subtract section padding and the difference between the two transparent board edges. */
                        --rec-trail: calc(var(--home-pcb) - var(--r-space-16) - min(.65vh, .65vw, 6 * var(--r-unit)));
                        position: relative;
                        background: transparent;
                        color: #fff;
                        padding-bottom: var(--r-space-16);
                        overflow-x: hidden;
                        font-family: 'Rajdhani', monospace;
                        margin: 0;
                    }

                    .recog-layout-probe { position: absolute; inset: 0 0 auto; height: 0; visibility: hidden; pointer-events: none; }
                    .recog-layout-probe i { display: block; height: 0; }
                    @media (max-width: 1099px) { .recog-wrap { --rec-nav: var(--r-control-min); } }
                    .gridSvg {
                        position: absolute;
                        left: 0;
                        top: 0;
                        pointer-events: none;
                        display: block;
                        overflow: visible;
                        z-index: 0;
                    }
                    .gridLine {
                        stroke: rgba(255, 255, 255, 0.12);
                        stroke-width: 1;
                        shape-rendering: crispEdges;
                    }

                    .headerBand {
                        position: absolute;
                        z-index: 10;
                        pointer-events: none;
                        display: flex;
                    }
                    .bandInner {
                        position: relative;
                        width: 100%;
                        height: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: clamp(8px, 2vw, 16px);
                        pointer-events: auto;
                    }

                    .counterBlock {
                        display: flex;
                        align-items: center;
                        margin-left: 6px;
                    }
                    .counterText {
                        font-family: 'Rajdhani', monospace;
                        font-weight: 600;
                        font-size: clamp(16px, calc(20 * var(--r-unit)), 24px);
                        line-height: 1;
                        letter-spacing: 0.16em;
                        text-transform: uppercase;
                        color: rgba(255, 255, 255, 0.85);
                        text-shadow: 0 0 8px rgba(255, 255, 255, 0.22);
                    }

                    .navBlock {
                        display: flex;
                        align-items: center;
                        gap: max(8px, calc(var(--r-control-min) - var(--rec-nav) + 4px));
                    }
                    .navBtn {
                        appearance: none;
                        background: rgba(0, 0, 0, 0.45);
                        border: 1px solid rgba(255, 255, 255, 0.2);
                        color: rgba(255, 255, 255, 0.7);
                        width: ${NAV_SIZE}px;
                        height: ${NAV_SIZE}px;
                        padding: 0;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        cursor: pointer;
                        position: relative;
                        box-shadow: 0 clamp(8px, 2vw, 16px) clamp(16px, 4vw, 32px) rgba(0, 0, 0, 0.75);
                        transition:
                            border-color 0.3s cubic-bezier(0.16, 1, 0.3, 1),
                            box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1),
                            transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
                            color 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                    }
                    .navBtn::before { content: ''; position: absolute; width: max(100%, var(--r-control-min)); height: max(100%, var(--r-control-min)); }
                    .navBtn:focus-visible, .videoCard:focus-visible { outline: 2px solid rgba(255,255,255,.8); outline-offset: 3px; }
                    .navBtnInner {
                        width: 100%;
                        height: 100%;
                        display: grid;
                        place-items: center;
                        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                    }

                    @media (hover: hover) {
                        .navBtn:hover {
                            border-color: rgba(255, 255, 255, 0.8);
                            color: rgba(255, 255, 255, 1);
                            box-shadow:
                                0 0 12px rgba(255, 255, 255, 0.4),
                                0 clamp(15px, 4vw, 30px) clamp(30px, 8vw, 60px) rgba(0, 0, 0, 0.9);
                            transform: translateY(-2px) scale(1.03);
                        }
                        .navBtn:hover .navBtnInner {
                            transform: scale(1.07);
                        }
                    }

                    .navBtn:active {
                        transform: scale(0.94);
                        transition-duration: 0.1s;
                    }

                    .carouselViewport {
                        position: absolute;
                        z-index: 20;
                        overflow: hidden;
                        pointer-events: none;
                    }

                    .carouselTrack {
                        position: absolute;
                        left: 0;
                        top: 0;
                        display: block;
                        /* transition is set inline (gated by animateTrack) so it's off on
                           first paint and on for user navigation. */
                        will-change: transform;
                        pointer-events: auto;
                    }

                    .videoCard {
                        position: absolute;
                        display: flex;
                        flex-direction: column;
                        border: 1px solid rgba(255, 255, 255, 0.12);
                        background: #131315;
                        box-shadow: none;
                        overflow: hidden;
                        transform-origin: center;
                        transform: translateZ(0) scale(1);
                        will-change: transform, box-shadow;
                        z-index: 30;
                        transition: var(--motion-card);
                        cursor: default;
                    }

                    .videoCard.clickable {
                        cursor: pointer;
                    }

                    @media (hover: hover) {
                        .videoCard.clickable:hover {
                            transform: scale(1.03);
                            box-shadow:
                                    /*0 32px 88px rgba(0, 0, 0, 0.7),*/
                                    0 0 0 1px rgba(255, 255, 255, 0.08),
                                    0 0 36px rgba(255, 255, 255, 0.12);  // Glow directly on card
                            border-color: rgba(255, 255, 255, 0.28);
                            background: #171719;
                            z-index: 50;
                        }
                    }

                    .cardCaption {
                        position: relative;
                        display: flex;
                        align-items: center;
                        gap: clamp(6px, 1.5vw, 10px);
                        padding: clamp(8px, 2vw, 10px) clamp(10px, 2.5vw, 14px);
                        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                    }

                    .capIndex,
                    .capYear {
                        font: 600 var(--r-type-label)/1 'Rajdhani', monospace;
                        letter-spacing: 0.16em;
                        color: rgba(255, 255, 255, 0.56);
                        text-transform: uppercase;
                    }
                    .capDot {
                        width: clamp(2px, 0.5vw, 3px);
                        height: clamp(2px, 0.5vw, 3px);
                        border-radius: 999px;
                        background: rgba(255, 255, 255, 0.25);
                    }

                    .cardTitleRow {
                        padding: clamp(8px, 2vw, 10px) clamp(10px, 2.5vw, 14px) clamp(6px, 1.5vw, 8px) clamp(10px, 2.5vw, 14px);
                        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                    }

                    .cardTitle, .titleProbe {
                        font-family: 'Rajdhani', monospace;
                        font-weight: 800;
                        font-size: clamp(22px, calc(22 * var(--r-unit)), 30px);
                        line-height: 1.15;
                        color: #fff;
                        margin: 0;
                        letter-spacing: 0.01em;
                    }

                    .videoVisual {
                        position: relative;
                        width: 100%;
                        padding-bottom: 56.25%; /* 16:9 aspect ratio */
                        background: #000;
                        border-top: 1px solid rgba(255, 255, 255, 0.08);
                        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                        overflow: hidden;
                    }

                    .playOverlay {
                        position: absolute;
                        inset: 0;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: rgba(0, 0, 0, 0.4);
                        opacity: 0;
                        pointer-events: none;
                        transition: opacity 0.3s ease;
                    }
                    .playOverlay.visible {
                        opacity: 1;
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .carouselTrack { transition: none !important; }
                        .videoCard, .navBtn, .navBtnInner, .playOverlay, .playIcon { transition: none !important; }
                    }
                    /* teaser cards never show play overlay */
                    .videoCard.teaser .playOverlay {
                        opacity: 0 !important;
                    }

                    .playIcon {
                        width: clamp(80px, 15vw, 140px);
                        height: clamp(80px, 15vw, 140px);
                        filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.3));
                        transform: scale(0.8);
                        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                    }

                    .playOverlay.visible .playIcon {
                        transform: scale(1);
                    }

                    .cardFooter {
                        display: flex;
                        align-items: center;
                        justify-content: flex-start;
                        padding: clamp(10px, 2vw, 12px) clamp(10px, 2.5vw, 14px) clamp(12px, 2.5vw, 14px);
                        border-top: 1px solid rgba(255, 255, 255, 0.08);
                        gap: clamp(8px, 2vw, 16px);
                        flex-wrap: wrap;
                    }

                    .videoSourceTag {
                        padding: clamp(4px, 1vw, 5px) clamp(8px, 1.5vw, 10px);
                        font-size: var(--r-type-label);
                        font-weight: 600;
                        line-height: 1;
                        letter-spacing: 0.16em;
                        text-transform: uppercase;
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        color: rgba(255, 255, 255, 0.5);
                        background: transparent;
                        white-space: nowrap;
                        transition: all 0.3s ease;
                    }

                    @media (hover: hover) {
                        .videoSourceTag:hover {
                            color: rgba(255, 255, 255, 0.8);
                            border-color: rgba(255, 255, 255, 0.3);
                        }
                    }
                `}</style>
            </section>

            {/* ===================== FULLSCREEN MODAL ===================== */}
            {fullscreenVideo && (
                <div
                    ref={backdropRef}
                    className="fullscreenModal"
                    role="dialog"
                    aria-modal="true"
                    aria-label={labels.dialogLabel}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.98)',
                        zIndex: 9999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    onClick={handleBackdropClick}
                >
                    <div className="lightbox-container">
                        <div
                            style={{
                                /* Fit BOTH dimensions (matches PromoVideo): cap the width by
                                   height too so the 16:9 video never exceeds the viewport on
                                   short/wide screens. Before, a bare 90vw width let the 16:9
                                   box overflow vertically — the video looked zoomed/cropped
                                   and pushed the close button off-screen. */
                                width: 'min(90vw, calc(90vh * 16 / 9), 1600px)',
                                aspectRatio: '16 / 9',
                            }}
                        >
                            <iframe
                                key={fullscreenVideo.id}
                                ref={fullscreenIframeRef}
                                title={labels.videoLabel}
                                src={pressEmbed(fullscreenVideo, false)}
                                allow="autoplay; fullscreen; picture-in-picture"
                                allowFullScreen
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    border: 'none',
                                    background: '#000',
                                }}
                            />
                        </div>
                    </div>

                    {/* Close button — sibling of the (scaled) lightbox so it anchors to the
                        screen corner and is always reachable regardless of the video size. */}
                    <button
                        ref={closeBtnRef}
                        className="recogCloseBtn"
                        onClick={closeFullscreen}
                        aria-label={labels.closeLabel}
                    >
                        <span className="viewer-close-face" aria-hidden="true">
                            <span className="recogCloseLine" />
                            <span className="recogCloseLine" />
                        </span>
                    </button>

                    <style jsx>{`
                        @keyframes fadeInRecognition {
                            from {
                                opacity: 0;
                            }
                            to {
                                opacity: 1;
                            }
                        }

                        @keyframes scaleIn {
                            from {
                                opacity: 0;
                                transform: scale(0.95);
                            }
                            to {
                                opacity: 1;
                                transform: scale(1);
                            }
                        }

                        .fullscreenModal { animation: fadeInRecognition var(--motion-scrim); }

                        @media (prefers-reduced-motion: reduce) {
                            .fullscreenModal, .fullscreenModal * { animation: none !important; transition: none !important; }
                        }

                        .lightbox-container {
                            position: relative;
                            max-width: 90vw;
                            max-height: 90vh;
                            animation: scaleIn var(--motion-zoom);
                        }

                        .recogCloseBtn {
                            /* Screen-corner anchored (the modal is fixed inset:0), so it's
                               always on-screen and independent of the video's size.
                               vmin clamps: 44px at the 900px reference, shrinks with a
                               scaled-down window like the modal close buttons. */
                            position: absolute;
                            top: clamp(12px, 2.2vmin, 20px);
                            right: clamp(12px, 2.2vmin, 20px);
                            z-index: 1;
                            width: clamp(32px, 4.9vmin, 44px);
                            height: clamp(32px, 4.9vmin, 44px);
                            padding: 0;
                            border: 0;
                            background: transparent;
                            cursor: pointer;
                        }

                        .viewer-close-face {
                            position: absolute;
                            inset: 0;
                            pointer-events: none;
                            background: rgba(0, 0, 0, 0.7);
                            border: 1px solid rgba(255, 255, 255, 0.2);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            transition: transform var(--motion-turn), background-color var(--motion-turn),
                                        border-color var(--motion-turn);
                            backdrop-filter: blur(10px);
                        }

                        .recogCloseBtn:focus-visible { outline: none; }
                        .recogCloseBtn:focus-visible .viewer-close-face {
                            outline: 1px auto;
                            outline-color: -webkit-focus-ring-color;
                        }

                        .recogCloseLine {
                            position: absolute;
                            width: clamp(15px, 2.2vmin, 20px);
                            height: 2px;
                            background: rgba(255, 255, 255, 0.9);
                            transition: background 0.3s ease;
                        }

                        .recogCloseLine:first-child {
                            transform: rotate(45deg);
                        }

                        .recogCloseLine:last-child {
                            transform: rotate(-45deg);
                        }

                        @media (hover: hover) {
                            .recogCloseBtn:hover .viewer-close-face {
                                background: rgba(0, 0, 0, 0.9);
                                border-color: rgba(255, 255, 255, 0.5);
                                transform: rotate(90deg);
                            }

                            .recogCloseBtn:hover .recogCloseLine {
                                background: #ffffff;
                            }
                        }

                    `}</style>
                </div>
            )}
        </>
    );
}
