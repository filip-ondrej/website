import { flushSync } from 'react-dom';

type Point = { x: number; y: number };
type Registration = { measure: (pageWidth: number) => Point | null };

// The latest mounted owner of an ID wins. An older effect's cleanup must never
// delete a replacement registration (including StrictMode setup/cleanup).
const owners = new Map<string, Registration>();
let frame: number | null = null;
let settleTimer: ReturnType<typeof setTimeout> | null = null;
const layoutFrames = new Set<(timestamp: number) => void>();

/** Run an anchor-bearing layout update immediately before the batched read.
 * Normal-flow animations must not depend on the ordering of independent rAFs.
 * A callback requesting another frame is queued for the next publication. */
export function requestAnchorLayoutFrame(update: (timestamp: number) => void) {
    layoutFrames.add(update);
    requestAnchorMeasurements();
}

/** Read the complete current registry, then publish once, before this paint. */
export function requestAnchorMeasurements() {
    if (frame !== null) return;
    frame = requestAnimationFrame((timestamp) => {
        // Requests made by a publication listener belong to the NEXT frame.
        frame = null;
        const updates = [...layoutFrames];
        layoutFrames.clear();
        for (const update of updates) update(timestamp);
        // The SVG spans the body. Share its fractional CSS width with the rail
        // tokens and every owner before reading any positions in this batch.
        const pageWidth = document.body.getBoundingClientRect().width;
        const style = document.documentElement.style;
        if (style.getPropertyValue('--r-page-width') !== `${pageWidth}px`) {
            style.setProperty('--r-page-width', `${pageWidth}px`);
        }
        const next: Record<string, Point> = {};
        for (const [id, owner] of owners) {
            const point = owner.measure(pageWidth);
            if (point && owners.get(id) === owner) next[id] = point;
        }
        const publish = () => {
            window.lineAnchors = next;
            // Publish even if coordinates match: viewport height / drawing budgets
            // may have changed. Do not suppress later font, media or zoom signals.
            window.dispatchEvent(new CustomEvent('anchors-updated', { detail: { timestamp } }));
        };
        // A growing layout and the paths rebuilt from it must reach the same
        // paint. Ordinary measurement requests retain their existing scheduling.
        if (updates.length) flushSync(publish); else publish();
    });
}

export function registerLineAnchor(id: string, measure: Registration['measure']) {
    const owner = { measure };
    if (!owners.size) window.addEventListener('resize', requestAnchorMeasurements);
    owners.set(id, owner);
    requestAnchorMeasurements();
    // Retain the original post-mount settle, shared across the mount batch.
    if (settleTimer !== null) clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
        settleTimer = null;
        requestAnchorMeasurements();
    }, 50);

    return () => {
        if (owners.get(id) !== owner) return;
        owners.delete(id);
        if (window.lineAnchors) delete window.lineAnchors[id];
        requestAnchorMeasurements();
        if (!owners.size) {
            window.removeEventListener('resize', requestAnchorMeasurements);
            if (settleTimer !== null) clearTimeout(settleTimer);
            settleTimer = null;
        }
    };
}
