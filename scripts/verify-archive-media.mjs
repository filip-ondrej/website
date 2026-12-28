import assert from 'node:assert/strict';
import sharp from 'sharp';
import {run, wait} from './browser-checks.mjs';

const baseline = false;
const profiles = [[1440,900,1], [768,1024,2], [390,844,3], [1920,1080,2], [3440,1440,1]];
const cards = 'main .proj-card';
const archive = /^\/images\/(projects\/|achievements\/sydney-2019\/hero-podium)/;
const preview = '/images/projects/archive/previews/';

async function snapshot(page) {
    return page.$$eval(cards, items => items.map(card => {
        const frame = card.querySelector('.visual-container');
        const img = frame.querySelector('img.active');
        const rect = el => {
            const {x,y,width,height} = el.getBoundingClientRect();
            return [x,y+scrollY,width,height];
        };
        return {
            title: card.ariaLabel, size: card.dataset.size, card: rect(card), frame: rect(frame),
            position: getComputedStyle(img).objectPosition, fit: getComputedStyle(img).objectFit,
            motion: getComputedStyle(img).transitionDuration, controls: card.querySelectorAll('.dot-indicator').length,
            images: [...frame.querySelectorAll('img')].map(n => ({
                active:n === img, src:n.currentSrc && new URL(n.currentSrc).pathname, decoded: n.naturalWidth > 0
            }))
        };
    }));
}

async function cold({open,shot}) {
    const rows = [];
    for (const [width,height,dpr] of profiles) {
        const {page,responses} = await open('/projects',width,height,dpr, '', {}, {touch:width<1000});
        await wait(1600);
        await page.evaluate(async () => {
            for (const i of document.querySelectorAll('main .proj-card img.active')) {
                if (i.getBoundingClientRect().top < innerHeight) await i.decode();
            }
        });
        const layout = await snapshot(page);
        assert.equal(layout.length,17);
        assert(layout.every(c => c.fit === 'cover' && c.images.filter(i=>i.active).length === 1));
        const entries = await page.evaluate(() => ['navigation','resource'].flatMap(kind =>
            performance.getEntriesByType(kind).filter(e => new URL(e.name).origin === location.origin)
                .map(e => ({path:new URL(e.name).pathname, body:e.encodedBodySize, transfer:e.transferSize,
                    start:Math.round(e.startTime), end:Math.round(e.responseEnd)}))));
        const media = entries.filter(e=>archive.test(e.path));
        assert(media.length >= 2);
        for (const e of media) {
            const res = responses.get(e.path);
            assert.equal(res?.status(),200,e.path);
            assert.match(res.headers()['content-type'],/^image\//);
            const bytes = await res.buffer();
            const meta = await sharp(bytes).metadata();
            e.pixels = [meta.width,meta.height];
            assert.equal(e.body,bytes.length);
            assert(e.transfer>0);
        }
        const visible = layout.filter(c => c.frame[1] < height);
        assert(visible.length && visible.every(c=>c.images.find(n=>n.active).decoded));
        if (baseline) {
            assert(layout.some(c=>c.images.length>1));
            assert(media.some(m=>m.path.endsWith('hero-podium.jpg')));
        } else {
            assert(layout.every(c=>c.images.length===1));
            assert(media.every(m=>m.path.startsWith(preview) && !m.path.includes('hero-podium')));
        }
        const totals = list => ({count:list.length,transfer:list.reduce((s,e)=>s+e.transfer,0),
            body:list.reduce((s,e)=>s+e.body,0)});
        const row = {width,height,dpr,visible:visible.length,all:totals(entries),archive:totals(media),
            layout,entries};
        console.log(width, row.all, row.archive);
        rows.push(row);
        if ([390,768,1440].includes(width)) await shot(page,'initial-'+width);
        await page.close();
    }
    return rows;
}

// Test the card against its untouched original URL, also used by the story.
const sydney = cards + '[aria-label^="RoboCup Sydney"]';
const podium = '/images/achievements/sydney-2019/hero-podium.jpg';
async function active(page,card,index) {
    await page.waitForFunction((sel,n)=>{
        const el = document.querySelector(sel);
        const img = el.querySelector('img.active');
        return el.querySelectorAll('.dot-indicator')[n]?.ariaPressed === 'true' &&
            img.naturalWidth && getComputedStyle(img).opacity === '1';
    },{},card,index);
    return page.$eval(card, el=>{
        const img = el.querySelector('img.active');
        return {url:new URL(img.currentSrc).pathname,original:new URL(img.src).pathname,
            position:getComputedStyle(img).objectPosition, opacity:getComputedStyle(img).opacity};
    });
}

async function interaction({open}) {
    const results=[];
    for (const [width,height,dpr] of profiles.slice(0,3)) {
        console.log('Starting interaction',width);
        const {page,responses}=await open('/projects',width,height,dpr,'',{}, {touch:width<1000});
        await wait(850);
        await page.$eval(sydney,card=>{
            window.openerButton = card.querySelector('.image-clickable-area');
            window.fades=[];
            card.addEventListener('transitionend',e=>{
                if(e.target.tagName==='IMG' && e.propertyName==='opacity') window.fades.push(e.elapsedTime);
            });
        });
        const next = sydney+' .nav-next';
        if (width===390) await page.tap(next);
        else if (width===768) {
            await page.focus(next);
            await page.keyboard.press('Enter');
        } else {
            await page.hover(next);
            await page.waitForFunction(sel=>document.querySelector(sel+' img:not(.active)')?.naturalWidth,{},sydney);
            assert.equal((await active(page,sydney,0)).original,'/images/projects/sydney.jpg');
            await page.click(next);
        }
        const chosen=await active(page,sydney,1);
        assert.equal(chosen.original,podium);
        assert.equal(chosen.position,'50% 40%');
        assert(chosen.url.startsWith(preview+'hero-podium-'));
        assert(!responses.has(podium));
        await page.waitForFunction(()=>window.fades.length>=2,{timeout:2200});
        const fades=await page.evaluate(()=>window.fades);
        assert.deepEqual(fades,[0.45,0.45]);
        await page.focus(sydney+' .image-clickable-area');
        const y=await page.evaluate(()=>scrollY);
        await page.keyboard.press('Enter');
        await page.waitForSelector('.r-modal-shell');
        await page.waitForFunction(src=>{
            const im=document.querySelector('.modal-hero .gallery-image.active');
            return im?.naturalWidth && new URL(im.src).pathname===src;
        },{},podium);
        await wait(500);
        await page.focus('.modal-hero .gallery-photo-open');
        await page.keyboard.press('Enter');
        await page.waitForSelector('.viewer-photo img');
        const photo=await page.$eval('.viewer-photo img',n=>[new URL(n.currentSrc).pathname,n.naturalWidth,n.naturalHeight]);
        assert.deepEqual(photo,[podium,4000,3000]);
        await page.keyboard.press('=');
        await page.waitForSelector('.viewer-photo.is-zoomed');
        await page.keyboard.press('Escape');
        await page.waitForSelector('.photo-viewer',{hidden:true});
        assert(await page.$('.r-modal-shell'));
        await page.keyboard.press('Escape');
        await page.waitForSelector('.r-modal-shell',{hidden:true});
        await wait(150);
        assert(await page.evaluate(start=>document.activeElement===window.openerButton && scrollY===start,y));
        await page.focus(next);
        await page.keyboard.press('Space');
        await active(page,sydney,0);
        await page.click(sydney+' .nav-prev');
        await active(page,sydney,1);
        await page.click(sydney+' .dot-indicator');
        await active(page,sydney,0);
        const coverage=[];
        for(const card of await page.$$(cards)){
            await card.evaluate(el=>el.scrollIntoView({block:'center'}));
            const dots=await card.$$('.dot-indicator');
            const slides=[];
            for(let n=0;n<Math.max(1,dots.length);n++){
                if(dots.length)await dots[n].evaluate(el=>el.click());
                await page.waitForFunction((el,n)=>{
                    const img=el.querySelector('img.active');
                    return (!el.querySelector('.dot-indicator') || el.querySelectorAll('.dot-indicator')[n]?.ariaPressed==='true')
                        && img.naturalWidth && getComputedStyle(img).opacity==='1';
                },{},card,n);
                const slide=await card.$eval('img.active',async im=>{
                    await im.decode();
                    return [new URL(im.src).pathname,new URL(im.currentSrc).pathname,getComputedStyle(im).objectPosition];
                });
                assert(slide[1].startsWith(preview),slide[1]);
                const res=responses.get(slide[1]);
                assert.equal(res?.status(),200);
                assert.match(res.headers()['content-type'],/^image\/webp/);
                slides.push(slide);
            }
            assert.equal(new Set(slides.map(s=>s[0])).size,slides.length);
            coverage.push(slides);
        }
        assert.equal(coverage.length,17);
        assert.equal(coverage.flat().length,23);
        results.push({width,chosen,fades,photo,zoom:true,focusAndScrollRestored:true,coverage});
        console.log('All slides and original zoom',width);
        await page.close();
    }
    return results;
}

async function controls({open}) {
    const result=[];
    for(const mode of ['held','broken']){
        const requests=[];
        const {page}=await open('/projects',1440,900,1,'',{},{
            hold:(path,req)=>{
                if(!path.startsWith(preview+'hero-podium-'))return false;
                requests.push(req);
                return true;
            }
        });
        await wait(750);
        assert.equal(requests.length,0);
        const next=sydney+' .nav-next';
        await page.focus(next);
        for(let n=0;!requests.length && n<100;n++)await wait(25);
        assert.equal(requests.length,1);
        await page.keyboard.press('Enter');
        await wait(550);
        const previous=await active(page,sydney,0);
        if(mode==='held'){
            await page.keyboard.press('Enter');
            await requests[0].continue();
            await page.waitForFunction(sel=>document.querySelector(sel+' img:not(.active)')?.naturalWidth,{},sydney);
            await wait(550);
            assert.deepEqual(await active(page,sydney,0),previous);
            await page.keyboard.press('Enter');
        }else await requests[0].abort();
        const chosen=await active(page,sydney,1);
        assert.equal(chosen.original,podium);
        if(mode==='held')assert(chosen.url.startsWith(preview));
        else assert.equal(chosen.url,podium);
        result.push({mode,previous,chosen,requests:requests.length});
        await page.close();
    }
    return result;
}

async function hydration({open}) {
    const held=[];
    let delay=true;
    const {page}=await open('/projects',1440,900,1,'',{},{
        observeLoading:true,
        hold:(path,req)=>{
            if(!delay||!path.endsWith('.js'))return false;
            held.push(req);
            return true;
        }
    });
    await page.waitForFunction(sel=>document.querySelector(sel+' img.active')?.naturalWidth,{},sydney);
    assert(held.length>0);
    delay=false;
    await Promise.all(held.map(r=>r.continue()));
    await page.waitForFunction(()=>Number.isFinite(window.__loaderPerf?.reveal));
    await wait(800);
    const next=sydney+' .nav-next';
    await page.focus(next);
    await page.keyboard.press('Enter');
    await active(page,sydney,1);
    await page.keyboard.press('Space');
    await wait(850);
    const state=await page.$eval(sydney,el=>[...el.querySelectorAll('img')].map(i=>
        ({src:new URL(i.currentSrc).pathname,decoded:i.naturalWidth>0,active:i.classList.contains('active')})));
    console.log('Image before hydration',held.length,state);
    assert(state[0].active && !state[1].active);
    return {deferredScripts:held.length,state};
}

const checks = {cold,interaction,controls,hydration};
const groups = process.argv.slice(2).map(s=>s.replace(/^--/,''));
for(const name of groups)assert(Object.hasOwn(checks,name),'Unknown check '+name);
await run(baseline ? {cold} : groups.length ? Object.fromEntries(groups.map(n=>[n,checks[n]])) : checks, {userDataDir:process.env.ARCHIVE_CHECK_PROFILE});
