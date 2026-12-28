/** Shared screen-space packing/routing. A result is complete only when every
 * achievement has a nonintersecting route. There is no detached-caption mode. */
export type Point = { x: number; y: number };
export type Rect = { x1: number; y1: number; x2: number; y2: number };
export type Segment = { a: Point; b: Point };
export type CaptionSize = { width: number; height: number; lines?: string[] };
export type CaptionInput = CaptionSize & { id: number; point: Point; variants?: CaptionSize[]; compact?: CaptionSize[] };
export type CaptionRoute = CaptionInput & {
    center: Point; entry: 'left' | 'right' | 'top' | 'bottom';
    end: Point; segments: Segment[]; envelope: Rect; d: string; length: number;
};
const EPS = 0.00001;
export const inflate = (r: Rect, n: number): Rect => ({ x1: r.x1 - n, y1: r.y1 - n, x2: r.x2 + n, y2: r.y2 + n });
export const rectanglesIntersect = (a: Rect, b: Rect) => a.x1 <= b.x2 && a.x2 >= b.x1 && a.y1 <= b.y2 && a.y2 >= b.y1;
const cross = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const on = (p: Point, s: Segment) => Math.abs(cross(s.a, s.b, p)) < EPS && p.x >= Math.min(s.a.x, s.b.x) - EPS && p.x <= Math.max(s.a.x, s.b.x) + EPS && p.y >= Math.min(s.a.y, s.b.y) - EPS && p.y <= Math.max(s.a.y, s.b.y) + EPS;
/** Includes endpoint contact and collinear overlap, unlike the former strict crossing test. */
export function segmentsIntersect(s: Segment, t: Segment) {
    if (Math.max(s.a.x, s.b.x) < Math.min(t.a.x, t.b.x) || Math.max(t.a.x, t.b.x) < Math.min(s.a.x, s.b.x) ||
        Math.max(s.a.y, s.b.y) < Math.min(t.a.y, t.b.y) || Math.max(t.a.y, t.b.y) < Math.min(s.a.y, s.b.y)) return false;
    const a = cross(s.a, s.b, t.a), b = cross(s.a, s.b, t.b);
    const c = cross(t.a, t.b, s.a), d = cross(t.a, t.b, s.b);
    return (a * b < -EPS && c * d < -EPS) || on(t.a, s) || on(t.b, s) || on(s.a, t) || on(s.b, t);
}
export function segmentHitsRect(s: Segment, r: Rect) {
    let lo = 0, hi = 1;
    const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y;
    if (!dx) { if (s.a.x < r.x1 || s.a.x > r.x2) return false; }
    else { const a = (r.x1 - s.a.x) / dx, b = (r.x2 - s.a.x) / dx; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); if (lo > hi) return false; }
    if (!dy) { if (s.a.y < r.y1 || s.a.y > r.y2) return false; }
    else { const a = (r.y1 - s.a.y) / dy, b = (r.y2 - s.a.y) / dy; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); }
    return lo <= hi;
}
function trim(s: Segment, start: number, end = 0): Segment {
    const len = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) || 1;
    return { a: { x: s.a.x + (s.b.x - s.a.x) * start / len, y: s.a.y + (s.b.y - s.a.y) * start / len }, b: { x: s.b.x - (s.b.x - s.a.x) * end / len, y: s.b.y - (s.b.y - s.a.y) * end / len } };
}
function distanceToSegment(p: Point, s: Segment) {
    const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y;
    const t = Math.max(0, Math.min(1, ((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(p.x - s.a.x - t * dx, p.y - s.a.y - t * dy);
}
export function captionEnvelope(center: Point, width: number, height: number, end: Point): Rect {
    // The pinned endpoint is on the box perimeter, so every smaller scale is
    // contained by the 1.14 envelope. No temporary corner arrays are needed.
    return { x1: end.x + (center.x - width / 2 - end.x) * 1.14 - 3, x2: end.x + (center.x + width / 2 - end.x) * 1.14 + 3,
        y1: end.y + (center.y - height / 2 - end.y) * 1.14 - 3, y2: end.y + (center.y + height / 2 - end.y) * 1.14 + 3 };
}
type CaptionLayoutInput = {
    captions: CaptionInput[]; vertical: boolean; bounds: Rect; frame?: Rect; scale: number;
    graph: Segment[]; dots: { id: number; point: Point; radius: number }[]; obstacles: Rect[];
};
function solveCaptionLayout(input: CaptionLayoutInput) {
    const { bounds, scale, graph, dots, obstacles } = input;
    const frame = input.frame ?? bounds;
    type Candidate = CaptionRoute & { score: number; index: number };
    const radii = new Map(dots.map(d => [d.id, d.radius]));
    const guard = (id: number) => (radii.get(id) ?? 10 * scale) + 3;
    const same = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < EPS;
    const inset = (r: Rect, n: number) => inflate(r, -n);
    const inBounds = (p: Point) => p.x >= bounds.x1 && p.x <= bounds.x2 && p.y >= bounds.y1 && p.y <= bounds.y2;
    const distance = (a: Segment, b: Segment) => segmentsIntersect(a, b) ? 0 : Math.min(distanceToSegment(a.a, b), distanceToSegment(a.b, b), distanceToSegment(b.a, a), distanceToSegment(b.b, a));
    const outsideOrigin = (s: Segment, id: number, first: boolean) => {
        const len = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y), cut = first ? guard(id) : 0;
        return len <= cut ? null : trim(s, cut);
    };
    // Cheap rejection only for segments separated by the entire required
    // clearance on one axis. All closer pairs retain the exact tests below.
    const separated = (a: Segment, b: Segment, margin: number) =>
        Math.max(a.a.x, a.b.x) + margin < Math.min(b.a.x, b.b.x) ||
        Math.max(b.a.x, b.b.x) + margin < Math.min(a.a.x, a.b.x) ||
        Math.max(a.a.y, a.b.y) + margin < Math.min(b.a.y, b.b.y) ||
        Math.max(b.a.y, b.b.y) + margin < Math.min(a.a.y, a.b.y);
    const validRoute = (cap: CaptionInput, center: Point, entry: CaptionRoute['entry'], end: Point, envelope: Rect, nodes: Point[]) => {
        const compact = nodes.filter((p, i) => !i || !same(p, nodes[i - 1]));
        for (let i = compact.length - 2; i > 0; i--) {
            if (Math.abs(cross(compact[i - 1], compact[i], compact[i + 1])) < EPS) compact.splice(i, 1);
        }
        if (compact.length < 2 || compact.some(p => p.x < frame.x1 || p.x > frame.x2 || p.y < frame.y1 || p.y > frame.y2)) return null;
        const segments = compact.slice(1).map((b, i) => ({ a: compact[i], b }));
        const last = segments[segments.length - 1];
        if ((entry === 'left' && last.a.x >= end.x) || (entry === 'right' && last.a.x <= end.x) ||
            (entry === 'top' && last.a.y >= end.y) || (entry === 'bottom' && last.a.y <= end.y)) return null;
        const box = { x1: center.x - cap.width / 2, x2: center.x + cap.width / 2, y1: center.y - cap.height / 2, y2: center.y + cap.height / 2 };
        for (let i = 0; i < segments.length; i++) {
            const s = segments[i];
            if (segmentHitsRect(trim(s, .001, i === segments.length - 1 ? .001 : 0), inset(box, .0001))) return null;
            if (obstacles.some(r => segmentHitsRect(s, r))) return null;
            const stem = i ? s : trim(s, .001);
            if (graph.some(g => segmentsIntersect(stem, g))) return null;
            const body = outsideOrigin(s, cap.id, i === 0);
            if (body && graph.some(g => !separated(body, g, 3.6) && !same(g.a, cap.point) && !same(g.b, cap.point) && distance(body, g) < 3.6)) return null;
            // Close original points can share painted origin discs. Only the
            // emerging connector body needs clearance from those discs; exact
            // graph/connector crossings remain forbidden, including at a bend.
            if (dots.some(d => {
                if (d.id === cap.id) return false;
                const clustered = Math.hypot(d.point.x - cap.point.x, d.point.y - cap.point.y) < d.radius + guard(cap.id);
                const test = clustered ? body : s;
                return test && distanceToSegment(d.point, test) < d.radius + 2.3;
            })) return null;
            if (segments.slice(i + 2).some(t => segmentsIntersect(s, t))) return null;
        }
        const length = segments.reduce((n, s) => n + Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y), 0);
        return { ...cap, center, entry, end, envelope, segments, length,
            d: compact.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ') };
    };
    const compatible = (a: CaptionRoute, b: CaptionRoute) => {
        if (rectanglesIntersect(a.envelope, b.envelope)) return false;
        if (a.segments.some(s => segmentHitsRect(s, b.envelope)) || b.segments.some(s => segmentHitsRect(s, a.envelope))) return false;
        return !a.segments.some((s, i) => b.segments.some((t, j) => {
            if (separated(s, t, 4)) return false;
            if (segmentsIntersect(s, t)) return true;
            const sa = outsideOrigin(s, a.id, !i), tb = outsideOrigin(t, b.id, !j);
            return sa && tb && distance(sa, tb) < 4;
        }));
    };
    const unique = (n: number[]) => [...new Set(n.map(v => Math.round(v * 1000) / 1000))];
    // Do not quantize the origin. A subpixel stub can overlap a collinear graph edge.
    const axis = (lo: number, hi: number, step: number, extra: number[]) => [...new Set([lo, hi, ...extra,
        ...Array.from({ length: Math.min(100, Math.max(0, Math.floor((hi - lo) / step) + 1)) }, (_, i) => lo + i * step)])].filter(x => x >= lo && x <= hi);
    let serial = 0, searchNodes = 0;
    // Site geometry is independent of the search tier and leader bends.
    type Site = { cap: CaptionInput; center: Point; variant: number; rank: number };
    const sitesByCaption = new Map<CaptionInput, Site[][]>();
    const candidateSites = (original: CaptionInput, compact: number) => {
        const cache = sitesByCaption.get(original) ?? [];
        if (cache[compact]) return cache[compact];
        const shapes = [original, ...(original.variants ?? []), ...(original.compact?.slice(0, compact) ?? [])];
        const sites: Site[] = [];
        shapes.forEach((shape, variant) => {
            const cap = { ...original, ...shape };
            const xs = axis(bounds.x1 + cap.width * .64 + 4, bounds.x2 - cap.width * .64 - 4, Math.max(24 * scale, cap.width * .48), [cap.point.x, cap.point.x - cap.width * .64 - 16 * scale, cap.point.x + cap.width * .64 + 16 * scale]);
            const ys = axis(bounds.y1 + cap.height * .64 + 4, bounds.y2 - cap.height * .64 - 4, Math.max(16 * scale, cap.height * .8), [cap.point.y, cap.point.y - cap.height * .64 - 16 * scale, cap.point.y + cap.height * .64 + 16 * scale]);
            for (const x of xs) for (const y of ys) {
                const center = { x, y }, loose = { x1: x - cap.width / 2 - 3, x2: x + cap.width / 2 + 3, y1: y - cap.height / 2 - 3, y2: y + cap.height / 2 + 3 };
                if (obstacles.some(r => rectanglesIntersect(loose, r)) || graph.some(s => segmentHitsRect(s, loose))) continue;
                sites.push({ cap, center, variant, rank: Math.abs(x - cap.point.x) + Math.abs(y - cap.point.y) + variant * 20 * scale });
            }
        });
        sites.sort((a, b) => a.rank - b.rank || a.variant - b.variant || a.center.y - b.center.y || a.center.x - b.center.x);
        cache[compact] = sites;
        sitesByCaption.set(original, cache);
        return sites;
    };
    const generate = (original: CaptionInput, phase: number, compact = 0): Candidate[] => {
        const list: Candidate[] = [], seen = new Set<string>();
        const sites = candidateSites(original, compact);
        const nearby = sites.slice(0, phase < -1 ? 32 : phase < 0 ? 96 : phase === 0 ? 160 : phase === 1 ? 72 : 60);
        const siteSet = new Set(nearby);
        // Include remote pockets even with the local site budget.
        for (let band = 0; band < 12; band++) for (const site of sites.filter(s => Math.min(11, Math.floor((s.center.y - bounds.y1) / (bounds.y2 - bounds.y1) * 12)) === band).slice(0, phase < -1 ? 1 : phase < 0 ? 2 : 4)) siteSet.add(site);
        const add = (cap: CaptionInput, center: Point, entry: CaptionRoute['entry'], end: Point, envelope: Rect, nodes: Point[], variant: number) => {
            const r = validRoute(cap, center, entry, end, envelope, nodes);
            if (!r) return false;
            const identity = `${r.d}/${cap.width}/${cap.height}/${center.x}/${center.y}/${entry}`;
            if (seen.has(identity)) return true;
            seen.add(identity);
            list.push({ ...r, index: serial++, score: r.length + (r.segments.length - 1) * 18 * scale + variant * 20 * scale });
            return true;
        };
        for (const { cap, center, variant } of siteSet) {
            for (const entry of (input.vertical ? ['left', 'right', 'top', 'bottom'] : ['top', 'bottom', 'left', 'right']) as CaptionRoute['entry'][]) {
                const horizontal = entry === 'left' || entry === 'right';
                const end = { x: horizontal ? center.x + (entry === 'left' ? -cap.width : cap.width) / 2 : center.x,
                    y: horizontal ? center.y : center.y + (entry === 'top' ? -cap.height : cap.height) / 2 };
                const envelope = captionEnvelope(center, cap.width, cap.height, end);
                if (!inBounds({ x: envelope.x1, y: envelope.y1 }) || !inBounds({ x: envelope.x2, y: envelope.y2 })) continue;
                const clearance = inflate(envelope, 4);
                if (obstacles.some(r => rectanglesIntersect(envelope, r)) || graph.some(s => segmentHitsRect(s, clearance))) continue;
                if (dots.some(d => rectanglesIntersect(envelope, { x1: d.point.x - d.radius, x2: d.point.x + d.radius, y1: d.point.y - d.radius, y2: d.point.y + d.radius }))) continue;
                const bend = horizontal ? { x: cap.point.x, y: end.y } : { x: end.x, y: cap.point.y };
                const direct = add(cap, center, entry, end, envelope, [cap.point, bend, end], variant);
                if (phase <= 0 || direct) continue;
                const sourceN = horizontal ? cap.point.x : cap.point.y, targetN = horizontal ? end.x : end.y;
                const lo = horizontal ? bounds.x1 : bounds.y1, hi = horizontal ? bounds.x2 : bounds.y2;
                const trunks = unique([sourceN - 16 * scale, sourceN + 16 * scale, targetN - 12 * scale, targetN + 12 * scale, (sourceN + targetN) / 2,
                    ...Array.from({ length: 11 }, (_, i) => lo + 4 + (hi - lo - 8) * i / 10)])
                    .filter(t => entry === 'left' || entry === 'top' ? t < targetN : t > targetN)
                    .sort((a, b) => Math.abs(a - sourceN) + Math.abs(a - targetN) - Math.abs(b - sourceN) - Math.abs(b - targetN));
                let alternatives = 0;
                for (const trunk of trunks) {
                    const a = horizontal ? { x: trunk, y: cap.point.y } : { x: cap.point.x, y: trunk };
                    const b = horizontal ? { x: trunk, y: end.y } : { x: end.x, y: trunk };
                    if (add(cap, center, entry, end, envelope, [cap.point, a, b, end], variant) && ++alternatives >= 2) break;
                }
                if (phase < 2 || alternatives) continue;
                for (const trunk of trunks) {
                    const b = horizontal ? { x: trunk, y: end.y } : { x: end.x, y: trunk };
                    const sourceT = horizontal ? cap.point.y : cap.point.x;
                    for (const delta of [-32, -16, 16, 32]) {
                        const escape = sourceT + delta * scale;
                        const c = horizontal ? { x: cap.point.x, y: escape } : { x: escape, y: cap.point.y };
                        const d = horizontal ? { x: trunk, y: escape } : { x: escape, y: trunk };
                        if (add(cap, center, entry, end, envelope, [cap.point, c, d, b, end], variant) && ++alternatives >= 2) break;
                    }
                    if (alternatives >= 2) break;
                }
            }
        }
        list.sort((a, b) => a.score - b.score || a.index - b.index);
        // Retain distant pockets as well as nearby alternatives, so the region
        // below a curve cannot disappear behind a nearest-candidate cutoff.
        const limit = phase < -1 ? 32 : phase < 0 ? 64 : phase ? 384 : 192, selected = list.slice(0, limit), selectedIds = new Set(selected.map(r => r.index));
        for (let band = 0; band < 12; band++) {
            const bandCandidates = list.filter(r => Math.min(11, Math.floor((r.center.y - bounds.y1) / (bounds.y2 - bounds.y1) * 12)) === band).slice(0, phase < -1 ? 1 : phase < 0 ? 2 : 8);
            for (const r of bandCandidates) if (!selectedIds.has(r.index)) { selected.push(r); selectedIds.add(r.index); }
        }
        return selected;
    };
    // Count actual pair tests, including cache reads and dead ends. Limiting
    // only recursive calls left millions of rejected siblings unaccounted for.
    let comparisons = 0;
    const solve = (options: Candidate[][]) => {
        const limit = comparisons + 24000;
        const conflicts = new Map<number, boolean>();
        const fits = (a: Candidate, b: Candidate) => {
            const key = Math.min(a.index, b.index) * serial + Math.max(a.index, b.index);
            const cached = conflicts.get(key); if (cached !== undefined) return cached;
            const result = compatible(a, b); conflicts.set(key, result); return result;
        };
        const visit = (remaining: { id: number; options: Candidate[] }[], placed: Candidate[]): Candidate[] | null => {
            if (!remaining.length) return placed;
            if (++searchNodes > 18000) return null;
            remaining.sort((a, b) => a.options.length - b.options.length || a.id - b.id);
            const [next, ...rest] = remaining;
            for (const candidate of next.options) {
                const filtered = [];
                for (const group of rest) {
                    if (comparisons + group.options.length > limit) return null;
                    comparisons += group.options.length;
                    const options = group.options.filter(o => fits(candidate, o));
                    if (!options.length) break;
                    filtered.push({ id: group.id, options });
                }
                if (filtered.length !== rest.length) continue;
                const solution = visit(filtered, [...placed, candidate]);
                if (solution) return solution;
                if (searchNodes > 18000) break;
            }
            return null;
        };
        return visit(options.map((o, id) => ({ id, options: o })), []);
    };
    // First keep ordinary sizes and words. Only after those searches
    // fail try the narrower intact-word size, then discretionary breaks.
    const tiers = [
        { phase: -2, compact: 0 }, { phase: -1, compact: 0 },
        { phase: 0, compact: 0 }, { phase: 1, compact: 0 },
    ];
    if (input.captions.some(c => c.compact?.length)) {
        tiers.push({ phase: 1, compact: 1 }, { phase: 1, compact: 3 });
    }
    tiers.push({ phase: 2, compact: 3 });
    for (const { phase, compact } of tiers) {
        searchNodes = 0;
        const options: Candidate[][] = [];
        for (const cap of input.captions) {
            const choices = generate(cap, phase, compact);
            options.push(choices);
            if (!choices.length) break;
        }
        let solution = options.every(o => o.length) ? solve(options) : null;
        let usedPhase = phase;
        if (solution && phase === 0) {
            // A complete one-bend packing is a starting point, not a reason to
            // retain a long trip around the curve when a dogleg can stay local.
            const long = new Set(solution.filter(r => r.length > Math.max(160 * scale, 2 * (r.width + r.height))).map(r => r.id));
            if (long.size) {
                const refined = options.map((o, i) => long.has(input.captions[i].id) ? generate(input.captions[i], 1) : o);
                let alternative: Candidate[] | null = null;
                const longest = Math.max(...solution.map(r => r.length));
                // Repack the entire set under a shorter-leader bound, rather
                // than merely trying to shorten the last label in place.
                for (const bound of [Math.max(160 * scale, longest * .55), longest * .8, Infinity]) {
                    const bounded = refined.map(o => o.filter(r => r.length <= bound));
                    if (bounded.some(o => !o.length)) continue;
                    searchNodes = 0;
                    alternative = solve(bounded);
                    if (alternative) break;
                }
                const cost = (routes: Candidate[]) => routes.reduce((n, r) => n + r.score, 0) + 2 * Math.max(...routes.map(r => r.length));
                if (alternative && cost(alternative) < cost(solution)) { solution = alternative; usedPhase = 1; }
            }
        }
        if (solution) return { placed: input.captions.map(c => solution.find(r => r.id === c.id)!), complete: true, missing: [] as number[], diagnostics: { comparisons, compact, phase: usedPhase, searchNodes, candidates: options.map(o => o.length) } };
    }
    return { placed: [] as CaptionRoute[], complete: false, missing: input.captions.map(c => c.id), diagnostics: { comparisons, compact: 3, phase: 2, searchNodes, candidates: [] as number[] } };
}

// Bound memory and memoize deterministic search outcomes. Only validated
// complete results are displayable; an unchanged failed attempt need not run
// twice in development StrictMode. The key contains
// exact coordinates, text/variants, content, radii, frame and label obstacles;
// geometry, filtering, fonts or content changes cannot reuse stale geometry.
const layoutCache = new Map<string, ReturnType<typeof solveCaptionLayout>>();
export function layoutTimelineCaptions(input: CaptionLayoutInput) {
    const start = performance.now(), frame = input.frame ?? input.bounds, near = inflate(frame, 4);
    const local: CaptionLayoutInput = { ...input,
        graph: input.graph.filter(s => rectanglesIntersect(near, { x1: Math.min(s.a.x, s.b.x), x2: Math.max(s.a.x, s.b.x), y1: Math.min(s.a.y, s.b.y), y2: Math.max(s.a.y, s.b.y) })),
        dots: input.dots.filter(d => rectanglesIntersect(frame, { x1: d.point.x - d.radius - 3, x2: d.point.x + d.radius + 3, y1: d.point.y - d.radius - 3, y2: d.point.y + d.radius + 3 })),
        obstacles: input.obstacles.filter(r => rectanglesIntersect(frame, r)) };
    const key = JSON.stringify(local), cached = layoutCache.get(key);
    const result = cached ?? solveCaptionLayout(local);
    layoutCache.delete(key); layoutCache.set(key, result); if (layoutCache.size > 48) layoutCache.delete(layoutCache.keys().next().value!);
    const end = performance.now(), computeMs = end - start;
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('timeline-caption-layout', { detail: { start, end, computeMs, cacheHit: !!cached, complete: result.complete, phase: result.diagnostics.phase, searchNodes: result.diagnostics.searchNodes, comparisons: cached ? 0 : result.diagnostics.comparisons, ids: input.captions.map(c => c.id) } }));
    return { ...result, diagnostics: { ...result.diagnostics, cacheHit: !!cached, computeMs } };
}


/** Wrap even a single unbroken token without truncating author-supplied content. */
export function wrapCaption(text: string, maxWidth: number, measure: (text: string) => number) {
    const lines: string[] = []; let line = '';
    for (const word of text.split(/\s+/)) {
        if (line && measure(`${line} ${word}`) > maxWidth) { lines.push(line); line = ''; }
        for (const char of (line ? ' ' : '') + word) {
            if (line && measure(line + char) > maxWidth) { lines.push(line); line = ''; }
            line += char;
        }
    }
    if (line) lines.push(line);
    return lines;
}

// Discretionary word breaks for the smallest portrait pockets. Keep proper
// names intact unless they have a natural compound or syllable boundary.
// This is display typography only. The source and accessible name stay whole.
const wordBreaks = new Map([
    'Showman-ship', 'Per-sistence', 'Robo-Cup', 'Robo-cup', 'Syd-ney',
    'Robo-tiada', 'Elec-tric', 'Get-ting', 'Bet-ter', 'Proj-ect', 'Unit-ing',
    'Print-ing', 'Mas-ter', 'Istro-bot', 'World-Cup', 'Cham-pions', 'Stat-ue',
    'Eras-mus', 'Intern-ship', 'Becom-ing', 'Elec-tro', 'Hard-ware', 'Re-gional',
    'Chair-man', 'Cate-gories', 'Vale-dictorian', 'Bor-deaux', 'Leg-end',
].map(word => [word.replace('-', ''), word]));

export function compactCaptionSizes(text: string, scale: number, measure: (text: string) => number): CaptionSize[] {
    const words = text.split(/\s+/);
    const widest = Math.max(...words.map(measure));
    const sizes: CaptionSize[] = [];
    for (const width of [widest, 54 * scale, 44 * scale]) {
        const lines: string[] = [];
        let line = '';
        for (const word of words) {
            const joined = line ? line + ' ' + word : word;
            if (measure(joined) <= width) {
                line = joined;
                continue;
            }
            if (line) lines.push(line);
            const split = measure(word) > width ? wordBreaks.get(word) : undefined;
            if (split) {
                const [prefix, suffix] = split.split('-');
                lines.push(prefix + '-');
                line = suffix;
            } else line = word;
        }
        if (line) lines.push(line);
        const size = { lines, width: Math.max(...lines.map(measure)) + 12 * scale,
            height: (23 + 16.9 * (lines.length - 1)) * scale };
        if (!sizes.some(s => s.width === size.width && s.height === size.height)) sizes.push(size);
    }
    return sizes;
}
