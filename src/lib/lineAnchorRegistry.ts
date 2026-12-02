type Point = { x: number; y: number };
type Registration = { measure: () => Point | null };

// The latest mounted owner of an ID wins. An older effect's cleanup must never
// delete a replacement registration (including StrictMode setup/cleanup).
const owners = new Map<string, Registration>();
let frame: number | null = null;
let settleTimer: ReturnType<typeof setTimeout> | null = null;

/** Read the complete current registry, then publish once, before this paint. */
export function requestAnchorMeasurements() {
    if (frame !== null) return;
    frame = requestAnimationFrame((timestamp) => {
        // Requests made by a publication listener belong to the NEXT frame.
        frame = null;
        const next: Record<string, Point> = {};
        for (const [id, owner] of owners) {
            const point = owner.measure();
            if (point && owners.get(id) === owner) next[id] = point;
        }
        window.lineAnchors = next;
        // Publish even if coordinates match: viewport height / drawing budgets
        // may have changed. Do not suppress later font, media or zoom signals.
        window.dispatchEvent(new CustomEvent('anchors-updated', { detail: { timestamp } }));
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
