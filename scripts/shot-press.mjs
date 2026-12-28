import assert from 'node:assert/strict';
import { run, spine, target, wait } from './browser-checks.mjs';

await run({async press({open, shot}) {
    const {page} = await open('/',1100,650);
    const opener = await page.waitForSelector('.videoCard.clickable[role="button"]');
    await opener.evaluate(el => el.scrollIntoView({block:'center'}));
    await opener.focus();
    await wait(1400);
    const line = await target(page, spine);
    const state = () => line.evaluate(el => {
        const paths = [...el.querySelectorAll(':scope > path[stroke-dashoffset]')].filter(p =>
            getComputedStyle(p).display !== 'none' && p.getTotalLength() > 0);
        const drawn = paths.reduce((sum,p) => sum + Number(p.getAttribute('stroke-dasharray')) -
            Number(p.getAttribute('stroke-dashoffset')),0);
        return {y:scrollY, tip:window.progressTipY, paths:paths.length, drawn};
    });
    const before = await state();
    assert(before.y > 0 && before.drawn > 0);
    await page.keyboard.press('Enter');
    await page.waitForSelector('[role="dialog"][aria-label="Recognition video"] button[aria-label="Close"]:focus');
    await page.waitForSelector('html[data-scroll-locked]');
    await wait(600);
    await shot(page,'open');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[role="dialog"]') &&
        !document.documentElement.hasAttribute('data-scroll-locked') &&
        getComputedStyle(document.body).overflowY !== 'hidden' && getComputedStyle(document.body).position !== 'fixed');
    assert(await opener.evaluate(el => document.activeElement === el));
    const closed = await state();
    assert.equal(closed.y, before.y);
    await target(page, spine);
    await page.mouse.move(550,325);
    await page.mouse.wheel({deltaY:300});
    await page.waitForFunction(s => scrollY > s.y && window.progressTipY > s.tip, {}, closed);
    await wait(800);
    const moved = await state();
    assert(moved.y > closed.y && moved.tip > closed.tip && moved.drawn > closed.drawn);
    await shot(page,'after');
    return {before,closed,moved};
}});
