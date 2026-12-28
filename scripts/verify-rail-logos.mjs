import assert from 'node:assert/strict';
import fs from 'node:fs';
import {run,wait} from './browser-checks.mjs';

const sources=JSON.parse(fs.readFileSync('src/data/railLogos.json'));
const urls=Object.values(sources);
assert.equal(urls.length,17);

async function artwork({open,shot}){
    const {page}=await open('/projects',1200,1800);
    const results=await page.evaluate(async sources=>{
        const canvas=document.createElement('canvas');
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        const sheet=document.createElement('canvas');
        sheet.width=1200;
        sheet.height=1800;
        const gallery=sheet.getContext('2d');
        gallery.fillStyle='#121212';
        gallery.fillRect(0,0,sheet.width,sheet.height);
        const results=[];
        for(const [original,current] of Object.entries(sources)){
            const pair=await Promise.all([original,current].map(async url=>{
                const img=new Image();
                img.src=url;
                await img.decode();
                return img;
            }));
            const index=results.length;
            const probes=[];
            for(const width of [117,202,300,351,600,690]){
                canvas.width=width;
                canvas.height=Math.round(width*5/6);
                const [a,b]=pair.map(img=>{
                    ctx.clearRect(0,0,width,canvas.height);
                    ctx.drawImage(img,0,0,width,canvas.height);
                    return ctx.getImageData(0,0,width,canvas.height).data;
                });
                let different=0,transparent=0,ink=0,alphaChanges=0,maxDelta=0;
                for(let i=0;i<a.length;i++){
                    if(a[i]!==b[i]){
                        different++;
                        maxDelta=Math.max(maxDelta,Math.abs(a[i]-b[i]));
                        if(i%4===3)alphaChanges++;
                    }
                    if(i%4===3){
                        if(a[i]===0)transparent++;
                        if(a[i]>100)ink++;
                    }
                }
                probes.push({width,height:canvas.height,different,alphaChanges,maxDelta,transparent,ink});
            }
            const x=index%3*400,y=Math.floor(index/3)*300;
            gallery.fillStyle='#FFF';
            gallery.font='16px monospace';
            gallery.fillText(original.slice(7),x+12,y+36);
            gallery.fillText('Original            Rail',x+12,y+275);
            pair.forEach((img,i)=>gallery.drawImage(img,x+200*i,y+65,198,165));
            results.push({original,current,probes});
        }
        sheet.style.cssText='position:fixed;inset:0;z-index:2147483647';
        document.body.append(sheet);
        return results;
    },sources);
    await shot(page,'pairs');
    for(const row of results)for(const p of row.probes){
        assert(p.ink>10 && p.transparent>10,row.original);
        assert.equal(p.different,0,row.original+' '+JSON.stringify(p));
    }
    return results;
}

async function fallback({open}){
    const rows=[];
    for(const js of [false,true]){
        const {page,responses}=await open('/',390,844,1,'',{},{
            observeLoading:true,
            prepare:p=>p.setJavaScriptEnabled(js),
            hold:(url,req)=>{
                if(js && url.endsWith('.js')){void req.abort();return true;}
            }
        });
        await page.waitForFunction(()=>!document.querySelector('#site-content').hasAttribute('data-startup'));
        await page.waitForFunction(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/logos/rail/')).length===17);
        const names=await page.$$eval('.brands-row:not([aria-hidden]) .brand-placeholder',nodes=>nodes.map(n=>{
            const style=getComputedStyle(n);
            if(n.offsetWidth<1 || !style.backgroundImage.includes('/logos/rail/'))throw Error('Missing static art');
            return n.ariaLabel;
        }));
        assert.equal(new Set(names).size,17);
        for(const url of urls)assert.equal(responses.get(url)?.status(),200);
        rows.push({js,names});
        await page.close();
    }
    return rows;
}

async function approach({open}){
    const {page}=await open('/');
    const position=async gap=>{
        await page.$eval('.brands-rail',(rail,gap)=>scrollBy(0,rail.getBoundingClientRect().top-innerHeight-gap),gap);
        await wait(300);
        return page.$eval('.brands-rail',rail=>({gap:rail.getBoundingClientRect().top-innerHeight,
            loaded:rail.querySelectorAll('img').length,requests:performance.getEntriesByType('resource')
                .filter(e=>e.name.includes('/logos/')).length,tip:window.progressTipY}));
    };
    const outside=await position(1850),inside=await position(1750),away=await position(2200),back=await position(-460);
    assert(outside.gap>1800 && outside.requests===0 && outside.loaded===0);
    assert(inside.gap<1800 && inside.gap>1700 && inside.loaded>=17);
    for(const sample of [inside,away,back])assert.equal(sample.requests,17);
    assert(inside.tip>outside.tip && away.tip<inside.tip && back.tip>inside.tip);
    return {outside,inside,away,back};
}

// Deliberately bypass the whole preload margin with an instant jump on a
// throttled link. Record the cost, including decode, separately from motion.
async function jump({open,base}){
    const samples=[];
    for(const [width,height,dpr] of [[1440,900,1],[768,1024,2],[390,844,3]]){
        const {page}=await open('/',width,height,dpr,'',{}, {touch:width<1000});
        const cdp=await page.createCDPSession();
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditionsByRule',{offline:false,
            matchedNetworkConditions:[{urlPattern:base+'/logos/*',latency:120,downloadThroughput:1000000,uploadThroughput:1000000}]});
        const result=await page.evaluate(async()=>{
            const rail=document.querySelector('.brands-rail');
            const box=rail.getBoundingClientRect();
            const start=performance.now();
            rail.scrollIntoView({block:'center'});
            const entered=rail.getBoundingClientRect();
            const at=()=>Math.round(performance.now()-start);
            const frames=[];
            let running=true;
            const sample=()=>{
                const r=rail.getBoundingClientRect();
                frames.push([at(),r.y,r.width,r.height,rail.firstElementChild.getBoundingClientRect().x]);
                if(running)requestAnimationFrame(sample);
            };
            sample();
            const next=()=>new Promise(requestAnimationFrame);
            while(!rail.querySelector('img') && at()<2000)await next();
            const visible=[...rail.querySelectorAll('img')].filter(n=>{
                const b=n.getBoundingClientRect();
                return b.right>0 && b.left<innerWidth;
            });
            const timing=await Promise.all(visible.map(async img=>{
                await img.decode();
                return {url:new URL(img.currentSrc).pathname,ms:at()};
            }));
            await Promise.all([...rail.querySelectorAll('img')].map(img=>img.decode()));
            running=false;
            const requests=performance.getEntriesByType('resource').filter(e=>e.name.includes('/logos/'));
            return {timing,all:at(),frames:frames.length,entered:entered.y,top:box.y,
                stable:frames.every(([,y,w,h])=>y===entered.y && w===box.width && h===box.height),
                drift:frames[0][4]-frames.at(-1)[4],requests:requests.length,wireEstimate:requests.reduce((s,e)=>s+e.transferSize,0)};
        });
        assert(result.timing.length>0 && result.stable && result.all>1500 && result.drift>20);
        assert.equal(result.requests,17);
        samples.push({width,...result});
        await page.close();
    }
    return samples;
}

const all={artwork,fallback,approach,jump};
const cases=process.argv.slice(2).map(n=>n.replace(/^--/,''));
for(const name of cases)assert(Object.hasOwn(all,name));
await run(cases.length?Object.fromEntries(cases.map(n=>[n,all[n]])):all,{userDataDir:process.env.LOGO_CHECK_PROFILE});
