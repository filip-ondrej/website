'use client';

import React, {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type MouseEvent,
} from 'react';
import { flushSync } from 'react-dom';
import { useScrollLock } from '@/lib/useScrollLock';

const NAV_ITEMS = [
    { label: 'PROJECTS', id: 'projects' },
    { label: 'FILM', id: 'film' },
    { label: 'JOURNEY', id: 'journey' },
    { label: 'PRESS', id: 'press' },
    { label: 'COLLABORATE', id: 'collaborate', accent: true },
    { label: 'CONTACT', id: 'contact' },
] as const;

type SectionId = (typeof NAV_ITEMS)[number]['id'];

const GOLD_GRADIENT =
    'linear-gradient(135deg, #FEF3C7 0%, #FDE047 25%, #FFD60A 50%, #F59E0B 75%, #B45309 100%)';

/* Wave flicker: chars flip to 0/1 LEFT→RIGHT (stagger), each flickers for
   the hold duration, then settles back in the same left→right sweep.
   The separate short MENU rewrite runs only on activation. */
const FLICKER_STAGGER_MS = 30;
const FLICKER_HOLD_MS = 200;
const FLICKER_TICK_MS = 30;

interface NavigationGlassProps {
    name?: string;
    homeHref?: string;
    bookHref?: string;
    className?: string;
}

/* Entrance phases: 'wait' = loader still up (links hidden behind the overlay),
   'run' = loader just revealed → staggered flicker-in, 'skip' = reveal happened
   before we mounted (client nav) → render settled, no re-entrance. */
type IntroPhase = 'wait' | 'run' | 'skip';

export default function NavigationGlass({
                                            name = 'FILIP ONDREJ',
                                            homeHref = '/',
                                            bookHref = 'https://www.cal.com/filipondrej/15min',
                                            className = '',
                                        }: NavigationGlassProps) {
    const headerRef = useRef<HTMLElement | null>(null);
    const progressRef = useRef<HTMLSpanElement | null>(null);
    const [activeId, setActiveId] = useState<SectionId | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [headerCollaborate, setHeaderCollaborate] = useState(false);
    const [introGo, setIntroGo] = useState(false);
    const introSkipRef = useRef(false);
    const toggleRef = useRef<HTMLButtonElement | null>(null);

    useScrollLock(menuOpen);

    // Measure the optional header invitation with the real loaded letter slots.
    // Keep a full spacing token in reserve rather than fitting to the last pixel.
    useLayoutEffect(() => {
        const header = headerRef.current;
        if (!header) return;
        const inner = header.querySelector<HTMLElement>('.glass-nav__inner')!;
        const name = header.querySelector<HTMLElement>('.glass-nav__name')!;
        const projects = header.querySelector<HTMLElement>('.glass-nav__quick-projects')!;
        const invitation = header.querySelector<HTMLElement>('.glass-nav__fit-collaborate')!;
        const toggle = toggleRef.current!;
        const actions = header.querySelector<HTMLElement>('.glass-nav__mobile-actions')!;
        const links = header.querySelector<HTMLElement>('.glass-nav__quick-links')!;
        let active = true;
        const measure = () => {
            if (!active) return;
            const style = getComputedStyle(inner);
            const available = inner.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            const needed = name.offsetWidth + projects.offsetWidth + invitation.offsetWidth + toggle.offsetWidth
                + parseFloat(style.columnGap) + parseFloat(getComputedStyle(actions).columnGap)
                + parseFloat(getComputedStyle(links).columnGap) + parseFloat(getComputedStyle(invitation).marginLeft);
            setHeaderCollaborate(window.innerWidth < 1000 && available >= needed);
        };
        const observer = new ResizeObserver(measure);
        [inner, name, projects, invitation, toggle].forEach(element => observer.observe(element));
        measure();
        void document.fonts.ready.then(measure);
        return () => { active = false; observer.disconnect(); };
    }, []);

    // The bar performs its entrance the moment the loader lifts — the flicker
    // machinery doubles as the materialize effect. SSR HTML has everything
    // visible (crawlers see a full nav); the pre-reveal hide happens client-side
    // only, invisibly, behind the loader overlay.
    useEffect(() => {
        const revealDone = () =>
            (window as unknown as { __loaderPerf?: { reveal?: number } })
                .__loaderPerf?.reveal !== undefined;

        if (revealDone()) {
            introSkipRef.current = true;
            setIntroGo(true);
            return;
        }
        let raf = 0;
        const check = () => {
            if (revealDone()) {
                setIntroGo(true);
                return;
            }
            raf = window.requestAnimationFrame(check);
        };
        raf = window.requestAnimationFrame(check);
        return () => window.cancelAnimationFrame(raf);
    }, []);

    const intro: IntroPhase = introGo ? (introSkipRef.current ? 'skip' : 'run') : 'wait';

    const closeMenu = useCallback(() => setMenuOpen(false), []);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && menuOpen) {
                closeMenu();
                toggleRef.current?.focus();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [closeMenu, menuOpen]);

    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 1000px)');
        const onDesktop = () => { if (desktop.matches) closeMenu(); };
        const onOutside = (event: Event) => {
            if (event.target instanceof Node && !headerRef.current?.contains(event.target)) closeMenu();
        };
        desktop.addEventListener('change', onDesktop);
        document.addEventListener('pointerdown', onOutside);
        document.addEventListener('focusin', onOutside);
        return () => {
            desktop.removeEventListener('change', onDesktop);
            document.removeEventListener('pointerdown', onOutside);
            document.removeEventListener('focusin', onOutside);
        };
    }, [closeMenu]);

    // Release our reference-counted lock before the spine receives navigation.
    // No deferred navigation/timers can outlive a rapid close/reopen.
    const closeBeforeNavigation = useCallback(() => {
        flushSync(() => setMenuOpen(false));
    }, []);

    useEffect(() => {
        let raf = 0;

        const update = () => {
            raf = 0;
            const headerHeight = headerRef.current?.offsetHeight ?? 64;
            const probe = headerHeight + window.innerHeight * 0.32;

            // Journey tick: the line's echo in the chrome. Written imperatively
            // from the same rAF (like the spine's tip) — no React re-renders.
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            progressRef.current?.style.setProperty('transform', `scaleX(${p})`);
            headerRef.current?.setAttribute(
                'data-scrolled',
                window.scrollY > 300 ? 'true' : 'false',
            );

            let current: SectionId | null = null;
            let bestTop = -Infinity;

            for (const item of NAV_ITEMS) {
                const section = document.getElementById(item.id);
                if (!section) continue;

                const top = section.getBoundingClientRect().top;
                if (top <= probe && top > bestTop) {
                    bestTop = top;
                    current = item.id;
                }
            }

            setActiveId((previous) => (previous === current ? previous : current));
        };

        const schedule = () => {
            if (raf) return;
            raf = window.requestAnimationFrame(update);
        };

        schedule();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);

        return () => {
            if (raf) window.cancelAnimationFrame(raf);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, []);

    const goToSection = useCallback((id: SectionId) => {
        const section = document.getElementById(id);
        if (!section) {
            // Subpage (e.g. /projects): the sections aren't in this document —
            // go home and let the browser land on the anchor.
            window.location.href = `${homeHref}#${id}`;
            return;
        }

        const headerHeight = headerRef.current?.offsetHeight ?? 64;
        const top = section.getBoundingClientRect().top + window.scrollY - headerHeight - 10;

        // Through the spine's own glide — NOT native smooth scroll, which the
        // engine treats as an external jump and the drawn tip then trails the
        // page by seconds (catch-up is capped per frame). Via the engine, page
        // and line travel together.
        window.dispatchEvent(
            new CustomEvent('spine-navigate', { detail: { top: Math.max(0, top) } }),
        );

        window.history.replaceState(null, '', `#${id}`);
    }, [homeHref]);

    const goHome = useCallback(
        (event: MouseEvent<HTMLAnchorElement>) => {
            const onHomePage = window.location.pathname === homeHref;
            if (!onHomePage) return;

            event.preventDefault();
            closeBeforeNavigation();
            window.dispatchEvent(
                new CustomEvent('spine-navigate', { detail: { top: 0 } }),
            );
            window.history.replaceState(
                null,
                '',
                `${window.location.pathname}${window.location.search}`,
            );
        },
        [closeBeforeNavigation, homeHref],
    );

    return (
        <header
            ref={headerRef}
            className={`glass-nav ${className}`.trim()}
            data-open={menuOpen ? 'true' : 'false'}
            data-header-collaborate={headerCollaborate ? 'true' : 'false'}
        >
            <nav className="glass-nav__inner" aria-label="Primary navigation">
                <NameLink name={name} href={homeHref} onClick={goHome} intro={intro} />

                <div className="glass-nav__desktop">
                    <div className="glass-nav__links">
                        {NAV_ITEMS.map((item, index) => (
                            <SignalLink
                                key={item.id}
                                href={item.id === 'collaborate' ? '/collaborate' : `#${item.id}`}
                                label={item.label}
                                index={String(index + 1).padStart(2, '0')}
                                active={activeId === item.id}
                                accent={'accent' in item && item.accent}
                                intro={intro}
                                introDelay={140 + index * 80}
                                onClick={(event) => {
                                    if (item.id === 'collaborate') return;
                                    event.preventDefault();
                                    goToSection(item.id);
                                }}
                            />
                        ))}
                    </div>

                    <BookAction href={bookHref} intro={intro} introDelay={140 + NAV_ITEMS.length * 80} />
                </div>

                <div className="glass-nav__mobile-actions">
                    <div className="glass-nav__quick-links">
                    <SignalLink
                        className="glass-nav__quick-projects"
                        href="#projects" label="PROJECTS" index="01"
                        active={activeId === 'projects'} intro={intro}
                        onClick={(event) => {
                            event.preventDefault();
                            closeBeforeNavigation();
                            goToSection('projects');
                        }}
                    />
                    <SignalLink className="glass-nav__quick-collaborate"
                                href="/collaborate" label="COLLABORATE" index="05"
                                accent intro={intro} onClick={closeMenu} />
                    </div>
                    <span className="glass-nav__fit-collaborate" aria-hidden="true">
                        <WaveLabel word="COLLABORATE" current="COLLABORATE" />
                    </span>
                    <MenuToggle open={menuOpen} buttonRef={toggleRef}
                                onClick={() => setMenuOpen((open) => !open)} />
                </div>
            </nav>

            <div
                id="glass-nav-mobile"
                className="glass-nav__mobile"
                aria-hidden={!menuOpen}
                inert={!menuOpen}
                style={{ '--nav-row-count': NAV_ITEMS.length } as React.CSSProperties}
            >
                <div className="glass-nav__mobile-clip">
                <nav className="glass-nav__mobile-inner" aria-label="Mobile navigation">
                    <div className="glass-nav__mobile-links">
                        {NAV_ITEMS.map((item, index) => (
                            <div className="glass-nav__disclosure-row" key={item.id}
                                 style={{ '--nav-row-order': index } as React.CSSProperties}>
                            <div className="glass-nav__disclosure-clip">
                            <SignalLink
                                href={item.id === 'collaborate' ? '/collaborate' : `#${item.id}`}
                                label={item.label}
                                index={String(index + 1).padStart(2, '0')}
                                active={activeId === item.id}
                                accent={'accent' in item && item.accent}
                                tabIndex={menuOpen ? 0 : -1}
                                revealIndex={index}
                                onClick={(event) => {
                                    if (item.id === 'collaborate') {
                                        closeMenu();
                                        return;
                                    }
                                    event.preventDefault();
                                    closeBeforeNavigation();
                                    goToSection(item.id);
                                }}
                            />
                            </div></div>
                        ))}
                    </div>

                    <div className="glass-nav__disclosure-row"
                         style={{ '--nav-row-order': NAV_ITEMS.length } as React.CSSProperties}>
                    <div className="glass-nav__disclosure-clip">
                    <div className="glass-nav__row-mask glass-nav__book-mask">
                    <div className="glass-nav__row-rise">
                    <BookAction
                        href={bookHref}
                        className="glass-nav__book--mobile"
                        tabIndex={menuOpen ? 0 : -1}
                        onClick={closeMenu}
                    />
                    </div></div>
                    </div></div>
                </nav>
                </div>
            </div>

            {/* Journey tick: rides ON the bottom hairline; gold tip = you are here. */}
            <span className="glass-nav__progress" ref={progressRef} aria-hidden="true" />

            <style jsx global>{`
                .glass-nav {
                    --nav-ease: var(--motion-settle);
                    position: sticky;
                    top: 0;
                    z-index: 100;
                    width: min(100%, var(--r-composition-max));
                    margin-inline: auto;
                    color: #fff;
                    /* Liquid glass: more translucent, heavier blur + saturation +
                       a touch of brightness so the content refracts through, with
                       a specular top edge. */
                    background:
                            linear-gradient(
                                    180deg,
                                    rgba(14, 14, 16, 0.5) 0%,
                                    rgba(5, 5, 5, 0.34) 100%
                            );
                    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
                    box-shadow:
                            0 1px 0 rgba(255, 255, 255, 0.07) inset,
                            0 -1px 0 rgba(255, 255, 255, 0.02) inset,
                            0 18px 44px rgba(0, 0, 0, 0.24);
                    -webkit-backdrop-filter: blur(28px) saturate(170%) brightness(1.06);
                    backdrop-filter: blur(28px) saturate(170%) brightness(1.06);
                    transition: background 0.5s ease;
                }

                /* Past the hero the bar settles into something slightly more
                   solid — the chrome acknowledges the journey has started. */
                .glass-nav[data-scrolled='true'] {
                    background: linear-gradient(
                            180deg,
                            rgba(12, 12, 14, 0.72) 0%,
                            rgba(5, 5, 5, 0.6) 100%
                    );
                }

                /* Journey tick: 1px of travelled path riding the bottom
                   hairline, gold at the leading end — "you are here" in the
                   line's own language. Written per-frame from the rAF
                   (transform only, no transition — pixel-locked like the spine). */
                .glass-nav__progress {
                    position: absolute;
                    left: 0;
                    bottom: -1px;
                    width: 100%;
                    height: 1px;
                    transform: scaleX(0);
                    transform-origin: 0 50%;
                    background: linear-gradient(
                            90deg,
                            rgba(255, 255, 255, 0.22) 0%,
                            rgba(255, 255, 255, 0.55) 82%,
                            #ffd60a 97%,
                            #ffd60a 100%
                    );
                    pointer-events: none;
                    z-index: 3;
                    will-change: transform;
                }

                .glass-nav::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    background: linear-gradient(
                            90deg,
                            rgba(255, 255, 255, 0.035),
                            transparent 24%,
                            transparent 76%,
                            rgba(255, 255, 255, 0.025)
                    );
                }

                .glass-nav__inner {
                    position: relative;
                    z-index: 2;
                    width: 100%;
                    min-height: calc(3 * var(--legacy-rem));
                    padding-inline: var(--gutter, clamp(calc(2 * var(--legacy-rem)), 8.5vw, calc(6.25 * var(--legacy-rem))));
                    display: flex;
                    align-items: center;
                    gap: clamp(calc(2 * var(--legacy-rem)), 4.5vw, calc(5 * var(--legacy-rem)));
                }

                .glass-nav__name {
                    flex: 0 0 auto;
                    color: rgba(255, 255, 255, 0.96);
                    font-family: 'Rajdhani', monospace;
                    font-size: calc(1.125 * var(--legacy-rem));
                    font-weight: 600;
                    line-height: 1;
                    letter-spacing: 0.14em;
                    text-decoration: none;
                    white-space: nowrap;
                    transition:
                            color 0.3s cubic-bezier(0.16, 1, 0.3, 1),
                            opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }

                .glass-nav__name:hover,
                .glass-nav__name:focus-visible {
                    color: #fff;
                    opacity: 0.72;
                }

                .glass-nav__desktop {
                    /* One tight menu cluster on the RIGHT, next to the CTA —
                       the empty run between the name and the cluster is the
                       hierarchy. Distributing across the width made six equal
                       islands with no grouping. */
                    min-width: 0;
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    /* CTA separation must read wider than the inter-link gap,
                       or the button joins the cluster. The last link's calc(1 * var(--legacy-rem))
                       hit-area padding adds to this — visual total ~48px. */
                    gap: clamp(calc(1.4 * var(--legacy-rem)), 2.2vw, calc(2.2 * var(--legacy-rem)));
                }

                .glass-nav__links {
                    flex: 0 1 auto;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    /* NO flex gap: the spacing lives as padding INSIDE each
                       link, so the hover hit-areas touch. Traversing the menu
                       always has exactly one link lit — no highlight → nothing
                       → highlight stutter in the dead space between buttons. */
                    gap: 0;
                }

                .glass-nav-link {
                    position: relative;
                    display: inline-flex;
                    align-items: baseline;
                    gap: calc(0.38 * var(--legacy-rem));
                    /* Padding fills the bar vertically AND carries the visual
                       spacing horizontally (16px each side == the old 32px flex
                       gap) — the whole strip is active hover area. */
                    padding-block: calc(1.1 * var(--legacy-rem));
                    padding-inline: calc(1 * var(--legacy-rem));
                    color: rgba(255, 255, 255, 0.68);
                    font-family: 'Rajdhani', monospace;
                    /* The site's label DNA: tiny uppercase, wide tracking —
                       same voice as the tape / graph labels, not body size. */
                    font-size: calc(0.8 * var(--legacy-rem));
                    font-weight: 600;
                    line-height: 1;
                    letter-spacing: 0.14em;
                    text-decoration: none;
                    text-transform: uppercase;
                    white-space: nowrap;
                    transform-origin: center;
                    /* Slow dim/undim: the group recede breathes instead of
                       snapping (color of the hovered link stays quick). */
                    transition:
                            color var(--motion-control) var(--motion-settle),
                            opacity var(--motion-dim) var(--motion-settle),
                            transform var(--motion-control) var(--motion-settle);
                }

                .glass-nav-link__index {
                    color: rgba(255, 255, 255, 0.3);
                    font-size: calc(0.6 * var(--legacy-rem));
                    font-weight: 600;
                    letter-spacing: 0.04em;
                    font-variant-numeric: tabular-nums;
                    transition: color var(--motion-control) var(--motion-settle);
                }

                .glass-nav-link__label {
                    display: inline-flex;
                    align-items: center;
                }

                .glass-nav-link__slot {
                    position: relative;
                    display: inline-block;
                    line-height: 1;
                }

                .glass-nav-link__slot-letter {
                    display: inline-block;
                    line-height: 1;
                }

                .glass-nav-link__slot[data-digit='true'] .glass-nav-link__slot-letter {
                    visibility: hidden;
                }

                .glass-nav-link__slot-digit {
                    position: absolute;
                    inset: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-variant-numeric: tabular-nums;
                    font-feature-settings: 'tnum' 1;
                }

                .glass-nav-link:hover,
                .glass-nav-link:focus-visible,
                .glass-nav-link[data-active='true'],
                .glass-nav-link[data-flickering='true'] {
                    color: #fff;
                }

                /* No hover scale: transforming 12.8px text shimmers on Windows;
                   the flicker IS the hover event (motion rules: color/opacity). */

                .glass-nav__name[data-hidden='true'],
                .glass-nav-link[data-hidden='true'],
                .glass-nav__book[data-hidden='true'] {
                    opacity: 0;
                    pointer-events: none;
                }

                /* "You are here" is an earned gold moment (style guide §6.1),
                   like the graph's locked year and the footer's active dot. */
                .glass-nav-link[data-active='true'] .glass-nav-link__index {
                    color: rgba(255, 214, 10, 0.85);
                }

                .glass-nav__links:has(.glass-nav-link:hover)
                .glass-nav-link:not(:hover) {
                    opacity: 0.28;
                }

                .glass-nav-link[data-accent='true'] .glass-nav-link__label {
                    background: ${GOLD_GRADIENT};
                    -webkit-background-clip: text;
                    background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .glass-nav-link[data-accent='true'] .glass-nav-link__index {
                    color: rgba(255, 214, 10, 0.62);
                }

                /* Flicker digits on the gold link: the label's background-clip:
                   text + transparent fill doesn't reach the absolutely-positioned
                   digit overlays (and the ghost letter under them is
                   visibility:hidden), so digits rendered INVISIBLE — the label
                   looked eaten char-by-char during the wave. Digits get their
                   own solid gold so COLLABORATE flickers like every other link. */
                .glass-nav-link[data-accent='true'] .glass-nav-link__slot-digit {
                    color: #ffd60a;
                    -webkit-text-fill-color: #ffd60a;
                }

                .glass-nav-link[data-accent='true']:hover,
                .glass-nav-link[data-accent='true']:focus-visible {
                    filter: drop-shadow(0 0 12px rgba(255, 214, 10, 0.16));
                }

                .glass-nav__book {
                    flex: 0 0 auto;
                    position: relative;
                    min-height: calc(var(--r-space-8) + var(--r-space-2));
                    padding: var(--r-space-3) var(--r-space-4);
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: calc(var(--r-space-3) * 14 / 15);
                    overflow: hidden;
                    border: 1px solid rgba(255, 255, 255, 0.36);
                    color: rgba(255, 255, 255, 0.94);
                    background: rgba(255, 255, 255, 0.025);
                    font-family: 'Rajdhani', monospace;
                    font-size: calc(var(--r-type-label) * 1.09375);
                    font-weight: 600;
                    line-height: 1;
                    letter-spacing: 0.13em;
                    text-decoration: none;
                    white-space: nowrap;
                    transition:
                            color 0.38s cubic-bezier(0.16, 1, 0.3, 1),
                            background 0.38s cubic-bezier(0.16, 1, 0.3, 1),
                            border-color 0.38s cubic-bezier(0.16, 1, 0.3, 1),
                            opacity 0.34s cubic-bezier(0.16, 1, 0.3, 1),
                            transform 0.38s cubic-bezier(0.16, 1, 0.3, 1);
                }

                .glass-nav__book::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: #fff;
                    transform: translateY(102%);
                    transition: transform 0.42s cubic-bezier(0.16, 1, 0.3, 1);
                }

                /* Only the label wrapper + arrow get lifted above the fill —
                   NOT every span, or the absolute digit overlays inside the
                   flicker slots would be forced back to position:relative. */
                .glass-nav__book .glass-nav-link__label,
                .glass-nav__book svg {
                    position: relative;
                    z-index: 1;
                }

                .glass-nav__book svg {
                    stroke: currentColor;
                    stroke-width: 1.2;
                    stroke-linecap: square;
                    stroke-linejoin: miter;
                    transition: transform 0.38s cubic-bezier(0.16, 1, 0.3, 1);
                }

                .glass-nav__book:where(:not(:disabled)):hover,
                .glass-nav__book:focus-visible {
                    color: #050505;
                    border-color: #fff;
                    transform: translateY(-1px);
                }

                .glass-nav__book:where(:not(:disabled)):hover::before,
                .glass-nav__book:focus-visible::before {
                    transform: translateY(0);
                }

                .glass-nav__book:where(:not(:disabled)):hover svg,
                .glass-nav__book:focus-visible svg {
                    transform: translate(2px, -2px);
                }

                .glass-nav__mobile-actions { display: none; }
                .glass-nav__toggle { cursor: pointer; }
                .glass-nav__action-label {
                    display: inline-grid; grid-template-areas: 'label';
                    align-items: center; justify-items: center;
                    position: relative; z-index: 1;
                }
                .glass-nav__action-label > * { grid-area: label; }
                .glass-nav__action-measure { display: flex; visibility: hidden; pointer-events: none; }
                .glass-nav__quick-links { display: flex; align-items: center; gap: var(--r-space-6); }
                .glass-nav__fit-collaborate {
                    position: absolute; visibility: hidden; pointer-events: none;
                    left: 0; top: 0;
                    margin-left: var(--r-space-4);
                    font: 600 calc(var(--r-type-label) * 16 / 15)/1 'Rajdhani', monospace;
                    letter-spacing: .14em; white-space: nowrap;
                }
                .glass-nav[data-header-collaborate='false'] .glass-nav__quick-collaborate { display: none; }

                /* The panel grows from its rows' real animated layout heights.
                   Surface, type and bottom hairline therefore unfold together. */
                .glass-nav__mobile {
                    position: absolute;
                    top: 100%; left: 0; right: 0;
                    z-index: 1;
                    display: block;
                    visibility: hidden;
                    pointer-events: none;
                    background: #070708;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
                    --menu-unfold: 440ms;
                    --menu-fold: 240ms;
                    --menu-reverse: 20ms;
                    --menu-hide: calc(var(--menu-fold) + var(--nav-row-count) * var(--menu-reverse) + 20ms);
                    transition: visibility 0s linear var(--menu-hide);
                }
                :is(.glass-nav, .glass-disclosure)[data-open='true'] .glass-nav__mobile {
                    visibility: visible;
                    pointer-events: auto;
                    transition-delay: 0s;
                }
                .glass-nav__mobile-clip { min-height: 0; overflow: hidden; }
                .glass-nav__mobile-inner {
                    max-height: calc(100svh - var(--nav-header-height) - 2px);
                    overflow-y: auto;
                    overscroll-behavior: contain;
                    padding: 0 var(--r-spine-content-inset);
                    transition: padding-block var(--menu-hide) var(--nav-ease);
                }
                :is(.glass-nav, .glass-disclosure)[data-open='true'] .glass-nav__mobile-inner {
                    padding-block: var(--r-space-6);
                    transition-duration: var(--menu-unfold);
                }
                .glass-nav__disclosure-row {
                    display: grid;
                    grid-template-rows: 0fr;
                    --row-open: calc(60ms + var(--nav-row-order) * 50ms);
                    --row-close: calc((var(--nav-row-count) - var(--nav-row-order)) * var(--menu-reverse));
                    transition: grid-template-rows var(--menu-fold) var(--nav-ease);
                    transition-delay: var(--row-close);
                }
                .glass-nav__disclosure-clip { min-height: 0; overflow: hidden; }
                :is(.glass-nav, .glass-disclosure)[data-open='true'] .glass-nav__disclosure-row {
                    grid-template-rows: 1fr;
                    transition-duration: var(--menu-unfold);
                    transition-delay: var(--row-open);
                }
                .glass-nav__mobile-links { display: flex; flex-direction: column; }
                .glass-nav__mobile-links .glass-nav-link {
                    width: 100%;
                    min-height: calc(var(--r-control-min) + var(--r-space-2));
                    padding: var(--r-space-3) 0;
                    gap: var(--r-space-3);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.09);
                    font-size: var(--r-type-control);
                    font-weight: 600;
                    letter-spacing: 0.12em;
                }
                .glass-nav__mobile-links .glass-nav-link__index {
                    min-width: calc(var(--r-space-8) * 0.8);
                    font-size: var(--r-type-label);
                }
                .glass-nav__row-mask { display: block; overflow: hidden; width: 100%; }
                .glass-nav__row-rise {
                    display: flex; align-items: baseline; gap: inherit;
                    width: 100%;
                    opacity: 0;
                    transform: translateY(120%) scale(0.982);
                    transform-origin: left center;
                    transition: transform var(--menu-fold) var(--nav-ease), opacity var(--menu-fold) var(--nav-ease);
                    transition-delay: var(--row-close);
                }
                :is(.glass-nav, .glass-disclosure)[data-open='true'] .glass-nav__row-rise {
                    opacity: 1; transform: translateY(0) scale(1);
                    transition-duration: var(--menu-unfold);
                    transition-delay: var(--row-open);
                }
                .glass-nav__mobile-links .glass-nav__row-mask { gap: inherit; }
                .glass-nav__book-mask { margin-top: var(--r-space-6); }

                .glass-nav a:focus-visible,
                .glass-nav button:focus-visible,
                .glass-actions button:focus-visible {
                    outline: 1px solid rgba(255, 255, 255, 0.9);
                    outline-offset: 4px;
                }

                /* Desktop migration: the same bounded frame/rail coordinates
                   as the spine. Only the existing canonical unit/type/spacing
                   roles grow; mobile uses the same roles in its disclosure below. */
                @media (min-width: 1000px) {
                    .glass-nav__inner {
                        min-height: var(--r-space-12);
                        padding-inline: calc(var(--r-spine-content-inset) - var(--r-spine-frame-offset));
                        gap: var(--r-space-8);
                    }

                    .glass-nav__name {
                        font-size: var(--r-type-body);
                    }

                    .glass-nav__desktop {
                        gap: calc(var(--r-space-8) * 1.1);
                    }

                    .glass-nav__desktop .glass-nav-link {
                        gap: calc(var(--r-space-2) * 0.76);
                        padding-block: calc(var(--r-space-4) * 1.1);
                        padding-inline: var(--r-space-4);
                        font-size: calc(var(--r-type-label) * 16 / 15);
                        letter-spacing: 0.14em;
                    }

                    .glass-nav__desktop .glass-nav-link__index {
                        font-size: calc(var(--r-type-label) * 0.8);
                    }

                    :is(.glass-nav__desktop, .glass-actions) .glass-nav__book {
                        min-height: calc(var(--r-space-8) + var(--r-space-2));
                        padding: var(--r-space-3) var(--r-space-4);
                        gap: calc(var(--r-space-3) * 14 / 15);
                        font-size: calc(var(--r-type-label) * 1.09375);
                    }

                    :is(.glass-nav__desktop, .glass-actions) .glass-nav__book svg {
                        width: calc(13 * var(--r-unit));
                        height: calc(13 * var(--r-unit));
                    }
                }

                /* Content-fit blend ends exactly at the approved desktop sizing.
                   At 1000px the primary labels are 12px with 17.5px equal gaps. */
                @media (min-width: 1000px) and (max-width: 1400px) {
                    .glass-nav, .glass-actions {
                        --nav-fit: clamp(0, calc((100vw - 1000px) / 400px), 1);
                        --nav-link-type: calc(.75rem + (var(--r-type-label) * 16 / 15 - .75rem) * var(--nav-fit));
                    }
                    .glass-nav__inner {
                        gap: calc(var(--r-space-6) + (var(--r-space-8) - var(--r-space-6)) * var(--nav-fit));
                    }
                    .glass-nav__desktop {
                        gap: calc(var(--r-space-6) + (var(--r-space-8) * 1.1 - var(--r-space-6)) * var(--nav-fit));
                    }
                    .glass-nav__desktop .glass-nav-link {
                        padding-inline: calc(var(--r-space-2) * 1.25 + (var(--r-space-4) - var(--r-space-2) * 1.25) * var(--nav-fit));
                        font-size: var(--nav-link-type);
                    }
                    .glass-nav__desktop .glass-nav-link__index {
                        font-size: calc(var(--nav-link-type) * .75);
                    }
                    :is(.glass-nav__desktop, .glass-actions) .glass-nav__book {
                        font-size: calc(var(--nav-link-type) * 1.025390625);
                    }
                }

                @media (max-width: 999.98px) {
                    .glass-nav { --nav-header-height: calc(var(--r-control-min) + var(--r-space-2) * 2); }
                    .glass-nav__desktop { display: none; }
                    .glass-nav__inner {
                        min-height: var(--nav-header-height);
                        padding: var(--r-space-2) var(--r-spine-content-inset);
                        gap: var(--r-space-4);
                    }
                    .glass-nav__name {
                        display: inline-flex; align-items: center;
                        min-height: var(--r-control-min);
                        font-size: calc(var(--r-type-label) * 7 / 6);
                    }
                    .glass-nav__mobile-actions {
                        display: flex; align-items: center;
                        margin-left: auto; gap: var(--r-space-6);
                    }
                    .glass-nav__quick-projects,
                    .glass-nav__quick-collaborate {
                        min-height: var(--r-control-min);
                        display: inline-flex; align-items: center;
                        padding: 0;
                        font-size: calc(var(--r-type-label) * 16 / 15);
                        gap: 0;
                    }
                    .glass-nav__quick-links .glass-nav-link__index { display: none; }
                    .glass-nav__book--mobile, .glass-actions .glass-nav__book {
                        width: 100%;
                        gap: var(--r-space-3);
                    }
                    .glass-nav__toggle, .glass-nav__book--mobile, .glass-actions .glass-nav__book {
                        min-height: var(--r-control-min);
                        padding: var(--r-space-3) var(--r-space-4);
                        font-size: calc(var(--r-type-label) * 1.09375);
                    }
                }

                /* Trim cap-height line boxes inside mobile action controls so
                   their visible uppercase ink shares the flex-centered baseline. */
                @media (max-width: 999.98px) {
                    .glass-nav__book .glass-nav-link__slot { display: inline-flex; align-items: center; }
                    .glass-nav__book .glass-nav-link__slot-letter,
                    .glass-nav__book .glass-nav-link__slot-digit > span {
                        display: inline-block;
                        text-box: trim-both cap alphabetic;
                    }
                }
                @supports not (text-box-trim: trim-both) {
                    @media (max-width: 999.98px) {
                        .glass-nav__book > .glass-nav-link__label,
                        .glass-nav__action-label > .glass-nav-link__label { transform: translateY(.08em); }
                    }
                }

                @media (min-width: 1000px) {
                    .glass-nav .glass-nav__mobile {
                        display: none;
                    }
                }

                @media (min-width: 640px) and (max-width: 999.98px) {
                    .glass-nav .glass-nav__mobile {
                        left: auto;
                        right: var(--r-spine-content-inset);
                        width: min(calc(var(--r-space-24) * 5), calc(100% - var(--r-spine-content-inset) * 2));
                    }
                    .glass-nav .glass-nav__mobile-inner { padding-inline: var(--r-space-6); }
                }

                @media (prefers-reduced-motion: reduce) {
                    .glass-nav *,
                    .glass-nav *::before,
                    .glass-nav *::after {
                        scroll-behavior: auto !important;
                        transition-delay: 0s !important;
                        animation-delay: 0s !important;
                        transition-duration: 0.01ms !important;
                        animation-duration: 0.01ms !important;
                    }
                }
            `}</style>
        </header>
    );
}

/* Entrance choreography: hidden while the loader is up, then each element
   flickers into place at its own delay. Reduced motion / client-nav remounts
   render settled immediately. Returns whether the element is hidden. */
function useIntro(intro: IntroPhase, delayMs: number, startFlicker: () => void) {
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        if (intro === 'wait') {
            setHidden(true);
            return;
        }
        if (intro === 'skip') {
            setHidden(false);
            return;
        }
        const reduced =
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        if (reduced) {
            setHidden(false);
            return;
        }
        const timer = window.setTimeout(() => {
            setHidden(false);
            startFlicker();
        }, delayMs);
        return () => window.clearTimeout(timer);
    }, [intro, delayMs, startFlicker]);

    return hidden;
}

/* ---------------- shared wave-flicker machinery ----------------
   Used by the section links AND the BOOK A CALL button. */

export function useWaveFlicker(word: string, rewrite = false) {
    const [current, setCurrent] = useState(word);
    const [flickering, setFlickering] = useState(false);
    const intervalRef = useRef<number | null>(null);
    const timeoutRef = useRef<number | null>(null);
    const startedAtRef = useRef(0);

    const clearTimers = useCallback(() => {
        if (intervalRef.current !== null) {
            window.clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        if (timeoutRef.current !== null) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    const settle = useCallback(() => {
        clearTimers();
        setCurrent(word);
        setFlickering(false);
    }, [clearTimers, word]);

    const runFlicker = useCallback((restart: boolean, activation = rewrite) => {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        if (restart) clearTimers();
        if (reduced?.matches) {
            settle();
            return;
        }
        if (intervalRef.current !== null) return;

        startedAtRef.current = performance.now();
        setFlickering(true);

        const hold = activation ? 160 : FLICKER_HOLD_MS;
        const stagger = activation ? 20 : FLICKER_STAGGER_MS;
        const totalDuration = hold + Math.max(0, word.length - 1) * stagger;

        const tick = () => {
            if (reduced?.matches || document.hidden) return settle();
            const elapsed = performance.now() - startedAtRef.current;
            let next = '';

            for (let index = 0; index < word.length; index += 1) {
                const joinsAt = index * stagger;
                const settlesAt = joinsAt + hold;
                const character = word[index];

                next +=
                    character !== ' ' && elapsed >= joinsAt && elapsed < settlesAt
                        ? Math.random() < 0.5
                            ? '0'
                            : '1'
                        : character;
            }

            setCurrent(next);
        };

        tick();
        intervalRef.current = window.setInterval(tick, activation ? 20 : FLICKER_TICK_MS);
        timeoutRef.current = window.setTimeout(settle, totalDuration + 20);
    }, [clearTimers, settle, word, rewrite]);

    const startFlicker = useCallback(() => runFlicker(false, false), [runFlicker]);
    const restartFlicker = useCallback(() => runFlicker(true), [runFlicker]);

    useEffect(() => clearTimers, [clearTimers]);

    return { current, flickering, startFlicker, restartFlicker };
}

function MenuToggle({ open, buttonRef, onClick }: {
    open: boolean;
    buttonRef: React.RefObject<HTMLButtonElement | null>;
    onClick: () => void;
}) {
    const word = open ? 'CLOSE' : 'MENU';
    const { current, flickering, startFlicker, restartFlicker } = useWaveFlicker(word, true);
    const previousOpen = useRef(open);
    useLayoutEffect(() => {
        if (previousOpen.current === open) return;
        previousOpen.current = open;
        restartFlicker();
    }, [open, restartFlicker]);
    return (
        <NavAction buttonRef={buttonRef} className="glass-nav__toggle" expanded={open}
                   label={open ? 'Close navigation' : 'Open navigation'}
                   flickering={flickering} onFlicker={startFlicker} onClick={onClick}>
            <span className="glass-nav__action-label">
            <span className="glass-nav__action-measure" aria-hidden="true"><WaveLabel word="MENU" current="MENU" /></span>
            <span className="glass-nav__action-measure" aria-hidden="true"><WaveLabel word="CLOSE" current="CLOSE" /></span>
            <WaveLabel word={word} current={current} />
            </span>
        </NavAction>
    );
}

/* Each slot is sized by its OWN letter (ghost, hidden while a digit shows) \u2014
   Rajdhani is proportional, so fixed ch-width slots squeezed wide glyphs (W)
   into their neighbours. The digit overlays centered in the letter's box;
   total width never changes. */
export function WaveLabel({ word, current }: { word: string; current: string }) {
    return (
        <span className="glass-nav-link__label" aria-hidden="true">
            {word.split('').map((letter, characterIndex) => {
                const shown = current[characterIndex];
                const isDigit = shown === '0' || shown === '1';
                return (
                    <span
                        key={characterIndex}
                        className="glass-nav-link__slot"
                        data-digit={isDigit ? 'true' : 'false'}
                    >
                        <span className="glass-nav-link__slot-letter">
                            {letter === ' ' ? '\u00A0' : letter}
                        </span>
                        {isDigit && (
                            <span className="glass-nav-link__slot-digit"><span>{shown}</span></span>
                        )}
                    </span>
                );
            })}
        </span>
    );
}

interface NameLinkProps {
    name: string;
    href: string;
    intro?: IntroPhase;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

function NameLink({ name, href, intro = 'skip', onClick }: NameLinkProps) {
    const word = name.toUpperCase();
    const { current, startFlicker } = useWaveFlicker(word);
    const hidden = useIntro(intro, 0, startFlicker);

    return (
        <a
            className="glass-nav__name"
            href={href}
            aria-label={word}
            data-hidden={hidden ? 'true' : 'false'}
            onMouseEnter={startFlicker}
            onMouseLeave={startFlicker}
            onFocus={startFlicker}
            onBlur={startFlicker}
            onClick={onClick}
        >
            <WaveLabel word={word} current={current} />
        </a>
    );
}

interface SignalLinkProps {
    className?: string;
    revealIndex?: number;
    href: string;
    label: string;
    index: string;
    active?: boolean;
    accent?: boolean;
    intro?: IntroPhase;
    introDelay?: number;
    tabIndex?: number;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

function SignalLink({
                        className = '',
                        revealIndex,
                        href,
                        label,
                        index,
                        active = false,
                        accent = false,
                        intro = 'skip',
                        introDelay = 0,
                        tabIndex,
                        onClick,
                    }: SignalLinkProps) {
    const word = label.toUpperCase();
    const { current, flickering, startFlicker } = useWaveFlicker(word);
    const hidden = useIntro(intro, introDelay, startFlicker);

    return (
        <a
            href={href}
            className={`glass-nav-link ${className}`.trim()}
            style={revealIndex === undefined ? undefined : { '--nav-row-order': revealIndex } as React.CSSProperties}
            data-active={active ? 'true' : 'false'}
            data-accent={accent ? 'true' : 'false'}
            data-flickering={flickering ? 'true' : 'false'}
            data-hidden={hidden ? 'true' : 'false'}
            aria-current={active ? 'location' : undefined}
            aria-label={word}
            tabIndex={tabIndex}
            onMouseEnter={startFlicker}
            onMouseLeave={startFlicker}
            onFocus={startFlicker}
            onBlur={startFlicker}
            onClick={onClick}
        >
            {revealIndex === undefined ? <>
                <span className="glass-nav-link__index" aria-hidden="true">[{index}]</span>
                <WaveLabel word={word} current={current} />
            </> : <span className="glass-nav__row-mask"><span className="glass-nav__row-rise">
                <span className="glass-nav-link__index" aria-hidden="true">[{index}]</span>
                <WaveLabel word={word} current={current} />
            </span></span>}
        </a>
    );
}

interface BookLinkProps {
    href: string;
    className?: string;
    intro?: IntroPhase;
    introDelay?: number;
    tabIndex?: number;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

type NavActionProps = {
    children: React.ReactNode;
    label: string;
    className?: string;
    flickering: boolean;
    hidden?: boolean;
    tabIndex?: number;
    onFlicker?: () => void;
} & ({
    href: string;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
} | {
    href?: undefined;
    submit: true;
    disabled: boolean;
} | {
    href?: undefined;
    submit?: false;
    expanded: boolean;
    buttonRef: React.RefObject<HTMLButtonElement | null>;
    onClick: () => void;
});

// Booking, disclosure and submit controls share the same face and interaction states.
function NavAction(props: NavActionProps) {
    const shared = {
        className: `glass-nav__book ${props.className ?? ''}`.trim(),
        'aria-label': props.label,
        'data-flickering': props.flickering ? 'true' : 'false',
        'data-hidden': props.hidden ? 'true' : 'false',
        tabIndex: props.tabIndex,
        onMouseEnter: props.onFlicker,
        onMouseLeave: props.onFlicker,
        onFocus: props.onFlicker,
        onBlur: props.onFlicker,
    };
    if (props.href === undefined && props.submit) {
        return <button {...shared} type="submit" disabled={props.disabled}>{props.children}</button>;
    }
    return props.href !== undefined ? (
        <a {...shared} href={props.href} target="_blank" rel="noopener noreferrer" onClick={props.onClick}>
            {props.children}
        </a>
    ) : (
        <button {...shared} ref={props.buttonRef} type="button" aria-expanded={props.expanded}
                aria-controls="glass-nav-mobile" onClick={props.onClick}>
            {props.children}
        </button>
    );
}

export function BookAction(props: BookLinkProps | { submit: true; label: string; disabled: boolean }) {
    const submit = 'submit' in props;
    const word = submit ? props.label.toUpperCase() : 'BOOK A CALL';
    const { current, flickering, startFlicker } = useWaveFlicker(word);
    const hidden = useIntro(submit ? 'skip' : props.intro ?? 'skip', submit ? 0 : props.introDelay ?? 0, startFlicker);

    return (
        <NavAction {...props} label={word} flickering={flickering} hidden={hidden}
                   onFlicker={submit && props.disabled ? undefined : startFlicker}>
            <WaveLabel word={word} current={current} />
            <svg
                aria-hidden="true"
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
            >
                <path d="M3.5 12.5 12.5 3.5M6 3.5h6.5V10" />
            </svg>
        </NavAction>
    );
}
