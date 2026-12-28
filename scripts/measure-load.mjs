import { run, critical } from './browser-checks.mjs';
import assert from 'node:assert/strict';

await run({async load({open}) {
    const runs = [];
    for (let i = 0; i < 2; i++) {
        const {page, responses} = await open();
        const layers = await critical(page, responses);
        const timing = await page.evaluate(() => {
            const n = performance.getEntriesByType('navigation')[0];
            return {marks:window.__loaderPerf, ttfb:n.responseStart, htmlDone:n.responseEnd,
                domContentLoaded:n.domContentLoadedEventEnd,
                slowest:performance.getEntriesByType('resource').sort((a,b) => b.duration-a.duration)
                    .slice(0,12).map(r => [new URL(r.name).pathname, r.duration, r.transferSize])};
        });
        for (const key of ['mounted','fonts','img1','img2','img3','img4','assets-ready','reveal']) {
            assert(Number.isFinite(timing.marks[key]), 'Missing mark ' + key);
        }
        runs.push({layers, ...timing});
        await page.close();
    }
    return runs;
}});
