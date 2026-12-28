import assert from 'node:assert/strict';
import fs from 'node:fs';
import {run,wait} from './browser-checks.mjs';

const baseline=process.argv.includes('--baseline');
const origin='https://player.vimeo.com';
const sdk=origin+'/api/player.js';
const video=origin+'/video/1132746110?';
const promo='.video-container[aria-label="Play promo video"]';
const press='.videoCard.clickable';
const modal='iframe[title="Fullscreen video"]';
const frames='iframe[src*="background=1"]';
const sample=fs.readFileSync('dev/test-samples/project-modal/assets/rook/line-following.webm');

// A local, muted test clip in controlled cross-origin documents. The real
// SDK supplies the parent protocol. No Vimeo media or provider UI is tested.
function player(delayed){
    const v=document.querySelector('video');
    window.commands=[];
    window.errors=[];
    window.identity=performance.timeOrigin;
    const send=data=>parent.postMessage(data,'*');
    async function command(method){
        window.commands.push(method);
        try{
            if(method==='pause')v.pause();
            if(method==='play')await v.play();
        }catch(e){window.errors.push(e.name)}
    }
    onmessage=async e=>{
        if(e.source!==parent)return;
        const m=typeof e.data==='string'?JSON.parse(e.data):e.data;
        if(m.method==='ping'){if(!delayed)send({event:'ready'});return}
        if(m.method==='pause'||m.method==='play')await command(m.method);
        if(m.method)send({method:m.method,value:m.value??true});
    };
    if(new URL(location.href).searchParams.get('autoplay')==='1')void command('play');
    if(delayed)window.release=()=>send(JSON.stringify({method:'ping'}));
    else send({event:'ready'});
}
const documentFor=delayed=>'<video muted loop playsinline hidden preload="auto" src="data:video/webm;base64,'+
    sample.toString('base64')+'"></video><script>('+player.toString()+')('+delayed+')</script>';
const html=documentFor(false);
const preference=(page,on)=>page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:on?'reduce':'no-preference'}]);
async function scene(open,width,reduced=false){
    const fixtures=new Map([[sdk,r=>r.continue()]]);
    const network=[];
    for(const query of ['autoplay=1',...['0','1'].map(auto=>'background=1&autoplay='+auto+'&loop=1&autopause=0&muted=1')]){
        fixtures.set(video+query,r=>r.respond({contentType:'text/html',body:html}));
    }
    const {page}=await open('/',width,width===390?844:900,1,'',{},{
        touch:width===390,fixtures,prepare:async p=>{
            p.on('response',r=>{if(r.url().startsWith(origin))network.push([r.url().slice(origin.length),r.status()])});
            // Apply before navigation even though the common harness defaults to normal.
            if(reduced){
                const apply=p.emulateMediaFeatures.bind(p);
                p.emulateMediaFeatures=features=>{
                    p.emulateMediaFeatures=apply;
                    return apply(features.map(f=>({...f,value:'reduce'})));
                };
            }
        }
    });
    return {page,network};
}

async function approach(page,selector){
    await page.$eval(selector,n=>n.scrollIntoView({block:'center'}));
    await wait(650);
}
async function launch(page,selector){
    await page.$eval(selector,n=>n.focus({preventScroll:true}));
    await page.keyboard.press('Enter');
    await page.waitForSelector(modal);
    await page.waitForFunction(()=>!!window.Vimeo?.Player);
    await wait(550);
}
async function close(page){
    await page.keyboard.press('Escape');
    await page.waitForSelector(modal,{hidden:true});
    await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-scroll-locked'));
    await wait(320);
}
async function sampleFrames(page){
    const items=[];
    for(const node of await page.$$(frames+','+modal)){
        const box=await node.evaluate(n=>{
            const r=n.getBoundingClientRect(),clip=n.closest('.carouselViewport')?.getBoundingClientRect();
            return {title:n.title,dialog:!!n.closest('[role=dialog]'),autoplay:new URL(n.src).searchParams.get('autoplay'),
                rect:[r.x,r.y,r.width,r.height],inView:r.right>Math.max(0,clip?.left||0) && r.left<Math.min(innerWidth,clip?.right||innerWidth)
                && r.bottom>0 && r.top<innerHeight};
        });
        const frame=await node.contentFrame();
        const media=await frame.evaluate(()=>{
            const v=document.querySelector('video');
            if(!v)throw Error('Missing local video');
            return {id:window.identity,paused:v.paused,time:v.currentTime,width:v.videoWidth,decoded:v.webkitDecodedFrameCount,
                commands:window.commands,errors:window.errors};
        });
        items.push({...box,...media});
    }
    return items;
}
async function measure(page,step){
    const first=await sampleFrames(page);
    await wait(380);
    const items=await sampleFrames(page);
    assert.deepEqual(items.map(n=>n.id),first.map(n=>n.id));
    for(const [i,n] of items.entries()){
        assert(n.width>0,n.title);
        n.seconds=+(n.time-first[i].time).toFixed(3);
        n.frames=n.decoded-first[i].decoded;
        n.advanced=Math.abs(n.seconds)>.04;
    }
    const state=await page.evaluate(()=>({
        hidden:document.hidden,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
        y:scrollY,tip:window.progressTipY,locked:document.documentElement.hasAttribute('data-scroll-locked'),
        track:getComputedStyle(document.querySelector('.carouselTrack')).transitionDuration,
        transform:getComputedStyle(document.querySelector('.video-container')).transform
    }));
    const row={step,...state,items,playing:items.filter(n=>!n.dialog&&n.advanced).length,
        visible:items.filter(n=>!n.dialog&&n.inView).length,decoded:items.reduce((s,n)=>s+(n.dialog?0:n.frames),0)};
    console.log(step,row.playing,row.visible,row.decoded,state.hidden,state.reduced);
    return row;
}

async function visits({open}){
    const all=[];
    for(const width of [1440,390]){
        const {page,network}=await scene(open,width);
        const rows=[];
        const record=async step=>rows.push(await measure(page,step));
        await approach(page,promo);
        await record('promo');
        await launch(page,promo);
        await record('promo dialog');
        await close(page);
        await record('promo return');
        await approach(page,press);
        await record('press');
        await launch(page,press);
        await record('press dialog');
        await close(page);
        await record('press return');
        const other=await page.browser().newPage();
        await other.bringToFront();
        await wait(450);
        await record('background tab');
        await page.bringToFront();
        await other.close();
        await wait(450);
        await record('tab return');
        await page.click('.navBtn[aria-label="Next"]');
        await wait(1600);
        await record('press next');
        await preference(page,true);
        await wait(450);
        await record('reduced');
        await preference(page,false);
        await wait(450);
        await record('motion return');
        await page.evaluate(()=>scrollTo(0,0));
        await wait(600);
        await record('offscreen');
        await approach(page,promo);
        await record('film again');
        assert.deepEqual(network.filter(([path])=>path==='/api/player.js'),[['/api/player.js',200]]);
        assert.equal(rows.find(r=>r.step==='background tab').hidden,true);
        assert.equal(rows.find(r=>r.step==='offscreen').items.length,6);
        assert.equal(rows[0].playing,1);
        await page.close();
        const cold=await scene(open,width,true);
        await approach(cold.page,promo);
        const still=[await measure(cold.page,'initial reduced promo')];
        await approach(cold.page,press);
        still.push(await measure(cold.page,'initial reduced press'));
        if(!baseline){
            for(const row of rows){
                for(const n of row.items){
                    const shouldPlay=n.dialog || (n.inView && !row.hidden && !row.reduced && !row.locked);
                    assert.equal(n.advanced,shouldPlay,row.step+' '+JSON.stringify(n));
                    assert.equal(n.paused,!shouldPlay,row.step+' '+n.title);
                    if(!n.dialog){
                        assert.equal(n.autoplay,'0');
                        assert(n.commands.every((op,i)=>i===0||op!==n.commands[i-1]),'Repeated command '+n.title+' '+n.commands);
                    }
                }
                if(row.step.includes('dialog'))assert.equal(row.items.filter(n=>n.dialog).length,1);
            }
            assert.equal(rows[0].items[0].id,rows.at(-1).items[0].id);
            for(const row of rows.slice(3))assert.deepEqual(row.items.filter(n=>!n.dialog).map(n=>n.id),rows.at(-1).items.map(n=>n.id));
            assert(rows[3].visible>=2);
            assert(!still.some(r=>!r.reduced || r.items.length));
            assert.equal(cold.network.length,0);
        }
        await cold.page.close();
        all.push({width,network,rows,still,initialNetwork:cold.network});
    }
    return all;
}
async function rapid({open}) {
    const {page,network}=await scene(open,1440);
    await approach(page,promo);
    await approach(page,press);
    const initial=await measure(page,'press start');
    const ids=initial.items.map(n=>n.id);
    assert.equal(ids.length,6);
    const slide=async direction=>page.click('.navBtn[aria-label="'+direction+'"]');
    await slide('Next');
    await wait(340);
    const moving=await sampleFrames(page);
    assert(moving[1].rect[0]<initial.items[1].rect[0]);
    for(const direction of ['Next','Previous','Next','Next','Next','Next','Previous']){
        await slide(direction);
        await wait(80);
    }
    await wait(1550);
    const final=await measure(page,'last card');
    assert.equal(final.visible,1);
    assert.equal(final.playing,1);
    assert(final.items.at(-1).advanced);
    await slide('Next');
    await wait(1550);
    const wrap=await measure(page,'wrapped');
    assert.equal(wrap.track,'1.4s');
    assert.equal(wrap.visible,initial.visible);
    assert.equal(wrap.playing,wrap.visible);
    for(let i=0;i<4;i++){
        for(const s of [promo,press]){
            await page.$eval(s,n=>n.scrollIntoView({block:'center'}));
            await wait(65);
        }
    }
    await wait(450);
    const back=await measure(page,'rapid return');
    for(const row of [initial,final,wrap,back]){
        assert.deepEqual(row.items.map(n=>n.id),ids);
        for(const item of row.items)assert.equal(item.inView,item.advanced);
    }
    assert.equal(network.length,6);
    await page.close();

    const cold=await scene(open,390,true);
    const reduced=[];
    for(const selector of [promo,press]){
        await approach(cold.page,selector);
        await launch(cold.page,selector);
        const dialog=await measure(cold.page,'explicit reduced playback');
        assert(dialog.locked && dialog.reduced);
        assert.equal(dialog.items.length,1);
        assert(dialog.items[0].dialog && dialog.items[0].advanced);
        await close(cold.page);
        assert.equal((await sampleFrames(cold.page)).length,0);
        reduced.push(dialog);
    }
    await preference(cold.page,false);
    await wait(800);
    const restored=await measure(cold.page,'preference restored');
    assert(restored.playing>0 && restored.playing===restored.visible);
    return {network,initial,moving,final,wrap,back,reduced,restored};
}
// Hold the preview handshake past an exit, then deny only the first SDK
// request. The fallback uses native messages until a deliberate reopen.
async function readiness({open}){
    let attempts=0;
    const delayed=documentFor(true);
    const fixtures=new Map([
        [sdk,r=>++attempts===1?r.abort('failed'):r.continue()],
        [video+'background=1&autoplay=0&loop=1&autopause=0&muted=1',
            r=>r.respond({contentType:'text/html',body:delayed})],
        [video+'autoplay=1',r=>r.respond({contentType:'text/html',body:html})]
    ]);
    const {page}=await open('/',1440,900,1,'',{}, {fixtures});
    await approach(page,promo);
    const frame=await (await page.$(frames)).contentFrame();
    await frame.waitForFunction(()=>typeof window.release==='function');
    await page.evaluate(()=>scrollTo(0,0));
    await wait(400);
    await frame.evaluate(()=>{window.release();window.release()});
    const late=await measure(page,'late readiness offscreen');
    assert.deepEqual(late.items[0].commands,['pause']);
    assert.equal(late.playing,0);
    await approach(page,promo);
    const first=await measure(page,'visible after delay');
    assert.equal(first.playing,1);
    await page.click(promo);
    await page.waitForSelector(modal);
    await page.waitForFunction(()=>!document.querySelector('script[src*="vimeo.com/api/player.js"]'));
    assert.equal(attempts,1);
    await wait(350);
    const denied=await measure(page,'blocked SDK');
    assert(denied.locked && !denied.playing && denied.items[1].advanced);
    await preference(page,true);
    await close(page);
    const paused=await measure(page,'close under reduced motion');
    assert(!paused.playing && !paused.locked);
    await preference(page,false);
    await wait(300);
    await launch(page,promo);
    const retry=await measure(page,'retry');
    assert(attempts===2 && retry.locked && !retry.playing && retry.items[1].advanced);
    await close(page);
    const recovered=await measure(page,'recovered');
    assert.equal(recovered.playing,1);
    assert.deepEqual(recovered.items[0].commands,['pause','play','pause','play','pause','play']);
    return {attempts,late,first,denied,paused,retry,recovered};
}

const options={visits,rapid,readiness};
const choice=process.argv.find(n=>n.startsWith('--') && n!=='--baseline')?.slice(2);
if(choice)assert(Object.hasOwn(options,choice),'Unknown check '+choice);
await run(choice?{[choice]:options[choice]}:{visits},{userDataDir:process.env.VIDEO_CHECK_PROFILE});
