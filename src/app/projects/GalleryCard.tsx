import { useRef, useState } from 'react';
import { previewSources } from './previewSources';
import { HOMEPAGE_PROJECT_COPY, type ProjectMatrixItem } from '@/data/projects';
import type { ArchivePresentation } from './presentation';

type Props = {
    project: ProjectMatrixItem;
    position: number;
    display?: ArchivePresentation[string];
    open: (selection: { project: ProjectMatrixItem; index: number }) => void;
};

// The archive has its own square layout and manual gallery controls.
export default function GalleryCard({ project, position, display, open }: Props) {
    const [index, setIndex] = useState(0);
    const { images, title, size, year, tags } = project;
    const openerId = `archive-${project.id}`;
    const previews = size === 1 ? images.slice(0, 1) : images;
    const copy = HOMEPAGE_PROJECT_COPY[project.id];
    const label = size === 3 ? copy?.title ?? title : title;

    // Keep visited slides mounted for the existing crossfade. A pending
    // selection is separate from the photo the user can currently open.
    const [mounted, setMounted] = useState([0]);
    const requested = useRef(0);
    const slides = useRef<(HTMLImageElement | null)[]>([]);

    function prepare(i: number) {
        setMounted(previous => previous.includes(i) ? previous : [...previous, i]);
    }

    function select(i: number) {
        requested.current = i;
        // A server-rendered image can finish before React sees its load event.
        const slide = slides.current[i];
        if (slide?.naturalWidth) void reveal(slide, i);
        else prepare(i);
    }

    function adjacent(step: number) {
        return (requested.current + step + previews.length) % previews.length;
    }

    async function reveal(image: HTMLImageElement, i: number) {
        if (requested.current !== i) return;
        try {
            await image.decode();
        } catch {
            // A resize can supersede this candidate. Its replacement has
            // its own load event. Never fade out a good slide on failure.
            return;
        }
        if (slides.current[i] === image && requested.current === i) setIndex(i);
    }

    return (
        <article className="proj-card" data-size={size} aria-label={title}>
            <div className="caption">
                <span className="index">[{String(position + 1).padStart(2, '0')}]</span>
                {year != null && <>
                    <span className="dot" />
                    <span className="year">{year}</span>
                </>}
            </div>
            <h3 className="p-title">
                <label htmlFor={openerId}>
                    <span>{label}</span>
                    <span>{display?.shortTitle ?? label}</span>
                </label>
            </h3>
            <div className="visual-container">
                <button type="button" id={openerId} className="image-clickable-area"
                        onClick={(event) => {
                            event.currentTarget.focus({ preventScroll: true });
                            open({ project, index });
                        }} aria-label={`Open ${title} details`}>
                    {previews.map((src, i) => mounted.includes(i) && (
                        // Static export uses an explicit width set instead of the Next image service.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={src} alt="" loading={i === 0 ? 'lazy' : 'eager'} decoding="async"
                             {...previewSources(src, size)}
                             ref={image => { slides.current[i] = image; }}
                             onLoad={event => void reveal(event.currentTarget, i)}
                             onError={({ currentTarget }) => {
                                 // The original src remains a fallback for a missing variant.
                                 if (currentTarget.srcset) currentTarget.removeAttribute('srcset');
                             }}
                             style={{ objectPosition: display?.focalPoints?.[i] ?? '50% 50%' }}
                             className={index === i ? 'active' : ''} />
                    ))}
                </button>
                {previews.length > 1 && <>
                    {(['prev', 'next'] as const).map(direction => (
                        <button key={direction} type="button" className={`nav-arrow nav-${direction}`}
                                aria-label={direction === 'prev' ? 'Previous image' : 'Next image'}
                                onPointerEnter={() => prepare(adjacent(direction === 'prev' ? -1 : 1))}
                                onFocus={() => prepare(adjacent(direction === 'prev' ? -1 : 1))}
                                onClick={() => select(adjacent(direction === 'prev' ? -1 : 1))}>
                            <svg width="20" height="160" viewBox="0 0 20 160" fill="none" preserveAspectRatio="none">
                                <path d={direction === 'prev' ? 'M15 16L5 80L15 144' : 'M5 16L15 80L5 144'}
                                      stroke="currentColor" strokeLinecap="square" strokeLinejoin="miter"
                                      vectorEffect="non-scaling-stroke" />
                            </svg>
                        </button>
                    ))}
                    <div className="image-dots">
                        {previews.map((src, i) => (
                            <button key={src} type="button" className={`dot-indicator${index === i ? ' active' : ''}`}
                                    onPointerEnter={() => prepare(i)} onFocus={() => prepare(i)}
                                    onClick={() => select(i)} aria-pressed={index === i}
                                    aria-label={`View image ${i + 1} of ${previews.length}`}>
                                <span className="dot-inner" />
                            </button>
                        ))}
                    </div>
                </>}
            </div>
            {size === 3 && <p className="blurb">{copy?.caption ?? project.blurb}</p>}
            {size > 1 && !!tags?.length && <div className="tags">
                {tags.map(tag => <span key={tag} className={`tag${tag === 'world-class' ? ' gold' : ''}`}>#{tag}</span>)}
            </div>}

            <style jsx>{`
.proj-card { --card-pad: clamp(.625rem,3cqi,1.75rem); min-width: 0; container-type: inline-size; position: relative; display: flex; flex-direction: column; border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.03); transition: var(--motion-card); opacity: 0; transform-origin: center; transform: translateZ(0) scale(1); z-index: 0; }
.proj-card[data-visible],.proj-card:focus-within { opacity: 1; }
.proj-card:hover { transform: scale(1.03); border-color: rgba(255,255,255,.28); background: rgba(255,255,255,.05); z-index: 50; }
.proj-card::after { content: ''; position: absolute; inset: 0; pointer-events: none; box-shadow: 0 0 0 1px #ffffff14,0 0 calc(36px * var(--r-detail-growth)) #ffffff1f; opacity: 0; transition: opacity var(--motion-lift); }
.proj-card:hover::after { opacity: 1; }
.caption { display: flex; flex: none; align-items: center; gap: var(--r-space-3); padding: calc(var(--card-pad) * .5) var(--card-pad); border-bottom: 1px solid #ffffff14; }
.index,.year { font: 600 clamp(.75rem,calc(.625rem + .5cqi),1rem)/1.2 'Rajdhani',monospace; letter-spacing: .13em; color: #ffffff99; text-transform: uppercase; font-variant-numeric: tabular-nums; }
.dot { width: calc(3px * var(--r-detail-growth)); height: calc(3px * var(--r-detail-growth)); flex-shrink: 0; border-radius: 999px; background: #ffffff40; }
.p-title { flex: none; font: 700 clamp(1.25rem,calc(1rem + 1.7cqi),2.25rem)/1.08 'Rajdhani',monospace; color: #fff; margin: 0; padding: calc(var(--card-pad) * .7) var(--card-pad); letter-spacing: .01em; text-wrap: balance; }
.visual-container { position: relative; width: 100%; aspect-ratio: 16 / 9; align-self: start; min-height: 0; overflow: hidden; background: #000; }
.image-clickable-area { position: absolute; inset: 0; cursor: pointer; z-index: 1; }
.image-clickable-area:focus-visible { outline: none; box-shadow: inset 0 0 0 2px #ffffffd9; }
.image-clickable-area :global(img) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transition: opacity var(--motion-dissolve); }
.image-clickable-area :global(img.active) { opacity: 1; }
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

/* Archive geometry. The matrix sets both spans and a common pitch. */
.proj-card {
    grid-column: span var(--span);
    grid-row: span var(--span);
    will-change: transform,box-shadow;
    width: 100%;
    aspect-ratio: 1;
    min-height: 0;
}
.image-clickable-area { border: 0; background: transparent; padding: 0; }
.image-clickable-area:focus-visible { outline: 2px solid #ffffffd9; outline-offset: -2px; }
.caption { height: var(--meta); padding-block: 0; }
.p-title label { min-width: 0; }
.p-title label::after { content: ""; position: absolute; inset: 0; cursor: pointer; }
.p-title {
    position: relative;
    height: var(--heading);
    padding-block: 0;
    display: flex;
    align-items: center;
}
.p-title span, .blurb {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
}
/* Allow for Rajdhani's descenders outside the homepage's 1.08 line box. */
.p-title span { overflow: clip; overflow-clip-margin: .125em; }
.p-title span:last-child { display: none; }
.visual-container { flex: none; }
.tags { flex-wrap: nowrap; align-items: center; padding-block: 0; }
.tag { white-space: nowrap; }
.proj-card[data-size="3"] > * {
    --meta: calc(1.2 * clamp(.75rem,calc(.625rem + .5cqi),1rem) + var(--card-pad) + 1px);
    --heading: max(2.375rem, 11cqi);
}
.blurb { min-height: 0; padding-block: 0; margin-top: var(--card-pad); }
.proj-card[data-size="3"] .tags { margin-top: auto; height: max(2.25rem, 10.5cqi); }
@container (width < 20rem) {
    .blurb { display: none; }
    .proj-card[data-size="3"] .tags { flex: 1; }
}
.proj-card:not([data-size="3"]) .visual-container { aspect-ratio: 3 / 2; }
.proj-card[data-size="1"] > * {
    --meta: 14cqi;
    --heading: calc(100cqi / 3 - var(--meta));
    --card-pad: clamp(.25rem, 5cqi, .875rem);
}
.proj-card[data-size="1"] .caption { gap: 5cqi; }
.proj-card[data-size="1"] .index,
.proj-card[data-size="1"] .year {
    font-size: clamp(.625rem, 8cqi, .875rem);
    letter-spacing: .08em;
    line-height: 1;
}
.proj-card[data-size="1"] .p-title {
    font-size: clamp(.75rem, 13cqi, 1.125rem);
}
.proj-card[data-size="1"] .p-title span:first-child { display: none; }
.proj-card[data-size="1"] .p-title span:last-child {
    display: block;
    white-space: nowrap;
}
/* The metadata and 3:2 gallery keep their reserved heights. Split the
   actual remaining space evenly, including fractional grid widths. */
.proj-card[data-size="2"] .caption { height: max(1.375rem, 6.25cqi); }
.proj-card[data-size="2"] .p-title,
.proj-card[data-size="2"] .tags {
    flex: 1 1 0;
    min-height: 0;
    height: auto;
}
@container (width < 24rem) {
    .proj-card[data-size="2"] .p-title span:first-child { display: none; }
    .proj-card[data-size="2"] .p-title span:last-child { display: -webkit-box; -webkit-line-clamp: 1; }
}
/* Narrow desktop cards have room for the full row at normal tracking.
   The smaller phone cards still omit it. */
@container (width < 15.5rem) {
    .proj-card[data-size="2"] .tags { display: var(--archive-compact-tags, none); }
    .proj-card[data-size="2"] .tag { letter-spacing: normal; }
}
/* Scale only the faces and reach of the native controls on smaller photos. */
.proj-card[data-size="2"] .visual-container { --control-scale: .85; }
.proj-card[data-size="2"] .nav-arrow {
    width: clamp(var(--r-control-min), 16cqi, calc(70px * var(--control-scale)));
}
.proj-card[data-size="2"] .nav-prev { padding-left: min(5cqi, calc(var(--r-space-4) * var(--control-scale))); }
.proj-card[data-size="2"] .nav-next { padding-right: min(5cqi, calc(var(--r-space-4) * var(--control-scale))); }
.proj-card[data-size="2"] .nav-arrow svg {
    width: calc(20px * var(--r-detail-growth) * var(--control-scale));
    height: min(60%, calc(160px * var(--r-detail-growth) * var(--control-scale)));
}
.proj-card[data-size="2"] .dot-inner {
    width: calc(10px * var(--r-detail-growth) * var(--control-scale));
    height: calc(10px * var(--r-detail-growth) * var(--control-scale));
}
@container (width < 14rem) {
    .dot-indicator { width: clamp(24px, 22cqi, var(--r-control-min)); height: clamp(24px, 22cqi, var(--r-control-min)); }
    .proj-card[data-size="2"] .nav-arrow { width: clamp(24px, 26cqi, var(--r-control-min)); }
}
            `}</style>
        </article>
    );
}
