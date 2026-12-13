'use client';

import React from 'react';
import Link from 'next/link';
import ProjectModal from '@/components/ProjectModal';
import { PROJECT_MATRIX_PROJECTS, type ProjectMatrixItem } from '@/data/projects';

const years = PROJECT_MATRIX_PROJECTS.map((project) => project.year).filter((year): year is number => typeof year === 'number');
const YEAR_MIN = Math.min(...years);
const YEAR_MAX = Math.max(...years);

type MatrixCardProps = {
    index: number;
    project: ProjectMatrixItem;
    imageIndex: number;
    onActivate: (project: ProjectMatrixItem, imageIndex: number) => void;
    onCycleStart: (projectId: string) => void;
    onCycleStop: () => void;
};

function ProjectMatrixCard({ index, project, imageIndex, onActivate, onCycleStart, onCycleStop }: MatrixCardProps) {
    const visibleTags = project.size === 1 ? project.tags?.slice(0, 1) : project.tags;
    const entryDelay = Math.min(index * 45, 420);

    return (
        <button
            type="button"
            className={`pm-card pm-card--${project.size}`}
            style={{ transitionDelay: `0ms, 0ms, 0ms, 0ms, ${entryDelay}ms` }}
            onClick={() => onActivate(project, imageIndex)}
            onPointerEnter={() => onCycleStart(project.id)}
            onPointerLeave={onCycleStop}
            onFocus={() => onCycleStart(project.id)}
            onBlur={onCycleStop}
            aria-label={`Open ${project.title} project details`}
        >
            <span className="pm-card-meta">
                <span>[{String(index + 1).padStart(2, '0')}]</span>
                <span className="pm-card-dot" aria-hidden="true" />
                {typeof project.year === 'number' && <span>{project.year}</span>}
            </span>

            <span className="pm-card-title">{project.title}</span>

            <span className="pm-card-media" aria-hidden="true">
                {project.images.map((src, imagePosition) => (
                    <img
                        key={`${src}-${imagePosition}`}
                        src={src}
                        alt=""
                        className={imagePosition === imageIndex ? 'active' : ''}
                        loading="lazy"
                        decoding="async"
                    />
                ))}
                {project.images.length > 1 && project.size > 1 && (
                    <span className="pm-card-image-dots">
                        {project.images.map((_, dotIndex) => (
                            <span key={dotIndex} className={dotIndex === imageIndex ? 'active' : ''} />
                        ))}
                    </span>
                )}
            </span>

            {project.size === 3 && <span className="pm-card-blurb">{project.blurb}</span>}

            {visibleTags && visibleTags.length > 0 && (
                <span className="pm-card-tags">
                    {visibleTags.map((tag) => (
                        <span key={tag} className={tag === 'world-class' ? 'gold' : undefined}>#{tag}</span>
                    ))}
                </span>
            )}

            <span className="pm-card-corner" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="none" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 5v14M4 5h3M4 19h3M20 5v14M20 5h-3M20 19h-3M9 15l6-6M15 9h-4M15 9v4" />
                </svg>
            </span>
        </button>
    );
}

export default function ProjectsMatrix() {
    const matrixRef = React.useRef<HTMLDivElement>(null);
    const [modalProject, setModalProject] = React.useState<ProjectMatrixItem | null>(null);
    const [modalStartIndex, setModalStartIndex] = React.useState(0);
    const [cyclingProjectId, setCyclingProjectId] = React.useState<string | null>(null);
    const [imageIndexes, setImageIndexes] = React.useState<Record<string, number>>({});

    React.useEffect(() => {
        const matrix = matrixRef.current;
        if (!matrix) return;
        const cards = Array.from(matrix.querySelectorAll<HTMLElement>('.pm-card'));
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
        cards.forEach((card) => observer.observe(card));
        return () => observer.disconnect();
    }, []);

    React.useEffect(() => {
        if (!cyclingProjectId) return;
        const project = PROJECT_MATRIX_PROJECTS.find((candidate) => candidate.id === cyclingProjectId);
        if (!project || project.images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const interval = window.setInterval(() => {
            setImageIndexes((current) => ({
                ...current,
                [project.id]: ((current[project.id] ?? 0) + 1) % project.images.length,
            }));
        }, 1600);
        return () => window.clearInterval(interval);
    }, [cyclingProjectId]);

    const openProject = (project: ProjectMatrixItem, imageIndex: number) => {
        setModalStartIndex(imageIndex);
        setModalProject(project);
    };

    return (
        <main className="pm">
            <Link className="pm-back" href="/"><span aria-hidden="true">←</span> BACK HOME</Link>

            <header className="pm-head">
                <p className="pm-label">[01 — {String(PROJECT_MATRIX_PROJECTS.length).padStart(2, '0')}] PROJECT MATRIX</p>
                <h1 className="pm-title">ALL PROJECTS</h1>
                <p className="pm-sub">
                    {PROJECT_MATRIX_PROJECTS.length} ENTRIES <span className="pm-slash">/</span>
                    {YEAR_MIN} — {YEAR_MAX} <span className="pm-slash">/</span>
                    SELECT A WINDOW TO OPEN THE FULL STORY
                </p>
            </header>

            <div className="pm-matrix-shell">
                <div ref={matrixRef} className="pm-grid">
                    {PROJECT_MATRIX_PROJECTS.map((project, index) => (
                        <ProjectMatrixCard
                            key={project.id}
                            index={index}
                            project={project}
                            imageIndex={imageIndexes[project.id] ?? 0}
                            onActivate={openProject}
                            onCycleStart={setCyclingProjectId}
                            onCycleStop={() => setCyclingProjectId(null)}
                        />
                    ))}
                </div>
            </div>

            <p className="pm-note">{'// TEMPORARY MATRIX CONTENT — FINAL CASE STUDIES LAND IN THE CONTENT PASS'}</p>

            <ProjectModal
                data={modalProject}
                isOpen={modalProject !== null}
                onClose={() => setModalProject(null)}
                startIndex={modalStartIndex}
            />

            <style jsx global>{`
                .pm {
                    min-height: 100vh;
                    padding: clamp(calc(6 * var(--legacy-rem)), 14vh, calc(9 * var(--legacy-rem))) clamp(calc(1 * var(--legacy-rem)), 5vw, calc(6.25 * var(--legacy-rem))) clamp(calc(4 * var(--legacy-rem)), 10vh, calc(7 * var(--legacy-rem)));
                    background: #050505;
                }
                .pm-back {
                    display: inline-flex; align-items: center; gap: calc(0.5 * var(--legacy-rem));
                    font: 600 calc(0.6875 * var(--legacy-rem))/1 'Rajdhani', monospace;
                    letter-spacing: 0.16em; color: rgba(255,255,255,.5);
                    text-decoration: none; text-transform: uppercase;
                    transition: color .3s cubic-bezier(.16,1,.3,1);
                }
                .pm-back:hover, .pm-back:focus-visible { color: #fff; }
                .pm-head { margin: clamp(calc(2 * var(--legacy-rem)),6vh,calc(3.5 * var(--legacy-rem))) 0 clamp(calc(2.5 * var(--legacy-rem)),7vh,calc(4.5 * var(--legacy-rem))); }
                .pm-label, .pm-sub, .pm-note {
                    font: 600 calc(.6875 * var(--legacy-rem))/1.6 'Rajdhani', monospace;
                    letter-spacing: .16em; color: rgba(255,255,255,.5); text-transform: uppercase;
                }
                .pm-label { margin: 0 0 calc(1 * var(--legacy-rem)); letter-spacing: .2em; line-height: 1; }
                .pm-title {
                    margin: 0; font: 700 clamp(calc(3 * var(--legacy-rem)),calc(5.9 * var(--legacy-rem)),calc(7 * var(--legacy-rem)))/.95 'Rajdhani', monospace;
                    letter-spacing: .01em; color: #fff; text-transform: uppercase;
                }
                .pm-sub { margin: calc(1.25 * var(--legacy-rem)) 0 0; }
                .pm-slash { margin: 0 calc(.55 * var(--legacy-rem)); color: rgba(255,255,255,.25); }
                .pm-matrix-shell { container-type: inline-size; width: 100%; }
                .pm-grid {
                    display: grid;
                    grid-template-columns: repeat(8, minmax(0,1fr));
                    grid-auto-rows: calc((100cqw + 10px)/8 - 10px);
                    grid-auto-flow: dense;
                    gap: 10px;
                    width: 100%;
                }
                .pm-card {
                    position: relative; display: grid;
                    grid-template-rows: auto auto minmax(0,1fr) auto;
                    width: 100%; height: 100%; min-width: 0; min-height: 0; padding: 0;
                    overflow: hidden; border: 1px solid rgba(255,255,255,.12); border-radius: 0;
                    background: rgba(255,255,255,.03); color: inherit; text-align: left; cursor: pointer;
                    opacity: 0; transform: translateZ(0) scale(1); transform-origin: center;
                    transition: transform 140ms cubic-bezier(.22,1,.36,1), box-shadow 140ms ease,
                        border-color 120ms ease, background 120ms ease, opacity 250ms ease;
                    will-change: transform, box-shadow; isolation: isolate; z-index: 0;
                }
                .pm-card--1 { grid-column: span 1; grid-row: span 1; }
                .pm-card--2 { grid-column: span 2; grid-row: span 2; }
                .pm-card--3 {
                    grid-column: span 3; grid-row: span 3;
                    grid-template-rows: auto auto minmax(0,1fr) auto auto;
                }
                .pm-card.in-view { opacity: 1; }
                .pm-card:hover, .pm-card:focus-visible {
                    transform: scale(1.03); border-color: rgba(255,255,255,.28);
                    background: rgba(255,255,255,.05); z-index: 50;
                }
                .pm-card:focus-visible { outline: 1px solid rgba(255,255,255,.9); outline-offset: -2px; }
                .pm-card::after {
                    content: ''; position: absolute; inset: 0; pointer-events: none;
                    box-shadow: 0 0 0 1px rgba(255,255,255,.08), 0 0 36px rgba(255,255,255,.12);
                    opacity: 0; transition: opacity 140ms ease; z-index: 4;
                }
                .pm-card:hover::after, .pm-card:focus-visible::after { opacity: 1; }
                .pm-card-meta {
                    display: flex; align-items: center; gap: clamp(5px,calc(.65 * var(--legacy-rem)),10px); min-width: 0;
                    padding: clamp(6px,calc(.625 * var(--legacy-rem)),10px) clamp(7px,calc(.875 * var(--legacy-rem)),14px);
                    border-bottom: 1px solid rgba(255,255,255,.08);
                    font: 600 clamp(8px,calc(.6875 * var(--legacy-rem)),11px)/1 'Rajdhani', monospace;
                    letter-spacing: .13em; color: rgba(255,255,255,.56); text-transform: uppercase;
                    font-variant-numeric: tabular-nums;
                }
                .pm-card-dot { flex: 0 0 auto; width: 3px; height: 3px; border-radius: 999px; background: rgba(255,255,255,.25); }
                .pm-card-title {
                    display: -webkit-box; min-width: 0;
                    margin: clamp(5px,calc(.625 * var(--legacy-rem)),10px) clamp(7px,calc(.875 * var(--legacy-rem)),14px) clamp(4px,calc(.5 * var(--legacy-rem)),8px);
                    overflow: hidden; font: 800 clamp(11px,calc(1.05 * var(--legacy-rem)),18px)/1.08 'Rajdhani', monospace;
                    letter-spacing: .01em; color: #fff; -webkit-box-orient: vertical;
                    -webkit-line-clamp: 2; text-wrap: balance;
                }
                .pm-card--2 .pm-card-title { font-size: clamp(14px,calc(1.2 * var(--legacy-rem)),20px); }
                .pm-card--3 .pm-card-title { margin-bottom: clamp(7px,calc(.65 * var(--legacy-rem)),11px); font-size: clamp(17px,calc(1.375 * var(--legacy-rem)),22px); }
                .pm-card-media {
                    position: relative; display: block; min-width: 0; min-height: 0; overflow: hidden;
                    border-top: 1px solid rgba(255,255,255,.05);
                    border-bottom: 1px solid rgba(255,255,255,.08); background: #000;
                }
                .pm-card-media img {
                    position: absolute; inset: 0; display: block; width: 100%; height: 100%;
                    object-fit: cover; opacity: 0; transform: scale(1);
                    transition: opacity .45s cubic-bezier(.16,1,.3,1), transform .45s cubic-bezier(.16,1,.3,1);
                }
                .pm-card-media img.active { opacity: 1; }
                .pm-card:hover .pm-card-media img, .pm-card:focus-visible .pm-card-media img { transform: scale(1.035); }
                .pm-card-image-dots {
                    position: absolute; left: 50%; bottom: clamp(7px,calc(.75 * var(--legacy-rem)),12px);
                    display: flex; gap: 6px; transform: translateX(-50%);
                    opacity: 0; transition: opacity .3s ease; z-index: 2;
                }
                .pm-card:hover .pm-card-image-dots, .pm-card:focus-visible .pm-card-image-dots { opacity: 1; }
                .pm-card-image-dots > span {
                    width: 8px; height: 8px; border: 2px solid rgba(255,255,255,.4);
                    border-radius: 50%; background: rgba(255,255,255,.2); transition: all .3s ease;
                }
                .pm-card-image-dots > span.active {
                    border-color: rgba(255,255,255,.9); background: rgba(255,255,255,.9);
                    box-shadow: 0 0 12px rgba(255,255,255,.5); transform: scale(1.2);
                }
                .pm-card-blurb {
                    display: -webkit-box; margin: 0;
                    padding: clamp(8px,calc(.75 * var(--legacy-rem)),12px) clamp(8px,calc(.875 * var(--legacy-rem)),14px) 0;
                    overflow: hidden; font: 400 clamp(11px,calc(.875 * var(--legacy-rem)),15px)/1.4 'Rajdhani', monospace;
                    color: rgba(255,255,255,.84); -webkit-box-orient: vertical; -webkit-line-clamp: 2;
                }
                .pm-card-tags {
                    display: flex; align-items: center; gap: clamp(5px,calc(.55 * var(--legacy-rem)),9px); min-width: 0;
                    padding: clamp(6px,calc(.625 * var(--legacy-rem)),10px) clamp(7px,calc(.875 * var(--legacy-rem)),14px) clamp(7px,calc(.75 * var(--legacy-rem)),12px);
                    overflow: hidden;
                }
                .pm-card-tags > span {
                    min-width: 0; padding: clamp(3px,calc(.35 * var(--legacy-rem)),5px) clamp(5px,calc(.55 * var(--legacy-rem)),9px);
                    overflow: hidden; border: 1px solid rgba(255,255,255,.1);
                    font: 400 clamp(8px,calc(.625 * var(--legacy-rem)),10px)/1 'Rajdhani', monospace;
                    letter-spacing: .06em; color: rgba(255,255,255,.5); text-overflow: ellipsis;
                    text-transform: lowercase; white-space: nowrap;
                }
                .pm-card-tags > span.gold { border-color: rgba(255,214,10,.35); color: #f59e0b; }
                .pm-card--1 .pm-card-tags { padding-top: 4px; padding-bottom: 5px; }
                .pm-card--1 .pm-card-tags > span { width: 100%; border: 0; padding: 0; color: rgba(255,255,255,.42); }
                .pm-card-corner {
                    position: absolute; top: clamp(6px,calc(.625 * var(--legacy-rem)),10px); right: clamp(6px,calc(.75 * var(--legacy-rem)),12px);
                    width: clamp(18px,calc(1.75 * var(--legacy-rem)),28px); height: clamp(18px,calc(1.75 * var(--legacy-rem)),28px);
                    pointer-events: none; opacity: 0; transform: translate(-4px,4px) scale(.92);
                    transition: opacity .28s ease-out, transform .45s cubic-bezier(.2,.8,.2,1); z-index: 3;
                }
                .pm-card-corner svg { width: 100%; height: 100%; stroke: rgba(255,255,255,.92); }
                .pm-card:hover .pm-card-corner, .pm-card:focus-visible .pm-card-corner {
                    opacity: 1; transform: translate(0,0) scale(1);
                }
                .pm-card--1 .pm-card-corner { display: none; }
                .pm-note { margin: calc(2.5 * var(--legacy-rem)) 0 0; color: rgba(255,255,255,.32); }

                @media (max-width: 1279px) {
                    .pm-grid { grid-template-columns: repeat(7, minmax(0,1fr)); grid-auto-rows: calc((100cqw + 8px)/7 - 8px); gap: 8px; }
                }
                @media (max-width: 1119px) {
                    .pm-grid { grid-template-columns: repeat(6, minmax(0,1fr)); grid-auto-rows: calc((100cqw + 8px)/6 - 8px); }
                }
                @media (max-width: 959px) {
                    .pm-grid { grid-template-columns: repeat(5, minmax(0,1fr)); grid-auto-rows: calc((100cqw + 8px)/5 - 8px); }
                }
                @media (max-width: 799px) {
                    .pm-grid { grid-template-columns: repeat(4, minmax(0,1fr)); grid-auto-rows: calc((100cqw + 8px)/4 - 8px); }
                }
                @media (max-width: 599px) {
                    .pm-grid { grid-template-columns: repeat(3, minmax(0,1fr)); grid-auto-rows: calc((100cqw + 8px)/3 - 8px); }
                    .pm-card--1 .pm-card-tags { display: none; }
                    .pm-card--1 .pm-card-meta { padding: 5px 6px; letter-spacing: .08em; }
                    .pm-card--1 .pm-card-title { margin: 4px 6px; font-size: clamp(10px,3.2vw,13px); }
                    .pm-card--2 .pm-card-tags > span:nth-child(n + 3) { display: none; }
                }
                @media (max-width: 380px) {
                    .pm-card--1 .pm-card-dot { display: none; }
                    .pm-card--1 .pm-card-meta { justify-content: space-between; gap: 3px; }
                }
                @media (prefers-reduced-motion: reduce) {
                    .pm-card, .pm-card::after, .pm-card-media img, .pm-card-image-dots,
                    .pm-card-image-dots > span, .pm-card-corner { transition: none !important; animation: none !important; }
                    .pm-card { opacity: 1; transform: none !important; }
                }
            `}</style>
        </main>
    );
}