import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { run, routes, wait, ready, target, critical, spine } from './browser-checks.mjs';
import { sample } from './scroll-samples.mjs';

const profiles = [[1440,900],[390,844]];
const layer = '/images/filip-layer-1.webp';
const project = 'main [aria-label^="Open RoboCup Thailand 2022"]';
const shell = '.story-modal .r-modal-shell';
const launch = (open, route, [w,h], options = {}, block = '', replacements = {}) =>
    open(route, w, h, 1, block, replacements, {observeLoading:true, ...options});

function state(page) {
    return page.evaluate(() => {
        const site = document.querySelector('#site-content');
        const cover = document.querySelector('[data-startup-cover]');
        const bounds = selector => {
            const {x,width} = document.querySelector(selector).getBoundingClientRect();
            return [x,width];
        };
        return {
            y:scrollY, tip:window.progressTipY, body:document.body.style.overflow,
            overflow:getComputedStyle(document.body).overflowY, root:document.documentElement.hasAttribute('data-scroll-locked'),
            gutter:document.body.style.getPropertyValue('--lock-gutter'),
            stage:site.dataset.startup, inert:site.inert, geometry:['body','header.glass-nav','main','main h1'].map(bounds),
            focus:document.activeElement.ariaLabel, inside:site.contains(document.activeElement),
            cover:!!cover?.offsetWidth && getComputedStyle(cover).pointerEvents === 'auto',
            story:document.querySelector('.r-modal-shell')?.ariaLabel, marks:window.__loaderPerf, at:performance.now()
        };
    });
}

function unlocked(s) {
    assert(!s.inert && !s.root && !s.cover && !s.gutter && s.overflow !== 'hidden', JSON.stringify(s));
}
function locked(s, y) {
    assert(s.root && s.overflow === 'hidden', 'Lock mismatch ' + JSON.stringify(s));
    assert.equal(s.y, y, 'Background moved');
}
async function wheel(page, deltaY = 450) {
    await page.mouse.move(5,580);
    await page.mouse.wheel({deltaY});
    await wait(500);
}

async function reading({open,shot}, disabled) {
    const rows = [];
    for (const size of profiles) {
        for (const route of Object.keys(routes)) {
            let blocked = 0;
            const {page} = await launch(open,route,size,disabled ? {prepare:p => p.setJavaScriptEnabled(false)} : {
                hold(path,req) {
                    if (!path.endsWith('.js')) return false;
                    blocked++;
                    void req.abort();
                    return true;
                }
            });
            await page.evaluate(() => document.fonts.ready.then(() => true));
            const initial = await state(page);
            if (!disabled) {
                assert(blocked && initial.cover && initial.inert && initial.stage === 'pending');
                await page.keyboard.press('Tab');
                await page.keyboard.press('PageDown');
                await wheel(page);
                const pending = await state(page);
                assert(!pending.inside && !pending.y && pending.overflow === 'hidden');
                await page.waitForFunction(() => !document.getElementById('site-content').inert);
            }
            const escaped = await state(page);
            unlocked(escaped);
            assert(!escaped.marks && !escaped.stage);
            if (!disabled) assert(escaped.at >= 7990 && escaped.at < 10000);
            const result = await page.evaluate(() => {
                const visible = el => el.checkVisibility({opacityProperty:true,visibilityProperty:true}) &&
                    el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
                const heading = document.querySelector('main h1');
                return {
                    heading:visible(heading) && heading.innerText,
                    ordered:[...document.querySelectorAll('main .proj-card')].every((el,index,all) => {
                        const box = el.getBoundingClientRect();
                        return el.scrollHeight <= el.clientHeight + 1 && box.right <= innerWidth &&
                            (!index || box.top >= all[index - 1].getBoundingClientRect().bottom);
                    }),
                    cards:[...document.querySelectorAll('main .proj-card')].filter(visible).length,
                    links:[...document.querySelectorAll('.reading-links a')].filter(visible).map(el => el.pathname),
                    width:document.documentElement.scrollWidth, viewport:innerWidth,
                };
            });
            console.log(route,size,result);
            assert(result.heading && result.ordered && result.width <= result.viewport);
            assert.deepEqual(result.links,Object.keys(routes));
            assert.equal(result.cards,route === '/projects' ? 17 : route === '/' ? 4 : 0);
            if (disabled || route === '/projects') await shot(page,size[0] + '-' + (route.slice(1) || 'home'));
            await page.keyboard.press('End');
            await wait(1400); // Disabled script contexts cannot poll via rAF.
            const contact = await page.$eval('footer a[href^="mailto:"]',el => {
                const box = el.getBoundingClientRect();
                return {email:el.innerText, y:scrollY, top:box.top, bottom:box.bottom, height:innerHeight};
            });
            console.log(contact);
            assert(contact.email.includes('@') && contact.top >= 0 && contact.bottom <= contact.height && contact.bottom > contact.top);
            if (route !== '/collaborate') assert(contact.y > 0);
            if (disabled && route === '/') {
                await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('.reading-links a[href="/projects"]')]);
                assert.equal(new URL(page.url()).pathname,'/projects');
                unlocked(await state(page));
            }
            rows.push({size,route,blocked,initial,escaped,result,contact});
            await page.close();
        }
    }
    return rows;
}

async function normal({open}) {
    const rows = [];
    for (const size of profiles) {
        const {page,responses} = await launch(open,'/',size);
        await page.waitForSelector('.progress-fill');
        const before = await state(page);
        assert(before.cover && before.inert && !before.inside);
        const bar = await page.$eval('.progress-fill',el => {
            const box = el.parentElement.getBoundingClientRect();
            const cover = getComputedStyle(el.closest('[data-startup-cover]'));
            return [box.width,box.height,cover.transitionDuration,cover.transitionTimingFunction];
        });
        assert.deepEqual(bar,[280,2,'0.6s','ease-out']);
        await ready(page,'/');
        const after = await state(page);
        unlocked(after);
        assert.deepEqual(after.geometry,before.geometry);
        assert(after.marks['assets-ready'] <= after.marks.hold);
        const hold = after.marks.reveal - after.marks.hold;
        assert(hold >= 119 && hold <= 200);
        const layers = await critical(page,responses);
        await page.waitForSelector('[data-startup-cover]', {hidden:true});
        const fadeEnd = await page.evaluate(() => performance.now() - window.__loaderPerf.reveal);
        assert(fadeEnd >= 590 && fadeEnd < 950);
        await target(page,spine);
        await page.evaluate(selector => {
            window.paint = [];
            window.addEventListener('spine-scroll-frame',() => {
                const paths = [...document.querySelectorAll(selector+' > path[stroke-dasharray]')];
                const ends = paths.filter(el => el.style.display !== 'none').map(el => {
                    const length = Number(el.getAttribute('stroke-dasharray')) - Number(el.getAttribute('stroke-dashoffset'));
                    return el.getPointAtLength(length).y;
                });
                window.paint.push({y:scrollY,tip:window.progressTipY,drawn:Math.max(...ends)});
            });
        },spine);
        const movement = await sample(page,() => page.mouse.wheel({deltaY:150}));
        const paint = await page.evaluate(() => window.paint);
        console.log('Paint',paint);
        checkPaint(paint);
        rows.push({size,before,after,bar,hold,layers,fadeEnd,paint,movement:movement.result});
        await page.close();
    }
    return rows;
}

function checkPaint(frames) {
    assert(frames.length >= 3);
    for (const [i,{y,tip,drawn}] of frames.entries()) {
        assert(y > (frames[i-1]?.y || 0), 'Non-advancing scroll');
        assert(Math.abs(tip - y * (1 + .25/.3)) < .11, 'Lagging tip');
        assert(Math.abs(drawn-tip) < .11, 'Lagging path');
    }
}

// Pause only the chosen local responses. Leave the rest of the verified export intact.
function gate(matches) {
    let open = false;
    const requests = [];
    return {
        hold(path,req) {
            if (open || !matches(path)) return false;
            requests.push(req);
            return true;
        },
        async resume() {
            assert(requests.length, 'Intervention missed');
            open = true;
            await Promise.all(requests.map(req => req.continue()));
        }
    };
}

async function loadArchive(open,size,options = {}) {
    // The archive has no startup artwork. Delay its real font gate.
    const pause = gate(path => path.endsWith('.woff2'));
    const {page} = await launch(open,'/projects',size,{...options,hold:pause.hold});
    await page.waitForFunction(() => window.__loaderPerf?.mounted && document.fonts.status === 'loading' &&
        document.querySelector('.progress-fill')?.style.width === '0%');
    return {page,resume:pause.resume};
}

async function closeStory(page) {
    await page.keyboard.press('Escape');
    await page.waitForSelector(shell,{hidden:true});
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-scroll-locked'));
}

async function delayed({open,shot}) {
    const rows = [];
    for (const size of profiles) {
        const {page,resume} = await loadArchive(open,size);
        const before = await state(page);
        locked(before,0);
        const opener = await target(page,project);
        for (let i = 0; i < 18; i++) {
            await page.keyboard.press('Tab');
            assert(!await page.evaluate(() => document.querySelector('#site-content').contains(document.activeElement)));
        }
        await page.keyboard.press('Enter');
        await page.keyboard.press('PageDown');
        await opener.evaluate(el => el.focus());
        const box = await opener.boundingBox();
        assert(box.y > 0 && box.y < size[1]);
        await page.mouse.click(box.x+20,box.y+20);
        await wheel(page);
        const during = await state(page);
        locked(during,0);
        assert(during.cover && during.inert && !during.inside && !during.story);
        await shot(page,size[0]+'-loading');
        await wait(Math.max(0,3000 - (during.at - during.marks.mounted)));
        await resume();
        await ready(page,'/projects');
        const reveal = await state(page);
        unlocked(reveal);
        assert(!reveal.story && reveal.marks['assets-ready'] > 3000);
        // Same real keyboard opener, now immediately after release during the fade.
        await opener.focus();
        await page.keyboard.press('Enter');
        await page.waitForSelector('[data-close-story]:focus');
        await wait(800);
        await wheel(page);
        const story = await state(page);
        locked(story,0);
        assert.match(story.story,/Thailand/);
        await shot(page,size[0]+'-wheel');
        await closeStory(page);
        const exit = await state(page);
        unlocked(exit);
        assert.equal(exit.y,0);
        assert(await opener.evaluate(el => el === document.activeElement));
        for (const frame of [during,reveal,story,exit]) assert.deepEqual(frame.geometry,before.geometry);
        await page.keyboard.press('PageDown');
        await wait(650);
        const pageDown = await state(page);
        assert(pageDown.y > 0);
        rows.push({size,before,during,reveal,story,exit,pageDown});
        await page.close();
    }
    return rows;
}

async function overlap({open}) {
    const rows = [];
    for (const size of profiles) {
        const {page,resume} = await loadArchive(open,size);
        const initial = await state(page);
        // Synthetic dispatch deliberately bypasses inert to exercise both release orders.
        const forceOpen = async () => {
            await page.$eval(project,el => el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
            await page.waitForSelector(shell);
            await wait(100);
            const s = await state(page);
            assert(s.cover && s.inert && s.story);
            locked(s,0);
            return s;
        };
        const first = await forceOpen();
        await page.keyboard.press('Escape');
        await page.waitForSelector(shell,{hidden:true});
        const early = await state(page);
        assert(early.cover && early.inert);
        locked(early,0);
        const second = await forceOpen();
        await resume();
        await ready(page,'/projects');
        await wheel(page);
        const after = await state(page);
        assert(after.story && !after.cover && !after.inert);
        locked(after,0);
        await closeStory(page);
        const exit = await state(page);
        unlocked(exit);
        assert.deepEqual(exit.geometry,initial.geometry);
        await page.keyboard.press('PageDown');
        await wait(650);
        const y = await page.evaluate(() => scrollY);
        assert(y > 0);
        rows.push({size,initial,first,early,second,after,exit,y});
        await page.close();
    }
    return rows;
}

async function failed({open}) {
    const rows = [];
    for (const size of profiles) {
        for (const corrupt of [false,true]) {
            const {page,responses} = await launch(open,'/',size,{},corrupt ? '' : layer,
                corrupt ? {[layer]:{status:200,contentType:'image/webp',body:'invalid WebP'}} : {});
            await ready(page,'/');
            const s = await state(page);
            unlocked(s);
            assert(s.marks['img-failed-1'] && s.marks['assets-settled'] && !s.marks['assets-ready']);
            assert(s.marks.reveal - s.marks.mounted < 8000 && !s.marks.timeout);
            await assert.rejects(critical(page,responses),corrupt ? /decode/i : /Failed layer .*layer-1/);
            rows.push({size,corrupt,s,rejectedByCritical:true});
            await page.close();
        }
    }
    return rows;
}

async function interrupted({open,base}) {
    const rows = [];
    for (const size of profiles) {
        const {page,resume} = await loadArchive(open,size);
        // ready() also waits for fonts. Inspect the loader deadline while
        // the font request is still held, then verify the full page.
        await page.waitForFunction(() => window.__loaderPerf?.reveal);
        const timeout = await state(page);
        unlocked(timeout);
        assert(timeout.marks.timeout - timeout.marks.mounted >= 7999 && !timeout.marks['assets-ready']);
        await resume();
        await ready(page,'/projects');
        await wait(400);
        assert.deepEqual((await state(page)).marks,timeout.marks);
        await page.close();

        const pause = gate(path => path.endsWith('.js'));
        const {page:late} = await launch(open,'/projects',size,{hold:pause.hold});
        await late.waitForFunction(() => !document.getElementById('site-content').inert);
        const reading = await state(late);
        unlocked(reading);
        assert(!reading.marks && reading.at >= 7990);
        await late.evaluate(() => {
            window.relocked = false;
            new MutationObserver(records => {
                if (records.some(r => ['inert','data-scroll-locked'].includes(r.attributeName))) window.relocked = true;
            }).observe(document.documentElement,{subtree:true,attributes:true});
        });
        await pause.resume();
        await ready(late,'/projects');
        const resumed = await state(late);
        unlocked(resumed);
        assert(resumed.marks.skipped && !await late.evaluate(() => window.relocked));
        await late.close();

        const {page:nav,resume:releaseRequest} = await loadArchive(open,size);
        locked(await state(nav),0);
        const response = await nav.goto(base + '/collaborate',{waitUntil:'domcontentloaded'});
        await releaseRequest();
        assert.equal(response.status(),200);
        await ready(nav,'/collaborate');
        const destination = await state(nav);
        unlocked(destination);
        await nav.goBack({waitUntil:'domcontentloaded'});
        await ready(nav,'/projects');
        const returned = await state(nav);
        unlocked(returned);
        assert(returned.marks['assets-ready']);
        rows.push({size,timeout,reading,resumed,destination,returned});
        await nav.close();
    }
    return rows;
}

async function nested({open,shot}) {
    const rows = [];
    for (const size of profiles) {
        const touch = size[0] === 390;
        const {page} = await launch(open,'/projects',size,{touch});
        await ready(page,'/projects');
        await wait(950);
        const opener = await target(page,project);
        await sample(page,() => page.mouse.wheel({deltaY:100}));
        const before = await state(page);
        assert(before.y > 0 && Math.abs(before.tip - before.y * (1 + .25/.3)) < .11);
        await opener.focus();
        const cycles = [];
        for (let i = 0; i < 3; i++) {
            assert(await opener.evaluate(el => el === document.activeElement));
            await page.keyboard.press('Enter');
            await page.waitForSelector('[data-close-story]:focus');
            const opened = await state(page);
            locked(opened,before.y);
            assert.deepEqual(opened.geometry,before.geometry);
            if (!i) {
                await wait(600);
                await page.mouse.move(size[0]/2,size[1]/2);
                await page.mouse.wheel({deltaY:80});
                await wait(300);
                const top = await page.$eval(shell,el => el.scrollTop);
                assert(top > 0);
                const photo = await target(page,'.modal-hero .gallery-photo-open');
                await photo.evaluate(el => el.focus({preventScroll:true}));
                await page.keyboard.press('Enter');
                await page.waitForSelector('.photo-viewer .close-btn:focus');
                await page.waitForFunction(() => document.querySelector('.viewer-photo img')?.naturalWidth > 0);
                await wheel(page);
                if (touch) {
                    await page.touchscreen.touchStart(5,650);
                    for (let y = 600; y >= 250; y -= 50) await page.touchscreen.touchMove(5,y);
                    await page.touchscreen.touchEnd();
                    await wait(350);
                }
                const viewer = await state(page);
                locked(viewer,before.y);
                assert.deepEqual(viewer.geometry,before.geometry);
                assert(await page.$eval(shell,el => el.inert));
                await shot(page,size[0]+'-photo');
                await page.keyboard.press('Escape');
                await page.waitForSelector('.photo-viewer',{hidden:true});
                assert(await photo.evaluate(el => el === document.activeElement));
                const restored = await page.$eval(shell,el => !el.inert && el.scrollTop);
                assert.equal(restored,top);
                const parent = await state(page);
                locked(parent,before.y);
                cycles.push({viewer,top,restored,parent});
            }
            await page.keyboard.press('Escape');
            await page.keyboard.press('Escape');
            const closing = await state(page);
            locked(closing,before.y);
            await page.waitForSelector(shell,{hidden:true});
            await page.waitForFunction(s => document.activeElement.matches(s),{},project);
            const exit = await state(page);
            unlocked(exit);
            assert.equal(exit.y,before.y);
            assert.equal(exit.tip,before.tip);
            assert.deepEqual(exit.geometry,before.geometry);
            cycles.push({opened,closing,exit});
        }
        if (touch) {
            const button = await target(page,'.glass-nav__toggle');
            await button.tap();
            await page.waitForSelector('.glass-nav[data-open="true"]');
            await wheel(page);
            const menu = await state(page);
            locked(menu,before.y);
            await page.keyboard.press('Escape');
            assert(await button.evaluate(el => el === document.activeElement));
            const closed = await state(page);
            unlocked(closed);
            assert.equal(closed.y,before.y);
            cycles.push({menu,closed});
        }
        await wheel(page);
        const moved = await state(page);
        assert(moved.y > before.y && moved.tip > before.tip);
        rows.push({size,touch,before,cycles,moved});
        await page.close();
    }
    return rows;
}

async function controls({open}) {
    const {page} = await open('/projects');
    await page.addStyleTag({content:'html{scrollbar-gutter:auto!important}'});
    const before = await state(page);
    const opener = await target(page,project);
    await opener.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-close-story]:focus');
    const held = await state(page);
    locked(held,0);
    console.log('Compensation',held.gutter,held.geometry,before.geometry);
    assert.deepEqual(held.geometry,before.geometry);
    assert(parseFloat(held.gutter) > 0,'Expected a classic scrollbar to release space');
    // Reintroduce the original overflow clobber, then the stale restore.
    await page.evaluate(() => { document.body.style.overflow = ''; });
    await wheel(page);
    const leaked = await state(page);
    assert(leaked.root && leaked.y > 0 && leaked.story);
    assert.throws(() => locked(leaked,0),/Lock mismatch/);
    await closeStory(page);
    const restored = await state(page);
    unlocked(restored);
    assert.deepEqual(restored.geometry,before.geometry);
    await page.evaluate(() => { document.body.style.overflow = 'hidden'; });
    const stale = await state(page);
    assert(!stale.root && stale.overflow === 'hidden');
    assert.throws(() => unlocked(stale),assert.AssertionError);
    const stuck = [1,2,3].map(y => ({y,tip:y * (1 + .25/.3),drawn:0}));
    assert.throws(() => checkPaint(stuck),/Lagging path/);
    return {before,held,leaked,restored,stale,detected:['overflow cleared during story','stale lock','synthetic frozen path']};
}

async function stalled({open}) {
    const {page,resume} = await loadArchive(open,profiles[0]);
    await page.evaluate(() => {
        window.requestAnimationFrame = () => 0;
    });
    await wait(150);
    await resume();
    await page.waitForFunction(() => window.__loaderPerf.interrupted,{polling:100});
    await wait(100);
    const s = await state(page);
    unlocked(s);
    assert(s.marks.interrupted - s.marks.mounted >= 8999 && !s.marks.hold);
    return s;
}

const checks = {normal,delayed,failed,interrupted,nested,controls,overlap,stalled,disabled:ctx => reading(ctx,true), hydration:ctx => reading(ctx,false)};
const selected = process.argv.slice(2).map(x => x.replace(/^--/,''));
for (const name of selected) assert(Object.hasOwn(checks,name), 'Unknown check ' + name);

// Edge can retain handles after browser.close on Windows. Give only this
// suite a fresh profile and allow bounded retries when cleaning it up.
const temp = fs.realpathSync(os.tmpdir());
const profile = fs.mkdtempSync(path.join(temp,'portfolio-startup-'));
try {
    const cases = selected.length ? Object.fromEntries(selected.map(name => [name,checks[name]])) : checks;
    await run(cases,{visibleScrollbars:true,userDataDir:profile});
} finally {
    assert.equal(fs.realpathSync(profile),profile);
    assert.equal(path.dirname(profile),temp);
    try {
        await fs.promises.rm(profile,{recursive:true,maxRetries:6,retryDelay:250});
    } catch (error) {
        // A Windows profile handle may outlive Edge. Keep this distinct from
        // the assertions and browser shutdown above, which must always fail hard.
        if (process.platform !== 'win32' || error.code !== 'EPERM') throw error;
        console.warn('Windows retained temporary Edge data after shutdown:',profile);
    }
}
