import {audit} from './portfolio-paths.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import puppeteer from 'puppeteer-core';

const require = createRequire(import.meta.url);
const serve = createRequire(require.resolve('serve/package.json'))('serve-handler');
export const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export const routes = {'/': 'index.html', '/projects': 'projects.html', '/collaborate': 'collaborate.html'};
export const spine = 'svg.absolute:has(> defs > linearGradient[id^="portal-fade-active-"]):has(> path[vector-effect="non-scaling-stroke"])';
export const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function target(page, selector) {
    const matches = await page.$$(selector);
    assert.equal(matches.length, 1, 'Expected one ' + selector);
    const el = matches[0];
    assert(await el.isVisible(), 'Invisible ' + selector);
    return el;
}

export async function ready(page, route, timeout = 15000) {
    assert.equal(new URL(page.url()).pathname, route);
    await page.waitForFunction(() => Number.isFinite(window.__loaderPerf?.reveal) &&
        !!window.lineAnchors?.['footer-end-left'] && Number.isFinite(window.progressTipY), {timeout});
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await target(page, 'header.glass-nav nav[aria-label="Primary navigation"]');
    await target(page, {'/': '.hero-section', '/projects': 'main h1', '/collaborate': 'form[name="collaborate"]'}[route]);
    if (route === '/') await target(page, spine);
}

export async function decode(page, selector) {
    return page.$eval(selector, async img => {
        await img.decode();
        if (!img.naturalWidth || !img.naturalHeight) throw Error('Undecodable ' + img.src);
        return [img.currentSrc, img.naturalWidth, img.naturalHeight];
    });
}

export async function critical(page, responses) {
    // Verify each drawing slot against its own source bytes, even when
    // several images use one request. A missing slot must fail the check.
    const images = await page.$$('.hero-art img');
    assert.equal(images.length, 4, 'Expected four hero layers');
    const layers = [];
    for (const [i, image] of images.entries()) {
        const url = await image.evaluate(img => new URL(img.currentSrc || img.src).pathname);
        const response = responses.get(url);
        assert(response?.status() === 200 && /^image\/webp\b/i.test(response.headers()['content-type']), 'Failed layer ' + url);
        const dimensions = await image.evaluate(async img => {
            await img.decode();
            if (!img.naturalWidth || !img.naturalHeight) throw Error('Undecodable ' + img.src);
            return [img.naturalWidth, img.naturalHeight];
        });
        const source = 'out/images/filip-layer-' + (i + 1) + '.webp';
        assert.equal(hash(await response.buffer()), hash(fs.readFileSync(source)), 'Different layer ' + source);
        layers.push(dimensions);
    }
    return layers;
}

export async function run(checks, {visibleScrollbars = false, userDataDir} = {}) {
    execFileSync(process.execPath, ['scripts/static-export.mjs', 'verify'], {stdio: 'inherit'});
    const config = require('./preview.json');
    const server = createServer((req, res) => serve(req, res, {public: 'out', ...config}));
    const outputRoot = path.resolve(process.env.CHECK_OUTPUT || path.join(audit, 'checks'));
    fs.mkdirSync(outputRoot, {recursive: true});
    const dir = fs.mkdtempSync(path.join(outputRoot, 'run-'));
    const supplied = process.argv[2]?.startsWith('--') ? process.env.CHECK_URL : process.argv[2] || process.env.CHECK_URL;
    let browser;
    try {
        if (!supplied) {
            server.listen(0, '127.0.0.1');
            await once(server, 'listening');
        }
        const base = supplied ? new URL(supplied).origin : 'http://127.0.0.1:' + server.address().port;
        assert(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), 'Use a local static export');
        const executablePath = process.env.BROWSER_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
        browser = await puppeteer.launch({executablePath, userDataDir, headless: true, args: ['--no-first-run'],
            ignoreDefaultArgs:visibleScrollbars ? ['--hide-scrollbars'] : []});
        const report = {buildId: fs.readFileSync('.next/BUILD_ID','utf8').trim(), base, browser: await browser.version(), checks: {}};
        console.log('Evidence', dir);
        for (const [name, check] of Object.entries(checks)) {
            const pages = [], errors = [], shots = [];
            async function open(route = '/', width = 1440, height = 900, deviceScaleFactor = 1, block = '', replacements = {}, startup) {
                const page = await browser.newPage();
                pages.push(page);
                const responses = new Map();
                page.on('pageerror', error => errors.push(error.message));
                page.setDefaultTimeout(12000);
                await page.setViewport({width, height, deviceScaleFactor, isMobile:!!startup?.touch, hasTouch:!!startup?.touch});
                await startup?.prepare?.(page);
                await page.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'no-preference'}]);
                await page.setCacheEnabled(false);
                await page.setRequestInterception(true);
                page.on('request', req => {
                    const url = new URL(req.url());
                    if (url.origin === base && Object.hasOwn(replacements, url.pathname)) {
                        return req.respond(replacements[url.pathname]);
                    }
                    // Exact URL fixtures may hold a GET or synthesize a local response.
                    // All other external requests remain blocked.
                    const fixture = startup?.fixtures?.get(req.url());
                    if (req.method() === 'GET' && fixture) return fixture(req);
                    // Only the local form test can hold this request for a
                    // synthetic response or network interruption.
                    if (req.method() === 'POST' && req.url() === base + '/__forms.html' && startup?.proposal) {
                        startup.proposal(req);
                        return;
                    }
                    if (req.method() === 'POST') errors.push('Unexpected POST');
                    if (req.method() === 'POST' || url.pathname === block ||
                        (url.protocol.startsWith('http') && url.origin !== base)) return req.abort();
                    if (url.origin === base && startup?.hold?.(url.pathname, req)) return;
                    return req.continue();
                });
                page.on('response', res => responses.set(new URL(res.url()).pathname, res));
                const res = await page.goto(base + route, {waitUntil:'domcontentloaded'});
                assert.equal(res.status(), 200);
                assert.match(res.headers()['content-type'], /^text\/html/);
                assert.equal(hash(await res.buffer()), hash(fs.readFileSync('out/' + routes[route])), 'Wrong export ' + route);
                if (!startup?.observeLoading) await ready(page, route);
                return {page, responses};
            }
            async function shot(page, label, clip) {
                const file = name + '-' + label + '.png';
                const bytes = await page.screenshot({path:path.join(dir,file), clip, captureBeyondViewport:false});
                assert(bytes.length > 500 && !shots.includes(file), 'Empty or repeated capture ' + file);
                shots.push(file);
            }
            console.log('Checking', name);
            const result = await check({base, open, shot});
            for (const page of pages) if (!page.isClosed()) await page.close();
            assert.deepEqual(errors, []);
            report.checks[name] = {result, shots};
            fs.writeFileSync(path.join(dir,'results.json'), JSON.stringify(report, null, 2) + '\n');
        }
        console.log('Completed', Object.keys(report.checks));
    } finally {
        if (server.listening) { server.close(); server.closeAllConnections(); }
        await browser?.close();
    }
}
