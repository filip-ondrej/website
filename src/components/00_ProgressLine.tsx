'use client';

import { useEffect, useLayoutEffect, useState, useRef, useCallback, Fragment } from 'react';
import { generateDynamicPath } from '@/lib/00_generateDynamicPath';
import { linePathConfig as homePath, type PathSegment } from '@/data/00_linePathConfig';
import { archivePath } from '@/app/projects/linePath';
import { collaboratePath } from '@/app/collaborate/linePath';
import { requestAnchorMeasurements } from '@/lib/lineAnchorRegistry';
import { spineSegmentLength, spineSegmentPath } from '@/lib/spineSegmentGeometry';

// useLayoutEffect on the client (re-sync the imperative strokes BEFORE paint, so
// a rebuild re-render never flashes hidden/stale strokes); useEffect during SSR
// where layout effects don't exist.
const useIsomorphicLayoutEffect =
    typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// ====== VISUAL CONFIG ======
const STATIC_LINE_COLOR = 'rgba(47,47,49)'; // faint baseline
const ACTIVE_LINE_COLOR = 'rgb(255,255,255)';       // animated stroke
const STATIC_LINE_WIDTH = 'var(--r-line-static)';
const ACTIVE_LINE_WIDTH = 'var(--r-line-active)';

// how far ahead (in px) we reveal the gray baseline
const BASELINE_REVEAL_AHEAD = 1000;

// Global wheel-scroll speed. 1 = native feel, lower = slower page. Applies on
// top of the per-bubble slow zones (those multiply this further). Tune live —
// but beware going far below ~0.75: the page is long and a recruiter on a
// 90-second budget shouldn't feel like they're wading.
const WHEEL_SPEED = 0.8;

// Stepped-mouse smoothing. Notched wheels teleport in ~100px quanta ("robotic");
// instead of applying the step instantly, we glide the page toward the target
// with this exponential time-constant. Higher = softer/floatier. The page and
// the line tip stay locked together while gliding (the tip derives from the
// live position). Small/fractional input uses a shorter interpolation below.
const WHEEL_SMOOTH_TAU_MS = 110;
// Wheel events need not arrive at the display cadence. Applying trackpad-like
// deltas in the handler held every other frame on a 120Hz display with 60Hz
// input, even when rAF was steady. Keep a short, time-based glide so those
// deltas accumulate without making document movement depend on event timing.
const TRACKPAD_SMOOTH_TAU_MS = 32;
// A delta that is fractional or smaller than this marks the device as a
// trackpad for TRACKPAD_LATCH_MS — retain the shorter glide while latched.
const TRACKPAD_DELTA_MAX = 80;
const TRACKPAD_LATCH_MS = 300;
const TRACKPAD_CONTINUITY_MS = 80;
// Leave ordinary gestures alone; progressively resist fast swipes and a large
// queued lead. Units are raw input px/ms and applied document CSS px.
const TRACKPAD_FREE_SPEED = 2.5;
const TRACKPAD_FREE_LEAD = 120;

function softenExcess(value: number, free: number): number {
    const excess = Math.abs(value) - free;
    if (excess <= 0) return value;
    return Math.sign(value) * (free + excess / (1 + excess / free));
}

// EXTERNAL scrolls (scrollbar drag, keyboard, a native step that slipped the
// hijack) teleport the page in coarse steps we cannot smooth — the user owns
// the position there. Instead the DRAWN tip glides toward its mapped position
// with this time-constant, so the line draws smoothly while the page jumps.
// The wheel path is untouched: our own scrollTo never arms this, so the tip
// stays hard-locked while wheeling. Steady-state lag during a continuous drag
// ≈ drag speed × τ (70ms → ~200px at a brisk 3000px/s drag).
const TIP_CATCHUP_TAU_MS = 70;
// Hard per-PAINTED-FRAME ceiling on the chase step. The exponential alone can
// still leap when a stalled frame lets the gap grow (a % of a big gap is big);
// this bounds every visible frame-to-frame movement outright. 120px/frame ≈
// 7200px/s at 60fps — faster than any human drag, so the lag stays bounded.
const TIP_CATCHUP_MAX_STEP = 120;
// External scroll events closer together than this are one CONTINUOUS motion
// (scrollbar thumb drag, native inertia); farther apart = isolated jump.
const DRAG_CONTINUITY_MS = 200;
// Adaptive drag glide: during continuous drags the chase speeds up with the
// measured drag velocity (cap scales with it, τ shrinks toward this floor),
// so the tip stays smooth (exponential filtering of Chrome's bursty composited
// scroll offsets) but can no longer trail by seconds. τ floor keeps SOME
// filtering even on violent drags — τ→0 would be the hard lock that exposed
// raw event jitter on the owner's machine (2026-07: felt worse, reverted).
const TIP_CATCHUP_MIN_TAU_MS = 30;
// Feel switch for LIVE A/B on a real machine (headless can't judge this):
// ?dragfeel=glide (legacy fixed 70/120) | lock (tip pinned during drags) |
// adaptive (default). Read once at mount.
type DragFeel = 'adaptive' | 'lock' | 'glide';
function readDragFeel(): DragFeel {
    if (typeof window === 'undefined') return 'adaptive';
    const v = new URLSearchParams(window.location.search).get('dragfeel');
    return v === 'lock' || v === 'glide' ? v : 'adaptive';
}

// ---- Tip-in-viewport mapping ----
// Where the tip rides in the viewport as you scroll: it ramps 0 → TIP_BAND_TOP
// over the first TIP_INTRO_VH viewport-heights of scrolling, slides TIP_BAND_TOP
// → TIP_BAND_BOTTOM linearly through the body of the page, then ramps
// TIP_BAND_BOTTOM → 1 over the last TIP_OUTRO_VH. The ramps exist so the tip
// can touch the document's very top and very bottom; inside them it moves
// faster than the scroll (shorter ramp = faster catch-up sprint).
// Band top 0.2 keeps the horizontal crossings high in the viewport so the
// content below them (e.g. the graph) stays fully visible during the slow.
const TIP_BAND_TOP = 0.25;
const TIP_BAND_BOTTOM = 0.75;
const TIP_INTRO_VH = 0.3;
const TIP_OUTRO_VH = 0.3;

// ---- Slow-zone (bubble) geometry ----
// Each bubble's sweep "budget" — the px of page drift during which the
// horizontal finishes drawing — is AUTO-COMPUTED per bubble at rebuild time:
// Most crossings allow enough drift to fit the following drop and margin.
// Long sections can opt out because every extra pixel of tip descent during
// the sweep is a pixel the visible stroke must recover after the corner.
// BUBBLE_MIN_BUDGET prefers a natural drift on crossings whose content
// already fits; short drops can use less to keep both phases valid.
const BUBBLE_MIN_BUDGET = 50;
const BUBBLE_FIT_MARGIN = 48;
// Phase changes are eased over this many px of tip travel (slope-continuous
// mapping: ramp into the sweep, ease through the corner, ramp out at the drop
// end). The plateau speeds are SOLVED so the line still advances exactly 1px
// of sweep input distance per 1px of wheel input overall, the horizontal still completes
// exactly at the corner, and the vertical still lands exactly at the drop end.
const BUBBLE_EASE_RAMP = 30;

// ====== TYPES ======
type AnchorPoint = { x: number; y: number };
type AnchorsMap = Record<string, AnchorPoint>;

// Select from the same measured snapshot as the SVG. The layout persists
// across client navigation, so never overwrite the homepage configuration.
function pathFor(anchors?: AnchorsMap) {
    if (anchors?.['collaborate-top']) return collaboratePath;
    return anchors?.['archive-top'] ? archivePath : homePath;
}

// One linear-slope piece of a bubble's path-vs-tip mapping. Over tip travel
// [y0, y1] (local, from bubble start) the draw speed (px of path per px of tip)
// goes linearly s0 → s1; S0 = total path drawn at y0. Slope-continuity across
// pieces is what makes the page speed (= input × 1/s) free of steps.
type SlopePiece = { y0: number; y1: number; s0: number; s1: number; S0: number };

type Bubble = {
    startY: number;
    endY: number;
    horizY: number;
    horizWidth: number;
    sweepInputLength: number;
    dropLen: number;
    // px of tip descent allocated to drawing the horizontal (phase 1); the
    // horizontal completes EXACTLY here (the corner).
    budget: number;
    // slope-continuous mapping pieces covering [0, dropLen]
    pieces: SlopePiece[];
    horizontalSegIndex: number;
    postVerticalSegIndex: number;
    maxOwnedIndex: number;
};

// Draw speed (px path / px tip) at local tip position y.
function bubbleSlopeAt(bubble: Bubble, y: number): number {
    const ps = bubble.pieces;
    for (const p of ps) {
        if (y <= p.y1 || p === ps[ps.length - 1]) {
            const span = p.y1 - p.y0;
            const t = span <= 0 ? 1 : clamp((y - p.y0) / span, 0, 1);
            return p.s0 + (p.s1 - p.s0) * t;
        }
    }
    return 1;
}

// Total path drawn (px) after y px of local tip travel — piecewise-quadratic
// integral of the slope pieces.
function bubblePathCoveredAt(bubble: Bubble, y: number): number {
    const ps = bubble.pieces;
    const last = ps[ps.length - 1];
    if (y >= last.y1) return last.S0 + ((last.s0 + last.s1) / 2) * (last.y1 - last.y0);
    for (const p of ps) {
        if (y <= p.y1 || p === last) {
            const span = p.y1 - p.y0;
            const t = span <= 0 ? 0 : clamp((y - p.y0) / span, 0, 1);
            const sHere = p.s0 + (p.s1 - p.s0) * t;
            return p.S0 + ((p.s0 + sHere) / 2) * (y - p.y0);
        }
    }
    return 0;
}

type BubbleRuntimeState = {
    bubble: Bubble | null;
    isActive: boolean;
    scrollMult: number;
};

declare global {
    interface Window {
        lineAnchors?: AnchorsMap;
        progressTipY?: number;     // <— add this
    }
}

// ====== HELPERS ======

function clamp(v: number, min: number, max: number) {
    return Math.max(min, Math.min(max, v));
}

function dist(a: AnchorPoint, b: AnchorPoint) {
    return spineSegmentLength(a, b);
}

// ---- Tip mapping (module scope: the scroll loop AND computeBubbles use it) ----
function viewportPosAt(pageY: number, vh: number, docH: number): number {
    const maxScrollForVP = docH - vh;
    // A compact subpage can fit in one viewport. Where the two ramps
    // would overlap, use the available travel without a jump between them.
    if ((window.lineAnchors?.['archive-top'] || window.lineAnchors?.['collaborate-top']) &&
        maxScrollForVP <= vh * (TIP_INTRO_VH + TIP_OUTRO_VH)) {
        return maxScrollForVP > 0 ? clamp(pageY / maxScrollForVP, 0, 1) : 1;
    }
    const introEnd = vh * TIP_INTRO_VH;
    const normalEnd = maxScrollForVP - vh * TIP_OUTRO_VH;

    let vpPos = 0;
    if (pageY <= introEnd) {
        vpPos = (pageY / introEnd) * TIP_BAND_TOP;
    } else if (pageY <= normalEnd) {
        const norm = (pageY - introEnd) / (normalEnd - introEnd);
        vpPos = TIP_BAND_TOP + norm * (TIP_BAND_BOTTOM - TIP_BAND_TOP);
    } else {
        const outro = (pageY - normalEnd) / (vh * TIP_OUTRO_VH);
        vpPos = TIP_BAND_BOTTOM + outro * (1 - TIP_BAND_BOTTOM);
    }
    return clamp(vpPos, 0, 1);
}

function tipAt(pageY: number, vh: number, docH: number): number {
    return pageY + vh * viewportPosAt(pageY, vh, docH);
}

function segmentIsWithinRevealRange(
    tipY: number,
    fromA: AnchorPoint,
    toA: AnchorPoint,
    aheadPx: number
): boolean {
    const segMinY = Math.min(fromA.y, toA.y);
    return segMinY <= tipY + aheadPx;
}

// Build slowdown "bubbles" for each horizontal+down pair
function computeBubbles(anchors: AnchorsMap | undefined, linePathConfig: PathSegment[]): Bubble[] {
    if (!anchors) return [];

    const bubbles: Bubble[] = [];

    for (let i = 0; i < linePathConfig.length; i++) {
        const seg = linePathConfig[i];
        if (seg.type !== 'horizontal') continue;

        const fromA = anchors[seg.from];
        const toA = anchors[seg.to];
        if (!fromA || !toA) continue;

        const horizWidth = Math.abs(toA.x - fromA.x);
        const horizY = fromA.y;

        // find attached downward leg after this horizontal
        let postVerticalSegIndex = -1;
        let dropLen = 0;

        for (let j = i + 1; j < linePathConfig.length; j++) {
            const seg2 = linePathConfig[j];
            if (seg2.type !== 'vertical') continue;

            const f2 = anchors[seg2.from];
            const t2 = anchors[seg2.to];
            if (!f2 || !t2) continue;

            const startsAtEitherEnd =
                (Math.abs(f2.x - toA.x) < 0.5 && Math.abs(f2.y - toA.y) < 0.5) ||
                (Math.abs(f2.x - fromA.x) < 0.5 && Math.abs(f2.y - fromA.y) < 0.5);

            const goesDown = t2.y > f2.y;

            if (startsAtEitherEnd && goesDown) {
                postVerticalSegIndex = j;
                dropLen = t2.y - f2.y;
                break;
            }
        }

        if (postVerticalSegIndex === -1 || dropLen <= 0.5) continue;

        // ---- auto-budget: exactly the sweep drift this section needs ----
        // Fit target = the drop's end plus a visual margin; the budget is the
        // tip travel after which that target sits at the viewport bottom. If
        // the target already fits when the sweep starts, keep a small natural
        // drift (min); never let the sweep eat more than half the drop.
        const vh = window.innerHeight;
        const docH = document.documentElement.scrollHeight;
        // The same portrait crossing must not consume only its narrow-axis
        // width of input. Normalize its sweep to the viewport's long axis;
        // landscape/desktop retains exactly its existing input distance.
        const sweepInputLength = horizWidth * Math.max(1, vh / window.innerWidth);
        const fitTarget = horizY + dropLen + BUBBLE_FIT_MARGIN;
        const pFit = Math.max(0, fitTarget - vh);
        // Fitting an entire responsive graph can push the corner offscreen.
        // Use the ordinary crossing drift there and retain both phase guards.
        const budgetNeeded = seg.fitDropDuringSweep === false
            ? BUBBLE_MIN_BUDGET
            : tipAt(pFit, vh, docH) - horizY;
        // A tall portrait drop cannot lend half its height to a short sweep:
        // that makes s1 clamp to s2, over-integrates the horizontal and finishes
        // it early. Bound drift by both phase lengths (also honor short drops
        // when their half-height is below the preferred minimum).
        const requestedBudget = clamp(budgetNeeded, BUBBLE_MIN_BUDGET, dropLen * 0.5);
        const requestedRamp = Math.max(0, Math.min(BUBBLE_EASE_RAMP, requestedBudget / 3, (dropLen - requestedBudget) / 3));
        const requestedDropSlope = (dropLen - requestedRamp / 2) / (dropLen - requestedBudget - requestedRamp / 2);
        const minimumSweep = requestedBudget * requestedDropSlope + requestedRamp * (1 - requestedDropSlope) / 2;
        const budget = requestedBudget >= dropLen || minimumSweep > sweepInputLength
            ? Math.min(dropLen * 0.5, sweepInputLength * 0.5, requestedBudget)
            : requestedBudget;

        // ---- slope-continuous mapping (see SlopePiece) ----
        // Plateau speeds are SOLVED so that: path drawn over [0, budget] ==
        // horizWidth (the corner lands exactly at the corner), path drawn over
        // [budget, dropLen] == dropLen (the vertical lands exactly at the drop
        // end), and the slope enters/exits at 1 (no page-speed step against
        // the free vertical outside the bubble).
        const B = budget;
        const D = dropLen;
        const W = sweepInputLength;
        const r = Math.max(0, Math.min(BUBBLE_EASE_RAMP, B / 3, (D - B) / 3));
        // phase 2: r-wide exit ramp s2→1 ending at D
        const s2 = Math.max(1, (D - r / 2) / (D - B - r / 2));
        // phase 1: r-wide entry ramp 1→s1, plateau, r-wide corner ramp s1→s2
        const s1 = Math.max(s2, (W - (r * (1 + s2)) / 2) / (B - r));

        const pieces: SlopePiece[] = [];
        let S0 = 0;
        const pushPiece = (y0: number, y1: number, sa: number, sb: number) => {
            if (y1 - y0 <= 0) return;
            pieces.push({ y0, y1, s0: sa, s1: sb, S0 });
            S0 += ((sa + sb) / 2) * (y1 - y0);
        };
        pushPiece(0, r, 1, s1);              // ease into the sweep
        pushPiece(r, B - r, s1, s1);         // sweep plateau
        pushPiece(B - r, B, s1, s2);         // ease through the corner
        pushPiece(B, D - r, s2, s2);         // drop plateau
        pushPiece(D - r, D, s2, 1);          // ease out at the drop end

        const maxOwnedIndex = Math.max(i, postVerticalSegIndex);

        bubbles.push({
            startY: horizY,
            endY: horizY + dropLen,
            horizY,
            horizWidth,
            sweepInputLength,
            dropLen,
            budget,
            pieces,
            horizontalSegIndex: i,
            postVerticalSegIndex,
            maxOwnedIndex,
        });
    }

    bubbles.sort((a, b) => a.startY - b.startY);
    return bubbles;
}

function getActiveBubbleAtY(y: number, bubbles: Bubble[]): Bubble | null {
    for (const b of bubbles) {
        if (y >= b.startY && y <= b.endY) return b;
    }
    return null;
}

function getBubbleBySegIndex(segIndex: number, bubbles: Bubble[]): Bubble | null {
    for (const b of bubbles) {
        if (
            b.horizontalSegIndex === segIndex ||
            b.postVerticalSegIndex === segIndex
        ) {
            return b;
        }
    }
    return null;
}

/**
 * bubblePathProgress
 * Slope-continuous two-phase mapping (see computeBubbles). The horizontal
 * draws over the first `budget` px of tip descent and completes exactly at
 * the corner; the vertical then draws near-1:1 and lands exactly at the drop
 * end. Progress is derived from the integrated slope curve, so there are no
 * speed steps anywhere — including against the free line outside the bubble.
 */
function bubblePathProgress(
    bubble: Bubble,
    tipY: number
): { horizProg: number; vertProg: number } {
    const { sweepInputLength, dropLen } = bubble;
    const localY = clamp(tipY - bubble.startY, 0, dropLen);
    const covered = bubblePathCoveredAt(bubble, localY);

    if (covered <= sweepInputLength || sweepInputLength === 0) {
        const horizProg = sweepInputLength === 0 ? 1 : clamp(covered / sweepInputLength, 0, 1);
        return { horizProg, vertProg: 0 };
    }
    const vertProg = clamp((covered - sweepInputLength) / dropLen, 0, 1);
    return { horizProg: 1, vertProg };
}

/**
 * getBubbleRuntimeState
 * While tip is inside a bubble:
 *  - scroll is slowed via scrollMult in wheel handler
 *  - we also use bubble.maxOwnedIndex to lock future segments
 */
function getBubbleRuntimeState(
    tipY: number,
    bubbles: Bubble[]
): BubbleRuntimeState {
    const bubble = getActiveBubbleAtY(tipY, bubbles);

    if (!bubble) {
        return { bubble: null, isActive: false, scrollMult: 1 };
    }

    // if we've basically hit the bottom of the bubble, unlock
    if (tipY >= bubble.endY - 0.5) {
        return { bubble, isActive: false, scrollMult: 1 };
    }

    // The page slowdown is the exact reciprocal of the draw speed at this tip
    // position, so progress uses a constant sweep input distance per pixel of
    // wheel input (portrait normalizes the horizontal to the long axis).
    // Because the slope curve is continuous, the
    // page speed has no steps either (it ramps in/out and through the corner).
    const localY = tipY - bubble.startY;
    const scrollMult = clamp(1 / bubbleSlopeAt(bubble, localY), 0.02, 1);

    return {
        bubble,
        isActive: true,
        scrollMult,
    };
}

/**
 * getSegmentLogicalProgress
 */
function getSegmentLogicalProgress(
    linePathConfig: PathSegment[],
    segIndex: number,
    tipY: number,
    anchors: AnchorsMap | undefined,
    bubbles: Bubble[]
): number {
    if (!anchors) return 0;

    const cfg = linePathConfig[segIndex];
    const fromA = anchors[cfg.from];
    const toA = anchors[cfg.to];
    if (!cfg || !fromA || !toA) return 0;

    const bubble = getBubbleBySegIndex(segIndex, bubbles);
    if (bubble) {
        if (tipY < bubble.startY) return 0;
        if (tipY >= bubble.endY) return 1;

        const { horizProg, vertProg } = bubblePathProgress(bubble, tipY);

        if (segIndex === bubble.horizontalSegIndex) return horizProg;
        if (segIndex === bubble.postVerticalSegIndex) return vertProg;

        return 0;
    }

    // non-bubble fallback
    const segStartY = Math.min(fromA.y, toA.y);
    const segEndY = Math.max(fromA.y, toA.y);
    const h = segEndY - segStartY;
    if (h === 0) return 1;

    return clamp((tipY - segStartY) / h, 0, 1);
}

/**
 * clampProgressByTip
 * White cable (active stroke) is never allowed to "draw past" the tip.
 */
function clampProgressByTip(
    rawProg: number,
    fromA: AnchorPoint,
    toA: AnchorPoint,
    tipY: number
): number {
    const dy = toA.y - fromA.y;

    // horizontal / upward segments can't go "below tip", so raw is fine
    if (Math.abs(dy) < 0.0001) {
        return clamp(rawProg, 0, 1);
    }

    // downward segment: clamp
    if (dy > 0) {
        const startY = fromA.y;
        const revealedY = startY + dy * rawProg;
        if (revealedY > tipY) {
            const allowedDy = tipY - startY;
            const progAllowed = allowedDy / dy;
            return clamp(progAllowed, 0, 1);
        }
    }

    return clamp(rawProg, 0, 1);
}

/**
 * canDrawSegment
 */
function canDrawSegment(
    linePathConfig: PathSegment[],
    segIndex: number,
    tipY: number,
    anchors: AnchorsMap | undefined,
    bubbles: Bubble[],
    runtime: BubbleRuntimeState
): boolean {
    if (!anchors) return false;

    let maxAllowed = Infinity;
    if (runtime.isActive && runtime.bubble) {
        maxAllowed = runtime.bubble.maxOwnedIndex;
    }
    if (segIndex > maxAllowed) return false;

    for (let i = 0; i < segIndex; i++) {
        if (i <= maxAllowed) {
            const prevProg = getSegmentLogicalProgress(linePathConfig, i, tipY, anchors, bubbles);
            if (prevProg < 0.999) {
                return false;
            }
        }
    }

    return true;
}

/**
 * getLastAnchorAndBottomTail
 */
function getLastAnchorAndBottomTail(
    anchors: AnchorsMap | undefined
): { tailFrom: AnchorPoint | null; tailTo: AnchorPoint | null } {
    if (!anchors) {
        return { tailFrom: null, tailTo: null };
    }

    let deepestId: string | null = null;
    let deepestY = -Infinity;

    for (const [id, pt] of Object.entries(anchors)) {
        if (pt.y > deepestY) {
            deepestY = pt.y;
            deepestId = id;
        }
    }

    if (!deepestId) {
        return { tailFrom: null, tailTo: null };
    }

    const fromA = anchors[deepestId];
    if (!fromA) {
        return { tailFrom: null, tailTo: null };
    }

    const bottomY = document.documentElement.scrollHeight;
    const tailFrom = { x: fromA.x, y: fromA.y };
    const tailTo = { x: fromA.x, y: bottomY };

    if (tailTo.y <= tailFrom.y + 0.5) {
        return { tailFrom: null, tailTo: null };
    }

    return { tailFrom, tailTo };
}

// ====== COMPONENT ======
export function ProgressLine() {
    // The tip lives in a REF, not state. Routing it through setState meant React
    // re-reconciled the whole SVG at least a frame behind the page move, so the
    // drawn tip trailed the scroll during fast wheeling and visibly "caught up"
    // on stop. The rAF loop now writes stroke attributes imperatively (see
    // drawFrame) in the same frame as the scroll — the tip is ALWAYS at the
    // scroll position. React only re-renders on rebuilds (anchors/resize).
    const tipYRef = useRef(0);

    const [, setPathData] = useState<{
        pathString: string;
        totalLength: number;
        segmentData: {
            length: number;
            scrollMultiplier: number;
            sectionNumber: number;
            type: string;
        }[];
        minY: number;
        maxY: number;
    }>({
        pathString: '',
        totalLength: 0,
        segmentData: [],
        minY: 0,
        maxY: 0,
    });

    const bubblesRef = useRef<Bubble[]>([]);

    // Fractional integration position; retain subpixel remainder even when the
    // browser quantizes the applied document position to a device pixel.
    const pageScrollRef = useRef(0);
    // where the page WANTS to be, after the existing bubble slowdown mapping
    const targetScrollRef = useRef(0);
    // last time we saw a trackpad-like delta (fractional / small) — while
    // latched, wheel steps use the shorter glide
    const trackpadTsRef = useRef(0);
    // true while the drawn tip is catching up to an EXTERNAL scroll jump
    // (scrollbar drag / keyboard) — armed by handleScroll, cleared on arrival
    const tipCatchupRef = useRef(false);
    // timestamp of the previous EXTERNAL scroll event — used to tell a
    // continuous drag (scrollbar thumb) from an isolated jump (PgDn, track
    // click), and to expire the velocity estimate below.
    const externalTsRef = useRef(0);
    // EMA of external scroll speed (px/ms) while events stream in — drives the
    // adaptive catch-up (cap and τ scale with how fast the user is dragging).
    const externalVelRef = useRef(0);
    const externalYRef = useRef<number | null>(null);
    const dragFeelRef = useRef<DragFeel>('adaptive');
    // The browser-applied value of OUR last scrollTo — handleScroll uses it to
    // recognize our own scroll echoes precisely. (A position-diff tolerance
    // was used before, but it QUANTIZED slow scrollbar drags to ~3px steps.)
    const selfScrollYRef = useRef<number | null>(null);

    // force one imperative redraw even if the tip didn't move (after rebuilds)
    const needsRedrawRef = useRef(true);

    // Imperative draw targets, indexed by config segment index. Callback refs
    // null them on unmount; drawFrame skips null entries.
    const baselineRefs = useRef<(SVGPathElement | null)[]>([]);
    const activeRefs = useRef<(SVGPathElement | null)[]>([]);
    const introActiveRef = useRef<SVGPathElement | null>(null);
    const tailBaselineRef = useRef<SVGPathElement | null>(null);
    const tailActiveRef = useRef<SVGPathElement | null>(null);

    // Tail geometry captured at render time — the per-frame draw must NOT re-read
    // document.scrollHeight (forced-layout risk). Any real height change re-renders
    // via the settle observer, refreshing this.
    const tailGeomRef = useRef<{ tailFrom: AnchorPoint; tailTo: AnchorPoint } | null>(null);

    // ---- LAYOUT SYNC ----
    const rebuildAll = useCallback(() => {
        const path = pathFor(window.lineAnchors);
        const newPath = generateDynamicPath(path);
        setPathData(newPath);

        if (typeof window !== 'undefined' && window.lineAnchors) {
            bubblesRef.current = computeBubbles(window.lineAnchors, path);
        } else {
            bubblesRef.current = [];
        }
        needsRedrawRef.current = true;
    }, []);

    useEffect(() => {
        const t = setTimeout(requestAnchorMeasurements, 100);
        // The registry measures all owners and publishes at most once per frame.
        // Rebuild in that callback, retaining the same-paint layout-effect draw.
        window.addEventListener('anchors-updated', rebuildAll);
        window.addEventListener('resize', requestAnchorMeasurements);
        return () => {
            clearTimeout(t);
            window.removeEventListener('anchors-updated', rebuildAll);
            window.removeEventListener('resize', requestAnchorMeasurements);
        };
    }, [rebuildAll]);

    // ---- RE-MEASURE ON ANY LAYOUT SETTLE (not just window resize) ----
    // The registry captures Y on mount / +50ms / resize, so any later layout
    // shift after that — web-font swap, images decoding, the fluid timeline height
    // settling, the loader dismissing — moves content while the spine keeps the
    // stale positions, leaving it misaligned (running long, cutting through the next
    // title) until the user happens to resize. We watch the document height and, on a
    // real change, nudge the existing resize consumers and the batched registry,
    // so the spine self-heals the moment the page settles.
    useEffect(() => {
        if (typeof window === 'undefined') return;

        let raf = 0;
        let lastW = document.body.getBoundingClientRect().width;
        let lastH = document.documentElement.scrollHeight;

        const nudge = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
        };

        // Re-measure on ANY viewport-geometry change — WIDTH as well as height. Height
        // catches late layout shifts (font swap, images, fluid heights settling); WIDTH
        // catches window maximize/restore and — critically — browser zoom, which changes
        // the root element's CSS-pixel width but in several browsers does NOT fire a
        // window 'resize' event. Without the width check the CSS content rescaled while
        // the JS-measured spine kept stale anchor positions until a manual drag.
        // The delta guard ignores sub-pixel noise and prevents ResizeObserver feedback
        // loops (re-measuring is read-only; the absolutely-positioned spine SVG doesn't
        // change the root/body box).
        const check = () => {
            const w = document.body.getBoundingClientRect().width;
            const h = document.documentElement.scrollHeight;
            if (Math.abs(w - lastW) < 1 && Math.abs(h - lastH) < 1) return;
            lastW = w;
            lastH = h;
            nudge();
        };
        const ro = new ResizeObserver(check);
        ro.observe(document.body);
        ro.observe(document.documentElement);   // its CSS-px width shrinks on zoom

        // Pinch / browser zoom mutates the visual viewport without always firing a
        // window 'resize'; listen to it directly as a second safety net.
        const vv = window.visualViewport;
        vv?.addEventListener('resize', nudge);

        // Web-font swap is the most common late shift; re-measure once it's ready.
        if (document.fonts?.ready) {
            document.fonts.ready.then(nudge).catch(() => {});
        }

        // Backstop after all images/resources have loaded.
        const onLoad = () => nudge();
        window.addEventListener('load', onLoad);

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            vv?.removeEventListener('resize', nudge);
            window.removeEventListener('load', onLoad);
        };
    }, []);

    // ---- PER-FRAME IMPERATIVE DRAW ----
    // Everything tip-dependent is written straight to the SVG DOM here, bypassing
    // React. Within one browser frame: the wheel handler moves the scroll → this
    // runs from rAF (pre-paint) → ONE paint shows page + tip together. React
    // reconciliation (state → diff → commit) added ≥1 frame of tip lag, visible
    // as the line trailing the scroll and catching up on stop.
    const drawFrame = useCallback(() => {
        const anchors = window.lineAnchors;
        if (!anchors) return;
        const linePathConfig = pathFor(anchors);

        const tipY = tipYRef.current;
        const bubbles = bubblesRef.current;
        const runtime = getBubbleRuntimeState(tipY, bubbles);

        // Intro stub active
        const introEl = introActiveRef.current;
        if (introEl) {
            const firstA = linePathConfig.length > 0 ? anchors[linePathConfig[0].from] : undefined;
            if (firstA) {
                const introFrom = { x: firstA.x, y: 0 };
                const introTo = { x: firstA.x, y: firstA.y };
                const stubLen = dist(introFrom, introTo);
                const stubRawProg =
                    introTo.y > introFrom.y
                        ? clamp((tipY - introFrom.y) / (introTo.y - introFrom.y), 0, 1)
                        : 1;
                const stubProg = clampProgressByTip(stubRawProg, introFrom, introTo, tipY);
                introEl.style.display = '';
                introEl.setAttribute('stroke-dasharray', String(stubLen));
                introEl.setAttribute('stroke-dashoffset', String(stubLen * (1 - stubProg)));
            } else {
                introEl.style.display = 'none';
            }
        }

        // Real segments (baseline reveal + active stroke), same math as before —
        // only the write target changed (DOM attributes instead of React state).
        for (let i = 0; i < linePathConfig.length; i++) {
            const seg = linePathConfig[i];
            const fromA = anchors[seg.from];
            const toA = anchors[seg.to];
            const baseEl = baselineRefs.current[i];
            const activeEl = activeRefs.current[i];

            if (!fromA || !toA) {
                if (baseEl) baseEl.style.display = 'none';
                if (activeEl) activeEl.style.display = 'none';
                continue;
            }

            if (baseEl) {
                const showBaseline =
                    i === 0 ||
                    segmentIsWithinRevealRange(tipY, fromA, toA, BASELINE_REVEAL_AHEAD);
                baseEl.style.display = showBaseline ? '' : 'none';
            }

            if (activeEl) {
                let show = canDrawSegment(linePathConfig, i, tipY, anchors, bubbles, runtime);

                // don't animate a future segment until tip reached its Y,
                // except index 0 which can start immediately.
                if (show && i !== 0 && tipY < Math.min(fromA.y, toA.y)) show = false;

                const segLen = dist(fromA, toA);
                let finalProg = 0;
                if (show && segLen > 0) {
                    finalProg = clampProgressByTip(
                        getSegmentLogicalProgress(linePathConfig, i, tipY, anchors, bubbles),
                        fromA,
                        toA,
                        tipY
                    );
                }
                if (finalProg <= 0) show = false;

                activeEl.style.display = show ? '' : 'none';
                if (show) {
                    activeEl.setAttribute('stroke-dasharray', String(segLen));
                    activeEl.setAttribute('stroke-dashoffset', String(segLen * (1 - finalProg)));
                }
            }
        }

        // Bottom tail (geometry captured at render — see tailGeomRef)
        const tg = tailGeomRef.current;
        const tailBaseEl = tailBaselineRef.current;
        const tailActiveEl = tailActiveRef.current;
        if (tg) {
            const tailVisible = segmentIsWithinRevealRange(
                tipY,
                tg.tailFrom,
                tg.tailTo,
                BASELINE_REVEAL_AHEAD
            );
            if (tailBaseEl) tailBaseEl.style.display = tailVisible ? '' : 'none';

            const lastSegIndex = linePathConfig.length - 1;
            const lastDone =
                lastSegIndex >= 0 &&
                getSegmentLogicalProgress(linePathConfig, lastSegIndex, tipY, anchors, bubbles) >= 0.999;

            const tailAnimatedVisible = tailVisible && lastDone;
            if (tailActiveEl) {
                tailActiveEl.style.display = tailAnimatedVisible ? '' : 'none';
                if (tailAnimatedVisible) {
                    const totalTailY = tg.tailTo.y - tg.tailFrom.y;
                    const rawTailProg =
                        totalTailY > 0 ? clamp((tipY - tg.tailFrom.y) / totalTailY, 0, 1) : 1;
                    const tailProg = clampProgressByTip(rawTailProg, tg.tailFrom, tg.tailTo, tipY);
                    const tailLen = dist(tg.tailFrom, tg.tailTo);
                    tailActiveEl.setAttribute('stroke-dasharray', String(tailLen));
                    tailActiveEl.setAttribute('stroke-dashoffset', String(tailLen * (1 - tailProg)));
                }
            }
        } else {
            if (tailBaseEl) tailBaseEl.style.display = 'none';
            if (tailActiveEl) tailActiveEl.style.display = 'none';
        }
    }, []);

    // ---- SCROLL + RAF LOOP (bubble slowdown + input interpolation) ----
    // All controlled input accumulates into the fractional target. Only rAF
    // writes document scrolling, then draws from the browser-applied position.
    useEffect(() => {
        let rafId: number;
        let scrollTau = WHEEL_SMOOTH_TAU_MS;
        let touchpadInputTs = -Infinity;
        let touchpadSpeed = 0;

        // module-scope tip mapping (shared with computeBubbles' auto-budget)
        const computeViewportPos = (pageY: number) =>
            viewportPosAt(pageY, window.innerHeight, document.documentElement.scrollHeight);

        const handleWheel = (e: WheelEvent) => {
            // Yield to any full-screen overlay: while a scroll lock is active (see
            // useScrollLock) we do NOT hijack the wheel, so the overlay scrolls natively.
            // This replaces the old per-modal stopPropagation guards — new overlays get
            // correct scrolling for free just by locking.
            if (document.documentElement.hasAttribute('data-scroll-locked')) return;

            // Chrome delivers NON-cancelable wheel events during aggressive
            // gestures (the compositor has already committed a native scroll;
            // preventDefault is silently ignored). Applying our scrollTo on top
            // of that incoming native step moved the page TWICE per notch — felt
            // as a jerk/lag impulse exactly on sharp flicks. Skip those events:
            // the native step lands, handleScroll adopts it into pageScrollRef,
            // and the next cancelable event resumes control.
            if (!e.cancelable) return;

            e.preventDefault();

            const vh = window.innerHeight;
            const docH = document.documentElement.scrollHeight;
            const maxScroll = docH - vh;

            // Normalize the delta to PIXELS: Firefox reports wheel deltas in
            // LINES (deltaMode 1, ~3 per notch) — used raw, scrolling there was
            // near-frozen. 40px/line ≈ one Chrome notch (120px) per FF notch.
            let rawDelta = e.deltaY;
            if (e.deltaMode === 1) rawDelta *= 40;
            else if (e.deltaMode === 2) rawDelta *= vh;

            // clamp delta a bit so we don't jump crazy amounts
            let delta = clamp(rawDelta, -150, 150);

            // Device detection. Trackpads stream fractional / small deltas at
            // high rate; notched mice fire integer ~100/120px quanta. Anything
            // trackpad-like latches the short glide for a moment so a stray
            // integer delta mid-gesture can't select the longer mouse glide.
            const now = performance.now();
            const trackpadLike =
                e.deltaMode === 0 &&
                (!Number.isInteger(e.deltaY) || Math.abs(rawDelta) < TRACKPAD_DELTA_MAX);
            // Fast touchpad swipes often become large integer deltas. Keep an
            // established gesture latched while that pixel stream continues;
            // sparse mouse notches must not keep refreshing the latch.
            const continuingTouchpad =
                e.deltaMode === 0 &&
                now - trackpadTsRef.current <= TRACKPAD_LATCH_MS &&
                now - touchpadInputTs < TRACKPAD_CONTINUITY_MS;
            if (trackpadLike || continuingTouchpad) trackpadTsRef.current = now;
            const glide = !trackpadLike && now - trackpadTsRef.current > TRACKPAD_LATCH_MS;
            scrollTau = glide ? WHEEL_SMOOTH_TAU_MS : TRACKPAD_SMOOTH_TAU_MS;
            tipCatchupRef.current = false;

            if (!glide) {
                const elapsed = now - touchpadInputTs;
                const dtInput = elapsed < TRACKPAD_LATCH_MS ? Math.max(1, elapsed) : 1000 / 60;
                const speed = Math.abs(rawDelta) / dtInput;
                // A short rate average avoids responding to event-delivery jitter.
                touchpadSpeed = elapsed < TRACKPAD_LATCH_MS
                    ? touchpadSpeed + (speed - touchpadSpeed) * (1 - Math.exp(-dtInput / 40))
                    : speed;
                touchpadInputTs = now;
                if (touchpadSpeed > TRACKPAD_FREE_SPEED) {
                    delta = clamp(rawDelta * softenExcess(touchpadSpeed, TRACKPAD_FREE_SPEED) / touchpadSpeed, -150, 150);
                }
                // Reversing the gesture brakes queued movement immediately.
                if (delta * (targetScrollRef.current - pageScrollRef.current) < 0) {
                    targetScrollRef.current = pageScrollRef.current;
                }
            }

            // Advance the target through the bubble field PIECEWISE: the slow
            // factor is re-sampled every few px of travel, so one big delta can
            // no longer punch across a slow-zone boundary at full speed (the old
            // single-sample version created a visible speed step at crossings).
            // Portrait title drops have ramps shorter than 12px. A coarse
            // entry step can cross the entire ramp before sampling its slope.
            // 2px retains all input within the existing 64-step guard (120px
            // maximum after WHEEL_SPEED); landscape keeps its accepted step.
            const CHUNK = vh > window.innerWidth ? 2 : 12;
            let remaining = delta * WHEEL_SPEED;
            let page = targetScrollRef.current;
            let guard = 64;
            while (Math.abs(remaining) > 0.01 && guard-- > 0) {
                const step = clamp(remaining, -CHUNK, CHUNK);
                const tip = page + vh * computeViewportPos(page);
                const mult = getBubbleRuntimeState(tip, bubblesRef.current).scrollMult;
                page = clamp(page + step * mult, 0, maxScroll);
                remaining -= step;
                if (page === 0 || page === maxScroll) break;
            }
            if (!glide) {
                page = pageScrollRef.current + softenExcess(page - pageScrollRef.current, TRACKPAD_FREE_LEAD);
            }
            targetScrollRef.current = page;
        };

        const handleScroll = () => {
            // While the collaborations rail is armed (data-rail-hijack), NO
            // outside scroll may move the page: Chrome can deliver non-cancelable
            // wheel events during aggressive gestures (preventDefault is ignored,
            // one native step slips through) — snap straight back instead.
            if (document.documentElement.hasAttribute('data-rail-hijack')) {
                if (Math.abs((window.scrollY || 0) - pageScrollRef.current) >= 1) {
                    window.scrollTo(0, pageScrollRef.current);
                    selfScrollYRef.current = window.scrollY;
                }
                return;
            }
            // Compare against the applied value, not a +/-1px tolerance around
            // the requested fraction: even a small external move must be adopted.
            // Our own scrollTo echoes are skipped. Everything else (scrollbar
            // drag, keyboard, a native wheel step that slipped through) adopts
            // immediately and EXACTLY — no tolerance against the canonical ref,
            // which used to quantize slow scrollbar drags into visible ~3px
            // steps. The drawn tip then GLIDES to the new mapped position (see
            // tipCatchupRef) instead of teleporting with the jump.
            const current = window.scrollY || window.pageYOffset || 0;
            const self = selfScrollYRef.current;
            if (self !== null && current === self) return;

            pageScrollRef.current = current;
            targetScrollRef.current = current;

            // Drag feel (V7 §2.7). The trade: exponential smoothing filters
            // Chrome's bursty composited-scroll offsets but trails a moving
            // thumb by speed×τ (measured ~2000px + ~0.6s late at fixed 70/120);
            // hard-locking has zero lag but exposes the raw event jitter
            // (owner-tested: worse). Default 'adaptive' keeps the filter and
            // scales its speed with a live drag-velocity estimate.
            const nowTs = performance.now();
            const dtE = nowTs - externalTsRef.current;
            const isolated = dtE > DRAG_CONTINUITY_MS;
            if (!isolated && dtE > 0 && externalYRef.current !== null) {
                const v = Math.abs(current - externalYRef.current) / dtE;
                externalVelRef.current = externalVelRef.current * 0.7 + v * 0.3;
            } else {
                externalVelRef.current = 0;
            }
            externalTsRef.current = nowTs;
            externalYRef.current = current;
            tipCatchupRef.current =
                dragFeelRef.current === 'lock' ? isolated : true;
        };

        // Programmatic navigation (navbar links, back-to-top). Feeds the SAME
        // glide as stepped-mouse wheel input: the rAF eases the page to the
        // target while the tip stays hard-locked to the live position — page
        // and line arrive together in every frame. Native smooth scrollTo went
        // down the EXTERNAL path instead, where the tip's catch-up cap
        // (TIP_CATCHUP_MAX_STEP px/frame) turned a long jump into seconds of
        // trailing line. Reduced motion: the glide's alpha=1 makes it instant.
        const handleNavigate = (e: Event) => {
            if (
                document.documentElement.hasAttribute('data-scroll-locked') ||
                document.documentElement.hasAttribute('data-rail-hijack')
            ) {
                return;
            }
            const top = (e as CustomEvent<{ top?: number }>).detail?.top;
            if (typeof top !== 'number' || !Number.isFinite(top)) return;
            const maxScroll =
                document.documentElement.scrollHeight - window.innerHeight;
            targetScrollRef.current = clamp(top, 0, Math.max(0, maxScroll));
            scrollTau = WHEEL_SMOOTH_TAU_MS;
            tipCatchupRef.current = false;
        };

        let lastDrawnTip = -1;
        let lastRafTs = -1;
        let lastPublishedScroll = -1;
        const scrollFrameEvent = new Event('spine-scroll-frame');
        const tipFrameEvent = new Event('spine-tip-frame');
        const reduceMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

        const raf = (ts: number) => {
            const dt = lastRafTs < 0 ? 16.7 : Math.min(ts - lastRafTs, 100);
            lastRafTs = ts;

            // ---- glide toward the accumulated input/navigation target ----
            if (
                document.documentElement.hasAttribute('data-scroll-locked') ||
                document.documentElement.hasAttribute('data-rail-hijack')
            ) {
                // page is locked: drop any residual glide so it can't resume
                // moving the page after the lock lifts
                targetScrollRef.current = pageScrollRef.current;
            } else {
                const diff = targetScrollRef.current - pageScrollRef.current;
                if (diff !== 0) {
                    // exponential approach, time-based so the feel is framerate-
                    // independent; reduced-motion users get the instant step
                    const alpha = reduceMotionMq.matches
                        ? 1
                        : 1 - Math.exp(-dt / scrollTau);
                    let next = pageScrollRef.current + diff * alpha;
                    // A half-pixel finish would bypass the short interpolation
                    // on small deltas. Retain their fractional tail instead.
                    const finishEpsilon = scrollTau === TRACKPAD_SMOOTH_TAU_MS ? 0.001 : 0.5;
                    if (Math.abs(targetScrollRef.current - next) < finishEpsilon) {
                        next = targetScrollRef.current;
                    }
                    pageScrollRef.current = next;
                    window.scrollTo(0, next);
                    selfScrollYRef.current = window.scrollY;
                }
            }

            // Integration retains its fraction; drawing/notifications use the
            // actual document position so browser rounding cannot separate them.
            const pageY = window.scrollY || 0;
            const vh = window.innerHeight;

            const vpPosNow = computeViewportPos(pageY);
            const mappedTip = pageY + vh * vpPosNow;

            // Normally the drawn tip IS the mapped tip (hard lock — same paint
            // as the page move). After an EXTERNAL jump (scrollbar/keyboard)
            // the page teleported in coarse steps, so the drawn tip glides to
            // the new mapped position instead of stepping with it. The glide
            // ends (and the lock resumes) the moment it arrives.
            let tipNow = mappedTip;
            if (tipCatchupRef.current) {
                // Exponential chase — no positional fast-forward (that IS a
                // teleport). In 'adaptive' the chase SPEED follows the live
                // drag velocity: the per-frame cap scales with it (tip can
                // always keep pace) and τ shrinks toward its floor (lag stays
                // bounded at roughly speed × τ_floor) while never reaching the
                // unfiltered hard lock.
                const diff = mappedTip - tipYRef.current;
                let cap = TIP_CATCHUP_MAX_STEP;
                let tau = TIP_CATCHUP_TAU_MS;
                if (dragFeelRef.current === 'adaptive') {
                    const velFresh =
                        performance.now() - externalTsRef.current < 250
                            ? externalVelRef.current
                            : 0;
                    cap = Math.max(TIP_CATCHUP_MAX_STEP, velFresh * dt * 1.3);
                    tau = clamp(
                        (TIP_CATCHUP_TAU_MS * TIP_CATCHUP_MAX_STEP) / cap,
                        TIP_CATCHUP_MIN_TAU_MS,
                        TIP_CATCHUP_TAU_MS
                    );
                }
                // dt capped at ~2 frames for THIS easing: a stalled frame with
                // raw dt would spike alpha toward 1 and turn the smooth chase
                // into a leap — the exact artifact we're removing. Capping
                // trades a hair of convergence speed during stalls for
                // guaranteed gentle per-frame motion.
                const alpha = reduceMotionMq.matches
                    ? 1
                    : 1 - Math.exp(-Math.min(dt, 33) / tau);
                if (Math.abs(diff) < 0.5 || alpha >= 1) {
                    tipCatchupRef.current = false;
                } else {
                    const step = clamp(diff * alpha, -cap, cap);
                    tipNow = tipYRef.current + step;
                }
            }

            // Draw ONLY when the tip actually moved (or a rebuild queued a redraw)
            // so an idle page costs nothing. rAF runs pre-paint, so the imperative
            // writes land in the SAME paint as the scroll that moved the page.
            if (Math.abs(tipNow - lastDrawnTip) >= 0.1 || needsRedrawRef.current) {
                lastDrawnTip = tipNow;
                needsRedrawRef.current = false;
                tipYRef.current = tipNow;

                // A native jump can finish scrolling before the tip catches up.
                // Portals follow the drawn tip, including those final frames.
                window.progressTipY = tipNow;
                drawFrame();
                window.dispatchEvent(tipFrameEvent);
            }

            // PromoVideo consumes the final live scroll before this paint.
            // Independent rAF callbacks can precede this controller after a
            // geometry rebuild; notification avoids a one-frame resize lag.
            if (pageY !== lastPublishedScroll) {
                lastPublishedScroll = pageY;
                window.dispatchEvent(scrollFrameEvent);
            }
            rafId = requestAnimationFrame(raf);
        };

        // init scroll refs
        const initial = window.scrollY || window.pageYOffset || 0;
        pageScrollRef.current = initial;
        targetScrollRef.current = initial;
        dragFeelRef.current = readDragFeel();

        window.addEventListener('wheel', handleWheel, { passive: false });
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('spine-navigate', handleNavigate);
        rafId = requestAnimationFrame(raf);

        return () => {
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('spine-navigate', handleNavigate);
            cancelAnimationFrame(rafId);
        };
    }, [drawFrame]);

    // Re-sync the imperative strokes with the freshly-committed DOM before paint,
    // on mount and after every rebuild re-render (paths mount display:none, so
    // without this the whole line would flash invisible for a frame).
    useIsomorphicLayoutEffect(() => {
        drawFrame();
    });

    // grab anchors from window
    const anchors: AnchorsMap | undefined =
        typeof window !== 'undefined' ? window.lineAnchors : undefined;

    if (!anchors) {
        return null;
    }

    // --- INTRO STUB ---
    const linePathConfig = pathFor(anchors);
    let introFrom: AnchorPoint | null = null;
    let introTo: AnchorPoint | null = null;
    if (linePathConfig.length > 0) {
        const firstCfg = linePathConfig[0];
        const firstA = anchors[firstCfg.from];
        if (firstA) {
            introFrom = { x: firstA.x, y: 0 };
            introTo = { x: firstA.x, y: firstA.y };
        }
    }

    // --- Bottom tail ---
    const { tailFrom, tailTo } = getLastAnchorAndBottomTail(anchors);
    // Stash for drawFrame (idempotent derived data — safe to set during render):
    // the per-frame draw must not re-read document.scrollHeight itself.
    tailGeomRef.current = tailFrom && tailTo ? { tailFrom, tailTo } : null;

    // --- Portal fades ---
    // At each designed gap in the journey (the tunnel portals) the line must
    // never show its rounded cap — that "pencil end" kills the going-through-
    // the-tunnel illusion. Instead the last ~14px of the segment ENTERING a
    // portal dissolve to transparent inside the mouth, and the first ~14px of
    // the segment EMERGING below fade back in. Gaps are detected generically:
    // consecutive config segments whose to/from anchors differ.
    const PORTAL_FADE = 14;
    // The resized collaboration mouths need their dissolve inside the rim.
    // Read the CSS length on geometry renders, outside scroll-frame drawing.
    const collaborationPortal = typeof document !== 'undefined' ? document.querySelector('.ct-wrap') : null;
    const resolvedCollaborationFade = collaborationPortal
        ? parseFloat(getComputedStyle(collaborationPortal).getPropertyValue('--r-collab-portal-fade')) : PORTAL_FADE;
    const collaborationFade = Number.isFinite(resolvedCollaborationFade) && resolvedCollaborationFade > 0
        ? resolvedCollaborationFade : PORTAL_FADE;
    const portalFades = new Map<number, { x: number; y: number; dir: 'out' | 'in'; fade: number }>();
    for (let i = 0; i < linePathConfig.length - 1; i++) {
        const seg = linePathConfig[i];
        const next = linePathConfig[i + 1];
        if (seg.to === next.from) continue;
        const endA = anchors[seg.to];
        const startA = anchors[next.from];
        if (endA) portalFades.set(i, { x: endA.x, y: endA.y, dir: 'out', fade: seg.to === 'ct-bottom-right' ? collaborationFade : PORTAL_FADE });
        if (startA) portalFades.set(i + 1, { x: startA.x, y: startA.y, dir: 'in', fade: next.from === 'prt-start-right-top' ? collaborationFade : PORTAL_FADE });
    }
    const segStroke = (i: number, base: 'static' | 'active', color: string) =>
        portalFades.has(i) ? `url(#portal-fade-${base}-${i})` : color;

    // All tip-dependent math (baseline reveal, active dash, tail, intro stub)
    // now lives in drawFrame — the render below only mounts the path elements
    // (hidden) with their static geometry and lets drawFrame drive them.

    return (
        <svg
            className="absolute top-0 left-0 w-full pointer-events-none"
            style={{
                // 100% of the (position:relative) body — NOT an explicit px
                // scrollHeight. The px version was self-referential: after the
                // viewport shrank and content got shorter, the too-tall SVG itself
                // held document.scrollHeight at the old value (a ratchet), so the
                // baseline/tail kept drawing far past the footer's end and the page
                // scrolled into empty space until a hard reload.
                height: '100%',
                zIndex: 50,
            }}
        >
            {/* Portal-fade gradients (userSpace so they pin to the anchor coords) */}
            <defs>
                {[...portalFades.entries()].map(([segIdx, f]) => {
                    const y1 = f.dir === 'out' ? f.y - f.fade : f.y;
                    const y2 = f.dir === 'out' ? f.y : f.y + f.fade;
                    const [o1, o2] = f.dir === 'out' ? [1, 0] : [0, 1];
                    return (
                        <Fragment key={`pf-${segIdx}`}>
                            <linearGradient
                                id={`portal-fade-static-${segIdx}`}
                                gradientUnits="userSpaceOnUse"
                                x1={f.x} y1={y1} x2={f.x} y2={y2}
                            >
                                <stop offset="0" stopColor={STATIC_LINE_COLOR} stopOpacity={o1} />
                                <stop offset="1" stopColor={STATIC_LINE_COLOR} stopOpacity={o2} />
                            </linearGradient>
                            <linearGradient
                                id={`portal-fade-active-${segIdx}`}
                                gradientUnits="userSpaceOnUse"
                                x1={f.x} y1={y1} x2={f.x} y2={y2}
                            >
                                <stop offset="0" stopColor={ACTIVE_LINE_COLOR} stopOpacity={o1} />
                                <stop offset="1" stopColor={ACTIVE_LINE_COLOR} stopOpacity={o2} />
                            </linearGradient>
                        </Fragment>
                    );
                })}
            </defs>

            {/* 1. Intro stub baseline */}
            {introFrom && introTo && (
                <path
                    d={`M ${introFrom.x} ${introFrom.y} L ${introTo.x} ${introTo.y}`}
                    fill="none"
                    stroke={STATIC_LINE_COLOR}
                    strokeWidth={STATIC_LINE_WIDTH}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                />
            )}

            {/* 2. Real segments baseline — all mounted (hidden); drawFrame reveals
                them per frame without any React re-render */}
            {linePathConfig.map((seg, i) => {
                const fromA = anchors[seg.from];
                const toA = anchors[seg.to];
                if (!fromA || !toA) return null;

                return (
                    <path
                        key={`baseline-${i}`}
                        ref={(el) => { baselineRefs.current[i] = el; }}
                        d={spineSegmentPath(fromA, toA)}
                        style={{ display: 'none' }}
                        fill="none"
                        stroke={segStroke(i, 'static', STATIC_LINE_COLOR)}
                        strokeWidth={STATIC_LINE_WIDTH}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                );
            })}

            {/* 3. Tail baseline */}
            {tailFrom && tailTo && (
                <path
                    ref={tailBaselineRef}
                    d={`M ${tailFrom.x} ${tailFrom.y} L ${tailTo.x} ${tailTo.y}`}
                    style={{ display: 'none' }}
                    fill="none"
                    stroke={STATIC_LINE_COLOR}
                    strokeWidth={STATIC_LINE_WIDTH}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                />
            )}

            {/* 4. Intro stub active (dash driven per frame by drawFrame) */}
            {introFrom && introTo && (
                <path
                    ref={introActiveRef}
                    d={`M ${introFrom.x} ${introFrom.y} L ${introTo.x} ${introTo.y}`}
                    style={{ display: 'none' }}
                    fill="none"
                    stroke={ACTIVE_LINE_COLOR}
                    strokeWidth={ACTIVE_LINE_WIDTH}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                />
            )}

            {/* 5. Real segments active — all mounted (hidden); drawFrame gates
                visibility and writes the dash reveal per frame */}
            {linePathConfig.map((seg, index) => {
                const fromA = anchors[seg.from];
                const toA = anchors[seg.to];
                if (!fromA || !toA) return null;

                return (
                    <path
                        key={`active-${index}`}
                        ref={(el) => { activeRefs.current[index] = el; }}
                        d={spineSegmentPath(fromA, toA)}
                        style={{ display: 'none' }}
                        fill="none"
                        stroke={segStroke(index, 'active', ACTIVE_LINE_COLOR)}
                        strokeWidth={ACTIVE_LINE_WIDTH}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                );
            })}

            {/* 6. Tail active */}
            {tailFrom && tailTo && (
                <path
                    ref={tailActiveRef}
                    d={`M ${tailFrom.x} ${tailFrom.y} L ${tailTo.x} ${tailTo.y}`}
                    style={{ display: 'none' }}
                    fill="none"
                    stroke={ACTIVE_LINE_COLOR}
                    strokeWidth={ACTIVE_LINE_WIDTH}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                />
            )}
        </svg>
    );
}
