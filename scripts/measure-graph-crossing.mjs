import assert from 'node:assert/strict';
import { run, spine, target, wait } from './browser-checks.mjs';
import { intervals } from './scroll-samples.mjs';

await run({async crossing({open, shot}) {
    const {page} = await open();
    const line = await target(page, spine);
    await target(page,'.tl-wrap');
    await page.evaluate(() => scrollTo(0,window.lineAnchors['timeline-left'].y - innerHeight));
    await wait(1600);
    // Walk the real active segment in small external steps until its dash is complete.
    const result = await line.evaluate(async svg => {
        const a = window.lineAnchors['timeline-left'], b = window.lineAnchors['timeline-right'];
        const near = (p,q) => Math.hypot(p.x-q.x,p.y-q.y) < 0.5;
        const paths = [...svg.querySelectorAll(':scope > path')].filter(p =>
            near(p.getPointAtLength(0),a) && near(p.getPointAtLength(p.getTotalLength()),b));
        if (paths.length !== 2 || b.x <= a.x || Math.abs(a.y-b.y) > .5) throw Error('Missing timeline path pair');
        const frames = [];
        for (let i=0;i<400;i++) {
            const t = await new Promise(requestAnimationFrame);
            const active = paths.filter(p => p.hasAttribute('stroke-dashoffset') && getComputedStyle(p).display !== 'none');
            if (active.length > 1) throw Error('Ambiguous crossing');
            const drawn = active.length ? 1 - Number(active[0].getAttribute('stroke-dashoffset'))/active[0].getTotalLength() : 0;
            frames.push({t, visible:!document.hidden, y:scrollY, tip:window.progressTipY, drawn});
            if (drawn >= .9999) break;
            scrollBy(0,5);
        }
        return {a,b,frames, graphBottom:document.querySelector('.tl-wrap').getBoundingClientRect().bottom, height:innerHeight};
    });
    const {frames,a,b,graphBottom,height} = result;
    intervals(frames);
    const first = frames.find(f => f.drawn > 0), last = frames.at(-1);
    assert(frames[0].tip < a.y && frames[0].drawn === 0 && first && first.drawn < 1 && last.drawn >= .9999);
    assert(frames.slice(1).every((f,i) => f.drawn >= frames[i].drawn && f.tip >= frames[i].tip));
    await shot(page,'corner');
    return {input:'synthetic scrollBy',a,b,first,last,count:frames.length,graphBottom,height};
}});
