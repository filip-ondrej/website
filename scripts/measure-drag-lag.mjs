import { run, wait } from './browser-checks.mjs';
import { sample } from './scroll-samples.mjs';

await run({async bursts({open}) {
    const {page} = await open();
    const runs = [];
    for (const [step, interval, count] of [[40,30,65],[250,16,60]]) {
        await page.evaluate(() => scrollTo(0,1000));
        await wait(1200);
        const {result} = await sample(page, () => page.evaluate(async (step, interval, count) => {
            for (let n=1; n<=count; n++) {
                scrollTo(0,1000+n*step);
                if (scrollY >= document.documentElement.scrollHeight - innerHeight) break;
                await new Promise(resolve => setTimeout(resolve,interval));
            }
        }, step, interval, count));
        runs.push({input:'synthetic scrollTo bursts, no physical thumb input', step, interval,
            ...result, tipAfterScrollMs:result.tipLastChange - result.pageLastChange});
    }
    return runs;
}});
