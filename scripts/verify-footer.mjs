import assert from 'node:assert/strict';
import { run, wait } from './browser-checks.mjs';

const photo = '/timeline/2018.webp';
const gallery = '.contact-footer .gallery-container';
const active = gallery + ' .slide.active';
const dots = '.contact-footer .dot';
const move = async page => {
    await page.$eval(gallery, n => n.scrollIntoView({block: 'center'}));
    await page.hover(gallery);
    await wait(250);
};
const motion = (page, reduce) => page.emulateMediaFeatures([
    {name:'prefers-reduced-motion',value:reduce ? 'reduce' : 'no-preference'}
]);
async function choose(page, year) {
    const controls = await page.$$(dots);
    assert.equal(controls.length, 10);
    await controls[year - 2016].click();
    await selected(page, year);
}
async function selected(page, year) {
    await page.waitForFunction(y =>
        document.querySelector('.contact-footer .info .year')?.textContent === String(y) &&
        +document.querySelector('.contact-footer .dot.active')?.textContent === y, {}, year);
}
async function ready(page) {
    await page.waitForFunction(() => {
        const slide = document.querySelector('.contact-footer .slide.active');
        return slide.dataset.ready === 'true' && slide.querySelector('img')?.naturalWidth &&
            getComputedStyle(slide).opacity === '1';
    });
    await page.$eval(active + ' img', img => img.decode());
}
async function snapshot(page) {
    return page.$eval('.contact-footer', f => {
        const s = f.querySelector('.slide.active');
        const img = s.querySelector('img');
        const css = getComputedStyle(s);
        const box = f.querySelector('.gallery-container').getBoundingClientRect();
        return {
            year:+f.querySelector('.info .year').textContent,
            caption:f.querySelector('.info .caption').textContent,
            status:s.dataset.ready, opacity:css.opacity, ease:css.transitionTimingFunction,
            fade:css.transitionDuration, manual:f.querySelector('.gallery').dataset.manual,
            visible:[...f.querySelectorAll('.slide')].filter(el => +getComputedStyle(el).opacity > 0)
                .map(el => el.querySelector('img')?.alt),
            dimensions:img && [img.naturalWidth,img.naturalHeight], images:f.querySelectorAll('img').length,
            frame:[box.left,box.top + scrollY,box.width,box.height],
            anchors:['footer-start-left','footer-end-left'].map(k=>window.lineAnchors[k]),
            time:Math.round(performance.now())
        };
    });
}
function blank(s) {
    assert.equal(s.status,'false');
    assert.equal(s.opacity,'0');
    assert.equal(s.dimensions,null);
    assert.deepEqual(s.visible,[]);
}
function same(a,b) {
    assert.deepEqual(a.frame,b.frame);
    assert.deepEqual(a.anchors,b.anchors);
}

async function failures({open,shot}) {
    const rows=[];
    for(const mode of ['404','html','corrupt','offline']){
        let requests=0;
        const {page}=await open('/', mode==='offline'?390:1440,900,1,'',{}, {
            hold(url,req) {
                if(url!==photo || ++requests!==1)return false;
                if(mode==='offline')void req.abort('internetdisconnected');
                else void req.respond({status:mode==='404'?404:200,contentType:mode==='corrupt'?'image/webp':'text/html',
                    body:mode==='corrupt'?'invalid webp':'<!DOCTYPE html><title>Unavailable</title>'});
                return true;
            }
        });
        await motion(page,true);
        await move(page);
        const before=await snapshot(page);
        assert.equal(requests,0);
        await choose(page,2018);
        await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/timeline/2018.webp'))
            && !document.querySelector('.contact-footer .slide.active img'));
        await wait(150);
        const failed=await snapshot(page);
        blank(failed);
        same(before,failed);
        assert.equal(failed.year,2018);
        assert.equal(failed.caption,'TEAM LEADER');
        assert.equal(requests,1);
        if(mode==='404')await shot(page,'missing');
        // Retry the very same selected control by keyboard.
        await page.keyboard.press('Enter');
        await ready(page);
        const retry=await snapshot(page);
        assert.equal(requests,2);
        assert.deepEqual(retry.visible,['Robotics 2018']);
        same(before,retry);
        rows.push({mode,before,failed,retry,requests});
        await page.close();
    }
    return rows;
}

async function delayed({open}) {
    let held, requests=0;
    const {page}=await open('/',1440,900,1,'',{}, {
        hold(url,req){
            if(url!==photo || ++requests!==1)return false;
            held=req;
            return true;
        }
    });
    await motion(page,true);
    // Select without scrolling or focusing the element first.
    await page.$$eval(dots,nodes=>nodes[2].click());
    await selected(page,2018);
    await wait(400);
    const far=await snapshot(page);
    assert.equal(requests,0);
    blank(far);
    await move(page);
    assert(held);
    const pending=await snapshot(page);
    assert.equal(pending.images,1);
    assert.equal(pending.opacity,'0');
    await choose(page,2025);
    await held.continue();
    await wait(500);
    const late=await snapshot(page);
    assert.equal(late.year,2025);
    blank(late);
    await choose(page,2018);
    await ready(page);
    const recovered=await snapshot(page);
    assert.deepEqual(recovered.visible,['Robotics 2018']);
    // The browser can reuse the late response from the document image
    // cache or re-request it if the cancelled element lost its resource.
    assert(requests===1 || requests===2);
    const atRecovery=requests;
    assert.deepEqual(recovered.dimensions,[1600,900]);
    for(const year of [2024,2018,2020,2025,2018,2017,2018]){
        await choose(page,year);
        const current=await snapshot(page);
        assert.deepEqual(current.visible,year===2018?['Robotics 2018']:[]);
        same(recovered,current);
    }
    assert.equal(requests,atRecovery);
    return {far,pending,late,recovered,requests};
}

async function schedule({open}){
    const requests=[];
    const {page}=await open('/',1440,900,1,'',{}, {
        hold(url){
            if(url.startsWith('/timeline/')) requests.push(url);
            return false;
        }
    });
    await move(page);
    await wait(4200);
    const hovered=await snapshot(page);
    assert.equal(hovered.year,2016);
    assert.equal(requests.length,0);
    await page.mouse.move(5,5);
    const start=await snapshot(page);
    await selected(page,2017);
    const missing=await snapshot(page);
    blank(missing);
    assert.equal(requests.length,0);
    await selected(page,2018);
    const autoStart=await snapshot(page);
    await wait(340);
    const autoMid=await snapshot(page);
    await ready(page);
    const autoEnd=await snapshot(page);
    assert.equal(autoMid.manual,'false');
    assert.equal(autoMid.ease,'ease');
    assert.equal(autoMid.fade,'0.8s');
    assert(+autoMid.opacity>0 && +autoMid.opacity<1);
    assert.deepEqual(autoEnd.visible,['Robotics 2018']);
    await selected(page,2019);
    const next=await snapshot(page);
    await wait(950);
    const out=await snapshot(page);
    blank(out);
    await choose(page,2018);
    await wait(180);
    const manual=await snapshot(page);
    assert.equal(manual.manual,'true');
    assert.equal(manual.fade,'0.8s');
    assert.match(manual.ease,/cubic-bezier\(0\.16, 1, 0\.3, 1\)/);
    assert(+manual.opacity>0 && +manual.opacity<1);
    await ready(page);
    await page.evaluate(()=>scrollTo(0,0));
    await wait(4400);
    const away=await snapshot(page);
    assert.equal(away.year,2018);
    await motion(page,true);
    await page.$eval(gallery,n=>n.scrollIntoView({block:'center'}));
    await choose(page,2022);
    await wait(4200);
    const reduced=await snapshot(page);
    blank(reduced);
    assert.equal(reduced.fade,'0s');
    assert.equal(reduced.year,2022);
    for(const s of [missing,autoEnd,next,out,manual,away,reduced]) same(hovered,s);
    assert.deepEqual(requests,[photo]);
    const intervals=[missing.time-start.time,autoStart.time-missing.time,next.time-autoStart.time];
    assert(intervals.every(ms=>ms>=3800 && ms<4600));
    return {requests,hovered,intervals,missing,autoStart,autoMid,autoEnd,next,out,manual,away,reduced};
}

const cases={failures,delayed,schedule};
const names=process.argv.slice(2).map(n=>n.replace(/^--/,''));
for(const name of names) assert(Object.hasOwn(cases,name),name);
await run(names.length?Object.fromEntries(names.map(n=>[n,cases[n]])):cases,
    {userDataDir:process.env.FOOTER_CHECK_PROFILE});
