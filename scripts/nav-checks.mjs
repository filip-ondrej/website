import assert from 'node:assert/strict';
import { target, wait } from './browser-checks.mjs';

const desktop = '.glass-nav__desktop';
export const link = name => desktop + ' a.glass-nav-link[aria-label="' + name + '"]';
const clip = {x:0, y:0,width:1440,height:90};

export async function settled(page) {
    await page.waitForFunction(() => {
        const items = document.querySelectorAll('.glass-nav__desktop a, .glass-nav__name');
        return items.length === 8 && [...items].every(el => el.dataset.hidden === 'false' &&
            el.dataset.flickering !== 'true' && el.checkVisibility({opacityProperty:true, visibilityProperty:true}));
    });
    for (const name of ['PROJECTS','FILM','JOURNEY','PRESS','COLLABORATE','CONTACT']) await target(page, link(name));
}

export async function landing(page, name) {
    await page.waitForFunction((s, id) => {
        const el = document.getElementById(id);
        return location.hash === '#' + id && document.querySelector(s)?.dataset.active === 'true' &&
            Math.abs(el.getBoundingClientRect().top - document.querySelector('.glass-nav').offsetHeight - 10) <= 2;
    }, {}, link(name), name.toLowerCase());
    return page.evaluate(() => ({hash:location.hash, y:scrollY, tip:window.progressTipY}));
}

export async function nav({open, shot}) {
    const {page} = await open();
    await settled(page);
    await shot(page,'top');
    await page.click(link('JOURNEY'));
    const journey = await landing(page,'JOURNEY');
    await shot(page,'journey');
    await page.$eval('#press', el => scrollTo(0,scrollY + el.getBoundingClientRect().top - 100));
    await page.waitForSelector(link('PRESS') + '[aria-current="location"]');
    await shot(page,'press');
    await page.setViewport({width:1100,height:650});
    await settled(page);
    await shot(page,'compact');
    return journey;
}

export async function wave({open, shot}) {
    const {page} = await open();
    await settled(page);
    const selector = link('COLLABORATE');
    await shot(page,'rest',clip);
    await page.hover(selector);
    await page.waitForSelector(selector + '[data-flickering="true"] [data-digit="true"]');
    await shot(page,'wave',clip);
    await page.waitForSelector(selector + '[data-flickering="false"]:hover');
    assert.equal(await page.$$eval(selector + ' [data-digit="true"]', els => els.length), 0);
    await shot(page,'settled',clip);
    return {hovered:selector};
}

export async function entrance({open, shot}) {
    const {page} = await open('/',1440,900,2);
    const counts = [];
    for (const ms of [120,280,500]) {
        await wait(ms);
        counts.push(await page.$$eval('.glass-nav__desktop [data-hidden="true"]', els => els.length));
        await shot(page,'beat-' + ms,clip);
    }
    assert(counts[0] > 0 && counts.at(-1) < counts[0], 'Missed staggered entrance');
    await settled(page);
    await shot(page,'settled',clip);
    await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight)*0.55));
    await page.waitForFunction(() => document.querySelector('.glass-nav').dataset.scrolled === 'true' &&
        Math.abs(new DOMMatrix(getComputedStyle(document.querySelector('.glass-nav__progress')).transform).a - 0.55) < .002);
    return {hidden:counts, tick:await page.$eval('.glass-nav__progress', el => el.style.transform)};
}

export async function mobile({open, shot}) {
    const {page} = await open('/',900,700);
    await page.$eval('#journey', el => scrollTo(0,el.getBoundingClientRect().top + scrollY + 300));
    const button = await target(page,'button.glass-nav__toggle');
    await button.click();
    await page.waitForSelector('.glass-nav[data-open="true"] [aria-label="Mobile navigation"]',{visible:true});
    await page.waitForFunction(() => {
        const panel = document.querySelector('.glass-nav__mobile');
        const rows = panel.querySelectorAll('a');
        const box = panel.getBoundingClientRect();
        return rows.length === 7 && !panel.getAnimations({subtree:true}).some(a => a.playState === 'running') &&
            [...rows].every(row => row.offsetHeight && row.getBoundingClientRect().bottom <= box.bottom + 1 &&
                row.getBoundingClientRect().top >= box.top - 1);
    });
    const bounds = await (await target(page,'.glass-nav__mobile')).boundingBox();
    assert(bounds.height > 300 && bounds.y + bounds.height <= 700);
    await shot(page,'open');
    await page.keyboard.press('Escape');
    await page.waitForSelector('.glass-nav[data-open="false"]');
    assert(await button.evaluate(el => el === document.activeElement));
    return bounds;
}
