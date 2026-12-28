import { run, spine, target, critical } from './browser-checks.mjs';
import { sample } from './scroll-samples.mjs';
import assert from 'node:assert/strict';

await run({async wheel({open}) {
    const results = [];
    for (const mode of ['baseline','no header blur','hidden hero images','removed ProgressLine SVG']) {
        const {page,responses} = await open('/',1440,900,2);
        await critical(page,responses);
        const line = await target(page,spine);
        if (mode === 'no header blur') {
            const header = await target(page,'header.glass-nav');
            assert.notEqual(await header.evaluate(el => getComputedStyle(el).backdropFilter),'none');
            await header.evaluate(el => el.style.setProperty('backdrop-filter','none','important'));
            assert.equal(await header.evaluate(el => getComputedStyle(el).backdropFilter),'none');
        }
        if (mode === 'hidden hero images') {
            const hidden = await page.$$eval('.hero-section img', imgs => imgs.filter(el => {
                el.style.setProperty('display','none','important');
                return getComputedStyle(el).display === 'none';
            }).length);
            assert.equal(hidden,4);
        }
        if (mode === 'removed ProgressLine SVG') {
            await line.evaluate(el => el.remove());
            assert.equal(await page.$(spine),null);
        }
        const {dt,result} = await sample(page,async () => {
            for (let i=0;i<50;i++) {
                await page.mouse.wheel({deltaY:120});
                await new Promise(resolve => setTimeout(resolve,25));
            }
        }, {settle:false});
        dt.sort((a,b) => a-b);
        results.push({input:'scripted wheel',intervention:mode,...result,p95:dt[Math.floor(.95*(dt.length-1))],worst:dt.at(-1)});
        await page.close();
    }
    return results;
}});
