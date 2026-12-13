type Point = { x: number; y: number };

// During staged migration a viewport rail can meet a bounded composition rail.
// Route that existing connector through its empty lead/trail, without introducing
// another config segment, portal, crossing or slowdown phase.
function isRailHandoff(from: Point, to: Point) {
    return Math.abs(to.x - from.x) > .5 && to.y - from.y > .5;
}

export function spineSegmentLength(from: Point, to: Point) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    return isRailHandoff(from, to) ? Math.abs(dx) + dy : Math.hypot(dx, dy);
}

export function spineSegmentPath(from: Point, to: Point) {
    if (isRailHandoff(from, to)) {
        // Transfer at the source Y, then descend. With the existing linear
        // progress-vs-Y mapping this always stays at or ABOVE the live tip.
        return `M ${from.x} ${from.y} L ${to.x} ${from.y} L ${to.x} ${to.y}`;
    }
    return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
}
