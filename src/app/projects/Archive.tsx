'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import ProjectModal from '@/components/ProjectModal';
import { LineAnchor } from '@/components/00_LineAnchor';
import { PROJECT_MATRIX_PROJECTS, type ProjectMatrixItem } from '@/data/projects';
import GalleryCard from './GalleryCard';
import { columnCounts, pack } from './pack';
import { presentation } from './presentation';
import styles from './archive.module.css';

const projects = PROJECT_MATRIX_PROJECTS.map(project => {
    // Keep borrowed award and Rescue Line photos out of the Thailand gallery.
    if (project.id === 'thailand-2022') return { ...project, images: project.images.slice(0, 1) };
    // Keep the second field photograph available inside the story.
    if (project.id === 'placeholder-field-notes') {
        return { ...project, images: [...project.images, '/images/projects/robocup-line2.jpg'] };
    }
    return project;
});

const layouts = new Map<number, ProjectMatrixItem[]>(
    columnCounts.map(columns => [columns, pack(projects, columns)])
);

const years = projects.flatMap(item => item.year ?? []);
const first = Math.min(...years);
const last = Math.max(...years);
const range = !years.length ? '—' : first === last ? String(first) : `${first}–${last}`;

type Selection = { project: ProjectMatrixItem; index: number };

function TechnicalRegister() {
    return (
        <header className={styles.register}>
            <LineAnchor id="archive-matrix" rail="content" space="composition" className={styles.matrixAnchor} />
            <h1>All projects</h1>
            <dl>
                <div>
                    <dt>Entries</dt>
                    <dd>{projects.length}</dd>
                </div>
                <div>
                    <dt>Years</dt>
                    <dd>{range}</dd>
                </div>
            </dl>
        </header>
    );
}

export default function Archive() {
    const grid = useRef<HTMLDivElement>(null);
    const [ordered, setOrdered] = useState(layouts.get(6)!);
    const [selection, setSelection] = useState<Selection | null>(null);

    useLayoutEffect(() => {
        const element = grid.current!;
        const columns = () => Number(getComputedStyle(element).getPropertyValue('--columns'));
        let current = columns();
        setOrdered(layouts.get(current)!);
        const observer = new ResizeObserver(() => {
            const next = columns();
            if (next === current) return;
            current = next;
            // Commit the new reading order before the browser paints the new tracks.
            flushSync(() => setOrdered(layouts.get(next)!));
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.setAttribute('data-visible', '');
                observer.unobserve(entry.target);
            }
        }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
        for (const card of grid.current!.children) observer.observe(card);
        return () => observer.disconnect();
    }, []);

    return (
        <>
            <main className={styles.archive}>
                <LineAnchor id="archive-top" rail="content" space="composition" />
                <div className={`r-layout ${styles.layout}`}>
                    <div className={styles.tracks}>
                        <TechnicalRegister />
                        <div ref={grid} className={styles.grid}>
                            {ordered.map((project, position) => (
                                <GalleryCard key={project.id} project={project} position={position}
                                             display={presentation[project.id]} open={setSelection} />
                            ))}
                        </div>
                    </div>
                    <p className={styles.note}>{'// Temporary matrix content — final case studies land in the content pass'}</p>
                </div>
            </main>
            <ProjectModal data={selection?.project ?? null} isOpen={!!selection}
                          startIndex={selection?.index} onClose={() => setSelection(null)} />
        </>
    );
}
