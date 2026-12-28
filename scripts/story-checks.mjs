import assert from 'node:assert/strict';
import { decode, target, wait } from './browser-checks.mjs';

const dialog = '.r-modal-shell[role="dialog"]';
const project = '[aria-label^="Open RoboCup Thailand 2022"]';
const partner = '[role="button"][aria-label="Open Boyser collaboration story"]';

async function story(page, domain, chapters, title) {
    await page.waitForSelector('.story-modal[data-domain="' + domain + '"] ' + dialog, {visible:true});
    const shell = await target(page, dialog);
    assert.equal(await shell.evaluate(el => el.getAttribute('aria-label')), title);
    for (const id of chapters) {
        assert.equal(await shell.$$eval('#' + id, els => els.length), 1, id);
        await target(page, dialog + ' .section-dot[data-chapter="' + id + '"]');
    }
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-scroll-locked') &&
        document.activeElement.closest('.r-modal-shell'));
    await decode(page, dialog + ' .modal-hero img.active');
    await wait(1050);
    const bounds = await shell.boundingBox();
    const {width,height} = page.viewport();
    assert(bounds.x >= -1 && bounds.y >= -1 && bounds.x + bounds.width <= width+1 && bounds.y + bounds.height <= height+1);
    return bounds;
}

async function close(page, opener) {
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.r-modal-shell') &&
        !document.documentElement.hasAttribute('data-scroll-locked') && getComputedStyle(document.body).overflowY !== 'hidden');
    assert(await opener.evaluate(el => document.activeElement === el), 'Focus did not return to opener');
}

async function projectStory(page, shot, label) {
    const opener = await target(page, project);
    await opener.evaluate(el => el.scrollIntoView({block:'center'}));
    await opener.hover();
    await page.waitForFunction(s => document.querySelector(s).closest('.proj-card').matches(':hover') &&
        new DOMMatrix(getComputedStyle(document.querySelector(s).closest('.proj-card')).transform).a > 1.025, {}, project);
    await decode(page, project + ' img.active');
    await shot(page, label + '-hover');
    await opener.click();
    const bounds = await story(page, 'project', ['project-hero','project-overview'], 'RoboCup Thailand 2022 – Best Hardware Award');
    await shot(page, label + '-story');
    await close(page, opener);
    return bounds;
}

async function collaboration(page, shot, label, full) {
    // The moving strip repeats partners. Activate its canonical, non-clone control by keyboard.
    const matches = await page.$$(partner);
    const original = [];
    for (const el of matches) if (await el.evaluate(e => !e.closest('[aria-hidden="true"]'))) original.push(el);
    assert.equal(original.length, 1, 'Expected one original Boyser control');
    const opener = original[0];
    await opener.focus();
    await page.keyboard.press('Enter');
    const ids = ['collab-hero','collab-summary','collab-stakes','collab-details'];
    const bounds = await story(page, 'collaboration', ids, 'Template Robotics GmbH');
    const frames = full ? [...ids, 'end'] : ids.slice(0,2);
    const offsets = [];
    for (const id of frames) {
        const position = () => page.$eval(dialog, (shell, id) => {
            const max = shell.scrollHeight - shell.clientHeight;
            const top = id === 'end' ? max : shell.querySelector('#'+id).getBoundingClientRect().top -
                shell.getBoundingClientRect().top + shell.scrollTop - shell.querySelector('header').offsetHeight;
            shell.scrollTo({top,behavior:'instant'});
            return shell.scrollTop;
        }, id);
        await position();
        await wait(850);
        // Reveals can change the scroll extent. Measure the final destination.
        const offset = await position();
        await wait(200);
        assert.equal(await page.$eval(dialog, el => el.scrollTop), offset);
        if (offsets.length) assert(offset > offsets.at(-1), 'Did not reach ' + id);
        offsets.push(offset);
        await shot(page, label + '-' + id);
    }
    await close(page, opener);
    return {bounds,offsets};
}

export async function matrix({open, shot}) {
    const {page} = await open('/projects');
    const cards = await page.$$eval('main article.proj-card button.image-clickable-area', els => els.length);
    assert.equal(cards, 17);
    await wait(800);
    await shot(page,'archive');
    return {cards,bounds:await projectStory(page, shot, 'archive')};
}

export async function collab({open, shot}) {
    const {page} = await open();
    return collaboration(page, shot, 'boyser', true);
}

export async function scaling({open, shot}) {
    const result = {};
    for (const [w,h] of [[1440,900],[1200,650],[900,600],[700,850]]) {
        const label = w+'x'+h;
        const {page} = await open('/',w,h);
        result[label] = {partner:await collaboration(page,shot,label,false), project:await projectStory(page,shot,label)};
        await page.close();
    }
    return result;
}
