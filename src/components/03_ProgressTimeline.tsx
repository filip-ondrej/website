'use client';

import React from 'react';
import { compactCaptionSizes, layoutTimelineCaptions, wrapCaption, inflate, CaptionRoute } from '@/lib/timelineCaptionLayout';
import { flushSync } from 'react-dom';
import clsx from 'clsx';
import { motion, AnimatePresence, useReducedMotion, useMotionValue, useTransform, animate } from 'framer-motion';
import { filipRealEvents, chapterLines, impactConfig } from '@/data/graphData';
import AchievementModal, { AchievementData } from './AchievementModal';
import { loadAchievement } from '@/lib/loadAchievement';
import { observeDecorativeLoop } from '@/lib/observeAnimationActivity';
import { LineAnchor } from '@/components/00_LineAnchor';
import { requestAnchorMeasurements, requestAnchorLayoutFrame } from '@/lib/lineAnchorRegistry';

// ==================== TYPES ====================
export type ProgressEvent = {
    year: number;
    month: number;
    level: number;
    impactType: 'None' | 'Lesson' | 'Regional' | 'National' | 'International' | 'World-Class' | 'Exceptional';
    category: string;
    dotSize?: number;
    article?: string;
    significant?: boolean;
};

// ==================== CONSTANTS ====================
const LAYOUT_CONFIG = {
    TOTAL_YEARS: 11,
    BASE_GAP: 2,
    EXPANDED_GAP: 5,
    PAD_TOP: 0,
    PAD_BOTTOM: 40,
    LEVEL_TOP: 6,
    REVEAL_BIAS: 0.10,
    EPS: 0.002,
} as const;

// Extra space is local to this selection. An impossible input must settle
// even when no combination of intact captions and leaders fits.
const MAX_CAPTION_RETRIES = 2;

const ANIMATION_CONFIG = {
    DURATION: 460,
    MAX_FPS: 60,
    EASING: (t: number) => 1 - Math.pow(1 - t, 3),
} as const;

const HINT_CONFIG = {
    AUTO_HIDE_DELAY: 5000,
    SHOW_ON_RECLICK_DELAY: 5000,
} as const;

// ==================== UTILITIES ====================
const yearIndex = (year: number) => year - 2016;

function cumulativeWithGaps(widths: readonly number[], gap: number) {
    const out = new Array(widths.length).fill(0);
    let acc = 0;
    for (let i = 0; i < widths.length; i++) {
        out[i] = acc;
        acc += widths[i] + (i < widths.length - 1 ? gap : 0);
    }
    return { positions: out, total: acc };
}

function straightPath(points: { x: number; y: number }[]) {
    if (points.length < 2) return points.length ? `M ${points[0].x},${points[0].y}` : '';
    let d = `M ${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) d += ` L ${points[i].x},${points[i].y}`;
    return d;
}

function spansForGap(
    TOTAL_YEARS: number,
    baseYearWidth: number,
    expandedFactor: number,
    FIXED_TOTAL_WIDTH: number,
    gap: number,
    minimumWidth = 30
) {
    const sumWidths = FIXED_TOTAL_WIDTH - (TOTAL_YEARS - 1) * gap;
    const big = baseYearWidth * expandedFactor;
    const remaining = sumWidths - big;
    const small = Math.max(minimumWidth, remaining / (TOTAL_YEARS - 1));
    return { normal: small, big };
}

// ==================== HOOKS ====================
// Read the actual CSS-sized plots. Both SVGs and pointer transforms consume
// these fractional dimensions; CSS owns all scale/height/reflow formulas.
function useGraphMetrics(
    plotRef: React.RefObject<HTMLDivElement | null>,
    sectionRef: React.RefObject<HTMLDivElement | null>,
) {
    const [metrics, setMetrics] = React.useState({ width: 1240, height: 650, uiScale: 1, vertical: false, yearHeight: 140, eventSpace: 64, fontRevision: 0 });
    React.useEffect(() => {
        const plot = plotRef.current, section = sectionRef.current;
        if (!plot || !section) return;
        let frame = 0, alive = true;
        const read = () => {
            frame = 0;
            const box = plot.getBoundingClientRect(), cs = getComputedStyle(plot);
            const baseHeight = plot.querySelector<HTMLElement>('[data-timeline-height]')?.getBoundingClientRect().height ?? box.height;
            const next = { width: box.width, height: baseHeight,
                uiScale: parseFloat(cs.getPropertyValue('--r-timeline-unit')) || 1,
                vertical: cs.getPropertyValue('--r-timeline-vertical').trim() === '1',
                yearHeight: parseFloat(cs.getPropertyValue('--r-timeline-year-height')) || 140,
                eventSpace: parseFloat(cs.getPropertyValue('--r-timeline-event-space')) || 64 };
            setMetrics(prev => Object.entries(next).every(([key, value]) => prev[key as keyof typeof next] === value) ? prev : { ...prev, ...next });
            requestAnchorMeasurements();
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(read); };
        const fontsChanged = () => {
            if (!alive) return;
            setMetrics(prev => ({ ...prev, fontRevision: prev.fontRevision + 1 }));
            schedule();
        };
        const observer = new ResizeObserver(schedule);
        observer.observe(plot); observer.observe(section);
        window.addEventListener('resize', schedule);
        document.fonts.addEventListener('loadingdone', fontsChanged);
        void document.fonts.ready.then(fontsChanged);
        read();
        return () => {
            alive = false; cancelAnimationFrame(frame); observer.disconnect();
            window.removeEventListener('resize', schedule);
            document.fonts.removeEventListener('loadingdone', fontsChanged);
        };
    }, [plotRef, sectionRef]);
    return metrics;
}

function useHintVisibility() {
    const [showHint, setShowHint] = React.useState(true);
    const [hasEverInteracted, setHasEverInteracted] = React.useState(false);
    const timerRef = React.useRef<number | null>(null);

    const hideHint = React.useCallback(() => setShowHint(false), []);

    const onInteraction = React.useCallback(() => {
        if (!hasEverInteracted) {
            setHasEverInteracted(true);
            setShowHint(false);
            if (timerRef.current) clearTimeout(timerRef.current);
        }
    }, [hasEverInteracted]);

    const toggleHint = React.useCallback(() => {
        setShowHint(prev => !prev);
    }, []);

    React.useEffect(() => {
        if (!showHint) return;

        const delay = hasEverInteracted ? HINT_CONFIG.SHOW_ON_RECLICK_DELAY : HINT_CONFIG.AUTO_HIDE_DELAY;
        timerRef.current = window.setTimeout(hideHint, delay);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [showHint, hasEverInteracted, hideHint]);

    return { showHint, hasEverInteracted, onInteraction, toggleHint };
}

// ==================== STYLES ====================
const styles = `






.tl-plot { position: relative; }

.tl-legend-inline{
    position: relative;
    top: auto;
    right: auto;
    display: flex;
    align-items: center;
    gap: var(--r-space-3);
    pointer-events: none;
    background: transparent;
    /* Stay one rigid unit on the controls line so the legend never interleaves
       mid-row. When the line gets tight the WHOLE legend drops to its own line
       (see the stacked media query below), where wrapping is re-enabled. */
    flex-wrap: wrap;
    row-gap: var(--r-space-2);
}
.tl-legend-title{
    font:600 var(--r-timeline-label)/1 'Rajdhani','Rajdhani Fallback',monospace;
    letter-spacing:.18em;
    color:rgba(255,255,255,.52);
    text-transform:uppercase;
    margin-right:var(--r-space-2);
}
.tl-legend-item{
    display:inline-flex;
    align-items:center;
    gap:var(--r-space-2);
    font:500 var(--r-timeline-label)/1 'Rajdhani','Rajdhani Fallback',monospace;
    color:rgba(255,255,255,.85);
}
.tl-legend-dot{
    width:calc(8 * var(--r-timeline-unit));
    height:calc(8 * var(--r-timeline-unit));
    border-radius:50%;
    border:1px solid rgba(255,255,255,.25);
}

/* ============ TOGGLE  ============ */
.tl-toggle-wrapper{
  position: relative;
  top: auto;
  left: auto;
  z-index: 1;
  pointer-events:auto;
}
.tl-toggle-container{
  display:flex; 
  align-items:center; 
  gap:var(--r-space-3); 
  background:transparent; 
  border:none; 
  padding:0; 
  cursor:pointer;
}
.tl-toggle-label-left,
.tl-toggle-label-right{
  font:400 var(--r-timeline-control)/1 'Rajdhani','Rajdhani Fallback',monospace;
  letter-spacing:.08em; text-transform:uppercase;
  color:rgba(255,255,255,.35);
  transition:color .35s cubic-bezier(.22,1,.36,1), transform .35s cubic-bezier(.22,1,.36,1);
  white-space:nowrap;
}
.tl-toggle-label-left:hover,
.tl-toggle-label-right:hover{ color:rgba(255,255,255,.6); }
.tl-toggle-label-active{ font-weight:700; color:#fff; transform:scale(1.02); }
.tl-toggle-label-active.tl-toggle-label-right{
  color:rgba(255,215,0,1); text-shadow:0 0 12px rgba(255,215,0,.4);
}

.tl-toggle-track{
  --track-w:calc(46 * var(--r-timeline-unit));
  --track-h:calc(24 * var(--r-timeline-unit));
  --pad:3px;
  --thumb:calc(15 * var(--r-timeline-unit));
  --tx: calc(var(--track-w) - var(--thumb) - var(--pad)*2 - 3px);
  position:relative;
  width:var(--track-w); height:var(--track-h);
  border-radius:999px;
  background:transparent;
  border:1.5px solid rgba(255,255,255,.25);
  transition:border-color .35s cubic-bezier(.22,1,.36,1), box-shadow .35s cubic-bezier(.22,1,.36,1);
  overflow: visible; /* keep the thumb from clipping */
  padding: 2px 0;
}

.tl-toggle-track .tl-toggle-slider{
  --pos: 0px;
}

.tl-toggle-track[data-key-active="true"] .tl-toggle-slider{
  --pos: var(--tx);
}

/* THUMB */
.tl-toggle-slider{
  position:absolute; 
  top: 0;
  bottom: 0;
  left: 3px;
  margin: auto 0;
  width:var(--thumb); height:var(--thumb);
  border-radius:50%;
  background: rgba(255,255,255,.95);
  box-shadow: 0 2px 8px rgba(0,0,0,.15), 0 1px 3px rgba(0,0,0,.1);
  transition: transform 340ms cubic-bezier(.16,1,.3,1), background 340ms cubic-bezier(.16,1,.3,1), box-shadow 340ms cubic-bezier(.16,1,.3,1);
  transform: translateX(var(--pos));
  will-change: transform;
}

/* Gold when Key is active */
.tl-toggle-slider[data-gold="true"]{
  background: linear-gradient(135deg, rgba(255,215,0,1) 0%, rgba(255,190,0,1) 100%);
  box-shadow:
    0 2px 8px rgba(255,215,0,.4),
    0 1px 3px rgba(255,215,0,.3),
    inset 0 1px 2px rgba(255,255,255,.3);
}

/* Track highlight when right side is active */
.tl-toggle-track[data-key-active="true"]{
  border-color:rgba(255,215,0,.5);
  box-shadow:0 0 10px rgba(255,215,0,.15);
}

/* Controls row between line and graph */


/* info button + hint wrapper */


/* toggle */


/* Impact Scale legend */


/* Deliberate 2-row fallback. The old single row wrapped chaotically at mid widths
   (legend interleaving with / overflowing the toggle). Below this threshold the
   info button + toggle stay on line 1 and the WHOLE legend drops to its own
   full-width line, left-aligned, where it may wrap internally. No-op at/above the
   threshold (incl. 1440). The 1100px point is tunable — bump it up if you still see
   the single line getting tight just above it. */


/* Responsive */


/* ============ /TOGGLE ============ */

.tl-path {
    fill: none;
    stroke: #fff;
    stroke-width: 2.5;
}

.tl-tick {
    stroke: rgba(255, 255, 255, 0.18);
    stroke-width: 0.5;
    stroke-dasharray: 3 3;
}

.tl-month-group { opacity: 0; transition: opacity 0.22s cubic-bezier(0.22,1,0.36,1); }

.tl-month-tick {
    stroke: rgba(255, 255, 255, 0.12);
    stroke-width: 0.6;
    stroke-dasharray: 2 2;
}

.tl-month-bottom-tick {
    stroke: rgba(255, 255, 255, 0.28);
    stroke-width: 0.9;
}

.tl-month-label {
    font: 500 var(--r-timeline-label)/1 'Rajdhani', 'Rajdhani Fallback', monospace;
    letter-spacing: 0.05em;
    fill: rgba(255, 255, 255, 0.64);
}

.tl-dot { cursor: pointer; transition: r 360ms cubic-bezier(0.16, 1, 0.3, 1); }
.tl-dot-glow { filter: blur(10px); transition: opacity 420ms cubic-bezier(0.22,1,0.36,1); }

.tl-dot-label {
    font: 600 var(--r-timeline-caption)/1 'Rajdhani', 'Rajdhani Fallback', monospace;
    letter-spacing: 0.06em;
    fill: #fff;
    pointer-events: none;
    transition: font-size 420ms cubic-bezier(0.22,1,0.36,1), opacity 0.3s cubic-bezier(0.23, 1, 0.32, 1);
}

.tl-dot-label-exceptional {
    font: 600 var(--r-timeline-caption)/1 'Rajdhani', 'Rajdhani Fallback', monospace;
    letter-spacing: 0.06em;
    fill: #FFD60A !important;
    filter: drop-shadow(0 0 4px rgba(255, 214, 10, 0.6)) drop-shadow(0 0 8px rgba(255, 214, 10, 0.3));
    pointer-events: none;
    transition: font-size 420ms cubic-bezier(0.22,1,0.36,1), opacity 0.3s cubic-bezier(0.23, 1, 0.32, 1);
}

.tl-dot,
.tl-dot-glow,
.tl-dot-exceptional,
.tl-dot-label,
.tl-dot-label-exceptional {
    transition: 
        r 360ms cubic-bezier(0.16, 1, 0.3, 1),
        opacity 0.5s cubic-bezier(0.23, 1, 0.32, 1),
        filter 420ms cubic-bezier(0.22,1,0.36,1);
}

.tl-year-typo,
.tl-y-axis-caption {
    color: rgba(255,255,255,0.78);
    fill: currentColor;
    font-family: 'Rajdhani', 'Rajdhani Fallback', monospace;
    font-weight: 600;
    font-size: var(--r-timeline-label);
    letter-spacing: 0.16em;
    text-transform: uppercase;
    transition: font-size 160ms cubic-bezier(0.22,1,0.36,1), fill 160ms cubic-bezier(0.22,1,0.36,1), opacity 160ms cubic-bezier(0.22,1,0.36,1);
}

.tl-level-label {
    fill: rgba(255, 255, 255, 0.72);
    font: 600 var(--r-timeline-label)/1 'Rajdhani', 'Rajdhani Fallback', monospace;
    letter-spacing: .10em;
}

.tl-chapter-line {
    stroke: rgba(255,255,255,0.85);
    stroke-dasharray: 5 5;
    cursor: default;
    transition: opacity 160ms cubic-bezier(0.22,1,0.36,1), stroke-width 160ms cubic-bezier(0.22,1,0.36,1);
}

.tl-chapter-label {
    font: 600 var(--r-timeline-label)/1 'Rajdhani', 'Rajdhani Fallback', monospace;
    letter-spacing: 0.16em;
    fill: rgba(255,255,255,0.92);
    text-anchor: start;
    transition: opacity 160ms cubic-bezier(0.22,1,0.36,1);
}

.tl-chapter-caption {
    font: 500 var(--r-timeline-label)/1 'Rajdhani', 'Rajdhani Fallback', monospace;
    letter-spacing: 0.12em;
    fill: rgba(255,255,255,0.75);
    text-anchor: start;
    transition: opacity 160ms cubic-bezier(0.22,1,0.36,1);
}

.tl-hint {
    position: absolute;
    top: calc(var(--r-control-min) + var(--r-space-2));                  /* directly under the button */
    left: 0;
    background: rgba(20, 20, 20, 0.96);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 6px;
    padding: 10px 14px;
    font: 500 12px/1.3 'Rajdhani', monospace;
    letter-spacing: 0.04em;
    color: rgba(255, 255, 255, 0.92);
    z-index: 20;
    pointer-events: none;
    animation: tlHintFadeIn 0.4s ease-out;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    white-space: normal;
}

@keyframes tlHintFadeIn {
    from {
        opacity: 0;
        transform: translateY(-4px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.tl-info-btn {
    position: relative; flex: none;
    width: var(--r-control-min); height: var(--r-control-min); min-width: 44px; min-height: 44px;
    display: grid; place-items: center; padding: 0; border: 0;
    background: transparent; color: rgba(255,255,255,.85); cursor: pointer; pointer-events: auto;
}
.tl-info-face {
    width: var(--r-control-face); height: var(--r-control-face); aspect-ratio: 1;
    display: grid; place-items: center; border-radius: 50%;
    background: rgba(30,30,30,.9); border: 1px solid rgba(255,255,255,.65);
    animation: tlInfoPulse 3s ease-in-out infinite;
}
.tl-info-face svg { width: var(--r-control-icon); height: var(--r-control-icon); }
.tl-info-btn:hover .tl-info-face { background: rgba(255,255,255,.25); color: #fff; border-color: #fff; animation: none; }
.tl-info-btn:focus-visible { outline: 1px solid #fff; outline-offset: 2px; border-radius: 50%; }

@keyframes tlInfoPulse {
    0%, 100% {
        box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.3);
        opacity: 0.85;
    }
    50% {
        box-shadow: 0 0 0 4px rgba(255, 255, 255, 0);
        opacity: 1;
    }
}

.tl-year-lock-hint {
    pointer-events: none;
    animation: tlLockPulse 2.5s ease-in-out infinite;
}

@keyframes tlLockPulse {
    0%, 100% {
        opacity: 0.5;
    }
    50% {
        opacity: 0.95;
    }
}

.tl-teaser-pulse {
    animation: tlTeaserPulse 2s ease-in-out infinite;
}

@keyframes tlTeaserPulse {
    0%, 100% { 
        opacity: 0.3; 
        transform: scale(1); 
    }
    50% { 
        opacity: 0.8; 
        transform: scale(1.15); 
    }
}





@media (prefers-reduced-motion: reduce) {
    .tl-month-group,
    .tl-dot,
    .tl-dot-glow,
    .tl-year-typo,
    .tl-chapter-label,
    .tl-hint,
    .tl-info-btn,
    .tl-info-face,
    .tl-teaser-pulse,
    .tl-year-lock-hint,
    .tl-path { transition: none !important; animation: none !important; }
}

/* Generic fade-in to whatever the element's own opacity is (used 'backwards' so it
   ramps 0 → the inline opacity). Lets the dot glow fade in instead of popping. */
@keyframes softIn {
    from { opacity: 0; }
}
`;

// Static gradient defs — fully constant (no props/state), so define once at module
// scope. Previously this lived inline in the SVG and was recreated + reconciled on
// every render, including every frame of the year-expansion animation. (Dots reference
// these by their stable string ids via impactConfig.)
const GRAPH_GRADIENTS = (
    <defs>
        <linearGradient id="metallic-purple" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" stopOpacity="1" />
            <stop offset="40%" stopColor="#9333EA" stopOpacity="1" />
            <stop offset="60%" stopColor="#7A2FB8" stopOpacity="1" />
            <stop offset="100%" stopColor="#581C87" stopOpacity="1" />
        </linearGradient>

        <linearGradient id="metallic-blue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="1" />
            <stop offset="40%" stopColor="#3B82F6" stopOpacity="1" />
            <stop offset="60%" stopColor="#2563EB" stopOpacity="1" />
            <stop offset="100%" stopColor="#1E40AF" stopOpacity="1" />
        </linearGradient>

        <linearGradient id="metallic-teal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5EEAD4" stopOpacity="1" />
            <stop offset="40%" stopColor="#14B8A6" stopOpacity="1" />
            <stop offset="60%" stopColor="#059669" stopOpacity="1" />
            <stop offset="100%" stopColor="#047857" stopOpacity="1" />
        </linearGradient>

        <linearGradient id="metallic-amber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCD34D" stopOpacity="1" />
            <stop offset="40%" stopColor="#FBBF24" stopOpacity="1" />
            <stop offset="60%" stopColor="#D97706" stopOpacity="1" />
            <stop offset="100%" stopColor="#92400E" stopOpacity="1" />
        </linearGradient>

        <linearGradient id="metallic-red" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCA5A5" stopOpacity="1" />
            <stop offset="40%" stopColor="#EF4444" stopOpacity="1" />
            <stop offset="60%" stopColor="#DC2626" stopOpacity="1" />
            <stop offset="100%" stopColor="#991B1B" stopOpacity="1" />
        </linearGradient>

        <linearGradient id="metallic-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="1" />
            <stop offset="25%" stopColor="#FDE047" stopOpacity="1" />
            <stop offset="50%" stopColor="#FFD60A" stopOpacity="1" />
            <stop offset="75%" stopColor="#F59E0B" stopOpacity="1" />
            <stop offset="100%" stopColor="#B45309" stopOpacity="1" />
        </linearGradient>
    </defs>
);

// ==================== CAPTION ITEM ====================
// One placed caption = its leader line + its glassy box. The whole reveal (line draw
// THEN box wipe) is driven by ONE progress value (0→1) under ONE easing, split by
// length: progress [0 … leaderFrac] draws the line, [leaderFrac … 1] wipes the box.
// Because it's a single eased timeline, the reveal front travels dot → along the line →
// across the caption with a CONTINUOUS velocity — the line and box are the same motion,
// not two animations with different speeds.
type CaptionPlacement = {
    key: string; evIdx: number; isExceptional: boolean; color: string;
    boxX: number; boxY: number; boxW: number; boxH: number;
    baseFontSize: number; leaderD: string; leaderLen: number;
    lines: string[]; entry: 'left' | 'right' | 'top' | 'bottom'; connX: number; connY: number; route?: CaptionRoute;
};

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;   // shared by line + wipe so they're one motion

const CaptionItem = React.memo(function CaptionItem({
                                                        p, isHov, someHov, prefersReduced, onActivate,
                                                    }: {
    p: CaptionPlacement;
    onActivate?: (index: number) => void;
    isHov: boolean;
    someHov: boolean;
    prefersReduced: boolean | null;
}) {
    const dim = someHov && !isHov ? 0.28 : 1;             // others fade on hover
    const scale = isHov ? 1.14 : (someHov ? 0.9 : 1);      // hovered grows, others shrink
    const sw = isHov ? 4.5 : (someHov ? 2 : 3);            // hovered thickest; others thinner
    const isExc = p.isExceptional;
    const col = isExc ? '#FFD60A' : p.color;

    // wipe axis + the exact edge the leader touches.
    const horizontal = p.entry === 'left' || p.entry === 'right';    // sideways leader -> horizontal wipe
    const anchorRight = p.entry === 'right';     // box left of dot -> reveal grows R->L (from box's right edge)
    const anchorBottom = p.entry === 'bottom';  // box above dot -> reveal grows up (from box's bottom edge)
    // the exact point where the leader meets the box. Hover-scaling from HERE (not the box
    // centre) keeps the connecting edge pinned, so the line never pokes inside on grow or
    // detaches on shrink.
    const connX = p.connX;
    const connY = p.connY;
    const wipeDist = horizontal ? p.boxW : p.boxH;

    // ONE shared progress over the whole (leader + wipe) length, single ease -> continuous.
    const total = p.leaderLen + wipeDist;
    const leaderFrac = total > 0 ? p.leaderLen / total : 0.5;
    const progress = useMotionValue(prefersReduced ? 1 : 0);

    React.useEffect(() => {
        if (prefersReduced) { progress.set(1); return; }
        progress.set(0);
        const dur = Math.min(2.3, Math.max(0.95, total / 210));  // slower, premium; still length-proportional
        const controls = animate(progress, 1, { duration: dur, ease: REVEAL_EASE });
        return () => controls.stop();
    }, [progress, prefersReduced, total, p.leaderD]);

    // Leader: classic dash-draw (dasharray=len, dashoffset len->0 over [0, leaderFrac]).
    const dashOffset = useTransform(progress, [0, leaderFrac], [p.leaderLen, 0], { clamp: true });

    // Wipe: the caption renders FULL SIZE and crisp -- NOTHING about the box is scaled
    // (the earlier scale on the content group is what made it inflate/squish "from the
    // sky"). Instead a clipPath rect UNCOVERS the finished box: we grow that rect's real
    // geometry (clipPath children honour x/y/width/height perfectly -- no CSS-transform-on-
    // clip-child flakiness, no attrX leak), driven imperatively off the SAME progress so the
    // reveal runs straight out of the line's end, from the edge the line touches. CM keeps
    // the soft shadow from being shaved at the revealing edge.
    const CM = 10;
    const FX = p.boxX - p.boxW / 2 - CM;
    const FY = p.boxY - p.boxH / 2 - CM;
    const FW = p.boxW + 2 * CM;
    const FH = p.boxH + 2 * CM;
    const clipUid = React.useId().replace(/:/g, '');
    const clipId = `capwipe-${clipUid}-${p.evIdx}`;
    const clipRef = React.useRef<SVGRectElement>(null);
    const glowRef = React.useRef<SVGRectElement>(null);

    React.useEffect(() => {
        const bl = p.boxX - p.boxW / 2, br = p.boxX + p.boxW / 2;
        const bt = p.boxY - p.boxH / 2, bb = p.boxY + p.boxH / 2;
        const GT = 5;   // leading-edge thickness
        const apply = (v: number) => {
            const el = clipRef.current;
            const g = glowRef.current;
            const wipeP = leaderFrac >= 1 ? 1 : Math.min(1, Math.max(0, (v - leaderFrac) / (1 - leaderFrac)));
            if (el) {
                if (horizontal) {
                    const w = FW * wipeP;
                    el.setAttribute('x', String(anchorRight ? FX + FW - w : FX));
                    el.setAttribute('y', String(FY));
                    el.setAttribute('width', String(w));
                    el.setAttribute('height', String(FH));
                } else {
                    const h = FH * wipeP;
                    el.setAttribute('x', String(FX));
                    el.setAttribute('y', String(anchorBottom ? FY + FH - h : FY));
                    el.setAttribute('width', String(FW));
                    el.setAttribute('height', String(h));
                }
            }
            if (g) {
                // luminous leading edge that rides the reveal front, fading in/out at the ends —
                // reads as light sweeping the caption into existence.
                const op = (wipeP <= 0 || wipeP >= 1) ? 0 : 0.9 * Math.min(1, wipeP * 6, (1 - wipeP) * 6);
                g.style.opacity = String(op);
                if (horizontal) {
                    const fx = anchorRight ? br - p.boxW * wipeP : bl + p.boxW * wipeP;
                    g.setAttribute('x', String(fx - GT / 2));
                    g.setAttribute('y', String(bt));
                    g.setAttribute('width', String(GT));
                    g.setAttribute('height', String(p.boxH));
                } else {
                    const fy = anchorBottom ? bb - p.boxH * wipeP : bt + p.boxH * wipeP;
                    g.setAttribute('x', String(bl));
                    g.setAttribute('y', String(fy - GT / 2));
                    g.setAttribute('width', String(p.boxW));
                    g.setAttribute('height', String(GT));
                }
            }
        };
        apply(progress.get());
        const unsub = progress.on('change', apply);
        return () => unsub();
    }, [progress, leaderFrac, horizontal, anchorRight, anchorBottom, FX, FY, FW, FH, p.boxX, p.boxY, p.boxW, p.boxH]);

    return (
        <g data-caption-id={p.evIdx} data-caption-route={p.route ? JSON.stringify(p.route) : undefined}>
            {/* leader — dim via a plain <g> (framer manages the path itself, so inline opacity is ignored) */}
            <g style={{ opacity: dim, transition: 'opacity 220ms cubic-bezier(0.16,1,0.3,1)' }}>
                <motion.path
                    d={p.leaderD}
                    fill="none"
                    stroke={p.color}
                    strokeLinecap="butt"
                    strokeLinejoin="round"
                    style={{ strokeDasharray: p.leaderLen, strokeDashoffset: dashOffset, strokeWidth: sw, transition: 'stroke-width 220ms cubic-bezier(0.16,1,0.3,1)' }}
                />
            </g>

            {/* caption — hover scale + dim wrapper; revealed by the clip-rect wipe */}
            <g style={{
                opacity: dim,
                transformBox: 'view-box',
                transformOrigin: `${connX}px ${connY}px`,
                transform: `scale(${scale})`,
                transition: 'opacity 220ms cubic-bezier(0.16,1,0.3,1), transform 220ms cubic-bezier(0.16,1,0.3,1)',
            }}>
                <clipPath id={clipId}>
                    <rect
                        ref={clipRef}
                        x={horizontal ? (anchorRight ? FX + FW : FX) : FX}
                        y={!horizontal ? (anchorBottom ? FY + FH : FY) : FY}
                        width={horizontal ? 0 : FW}
                        height={horizontal ? FH : 0}
                    />
                </clipPath>
                {/* Only the revealed face catches presses. Passive captions also
                    shield the year below. The dot remains the sole Tab stop. */}
                <g clipPath={`url(#${clipId})`}
                   style={{ pointerEvents: 'visiblePainted', cursor: onActivate ? 'pointer' : 'default' }}
                   onClick={e => {
                       e.stopPropagation();
                       onActivate?.(p.evIdx);
                   }}>
                    {isHov && (
                        <rect
                            x={p.boxX - p.boxW / 2 - 3}
                            y={p.boxY - p.boxH / 2 - 3}
                            width={p.boxW + 6}
                            height={p.boxH + 6}
                            rx={7}
                            fill="none"
                            stroke={col}
                            strokeWidth={0.5}
                            opacity={0.4}
                            style={{ filter: 'blur(12px)' }}
                        />
                    )}
                    <rect
                        x={p.boxX - p.boxW / 2}
                        y={p.boxY - p.boxH / 2}
                        width={p.boxW}
                        height={p.boxH}
                        rx={5}
                        fill={isExc
                            ? `rgba(255, 214, 10, ${isHov ? 0.35 : 0.20})`
                            : `${p.color}${isHov ? '42' : '25'}`}
                        stroke={col}
                        strokeWidth={isHov ? 2.5 : 1.5}
                        style={{
                            filter: isExc
                                ? `drop-shadow(0 ${isHov ? '6px' : '2px'} ${isHov ? '24px' : '8px'} rgba(255,214,10,${isHov ? 0.65 : 0.3}))`
                                : `drop-shadow(0 ${isHov ? '6px' : '2px'} ${isHov ? '24px' : '8px'} ${p.color}${isHov ? '66' : '30'})`,
                            transition: 'fill 220ms cubic-bezier(0.22,1,0.36,1), stroke-width 220ms cubic-bezier(0.22,1,0.36,1), filter 220ms cubic-bezier(0.22,1,0.36,1)',
                        }}
                    />
                    <rect
                        x={p.boxX - p.boxW / 2 + 1}
                        y={p.boxY - p.boxH / 2 + 1}
                        width={p.boxW - 2}
                        height={(p.boxH - 2) / 3}
                        rx={4}
                        fill={`rgba(255, 255, 255, ${isHov ? 0.2 : 0.08})`}
                        style={{ transition: 'fill 220ms cubic-bezier(0.22,1,0.36,1)' }}
                    />
                    <text
                        x={p.boxX}
                        y={p.boxY - (p.lines.length - 1) * p.baseFontSize * 0.65 + p.baseFontSize * 0.35}
                        textAnchor="middle"
                        className={isExc ? 'tl-dot-label-exceptional' : 'tl-dot-label'}
                        textDecoration={onActivate ? 'underline' : undefined}
                        style={{ fontSize: `${p.baseFontSize}px`, fontWeight: isHov ? 700 : 600 }}
                    >
                        {p.lines.map((line, i) => <tspan key={i} x={p.boxX} dy={i ? p.baseFontSize * 1.3 : 0}>{line}</tspan>)}
                    </text>
                </g>
                <rect
                    ref={glowRef}
                    x={p.boxX - p.boxW / 2} y={p.boxY - p.boxH / 2} width={0} height={0}
                    rx={3} fill={col} opacity={0}
                    style={{ filter: 'blur(3px)', mixBlendMode: 'screen', pointerEvents: 'none' }}
                />
            </g>
        </g>
    );
});

// One timeline dot (glow + dot + hit area). Memoized so hovering a single dot only
// re-renders that dot and the one being left — not all ~50 every mouse-move. All inputs are
// primitives or stable refs (ev from the module events array; handlers via useCallback), so
// the default shallow compare is correct. During the expand x/y change each frame → it
// re-renders then, as intended; on hover (positions static) only the toggled dots re-render.
const DotItem = React.memo(function DotItem({
                                                ev, evIdx, x, y, baseSize, isHovered, isVisible, inFocusedYear,
                                                isExceptional, isNone, dotColor, legendColor, hitR, onEnter, onLeave, onActivate,
                                            }: {
    ev: ProgressEvent; evIdx: number; x: number; y: number; baseSize: number;
    isHovered: boolean; isVisible: boolean; inFocusedYear: boolean;
    isExceptional: boolean; isNone: boolean; dotColor: string; legendColor: string; hitR: number;
    onEnter: (evIdx: number) => void; onLeave: () => void; onActivate: (index: number) => void;
}) {
    const hoveredSize = baseSize * 1.5;
    const dotOpacity = isVisible ? 1 : 0;
    const showGlow = !isNone && (isExceptional || isHovered);
    return (
        <g data-event-id={evIdx} style={{ opacity: dotOpacity, transition: 'opacity 320ms cubic-bezier(0.23, 1, 0.32, 1)' }}>
            {showGlow && (
                <circle
                    cx={x} cy={y} r={hoveredSize + 6}
                    className="tl-dot-glow"
                    style={{
                        fill: legendColor,
                        opacity: isExceptional ? (isHovered ? 0.6 : 0.3) : 0.6,
                        animation: 'softIn 360ms cubic-bezier(0.16, 1, 0.3, 1) backwards',
                    }}
                    pointerEvents="none"
                />
            )}
            {isNone ? (
                <circle
                    cx={x} cy={y} r={isHovered ? hoveredSize : baseSize}
                    fill="#FFFFFF" className="tl-dot"
                    style={{ transition: 'r 360ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                    pointerEvents="none"
                />
            ) : isExceptional ? (
                <circle
                    cx={x} cy={y} r={isHovered ? hoveredSize : baseSize}
                    fill={dotColor} className="tl-dot-exceptional"
                    style={{
                        filter: isHovered
                            ? 'drop-shadow(0 0 6px #FFD60A) drop-shadow(0 0 10px rgba(255,214,10,0.4))'
                            : 'drop-shadow(0 0 3px rgba(255,214,10,0.4))',
                        transition: 'r 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    pointerEvents="none"
                />
            ) : (
                <circle
                    cx={x} cy={y} r={isHovered ? hoveredSize : baseSize}
                    fill={dotColor} className="tl-dot"
                    style={{
                        filter: isHovered ? `drop-shadow(0 0 8px ${legendColor})` : 'none',
                        transition: 'r 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    pointerEvents="none"
                />
            )}
            <circle
                aria-hidden="true" cx={x} cy={y} r={hitR} fill="transparent"
                style={{ pointerEvents: isVisible ? 'auto' : 'none', cursor: ev.article ? 'pointer' : 'default' }}
                onClick={(e) => { if (!inFocusedYear) return; e.stopPropagation(); if (ev.article) onActivate(evIdx); }}
                onMouseEnter={() => { if (!inFocusedYear) return; onEnter(evIdx); }}
                onMouseLeave={() => { if (!inFocusedYear) return; onLeave(); }}
            />
        </g>
    );
});

// ==================== COMPONENT ====================
type Props = {
    events?: ProgressEvent[];
    height?: number;              // optional FIXED override; omit for the fluid default
    baseYearWidth?: number;
    expandedFactor?: number;
    className?: string;
};

export default function ProgressTimeline({
                                             events = filipRealEvents,
                                             height: heightProp,
                                             baseYearWidth,
                                             expandedFactor = 4.2,
                                             className,
                                         }: Props) {
    const {
        TOTAL_YEARS,
        BASE_GAP,
        EXPANDED_GAP,
        PAD_TOP,
        PAD_BOTTOM,
        LEVEL_TOP,
        REVEAL_BIAS,
        EPS,
    } = LAYOUT_CONFIG;

    // Animated horizontal line Y position
    const HORIZONTAL_LINE_Y = 25;

    const containerRef = React.useRef<HTMLDivElement>(null);
    const widthsRef = React.useRef<Float64Array>(new Float64Array(TOTAL_YEARS));
    const gapRef = React.useRef<number>(BASE_GAP);
    const hoverRAF = React.useRef<number | null>(null);
    const pendingHoverX = React.useRef<number | null>(null);
    const prevActiveRef = React.useRef<number | null>(null);
    const currActiveRef = React.useRef<number | null>(null);

    const plotRef = React.useRef<HTMLDivElement>(null);
    const metrics = useGraphMetrics(plotRef, containerRef);
    const isVertical = metrics.vertical;
    const containerWidth = metrics.width;
    const FIXED_TOTAL_WIDTH = Math.max(1, containerWidth);

    const { uiScale, fontRevision } = metrics;

    const derivedBaseYearWidth = React.useMemo(() => {
        const sum = FIXED_TOTAL_WIDTH - (TOTAL_YEARS - 1) * BASE_GAP;
        return sum / TOTAL_YEARS;
    }, [FIXED_TOTAL_WIDTH, TOTAL_YEARS, BASE_GAP]);

    const effectiveBaseYearWidth = isVertical ? metrics.yearHeight : (baseYearWidth ?? derivedBaseYearWidth);

    const [modalData, setModalData] = React.useState<AchievementData | null>(null);
    const [isModalOpen, setIsModalOpen] = React.useState(false);

    const [hoverYear, setHoverYear] = React.useState<number>(-1);
    const [activeYear, setActiveYear] = React.useState<number | null>(null);
    // Hovered event is tracked by its unique index in the `events` array (NOT year+month —
    // several events can share the same month, so a year.month key cross-triggered siblings,
    // which is what made the caption/line highlight look random).
    const [keyEventIdx, setKeyEventIdx] = React.useState<number | null>(null);
    const [pointerEventIdx, setHoveredEventIdx] = React.useState<number | null>(null);
    const hoveredEventIdx = keyEventIdx ?? pointerEventIdx;
    const hoverDelayRef = React.useRef<number | null>(null);

    const [animatedWidths, setAnimatedWidths] = React.useState<number[]>(
        () => Array.from({ length: TOTAL_YEARS }, () => effectiveBaseYearWidth)
    );
    const [animatedGap, setAnimatedGap] = React.useState<number>(BASE_GAP);
    const [hasLoaded, setHasLoaded] = React.useState(false);
    const [showTeaser, setShowTeaser] = React.useState(false);
    const TEASER_EVENT_YEAR = 2019;
    const TEASER_EVENT_MONTH = 6;
    const TEASER_EVENT_LEVEL = 4.8;

    const { showHint, onInteraction, toggleHint } = useHintVisibility();

    const focusedYear = activeYear ?? hoverYear;
    const targetGap = focusedYear >= 0 ? EXPANDED_GAP : BASE_GAP;
    const activeIdx = focusedYear;

    const [showAllEvents, setShowAllEvents] = React.useState(true);

    // Track when the year-expansion animation completes (gates the dot labels).
    const [sizing, setSizing] = React.useState({ key: '', space: 0, retries: 0 });
    const { space: captionSpace, retries } = sizing;
    const captionSizeCache = React.useRef(new Map<string, number>());
    const [captionReadyKey, setCaptionReadyKey] = React.useState('');

    const handleToggle = React.useCallback(() => {
        setShowAllEvents(prev => !prev);
    }, []);

    // Unmount cleanup: cancel every pending timer/rAF so nothing fires setState after
    // the component is gone (the hover-detection rAF in particular was never cancelled).
    React.useEffect(() => {
        return () => {
            if (hoverDelayRef.current) clearTimeout(hoverDelayRef.current);
            if (hoverRAF.current) cancelAnimationFrame(hoverRAF.current);
        };
    }, []);

    const visibleEvents = React.useMemo(() => {
        if (showAllEvents) return events;
        return events.filter(ev => ev.significant === true || ev.impactType === 'None');
    }, [events, showAllEvents]);

    // Stable identity per event = its index in the original `events` array. `filter`/`sort`
    // keep the same object references, so this Map lets dots, captions and lit-dots all agree
    // on one unique id per event (the hover-matching key), free of same-month collisions.
    const eventIndexMap = React.useMemo(() => {
        const m = new Map<ProgressEvent, number>();
        events.forEach((ev, i) => m.set(ev, i));
        return m;
    }, [events]);

    React.useEffect(() => {
        const timer = setTimeout(() => setHasLoaded(true), 100);
        return () => clearTimeout(timer);
    }, []);

    React.useEffect(() => {
        const showTimer = setTimeout(() => setShowTeaser(true), 2000);
        const hideTimer = setTimeout(() => setShowTeaser(false), 5000);
        return () => {
            clearTimeout(showTimer);
            clearTimeout(hideTimer);
        };
    }, []);

    React.useEffect(() => {
        prevActiveRef.current = currActiveRef.current;
        currActiveRef.current = (activeIdx !== null && activeIdx >= 0) ? activeIdx : null;
        if (activeIdx !== null && activeIdx >= 0) {
            onInteraction();
        }
    }, [activeIdx, onInteraction]);

    // The vertical time axis grows in normal flow. Unselected years keep their
    // full CSS-owned height; SVG coordinates, hit regions and anchors see one size.
    const timeExtent = animatedWidths.reduce((sum, h) => sum + h, 0) + (TOTAL_YEARS - 1) * animatedGap;
    const timeTop = 48, timeBottom = timeTop + timeExtent;
    const horizontalTimeCapacity = Math.max(0, FIXED_TOTAL_WIDTH - (TOTAL_YEARS - 1) * targetGap - (TOTAL_YEARS - 1) * 30 - effectiveBaseYearWidth * expandedFactor);
    const horizontalTimeExtra = Math.min(captionSpace, horizontalTimeCapacity);
    const height = isVertical ? timeBottom + 24 : (heightProp ?? metrics.height) + Math.max(0, captionSpace - horizontalTimeCapacity);
    const levelX = React.useCallback((level: number) => 76 + Math.max(0, Math.min(LEVEL_TOP, level)) / LEVEL_TOP * Math.max(1, FIXED_TOTAL_WIDTH - 92), [LEVEL_TOP, FIXED_TOTAL_WIDTH]);

    const yOf = React.useCallback((level: number) => {
        const innerH = height - PAD_TOP - PAD_BOTTOM;
        const clamped = Math.max(0, Math.min(LEVEL_TOP, level));
        return PAD_TOP + (LEVEL_TOP - clamped) / LEVEL_TOP * innerH;
    }, [height, PAD_TOP, PAD_BOTTOM, LEVEL_TOP]);

    const yTop6 = yOf(6);
    const yTop5 = yOf(5);
    const yBottom = yOf(0);

    React.useEffect(() => {
        const next = new Float64Array(TOTAL_YEARS).fill(effectiveBaseYearWidth);
        widthsRef.current = next;
        setAnimatedWidths(Array.from(next));
    }, [effectiveBaseYearWidth, TOTAL_YEARS]);

    const targetWidths = React.useMemo(() => {
        if (isVertical) {
            return Array.from({ length: TOTAL_YEARS }, (_, year) => {
                if (year !== focusedYear) return metrics.yearHeight;
                const count = events.filter(ev => yearIndex(ev.year) === year && ev.category).length;
                return Math.max(metrics.yearHeight, 6 * metrics.eventSpace, (count + 1) * metrics.eventSpace) + captionSpace;
            });
        }
        const sum = FIXED_TOTAL_WIDTH - (TOTAL_YEARS - 1) * targetGap;
        const arr = new Array(TOTAL_YEARS).fill(0);
        if (focusedYear >= 0 && focusedYear < TOTAL_YEARS) {
            const big = effectiveBaseYearWidth * expandedFactor + horizontalTimeExtra;
            const remaining = sum - big;
            const small = Math.max(isVertical ? 0 : 30, remaining / (TOTAL_YEARS - 1));
            arr.fill(small);
            arr[focusedYear] = big;
        } else {
            const normal = sum / TOTAL_YEARS;
            arr.fill(normal);
        }
        return arr;
    }, [FIXED_TOTAL_WIDTH, targetGap, focusedYear, effectiveBaseYearWidth, expandedFactor, TOTAL_YEARS, isVertical, metrics.yearHeight, metrics.eventSpace, events, captionSpace, horizontalTimeExtra]);

    React.useEffect(() => {
        const { DURATION, MAX_FPS, EASING } = ANIMATION_CONFIG;
        const frameBudget = 1000 / MAX_FPS;
        let raf = 0, start: number | null = null, lastCommit = 0, alive = true;

        const targetW = new Float64Array(TOTAL_YEARS);
        for (let i = 0; i < TOTAL_YEARS; i++) targetW[i] = targetWidths[i];
        const targetG = targetGap;
        const initialW = widthsRef.current.slice(0);
        const initialG = gapRef.current;

        const tick = (now: number) => {
            if (!alive) return;
            if (start === null) start = now;
            const t = Math.min(1, (now - start) / DURATION);
            const ease = EASING(t);
            let changed = false;

            for (let i = 0; i < TOTAL_YEARS; i++) {
                const v = initialW[i] + (targetW[i] - initialW[i]) * ease;
                if (Math.abs(v - widthsRef.current[i]) > 0.25) {
                    widthsRef.current[i] = v;
                    changed = true;
                }
            }

            const newG = initialG + (targetG - initialG) * ease;
            if (Math.abs(newG - gapRef.current) > 0.1) {
                gapRef.current = newG;
                changed = true;
            }

            if (t < 1 && changed && (now - lastCommit) >= frameBudget) {
                lastCommit = now;
                const commit = () => {
                    setAnimatedWidths(Array.from(widthsRef.current));
                    setAnimatedGap(gapRef.current);
                };
                // A vertical expansion changes normal-flow height. Commit before
                // the registry's queued read so downstream anchors share this paint.
                if (isVertical) flushSync(commit); else commit();
            }

            if (t < 1) {
                if (isVertical) requestAnchorLayoutFrame(tick);
                else raf = requestAnimationFrame(tick);
            } else {
                widthsRef.current.set(targetW);
                gapRef.current = targetG;
                const commit = () => {
                    setAnimatedWidths(Array.from(targetW));
                    setAnimatedGap(targetG);
                };
                if (isVertical) flushSync(commit); else commit();
            }
        };

        if (isVertical) requestAnchorLayoutFrame(tick);
        else raf = requestAnimationFrame(tick);
        return () => { alive = false; cancelAnimationFrame(raf); };
    }, [targetWidths, targetGap, TOTAL_YEARS, isVertical]);

    const { positions: xAtYear } = React.useMemo(
        () => cumulativeWithGaps(animatedWidths, animatedGap),
        [animatedWidths, animatedGap]
    );

    const yearBounds = React.useMemo(() => {
        const arr: Array<{ left: number; right: number }> = [];
        for (let y = 0; y < TOTAL_YEARS; y++) {
            const left = xAtYear[y];
            const right = (y < TOTAL_YEARS - 1) ? xAtYear[y + 1] : xAtYear[y] + animatedWidths[y];
            arr.push({ left, right });
        }
        return arr;
    }, [xAtYear, animatedWidths, TOTAL_YEARS]);

    const handleMouseMove = React.useCallback((e: React.MouseEvent<SVGSVGElement>) => {
        if (activeYear !== null && activeYear >= 0) return;
        const svg = e.currentTarget;

        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const svgP = pt.matrixTransform(svg.getScreenCTM()?.inverse());

        const minHoverY = 25;
        if (svgP.y < minHoverY) {
            setHoverYear(-1);
            return;
        }

        pendingHoverX.current = svgP.x;

        if (hoverRAF.current == null) {
            hoverRAF.current = requestAnimationFrame(() => {
                if (pendingHoverX.current == null) {
                    hoverRAF.current = null;
                    return;
                }
                const x = pendingHoverX.current;
                pendingHoverX.current = null;
                for (let y = 0; y < yearBounds.length; y++) {
                    const { left, right } = yearBounds[y];
                    if (x >= left && x < right) {
                        setHoverYear(y);
                        hoverRAF.current = null;
                        return;
                    }
                }
                setHoverYear(-1);
                hoverRAF.current = null;
            });
        }
    }, [activeYear, yearBounds]);

    const handleMouseLeave = React.useCallback(() => {
        if (hoverRAF.current) cancelAnimationFrame(hoverRAF.current);
        hoverRAF.current = null;
        if (activeYear === null) setHoverYear(-1);
    }, [activeYear]);

    const handleSvgClick = React.useCallback((e: React.MouseEvent<SVGSVGElement>) => {
        const svg = e.currentTarget;

        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const svgP = pt.matrixTransform(svg.getScreenCTM()?.inverse());
        const x = isVertical ? timeBottom - svgP.y : svgP.x;

        for (let y = 0; y < yearBounds.length; y++) {
            const { left, right } = yearBounds[y];
            if (x >= left && x < right) {
                setActiveYear(prev => (prev === y ? null : y));
                return;
            }
        }
    }, [yearBounds, isVertical, timeBottom]);

    const measureSvgRef = React.useRef<SVGSVGElement | null>(null);
    const storyOpener = React.useRef<SVGCircleElement | null>(null);
    // A desktop preview can be open by hover alone. Pin that same year
    // before focus so every path returns to the same mounted event.
    const handleDotActivate = React.useCallback(async (index: number) => {
        const ev = events[index];
        if (!ev?.article) return;
        const year = yearIndex(ev.year);
        if (activeYear !== year) flushSync(() => setActiveYear(year));
        const opener = measureSvgRef.current?.querySelector<SVGCircleElement>(`[data-story-key="${index}"]`);
        if (!opener) return;
        storyOpener.current = opener;
        opener.focus({ preventScroll: true });
        const data = await loadAchievement(ev.article);
        if (document.activeElement !== opener) return;
        setModalData(data);
        setIsModalOpen(true);
    }, [activeYear, events]);
    const handleDotEnter = React.useCallback((evIdx: number) => {
        if (hoverDelayRef.current) clearTimeout(hoverDelayRef.current);
        hoverDelayRef.current = window.setTimeout(() => setHoveredEventIdx(evIdx), 150);
    }, []);
    const handleDotLeave = React.useCallback(() => {
        if (hoverDelayRef.current) {
            clearTimeout(hoverDelayRef.current);
            hoverDelayRef.current = null;
        }
        setHoveredEventIdx(null);
    }, []);

    const {
        normal,
        big
    } = spansForGap(TOTAL_YEARS, effectiveBaseYearWidth, expandedFactor, FIXED_TOTAL_WIDTH, targetGap, isVertical ? 0 : 30);
    const rawRevealByYear = animatedWidths.map(w => {
        const denom = Math.max(1e-3, big - normal);
        return Math.max(0, Math.min(1, (w - normal) / denom));
    });

    const maxRevealIdx = React.useMemo(() => {
        let max = -1, idx = -1;
        for (let i = 0; i < rawRevealByYear.length; i++) {
            if (rawRevealByYear[i] > max) {
                max = rawRevealByYear[i];
                idx = i;
            }
        }
        return max > EPS ? idx : -1;
    }, [rawRevealByYear, EPS]);

    const eventsByYear = React.useMemo(() => {
        const m = new Map<number, ProgressEvent[]>();
        for (const ev of events) {
            const yi = yearIndex(ev.year);
            if (yi < 0 || yi >= TOTAL_YEARS) continue;
            if (!m.has(yi)) m.set(yi, []);
            m.get(yi)!.push(ev);
        }
        for (const arr of m.values()) arr.sort((a, b) => a.month - b.month);
        return m;
    }, [events, TOTAL_YEARS]);

    const projectVertical = React.useCallback((ev: ProgressEvent) => {
        const year = yearIndex(ev.year), bounds = yearBounds[year];
        return { x: levelX(ev.level), y: timeBottom - (bounds.left + (ev.month - 1) / 12 * (bounds.right - bounds.left)) };
    }, [yearBounds, levelX, timeBottom]);

    const points = React.useMemo(() => {
        const pts: { x: number; y: number }[] = [];
        for (let y = 0; y < TOTAL_YEARS; y++) {
            const evs = eventsByYear.get(y) || [];
            if (evs.length === 0) continue;
            const yearStart = xAtYear[y];
            const yearEnd = y < TOTAL_YEARS - 1 ? xAtYear[y + 1] : xAtYear[y] + animatedWidths[y];
            const span = yearEnd - yearStart;
            for (const ev of evs) {
                const t = (ev.month - 1) / 12;
                const x = yearStart + t * span;
                pts.push(isVertical ? projectVertical(ev) : { x, y: yOf(ev.level) });
            }
        }
        return pts;
    }, [eventsByYear, xAtYear, animatedWidths, animatedGap, yOf, TOTAL_YEARS, isVertical, timeBottom, FIXED_TOTAL_WIDTH, projectVertical]);

    const pathD = React.useMemo(() => straightPath(points), [points]);

    const pathLength = React.useMemo(() => {
        if (points.length < 2) return 2000;
        let total = 0;
        for (let i = 1; i < points.length; i++) {
            const dx = points[i].x - points[i - 1].x;
            const dy = points[i].y - points[i - 1].y;
            total += Math.sqrt(dx * dx + dy * dy);
        }
        return total;
    }, [points]);

    const uid = React.useId();

    const focusHighlight = React.useMemo(() => {
        if (focusedYear < 0) return null;

        const left = xAtYear[focusedYear];
        const right = (focusedYear < TOTAL_YEARS - 1)
            ? xAtYear[focusedYear + 1]
            : xAtYear[focusedYear] + animatedWidths[focusedYear];
        const width = right - left;

        const glowXId = `glowX-${uid}`;
        const fadeYId = `fadeY-${uid}`;
        const maskId = `fadeMask-${uid}`;

        return (
            <g pointerEvents="none">
                <defs>
                    <linearGradient id={glowXId} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                        <stop offset="18%" stopColor="#fff" stopOpacity="0.06" />
                        <stop offset="50%" stopColor="#fff" stopOpacity="0.12" />
                        <stop offset="82%" stopColor="#fff" stopOpacity="0.06" />
                        <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                    </linearGradient>

                    <linearGradient
                        id={fadeYId}
                        x1="0" y1="0" x2="0" y2="1"
                    >
                        <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                        <stop offset="6%" stopColor="#fff" stopOpacity="1" />
                        <stop offset="94%" stopColor="#fff" stopOpacity="1" />
                        <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                    </linearGradient>

                    <mask id={maskId}>
                        <rect x={0} y={0} width={FIXED_TOTAL_WIDTH} height={height} fill={`url(#${fadeYId})`} />
                    </mask>
                </defs>

                <rect
                    x={left}
                    y={0}
                    width={width}
                    height={height}
                    fill={`url(#${glowXId})`}
                    mask={`url(#${maskId})`}
                    style={{ mixBlendMode: 'screen' }}
                />
            </g>
        );
    }, [focusedYear, xAtYear, animatedWidths, FIXED_TOTAL_WIDTH, height, uid, TOTAL_YEARS]);

    const legend = (
        <div className="tl-legend-inline" aria-hidden="true">
            <span className="tl-legend-title">IMPACT SCALE</span>
            {impactConfig.types.map((type) => (
                <span key={type} className="tl-legend-item">
                    <i
                        className="tl-legend-dot"
                        style={{
                            background: impactConfig.legendColors[type],
                            boxShadow: `0 0 6px ${impactConfig.legendColors[type]}60`,
                            borderColor: `${impactConfig.legendColors[type]}55`,
                        }}
                    />
                    {type}
                </span>
            ))}
        </div>
    );

    const toggleControl = (
        <div className="tl-toggle-wrapper">
            <button
                className="tl-toggle-container" disabled={!hasLoaded}
                onClick={handleToggle}
                aria-pressed={!showAllEvents}
                aria-label={showAllEvents ? "Show key milestones only" : "Show all events"}
            >
                <span className={clsx("tl-toggle-label-left", showAllEvents && "tl-toggle-label-active")}>
                    Show All Events
                </span>

                <div
                    className="tl-toggle-track"
                    data-key-active={!showAllEvents}
                >
                    <div
                        className="tl-toggle-slider"
                        data-gold={!showAllEvents}
                    />
                </div>

                <span className={clsx("tl-toggle-label-right", !showAllEvents && "tl-toggle-label-active")}>
                    Key Milestones
                </span>
            </button>
        </div>
    );

    const interactionHint = showHint && (
        <div className="tl-hint">
            {isVertical ? 'Tap a year to expand or collapse it.' : 'Hover to preview a year. Click to lock or unlock it.'}
            {' '}Select an underlined caption or its dot to open the story.
        </div>
    );

    const infoButton = (
        <button
            className="tl-info-btn" disabled={!hasLoaded}
            onClick={toggleHint}
            aria-label="Show interaction help"
            aria-expanded={showHint}
            type="button"
        >
            <span ref={observeDecorativeLoop} className="tl-info-face" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="5.5" r="1" fill="currentColor"/>
                <path d="M10 9V15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
            </svg></span>
        </button>
    );

    // Measure caption glyphs without inserting SVG nodes or forcing layout per
    // substring. Font notifications invalidate advances; semantic geometry keys
    // below only change when the measured metrics actually change.
    const textMeasureContext = React.useRef<CanvasRenderingContext2D | null>(null);
    const textDimCache = React.useRef<Map<string, { width: number; height: number }>>(new Map());

    const getTextDimensions = React.useCallback((text: string, fontPx = 13): { width: number; height: number } => {
        const key = `${fontRevision}|${text}|${fontPx}`;
        const cached = textDimCache.current.get(key);
        if (cached) return cached;

        const context = textMeasureContext.current ?? (textMeasureContext.current = document.createElement('canvas').getContext('2d'));
        if (!context) return { width: text.length * fontPx, height: fontPx };
        context.font = "700 " + fontPx + "px 'Rajdhani', 'Rajdhani Fallback', monospace";
        context.letterSpacing = (fontPx * .06) + 'px';
        const measured = context.measureText(text);
        const dim = { width: Math.ceil(Math.max(measured.width, measured.actualBoundingBoxLeft + measured.actualBoundingBoxRight)) + 1,
            height: Math.ceil(measured.actualBoundingBoxAscent + measured.actualBoundingBoxDescent) || fontPx };
        textDimCache.current.set(key, dim);
        return dim;
    }, [fontRevision]);

    // Static chart scaffold (level gridlines + level labels + Y-axis caption). Depends
    // only on the height-derived y-scale and the chart width — NOT on animatedWidths —
    // so memoizing it keeps React from reconciling these ~13 nodes on every frame of
    // the year-expansion animation. Recomputes only when the height (yOf) or width changes.
    const levelGrid = React.useMemo(() => (
        <>
            {Array.from({ length: 6 }).map((_, i) => (
                <line key={`lvl-${i}`} x1={0} x2={FIXED_TOTAL_WIDTH} y1={yOf(i)} y2={yOf(i)} className="tl-tick" />
            ))}
            {Array.from({ length: 6 }).map((_, i) => (
                <text key={`lvl-label-${i}`} x={2} y={yOf(i) - 3} className="tl-level-label">{i}</text>
            ))}
            <g transform={`translate(-10, ${((yTop5 + yBottom) / 2) - 6})`}>
                <text transform="rotate(-90)" textAnchor="middle" className="tl-y-axis-caption">
                    PROGRESS LEVEL
                </text>
            </g>
        </>
    ), [yOf, FIXED_TOTAL_WIDTH, yTop5, yBottom]);

    // Routing is screen-space and orientation-aware. Hover is deliberately absent
    // from the inputs: the solver reserves the full hover envelope up front.
    // The final animation commit copies the exact targets. A tolerance here
    // could route twice and measure labels from a different frame on replay.
    const dimensionsSettled = animatedWidths.every((width, i) => width === targetWidths[i]) && animatedGap === targetGap;
    const captionSizingKey = React.useMemo(() => JSON.stringify([focusedYear, metrics.width, metrics.height, metrics.yearHeight, metrics.eventSpace,
        isVertical, uiScale, expandedFactor, baseYearWidth, showAllEvents, events,
        visibleEvents.filter(ev => yearIndex(ev.year) === focusedYear).map(ev => [ev.category, ...ev.category.split(/\s+/)].map(text => getTextDimensions(text, 13 * uiScale)))]),
    [focusedYear, metrics.width, metrics.height, metrics.yearHeight, metrics.eventSpace, isVertical, uiScale, expandedFactor, baseYearWidth, showAllEvents, events, visibleEvents, getTextDimensions]);
    const captionGeometryKey = `${captionSizingKey}/${captionSpace}`;
    // Reserve chronological clearance for edge-clustered origins with only one
    // normal face. Otherwise a neighbouring point can seal that face before
    // the smallest intact-word caption fits. This uses base geometry, not the
    // animated span; the full router still validates every resulting layout.
    const originSpacing = React.useMemo(() => {
        if (focusedYear < 0) return 0;
        const selected = visibleEvents.filter(ev => yearIndex(ev.year) === focusedYear && ev.category);
        const baseHeight = heightProp ?? metrics.height;
        const count = events.filter(ev => yearIndex(ev.year) === focusedYear && ev.category).length;
        const base = (isVertical ? Math.max(metrics.yearHeight, 6 * metrics.eventSpace, (count + 1) * metrics.eventSpace)
            : effectiveBaseYearWidth * expandedFactor) + targetGap;
        const lo = isVertical ? 72 : 38 * uiScale;
        const hi = isVertical ? FIXED_TOTAL_WIDTH - 8 : baseHeight - PAD_BOTTOM - 8;
        const origins = selected.map(ev => {
            const normal = isVertical ? levelX(ev.level) : PAD_TOP + (LEVEL_TOP - ev.level) / LEVEL_TOP * (baseHeight - PAD_TOP - PAD_BOTTOM);
            const wordExtent = Math.max(...ev.category.split(/\s+/).map(word => getTextDimensions(word, 13 * uiScale).width)) + 24 * uiScale;
            const extent = isVertical ? wordExtent : 23 * uiScale;
            const radius = (ev.dotSize ?? impactConfig.defaultDotSize) * uiScale * 1.6 + 3;
            const room = 1.14 * extent + radius + 4;
            const negative = normal - lo >= room, positive = hi - normal >= room;
            const edgeRoom = Math.min((ev.month - 1) / 12, 1 - (ev.month - 1) / 12) * base;
            const edgeCluster = edgeRoom < radius + 3 + .57 * (isVertical ? 23 * uiScale : wordExtent);
            return { ev, normal, radius, side: negative === positive || !edgeCluster ? 0 : positive ? 1 : -1 };
        });
        let span = 0;
        for (const a of origins) for (const b of origins) {
            const months = Math.abs(a.ev.month - b.ev.month);
            if (!a.side || a.side !== b.side || !months) continue;
            const forward = (b.normal - a.normal) * a.side;
            const guard = a.radius + 3, clearance = b.radius + 2.3;
            if (forward > guard - clearance && forward < guard + clearance)
                span = Math.max(span, (clearance + 2) * 12 / months);
        }
        return Math.max(0, Math.ceil(span / metrics.eventSpace) * metrics.eventSpace - base);
    }, [focusedYear, visibleEvents, heightProp, metrics.height, metrics.yearHeight, metrics.eventSpace, isVertical,
        uiScale, FIXED_TOTAL_WIDTH, PAD_BOTTOM, PAD_TOP, LEVEL_TOP, levelX, getTextDimensions, events,
        effectiveBaseYearWidth, expandedFactor, targetGap]);
    React.useLayoutEffect(() => {
        let alive = true;
        requestAnchorLayoutFrame(() => { if (alive) flushSync(() => setSizing({
            key: captionSizingKey, space: captionSizeCache.current.get(captionSizingKey) ?? originSpacing, retries: 0,
        })); });
        return () => { alive = false; };
    }, [captionSizingKey, originSpacing]);
    React.useLayoutEffect(() => {
        if (focusedYear >= 0 && dimensionsSettled && sizing.key === captionSizingKey) setCaptionReadyKey(captionGeometryKey);
    }, [focusedYear, dimensionsSettled, captionGeometryKey, sizing.key, captionSizingKey]);
    const lit = focusedYear >= 0 && sizing.key === captionSizingKey && dimensionsSettled && captionReadyKey === captionGeometryKey;
    const prefersReduced = useReducedMotion();
    const captionLayout = React.useMemo(() => {
        const empty = { placements: [] as CaptionPlacement[], complete: true, diagnostics: { phase: 0, searchNodes: 0, candidates: [] as number[], cacheHit: false, computeMs: 0 } };
        if (!lit) return empty;
        const preparationStart = performance.now();
        const project = (ev: ProgressEvent) => {
            if (isVertical) return projectVertical(ev);
            const yi = yearIndex(ev.year), start = xAtYear[yi];
            const end = yi < TOTAL_YEARS - 1 ? xAtYear[yi + 1] : start + animatedWidths[yi];
            return { x: start + (ev.month - 1) / 12 * (end - start), y: yOf(ev.level) };
        };
        const baseFontSize = 13 * uiScale;
        const maxTextWidth = Math.max(24, Math.min(210 * uiScale, (FIXED_TOTAL_WIDTH - (isVertical ? 100 : 36)) / 1.14 - 32 * uiScale));
        const meta = visibleEvents.filter(ev => yearIndex(ev.year) === focusedYear && ev.category)
            .slice().sort((a, b) => a.month - b.month).map(ev => {
                const id = eventIndexMap.get(ev)!;
                const wordWidth = Math.min(maxTextWidth, Math.max(...ev.category.split(/\s+/).map(word => getTextDimensions(word, baseFontSize).width)));
                const sizes = [1, .75, .55, .35].map(factor => {
                    const lines = wrapCaption(ev.category, Math.max(wordWidth, maxTextWidth * factor), text => getTextDimensions(text, baseFontSize).width);
                    return { lines, width: Math.max(...lines.map(line => getTextDimensions(line, baseFontSize).width)) + 24 * uiScale,
                        height: baseFontSize * (1 + (lines.length - 1) * 1.3) + 10 * uiScale };
                }).filter((size, i, all) => all.findIndex(s => s.width === size.width && s.height === size.height) === i);
                // Only offer compact line breaks in narrow vertical plots.
                // The solver tries the original intact-word options first.
                const compact = isVertical && FIXED_TOTAL_WIDTH < 320
                    ? compactCaptionSizes(ev.category, uiScale, text => getTextDimensions(text, baseFontSize).width)
                    : undefined;
                return { ev, id, point: project(ev), ...sizes[0], variants: sizes.slice(1), compact };
            });
        // All scaffold text is an obstacle, including chapter captions and the
        // selected year's months. SVG getBBox uses the same user-space as routing.
        const obstacles = Array.from(measureSvgRef.current?.querySelectorAll('text') ?? [])
            .filter(el => !el.closest('[data-caption-id]'))
            .map(el => { const b = el.getBBox(); return inflate({ x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height }, 5); });
        const year = yearBounds[focusedYear];
        const frame = isVertical ? { x1: 68, y1: timeBottom - year.right, x2: FIXED_TOTAL_WIDTH - 8, y2: timeBottom - year.left }
            : { x1: year.left, y1: 0, x2: year.right, y2: height };
        const bounds = isVertical ? { x1: 72, x2: FIXED_TOTAL_WIDTH - 8, y1: frame.y1 + 4, y2: frame.y2 - 4 }
            : { x1: frame.x1 + 4, x2: frame.x2 - 4, y1: 38 * uiScale, y2: yBottom - 8 };
        const preparationMs = performance.now() - preparationStart;
        const solved = layoutTimelineCaptions({ captions: meta, vertical: isVertical, scale: uiScale, frame, bounds,
            graph: points.slice(1).map((b, i) => ({ a: points[i], b })),
            dots: events.map((ev, id) => ({ id, point: project(ev), radius: (ev.dotSize ?? impactConfig.defaultDotSize) * uiScale * 1.6 + 3 })), obstacles });
        const placement = (r: CaptionRoute): CaptionPlacement => {
            const m = meta.find(m => m.id === r.id)!;
            return { key: 'cap-' + m.id, evIdx: m.id, isExceptional: m.ev.impactType === 'Exceptional',
                color: impactConfig.legendColors[m.ev.impactType],
                boxX: r.center.x, boxY: r.center.y, boxW: r.width, boxH: r.height, baseFontSize, lines: r.lines ?? m.lines,
                leaderD: r.d, leaderLen: r.length,
                entry: r.entry, connX: r.end.x, connY: r.end.y, route: r };
        };
        const result = { placements: solved.placed.map(placement), complete: solved.complete, diagnostics: solved.diagnostics };
        window.dispatchEvent(new CustomEvent('timeline-caption-plan', { detail: { preparationMs, computeMs: solved.diagnostics.computeMs,
            totalMs: performance.now() - preparationStart, cacheHit: solved.diagnostics.cacheHit, complete: solved.complete } }));
        return result;
    }, [lit, focusedYear, visibleEvents, isVertical, projectVertical, xAtYear, animatedWidths, yOf, TOTAL_YEARS,
        uiScale, FIXED_TOTAL_WIDTH, eventIndexMap, getTextDimensions, timeTop, timeBottom, yBottom, points, events, height, yearBounds]);
    const captionPlacements = captionLayout.placements;
    React.useLayoutEffect(() => {
        if (!lit || !captionLayout.complete) return;
        const cache = captionSizeCache.current;
        cache.delete(captionSizingKey); cache.set(captionSizingKey, captionSpace);
        if (cache.size > 48) cache.delete(cache.keys().next().value!);
    }, [lit, captionLayout.complete, captionSizingKey, captionSpace]);
    // Only after searching the current year region with joint placement/routing
    // may additional normal-flow space be requested. Never publish a partial layout.
    React.useLayoutEffect(() => {
        if (!lit || captionLayout.complete || retries >= MAX_CAPTION_RETRIES) return;
        let alive = true;
        requestAnchorLayoutFrame(() => { if (alive) flushSync(() => {
            // Use a fixed number of event slots per retry, independent of
            // the previous failed height. Ignore superseded selection work.
            setSizing(current => current !== sizing ? current : {
                ...current, space: current.space + 5.5 * metrics.eventSpace, retries: retries + 1,
            });
        }); });
        return () => { alive = false; };
    }, [lit, captionLayout.complete, retries, sizing, metrics.eventSpace]);

    // Bright copies of the focused year's dots — they stay lit on top while the base
    // chart dims. Tracks positions live (cheap) so they're correct during the expand too.
    const litDots = React.useMemo(() => {
        if (focusedYear < 0) return [];
        return visibleEvents
            .filter(ev => {
                const yIdx = yearIndex(ev.year);
                const isVis = showAllEvents || ev.significant === true || ev.impactType === 'None';
                return yIdx === focusedYear && isVis;
            })
            .map(ev => {
                const yIdx = yearIndex(ev.year);
                const yearStart = xAtYear[yIdx];
                const yearEnd = yIdx < TOTAL_YEARS - 1 ? xAtYear[yIdx + 1] : xAtYear[yIdx] + animatedWidths[yIdx];
                const span = yearEnd - yearStart;
                const evIdx = eventIndexMap.get(ev) ?? -1;
                return {
                    key: `lit-${evIdx}`,
                    evIdx,
                    x: yearStart + ((ev.month - 1) / 12) * span,
                    y: yOf(ev.level),
                    r: (ev.dotSize ?? impactConfig.defaultDotSize) * uiScale,
                    fill: impactConfig.colors[ev.impactType],
                    glow: impactConfig.legendColors[ev.impactType],
                    isNone: ev.impactType === 'None',
                };
            });
    }, [focusedYear, visibleEvents, showAllEvents, xAtYear, animatedWidths, yOf, uiScale, TOTAL_YEARS, eventIndexMap]);

    // Keep the same keyed labels and story openers through orientation changes.
    // The pointer hit regions stay in the chart below this keyboard layer.
    const focusYear = (year: number) => {
        measureSvgRef.current?.querySelector<SVGTextElement>(`[data-year-key="${year}"]`)?.focus();
    };
    const toggleYear = (year: number) => {
        handleMouseLeave();
        setHoverYear(-1);
        setActiveYear(previous => previous === year ? null : year);
        onInteraction();
    };
    const graphKeys = (e: React.KeyboardEvent<SVGGElement>) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const target = e.target as SVGElement;
        const year = Number(target.dataset.yearKey ?? target.dataset.storyYear);
        if (!Number.isInteger(year)) return;
        let next = year;
        switch (e.key) {
            case 'ArrowUp':
            case 'ArrowRight': next++; break;
            case 'ArrowDown':
            case 'ArrowLeft': next--; break;
            case 'Home': next = 0; break;
            case 'End': next = TOTAL_YEARS - 1; break;
            case 'Escape':
                handleMouseLeave();
                setHoverYear(-1);
                setActiveYear(null);
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (!e.repeat) {
                    if (target.dataset.storyYear !== undefined) {
                        void handleDotActivate(Number(target.dataset.storyKey));
                    } else toggleYear(year);
                }
                return;
            default: return;
        }
        e.preventDefault();
        focusYear(Math.max(0, Math.min(next, TOTAL_YEARS - 1)));
    };

    // Native focus scrolling can stop under the fixed header. Recheck after
    // expansion or a breakpoint change, without running a second scroll loop.
    const revealKey = React.useCallback(() => {
        const el = document.activeElement;
        // Transferring focus to or from a story must not recenter the
        // page when its caption is visible but its dot is behind the header.
        if (el === storyOpener.current) return;
        if (!(el instanceof SVGElement) || !measureSvgRef.current?.contains(el) || !el.matches(':focus-visible')) return;
        const bounds = el.getBoundingClientRect();
        const edge = document.querySelector('.glass-nav')?.getBoundingClientRect().bottom ?? 0;
        if (bounds.top < edge + 12 || bounds.bottom > window.innerHeight - 12) {
            el.scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
        }
    }, []);
    React.useLayoutEffect(() => {
        // Vertical reflow can move a focused dot across the viewport edge
        // before the year settles, including while a story is closing.
        revealKey();
    }, [dimensionsSettled, isVertical, height, FIXED_TOTAL_WIDTH, keyEventIdx, revealKey]);

    const yearControls = (
        <g key="timeline-years" onKeyDown={graphKeys} onFocus={revealKey}>
            {yearBounds.map(({left, right}, year) => {
                const cx = (left + right) / 2;
                const expanded = focusedYear === year;
                const selected = activeYear === year;
                const dim = focusedYear >= 0 && !expanded;
                const colWidth = FIXED_TOTAL_WIDTH / TOTAL_YEARS;
                const baseFontSize = colWidth < 36 ? 11 : colWidth < 46 ? 12 : 14;
                const fullLabel = 2016 + year;
                const abbreviate = !isVertical && !expanded && colWidth < 46;
                const stories = (eventsByYear.get(year) ?? []).filter(ev => ev.article && visibleEvents.includes(ev));
                return (
                    <g key={year}>
                        <text
                            className={isVertical ? 'tl-v-year' : 'tl-year-typo'}
                            x={isVertical ? 0 : cx}
                            y={isVertical ? timeBottom - cx : yBottom + 36}
                            textAnchor={isVertical ? undefined : 'middle'}
                            dominantBaseline={isVertical ? 'central' : undefined}
                            fill={isVertical ? (selected ? '#FFD60A' : '#fff') : undefined}
                            style={isVertical ? undefined : {
                                fill: expanded ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.78)',
                                opacity: dim ? 0.45 : 1,
                                fontWeight: 700,
                                fontSize: (expanded ? 16 : baseFontSize) * uiScale,
                                letterSpacing: expanded ? '0.2em' : '0.16em',
                            }}
                            data-year-key={year} role={hasLoaded ? "button" : undefined} tabIndex={hasLoaded ? 0 : undefined}
                            aria-label={`Year ${fullLabel}${stories.length ? ', ' + stories.length + (stories.length === 1 ? ' story' : ' stories') : ''}`}
                            aria-expanded={hasLoaded ? expanded : undefined} aria-pressed={hasLoaded ? selected : undefined}
                            aria-describedby={hasLoaded ? uid + '-keys' : undefined}
                            onClick={e => {
                                // Assistive activation has no pointer coordinates.
                                if (e.detail === 0) { e.stopPropagation(); toggleYear(year); }
                            }}
                        >{abbreviate ? `'${String(fullLabel).slice(2)}` : fullLabel}</text>
                        {!isVertical && selected && (
                            <text x={cx} y={yBottom + 50} textAnchor="middle" className="tl-year-lock-hint"
                                aria-hidden="true" style={{
                                    fill: 'rgba(255, 255, 255, 0.9)', fontSize: `${10 * uiScale}px`,
                                    fontFamily: 'Rajdhani, monospace', letterSpacing: '0.08em', textTransform: 'uppercase',
                                }}>[ Click to unlock ]</text>
                        )}
                        {selected && stories.map(ev => {
                            const index = eventIndexMap.get(ev)!;
                            const point = isVertical ? projectVertical(ev) : {
                                x: left + ((ev.month - 1) / 12) * (right - left), y: yOf(ev.level),
                            };
                            return <circle key={index} data-story-year={year} data-story-key={index}
                                cx={point.x} cy={point.y} r={isVertical ? 14 : Math.max(12, 12 * uiScale)}
                                fill="none" pointerEvents="none" role="button" tabIndex={0}
                                aria-label={`Open ${ev.category} story, ${ev.year}`} aria-haspopup="dialog"
                                onFocus={() => setKeyEventIdx(index)}
                                onBlur={() => {
                                    setKeyEventIdx(null);
                                    if (!isModalOpen) storyOpener.current = null;
                                }}
                                onClick={e => {
                                    e.stopPropagation();
                                    void handleDotActivate(index);
                                }}/>;
                        })}
                    </g>
                );
            })}
        </g>
    );

    return (
        <>
            <style>{styles}</style>
            <div
                className={clsx('tl-wrap', className)}
                ref={containerRef}
                role="group" aria-label="Progress timeline"
            >
                <span id={uid + '-keys'} hidden>
                    Arrows move between years. Enter or Space selects or releases a year.
                    Tab reaches stories in the selected year. Escape collapses it.
                </span>
                {/* Animated LineAnchor path overlay (high z-index so it sits above the chart).
                    The line arrives from TimelineTitle on the LEFT, crosses L→R above the
                    chart, and descends the RIGHT side (knee + exit) toward ProjectTitle.
                    Chart internals are untouched. */}
                <div className="pointer-events-none absolute inset-0 z-[100]">
                    <div className="r-frame timeline-layout relative h-full">
                    {/* Top entry */}
                    <div className="absolute left-0 top-[20px]">
                        <LineAnchor id="timeline-top" position="left" space="composition" />
                    </div>

                    {/* Horizontal run */}
                    <div className="absolute left-0 w-0" style={{ top: `${HORIZONTAL_LINE_Y}px` }}>
                        <LineAnchor id="timeline-left" position="left" space="composition" />
                    </div>
                    <div className="absolute right-0 w-0" style={{ top: `${HORIZONTAL_LINE_Y}px` }}>
                        <LineAnchor id="timeline-right" position="right" space="composition" rail="content" />
                    </div>

                    {/* Bottom exit */}
                    <div className="absolute right-0 bottom-[40px]">
                        <LineAnchor id="timeline-bottom" position="right" space="composition" rail="content" />
                    </div>
                    </div>
                </div>

                <div className="r-frame timeline-layout">
                <div className="tl-rail">
                    {/* Spacer so controls sit just under the horizontal line */}


                    {/* Controls in the band between line and graph */}
                    <div className="tl-controls-row">
                        <div className="tl-controls-left">
                            {infoButton}
                            {interactionHint}
                        </div>
                        <div className="tl-controls-center">
                            {toggleControl}
                        </div>
                        <div className="tl-controls-right">
                            {legend}
                        </div>
                    </div>

                    {/* Graph, fixed height, starts below controls */}
                    <div
                        className="tl-plot"
                        ref={plotRef}
                        data-caption-complete={lit && captionLayout.complete}
                        data-caption-space={captionSpace}
                        data-caption-retries={retries}
                        data-caption-exhausted={lit && !captionLayout.complete && retries >= MAX_CAPTION_RETRIES}
                        data-caption-search={JSON.stringify(captionLayout.diagnostics)}
                        style={isVertical || captionSpace > 0 ? { height } : heightProp === undefined ? undefined : { height: heightProp }}
                    >
                        <span data-timeline-height="" aria-hidden="true" style={{ position: 'absolute', width: 0, height: 'var(--r-timeline-height)', visibility: 'hidden', pointerEvents: 'none' }}/>
                        {isVertical ? <svg className="tl-svg tl-vertical-svg" ref={measureSvgRef}
                            viewBox={`0 0 ${FIXED_TOTAL_WIDTH} ${height}`}
                            onClick={handleSvgClick} aria-label="Timeline: time progresses upward, impact levels run horizontally">
                            {GRAPH_GRADIENTS}
                            <text className="tl-v-axis" x={76} y={12}>IMPACT LEVEL →</text>
                            <text className="tl-v-axis" x={0} y={12}>TIME ↑</text>
                            {Array.from({ length: LEVEL_TOP + 1 }, (_, level) => <g key={level}>
                                <line className="tl-v-level-line" x1={levelX(level)} x2={levelX(level)} y1={timeTop} y2={timeBottom}/>
                                <text className="tl-v-level" x={levelX(level)} y={32} textAnchor="middle">{level}</text>
                            </g>)}
                            {yearBounds.map((bounds, year) => {
                                const top = timeBottom - bounds.right, bottom = timeBottom - bounds.left;
                                const span = bottom - top;
                                return <g key={year}>
                                    {focusedYear === year && <rect x={68} y={top} width={FIXED_TOTAL_WIDTH - 68} height={span} fill="#ffffff07"/>}
                                    <line className="tl-v-year-line" x1={68} x2={FIXED_TOTAL_WIDTH - 8} y1={bottom} y2={bottom}/>
                                    <rect className="tl-v-year-hit" data-year={2016 + year} x={0} y={top} width={FIXED_TOTAL_WIDTH} height={span}
                                        fill="transparent" aria-hidden="true"/>
                                    {focusedYear === year && Array.from({ length: 12 }, (_, month) => {
                                        const y = bottom - month / 12 * span;
                                        return <g key={month} pointerEvents="none">
                                            <line className="tl-v-month-line" x1={68} x2={FIXED_TOTAL_WIDTH - 8} y1={y} y2={y}/>
                                            <text className="tl-v-month" x={60} y={y} dominantBaseline="central" textAnchor="end">{String(month + 1).padStart(2, '0')}</text>
                                        </g>;
                                    })}
                                </g>;
                            })}
                            <g style={{ opacity: focusedYear >= 0 ? .6 : 1, transition: 'opacity 420ms cubic-bezier(.16,1,.3,1)' }}>
                                <path className="tl-path" d={pathD}/>
                                {chapterLines.map((chapter, i) => {
                                    const y = projectVertical({ year: chapter.year, month: chapter.month, level: 0 } as ProgressEvent).y;
                                    return <g key={i} pointerEvents="none">
                                        <line className="tl-chapter-line" x1={76} x2={FIXED_TOTAL_WIDTH - 16} y1={y} y2={y}/>
                                        <text className="tl-v-chapter" x={FIXED_TOTAL_WIDTH - 16} y={y - 8} textAnchor="end">{chapter.label}</text>
                                    </g>;
                                })}
                            </g>
                            {events.map((ev, i) => {
                                const p = projectVertical(ev), inFocusedYear = focusedYear === yearIndex(ev.year);
                                return <DotItem key={i} ev={ev} evIdx={i} x={p.x} y={p.y}
                                    baseSize={(ev.dotSize ?? impactConfig.defaultDotSize) * uiScale}
                                    isHovered={inFocusedYear && hoveredEventIdx === i} inFocusedYear={inFocusedYear}
                                    isVisible={showAllEvents || ev.significant === true || ev.impactType === 'None'}
                                    isExceptional={ev.impactType === 'Exceptional'} isNone={ev.impactType === 'None'}
                                    dotColor={impactConfig.colors[ev.impactType]} legendColor={impactConfig.legendColors[ev.impactType]}
                                    hitR={14} onEnter={handleDotEnter} onLeave={handleDotLeave} onActivate={handleDotActivate}/>;
                            })}
                            <AnimatePresence>{focusedYear >= 0 && <motion.g key={`vertical-${focusedYear}`}
                                exit={{ opacity: 0, transition: { duration: 0 } }} style={{ pointerEvents: 'none' }}>
                                {lit && captionPlacements.map(p => <CaptionItem key={p.key} p={p}
                                    onActivate={events[p.evIdx].article ? handleDotActivate : undefined}
                                    isHov={hoveredEventIdx === p.evIdx} someHov={hoveredEventIdx !== null} prefersReduced={prefersReduced}/>)}
                                {visibleEvents.filter(ev => yearIndex(ev.year) === focusedYear).map(ev => {
                                    const p = projectVertical(ev), i = eventIndexMap.get(ev)!;
                                    return <circle key={i} cx={p.x} cy={p.y} r={(ev.dotSize ?? impactConfig.defaultDotSize) * uiScale * (hoveredEventIdx === i ? 1.6 : 1)} fill={impactConfig.colors[ev.impactType]}/>;
                                })}
                            </motion.g>}</AnimatePresence>
                            {yearControls}
                        </svg>
 : <svg
                            className="tl-svg"
                            ref={measureSvgRef}
                            width="100%"
                            height="100%"
                            viewBox={`0 0 ${FIXED_TOTAL_WIDTH} ${height}`}
                            preserveAspectRatio="xMidYMid meet"
                            onMouseMove={isVertical ? undefined : handleMouseMove}
                            onMouseLeave={isVertical ? undefined : handleMouseLeave}
                            onClick={isVertical ? undefined : handleSvgClick}
                        >
                            {GRAPH_GRADIENTS}

                            {/* Base chart — eases to a gentle dim while a year is focused so the lit
                                journey reads on top, WITHOUT crushing the months/context to black.
                                Year labels (below) and the bright overlay stay outside this group. */}
                            <g style={{ opacity: focusedYear >= 0 ? 0.6 : 1, transition: 'opacity 420ms cubic-bezier(0.16, 1, 0.3, 1)' }}>

                                {focusHighlight}

                                {levelGrid}

                                {/* Year lines - including 2027 ending line */}
                                {Array.from({ length: TOTAL_YEARS + 1 }).map((_, i) => {
                                    const x = i < TOTAL_YEARS
                                        ? xAtYear[i]
                                        : xAtYear[TOTAL_YEARS - 1] + animatedWidths[TOTAL_YEARS - 1];

                                    const shouldHide = i < TOTAL_YEARS && (focusedYear === i || focusedYear === i - 1);
                                    const isClosingLine = i === TOTAL_YEARS;

                                    // Hide the rightmost year line (2027 ending line) where LineAnchor is
                                    const hideForLineAnchor = isClosingLine;

                                    // Tick centered on level-0 line
                                    const tickTop = yBottom - 4;
                                    const tickBottom = yBottom + 4;

                                    return (
                                        <g key={`year-${i}`}>
                                            <line
                                                x1={x}
                                                x2={x}
                                                y1={tickTop}
                                                y2={tickBottom}
                                                stroke="rgba(255, 255, 255, 0.28)"
                                                strokeWidth="1.2"
                                            />

                                            {(!shouldHide && !hideForLineAnchor) && (
                                                <line x1={x} x2={x} y1={yTop5} y2={tickTop} className="tl-tick" />
                                            )}
                                        </g>
                                    );
                                })}

                                {Array.from({ length: TOTAL_YEARS }).map((_, y) => {
                                    if (activeIdx !== null && activeIdx >= 0) {
                                        const prevIdx = prevActiveRef.current;
                                        if (y !== activeIdx && y !== prevIdx) return null;
                                    } else {
                                        if (y !== maxRevealIdx || rawRevealByYear[y] <= EPS) return null;
                                    }

                                    const revealRaw = rawRevealByYear[y];
                                    const isActive = activeIdx !== null && activeIdx >= 0 && y === activeIdx;
                                    const displayReveal = isActive ? Math.min(1, revealRaw / REVEAL_BIAS) : revealRaw;
                                    if (displayReveal <= EPS) return null;

                                    const yearStart = xAtYear[y];
                                    const yearEnd = y < TOTAL_YEARS - 1 ? xAtYear[y + 1] : xAtYear[y] + animatedWidths[y];
                                    const span = yearEnd - yearStart;

                                    // Hide 13th line when this is the last year (2026)
                                    const isLastYear = y === TOTAL_YEARS - 1;

                                    return (
                                        <g key={`months-${y}`} className="tl-month-group" style={{ opacity: displayReveal }}>
                                            {Array.from({ length: 13 }).map((_, m) => {
                                                // Skip the 13th line (index 12) when it's the last year
                                                if (isLastYear && m === 12) return null;

                                                const monthX = yearStart + (m / 12) * span;
                                                const sw = 0.3 + displayReveal * 0.7;
                                                const delay = `${m * 0.012}s`;
                                                return (
                                                    <g key={`month-${y}-${m}`}>
                                                        <line
                                                            x1={monthX} x2={monthX} y1={yTop5} y2={yBottom}
                                                            className="tl-month-tick"
                                                            style={{
                                                                strokeWidth: `${sw}px`,
                                                                transition: `stroke-width 0.45s cubic-bezier(0.22,1,0.36,1) ${delay}`
                                                            }}
                                                        />
                                                        {m < 12 && (
                                                            <line
                                                                x1={monthX} x2={monthX} y1={yBottom} y2={yBottom + 4}
                                                                className="tl-month-bottom-tick"
                                                                style={{
                                                                    strokeWidth: `${sw}px`,
                                                                    transition: `stroke-width 0.45s cubic-bezier(0.22,1,0.36,1) ${delay}`
                                                                }}
                                                            />
                                                        )}
                                                        <text
                                                            x={monthX} y={yBottom + 18}
                                                            className="tl-month-label"
                                                            textAnchor="middle"
                                                            style={{
                                                                opacity: displayReveal,
                                                                transition: `opacity 0.18s cubic-bezier(0.22,1,0.36,1) ${delay}`
                                                            }}
                                                        >
                                                            {m === 12 ? 1 : m + 1}
                                                        </text>
                                                    </g>
                                                );
                                            })}
                                        </g>
                                    );
                                })}

                                <path
                                    d={pathD}
                                    className="tl-path"
                                    style={{
                                        strokeDasharray: hasLoaded ? 'none' : pathLength,
                                        strokeDashoffset: hasLoaded ? 0 : pathLength,
                                        transition: 'stroke-dashoffset 2s ease-out'
                                    }}
                                />

                                {/* PASS 1: Dots + Hit Areas */}
                                {events.map((ev, evIdx) => {
                                    const yIdx = yearIndex(ev.year);
                                    const yearStart = xAtYear[yIdx];
                                    const yearEnd = yIdx < TOTAL_YEARS - 1 ? xAtYear[yIdx + 1] : xAtYear[yIdx] + animatedWidths[yIdx];
                                    const span = yearEnd - yearStart;
                                    const x = yearStart + ((ev.month - 1) / 12) * span;
                                    const y = yOf(ev.level);
                                    const inFocusedYear = focusedYear === yIdx;
                                    const isVisible = showAllEvents || ev.significant === true || ev.impactType === 'None';
                                    return (
                                        <DotItem
                                            key={`dot-${evIdx}`}
                                            ev={ev} evIdx={evIdx} x={x} y={y}
                                            baseSize={(ev.dotSize ?? impactConfig.defaultDotSize) * uiScale}
                                            isHovered={inFocusedYear && hoveredEventIdx === evIdx}
                                            isVisible={isVisible}
                                            inFocusedYear={inFocusedYear && !isVertical}
                                            isExceptional={ev.impactType === 'Exceptional'}
                                            isNone={ev.impactType === 'None'}
                                            dotColor={impactConfig.colors[ev.impactType]}
                                            legendColor={impactConfig.legendColors[ev.impactType]}
                                            hitR={Math.max(12, 12 * uiScale)}
                                            onEnter={handleDotEnter} onLeave={handleDotLeave} onActivate={handleDotActivate}
                                        />
                                    );
                                })}

                                {/* Captions are no longer drawn here — they live in the bright overlay
                                (the <AnimatePresence> block) that sits on top of this dimmed base. */}

                                {chapterLines.map((line, index) => {
                                    const yIdx = yearIndex(line.year);
                                    const yearStart = xAtYear[yIdx];
                                    const yearEnd = yIdx < TOTAL_YEARS - 1 ? xAtYear[yIdx + 1] : xAtYear[yIdx] + animatedWidths[yIdx];
                                    const span = yearEnd - yearStart;
                                    const t = (line.month - 1) / 12;
                                    const x = yearStart + t * span;
                                    const isActive = focusedYear === yIdx;
                                    return (
                                        <g key={`chapter-${index}`}>
                                            <line
                                                x1={x} x2={x} y1={yTop6 + 10} y2={yBottom}
                                                className="tl-chapter-line"
                                                style={{
                                                    opacity: isActive ? 0.95 : 0.18,
                                                    strokeWidth: isActive ? 2 : 1,
                                                }}
                                            />
                                            <text
                                                x={x + 6} y={yTop6 + 18}
                                                className="tl-chapter-label"
                                                style={{
                                                    opacity: isActive ? 0.8 : 0.35,
                                                }}
                                            >
                                                {line.label}
                                            </text>
                                            <text
                                                x={x + 6} y={yTop6 + 30}
                                                className="tl-chapter-caption"
                                                style={{
                                                    opacity: isActive ? 0.7 : 0.45,
                                                }}
                                            >
                                                {line.caption}
                                            </text>
                                        </g>
                                    );
                                })}

                                {showTeaser && (() => {
                                    const yIdx = yearIndex(TEASER_EVENT_YEAR);
                                    const yearStart = xAtYear[yIdx];
                                    const yearEnd = yIdx < TOTAL_YEARS - 1 ? xAtYear[yIdx + 1] : xAtYear[yIdx] + animatedWidths[yIdx];
                                    const span = yearEnd - yearStart;
                                    const t = (TEASER_EVENT_MONTH - 1) / 12;
                                    const x = yearStart + t * span;
                                    const y = yOf(TEASER_EVENT_LEVEL);

                                    return (
                                        <circle
                                            cx={x}
                                            cy={y}
                                            r={20 * uiScale}
                                            ref={observeDecorativeLoop}
                                            className="tl-teaser-pulse"
                                            fill="none"
                                            stroke="rgba(255,215,0,0.6)"
                                            strokeWidth="2"
                                        />
                                    );
                                })()}

                            </g>{/* ── end dimmable base ── */}

                            {/* ── Bright "lit journey" overlay (above the dimmed base) ───────────
                                One presence group per focused year. On enter, each caption draws its
                                leader out from BEHIND its dot, then the glassy box reveals — staggered
                                into a wave. The lit dots paint LAST so they always sit on top of every
                                leader origin (no line is ever drawn over a dot). On exit / year-switch
                                the WHOLE group fades out together (dots + leaders + boxes) via
                                AnimatePresence, so a leader can never be stranded without its covering
                                dot — that orphaned colored stub at the old dot was the "dot left behind"
                                bug (the old per-leader retract could be interrupted mid-flight and the
                                old year's dots vanished instantly, exposing the leader's coloured origin). */}
                            <AnimatePresence>
                                {focusedYear >= 0 && (
                                    <motion.g
                                        key={`focus-${focusedYear}`}
                                        initial={{ opacity: 1 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0, transition: { duration: 0 } }}
                                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                                        style={{ pointerEvents: 'none' }}
                                    >
                                        {/* Captions — only after the column has settled (lit). */}
                                        {lit && (
                                            <motion.g
                                                key={`captions-${focusedYear}`}
                                                initial={prefersReduced ? false : 'hidden'}
                                                animate="visible"
                                                variants={{ hidden: {}, visible: {} }}
                                            >
                                                {captionPlacements.map(p => (
                                                    <CaptionItem
                                                        key={p.key}
                                                        p={p}
                                                        onActivate={events[p.evIdx].article ? handleDotActivate : undefined}
                                                        isHov={hoveredEventIdx === p.evIdx}
                                                        someHov={hoveredEventIdx != null}
                                                        prefersReduced={prefersReduced}
                                                    />
                                                ))}
                                            </motion.g>
                                        )}

                                        {/* Lit dots LAST so they sit on top of every leader origin. On a
                                            per-dot hover the hovered dot grows + brightens and the others
                                            dim AND shrink (matches the caption hover above). */}
                                        {litDots.map(d => {
                                            const isHov = hoveredEventIdx === d.evIdx;
                                            const someHov = hoveredEventIdx != null;
                                            const r = isHov ? d.r * 1.6 : (someHov ? d.r * 0.85 : d.r);
                                            const ease = 'cubic-bezier(0.16,1,0.3,1)';
                                            return (
                                                <g key={d.key}
                                                   style={{ opacity: someHov && !isHov ? 0.32 : 1, transition: `opacity 260ms ${ease}` }}>
                                                    {!d.isNone && (
                                                        <circle cx={d.x} cy={d.y} r={r + (isHov ? 9 : 5)} fill={d.glow} className="tl-dot-glow"
                                                                style={{ opacity: isHov ? 0.7 : 0.45, transition: `r 260ms ${ease}, opacity 260ms ${ease}` }} />
                                                    )}
                                                    <circle cx={d.x} cy={d.y} r={r} fill={d.isNone ? '#FFFFFF' : d.fill}
                                                            style={{ transition: `r 260ms ${ease}` }} />
                                                </g>
                                            );
                                        })}
                                    </motion.g>
                                )}
                            </AnimatePresence>
                            {yearControls}
                        </svg>}
                    </div>

                </div>
                </div>
            </div>
            <AchievementModal
                data={modalData}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </>
    );
}
