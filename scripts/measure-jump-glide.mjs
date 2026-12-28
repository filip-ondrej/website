import assert from 'node:assert/strict';
import { run, wait } from './browser-checks.mjs';
import { sample } from './scroll-samples.mjs';

await run({async jump({open}) {
    const {page} = await open();
    await page.evaluate(() => scrollTo(0,2000));
    await wait(1200);
    const {frames,result} = await sample(page, () => page.evaluate(() => scrollTo(0,2900)));
    assert.equal(result.last.y - result.first.y, 900);
    const steps = frames.slice(1).map((f,i) => f.tip - frames[i].tip);
    assert(steps.every(s => s >= 0) && steps.filter(s => s > 0).length > 2, 'Expected a forward glide');
    assert(Math.max(...steps) < result.last.tip - result.first.tip, 'Single-frame teleport');
    return {input:'synthetic scrollTo jump', maxStep:Math.max(...steps), ...result};
}});
