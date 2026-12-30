import assert from 'node:assert/strict';
import {run,wait} from './browser-checks.mjs';
import {readPress} from '../src/lib/readPress.ts';

const sdk='https://player.vimeo.com/api/player.js';
const vimeoDialogs=readPress().filter(item=>item.provider==='vimeo')
    .map(item=>'https://player.vimeo.com/video/'+item.videoId+'?autoplay=1');
const promo='.video-container[aria-label="Play promo video"]';
const press='.videoCard.clickable';
const modal='iframe[title="Fullscreen video"]';
const bg='iframe[title="Background video"]';
async function approach(page,selector=promo) {
    await page.$eval(selector,n=>n.scrollIntoView({block:'center'}));
    await page.waitForSelector(selector===promo?bg:'.videoCard iframe');
    await wait(450);
}
async function launch(page,selector=promo) {
    await page.$eval(selector,n=>n.focus({preventScroll:true}));
    await page.keyboard.press('Enter');
    await page.waitForSelector(modal);
    await page.waitForFunction(()=>document.activeElement.matches('[role=dialog] button'));
}
async function close(page) {
    await page.keyboard.press('Escape');
    await page.waitForSelector(modal,{hidden:true});
    await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-scroll-locked'));
}
async function geometry(page) {
    await wait(500);
    return page.evaluate(()=>{
        const measure=s=>{
            const n=document.querySelector(s),b=n.getBoundingClientRect(),c=getComputedStyle(n);
            return {rect:[b.x,b.y,b.width,b.height],duration:c.animationDuration,easing:c.animationTimingFunction,transform:c.transform,transition:c.transitionDuration};
        };
        return {width:innerWidth,scrollY,trigger:measure('.video-container'),background:measure('[title="Background video"]'),
            backdrop:measure('.fullscreen-modal'),panel:measure('.lightbox-container'),close:measure('.close-btn'),
            iframe:measure('[title="Fullscreen video"]'),tip:window.progressTipY};
    });
}

const checks={};
const countScripts = page=>page.$$eval('script[src="'+sdk+'"]',nodes=>nodes.length);
const waitClosed = async page=>{
    await page.waitForSelector(modal,{hidden:true});
    await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-scroll-locked'));
};
const waitBound = page=>page.waitForFunction(()=>window.probe?.players.some(p=>p.frame.isConnected && p.handlers.size===2));
const snapshot = page=>page.evaluate(()=>{
    const {players,commands,refresh,errors,keys,pressPause}=window.probe;
    return {players:players.map(p=>({id:p.id,title:p.title,connected:p.frame.isConnected,events:[...p.handlers.keys()],
        removed:p.removed,destroyed:p.destroyed})),commands,refresh,errors,keys:keys.size,pressPause,
        dialogs:document.querySelectorAll('[role=dialog]').length,locked:document.documentElement.hasAttribute('data-scroll-locked')};
});

// This is a recording SDK fixture. It deliberately retains OLD callbacks in
// history so a check can invoke them even after a correct unsubscribe.
function recordingSDK(){
    const probe=window.probe;
    window.Vimeo={Player:class {
        constructor(frame){
            if(!frame.isConnected)throw Error('Detached player');
            this.id=probe.players.length;
            this.frame=frame;
            this.title=frame.closest('[role=dialog]')?.getAttribute('aria-label')||frame.title;
            this.handlers=new Map();
            this.history=new Map();
            this.removed=[];
            this.destroyed=0;
            probe.players.push(this);
        }
        ready(){return probe.gate||Promise.resolve()}
        on(name,fn){
            if(this.handlers.has(name))probe.errors.push('duplicate '+name);
            this.handlers.set(name,fn);
            this.history.set(name,fn);
        }
        off(name,fn){
            if(this.handlers.get(name)!==fn)probe.errors.push('wrong callback '+name);
            this.handlers.delete(name);
            this.removed.push(name);
        }
        report(op){
            probe.commands.push([this.id,op,document.querySelectorAll('[role=dialog]').length]);
            return probe.reject?Promise.reject(Error('Denied '+op)):Promise.resolve();
        }
        pause(){return this.report('pause')}
        play(){return this.report('play')}
        destroy(){
            if(this.frame.isConnected||this.handlers.size)probe.errors.push('unsafe destroy');
            this.destroyed++;
            return probe.reject?Promise.reject(Error('Denied destroy')):Promise.resolve();
        }
    }};
}
function fixture(mode='normal',touch=false){
    const requests=[],held=[];
    const deliver=req=>req.respond({status:200,contentType:'application/javascript',body:'('+recordingSDK.toString()+')()'});
    const fixtures=new Map([[sdk,req=>{
        requests.push(req.url());
        if(mode==='slow'){held.push(req);return}
        if(mode==='fail' && requests.length===1)return req.abort('failed');
        if(mode==='fail' && requests.length===2)return req.respond({status:200,contentType:'application/javascript',body:'/* no SDK */'});
        return deliver(req);
    }]]);
    // A blank controlled document can acknowledge Press's existing pause message.
    for(const url of vimeoDialogs)fixtures.set(url,req=>req.respond({
        contentType:'text/html',body:'<script>onmessage=e=>{if(e.data?.method==="pause")parent.postMessage("test-pause",e.origin)};parent.postMessage("test-ready","*")</script>'
    }));
    return {requests,release:async()=>{assert.equal(held.length,1);await deliver(held.shift())},
        options:{touch,fixtures,prepare:async page=>page.evaluateOnNewDocument((mode)=>{
            const probe=window.probe={players:[],commands:[],refresh:[],errors:[],keys:new Set(),pressPause:0,reject:mode==='reject'};
            if(mode==='defer')probe.gate=new Promise(resolve=>{probe.resolve=resolve});
            addEventListener('unhandledrejection',e=>probe.errors.push(String(e.reason)));
            addEventListener('message',e=>{
                if(e.origin==='https://player.vimeo.com' && e.data==='test-pause')probe.pressPause++;
                if(e.origin==='https://player.vimeo.com' && e.data==='test-ready')probe.pressReady=true;
            });
            // Ignore independent resize nudges from the layout observer.
            for(const name of ['scroll','resize'])addEventListener(name,e=>{if(!e.isTrusted && (name==='scroll'||probe.refresh.at(-1)==='scroll'))probe.refresh.push(name)});
            for(const method of ['addEventListener','removeEventListener']){
                const orig=document[method];
                document[method]=function(type,callback,...args){
                    if(type==='keydown')probe.keys[method==='addEventListener'?'add':'delete'](callback);
                    return orig.call(this,type,callback,...args);
                };
            }
        },mode)}};
}
async function scene(open,mode='normal',touch=false){
    const f=fixture(mode,touch);
    const {page}=await open('/',touch?390:1440,touch?844:900,1,'',{},f.options);
    await approach(page);
    const start=await snapshot(page);
    assert.equal(await countScripts(page),0);
    assert.equal(f.requests.length,0);
    return {page,f,start};
}
function clean(state,start){
    assert.deepEqual(state.errors,[]);
    assert.equal(state.keys,start.keys,'Leaked key handler');
    assert(!state.locked&&!state.dialogs);
    for(const p of state.players){
        if(p.title==='Background video'){
            assert(p.connected&&!p.destroyed);
        }else{
            assert(!p.connected && p.destroyed===1 && !p.events.length);
            assert.deepEqual(p.removed,['ended','fullscreenchange']);
        }
    }
}
async function fire(page,event,value,id){
    await page.evaluate((event,value,id)=>{
        const p=id==null?window.probe.players.find(p=>p.frame.isConnected&&p.handlers.size):window.probe.players[id];
        (id==null?p.handlers:p.history).get(event)({fullscreen:value});
    },event,value,id);
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
}
checks.blocked=async({open})=>{
    const rows=[];
    for(const width of [1440,390]){
        const {page}=await open('/',width,width===390?844:900,1,'',{}, {touch:width===390});
        const failures=[];
        page.on('requestfailed',req=>{if(req.url()===sdk) failures.push(req.failure().errorText)});
        await approach(page);
        const scripts=[];
        let layout;
        for(let i=0;i<3;i++){
            await launch(page);
            if(!i)layout=await geometry(page);
            await page.waitForFunction(src=>![...document.scripts].some(s=>s.src===src),{},sdk);
            await close(page);
            scripts.push(await countScripts(page));
        }
        assert.deepEqual(scripts,[0,0,0]);
        assert.equal(failures.length,3);
        rows.push({width,layout,failures,scripts});
        await page.close();
    }
    return rows;
};
checks.slow=async({open})=>{
    const rows=[];
    for(const target of ['closed','promo','press','closing press']){
        const {page,f,start}=await scene(open,'slow',target==='promo');
        const counts=[];
        for(let i=0;i<3;i++){
            await launch(page);
            await close(page);
            counts.push(await countScripts(page));
        }
        assert.deepEqual(counts,[1,1,1]);
        if(target.includes('press'))await approach(page,press);
        if(target!=='closed')await launch(page,target==='promo'?promo:press);
        if(target==='closing press')await page.$eval('.recogCloseBtn',b=>b.click());
        assert.equal(f.requests.length,1);
        await f.release();
        await page.waitForFunction(()=>!!window.Vimeo);
        if(target==='closing press')await waitClosed(page);
        const active=await snapshot(page);
        if(target==='closed'||target==='closing press'){
            assert.deepEqual(active.players,[]);
        }else{
            assert.deepEqual(active.players.map(p=>p.title),target==='promo'?['Background video','Promo video']:['Recognition video']);
            assert.equal(active.commands.length,target==='promo'?1:0);
            assert.equal(active.players.at(-1).events.length,2);
            await close(page);
        }
        const end=await snapshot(page);
        clean(end,start);
        assert.equal(end.commands.length,target==='promo'?2:0);
        assert.deepEqual(end.refresh,[]);
        assert.deepEqual(await page.evaluate(src=>{
            const scripts=[...document.scripts].filter(s=>s.src===src);
            return scripts.map(s=>[s.onload===null,s.onerror===null]);
        },sdk),[[true,true]],'A pending script handler survived successful loading');
        rows.push({target,requests:f.requests.length,counts,active,end});
        await page.close();
    }
    return rows;
};
checks.cycles=async({open})=>{
    const rows=[];
    for(const touch of [false,true]){
        const {page,f,start}=await scene(open,'normal',touch);
        const y=await page.evaluate(()=>scrollY);
        let previous;
        const times=[];
        for(let i=0;i<8;i++){
            const t=Date.now();
            await launch(page);
            await waitBound(page);
            const openState=await snapshot(page);
            const current=openState.players.at(-1);
            assert.equal(current.title,'Promo video');
            assert.equal(openState.keys,start.keys+1);
            assert.equal(openState.commands.at(-1)[1],'pause');
            assert(openState.locked && openState.dialogs===1);
            if(previous){
                await fire(page,'ended',false,previous.id);
                await fire(page,'fullscreenchange',false,previous.id);
                const unchanged=await snapshot(page);
                assert.deepEqual(unchanged,openState,'Obsolete player affected replacement');
            }
            if(i===0){
                await page.keyboard.press('Tab');
                assert(await page.$eval(modal,n=>n===document.activeElement));
                // The parent cannot trap keys inside a cross-origin frame.
                await page.$eval('.fullscreen-modal .close-btn',b=>b.focus());
                await page.mouse.wheel({deltaY:240});
                await wait(150);
                assert.equal(await page.evaluate(()=>scrollY),y);
            }
            if(i%4===0)await close(page);
            if(i%4===1)await page.$eval('.fullscreen-modal .close-btn',b=>b.click());
            if(i%4===2)await page.mouse.click(2,2);
            if(i%4===3)await fire(page,'ended');
            await waitClosed(page);
            const end=await snapshot(page);
            clean(end,start);
            assert.equal(end.commands.length,(i+1)*2);
            assert.deepEqual(end.commands.slice(-2),[[0,'pause',1],[0,'play',0]]);
            assert.equal(await countScripts(page),1);
            assert(await page.$eval(promo,n=>n===document.activeElement));
            assert.equal(await page.evaluate(()=>scrollY),y);
            previous=current;
            times.push(Date.now()-t);
        }
        assert.equal(f.requests.length,1);
        const end=await snapshot(page);
        assert.equal(end.players.length,9);
        rows.push({touch,times,y,requests:f.requests.length,end});
        await page.close();
    }
    return rows;
};
checks.recovery=async({open})=>{
    const tests=[];
    for(const mode of ['fail','defer','reject']){
        const {page,f,start}=await scene(open,mode);
        if(mode==='fail'){
            for(let i=0;i<2;i++){
                await launch(page);
                await page.waitForFunction(src=>![...document.scripts].some(s=>s.src===src),{},sdk);
                assert.equal((await snapshot(page)).players.length,0);
                await close(page);
            }
        }
        await launch(page);
        await waitBound(page);
        if(mode==='defer'){
            await close(page);
            await page.evaluate(()=>window.probe.resolve());
            await wait(100);
            assert.deepEqual((await snapshot(page)).commands,[],'Late ready affected closed background');
            await launch(page);
            await waitBound(page);
        }
        await fire(page,'ended');
        await waitClosed(page);
        await wait(150);
        const end=await snapshot(page);
        clean(end,start);
        assert.equal(f.requests.length,mode==='fail'?3:1);
        assert.equal(await countScripts(page),1);
        assert.deepEqual(end.commands,[[0,'pause',1],[0,'play',0]]);
        tests.push({mode,requests:f.requests.length,end});
        await page.close();
    }
    return tests;
};
checks.isolation=async({open})=>{
    const {page,f,start}=await scene(open);
    await approach(page,press);
    const loops=await page.$$eval('.videoCard iframe',nodes=>{window.loops=nodes;return nodes.length});
    assert.equal(loops,5);
    await launch(page,press);
    await waitBound(page);
    await page.waitForFunction(()=>window.probe.pressReady);
    assert.equal((await snapshot(page)).players[0].title,'Recognition video');
    await fire(page,'fullscreenchange',true);
    assert.deepEqual((await snapshot(page)).refresh,[]);
    await fire(page,'fullscreenchange',false);
    assert.deepEqual((await snapshot(page)).refresh,['scroll','resize']);
    const pressExit=await page.evaluate(()=>{
        document.querySelector('.recogCloseBtn').click();
        return {locked:document.documentElement.hasAttribute('data-scroll-locked'),
            duration:document.querySelector('.fullscreenModal').getAnimations().map(a=>a.effect.getTiming().duration)};
    });
    assert(pressExit.locked&&pressExit.duration.includes(250));
    await fire(page,'fullscreenchange',false,0);
    await waitClosed(page);
    const afterPress=await snapshot(page);
    assert.equal(afterPress.pressPause,1);
    assert.deepEqual(afterPress.refresh,['scroll','resize']);
    assert.deepEqual(afterPress.commands,[]);
    clean(afterPress,start);
    await approach(page);
    await launch(page);
    await waitBound(page);
    const opened=await snapshot(page);
    await fire(page,'ended',false,0);
    await fire(page,'fullscreenchange',false,0);
    assert.deepEqual(await snapshot(page),opened);
    const promoId=opened.players.at(-1).id;
    // Queue a refresh, then end the same session before the next frame.
    await page.evaluate(id=>{
        const events=window.probe.players[id].handlers;
        events.get('fullscreenchange')({fullscreen:false});
        events.get('ended')({});
    },promoId);
    await waitClosed(page);
    await approach(page,press);
    await launch(page,press);
    await waitBound(page);
    const again=await snapshot(page);
    assert.deepEqual(again.refresh,['scroll','resize']);
    await fire(page,'ended',false,promoId);
    await fire(page,'fullscreenchange',false,promoId);
    assert.deepEqual(await snapshot(page),again);
    await fire(page,'ended');
    await waitClosed(page);
    const end=await snapshot(page);
    clean(end,start);
    // Returning to Press pauses the now offscreen Promo loop before the
    // second Press dialog. Its exit must not restart that loop.
    assert.deepEqual(end.commands,[[1,'pause',1],[1,'play',0],[1,'pause',0]]);
    assert.equal(f.requests.length,1);
    assert(await page.evaluate(()=>window.loops.every(n=>n.isConnected)));
    return {loops,requests:f.requests.length,pressExit,afterPress,end};
};
checks.fullscreen=async({open})=>{
    const {page,f,start}=await scene(open);
    await launch(page);
    await waitBound(page);
    // Exercise the real browser fullscreen API on the embed element. The
    // fixture relays document state via the SDK callback, without media.
    await page.evaluate(()=>{
        window.nativeChanges=[];
        document.addEventListener('fullscreenchange',()=>{
            const fullscreen=!!document.fullscreenElement;
            window.nativeChanges.push(fullscreen);
            window.probe.players.at(-1).handlers.get('fullscreenchange')({fullscreen});
        });
        window.addEventListener('keydown',e=>{
            if(e.key==='f')document.querySelector('[title="Fullscreen video"]').requestFullscreen();
        },{once:true});
    });
    await page.keyboard.press('f');
    await page.waitForFunction(()=>window.nativeChanges.length===1);
    assert(await page.$eval(modal,n=>n===document.fullscreenElement));
    assert.deepEqual((await snapshot(page)).refresh,[]);
    await page.evaluate(()=>document.exitFullscreen());
    await page.waitForFunction(()=>window.probe.refresh.length===2);
    const native=await page.evaluate(()=>window.nativeChanges);
    assert.deepEqual(native,[true,false]);
    const current=await snapshot(page);
    assert.deepEqual(current.refresh,['scroll','resize']);
    assert(current.locked && current.dialogs===1);
    await close(page);
    const end=await snapshot(page);
    clean(end,start);
    return {native,current,end,requests:f.requests.length};
};
checks.controls=async({open})=>{
    const {page,f,start}=await scene(open,'defer');
    // Use an existing global SDK and hold the persistent player's readiness
    // until its first owner has been replaced.
    await page.evaluate(recordingSDK);
    await launch(page);
    await waitBound(page);
    await close(page);
    await launch(page);
    await waitBound(page);
    assert.deepEqual((await snapshot(page)).commands,[]);
    await page.evaluate(()=>window.probe.resolve());
    await page.waitForFunction(()=>window.probe.commands.length===1);
    await fire(page,'ended',false,1);
    const replacement=await snapshot(page);
    assert.equal(replacement.dialogs,1);
    assert.deepEqual(replacement.commands,[[0,'pause',1]]);
    await close(page);
    const valid=await snapshot(page);
    clean(valid,start);
    assert.equal(f.requests.length,0);
    assert.equal(await countScripts(page),0);
    assert.deepEqual(valid.commands,[[0,'pause',1],[0,'play',0]]);

    // Force an actual failure in the fixture's off and destroy methods.
    await launch(page);
    await waitBound(page);
    await page.evaluate(()=>{
        const current=window.probe.players.at(-1);
        current.off=()=>{};
        current.destroy=()=>Promise.resolve();
    });
    await close(page);
    const broken=await snapshot(page);
    assert.equal(broken.players.at(-1).events.length,2);
    assert.equal(broken.players.at(-1).destroyed,0);
    assert.throws(()=>clean(broken,start),assert.AssertionError);
    return {valid,replacement,requests:f.requests.length,negative:{detected:true,player:broken.players.at(-1)}};
};
const names=process.argv.slice(2).map(s=>s.replace(/^--/,''));
for(const name of names)assert(Object.hasOwn(checks,name),'Unknown group '+name);
await run(names.length?Object.fromEntries(names.map(name=>[name,checks[name]])):checks,
    {userDataDir:process.env.VIDEO_CHECK_PROFILE});
