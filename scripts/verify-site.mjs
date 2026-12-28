import assert from 'node:assert/strict';
import fs from 'node:fs';
import { run, ready, target, critical, hash, routes, spine } from './browser-checks.mjs';

const fields = ['bot-field','name','email','linkedin','role','custom-role','intent','custom-intent','description','reason'].sort();
const home = hash(fs.readFileSync('out/index.html'));

function missing(status, digest) {
    assert.equal(status, 404, 'Expected a genuine 404');
    assert.notEqual(digest, home, 'Homepage returned for missing URL');
}

async function http({base}) {
    const config = fs.readFileSync('netlify.toml', 'utf8');
    assert.match(config, /^\s*publish\s*=\s*"out"/m);
    assert.doesNotMatch(config, /\[\[\s*redirects\s*\]\]/);
    const cases = Object.entries(routes).map(([url,file]) => [url, file, 'text/html']);
    for (const route of ['/projects','/collaborate']) {
        for (const suffix of ['/', '.html', '?refresh=1']) cases.push([route + suffix, routes[route], 'text/html']);
    }
    cases.push(['/__forms.html','__forms.html','text/html'],
        ['/content/achievements/2019-06-sydney.md','content/achievements/2019-06-sydney.md','text/markdown'],
        ['/images/projects/thailand.jpg','images/projects/thailand.jpg','image/jpeg']);
    for (const url of ['/test','/test/archive','/test/motion','/test/consolidation','/stage9b-missing',
        '/projects/not-a-route','/content/achievements/stage9b-missing.md','/content/collaborations/missing.md',
        '/images/missing.jpg','/timeline/2016.webp','/cv/filip-ondrej-cv.pdf','/_next/static/missing.js']) cases.push([url]);
    const results = [];
    for (const [url, file, mime] of cases) {
        const res = await fetch(base + url);
        const digest = hash(Buffer.from(await res.arrayBuffer()));
        const type = res.headers.get('content-type')?.split(';')[0];
        if (file) {
            assert.equal(res.status, 200, url);
            assert.equal(type, mime, url);
            assert.equal(digest, hash(fs.readFileSync('out/' + file)), url);
        } else missing(res.status, digest);
        results.push({url, status:res.status, type, final:new URL(res.url).pathname, digest});
    }
    return results;
}

async function navigation({open, base}) {
    const history = [];
    for (const route of Object.keys(routes)) {
        const {page} = await open(route);
        const res = await page.reload({waitUntil:'domcontentloaded'});
        assert.equal(res.status(), 200);
        assert.equal(hash(await res.buffer()), hash(fs.readFileSync('out/' + routes[route])));
        await ready(page, route);
        history.push([route,'direct + refresh',await page.title()]);
        await page.close();
    }
    const {page} = await open();
    for (const [route, selector] of [['/projects','main a[href="/projects"]'],
        ['/collaborate','.glass-nav__desktop a[aria-label="COLLABORATE"]'],
        ['/projects','back'], ['/','back'], ['/projects','forward'], ['/collaborate','forward']]) {
        if (selector === 'back') await page.goBack({waitUntil:'domcontentloaded'});
        else if (selector === 'forward') await page.goForward({waitUntil:'domcontentloaded'});
        else {
            console.log('Following', selector);
            await page.waitForSelector(selector + ':not([data-hidden="true"])', {visible:true});
            const link = await target(page, selector);
            await link.evaluate(el => el.scrollIntoView({block:'center'}));
            await page.waitForFunction(selector => {
                const el = document.querySelector(selector);
                const box = el.getBoundingClientRect();
                return el.contains(document.elementFromPoint(box.x + box.width/2, box.y + box.height/2));
            }, {}, selector);
            await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}), link.click()]);
        }
        await ready(page, route);
        history.push([route,selector,await page.title()]);
    }
    for (const field of ['role','intent']) {
        await page.focus('#' + field);
        await page.keyboard.press('End');
        await page.keyboard.press('Enter');
        await page.waitForSelector('#custom-' + field);
    }
    const client = await page.$eval('form[name="collaborate"]', f => ({
        action:f.getAttribute('action'), method:f.method, name:new FormData(f).get('form-name'),
        fields:[...new FormData(f).keys()].sort(), bot:new FormData(f).get('bot-field'),
    }));
    assert.deepEqual(client, {action:'/__forms.html',method:'post',name:'collaborate',bot:'',fields:[...fields,'form-name'].sort()});
    await page.goto(base + client.action);
    const definition = await page.$eval('form[name="collaborate"][data-netlify="true"][hidden]', f => ({
        method:f.method, honeypot:f.getAttribute('netlify-honeypot'), fields:[...new FormData(f).keys()].sort(),
        email:f.elements.email.type,
    }));
    assert.deepEqual(definition,{method:'post',honeypot:'bot-field',fields,email:'email'});
    return {history, client, definition};
}

async function negative({open}) {
    const {page, responses} = await open('/', 1440, 900, 1, '/images/filip-layer-1.webp');
    await assert.rejects(critical(page, responses), /Failed layer .*layer-1/);
    const marks = await page.evaluate(() => window.__loaderPerf);
    await page.$eval(spine, el => el.remove());
    assert(await page.$('svg'));
    await assert.rejects(target(page, spine), /Expected one/);
    await assert.rejects(target(page, '.pm-row'), /Expected one/);
    await page.evaluate(() => { delete window.__loaderPerf.reveal; });
    await assert.rejects(ready(page, '/', 150), {name:'TimeoutError'});
    assert.throws(() => missing(200, home), /genuine 404/);
    assert.throws(() => missing(404, home), /Homepage returned/);
    return {blockedLayerMarks:marks, detected:['blocked layer','unrelated SVG','missing target','reveal timeout','soft 404','404 with homepage body']};
}

await run({http, navigation, negative});
