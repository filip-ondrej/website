import fs from 'node:fs';
import assert from 'node:assert/strict';
import {run,ready,hash,wait} from './browser-checks.mjs';

const baseline=process.argv.includes('--baseline');
const profiles=[[1440,900,1],[768,1024,2],[390,844,3]];
const bytes=url=>fs.readFileSync('out'+url);
const expected=[...fs.readFileSync('src/data/collaborators.ts','utf8').matchAll(/logo: '([^']+)'/g)]
    .map(m=>m[1].replace('/logos/',baseline?'/logos/':'/logos/rail/'));
assert.equal(expected.length,17);

async function geometry(page){
    return page.evaluate(()=>{
        const rail=document.querySelector('.brands-rail');
        const box=rail.getBoundingClientRect();
        const tile=rail.querySelector('.brand').getBoundingClientRect();
        return {top:box.top+scrollY,gap:box.top-innerHeight,width:box.width,height:box.height,
            tile:tile.width,rows:rail.children.length,tip:window.progressTipY,at:Math.round(performance.now())};
    });
}

async function visits({open,base,shot}){
    const results=[];
    for(const [width,height,dpr] of profiles){
        const {page}=await open('/projects',width,height,dpr,'',{}, {touch:width<1000});
        const cdp=await page.createCDPSession();
        const requests=new Map();
        cdp.on('Network.requestWillBeSent',e=>{
            const path=new URL(e.request.url).pathname;
            if(path.startsWith('/logos/'))requests.set(e.requestId,{path,wire:0});
        });
        cdp.on('Network.responseReceivedExtraInfo',e=>{
            if(requests.has(e.requestId))requests.get(e.requestId).status=e.statusCode;
        });
        cdp.on('Network.loadingFinished',e=>{
            if(requests.has(e.requestId))requests.get(e.requestId).wire=e.encodedDataLength;
        });
        await cdp.send('Network.enable');
        await page.setCacheEnabled(true);
        for(const mode of ['cold','warm','jump','slow']){
            await page.goto('about:blank');
            if(mode!=='warm')await cdp.send('Network.clearBrowserCache');
            if(mode==='slow')await cdp.send('Network.emulateNetworkConditionsByRule',{offline:false,
                matchedNetworkConditions:[{urlPattern:base+'/logos/*',latency:120,downloadThroughput:1000000,uploadThroughput:1000000}]});
            requests.clear();
            const response=await page.goto(base+'/',{waitUntil:'domcontentloaded'});
            assert.equal(hash(await response.buffer()),hash(bytes('/index.html')));
            await ready(page,'/');
            await wait(700);
            const initial=await geometry(page);
            assert(initial.gap>1800 && initial.height>0);
            const early=requests.size;
            const marks=await page.evaluate(()=>window.__loaderPerf);
            assert(marks.reveal && !marks.timeout && marks.reveal-marks.hold>=119);
            if(!baseline)assert.equal(early,0);
            const approach=await page.evaluate(async mode=>{
                const rail=document.querySelector('.brands-rail');
                const y=scrollY+rail.getBoundingClientRect().top;
                const start=performance.now();
                const duration=mode==='jump'?0:mode==='slow'?3000:850;
                let gap=Infinity, firstView, ready, count;
                do {
                    const elapsed=performance.now()-start;
                    gap=duration?1600-elapsed*1600/duration:-innerHeight/2;
                    scrollTo(0,y-innerHeight-Math.max(-innerHeight/2,gap));
                    await new Promise(requestAnimationFrame);
                    const rect=rail.getBoundingClientRect();
                    if(rect.top<innerHeight && !firstView){
                        firstView=Math.round(performance.now());
                        const visible=[...rail.querySelectorAll('.brand')].filter(n=>{
                            const b=n.getBoundingClientRect();
                            return b.right>0 && b.left<innerWidth;
                        });
                        count=visible.length;
                        ready=visible.filter(n=>n.querySelector('img')?.naturalWidth).length;
                    }
                }while(gap>-innerHeight/2);
                return {start:Math.round(start),duration,firstView,count,ready};
            },mode);
            assert(approach.count>0);
            await page.waitForFunction(()=>[...document.querySelectorAll('.brands-row')].every(row=>
                row.querySelectorAll('img').length===17 && [...row.querySelectorAll('img')].every(i=>i.naturalWidth)));
            const data=await page.evaluate(async()=>{
                const rail=document.querySelector('.brands-rail');
                const imgs=[...rail.querySelectorAll('img')];
                await Promise.all(imgs.map(i=>i.decode()));
                const paths=imgs.map(i=>new URL(i.currentSrc).pathname);
                const valid=imgs.every(i=>i.naturalWidth===600 && i.naturalHeight===500 &&
                    getComputedStyle(i).objectFit==='contain' && i.offsetWidth===i.parentElement.offsetWidth);
                const entries=performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname.startsWith('/logos/'))
                    .map(e=>({url:new URL(e.name).pathname,start:Math.round(e.startTime),end:Math.round(e.responseEnd),
                        transfer:e.transferSize,body:e.encodedBodySize}));
                return {valid,paths:[...new Set(paths)],decoded:imgs.length,entries};
            });
            const final=await geometry(page);
            assert(data.valid);
            assert.deepEqual(data.paths,expected);
            assert.deepEqual(data.entries.map(e=>e.url).sort(),[...expected].sort());
            assert.deepEqual([...requests.values()].map(e=>e.path).sort(),[...expected].sort());
            if(mode!=='warm')assert(data.entries.every(e=>e.body===bytes(e.url).length && e.transfer>0));
            for(const key of ['top','tile','width','height','rows'])assert.equal(initial[key],final[key],key);
            assert(final.tip>initial.tip && final.gap<0);
            const row={width,height,dpr,mode,early,marks,initial,approach,final,...data,http:[...requests.values()],
                start:Math.min(...data.entries.map(e=>e.start)),end:Math.max(...data.entries.map(e=>e.end)),
                wire:[...requests.values()].reduce((s,e)=>s+e.wire,0),
                body:data.entries.reduce((s,e)=>s+e.body,0),transfer:data.entries.reduce((s,e)=>s+e.transfer,0)};
            console.log(width,mode,early,row.wire,row.start,row.end,approach,initial.gap);
            if(mode==='slow')assert(row.end-row.start>1500,'Throttle ineffective');
            if(!baseline)assert(row.start>=approach.start-1);
            if(mode==='cold'){
                await wait(300);
                await shot(page,String(width),{x:0,y:Math.floor(final.top)-70,width,height:Math.ceil(final.height)+140});
            }
            results.push(row);
        }
        await page.close();
    }
    return results;
}

await run({visits},{userDataDir:process.env.LOGO_CHECK_PROFILE});
