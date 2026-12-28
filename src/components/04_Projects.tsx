'use client';

import React from 'react';
import { LineAnchor } from '@/components/00_LineAnchor';
import ProjectModal from '@/components/ProjectModal';
import { PROJECTS, HOMEPAGE_PROJECTS, HOMEPAGE_PROJECT_COPY, type ProjectItem } from '@/data/projects';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';

export default function Projects() {
    const sectionRef = React.useRef<HTMLElement | null>(null);
    // Clicking a card opens its detail modal (the "project story"), replacing the old
    // image-zoom lightbox. The modal opens on whichever image the card was showing.
    const [modalProject, setModalProject] = React.useState<ProjectItem | null>(null);
    const [modalStartIndex, setModalStartIndex] = React.useState(0);
    const [currentImageIndex, setCurrentImageIndex] = React.useState<Record<string, number>>(
        PROJECTS.reduce((acc, p) => ({ ...acc, [p.id]: 0 }), {})
    );

    React.useEffect(() => {
        if (!sectionRef.current) return;
        const observer = new ResizeObserver(requestAnchorMeasurements);
        observer.observe(sectionRef.current);
        return () => observer.disconnect();
    }, []);

    React.useEffect(() => {
        const root = sectionRef.current;
        if (!root) return;
        const cards = Array.from(root.querySelectorAll<HTMLElement>('.proj-card'));
        const io = new IntersectionObserver(
            (entries) => entries.forEach((en) => en.isIntersecting && en.target.classList.add('in-view')),
            { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }
        );
        cards.forEach((c) => io.observe(c));
        return () => io.disconnect();
    }, []);

    const openModal = (project: ProjectItem, startIndex: number) => {
        setModalStartIndex(startIndex);
        setModalProject(project);
    };

    const handlePrevImage = (projectId: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const project = PROJECTS.find((p) => p.id === projectId);
        if (!project) return;
        setCurrentImageIndex((prev) => {
            const current = prev[projectId] || 0;
            const newIndex = current === 0 ? project.images.length - 1 : current - 1;
            return { ...prev, [projectId]: newIndex };
        });
    };

    const handleNextImage = (projectId: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const project = PROJECTS.find((p) => p.id === projectId);
        if (!project) return;
        setCurrentImageIndex((prev) => {
            const current = prev[projectId] || 0;
            const newIndex = current === project.images.length - 1 ? 0 : current + 1;
            return { ...prev, [projectId]: newIndex };
        });
    };

    return (
        <section ref={sectionRef} className="projects">
            {/* Top anchor */}
            <LineAnchor id="projects-top" position="left" space="composition" rail="content" className="r-anchor-projects-top" />

            <div className="grid r-content">
                {HOMEPAGE_PROJECTS.map((p, i) => {
                    const copy = HOMEPAGE_PROJECT_COPY[p.id];
                    const openerId = `featured-${p.id}`;
                    const currentImg = currentImageIndex[p.id] || 0;
                    const showArrows = p.images.length > 1;

                    return (
                        <article key={p.id} className="proj-card">
                            <div className="caption">
                                <span className="index">[{String(i + 1).padStart(2, '0')}]</span>
                                <span className="dot" />
                                {typeof p.year === 'number' && <span className="year">{p.year}</span>}
                            </div>

                            <h3 className="p-title">
                                <label htmlFor={openerId}>{copy?.title ?? p.title}</label>
                            </h3>

                            <div className="visual-container">
                                {/* Main clickable image area — opens the project detail modal.
                                    Images are stacked and cross-faded (opacity) so switching
                                    carousel images is a soft dissolve, not a hard cut. */}
                                <button
                                    type="button"
                                    id={openerId}
                                    className="image-clickable-area"
                                    onClick={(event) => {
                                        event.currentTarget.focus({ preventScroll: true });
                                        openModal(p, currentImg);
                                    }}
                                    aria-label={`Open ${p.title} details`}
                                >
                                    {p.images.map((src, idx) => (
                                        <img
                                            key={src}
                                            src={src}
                                            alt={`${p.title} - Image ${idx + 1}`}
                                            className={idx === currentImg ? 'active' : ''}
                                            loading="lazy"
                                            decoding="async"
                                            aria-hidden={idx === currentImg ? undefined : true}
                                        />
                                    ))}
                                </button>

                                {/* Arrow navigation overlay */}
                                {showArrows && (
                                    <>
                                        <button
                                            type="button"
                                            className="nav-arrow nav-prev"
                                            onClick={(e) => handlePrevImage(p.id, e)}
                                            aria-label="Previous image"
                                        >
                                            <svg width="20" height="160" viewBox="0 0 20 160" fill="none" preserveAspectRatio="none">
                                                <path
                                                    d="M15 16L5 80L15 144"
                                                    stroke="currentColor"
                                                    strokeLinecap="square"
                                                    strokeLinejoin="miter"
                                                    vectorEffect="non-scaling-stroke"
                                                />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            className="nav-arrow nav-next"
                                            onClick={(e) => handleNextImage(p.id, e)}
                                            aria-label="Next image"
                                        >
                                            <svg width="20" height="160" viewBox="0 0 20 160" fill="none" preserveAspectRatio="none">
                                                <path
                                                    d="M5 16L15 80L5 144"
                                                    stroke="currentColor"
                                                    strokeLinecap="square"
                                                    strokeLinejoin="miter"
                                                    vectorEffect="non-scaling-stroke"
                                                />
                                            </svg>
                                        </button>

                                        {/* Dots indicator */}
                                        <div className="image-dots">
                                            {p.images.map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    className={`dot-indicator ${idx === currentImg ? 'active' : ''}`}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setCurrentImageIndex((prev) => ({
                                                            ...prev,
                                                            [p.id]: idx,
                                                        }));
                                                    }}
                                                    aria-label={`View image ${idx + 1} of ${p.images.length}`}
                                                >
                                                    <div className="dot-inner" />
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            <p className="blurb">{copy?.caption ?? p.blurb}</p>

                            {p.tags && p.tags.length > 0 && (
                                <div className="tags">
                                    {p.tags.map((t) => (
                                        <span key={t} className={`tag${t === 'world-class' ? ' gold' : ''}`}>#{t}</span>
                                    ))}
                                </div>
                            )}
                        </article>
                    );
                })}

                {/* Archive gateway: same outer tile, shared top bar and 5×5 media.
                    One lazy collage request replaces 25 original images. */}
                <a className="proj-card archive-card" href="/projects" aria-labelledby="project-archive-title">
                    <div className="archive-surface">
                        <img
                            className="archive-mosaic"
                            src="/images/projects/archive/mosaic-5x5-800.webp"
                            srcSet="/images/projects/archive/mosaic-5x5-800.webp 800w, /images/projects/archive/mosaic-5x5-1600.webp 1600w"
                            sizes="(max-width: 959px) 100vw, (max-width: 2559px) 50vw, 1120px"
                            width={1600}
                            height={1600}
                            alt=""
                            loading="lazy"
                            decoding="async"
                        />
                        <div className="archive-topbar">[04] · 2016–2026</div>
                        <div className="archive-copy">
                            <h3 className="archive-heading" id="project-archive-title">ALL PROJECTS</h3>
                            <div className="archive-navigation">
                                <span className="archive-invitation">VIEW PROJECT ARCHIVE</span>
                                <span className="archive-corner" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round">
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
                            </div>
                        </div>
                    </div>
                </a>
            </div>

            {/* Bottom anchor */}
            <LineAnchor id="projects-bottom" position="left" space="composition" rail="content" className="r-anchor-projects-bottom" />

            {/* Project detail modal (story-style, same family as the timeline/collab modals) */}
            <ProjectModal
                data={modalProject}
                isOpen={modalProject !== null}
                onClose={() => setModalProject(null)}
                startIndex={modalStartIndex}
            />

            <style jsx>{`
.projects { padding: 0 0 var(--r-space-24); position: relative; background: transparent; width: 100%; }
/* Fit one or two columns using the actual content width. The half-width floor
   caps auto-fit at two tracks; 18.75rem keeps each card at least 300px at base size. */
.grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,max(18.75rem,calc((100% - var(--r-grid-gap)) / 2))),1fr)); gap: var(--r-grid-gap); position: relative; isolation: isolate; overflow: visible; }
/* A square spacer spans the five content rows. Intrinsic text/control minima
   can grow the tile beyond it instead of overflowing a forced aspect-ratio. */
.proj-card { --card-pad: clamp(.625rem,3cqi,1.75rem); min-width: 0; container-type: inline-size; position: relative; display: grid; grid-template-columns: minmax(0,1fr); grid-template-rows: auto auto auto minmax(0,1fr) auto; border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.03); transition: var(--motion-card); opacity: 0; transform-origin: center; transform: translateZ(0) scale(1); will-change: transform,box-shadow; z-index: 0; }
.proj-card::before { content: ''; grid-area: 1 / 1 / 6 / 2; align-self: start; width: 100%; height: 0; padding-top: 100%; pointer-events: none; }
.caption { grid-area: 1 / 1; }
.p-title { grid-area: 2 / 1; position: relative; }
.p-title label::after { content: ""; position: absolute; inset: 0; cursor: pointer; }
.visual-container { grid-area: 3 / 1; }
.blurb { grid-area: 4 / 1; }
.tags { grid-area: 5 / 1; }
.proj-card.in-view { opacity: 1; }
.proj-card:hover { transform: scale(1.03); border-color: rgba(255,255,255,.28); background: rgba(255,255,255,.05); z-index: 50; }
.proj-card::after { content: ''; position: absolute; inset: 0; pointer-events: none; box-shadow: 0 0 0 1px #ffffff14,0 0 calc(36px * var(--r-detail-growth)) #ffffff1f; opacity: 0; transition: opacity var(--motion-lift); }
.proj-card:hover::after { opacity: 1; }
.caption { display: flex; flex: none; align-items: center; gap: var(--r-space-3); padding: calc(var(--card-pad) * .5) var(--card-pad); border-bottom: 1px solid #ffffff14; }
.index,.year { font: 600 clamp(.75rem,calc(.625rem + .5cqi),1rem)/1.2 'Rajdhani',monospace; letter-spacing: .13em; color: #ffffff99; text-transform: uppercase; font-variant-numeric: tabular-nums; }
.dot { width: calc(3px * var(--r-detail-growth)); height: calc(3px * var(--r-detail-growth)); flex-shrink: 0; border-radius: 999px; background: #ffffff40; }
.p-title { flex: none; font: 700 clamp(1.25rem,calc(1rem + 1.7cqi),2.25rem)/1.08 'Rajdhani',monospace; color: #fff; margin: 0; padding: calc(var(--card-pad) * .7) var(--card-pad); letter-spacing: .01em; text-wrap: balance; }
.visual-container { position: relative; width: 100%; aspect-ratio: 16 / 9; align-self: start; min-height: 0; overflow: hidden; background: #000; }
.image-clickable-area { border: 0; padding: 0; background: transparent; position: absolute; inset: 0; cursor: pointer; z-index: 1; }
.image-clickable-area:focus-visible { outline: none; box-shadow: inset 0 0 0 2px #ffffffd9; }
.image-clickable-area img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transition: opacity var(--motion-dissolve); }
.image-clickable-area img.active { opacity: 1; }
.nav-arrow { position: absolute; top: 0; bottom: 0; width: max(var(--r-control-min),70px); display: flex; align-items: center; justify-content: center; background: transparent; border: none; color: #ffffff80; cursor: pointer; transition: all var(--motion-control) var(--motion-detail); opacity: 0; z-index: 10; }
.nav-prev { left: 0; justify-content: flex-start; padding-left: var(--r-space-4); }
.nav-next { right: 0; justify-content: flex-end; padding-right: var(--r-space-4); }
.visual-container:hover .nav-arrow,.visual-container:has(:focus-visible) .nav-arrow { opacity: 1; }
.nav-arrow:hover,.nav-arrow:focus-visible { color: #fffffff2; outline: none; }
.nav-arrow:active { transform: scale(.96); }
.nav-arrow svg { width: calc(20px * var(--r-detail-growth)); height: min(60%,calc(160px * var(--r-detail-growth))); stroke-width: 1.5px; transition: all var(--motion-control) var(--motion-detail); }
.nav-arrow:hover svg { stroke-width: 2px; transform: scale(1.05); }
.nav-prev:hover svg { transform: translateX(-3px) scale(1.05); }
.nav-next:hover svg { transform: translateX(3px) scale(1.05); }
.image-dots { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); display: flex; gap: 6px; z-index: 10; opacity: 0; transition: opacity var(--motion-control) ease; }
.visual-container:hover .image-dots,.visual-container:has(:focus-visible) .image-dots { opacity: 1; }
.dot-indicator { display: grid; place-items: center; width: var(--r-control-min); height: var(--r-control-min); padding: 0; background: transparent; border: none; cursor: pointer; transition: transform var(--motion-control) ease; }
.dot-indicator:hover,.dot-indicator:focus-visible { transform: translateY(-2px); outline: none; }
.dot-inner { width: calc(10px * var(--r-detail-growth)); height: calc(10px * var(--r-detail-growth)); background: #ffffff33; border: 2px solid #ffffff66; border-radius: 50%; transition: all var(--motion-control) ease; pointer-events: none; }
.dot-indicator.active .dot-inner { background: #ffffffe6; border-color: #ffffffe6; box-shadow: 0 0 calc(12px * var(--r-detail-growth)) #ffffff80; transform: scale(1.2); }
.dot-indicator:hover .dot-inner,.dot-indicator:focus-visible .dot-inner { background: #ffffff66; border-color: #ffffff99; }
.blurb { flex: none; min-height: calc(2.8em + var(--card-pad)); padding: var(--card-pad) var(--card-pad) 0; font: 400 clamp(1rem,calc(.875rem + .7cqi),1.5rem)/1.4 'Rajdhani',monospace; color: #ffffffd6; margin: 0; max-width: var(--r-reading-max); }
.tags { display: flex; flex: none; flex-wrap: wrap; gap: calc(var(--card-pad) * .5); padding: var(--card-pad); }
.tag { padding: calc(var(--card-pad) * .25) calc(var(--card-pad) * .5); background: transparent; border: 1px solid #ffffff1a; font: 400 clamp(.75rem,calc(.625rem + .5cqi),1rem)/1.2 'Rajdhani',monospace; color: #ffffff99; letter-spacing: .06em; text-transform: lowercase; overflow-wrap: anywhere; transition: color .3s ease,border-color .3s ease; }
.tag.gold { color: #f59e0b; border-color: #ffd60a44; }
.tag:hover { color: #ffffffcc; border-color: #ffffff4d; }
.archive-card { text-decoration: none; }
.archive-card:focus-visible { outline: 1px solid #ffffffe6; outline-offset: 4px; transform: scale(1.03); border-color: #ffffff47; z-index: 50; }
.archive-card:focus-visible::after { opacity: 1; }
.archive-surface {
    --archive-label-size: clamp(.75rem,calc(.625rem + .5cqi),1rem);
    --archive-top-height: calc(var(--card-pad) + 1.2 * var(--archive-label-size) + 1px);
    min-height: 0;
    grid-area: 1 / 1 / 6 / 2; position: relative; min-width: 0; overflow: hidden; background: #000;
}
.archive-surface::after { content: ''; position: absolute; inset: var(--archive-top-height) 0 0; pointer-events: none; background: linear-gradient(180deg,rgba(0,0,0,.12),rgba(0,0,0,.14) 40%,rgba(0,0,0,.84) 100%); }
.archive-mosaic { position: absolute; inset: var(--archive-top-height) 0 0; display: block; width: 100%; height: calc(100% - var(--archive-top-height)); object-fit: cover; transition: transform .45s cubic-bezier(.16,1,.3,1); }
.archive-topbar { position: absolute; inset: 0 0 auto; z-index: 2; padding: calc(var(--card-pad) * .5) var(--card-pad); border-bottom: 1px solid #ffffff14; background: #111; font: 600 var(--archive-label-size)/1.2 'Rajdhani',monospace; letter-spacing: .13em; color: #ffffff99; font-variant-numeric: tabular-nums; }
.archive-copy { position: absolute; left: var(--card-pad); right: var(--card-pad); bottom: var(--card-pad); z-index: 1; }
.archive-heading { margin: 0; font: 700 min(clamp(1.5rem,7.2cqi,3.75rem),calc((100cqi - 2 * var(--card-pad)) * .16))/1 'Rajdhani',monospace; white-space: nowrap; letter-spacing: .01em; color: #fff; text-shadow: 0 2px 12px #00000066; }
.archive-navigation { display: flex; align-items: center; gap: calc(var(--card-pad) * .5); margin-top: clamp(8px,2cqi,16px); min-height: 28px; }
.archive-invitation { font: 600 var(--archive-label-size)/1.2 'Rajdhani',monospace; letter-spacing: .08em; color: #FEF3C7; background: linear-gradient(135deg,#FEF3C7 0%,#FDE047 50%,#FFD60A 100%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
/* Collaboration-tab open glyph and its established lower-left hover entrance. */
.archive-corner { display: inline-block; flex: none; width: clamp(20px,4vw,28px); height: clamp(20px,4vw,28px); pointer-events: none; opacity: 0; transform: translate(-6px,6px) scale(.25); transform-origin: bottom left; transition: opacity .28s ease-out,transform .45s cubic-bezier(.2,.8,.2,1); }
.archive-corner svg { width: 100%; height: 100%; stroke: rgba(255,255,255,.92); }
.archive-card:hover .archive-corner,.archive-card:focus-visible .archive-corner { opacity: 1; transform: translate(0,0) scale(1); }
.archive-card:hover .archive-mosaic,.archive-card:focus-visible .archive-mosaic { transform: scale(1.025); }
/* Fixed 16:9 media leaves a smaller text budget inside narrow square tiles. */
@container (max-width:400px) {
    .caption,.p-title,.blurb,.tags { --card-pad: clamp(.28125rem,calc(4.5cqi - .42rem),.625rem); }
    .index,.year,.tag { font-size: clamp(.625rem,3.8cqi,.75rem); }
    .p-title { font-size: clamp(1.125rem,6.6cqi,1.5rem); }
    .blurb { min-height: 0; font-size: .875rem; line-height: 1.25; }
}
@media(max-width:959px) { .nav-arrow { opacity: 1; width: 60px; } .image-dots { opacity: 1; } }
@media(max-width:639px) { .proj-card:active { transform: scale(.98); } }
@media(prefers-reduced-motion:reduce) { * { transition: none!important; animation: none!important; } }
@media(prefers-reduced-motion:reduce) { .archive-corner { transform: none; } }
            `}</style>
        </section>
    );
}
