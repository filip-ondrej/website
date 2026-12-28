import assert from 'node:assert/strict';
import { run } from './browser-checks.mjs';
import { link, settled, landing } from './nav-checks.mjs';
import { sample } from './scroll-samples.mjs';

await run({async navigation({open}) {
    const {page} = await open();
    await settled(page);
    const runs = [];
    for (const name of ['CONTACT','PROJECTS']) {
        const {result, dt} = await sample(page, () => page.click(link(name)));
        const destination = await landing(page,name);
        const difference = Math.abs(result.tipLastChange - result.pageLastChange);
        assert(difference <= Math.max(...dt), 'Page and tip settled more than one sampled interval apart');
        runs.push({destination, ...result, difference});
    }
    return runs;
}});
