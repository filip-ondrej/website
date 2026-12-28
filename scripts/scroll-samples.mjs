import assert from 'node:assert/strict';
import { wait } from './browser-checks.mjs';

export function intervals(frames) {
    assert(frames.length > 4, 'Insufficient frames');
    const dt = frames.slice(1).map((frame,i) => frame.t - frames[i].t);
    assert(dt.every(ms => ms > 0), 'Non-increasing frame timestamps');
    assert(frames.every(s => Number.isFinite(s.tip) && s.visible), 'Invalid tip or hidden page');
    return dt;
}

export async function sample(page, action, {settle = true, requireTip = true} = {}) {
    await page.evaluate(() => {
        const frames = window.sampleFrames = [];
        function tick(t) {
            if (window.sampleFrames !== frames) return;
            frames.push({t, y:scrollY, tip:window.progressTipY, visible:!document.hidden});
            requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });
    await page.waitForFunction(() => window.sampleFrames.length >= 2);
    await action();
    const endInput = await page.evaluate(() => performance.now());
    if (settle) await page.waitForFunction(end => {
        const a = window.sampleFrames;
        const last = a.at(-1);
        return last.t > end + 350 && a.filter(s => s.t >= last.t - 300)
            .every(s => s.y === last.y && s.tip === last.tip);
    }, {timeout:6000}, endInput);
    else await wait(100);
    const frames = await page.evaluate(() => {
        const result = window.sampleFrames;
        delete window.sampleFrames;
        return result;
    });
    const dt = intervals(frames);
    const first = frames[0], last = frames.at(-1);
    assert(last.y !== first.y, 'No scroll movement');
    if (requireTip) assert((last.y-first.y)*(last.tip-first.tip) > 0, 'No corresponding tip movement');
    const finish = k => frames.findLast(f => f[k] !== last[k])?.t;
    return {frames, dt, result:{first,last, samples:frames.length, minInterval:Math.min(...dt),
        endInput, pageLastChange:finish('y'), tipLastChange:finish('tip')}};
}
