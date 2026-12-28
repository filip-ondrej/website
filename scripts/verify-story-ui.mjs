import assert from 'node:assert/strict';
import fs from 'node:fs';
import { filipRealEvents } from '../src/data/graphData.ts';
import { run, decode, target } from './browser-checks.mjs';

const article = '2019-06-sydney';
const eventId = filipRealEvents.findIndex(e => e.article === article);
const sydney = '/content/achievements/' + article + '.md';
const mtec = '/content/collaborations/mtec.md';

await run({async stories({open}) {
    const records = [];
    for (const invalid of [false,true]) {
        const {page,responses} = await open('/',1440,900,1,'',invalid ? {
            [sydney]:{status:200,contentType:'text/markdown',body:fs.readFileSync('out/index.html')},
            [mtec]:{status:200,contentType:'text/plain',body:'---\nname: Example\nimages: {}\n---\nStory'},
        } : {});
        await page.$eval('.tl-svg', svg => {
            svg.scrollIntoView({block:'center'});
            const year = [...svg.querySelectorAll('.tl-year-typo')].find(el => el.textContent.trim() === '2019');
            const r = year.getBoundingClientRect();
            svg.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}));
        });
        await page.waitForSelector('[data-caption-route]');
        const dot = await target(page,'[data-event-id="' + eventId + '"] circle[fill="transparent"]');
        await dot.evaluate(el => el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
        for (const [domain,url,expected,body,hero] of [
            ['achievement',sydney,'RoboCup World Cup Sydney','#story','.gallery-image.active'],
            ['collaboration',mtec,'MTEC - Institute of Micro Systems Technology','#collab-details','.hero-logo'],
        ]) {
            if (domain === 'collaboration') {
                await page.$eval('[aria-label="Open MTEC collaboration story"]',el => el.click());
            }
            const shell = '.story-modal[data-domain="' + domain + '"] .r-modal-shell';
            await page.waitForSelector(shell,{visible:true});
            const title = await page.$eval(shell,el => el.getAttribute('aria-label'));
            const text = await page.$eval(shell + ' ' + body,el => el.textContent);
            assert.equal(responses.get(url).status(),200);
            if (invalid) {
                assert.equal(title,domain === 'achievement' ? 'Achievement Not Found' : 'Collaboration Not Found');
                assert.match(text,/Unable to load the full story/);
                assert.doesNotMatch(text,/doctype|__next_f/i);
            } else {
                assert.equal(title,expected);
                assert(text.length > 1000);
                await decode(page,shell+' '+hero);
            }
            records.push({url,invalid,title,bodyLength:text.length});
            await page.keyboard.press('Escape');
            await page.waitForFunction(() => !document.querySelector('.r-modal-shell') &&
                !document.documentElement.hasAttribute('data-scroll-locked'));
        }
        await page.close();
    }
    return records;
}});
