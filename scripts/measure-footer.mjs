import fs from 'node:fs';
import assert from 'node:assert/strict';
import {run,wait,hash,routes} from './browser-checks.mjs';

const baseline=process.argv.includes('--baseline');
const footer='.contact-footer';
const photo='/timeline/2018.webp';
const years=Array.from({length:10},(_,i)=>2016+i);
const records=[...fs.readFileSync('src/components/09_ContactFooter.tsx','utf8')
    .matchAll(/year: '(\d+)', age: '([^']+)', caption: '([^']+)', src: '([^']+)'/g)];
assert.deepEqual(records.map(r=>+r[1]),years);
assert.deepEqual(records.map(r=>r[4]),years.map(y=>'/timeline/'+y+'.webp'));

async function state(page,year){
    const data=await page.$eval(footer,f=>{
        const el=s=>f.querySelector(s);
        const slide=el('.slide.active'),img=slide.querySelector('img');
        const box=n=>{
            const r=n.getBoundingClientRect();
            return [r.left,r.top+scrollY,r.width,r.height];
        };
        const keys=['footer-start-left','footer-end-left'];
        return {
            labels:['.info .year','.info .age','.info .caption'].map(s=>el(s).textContent),
            selected:[...f.querySelectorAll('.dot.active')].map(n=>+n.textContent),
            years:[...f.querySelectorAll('.dot')].map(n=>+n.textContent),
            active:img && [new URL(img.src).pathname,img.naturalWidth,img.naturalHeight],
            broken:[...f.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).length,
            visible:[...f.querySelectorAll('.slide')].filter(n=>n.querySelector('img') && +getComputedStyle(n).opacity>0)
                .map(n=>n.querySelector('img').alt),
            opacity:getComputedStyle(slide).opacity,fade:getComputedStyle(slide).transitionDuration,
            ease:getComputedStyle(slide).transitionTimingFunction,manual:el('.gallery').dataset.manual,
            layout:{footer:box(f),frame:box(el('.gallery-container')),contact:box(el('.contact')),strip:box(el('.timeline')),
                anchors:keys.map(k=>window.lineAnchors[k])},
            at:Math.round(performance.now()),scrollY,tip:window.progressTipY
        };
    });
    assert.deepEqual(data.labels,records[year-2016].slice(1,4));
    assert.deepEqual(data.selected,[year]);
    assert.deepEqual(data.years,years);
    const {footer:[,top,,h],frame:[x,,w,fh],anchors:[a,b]}=data.layout;
    assert(Math.abs(a.y-top)<1 && Math.abs(b.y-top-h)<1 && Math.abs(a.x-x)<1 && a.x===b.x);
    assert(Math.abs(w*9/16-fh)<1);
    return data;
}

async function select(page,year){
    const buttons=await page.$$(footer+' .dot');
    assert.equal(buttons.length,10);
    await buttons[year-2016].click();
    await page.waitForFunction(y=>+document.querySelector('.contact-footer .info .year').textContent===y,{},year);
}

async function visits({open,shot}){
    const rows=[];
    for(const [width,height] of [[1440,900],[768,1024],[390,844]])for(const route of Object.keys(routes)){
        const net=new Map();
        const {page,responses}=await open(route,width,height,1,'',{},{
            touch:width<1000,
            async prepare(p){
                const cdp=await p.createCDPSession();
                await cdp.send('Network.enable');
                cdp.on('Network.requestWillBeSent',e=>{
                    const url=new URL(e.request.url).pathname;
                    if(url.startsWith('/timeline/'))net.set(e.requestId,{url,initiator:e.initiator.type});
                });
                cdp.on('Network.responseReceived',e=>{
                    const r=net.get(e.requestId);
                    if(r)Object.assign(r,{status:e.response.status,type:e.response.mimeType});
                });
                cdp.on('Network.loadingFinished',e=>{
                    const r=net.get(e.requestId);
                    if(r)r.wire=e.encodedDataLength;
                });
            }
        });
        const sample=async()=>({
            requests:net.size,
            wire:[...net.values()].reduce((s,e)=>s+(e.wire||0),0),
            ...await page.evaluate(()=> {
                const entries=performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname.startsWith('/timeline/'));
                return {time:Math.round(performance.now()),transfer:entries.reduce((s,e)=>s+e.transferSize,0),
                    body:entries.reduce((s,e)=>s+e.encodedBodySize,0)};
            })
        });
        await wait(850);
        const initial=await state(page,2016);
        const start=await sample();
        if(!baseline)assert.equal(start.requests,0);
        await page.$eval(footer,n=>n.scrollIntoView({block:'end'}));
        await page.hover(footer+' .gallery-container');
        await wait(550);
        const entry=await state(page,2016);
        assert(entry.tip>initial.tip && entry.scrollY>0);
        const atFooter=await sample();
        if(!baseline)assert.equal(atFooter.requests,0);
        const capture=async year=>{
            if(route==='/'){
                const [x,y,w,h]=entry.layout.footer;
                await shot(page,width+'-'+year,{x,y:Math.ceil(y),width:w,height:Math.floor(h)-1});
            }
        };
        await capture(2016);
        await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
        await select(page,2019);
        await wait(100);
        const missing=await state(page,2019);
        if(baseline)assert.equal(missing.active[1],0);
        else assert.equal(missing.active,null);
        const unavailable=await sample();
        await select(page,2018);
        await page.waitForFunction(()=>document.querySelector('.contact-footer .slide.active img')?.naturalWidth>0);
        await page.$eval(footer+' .slide.active img',i=>i.decode());
        await wait(180);
        const valid=await state(page,2018);
        assert.equal(valid.active[0],photo);
        assert.equal(valid.opacity,'1');
        assert.equal(hash(await responses.get(photo).buffer()),hash(fs.readFileSync('out'+photo)));
        const selected=await sample();
        await capture(2018);
        const cycle=[];
        for(const year of [...years.filter(n=>n!==2018),2018]){
            await select(page,year);
            const s=await state(page,year);
            assert.equal(s.fade,'0s');
            if(!baseline){
                assert.equal(s.broken,0);
                assert.deepEqual(s.visible,year===2018?['Robotics 2018']:[]);
            }
            cycle.push({year,active:s.active,broken:s.broken});
        }
        const end=await sample();
        for(const s of [missing,valid,await state(page,2018)])assert.deepEqual(s.layout,entry.layout);
        const http=[...net.values()];
        const timing=await page.evaluate(()=>performance.getEntriesByType('resource')
            .filter(e=>new URL(e.name).pathname.startsWith('/timeline/')).map(e=>({
                url:new URL(e.name).pathname,body:e.encodedBodySize,transfer:e.transferSize,
                start:Math.round(e.startTime),end:Math.round(e.responseEnd)})));
        assert(http.every(r=>r.status===(r.url===photo?200:404)));
        assert.deepEqual([...new Set(http.map(r=>r.url))].sort(),baseline?records.map(r=>r[4]):[photo]);
        if(!baseline)assert.equal(end.requests,1);
        console.log(route,width,start,atFooter,end);
        rows.push({route,width,height,start,atFooter,unavailable,selected,end,http,timing,initial,entry,missing,valid,cycle});
        await page.close();
    }
    return rows;
}

await run({visits},{userDataDir:process.env.FOOTER_CHECK_PROFILE});
