'use client';

import Image from 'next/image';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { collaborators, type Collaborator } from '@/data/collaborators';
import railLogos from '@/data/railLogos.json';
import CollaborationModal from '@/components/CollaborationModal';
import { loadCollaboration } from '@/lib/loadCollaboration';
import type { CollaborationData } from '@/components/CollaborationModal';
import { observeAnimationActivity } from '@/lib/observeAnimationActivity';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';

/********************************************************************
 * --------------------- COLLABORATION BRANDS --------------------- *
 ********************************************************************/

const railSources: Record<string, string> = railLogos;

export default function Collaborations() {
    const sectionRef = useRef<HTMLElement | null>(null);
    const railRef = useRef<HTMLDivElement | null>(null);
    const rowRef = useRef<HTMLUListElement | null>(null);
    const [ready, setReady] = useState(false);
    const [loadLogos, setLoadLogos] = useState(false);
    const [cloneCount, setCloneCount] = useState(5);
    const drawRowsRef = useRef<() => void>(() => {});
    useLayoutEffect(() => { drawRowsRef.current(); }, [cloneCount]);

    useEffect(() => {
        if (!sectionRef.current) return;
        const observer = new ResizeObserver(requestAnchorMeasurements);
        observer.observe(sectionRef.current);
        return () => observer.disconnect();
    }, []);

    // The rows begin stacked before measurement. Native per-image lazy
    // loading can fetch the whole strip in that initial layout. Give the
    // entire loop a head start from either direction, once per mount.
    useEffect(() => {
        const rail = railRef.current;
        if (!rail || loadLogos) return;
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) setLoadLogos(true);
        }, { rootMargin: '1800px 0px' });
        observer.observe(rail);
        return () => observer.disconnect();
    }, [loadLogos]);

    // Modal state
    const [selectedCollab, setSelectedCollab] = useState<Collaborator | null>(null);
    const [collabData, setCollabData] = useState<CollaborationData | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Only story-backed tiles open a modal (see Collaborator.storySlug). The md
    // is a local static file, so the fetch is effectively instant — the modal
    // opens when the data is ready, no loading overlay needed.
    const openModal = async (collab: Collaborator) => {
        if (!collab.storySlug) return;
        setSelectedCollab(collab);
        const data = await loadCollaboration(collab.storySlug);
        setCollabData(data);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedCollab(null);
        setCollabData(null);
    };

    // 60fps scrolling animation for BRANDS rail
    useEffect(() => {
        const rail = railRef.current;
        const row = rowRef.current;
        if (!rail || !row) return;

        let W = 0;
        let offset = 0;
        let velocity = 0;
        let raf: number | null = null;
        let last = performance.now();
        let paused = false;
        let keyboardTile: HTMLElement | null = null;
        let armed = false;
        let armTimer: number | null = null;
        let visible = false;
        let reduced = false;

        const DRIFT = 40;
        const WHEEL_GAIN = 1.2;
        const DAMPING = 0.9;
        const MIN_VEL = 2;
        const MAX_VEL = 600;
        // Hover must REST on the rail this long before it captures scrolling —
        // someone scrolling straight through the section must not get trapped.
        const ARM_DELAY_MS = 600;

        const compute = () => {
            W = row.scrollWidth;
            rail.style.height = `${row.getBoundingClientRect().height}px`;
            const vw = rail.clientWidth;
            setCloneCount(Math.max(3, Math.ceil(vw / (W || 1)) + 2));
            draw();
        };

        const ro = new ResizeObserver(compute);
        ro.observe(row);

        const wrap = (px: number) => (!W ? px : ((px % W) + W) % W);

        const tick = (now: number) => {
            raf = null;
            const dt = Math.max(0.001, (now - last) / 1000);
            last = now;

            if (!paused && !keyboardTile) offset += DRIFT * dt;

            offset += velocity * dt;
            const dampingPerSecond = Math.pow(DAMPING, dt * 60);
            velocity *= dampingPerSecond;
            if (Math.abs(velocity) < MIN_VEL) velocity = 0;

            draw();
            if (visible && !reduced && !keyboardTile && (!paused || velocity !== 0)) {
                raf = requestAnimationFrame(tick);
            }
        };

        const draw = () => {
            if (W > 0) {
                const rows = rail.querySelectorAll<HTMLElement>('.brands-row');
                const total = rows.length;
                const middle = Math.floor(total / 2);
                // Exchange the two identical rows while the original owns
                // keyboard focus. A signed offset also centers early tiles.
                if (keyboardTile) {
                    const tile = keyboardTile.parentElement!;
                    offset = tile.offsetLeft + (tile.offsetWidth - rail.clientWidth) / 2;
                }
                const o = keyboardTile ? offset : wrap(offset);
                for (let i = 0; i < total; i++) {
                    let slot = i;
                    if (keyboardTile && i === 0) slot = middle;
                    else if (keyboardTile && i === middle) slot = 0;
                    const baseX = (slot - middle) * W;
                    rows[i].style.transform = `translate3d(${baseX - o}px,0,0)`;
                }
            }
        };

        const schedule = () => {
            const active = visible && !reduced && !keyboardTile && (!paused || velocity !== 0);
            if (active && raf === null) {
                last = performance.now();
                raf = requestAnimationFrame(tick);
            } else if (!active && raf !== null) {
                cancelAnimationFrame(raf);
                raf = null;
            }
        };

        const onWheel = (e: WheelEvent) => {
            // Once ARMED (cursor rested on the rail for ARM_DELAY_MS), EVERY
            // wheel gesture — vertical included — drives the rail horizontally
            // and the page does not scroll until the cursor leaves. Before
            // arming, events fall through so a passer-by keeps scrolling.
            if (!armed) return;
            keyboardTile?.blur();
            e.preventDefault();
            e.stopPropagation();
            const raw = e.deltaY !== 0 ? e.deltaY : e.deltaX;
            const clamped = Math.max(-120, Math.min(120, raw));
            if (reduced) {
                // Direct user input remains usable without decorative inertia.
                offset += clamped * WHEEL_GAIN;
                draw();
                return;
            }
            velocity += clamped * WHEEL_GAIN;
            velocity = Math.max(-MAX_VEL, Math.min(MAX_VEL, velocity));
            schedule();
        };

        const armOnHover = () => {
            paused = true;
            schedule();
            armTimer = window.setTimeout(() => {
                armed = true;
                // Hard lock: Chrome delivers NON-cancelable wheel events during
                // aggressive gestures (preventDefault silently ignored), which
                // let a single native scroll step slip through. While this attr
                // is set, 00_ProgressLine's scroll handler snaps any scroll not
                // initiated by itself straight back — nothing can move the page.
                document.documentElement.setAttribute('data-rail-hijack', '');
            }, ARM_DELAY_MS);
        };

        const onEnter = () => {
            // Keyboard scrolling can move the rail under a stationary pointer.
            if (!keyboardTile) armOnHover();
        };

        const onLeave = () => {
            paused = false;
            if (armTimer) {
                clearTimeout(armTimer);
                armTimer = null;
            }
            armed = false;
            document.documentElement.removeAttribute('data-rail-hijack');
            schedule();
        };

        // A change of orientation can reflow the timeline above the rail
        // after the first viewport resize. Observe only while a tile owns focus.
        const revealTile = () => {
            if (!keyboardTile || !keyboardTile.matches(':focus-visible')) return;
            const bounds = keyboardTile.getBoundingClientRect();
            const edge = document.querySelector('.glass-nav')?.getBoundingClientRect().bottom ?? 0;
            if (bounds.top < edge || bounds.bottom > innerHeight) {
                keyboardTile.scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
            }
        };
        const pageResize = new ResizeObserver(revealTile);
        const onFocusIn = (event: FocusEvent) => {
            const tile = event.target;
            if (!(tile instanceof HTMLElement) || !tile.matches('.brand-link[role=button]')) return;
            keyboardTile = tile;
            velocity = 0;
            // A pending hover capture cannot own the page during keyboard traversal.
            onLeave();
            draw();
            pageResize.observe(document.body);
            revealTile();
        };
        const onFocusOut = () => {
            if (!keyboardTile) return;
            pageResize.disconnect();
            keyboardTile = null;
            draw();
            schedule();
        };

        // A narrow rail remains a tape, with direct horizontal touch browsing.
        // pan-y lets vertical gestures continue through the existing page controller.
        let touch: { id: number; x: number; y: number; offset: number; dragging: boolean } | null = null;
        let suppressClick = false;
        const onPointerDown = (e: PointerEvent) => {
            if (e.pointerType === 'mouse') return;
            onLeave();
            suppressClick = false;
            touch = { id: e.pointerId, x: e.clientX, y: e.clientY, offset, dragging: false };
            paused = true;
            velocity = 0;
            schedule();
        };
        const onPointerMove = (e: PointerEvent) => {
            if (keyboardTile && !armTimer && e.pointerType === 'mouse' && (e.movementX || e.movementY)) {
                armOnHover();
            }
            if (!touch || touch.id !== e.pointerId) return;
            const dx = e.clientX - touch.x;
            const dy = e.clientY - touch.y;
            if (!touch.dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
                touch.dragging = true;
                keyboardTile?.blur();
                suppressClick = true;
                rail.setPointerCapture(e.pointerId);
            }
            if (touch.dragging) {
                offset = touch.offset - dx;
                draw();
            }
        };
        const onPointerEnd = (e: PointerEvent) => {
            if (!touch || touch.id !== e.pointerId) return;
            touch = null;
            if (rail.hasPointerCapture(e.pointerId)) rail.releasePointerCapture(e.pointerId);
            onLeave();
        };
        const onClickCapture = (e: MouseEvent) => {
            if (!suppressClick || e.detail === 0) return;
            e.preventDefault();
            e.stopPropagation();
            suppressClick = false;
        };

        setReady(true);
        drawRowsRef.current = draw;
        compute();
        const stopActivity = observeAnimationActivity(rail, (active, reduce) => {
            visible = active;
            reduced = reduce;
            if (!active) onLeave();
            if (reduce || !active) velocity = 0;
            schedule();
        });

        rail.addEventListener('wheel', onWheel, { passive: false });
        rail.addEventListener('mouseenter', onEnter);
        rail.addEventListener('mouseleave', onLeave);
        rail.addEventListener('focusin', onFocusIn);
        rail.addEventListener('focusout', onFocusOut);
        rail.addEventListener('pointerdown', onPointerDown);
        rail.addEventListener('pointermove', onPointerMove);
        rail.addEventListener('pointerup', onPointerEnd);
        rail.addEventListener('pointercancel', onPointerEnd);
        rail.addEventListener('click', onClickCapture, true);
        window.addEventListener('resize', compute);
        window.addEventListener('resize', revealTile);

        return () => {
            stopActivity();
            if (raf) cancelAnimationFrame(raf);
            if (armTimer) clearTimeout(armTimer);
            document.documentElement.removeAttribute('data-rail-hijack');
            ro.disconnect();
            rail.removeEventListener('wheel', onWheel as EventListener);
            rail.removeEventListener('mouseenter', onEnter);
            rail.removeEventListener('mouseleave', onLeave);
            rail.removeEventListener('focusin', onFocusIn);
            rail.removeEventListener('focusout', onFocusOut);
            rail.removeEventListener('pointerdown', onPointerDown);
            rail.removeEventListener('pointermove', onPointerMove);
            rail.removeEventListener('pointerup', onPointerEnd);
            rail.removeEventListener('pointercancel', onPointerEnd);
            rail.removeEventListener('click', onClickCapture, true);
            window.removeEventListener('resize', compute);
            window.removeEventListener('resize', revealTile);
            pageResize.disconnect();
        };
    }, []);

    return (
        <>
            <section ref={sectionRef} aria-label="Collaborations" className="collab-section">
                {/* Top tape */}
                <Tape label="COLLABORATIONS & COMPANY EXPERIENCE" reverse={false} />

                {/* Brands Rail */}
                <div className="collab-content">
                    <div className="brands">
                        <div className="brands-rail" ref={railRef} onFocusCapture={() => setLoadLogos(true)}>
                            <ul ref={rowRef} className="brands-row">
                                {collaborators.map((c, idx) => (
                                    <BrandTile
                                        control={ready}
                                        key={`base-${c.name}-${idx}`}
                                        c={c}
                                        loadLogo={loadLogos}
                                        onClick={() => openModal(c)}
                                    />
                                ))}
                            </ul>

                            {Array.from({ length: cloneCount }).map((_, i) => (
                                <ul key={`clone-${i}`} className="brands-row" aria-hidden="true">
                                    {collaborators.map((c, idx) => (
                                        <BrandTile
                                            key={`clone-${i}-${c.name}-${idx}`}
                                            c={c}
                                            loadLogo={loadLogos}
                                            onClick={() => openModal(c)}
                                        />
                                    ))}
                                </ul>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom tape */}
                <Tape label="COLLABORATIONS & COMPANY EXPERIENCE" reverse />
            </section>

            {/* Modal */}
            <CollaborationModal
                data={collabData}
                isOpen={isModalOpen}
                onClose={closeModal}
                logo={selectedCollab?.logo}
                href={selectedCollab?.href}
                caption={selectedCollab?.caption}
            />

            <style jsx global>{`
                /* ============================================== */
                /* SECTION LAYOUT – no extra vertical padding */
                /* ============================================== */

                .collab-section {
                    position: relative;
                    padding: 0;
                }

                .collab-content {
                    position: relative;
                }

                /* ============================================== */
                /* TAPE SECTION */
                /* ============================================== */

                .tape {
                    overflow: hidden;
                    border-top: 1px solid #fff;
                    border-bottom: 1px solid #fff;
                    -webkit-mask-image: -webkit-linear-gradient(
                            to right,
                            rgba(0, 0, 0, 0) 0,
                            rgba(0, 0, 0, 1) clamp(16px, 3vw, 32px),
                            rgba(0, 0, 0, 1) calc(100% - clamp(16px, 3vw, 32px)),
                            rgba(0, 0, 0, 0) 100%
                    );
                    mask-image: linear-gradient(
                            to right,
                            rgba(0, 0, 0, 0) 0,
                            rgba(0, 0, 0, 1) clamp(16px, 3vw, 32px),
                            rgba(0, 0, 0, 1) calc(100% - clamp(16px, 3vw, 32px)),
                            rgba(0, 0, 0, 0) 100%
                    );
                }

                .tape-rail {
                    position: relative;
                    overflow: hidden;
                    width: 100%;
                    height: auto;
                }

                .tape-row {
                    position: absolute;
                    top: 0;
                    left: 0;
                    display: inline-flex;
                    gap: clamp(8px, 1.5vw, 12px);
                    white-space: nowrap;
                    will-change: transform;
                }

                .tape-block {
                    display: inline-flex;
                    align-items: center;
                    gap: clamp(8px, 1.5vw, 12px);
                    white-space: nowrap;
                    padding-block: clamp(1px, 0.2vw, 2px);
                    color: #fff;
                    font-family: 'Rajdhani', monospace;
                }

                .tape-chunk {
                    display: inline-flex;
                    align-items: center;
                    gap: clamp(8px, 1.5vw, 12px);
                    font-family: 'Rajdhani', monospace;
                }

                .tape-label {
                    font-family: 'Rajdhani', monospace;
                    font-size: clamp(9px, 1.8vw, 11px) !important;
                    letter-spacing: 0.18em;
                    text-transform: uppercase;
                }

                .tape-code {
                    font-family: 'Rajdhani', monospace;
                    font-size: clamp(8px, 1.6vw, 10px) !important;
                    letter-spacing: 0.12em;
                    text-transform: uppercase;
                }

                .tape-codeword {
                    display: inline-flex;
                    gap: 0;
                    letter-spacing: 0;
                }

                .tape-slot {
                    display: inline-block;
                    width: 1.1ch;
                    text-align: center;
                    line-height: 1;
                }

                .tape-slot[data-mode='digit'] {
                    font-variant-numeric: tabular-nums;
                    font-feature-settings: 'tnum' 1;
                }

                /* ============================================== */
                /* BRANDS SECTION */
                /* ============================================== */

                .brands {
                    position: relative;
                    -webkit-mask-image: -webkit-linear-gradient(
                            to right,
                            rgba(0, 0, 0, 0) 0,
                            rgba(0, 0, 0, 1) clamp(16px, 3vw, 24px),
                            rgba(0, 0, 0, 1) calc(100% - clamp(16px, 3vw, 24px)),
                            rgba(0, 0, 0, 0) 100%
                    );
                    mask-image: linear-gradient(
                            to right,
                            rgba(0, 0, 0, 0) 0,
                            rgba(0, 0, 0, 1) clamp(16px, 3vw, 24px),
                            rgba(0, 0, 0, 1) calc(100% - clamp(16px, 3vw, 24px)),
                            rgba(0, 0, 0, 0) 100%
                    );
                    overflow: clip;
                    user-select: none;
                }

                .brands-rail {
                    overflow: clip;
                    position: relative;
                    width: 100%;
                    height: auto;
                    touch-action: pan-y;
                }

                .brands-row {
                    position: absolute;
                    top: 0;
                    left: 0;
                    display: flex;
                    gap: 0;
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    will-change: transform;
                }

                /* ============================================== */
                /* BRAND TILES */
                /* ============================================== */

                .brand {
                    position: relative;
                    width: clamp(120px, 14vw, 230px);
                    aspect-ratio: 6 / 5;
                    display: grid;
                    place-items: center;
                    flex-shrink: 0;
                    transition: opacity var(--motion-dim) ease;
                    cursor: pointer;
                }

                .brand-link {
                    position: absolute;
                    inset: 0;
                    display: grid;
                    place-items: center;
                    text-decoration: none;
                    outline: none;
                    cursor: pointer;
                    z-index: 1;
                }

                /* Tiles WITHOUT a story: plain logo — no click affordance. The
                   hover caption still shows (it names the relationship), but the
                   corner "open" glyph is hidden and the cursor stays default. */
                .brand-link.no-story {
                    cursor: default;
                }
                .brand-link.no-story .brand-corner {
                    display: none;
                }

                .brand-link img {
                    opacity: 0.85;
                    transition: opacity 0.25s ease;
                }

                .brand-name {
                    font-size: clamp(calc(0.9 * var(--legacy-rem)), 1.6vw, calc(1.8 * var(--legacy-rem)));
                    font-weight: 700;
                    text-transform: none;
                    color: #fff;
                }

                .brands:hover .brand {
                    opacity: 0.5;
                }

                .brands:hover .brand:hover {
                    opacity: 1;
                }

                .brands:hover .brand:hover img {
                    opacity: 1;
                }

                .brand-card {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    background:
                            linear-gradient(
                                    180deg,
                                    rgba(255, 255, 255, 0.22) 0%,
                                    rgba(255, 255, 255, 0.1) 36%,
                                    rgba(255, 255, 255, 0.04) 70%,
                                    rgba(255, 255, 255, 0) 100%
                            ),
                            radial-gradient(
                                    120% 60% at 50% 100%,
                                    rgba(0, 0, 0, 0.16),
                                    rgba(0, 0, 0, 0) 60%
                            );
                    opacity: 0;
                    transition:
                            opacity 400ms var(--motion-detail),
                            border-color 400ms var(--motion-detail);
                    border-left: 1px solid rgba(255, 255, 255, 0.1);
                    border-right: 1px solid rgba(255, 255, 255, 0.1);
                    z-index: 2;
                }

                .brand:hover .brand-card {
                    opacity: 1;
                    border-color: rgba(255, 255, 255, 0.35);
                }

                .brand-corner {
                    position: absolute;
                    top: clamp(6px, 1.5vw, 10px);
                    right: clamp(8px, 2vw, 12px);
                    width: clamp(20px, 4vw, 28px);
                    height: clamp(20px, 4vw, 28px);
                    pointer-events: none;
                    opacity: 0;
                    transform: translate(-6px, 6px) scale(0.25);
                    transform-origin: bottom left;
                    transition:
                            opacity 0.28s ease-out,
                            transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
                    z-index: 3;
                }

                .brand-corner svg {
                    stroke: rgba(255, 255, 255, 0.92);
                }

                .brand-link:focus-visible .brand-corner,
                .brand:hover .brand-corner {
                    opacity: 1;
                    transform: translate(0, 0) scale(1);
                }

                .brand-caption {
                    position: absolute;
                    left: clamp(8px, 2vw, 12px);
                    bottom: clamp(6px, 1.5vw, 8px);
                    /* rem so it rides the fluid root (the raw-vw clamp pinned it at
                       14px across all desktop widths — oversized vs. the tile). */
                    font-size: clamp(9px, calc(0.75 * var(--legacy-rem)), 14px);
                    font-family: 'Rajdhani', monospace;
                    font-weight: 500;
                    letter-spacing: 0.12em;
                    color: rgba(255, 255, 255, 0.92);
                    text-shadow: 0 0 6px rgba(0, 0, 0, 0.35);
                    text-transform: uppercase;
                    opacity: 0;
                    transition: opacity var(--motion-control) ease;
                    z-index: 3;
                }

                .brand-link:focus-visible .brand-caption,
                .brand:hover .brand-caption {
                    opacity: 1;
                }

                /* ============================================== */
                /* RESPONSIVE */
                /* ============================================== */

                @media (max-width: 768px) {
                    .brand {
                        width: clamp(100px, 25vw, 150px);
                    }
                }

                @media (max-width: 640px) {
                    .brand {
                        width: clamp(90px, 30vw, 140px);
                    }
                }

                @media (hover: none), (pointer: coarse) {
                    .brands:hover .brand { opacity: 1; }
                    .brand-link:not(.no-story) .brand-card {
                        opacity: 1;
                        background: none;
                        border-color: transparent;
                    }
                    .brand-link:not(.no-story) .brand-corner {
                        opacity: .85;
                        transform: none;
                    }
                }

                .brands .brand:has(.brand-link:focus-visible),
                .brand-link:focus-visible img { opacity: 1; }

                .brand .brand-link:focus-visible .brand-card {
                    opacity: 1;
                    border-color: #FFD60A;
                    box-shadow: inset 0 -3px #FFD60A, inset 0 -8px 18px #ffd60a22;
                    transition: none;
                }
                .brand-link:focus-visible .brand-corner svg { stroke: #FFD60A; }

                @media (prefers-reduced-motion: reduce) {
                    .brand, .brand-card, .brand-caption, .brand-corner { transition: none; }
                    .tape-row,
                    .brands-row {
                        will-change: auto;
                    }
                    .brand-corner {
                        transform: none;
                    }
                    .brand:hover .brand-corner {
                        opacity: 1;
                    }
                }
            `}</style>
        </>
    );
}


/********************************************************************
 * -------------------------- BRAND TILE -------------------------- *
 ********************************************************************/

interface BrandTileProps {
    control?: boolean;
    loadLogo: boolean;
    c: Collaborator;
    onClick: () => void;
}

function BrandTile({ c, loadLogo, onClick, control: originalReady }: BrandTileProps) {
    // Story-backed tiles are interactive (open the modal); the rest are plain
    // logos — no pointer cursor, no corner "open" glyph, no click handler.
    const interactive = !!c.storySlug;
    const control = interactive && originalReady;

    const logo = c.logo && (railSources[c.logo] ?? c.logo);
    const content = !logo ? (
        <span className="brand-name">{c.name}</span>
    ) : loadLogo ? (
        <Image
            src={logo}
            alt={c.name}
            fill
            sizes="(max-width: 768px) 40vw, (max-width: 1200px) 25vw, 15vw"
            className="object-contain"
            loading="eager"
        />
    ) : (
        // Only the static reading view consumes this background URL.
        <span
            className="brand-placeholder"
            role="img"
            aria-label={c.name}
            style={{ '--brand-art': `url("${logo}")` } as React.CSSProperties}
        />
    );

    return (
        <li className="brand">
            <div
                className={`brand-link${interactive ? '' : ' no-story'}`}
                onClick={interactive ? e => {
                    if (control && e.detail === 0) e.currentTarget.focus();
                    onClick();
                } : undefined}
                role={control ? 'button' : undefined}
                aria-haspopup={control ? 'dialog' : undefined}
                tabIndex={control ? 0 : undefined}
                aria-label={control ? `Open ${c.name} collaboration story` : undefined}
                onKeyDown={
                    control
                        ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  if (!e.repeat) onClick();
                              }
                          }
                        : undefined
                }
            >
                {content}
                <span className="brand-card" aria-hidden="true">
                    <span className="brand-corner" aria-hidden="true">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            width="28"
                            height="28"
                            stroke="white"
                            fill="none"
                            strokeWidth="0.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M4 5 v14" />
                            <path d="M4 5 h3" />
                            <path d="M4 19 h3" />
                            <path d="M20 5 v14" />
                            <path d="M20 5 h-3" />
                            <path d="M20 19 h-3" />
                            <path d="M9 15 L15 9" />
                            <path d="M15 9 h-4" />
                            <path d="M15 9 v4" />
                        </svg>
                    </span>
                    <span className="brand-caption">{c.caption || 'PARTNERSHIP'}</span>
                </span>
            </div>
        </li>
    );
}


/********************************************************************
 * -------------------- TAPE with flicker code -------------------- *
 ********************************************************************/

// A stable component type: digit updates must not remount static decorations.
const Slashes = React.memo(function Slashes() {
    return <span className="tape-chunk" aria-hidden="true">{'/////////////////////////'}</span>;
});

function Tape({
                  label,
                  code = 'NRG1-SNP-TT',
                  reverse = false,
              }: {
    label: string;
    code?: string;
    reverse?: boolean;
}) {
    const railRef = useRef<HTMLDivElement | null>(null);
    const rowRef = useRef<HTMLDivElement | null>(null);
    const [cloneCount, setCloneCount] = useState(5);
    const drawRowsRef = useRef<() => void>(() => {});
    useLayoutEffect(() => { drawRowsRef.current(); }, [cloneCount]);

    const codeUp = code.toUpperCase();
    const len = codeUp.length;
    const [current, setCurrent] = useState(codeUp);
    const [mode, setMode] = useState<'word' | 'digit'>('word');

    // flicker effect for code
    useEffect(() => {
        const rail = railRef.current;
        if (!rail) return;

        let flickerId: number | null = null;
        let settleId: number | null = null;
        let active = false;
        let phase: 'wait' | 'flicker' = 'wait';
        let deadline = 0;

        const randInt = (min: number, max: number) =>
            Math.floor(Math.random() * (max - min + 1)) + min;
        const randMs = (a: number, b: number) => randInt(a * 1000, b * 1000);
        const rand01 = () => (Math.random() < 0.5 ? '0' : '1');

        const WAIT_MIN_S = 4,
            WAIT_MAX_S = 8;
        const FLICKER_MIN_S = 0.5,
            FLICKER_MAX_S = 1.5;
        const FLICKER_INTERVAL_MS = 10;

        let remaining = randMs(WAIT_MIN_S, WAIT_MAX_S);
        const doFlick = () => {
            let s = '';
            for (let i = 0; i < len; i++) s += rand01();
            setCurrent(s);
        };
        const resume = () => {
            if (phase === 'flicker') {
                flickerId = window.setInterval(doFlick, FLICKER_INTERVAL_MS);
            }
            deadline = performance.now() + remaining;
            settleId = window.setTimeout(advance, remaining);
        };
        const advance = () => {
            settleId = null;
            if (flickerId !== null) clearInterval(flickerId);
            flickerId = null;
            if (phase === 'wait') {
                phase = 'flicker';
                setMode('digit');
                doFlick();
                remaining = randMs(FLICKER_MIN_S, FLICKER_MAX_S);
            } else {
                phase = 'wait';
                setCurrent(codeUp);
                setMode('word');
                remaining = randMs(WAIT_MIN_S, WAIT_MAX_S);
            }
            resume();
        };
        const pause = () => {
            if (settleId !== null) {
                remaining = Math.max(0, deadline - performance.now());
                clearTimeout(settleId);
            }
            if (flickerId !== null) clearInterval(flickerId);
            settleId = flickerId = null;
        };
        const stopActivity = observeAnimationActivity(rail, (visible, reduced) => {
            const next = visible && !reduced;
            if (active && !next) pause();
            if (reduced && phase === 'flicker') {
                phase = 'wait';
                remaining = randMs(WAIT_MIN_S, WAIT_MAX_S);
                setCurrent(codeUp);
                setMode('word');
            }
            if (!active && next) resume();
            active = next;
        });

        return () => {
            stopActivity();
            pause();
        };
    }, [codeUp, len]);

    // marquee scroll for tape rows
    useEffect(() => {
        const rail = railRef.current;
        const row = rowRef.current;
        if (!rail || !row) return;

        let W = 0;
        let offset = 0;
        let raf: number | null = null;
        let last = performance.now();
        let paused = false;
        let visible = false;
        let reduced = false;

        const DRIFT = 15;
        const dir = reverse ? -1 : 1;

        const compute = () => {
            W = row.scrollWidth;
            const h = row.getBoundingClientRect().height;
            rail.style.height = `${h}px`;
            const vw = rail.clientWidth;
            setCloneCount(Math.max(3, Math.ceil(vw / (W || 1)) + 2));
            draw();
        };

        const ro = new ResizeObserver(() => compute());
        ro.observe(row);

        const wrap = (px: number) => (!W ? px : ((px % W) + W) % W);

        const tick = (now: number) => {
            raf = null;
            const dt = Math.max(0.001, (now - last) / 1000);
            last = now;

            offset += dir * DRIFT * dt;
            draw();
            raf = requestAnimationFrame(tick);
        };

        const draw = () => {
            if (W > 0) {
                const rows = rail.querySelectorAll<HTMLElement>('.tape-row');
                const total = rows.length;
                const o = wrap(offset);
                for (let i = 0; i < total; i++) {
                    const baseX = (i - Math.floor(total / 2)) * W;
                    rows[i].style.transform = `translate3d(${baseX - o}px,0,0)`;
                }
            }
        };

        const schedule = () => {
            const active = visible && !reduced && !paused;
            if (active && raf === null) {
                last = performance.now();
                raf = requestAnimationFrame(tick);
            } else if (!active && raf !== null) {
                cancelAnimationFrame(raf);
                raf = null;
            }
        };

        const onEnter = () => {
            paused = true;
            schedule();
        };
        const onLeave = () => {
            paused = false;
            schedule();
        };

        drawRowsRef.current = draw;
        compute();
        const stopActivity = observeAnimationActivity(rail, (active, reduce) => {
            visible = active;
            reduced = reduce;
            schedule();
        });

        rail.addEventListener('mouseenter', onEnter);
        rail.addEventListener('mouseleave', onLeave);
        window.addEventListener('resize', compute);

        return () => {
            stopActivity();
            if (raf) cancelAnimationFrame(raf);
            ro.disconnect();
            rail.removeEventListener('mouseenter', onEnter);
            rail.removeEventListener('mouseleave', onLeave);
            window.removeEventListener('resize', compute);
        };
    }, [reverse]);

    const Block = (i: number) => (
        <div className="tape-block" key={i}>
            <Slashes />
            <span className="tape-code tape-codeword" aria-hidden="true">
                {current.split('').map((ch, idx) => (
                    <span
                        className="tape-slot"
                        data-mode={mode === 'digit' ? 'digit' : 'word'}
                        key={idx}
                    >
                        {ch}
                    </span>
                ))}
            </span>
            <Slashes />
            <span className="tape-label">{label}</span>
        </div>
    );

    const BLOCKS_PER_ROW = 8;
    const blocks = Array.from({ length: BLOCKS_PER_ROW }, (_, i) => Block(i));

    return (
        <div className="tape">
            <div className="tape-rail" ref={railRef}>
                <div className="tape-row" ref={rowRef}>
                    {blocks}
                </div>
                {Array.from({ length: cloneCount }).map((_, i) => (
                    <div className="tape-row" aria-hidden="true" key={`clone-${i}`}>
                        {blocks}
                    </div>
                ))}
            </div>
        </div>
    );
}
