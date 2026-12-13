'use client';

import * as React from 'react';
import clsx from 'clsx';
import { LineAnchor } from '@/components/00_LineAnchor';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';

export type ProjectTitleProps = {
    lines?: string[];
    className?: string;
    showAnchors?: boolean;
    debugGuides?: boolean;
};

/* Static first-paint geometry is owned by responsive.css. The word reveal
   retains its 800ms ease-out and continuous 80ms word sequence. */
const styles = `
.pt-wrap {
  position: relative; width: 100%; isolation: isolate; z-index: 1;
  padding-top: calc(var(--r-cross-lead) + var(--r-title-gap));
  padding-bottom: var(--r-title-trail);
}
.pt-title {
  position: relative; margin-block: 0;
  font-family: var(--font-sans, Rajdhani), monospace;
  font-size: var(--r-type-section); font-weight: 700;
  text-transform: uppercase; letter-spacing: .05em; line-height: .96;
  color: rgba(255,255,255,.94); pointer-events: none;
}
.pt-line { display: block; overflow: hidden; }
.pt-word {
  display: inline-block; opacity: 0; transform: translateY(100%);
  transition: transform .8s cubic-bezier(.16,1,.3,1), opacity .8s cubic-bezier(.16,1,.3,1);
  transition-delay: calc(var(--pt-i, 0) * 80ms);
}
.pt-visible .pt-word { opacity: 1; transform: translateY(0); }
.pt-portrait { display: none; }
.pt-guide { position: absolute; left: 0; right: 0; height: 1px; background: #ffffff40; pointer-events: none; }
.pt-guide--mid { top: var(--r-cross-lead); }
.pt-guide--under { top: calc(var(--r-cross-lead) + var(--r-title-gap)); }
@media(max-width:639px) { .pt-desktop { display: none; } .pt-portrait { display: block; } }
@media(prefers-reduced-motion:reduce) { .pt-word { transition: none!important; opacity: 1!important; transform: none!important; } }
`;

export default function ProjectTitle({
    lines = ['The Projects That', 'Won World Cups'],
    className,
    showAnchors = true,
    debugGuides = false,
}: ProjectTitleProps) {
    const ref = React.useRef<HTMLDivElement | null>(null);
    const [visible, setVisible] = React.useState(false);

    React.useEffect(() => {
        if (!ref.current) return;
        const observer = new ResizeObserver(requestAnchorMeasurements);
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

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
            { rootMargin: '0px 0px -35% 0px', threshold: 0.5 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const allLines = React.useMemo(() => lines.map(line => line.split(' ').filter(Boolean)), [lines]);
    const words = allLines.flat();
    const portraitLines = words.length === 6 ? [words.slice(0, 2), words.slice(2, 4), words.slice(4)] : allLines;
    const renderLines = (groups: string[][]) => groups.map((group, lineIdx) => (
        <span key={lineIdx} className="pt-line">
            {group.map((word, wordIdx) => {
                const idx = groups.slice(0, lineIdx).reduce((n, l) => n + l.length, 0) + wordIdx;
                return <React.Fragment key={`${lineIdx}-${wordIdx}-${word}`}>
                    <span className="pt-word" style={{ '--pt-i': idx } as React.CSSProperties}>{word}</span>
                    {wordIdx < group.length - 1 && ' '}
                </React.Fragment>;
            })}
        </span>
    ));

    return <div ref={ref} className={clsx('pt-wrap', className)} aria-hidden="true">
        <style>{styles}</style>
        {debugGuides && <><div className="pt-guide pt-guide--mid"/><div className="pt-guide pt-guide--under"/></>}
        {showAnchors && <>
                <LineAnchor id="pt-start-right-top" position="right" space="composition" rail="content" className="r-anchor-entry"/>
                <LineAnchor id="pt-middle-right" position="right" space="composition" rail="content" className="r-anchor-cross"/>
            <LineAnchor id="pt-middle-left" position="left" space="composition" rail="content" className="r-anchor-cross"/>
            <LineAnchor id="pt-under-left" position="left" space="composition" rail="content" className="r-anchor-under"/>
            <LineAnchor id="pt-bottom-left" position="left" space="composition" rail="content" className="r-anchor-title-bottom"/>
        </>}
        <h1 className={clsx('pt-title r-content', visible && 'pt-visible')}>
            <span className="pt-desktop">{renderLines(allLines)}</span>
            <span className="pt-portrait">{renderLines(portraitLines)}</span>
        </h1>
    </div>;
}
