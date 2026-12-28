import assert from 'node:assert/strict';
import {run,wait,critical} from './browser-checks.mjs';

const baseline=process.argv.includes('--baseline');
const motion=(page,reduce)=>page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]);
async function environment(page) {
    const root=await page.browser().target().createCDPSession();
    const {gpu}=await root.send('SystemInfo.getInfo');
    await root.detach();
    return {renderer:gpu.auxAttributes.glRenderer,compositing:gpu.featureStatus.gpu_compositing};
}
async function images(page) {
    const list=await page.evaluate(async()=>{
        const seen=[...document.images].filter(i=>{
            const r=i.getBoundingClientRect();
            return i.hasAttribute('data-startup-image') || (r.width && r.height && r.bottom>0 && r.top<innerHeight && r.right>0 && r.left<innerWidth);
        });
        return Promise.all(seen.map(async i=>{
            await i.decode();
            return [new URL(i.currentSrc).pathname,i.naturalWidth,i.naturalHeight];
        }));
    });
    assert(list.every(([,w,h])=>w>0&&h>0));
    return list;
}
function delta(a,b) {
    return Object.fromEntries(['Timestamp','TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration','LayoutCount','RecalcStyleCount']
        .map(k=>[k,+(b[k]-a[k]).toFixed(5)]));
}
function instrument() {
    if(window!==top)return;
    const data=window.probe={anchors:0,scrolls:0,mutations:0,hidden:document.hidden,commits:0};
    addEventListener('anchors-updated',()=>data.anchors++);
    addEventListener('spine-scroll-frame',()=>data.scrolls++);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)data.hidden=true});
    new MutationObserver(records=>data.mutations+=records.length).observe(document,{subtree:true,attributes:true,childList:true,characterData:true});
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__={supportsFiber:true,inject:()=>1,onCommitFiberRoot:()=>data.commits++,onCommitFiberUnmount:()=>{}};
}
async function idle({open}) {
    const results=[];
    for(const [route,width] of [['/',1440],['/',390],['/projects',1440],['/collaborate',1440]]) {
        const {page,responses}=await open(route,width,width===390?844:900,1,'',{},{
            touch:width===390,prepare:p=>p.evaluateOnNewDocument(instrument)
        });
        if(route==='/')await critical(page,responses);
        const decoded=await images(page);
        await page.waitForFunction(()=>performance.now()-window.__loaderPerf.reveal>7100);
        const counters=()=>page.evaluate(()=>({...window.probe}));
        const start=await counters();
        assert(start.anchors>0 && start.commits>0);
        const rows=[];
        async function sample(label) {
            await wait(300);
            const animations=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'||a.playState==='paused').map(a=>{
                const r=a.effect.target.getBoundingClientRect();
                return {name:a.animationName||a.transitionProperty||'script',state:a.playState,top:r.top,bottom:r.bottom,
                    visible:r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
            }));
            const from=await counters(),a=await page.metrics();
            await wait(1650);
            const cpu=delta(a,await page.metrics()),to=await counters();
            assert(!to.hidden);
            const events=Object.fromEntries(['anchors','scrolls','mutations','commits'].map(k=>[k,to[k]-from[k]]));
            if(!baseline){
                assert.equal(events.commits+events.anchors+events.scrolls,0);
                assert(!animations.some(a=>!a.visible&&a.state==='running'));
            }
            rows.push({label,animations,cpu,events});
            console.log(route,width,label,cpu.RecalcStyleCount,cpu.LayoutCount,events);
        }
        await sample('ordinary');
        if(route==='/'&&baseline) {
            const names=[...new Set(rows[0].animations.filter(a=>a.state==='running'&&!a.visible).map(a=>a.name))];
            assert(names.length>0);
            console.log(names);
            for(const name of [...names,'all','restore']) {
                await page.evaluate(({name,names})=>{
                    for(const a of document.getAnimations())if(names.includes(a.animationName)){
                        if(name==='all'||a.animationName===name)a.pause();
                        else a.play();
                    }
                },{name,names});
                await sample(name);
            }
        }
        await motion(page,true);
        await wait(1200);
        await sample('reduced');
        await motion(page,false);
        await wait(1200);
        await sample('ordinary again');
        results.push({route,width,decoded,start,rows});
        await page.close();
    }
    return results;
}

// Sample the cover itself. A timestamp before the React mark alone cannot
// establish that an opaque layer obscured the moving content.
function startupProbe() {
    if(window!==top)return;
    const d=window.startup={cover:[],shifts:[],tasks:[],hidden:document.hidden};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)d.hidden=true});
    function layer(){
        const el=document.querySelector('[data-startup-cover]');
        if(!el)return 'absent';
        const style=getComputedStyle(el);
        const rect=el.getBoundingClientRect();
        if(style.opacity==='1'&&rect.height&&!d.coverStyle)d.coverStyle=[style.backgroundColor,style.visibility,rect.width,rect.height,innerWidth,innerHeight,document.body.getBoundingClientRect().right,el.getAttribute('aria-hidden')];
        if(rect.left>0||rect.right<document.body.getBoundingClientRect().right-1||rect.top>0||rect.bottom<document.documentElement.clientHeight-1||style.visibility!=='visible'||
            !style.backgroundColor.startsWith('rgb('))return 'uncovered';
        return style.opacity==='1' && el.getAttribute('aria-hidden')!=='true' ? 'opaque':'fade';
    }
    requestAnimationFrame(function tick(t){
        const state=layer();
        if(d.cover.at(-1)?.state!==state)d.cover.push({t,state});
        if(!window.__loaderPerf?.reveal||state!=='absent')requestAnimationFrame(tick);
    });
    const name=n=>n?.nodeName+(n?.id?'#'+n.id:'')+'.'+(n?.getAttribute?.('class')||'').slice(0,64);
    new PerformanceObserver(list=>{
        for(const e of list.getEntries())d.shifts.push({t:e.startTime,score:e.value,input:e.hadRecentInput,
            sources:e.sources.map(s=>({node:name(s.node),onCover:!!s.node?.closest?.('[data-startup-cover]'),
                before:[s.previousRect.x,s.previousRect.y],after:[s.currentRect.x,s.currentRect.y]}))});
    }).observe({type:'layout-shift',buffered:true});
    new PerformanceObserver(list=>{
        for(const e of list.getEntries())d.tasks.push({t:e.startTime,ms:e.duration});
    }).observe({type:'longtask',buffered:true});
}
function cls(entries) {
    let first=-Infinity,last=-Infinity,sum=0,max=0;
    for(const e of entries)if(!e.input){
        if(e.t-first>=5000||e.t-last>=1000){sum=0;first=e.t}
        last=e.t;
        sum+=e.score;
        max=Math.max(max,sum);
    }
    return +max.toFixed(6);
}
function classify(d) {
    const phase=t=>d.cover.filter(s=>s.t<=t).at(-1)?.state||'unknown';
    for(const s of d.shifts){
        s.cover=phase(s.t);
        s.masked=s.cover==='opaque'&&s.t<d.marks.reveal&&s.sources.length>0&&s.sources.every(n=>!n.onCover&&n.node!=='undefined.');
    }
    d.raw=cls(d.shifts);
    d.exposed=cls(d.shifts.filter(s=>!s.masked));
    d.firstPaintCover=phase(d.fcp);
    return d;
}
async function startup({open}) {
    const runs=[];
    for(const [w,h,slow] of [[1440,900,false],[390,844,false],[3440,1440,false],[390,844,true]]) {
        for(const route of ['/','/projects','/collaborate']){
            const {page,responses}=await open(route,w,h,1,'',{},{
                touch:w===390,prepare:async p=>{
                    p.setDefaultNavigationTimeout(45000);
                    await p.evaluateOnNewDocument(startupProbe);
                    if(slow){
                        const session=await p.createCDPSession();
                        await session.send('Network.enable');
                        await session.send('Network.emulateNetworkConditions',{offline:false,latency:90,downloadThroughput:1250000,uploadThroughput:250000});
                        await session.send('Emulation.setCPUThrottlingRate',{rate:3});
                    }
                }
            });
            if(route==='/')await critical(page,responses);
            await page.waitForFunction(()=>performance.now()>window.__loaderPerf.reveal+1850);
            const decoded=await images(page);
            const d=classify(await page.evaluate(()=>({...window.startup,marks:window.__loaderPerf,
                fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
                viewport:[innerWidth,innerHeight,devicePixelRatio],layout:[document.documentElement.clientWidth,document.documentElement.clientHeight],scrollWidth:document.documentElement.scrollWidth,end:performance.now()})));
            assert(!d.hidden&&Number.isFinite(d.marks['assets-ready'])&&Number.isFinite(d.fcp));
            assert(d.viewport[2]===1&&Math.abs(d.layout[0]-w)<=18&&Math.abs(d.layout[1]-h)<=2,JSON.stringify(d.layout));
            if(!d.cover.some(x=>x.state==='opaque'))console.log(d.coverStyle,d.cover);
            assert(d.cover.some(x=>x.state==='opaque')&&d.cover.at(-1).state==='absent');
            console.log(route,w,slow,d.firstPaintCover,d.marks.reveal,d.raw,d.exposed,d.tasks.length);
            runs.push({route,w,h,slow,decoded,...d});
            await page.close();
        }
    }
    assert.equal(cls([{t:0,score:.2},{t:10,score:.3},{t:2500,score:.4},{t:2520,score:.8,input:true}]),.5);
    return runs;
}

async function pacing({open}) {
    const rows=[];
    let hardware;
    for(let round=1;round<=3;round++){
        for(const [w,h] of [[1440,900],[390,844],[3440,1440]]){
            for(const route of round===1?['/','/projects','/collaborate']:['/']){
                const {page,responses}=await open(route,w,h,1,'',{}, {touch:w===390,prepare:p=>p.setDefaultNavigationTimeout(45000)});
                hardware??=await environment(page);
                if(route==='/')await critical(page,responses);
                await wait(1250);
                const startImages=await images(page);
                await page.mouse.move(w*.48,h*.55);
                await page.evaluate(()=>{
                    window.sample={times:[],tasks:[],shifts:[],hidden:document.hidden,wheels:0,events:0,
                        maxY:document.documentElement.scrollHeight-innerHeight,viewport:[innerWidth,innerHeight,devicePixelRatio]};
                    const d=window.sample;
                    document.addEventListener('visibilitychange',()=>{if(document.hidden)d.hidden=true});
                    addEventListener('wheel',()=>d.wheels++,{passive:true,capture:true});
                    addEventListener('spine-scroll-frame',()=>d.events++);
                    new PerformanceObserver(list=>{
                        for(const e of list.getEntries())d.shifts.push({t:e.startTime,score:e.value,input:e.hadRecentInput,
                            nodes:e.sources.map(s=>s.node?.getAttribute?.('class')?.slice(0,50))});
                    }).observe({type:'layout-shift'});
                    new PerformanceObserver(list=>{
                        for(const e of list.getEntries())d.tasks.push([e.startTime,e.duration]);
                    }).observe({type:'longtask'});
                    requestAnimationFrame(function tick(t){
                        if(!d.stop){d.times.push([t,scrollY,window.progressTipY]);requestAnimationFrame(tick)}
                    });
                });
                await wait(800);
                const a=await page.metrics();
                await page.evaluate(()=>window.sample.start=performance.now());
                for(let n=0;n<40;n++){await page.mouse.wheel({deltaY:75});await wait(24)}
                await wait(450);
                const cpu=delta(a,await page.metrics());
                const d=await page.evaluate(()=>{window.sample.stop=performance.now();return window.sample});
                const endImages=await images(page);
                assert(!d.hidden&&d.wheels===40&&d.times.every(t=>t.every(Number.isFinite)));
                const stats=times=>{
                    const diff=times.slice(1).map(([t],i)=>t-times[i][0]).sort((a,b)=>a-b);
                    assert(diff.length>=12&&diff[0]>0);
                    const q=f=>+diff[Math.floor((diff.length-1)*f)].toFixed(2);
                    return {n:diff.length,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over25:diff.filter(t=>t>25).length};
                };
                const rest=stats(d.times.filter(t=>t[0]<d.start));
                const wheel=d.times.filter(t=>t[0]>=d.start);
                const active=stats(wheel);
                const gaps=wheel.slice(1).flatMap(([t,y],i)=>t-wheel[i][0]>25?[[wheel[i][0],t,y]]:[]);
                const end=wheel.at(-1);
                const reversals=wheel.slice(1).filter(([,y],i)=>y<wheel[i][1]).length;
                if(d.maxY>2)assert(end[1]>0&&d.events>0);
                delete d.times;
                rows.push({round,route,w,h,rest,active,gaps,reversals,end,cpu,cls:cls(d.shifts),startImages,endImages,...d});
                console.log(round,route,w,rest.p50,active.p95,active.max,active.over25,reversals,end[1]);
                await page.close();
            }
        }
    }
    return {hardware,rows};
}

async function focused({open}) {
    const results=[];
    const selectors=['.tt-gold','.tl-info-face','.cft-gold'];
    for(const width of [1440,390]) {
        const {page,responses}=await open('/',width,width===390?844:900,1,'',{}, {touch:width===390});
        await critical(page,responses);
        await page.waitForFunction(()=>performance.now()-window.__loaderPerf.reveal>7100);
        async function state(){
            return page.evaluate(ss=>ss.flatMap(s=>[...document.querySelectorAll(s)].map(el=>{
                const r=el.getBoundingClientRect();
                const a=el.getAnimations().find(a=>a.animationName);
                const css=getComputedStyle(el);
                return {selector:s,rect:[r.x,r.y+scrollY,r.width,r.height],visible:r.top<innerHeight&&r.bottom>0,
                    name:css.animationName,state:css.animationPlayState,duration:css.animationDuration,
                    time:a?.currentTime??null,phase:a?.effect.getComputedTiming().progress};
            })),selectors);
        }
        const initial=await state();
        assert.equal(initial.length,4);
        const isolated=[];
        if(baseline) {
            for(let i=-1;i<initial.length;i++){
                await page.evaluate(({ss,i})=>{
                    ss.flatMap(s=>[...document.querySelectorAll(s)]).forEach((el,j)=>el.style.animationPlayState=i===j?'running':'paused');
                },{ss:selectors,i});
                await wait(300);
                const a=await page.metrics();
                const effects=await state();
                await wait(1100);
                const cpu=delta(a,await page.metrics());
                isolated.push({i,effects,cpu});
                console.log(width,i,initial[i]?.name,cpu.RecalcStyleCount);
            }
            await page.evaluate(ss=>ss.forEach(s=>document.querySelectorAll(s).forEach(el=>el.style.removeProperty('animation-play-state'))),selectors);
        }
        const views=[];
        const visit=async selector=>{
            if(selector)await page.$eval(selector,el=>el.scrollIntoView({block:'center'}));
            else await page.evaluate(()=>scrollTo(0,0));
            await wait(440);
            const a=await state();
            await wait(360);
            const b=await state();
            assert(!await page.evaluate(()=>document.hidden));
            if(selector)assert(a.some(el=>el.selector===selector&&el.visible));
            for(const [i,item] of a.entries()){
                assert.equal(item.duration,'3s');
                assert.equal(item.visible,b[i].visible);
                assert(item.time!==null&&b[i].time!==null);
                if(!baseline){
                    assert.equal(item.state,item.visible?'running':'paused');
                    if(!item.visible)assert.equal(item.time,b[i].time);
                }
                if(item.visible)assert(b[i].time>item.time+200);
            }
            views.push({selector,a,b,y:await page.evaluate(()=>scrollY)});
        };
        for(const s of [...selectors,null,...selectors.slice().reverse(),null])await visit(s);
        await motion(page,true);
        await wait(300);
        const reduced=await state();
        assert(reduced.every(el=>el.time===null));
        await motion(page,false);
        await wait(300);
        const restored=await state();
        if(!baseline)assert(restored.every(el=>el.state==='paused'));
        results.push({width,initial,isolated,views,reduced,restored});
        await page.close();
    }
    return results;
}

async function controls({open,shot}) {
    const rows=[];
    for(const [w,h] of [[390,844],[1440,900],[390,844]]) {
        const label='paint-'+w+'-'+rows.length;
        let capture;
        const {page,responses}=await open('/',w,h,1,'',{},{
            touch:w===390,prepare:async p=>{
                await p.evaluateOnNewDocument(startupProbe);
                await p.exposeFunction('captureFirst',()=>{capture=shot(p,label)});
                await p.evaluateOnNewDocument(()=>{
                    if(window!==top)return;
                    const observer=new PerformanceObserver(list=>{
                        if(list.getEntries().some(e=>e.name==='first-contentful-paint')){
                            observer.disconnect();
                            setTimeout(()=>{window.startup.capture=performance.now();window.captureFirst()},110);
                        }
                    });
                    observer.observe({type:'paint',buffered:true});
                });
                const c=await p.createCDPSession();
                await c.send('Network.enable');
                await c.send('Network.emulateNetworkConditions',{offline:false,latency:90,downloadThroughput:900000,uploadThroughput:250000});
                await c.send('Emulation.setCPUThrottlingRate',{rate:3});
            }
        });
        await critical(page,responses);
        assert(capture);
        await capture;
        await page.waitForFunction(()=>performance.now()>window.__loaderPerf.reveal+1150);
        const d=classify(await page.evaluate(()=>({...window.startup,marks:window.__loaderPerf,
            fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime})));
        const opaque=d.cover.find(e=>e.state==='opaque')?.t;
        assert(!d.hidden&&Number.isFinite(opaque)&&d.capture<d.marks.reveal);
        if(!baseline)assert.equal(d.firstPaintCover,'opaque');
        console.log(w,d.fcp,opaque,d.capture,d.marks.reveal,d.firstPaintCover);
        rows.push({w,h,label,...d});
        await page.close();
    }
    if(baseline)assert(rows.filter(r=>r.firstPaintCover==='absent').length>=2);
    const {page}=await open('/collaborate');
    await wait(1200);
    const injected=await page.evaluate(async()=>{
        const shifts=[];
        const observer=new PerformanceObserver(list=>{
            for(const e of list.getEntries())shifts.push({score:e.value,input:e.hadRecentInput,t:e.startTime});
        });
        observer.observe({type:'layout-shift'});
        document.querySelector('main').style.paddingTop='125px';
        await new Promise(resolve=>setTimeout(resolve,350));
        observer.disconnect();
        return shifts;
    });
    assert(cls(injected)>.01);
    return {rows,injected};
}

async function trace({open}) {
    const results=[];
    for(const delay of [1250,7200]){
        const {page,responses}=await open();
        await critical(page,responses);
        await wait(delay);
        const hardware=await environment(page);
        await page.tracing.start({categories:['devtools.timeline','blink.user_timing','disabled-by-default-devtools.timeline','disabled-by-default-devtools.timeline.invalidationTracking']});
        await page.evaluate(()=>{
            const d=window.traceData={samples:[],hidden:document.hidden};
            document.addEventListener('visibilitychange',()=>{if(document.hidden)d.hidden=true});
            requestAnimationFrame(function tick(t){
                if(!d.stop){
                    d.samples.push([t,scrollY]);
                    if(d.samples.length===1)performance.mark('study-start');
                    requestAnimationFrame(tick);
                }
            });
        });
        await page.mouse.move(690,495);
        await wait(800);
        for(let n=0;n<40;n++){await page.mouse.wheel({deltaY:75});await wait(24)}
        await wait(450);
        const {samples,hidden}=await page.evaluate(()=>{window.traceData.stop=true;return window.traceData});
        const events=JSON.parse(Buffer.from(await page.tracing.stop()).toString()).traceEvents;
        const start=events.find(e=>e.name==='study-start');
        assert(start&&!hidden);
        const thread=events.filter(e=>e.pid===start.pid&&e.tid===start.tid);
        assert(!thread.some(e=>e.name==='SetVisible'&&e.args?.visible===false));
        const invalidations={};
        for(const e of thread.filter(e=>e.name==='LayoutInvalidationTracking')){
            const d=e.args.data,key=d.nodeName+' '+d.reason;
            invalidations[key]=(invalidations[key]||0)+1;
        }
        const costs={};
        for(const e of thread)if(e.dur&&e.dur>0){
            const c=costs[e.name]??={n:0,totalUs:0,longestUs:0};
            c.n++;
            c.totalUs+=e.dur;
            c.longestUs=Math.max(c.longestUs,e.dur);
        }
        const longest=Object.entries(costs).sort((a,b)=>b[1].longestUs-a[1].longestUs).slice(0,22);
        const gaps=samples.slice(1).flatMap(([t,y],i)=>{
            const ms=+(t-samples[i][0]).toFixed(2);
            if(ms<=25)return [];
            const end=start.ts+(t-samples[0][0])*1000;
            const work=thread.filter(e=>e.dur>500&&e.ts<end&&e.ts+e.dur>end-ms*1000).sort((a,b)=>b.dur-a.dur).slice(0,8).map(e=>[e.name,e.dur]);
            return [{y,ms,work}];
        });
        const owners=Object.entries(invalidations).sort((a,b)=>b[1]-a[1]).slice(0,15);
        assert(samples.length>80&&samples.at(-1)[1]>0);
        console.log(delay,owners.slice(0,3),costs.Layout,gaps.map(g=>g.ms));
        results.push({delay,hardware,owners,longest,layouts:costs.Layout,frames:samples.length,gaps,hidden});
        await page.close();
    }
    return results;
}

async function teaser({open}){
    const rows=[];
    for(const show of [false,true]){
        const {page,responses}=await open('/',1440,900,1,'',{},{
            prepare:p=>p.evaluateOnNewDocument(()=>{
                if(window!==top)return;
                const d=window.teaser={};
                const observer=new MutationObserver(()=>{
                    const circle=document.querySelector('.tl-teaser-pulse');
                    if(circle&&!d.enter)d.enter=performance.now();
                    if(!circle&&d.enter){d.leave=performance.now();observer.disconnect()}
                });
                observer.observe(document,{subtree:true,childList:true});
            })
        });
        await critical(page,responses);
        if(show)await page.$eval('.tl-info-face',el=>el.scrollIntoView({block:'start'}));
        const el=await page.waitForSelector('.tl-teaser-pulse');
        if(show)await el.evaluate(el=>el.scrollIntoView({block:'center'}));
        await wait(250);
        const read=()=>el.evaluate(el=>{
            const rect=el.getBoundingClientRect(),a=el.getAnimations()[0];
            return {y:rect.top,inView:rect.top<innerHeight&&rect.bottom>0,opacity:getComputedStyle(el).opacity,
                time:a.currentTime,state:a.playState,duration:a.effect.getTiming().duration};
        });
        const first=await read(),a=await page.metrics();
        await wait(710);
        const second=await read(),cpu=delta(a,await page.metrics());
        assert.equal(first.inView,show);
        assert.equal(first.duration,2000);
        if(show||baseline)assert(second.time-first.time>500);
        else assert.equal(first.time,second.time);
        if(show){
            await page.evaluate(()=>scrollTo(0,0));
            await wait(280);
        }
        const last=await read();
        if(!baseline)assert.equal(last.state,'paused');
        await page.waitForFunction(()=>window.teaser.leave);
        const span=await page.evaluate(()=>({...window.teaser,mount:window.__loaderPerf.mounted,hidden:document.hidden}));
        assert(!span.hidden&&Math.abs(span.leave-span.enter-3000)<250);
        console.log(show,first.state,second.state,cpu.LayoutCount,span.leave-span.enter);
        rows.push({show,first,second,last,cpu,span});
        await page.close();
    }
    return rows;
}
const checks={idle,startup,pacing,focused,controls,trace,teaser};
const choice=process.argv.find(s=>s.startsWith('--')&&s!=='--baseline')?.slice(2);
if(choice)assert(Object.hasOwn(checks,choice),'Unknown group '+choice);
await run(choice?{[choice]:checks[choice]}:checks,{userDataDir:process.env.RENDER_PROFILE});
