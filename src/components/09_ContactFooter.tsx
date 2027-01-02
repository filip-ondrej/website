'use client';

import React from 'react';
import { LineAnchor } from '@/components/00_LineAnchor';
import Image from 'next/image';

type ContactMethod = {
    id: string;
    label: string;
    value: string;
    href: string;
    // link = external (new tab) · email = mailto · internal = same-tab route ·
    // download = browser downloads the target file
    type: 'email' | 'link' | 'internal' | 'download';
    accent?: boolean; // gold treatment (the collaborate invitation)
};

const contactMethods: ContactMethod[] = [
    {
        id: 'linkedin',
        label: 'LINKEDIN',
        value: 'linkedin.com/in/filip-ondrej',
        href: 'https://linkedin.com/in/filip-ondrej',
        type: 'link',
    },
    {
        id: 'email',
        label: 'EMAIL',
        value: 'ondrejfilip152@gmail.com',
        href: 'mailto:ondrejfilip152@gmail.com',
        type: 'email',
    },
    {
        id: 'cal',
        label: 'BOOK A CALL',
        value: 'cal.com/filipondrej/15min',
        href: 'https://www.cal.com/filipondrej/15min',
        type: 'link',
    },
    {
        // Backstop for the nav's collaborate entry — the /collaborate page is
        // roadmap #5; the link 404s until it lands (pre-launch, acceptable).
        id: 'collaborate',
        label: 'COLLABORATE',
        value: 'filipondrej.com/collaborate',
        href: '/collaborate',
        type: 'internal',
        accent: true,
    },
    {
        // The PDF ships in the content pass — drop it at /public/cv/.
        id: 'cv',
        label: 'RESUME',
        value: 'filip-ondrej-cv.pdf',
        href: '/cv/filip-ondrej-cv.pdf',
        type: 'download',
    },
];

// Timeline images - 10 years of robotics.
// Add each year as content/contact/images/YYYY.webp and rebuild.
const timelineImages = [
    { year: '2016', age: 'AGE 12', caption: 'FIRST COMPETITION, FIRST WIN!', src: '/contact/images/2016.webp' },
    { year: '2017', age: 'AGE 13', caption: 'BUILT A 3D PRINTER WITH 2D CAPABILITIES', src: '/contact/images/2017.webp' },
    { year: '2018', age: 'AGE 14', caption: 'WE EVEN BUILT THE JUDGES', src: '/contact/images/2018.webp' },
    { year: '2019', age: 'AGE 15', caption: 'JUST ONE MORE TWEAK', src: '/contact/images/2019.webp' },
    { year: '2020', age: 'AGE 16', caption: 'THE LAST TRACES OF 2020', src: '/contact/images/2020.webp' },
    { year: '2021', age: 'AGE 17', caption: 'SYDNEY 4TH PLACE', src: '/contact/images/2021.webp' },
    { year: '2022', age: 'AGE 18', caption: 'ELECTRONICS MASTERY', src: '/contact/images/2022.webp' },
    { year: '2023', age: 'AGE 19', caption: 'YOUNG CREATOR AWARD', src: '/contact/images/2023.webp' },
    { year: '2024', age: 'AGE 20', caption: 'THAILAND BEST HARDWARE', src: '/contact/images/2024.webp' },
    { year: '2025', age: 'AGE 21', caption: 'GRADUATION & FRANCE', src: '/contact/images/2025.webp' },
];

export default function ContactFooter({ availablePhotos }: { availablePhotos: string[] }) {
    const [photos, setPhotos] = React.useState<Record<string, 'ready' | 'failed'>>({});
    const [manual, setManual] = React.useState(false);
    const [currentIndex, setCurrentIndex] = React.useState(0);
    const rootRef = React.useRef<HTMLElement | null>(null);

    // Next Image reassigns src when its error callback changes. Keep the
    // handler stable across hovers, timer ticks and other slide updates.
    const onPhotoError = React.useCallback(({ currentTarget }: React.SyntheticEvent<HTMLImageElement>) => {
        const src = new URL(currentTarget.src).pathname;
        if (currentTarget.isConnected) setPhotos(prev => ({ ...prev, [src]: 'failed' }));
    }, []);

    function selectYear(index: number) {
        setManual(true);
        setCurrentIndex(index);
        // A deliberate reselection can retry a transient failure. The
        // automatic loop should never keep retrying a broken response.
        const src = timelineImages[index].src;
        if (photos[src] === 'failed') {
            setPhotos(previous => {
                const next = { ...previous };
                delete next[src];
                return next;
            });
        }
    }

    // Slideshow hygiene: the 4s auto-advance runs ONLY while the footer is
    // actually on screen (no interval churn while reading the rest of the
    // page), holds while the cursor rests on the picture (don't race the
    // reader), and stops entirely under prefers-reduced-motion (the CSS kills
    // the cross-fade, so auto-advancing would hard-JUMP images — worse than
    // the motion it replaces). The year dots always work — user-initiated
    // swaps are fine in every mode.
    const [inView, setInView] = React.useState(false);
    const [galleryHovered, setGalleryHovered] = React.useState(false);
    const [reducedMotion, setReducedMotion] = React.useState(false);

    React.useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const apply = () => setReducedMotion(mq.matches);
        apply();
        mq.addEventListener('change', apply);
        return () => mq.removeEventListener('change', apply);
    }, []);

    React.useEffect(() => {
        const el = rootRef.current;
        if (!el) return;
        const io = new IntersectionObserver(
            (entries) => setInView(entries[0]?.isIntersecting ?? false),
            { threshold: 0.15 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    React.useEffect(() => {
        if (!inView || galleryHovered || reducedMotion) return;
        const timer = setInterval(() => {
            setManual(false);
            setCurrentIndex((prev) => (prev + 1) % timelineImages.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [inView, galleryHovered, reducedMotion]);

    return (
        <footer
            ref={rootRef}
            className="contact-footer"

        >
            {/* LINE ANCHORS - Top and Bottom */}
            <div className="anchors">
                <div className="anchor-top">
                    <LineAnchor id="footer-start-left" position="left" offsetX={100} rail="content" space="composition" />
                </div>
                <div className="anchor-bottom">
                    <LineAnchor id="footer-end-left" position="left" offsetX={100} rail="content" space="composition" />
                </div>
            </div>

            {/* GRID — pure-CSS cage lines on --cf-x (was a JS-measured SVG) */}
            <div className="cage" aria-hidden="true">
                <span className="cage-v cage-l" />
                <span className="cage-v cage-r" />
                <span className="cage-h" />
            </div>

            <div className="footer-frame">
                {/* CONTENT */}
                <div className="content">
                    {/* LEFT: Image Gallery */}
                    <div className="gallery" data-manual={manual}>
                        <div
                            className="gallery-container"
                            onMouseEnter={() => setGalleryHovered(true)}
                            onMouseLeave={() => setGalleryHovered(false)}
                        >
                            {timelineImages.map((img, i) => {
                                const selected = i === currentIndex;
                                const status = photos[img.src];
                                // Keep decoded slides for the outgoing fade and revisits.
                                // Pending images lose their slot when selection changes.
                                const request = selected && inView && !status && availablePhotos.includes(img.src);
                                return (
                                    <div key={img.year} className={`slide ${selected ? 'active' : ''}`} data-ready={status === 'ready'}>
                                        {(request || status === 'ready') && (
                                            <Image
                                                src={img.src}
                                                alt={`Robotics ${img.year}`}
                                                fill
                                                style={{ objectFit: 'cover' }}
                                                loading="eager"
                                                onLoad={({ currentTarget }) => {
                                                    if (!currentTarget.isConnected) return;
                                                    const valid = currentTarget.naturalWidth && currentTarget.naturalHeight;
                                                    setPhotos(prev => ({ ...prev, [img.src]: valid ? 'ready' : 'failed' }));
                                                }}
                                                onError={onPhotoError}
                                            />
                                        )}
                                    </div>
                                );
                            })}

                            {/* Info overlay - all on left */}
                            <div className="info">
                                <div className="age">{timelineImages[currentIndex].age}</div>
                                <div className="year">{timelineImages[currentIndex].year}</div>
                                <div className="caption">{timelineImages[currentIndex].caption}</div>
                            </div>
                        </div>

                        {/* Timeline - outside image */}
                        <div className="timeline">
                            {timelineImages.map((img, i) => (
                                <button
                                    key={img.year}
                                    className={`dot ${i === currentIndex ? 'active' : ''}`}
                                    aria-pressed={i === currentIndex}
                                    onClick={() => selectYear(i)}
                                >
                                    <span className="label">{img.year}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT: Contact — the links divide the column's full height
                        (which the gallery + year strip on the left determine). */}
                    <div className="contact">
                        {contactMethods.map((c) => (
                            <a
                                key={c.id}
                                href={c.href}
                                className={`link${c.accent ? ' link--accent' : ''}`}
                                target={c.type === 'link' ? '_blank' : undefined}
                                rel={c.type === 'link' ? 'noopener noreferrer' : undefined}
                                download={c.type === 'download' ? true : undefined}
                            >
                                <span className="label">{c.label}</span>
                                <span className="value">{c.value}</span>
                                <div className="arrow">
                                    {c.type === 'download' ? (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                            <path d="M12 4v12M6 12l6 6 6-6M5 21h14"/>
                                        </svg>
                                    ) : (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                            <path d="M7 17L17 7M17 7H7M17 7V17"/>
                                        </svg>
                                    )}
                                </div>
                            </a>
                        ))}
                    </div>
                </div>

                {/* FOOTER BAR */}
                <div className="bar">
                    <div className="bar-inner">
                        <span>© 2026 FILIP ONDREJ</span>
                        <span className="divider">/</span>
                        <span>10 YEARS OF ROBOTICS</span>
                        <span className="spacer" />
                        <span className="precision">DESIGNED & ENGINEERED WITH PRECISION</span>
                    </div>
                </div>

            </div>

            <style jsx>{`
                .contact-footer {
                    --cf-x: var(--r-spine-content-inset);
                    position: relative;
                    width: 100%;
                    background: transparent;
                    font-family: 'Rajdhani', monospace;
                    margin-top: 0;
                    padding-top: 0;
                }

                /* LINE ANCHORS */
                .anchors {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    z-index: 25;
                }

                .anchor-top {
                    position: absolute;
                    left: 0;
                    top: 0;
                }

                .anchor-bottom {
                    position: absolute;
                    left: 0;
                    bottom: 0;
                }

                /* GRID cage */
                .cage {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    z-index: 0;
                }
                .cage-v {
                    position: absolute;
                    top: 0;
                    bottom: 0;
                    width: 1px;
                    background: rgba(255, 255, 255, 0.08);
                }
                .cage-l { left: var(--cf-x); }
                .cage-r { right: var(--cf-x); }
                .cage-h {
                    position: absolute;
                    top: 0;
                    left: var(--cf-x);
                    /* Runs THROUGH the right cage line to the browser edge (the
                       line above LINKEDIN) — the left end still starts at the
                       spine mirror. */
                    right: 0;
                    height: 1px;
                    background: rgba(255, 255, 255, 0.08);
                }

                /* One bounded composition owns the reflow; each panel supplies
                   its own type/spacing scale through container units. */
                .footer-frame {
                    margin-inline: var(--cf-x);
                    container: footer-composition / inline-size;
                }

                /* CONTENT */
                .content {
                    position: relative;
                    z-index: 1;
                    display: grid;
                    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
                    gap: 0;
                    align-items: stretch;
                }

                /* LEFT: Gallery */
                .gallery {
                    display: flex;
                    flex-direction: column;
                    gap: 0;
                    min-width: 0;
                    container-type: inline-size;
                }

                .gallery-container {
                    position: relative;
                    width: 100%;
                    aspect-ratio: 16 / 9;
                    flex: 0 0 auto;
                    overflow: hidden;
                    border-left: 1px solid rgba(255, 255, 255, 0.1);
                    border-right: 1px solid rgba(255, 255, 255, 0.1);
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    background: #000;
                }

                .gallery[data-manual="true"] .slide { transition: opacity 800ms var(--motion-settle); }

                .slide {
                    position: absolute;
                    inset: 0;
                    opacity: 0;
                    transition: opacity 0.8s ease;
                }

                .slide.active[data-ready="true"] {
                    opacity: 1;
                }

                .info {
                    position: absolute;
                    bottom: clamp(18px, 3.5cqi, 40px);
                    left: clamp(18px, 4.2cqi, 48px);
                    z-index: 2;
                    display: flex;
                    flex-direction: column;
                    gap: clamp(4px, .65cqi, 8px);
                    max-width: 85%;
                }

                /* Feather only the area behind the copy, including during fades. */
                .info::before {
                    content: '';
                    position: absolute;
                    z-index: -1;
                    pointer-events: none;
                    inset: -90% -72% -52% -72%;
                    background: radial-gradient(
                        ellipse 50% 70% at 46% 70%,
                        rgba(0, 0, 0, .61),
                        rgba(0, 0, 0, .59) 50%,
                        rgba(0, 0, 0, .22) 72%,
                        transparent 100%
                    );
                }

                .slide.active[data-ready="true"] ~ .info .age { color: rgba(255, 255, 255, .75); }
                .slide.active[data-ready="true"] ~ .info .caption { color: rgba(255, 255, 255, .85); }

                .age {
                    font-size: clamp(10px, 1.4cqi, 16px);
                    font-weight: 600;
                    letter-spacing: .2em;
                    text-transform: uppercase;
                    color: rgba(255, 255, 255, .5);
                }

                .year {
                    font-size: clamp(40px, 8.5cqi, 104px);
                    font-weight: 900;
                    line-height: .9;
                    letter-spacing: -.02em;
                    color: rgba(255, 255, 255, .95);
                }

                .caption {
                    font-size: clamp(11px, 2cqi, 22px);
                    font-weight: 600;
                    letter-spacing: .15em;
                    text-transform: uppercase;
                    color: rgba(255, 255, 255, .7);
                }

                /* Timeline */
                .timeline {
                    display: grid;
                    grid-template-columns: repeat(10, minmax(0, 1fr));
                    gap: 0;
                    border-inline: 1px solid rgba(255, 255, 255, .1);
                    --cf-year-size: clamp(10.5px, 1.55cqi, 18px);
                }

                .dot {
                    min-width: 0;
                    height: clamp(40px, 6cqi, 64px);
                    background: transparent;
                    border: none;
                    cursor: pointer;
                    padding: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-top: 2px solid rgba(255, 255, 255, .1);
                    transition: border-color .3s ease;
                }

                .dot.active {
                    border-top-color: rgba(255, 255, 255, 0.9);
                }

                .dot:hover {
                    border-top-color: rgba(255, 255, 255, 0.3);
                }

                .dot .label {
                    font-size: max(11px, var(--cf-year-size));
                    font-weight: 600;
                    letter-spacing: .1em;
                    padding-left: .1em;
                    transform: translateY(-1px);
                    color: rgba(255, 255, 255, .62);
                    transition: color .3s ease, font-size .3s ease;
                    /* Fixed active-size line box keeps selection from moving the cage. */
                    line-height: calc(var(--cf-year-size) * 16 / 14);
                }

                .dot.active .label {
                    color: rgba(255, 255, 255, .9);
                    font-size: calc(var(--cf-year-size) * 16 / 14);
                }

                .dot:hover .label {
                    color: rgba(255, 255, 255, 0.7);
                }

                /* Allow 32px per year plus the two outside rules. */
                @container (width < 322px) {
                    .timeline { grid-template-columns: repeat(5, minmax(0, 1fr)); }
                }

                /* RIGHT: Contact */
                .contact {
                    display: flex;
                    flex-direction: column;
                    gap: 0;
                    min-width: 0;
                    container-type: inline-size;
                }

                .link {
                    --cf-pad: clamp(12px, 4.3cqi, 44px);
                    --cf-hover: clamp(4px, 1cqi, 10px);
                    --cf-value-size: clamp(15px, 3.8cqi, 38px);
                    position: relative;
                    display: grid;
                    grid-template-columns: clamp(78px, 18cqi, 180px) minmax(0, 1fr) clamp(14px, 2.7cqi, 28px);
                    align-items: center;
                    gap: clamp(6px, 3cqi, 30px);
                    flex: 1 1 0;
                    min-height: 44px;
                    padding: clamp(10px, 1.8cqi, 22px) var(--cf-pad);
                    text-decoration: none;
                    border-top: 1px solid rgba(255, 255, 255, .08);
                    background: transparent;
                    transition: background-color .3s cubic-bezier(.16, 1, .3, 1), padding-inline .3s cubic-bezier(.16, 1, .3, 1);
                }

                .link:first-child {
                    border-top: none;
                }

                .link::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    bottom: 0;
                    width: 3px;
                    background: rgba(255, 255, 255, 0.8);
                    transform: scaleY(0);
                    transform-origin: top;
                    transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }

                .link:hover {
                    background: rgba(255, 255, 255, .03);
                    padding-left: calc(var(--cf-pad) + var(--cf-hover));
                    padding-right: calc(var(--cf-pad) - var(--cf-hover));
                }

                .link:hover::before {
                    transform: scaleY(1);
                }

                .link .label {
                    font-size: calc(var(--cf-value-size) * .68);
                    font-weight: 600;
                    line-height: 1.2;
                    letter-spacing: .15em;
                    text-transform: uppercase;
                    white-space: nowrap;
                    color: rgba(255, 255, 255, .4);
                    transition: color .3s ease;
                    grid-column: 1;
                }

                .link:hover .label {
                    color: rgba(255, 255, 255, 0.8);
                }

                .link .value {
                    font-size: var(--cf-value-size);
                    font-weight: 600;
                    /* Spend the extra indent as the panel narrows from 320 to 304px. */
                    margin-left: clamp(0px, 75cqi - 228px, min(3.6cqi, 36px));
                    /* Retain the existing row geometry when compact type is capped. */
                    line-height: calc(clamp(15px, 3.8cqi, 38px) * 1.2);
                    letter-spacing: -.01em;
                    color: rgba(255, 255, 255, .85);
                    transition: color .3s ease, text-shadow .3s ease, filter .3s ease;
                    grid-column: 2;
                    min-width: 0;
                    white-space: nowrap;
                }

                .link:hover .value {
                    color: #fff;
                    text-shadow: 0 0 16px rgba(255, 255, 255, 0.2);
                }

                .link .arrow {
                    width: 100%;
                    aspect-ratio: 1;
                    color: rgba(255, 255, 255, .3);
                    opacity: 0;
                    transform: translate(-8px, 0) scale(.8);
                    transition: all .3s cubic-bezier(.16, 1, .3, 1);
                    grid-column: 3;
                }

                .link:hover .arrow {
                    opacity: 1;
                    transform: translate(0, 0) scale(1);
                    color: rgba(255, 255, 255, 0.8);
                }

                /* GOLD accent link — the collaborate invitation. Same anatomy as
                   the other links; only the palette shifts to the site gold. */
                .link--accent .value {
                    background: linear-gradient(135deg, #FEF3C7 0%, #FDE047 25%, #FFD60A 50%, #F59E0B 75%, #B45309 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                .link--accent .label {
                    color: rgba(255, 214, 10, 0.45);
                }
                .link--accent::before {
                    background: linear-gradient(180deg, #FDE047 0%, #F59E0B 100%);
                }
                .link--accent:hover {
                    background: rgba(255, 214, 10, 0.04);
                }
                .link--accent:hover .label {
                    color: rgba(255, 214, 10, 0.85);
                }
                .link--accent:hover .value {
                    text-shadow: none;
                    filter: drop-shadow(0 0 14px rgba(255, 214, 10, 0.35));
                }
                .link--accent:hover .arrow {
                    color: rgba(255, 214, 10, 0.85);
                }

                .arrow :global(svg) { display: block; width: 100%; height: 100%; transform: scale(1.5); }
                .link:focus-visible, .dot:focus-visible { outline: 2px solid #FFD60A; outline-offset: -3px; }
                .link:focus-visible .arrow { opacity: 1; transform: none; }

                /* FOOTER BAR */
                .bar {
                    position: relative;
                    z-index: 1;
                    padding: clamp(14px, 2cqi, 32px) clamp(18px, 3.2cqi, 50px);
                    background: transparent;
                }

                .bar::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: calc(-1 * var(--cf-x));
                    right: calc(-1 * var(--cf-x));
                    height: 1px;
                    background: rgba(255, 255, 255, .08);
                }

                .bar-inner {
                    display: flex;
                    align-items: center;
                    gap: clamp(8px, 1cqi, 20px);
                    font-size: clamp(10px, .8cqi, 14px);
                    font-weight: 500;
                    line-height: 1.3;
                    letter-spacing: .15em;
                    text-transform: uppercase;
                    white-space: nowrap;
                    color: rgba(255, 255, 255, .35);
                }

                .divider {
                    color: rgba(255, 255, 255, 0.15);
                }

                .spacer {
                    flex: 1;
                }

                /* Keep the two panels together down to a 680px frame. */
                @container footer-composition (width < 680px) {
                    .content { grid-template-columns: minmax(0, 1fr); }
                    .link { flex: 0 0 auto; --cf-value-size: clamp(15px, 2.7cqi, 18px); }
                    .link:first-child { border-top: 1px solid rgba(255, 255, 255, .08); }
                    .link .arrow { opacity: 1; transform: none; }
                    .arrow :global(svg) { transform: scale(1.15); }
                }

                @container (width < 304px) {
                    .link {
                        grid-template-columns: minmax(0, 1fr) 14px;
                        row-gap: 3px;
                    }
                    .link .value { grid-column: 1; }
                    .link .arrow { grid-column: 2; grid-row: 1 / 3; }
                }

                @container footer-composition (width < 800px) {
                    .precision, .spacer { display: none; }
                    .bar-inner { letter-spacing: .1em; }
                }

                @media (prefers-reduced-motion: reduce) {
                    * {
                        transition: none !important;
                        animation: none !important;
                    }
                }
            `}</style>
        </footer>
    );
}
