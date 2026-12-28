import fs from 'node:fs';
import assert from 'node:assert/strict';
import {run,ready,routes,hash,wait} from './browser-checks.mjs';

const baseline = process.argv.includes('--baseline');
const files = [1,2,3,4].map(n=>'/images/filip-layer-'+n+'.webp');
const bytes = file=>fs.readFileSync('out'+file);
const canonical = files.map(file=>files.find(other=>bytes(file).equals(bytes(other))));
const expected = route=>route==='/' ? (baseline?files:canonical) : route==='/projects'?[]:[files[0]];

async function observations(page,route) {
    const result=await page.evaluate(async()=>{
        const images=[...document.querySelectorAll('.hero-art img, #collaborate img[alt="Filip Ondrej"]')];
        const drawn=await Promise.all(images.map(async img=>{
            await img.decode();
            return {path:new URL(img.currentSrc).pathname,w:img.naturalWidth,h:img.naturalHeight};
        }));
        const entries=['navigation','resource'].flatMap(type=>performance.getEntriesByType(type))
            .filter(e=>new URL(e.name).origin===location.origin)
            .map(e=>({path:new URL(e.name).pathname,initiator:e.initiatorType,body:e.encodedBodySize,
                transfer:e.transferSize,start:Math.round(e.startTime),end:Math.round(e.responseEnd)}));
        const layers=entries.filter(e=>e.path.startsWith('/images/filip-layer-'));
        const totals=list=>({entries:list.length,transfer:list.reduce((s,e)=>s+e.transfer,0),
            body:list.reduce((s,e)=>s+e.body,0)});
        return {route:location.pathname,marks:window.__loaderPerf,drawn,layers,art:totals(layers),
            page:totals(entries),fonts:entries.filter(e=>e.path.endsWith('.woff2')),
            unlocked:!document.querySelector('#site-content').inert && !document.documentElement.hasAttribute('data-scroll-locked')
                && getComputedStyle(document.body).overflowY!=='hidden'};
    });
    const {marks,drawn,layers}=result;
    assert.equal(result.route,route);
    assert(result.unlocked && marks['assets-ready'] && !marks.timeout);
    assert(marks.fonts<=marks['assets-ready'] && marks['assets-ready']<=marks.hold && marks.reveal-marks.hold>=119);
    assert.deepEqual(drawn.map(i=>i.path),expected(route));
    assert(drawn.every(i=>i.w && i.h));
    assert.deepEqual(layers.map(i=>i.path).sort(),[...new Set(baseline?files:expected(route))].sort());
    assert.equal(Object.keys(marks).filter(k=>/^img\d+$/.test(k)).length,baseline?4:drawn.length);
    return result;
}

// Observe the HTTP response status separately from decoded resource sizes.
// Cached responses may still report an encoded body in Resource Timing.
async function visits({open,base}) {
    const {page}=await open('/projects');
    const cdp=await page.createCDPSession();
    const urls=new Map(),status=new Map(),wire=new Map();
    cdp.on('Network.requestWillBeSent',e=>urls.set(e.requestId,new URL(e.request.url).pathname));
    cdp.on('Network.responseReceivedExtraInfo',e=>status.set(e.requestId,e.statusCode));
    cdp.on('Network.loadingFinished',e=>wire.set(e.requestId,e.encodedDataLength));
    await cdp.send('Network.enable');
    await page.setCacheEnabled(true);
    async function visit(route,phase) {
        await page.goto('about:blank');
        if(phase==='cold')await cdp.send('Network.clearBrowserCache');
        urls.clear();status.clear();wire.clear();
        const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});
        assert.equal(hash(await response.buffer()),hash(bytes('/'+routes[route])));
        await ready(page,route);
        await wait(650);
        const data=await observations(page,route);
        const http=[...urls].filter(([,path])=>files.includes(path)).map(([id,path])=>
            ({path,status:status.get(id)??null,networkBytes:wire.get(id)??0}));
        if(phase==='cold') {
            assert(data.layers.every(e=>e.transfer>0 && e.body===bytes(e.path).length));
            assert.equal(http.length,data.art.entries);
        }
        console.log(phase,route,data.art.transfer,data.marks.reveal);
        return {phase,...data,http};
    }
    const rows=[];
    for(let i=0;i<3;i++){
        const paths=Object.keys(routes);
        for(const route of [...paths.slice(i),...paths.slice(0,i)]){
            rows.push(await visit(route,'cold'),await visit(route,'warm'));
        }
    }
    await page.close();
    return rows;
}

async function delay({open}) {
    const rows=[];
    for(const route of Object.keys(routes)) {
        for(const file of [files[3],files[0]]) {
            const held=[];
            const {page}=await open(route,1440,900,1,'',{},{
                observeLoading:true,
                hold(path,req){
                    if(path!==file)return false;
                    held.push(req);
                    return true;
                }
            });
            await page.waitForFunction(()=>window.__loaderPerf?.mounted);
            const needed=(baseline?files:expected(route)).includes(file);
            let blocked;
            if(needed){
                await page.waitForFunction(()=>performance.now()-window.__loaderPerf.mounted>=1600);
                assert.equal(held.length,1);
                blocked=await page.evaluate(()=>({locked:document.documentElement.hasAttribute('data-scroll-locked'),
                    inert:document.querySelector('#site-content').inert,progress:document.querySelector('.progress-fill')?.style.width,
                    early:!!window.__loaderPerf.reveal}));
                assert(blocked.locked && blocked.inert && !blocked.early);
                await held[0].continue();
            }
            await ready(page,route);
            await wait(200);
            const result=await observations(page,route);
            if(!needed)assert.equal(held.length,0);
            console.log(route,file,held.length,result.marks.reveal);
            rows.push({file,held:held.length,blocked,...result});
            await page.close();
        }
    }
    return rows;
}

async function controls({open}) {
    const {heroImages}=await import('../src/lib/heroImages.ts');
    const sources=heroImages();
    assert.deepEqual(sources,canonical);
    const distinct=heroImages(url=>Buffer.from(url));
    const changed=heroImages(url=>Buffer.from(url===files[2]?'edited':'same'));
    assert.deepEqual(distinct,files);
    assert.deepEqual(changed,[files[0],files[0],files[2],files[0]]);

    const {page}=await open();
    await wait(750);
    await page.mouse.wheel({deltaY:180});
    await page.waitForFunction(()=>scrollY>60);
    await wait(550);
    const art=await page.evaluate(()=>{
        const frame=document.querySelector('.hero-section').getBoundingClientRect();
        return {ratio:-frame.top/frame.height,shifts:[...document.querySelectorAll('.hero-art img')].map(n=>
            new DOMMatrix(getComputedStyle(n.parentElement).transform).m41)};
    });
    assert.equal(new Set(art.shifts).size,4);
    for(const [i,m] of [0,.4,.9,1.25].entries())assert(Math.abs(art.shifts[i]-art.ratio*120*m)<1);
    await page.close();

    const failures=[];
    for(const route of ['/projects','/collaborate']){
        const aborted=[];
        const {page}=await open(route,390,844,1,'',{},{
            touch:true,
            hold(path,req){
                if(route==='/projects' ? !path.endsWith('.woff2') : path!==files[0])return false;
                aborted.push(path);
                void req.abort();
                return true;
            }
        });
        const state=await page.evaluate(()=>({marks:window.__loaderPerf,inert:document.querySelector('#site-content').inert,
            locked:document.documentElement.hasAttribute('data-scroll-locked'),overflow:getComputedStyle(document.body).overflowY}));
        assert(aborted.length);
        assert(!state.inert && !state.locked && state.overflow!=='hidden');
        assert(state.marks['assets-settled'] && !state.marks['assets-ready'] && !state.marks.timeout);
        assert(state.marks[route==='/projects'?'fonts-failed':'img-failed-1']);
        failures.push({route,aborted,state});
        await page.close();
    }
    return {sources,distinct,changed,art,failures};
}

// A cold home visit followed by real document links on the same origin.
async function navigation({open,base}) {
    const {page}=await open('/projects');
    await page.goto('about:blank');
    const cdp=await page.createCDPSession();
    await page.setCacheEnabled(true);
    await cdp.send('Network.clearBrowserCache');
    const rows=[];
    for(const [route,selector] of [['/',null],['/projects','main .archive-card'],
        ['/collaborate','.glass-nav__desktop a[aria-label="COLLABORATE"]'],['/','a.glass-nav__name']]){
        if(!selector)await page.goto(base+route,{waitUntil:'domcontentloaded'});
        else{
            await page.waitForSelector(selector+':not([data-hidden="true"])',{visible:true});
            await page.$eval(selector,n=>n.scrollIntoView({block:'center'}));
            await page.waitForFunction(sel=>{
                const link=document.querySelector(sel);
                const rect=link.getBoundingClientRect();
                return link.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
            },{},selector);
            await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click(selector)]);
        }
        await ready(page,route);
        await wait(700);
        const row=await observations(page,route);
        if(selector)assert.equal(row.art.transfer,0);
        else assert(row.art.transfer>0);
        rows.push(row);
    }
    return rows;
}
const checks=baseline?{visits,delay}:{visits,delay,controls,navigation};
const names=process.argv.slice(2).map(s=>s.replace(/^--/,'')).filter(n=>n!=='baseline');
for(const name of names)assert(Object.hasOwn(checks,name),'Unknown group '+name);
await run(names.length?Object.fromEntries(names.map(n=>[n,checks[n]])):checks,{userDataDir:process.env.STARTUP_CHECK_PROFILE});
