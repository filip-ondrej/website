import type { ProjectMatrixSize } from '@/data/projects';

const sizes = [3, 2, 1] as const;
export const columnCounts = [3, 5, 6, 8, 9, 10, 12] as const;

// Walk the first open cell in reading order. CSS Grid's ordinary row cursor
// reproduces this order because we only skip a cell when no tile fits it.
export function pack<T extends { size: ProjectMatrixSize }>(items: readonly T[], columns: typeof columnCounts[number]) {
    const groups = sizes.map(size => items.filter(item => item.size === size));
    const used = [0, 0, 0];
    const heights = Array<number>(columns).fill(0);
    const order: T[] = [];
    const area = items.reduce((sum, item) => sum + item.size ** 2, 0);
    const minRows = Math.ceil(area / columns);
    let best: T[] = [];
    let rows = Infinity;
    let firstGap = -1;

    // Try largest first, keeping source order within each size. If that
    // strands a hole, try alternate fits. Bound the work for sparse sets
    // that cannot tile the strip. This runs once per mode, never per resize.
    let budget = 16384;
    const seen = new Map<string, number>();
    function visit(gap: number) {
        if (rows === minRows && gap <= firstGap) return;
        const row = Math.min(...heights);
        const col = heights.indexOf(row);
        if (row + 3 > rows && used[0] < groups[0].length) return;
        if (row + 2 > rows && used[1] < groups[1].length) return;
        if (order.length === items.length) {
            const height = Math.max(...heights);
            // A tall final tile can leave empty cells above the last row
            // even when we never had to skip a cell during placement.
            const filled = Math.min(gap, row * columns + col);
            if (height < rows || (height === rows && filled > firstGap)) {
                best = order.slice();
                rows = height;
                firstGap = filled;
            }
            return;
        }

        // Different tile sequences can reach the same skyline. Only revisit
        // it if this path has a longer uninterrupted prefix.
        const key = used.join(',') + '/' + heights.join(',');
        if ((seen.get(key) ?? -1) >= gap) return;
        seen.set(key, gap);

        let run = 1;
        while (heights[col + run] === row) run++;
        let fits = false;
        for (const [i, size] of sizes.entries()) {
            const item = groups[i][used[i]];
            if (!item || size > run) continue;
            fits = true;
            if (row + size > rows) continue;
            used[i]++;
            order.push(item);
            heights.fill(row + size, col, col + size);
            visit(gap);
            heights.fill(row, col, col + size);
            order.pop();
            used[i]--;
            // Never trade a fitting flagship for a shorter or fuller rectangle.
            if (size === 3) return;
            if (firstGap === area || --budget <= 0) return;
        }
        if (!fits) {
            heights.fill(row + 1, col, col + run);
            visit(Math.min(gap, row * columns + col));
            heights.fill(row, col, col + run);
        }
    }

    visit(area);
    return best;
}
