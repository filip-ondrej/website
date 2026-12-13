'use client';

import * as React from 'react';
import { LineAnchor } from '@/components/00_LineAnchor';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';

type Props = {
    className?: string;
    top?: string;
    mid?: string;
    botLeft?: string;
    botGold?: string;
    fontScale?: number;
    lineDurationMs?: number;
    bladeDurationMs?: number;
    staggerMs?: number;
    threshold?: number;
    rootMargin?: string;
    /* Requested viewport lead, bounded by the canonical opening rhythm.
       Portrait uses the content spacing role rather than this landscape lead. */
    leadInVH?: number;
};

export default function TitleRevealPro({
                                           className,
                                           top = 'Think You Know What',
                                           mid = '‘Dedicated’',
                                           botLeft = 'Looks Like?',
                                           botGold = 'Watch This.',
                                           fontScale = 1.15,
                                           lineDurationMs = 1000,
                                           bladeDurationMs = 820,
                                           staggerMs = 160,
                                           threshold = 0.5,
                                           rootMargin = '0px 0px -2% 0px',
                                           leadInVH = 40,
                                       }: Props) {
    const wrapRef = React.useRef<HTMLDivElement | null>(null);
    const hasRevealedRef = React.useRef(false);

    React.useEffect(() => {
        if (!wrapRef.current) return;
        const resize = new ResizeObserver(requestAnchorMeasurements);
        resize.observe(wrapRef.current);
        return () => resize.disconnect();
    }, []);

    React.useEffect(() => {
        const el = wrapRef.current;
        if (!el) return;

        // start animation when visible
        const start = () => {
            if (hasRevealedRef.current || el.getAttribute('data-reveal') !== '0') return;
            hasRevealedRef.current = true;
            requestAnimationFrame(() => el.setAttribute('data-reveal', '1'));
        };

        const io = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    start();
                    io.disconnect();
                }
            },
            { threshold, rootMargin }
        );
        io.observe(el);

        return () => {
            io.disconnect();
        };
    }, [threshold, rootMargin]);

    return (
        <section
            className={`trp-section relative ${className ?? ''}`}
        >
            <div className="r-frame"><div className="trp-layout opening-layout r-layout" style={{
                '--trp-font-factor': fontScale / 1.15,
                '--trp-requested-lead': `${leadInVH}svh`,
            } as React.CSSProperties}>
            {/* ===== Anchors overlay (fills section) ===== */}
            <div className="pointer-events-none absolute inset-0 z-[10]">
                {/* Top: where the line enters this section */}
                <div className="absolute inset-x-0" style={{ top: 'var(--r-space-6)' }}>
                    <LineAnchor id="titlereveal-top" position="left" space="composition" />
                </div>

                {/* Middle pair: horizontal run - at the end of the lead-in gap */}
                <div className="absolute inset-x-0" style={{ top: 'var(--trp-lead)' }}>
                    <LineAnchor id="titlereveal-left" position="left" space="composition" />
                </div>
                <div className="absolute inset-x-0" style={{ top: 'var(--trp-lead)' }}>
                    <LineAnchor id="titlereveal-right" position="right" space="composition" />
                </div>

                {/* Below point: line→title gap below the horizontal line */}
                <div className="absolute inset-x-0" style={{ top: `calc(var(--trp-lead) + var(--trp-gap))` }}>
                    <LineAnchor id="titlereveal-below" position="right" space="composition" />
                </div>

                {/* Bottom: where the line exits this section */}
                <div className="absolute inset-x-0" style={{ bottom: 'var(--r-space-6)' }}>
                    <LineAnchor id="titlereveal-bottom" position="right" space="composition" />
                </div>
            </div>

            {/* Title positioned below the horizontal line */}
            <div
                ref={wrapRef}
                className="trp-wrap r-content"
                data-reveal="0"
                aria-label="Intro title"

            >
                <div>
                    <h1 className="trp-title">
                        <span className="trp-line trp-small">
                            {top}
                        </span>
                        <span className="trp-line trp-xlarge trp-gold">{mid}</span>
                        <span className="trp-line trp-small">
                            <span>{botLeft}</span> <span className="trp-gold trp-invitation">{botGold}</span>
                        </span>
                    </h1>
                </div>
            </div>

            <style jsx>{`
        .trp-title {
          margin: 0;
          font-family: var(--font-sans, Rajdhani), sans-serif;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          line-height: 0.92;
          color: rgba(255, 255, 255, 0.94);
          font-weight: 900;
          transform: translateZ(0);
        }
        .trp-line {
          display: block;
          margin: 0.04em 0;
          will-change: transform, opacity;
        }

        /* Canonical statement roles; the section grows with the actual text. */
        .trp-small {
          font-weight: 800;
          font-size: min(var(--trp-small), calc((100cqw - var(--r-content-inset) - var(--r-content-end)) * .09));
          white-space: nowrap;
        }
        .trp-xlarge {
          font-weight: 900;
          font-size: var(--trp-xlarge);
        }
        @media (max-width: 639px) {
          .trp-small {
            font-size: min(var(--trp-small), calc((100cqw - var(--r-content-inset) - var(--r-content-end)) * .085));
          }
        }

        .trp-gold {
          background: linear-gradient(
            135deg,
            #fef3c7 0%,
            #fde047 25%,
            #ffd60a 50%,
            #f59e0b 75%,
            #b45309 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* pre state */
        .trp-wrap[data-reveal='0'] .trp-line {
          opacity: 0;
          transform: translateY(16px) scale(0.982);
        }

        /* split-blade animation */
        .trp-wrap[data-reveal='1'] .trp-line {
          animation: trpBladeRise ${lineDurationMs}ms
            cubic-bezier(0.19, 1, 0.22, 1) forwards;
          position: relative;
          overflow: hidden;
        }
        .trp-wrap[data-reveal='1'] .trp-line:nth-child(2) {
          animation-delay: ${staggerMs}ms;
        }
        .trp-wrap[data-reveal='1'] .trp-line:nth-child(3) {
          animation-delay: ${staggerMs * 2}ms;
        }

        .trp-wrap .trp-line::before,
        .trp-wrap .trp-line::after {
          content: '';
          position: absolute;
          inset: 0;
          background: var(--color-bg, #0b0b0d);
          z-index: 3;
        }
        .trp-wrap .trp-line::before {
          transform-origin: left center;
          clip-path: polygon(0 0, 52% 0, 48% 100%, 0 100%);
        }
        .trp-wrap .trp-line::after {
          transform-origin: right center;
          clip-path: polygon(52% 0, 100% 0, 100% 100%, 48% 100%);
        }

        .trp-wrap[data-reveal='1'] .trp-line::before {
          animation: trpBladeLeft ${bladeDurationMs}ms
            cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        .trp-wrap[data-reveal='1'] .trp-line::after {
          animation: trpBladeRight ${bladeDurationMs}ms
            cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        .trp-wrap[data-reveal='1'] .trp-line:nth-child(2)::before,
        .trp-wrap[data-reveal='1'] .trp-line:nth-child(2)::after {
          animation-delay: ${staggerMs}ms;
        }
        /* Line 3's blade must stagger with its rise (delay = 2× stagger);
           without this the bottom line's wipe fired early and out of sync. */
        .trp-wrap[data-reveal='1'] .trp-line:nth-child(3)::before,
        .trp-wrap[data-reveal='1'] .trp-line:nth-child(3)::after {
          animation-delay: ${staggerMs * 2}ms;
        }

        @keyframes trpBladeRise {
          0% {
            opacity: 0;
            transform: translateY(16px) scale(0.982);
          }
          65% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes trpBladeLeft {
          to {
            transform: translateX(-100%);
          }
        }
        @keyframes trpBladeRight {
          to {
            transform: translateX(100%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .trp-wrap[data-reveal] .trp-line {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
          .trp-line::before,
          .trp-line::after {
            display: none !important;
          }
        }
      `}</style>
            </div></div>
        </section>
    );
}
