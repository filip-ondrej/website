'use client';

import { useEffect, useRef } from 'react';
import { registerLineAnchor } from '@/lib/lineAnchorRegistry';

interface LineAnchorProps {
    id: string;
    position?: 'left' | 'center' | 'right';
    offsetX?: number; // Offset from viewport edge (not container edge!)
    offsetY?: number;
    /** Opt-in measured CSS rail. Legacy owners retain viewport coordinates. */
    space?: 'viewport' | 'composition';
    /** Carry the incoming rail to an existing crossing during staged migration. */
    rail?: 'opening' | 'content' | 'legacy';
    className?: string;
}

export function LineAnchor({
                               id,
                               position = 'left',
                               offsetX = 0,
                               offsetY = 0,
                               space = 'viewport',
                               rail,
                               className = ''
                           }: LineAnchorProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const updatePosition = () => {
            if (!ref.current) return null;

            const rect = ref.current.getBoundingClientRect();
            const scrollY = window.scrollY;

            if (rail) {
                const inset = parseFloat(getComputedStyle(document.documentElement)
                    .getPropertyValue(`--r-spine-${rail}-inset`));
                const x = position === 'right' ? window.innerWidth - inset : inset;
                return {
                    // Legacy rounds the final coordinate, not the inset: those
                    // differ by 1px on the right when the inset ends in .5.
                    x: rail === 'legacy' ? Math.round(x) : x,
                    y: space === 'composition' ? rect.top + scrollY + offsetY : Math.round(rect.top + scrollY + offsetY),
                };
            }

            if (space === 'composition') {
                // CSS owns the bounded frame/rail; never duplicate its formulas.
                return { x: rect.left, y: rect.top + scrollY + offsetY };
            }

            // Scale the edge offset using the MINIMUM of two laws, which cross at
            // the 1440px design reference (both = 1.0):
            //   • width law (innerWidth/1440): dominates BELOW 1440, so the spine
            //     keeps shrinking on small screens (~half its inset at 500px),
            //     staying just outside the content gutter.
            //   • root-font law (rootFont/16): dominates ABOVE 1440, matching the
            //     6.25rem gutter/cage cap so the spine doesn't overshoot the
            //     footer/press cage lines (which compute the same min internally).
            // offsetX is the value at 1440px. Clamped so it never hugs the edge on
            // phones or drifts too far on huge displays.
            const REF_WIDTH = 1440;
            const rootFontPx =
                parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--legacy-rem')) || 16;
            const widthScale = window.innerWidth / REF_WIDTH;
            const fontScale = rootFontPx / 16;
            const uiScale = Math.min(1.6, Math.max(0.18, Math.min(widthScale, fontScale)));
            const scaledOffsetX = offsetX * uiScale;

            // Calculate X position relative to VIEWPORT, not container
            let x: number;

            if (position === 'left') {
                // Left edge of viewport + offset
                x = scaledOffsetX;
            } else if (position === 'center') {
                // Center of viewport + offset
                x = window.innerWidth / 2 + scaledOffsetX;
            } else if (position === 'right') {
                // Right edge of viewport - offset
                x = window.innerWidth - scaledOffsetX;
            } else {
                x = scaledOffsetX;
            }

            // Y position is based on where the anchor element actually is
            const y = rect.top + scrollY + offsetY;

            // CRITICAL: Round to prevent subpixel rendering issues
            // Without this, 4px lines appear as 1-2px at certain decimal positions
            const roundedX = Math.round(x);
            const roundedY = Math.round(y);

            return { x: roundedX, y: roundedY };
        };

        return registerLineAnchor(id, updatePosition);
    }, [id, position, offsetX, offsetY, space, rail]);

    return (
        <div
            ref={ref}
            data-line-anchor={id}
            className={`absolute pointer-events-none ${className}`}
            style={{
                width: space === 'composition' ? 0 : '1px',
                height: space === 'composition' ? 0 : '1px',
                ...(space === 'composition' ? {
                    left: position === 'center' ? '50%' : position === 'left' ? 'var(--r-rail)' : undefined,
                    right: position === 'right' ? 'var(--r-rail)' : undefined,
                } : {}),
                // Uncomment to debug anchor positions:
                // background: 'red',
                // width: '8px',
                // height: '8px',
                // borderRadius: '50%',
                // zIndex: 9999,
            }}
        />
    );
}

// TypeScript global declaration
declare global {
    interface Window {
        lineAnchors?: Record<string, { x: number; y: number }>;
    }
}
