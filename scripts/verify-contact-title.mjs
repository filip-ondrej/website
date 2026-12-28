// Run against a verified local export. Use --baseline only for the old build.
// The title contains 21 typing steps, including spaces, and 17 painted glyphs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {run, wait, ready, hash} from './browser-checks.mjs';

const full = 'READYWHENYOUARE;)';
const baseline = process.argv.includes('--baseline');
const classic = process.argv.includes('--classic');
const state = page => page.evaluate(() => {
    const root = document.documentElement;
    const box = selector => {
        const {x,y,width,height} = document.querySelector(selector).getBoundingClientRect();
        return [x,y+scrollY,width,height];
    };
    const title = document.querySelector('.cft-title');
    const chars = [...title.querySelectorAll('.cft-ch')];
    const top = document.querySelector('.cft-wrap').getBoundingClientRect().top;
    return {
        viewport:[innerWidth,innerHeight],gutter:innerWidth-root.clientWidth,
        reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
        y:scrollY,max:root.scrollHeight-innerHeight,clientHeight:root.clientHeight,top,
        naturalProgress:Math.max(0,Math.min(1,(innerHeight-150-top)/(.6*innerHeight-150))),
        visible:chars.filter(c=>getComputedStyle(c).visibility==='visible').map(c=>c.textContent).join(''),
        glyphs:chars.length,done:!!title.querySelector('.cft-cur--done'),
        cursor:!!title.querySelector('.cft-cur'),
        geometry:{height:root.scrollHeight,wrapper:box('.cft-wrap'),title:box('.cft-title'),
            footer:box('.contact-footer'),frame:box('.footer-frame')}
    };
});
const bottom = page => page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
const motion = (page,reduce) => page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]);
async function complete(page,reduce) {
    await page.waitForFunction(r=>document.querySelectorAll('.cft-ch--v').length===17 &&
        (r ? !document.querySelector('.cft-cur') : !!document.querySelector('.cft-cur--done')), {timeout:6000},reduce);
    const s=await state(page);
    assert.equal(s.visible,full);
    assert.equal(s.reduced,reduce);
    assert.equal(s.glyphs,17);
    return s;
}
const profiles = classic ? [[768,1024],[1024,1366],[1440,900],[759,1000],[758,1000]] :
    [[768,1024],[390,844],[1440,900],[320,568],[744,1000],[743,1000],[820,1180],
     [1024,1366],[900,1800],[1280,720],[1920,816],[3840,2160],[844,390],[320,320],[768,1024,true],[390,844,true],[900,1800,true]];
async function matrix({open,shot}){
    const rows=[];
    for(const [width,height,touch=false] of profiles){
        const {page}=await open('/',width,height,1,'',{}, {touch});
        await wait(300);
        const key=width+'x'+height+(touch?'-touch':'');
        const capture=!classic&&!touch&&[768,390,1440,900].includes(width);
        const start=await state(page);
        assert.equal(start.visible,'');
        // A direct jump can skip the entire intersection region in short viewports.
        await bottom(page);
        await wait(450);
        const typing=await state(page);
        if(capture&&width===768)await shot(page,key+'-typing');
        if(baseline)await wait(2300);
        const normal=baseline?await state(page):await complete(page,false);
        if(!baseline && width===768)assert(typing.visible.length>0&&typing.visible.length<full.length,'Expected character animation');
        assert(Math.abs(normal.y-normal.max)<=1,key+' failed to reach the scroll limit');
        if(capture)await shot(page,key+'-normal');
        await motion(page,true);
        const reduced=await complete(page,true);
        assert(Math.abs(reduced.y-reduced.max)<=1);
        assert.deepEqual(reduced.geometry,normal.geometry,key+' layout changed with motion');
        if(capture&&width===768)await shot(page,key+'-reduced');
        rows.push({key,typing:typing.visible,normal,reduced});
        console.log(key,normal.gutter,normal.naturalProgress,normal.visible,reduced.visible);
        await page.close();
    }
    if(baseline&&!classic)assert.equal(rows[0].normal.visible,'READYWHENYOU');
    return rows;
}
async function reverse({open,shot}) {
    const {page}=await open('/',768,1024);
    await wait(350);
    const start=await state(page);
    const go=async(d)=>{await page.evaluate(v=>scrollTo({top:v,behavior:'instant'}),start.max-d);await wait(1450);return state(page)};
    const forward=await go(50);
    const reverse=await go(180);
    const resumed=await go(10);
    assert(forward.visible.length>reverse.visible.length&&resumed.visible.length>reverse.visible.length);
    assert(!resumed.done&&resumed.visible.length<full.length);
    if(!classic)await shot(page,'before-limit');
    await bottom(page);
    const end=await complete(page,false);
    const back=await go(220);
    assert.equal(back.visible,full);
    assert(back.done);
    return {forward,reverse,resumed,end,back};
}

async function entry({open,shot}){
    const cases=[];
    for(const [w,h,touch] of [[320,568],[768,1024],[768,1024,true],[1024,1366],[1440,900],[900,1800]]){
        const {page}=await open('/',w,h,1,'',{}, {touch:!!touch});
        await motion(page,true);
        const start=await complete(page,true);
        await bottom(page);
        await wait(300);
        const end=await complete(page,true);
        assert(Math.abs(end.max-end.y)<=1);
        assert(!end.cursor);
        if(w===768&&!touch)await shot(page,'reduced-from-top');
        await motion(page,false);
        const restored=await complete(page,false);
        assert.deepEqual(restored.geometry,end.geometry);
        cases.push({w,h,touch:!!touch,start,end,restored});
        await page.close();
    }
    return cases;
}

async function progression({open,shot}) {
    const {page}=await open('/',768,1024);
    await wait(450);
    const start=await state(page);
    const move=async distance=>{
        await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),start.max-distance);
        await wait(1700);
        return state(page);
    };
    const near=await move(4);
    assert(!near.done && near.visible==='READYWHENYOU');
    await page.evaluate(()=>{
        const title=document.querySelector('.cft-title');
        const time=performance.now();
        window.steps=[];
        const observe=()=>{
            const count=title.querySelectorAll('.cft-ch--v').length;
            if(window.steps.at(-1)?.count!==count)window.steps.push({count,ms:Math.round(performance.now()-time)});
        };
        observe();
        new MutationObserver(observe).observe(title,{subtree:true,attributes:true,attributeFilter:['class']});
    });
    await page.keyboard.press('End');
    const end=await complete(page,false);
    const steps=await page.evaluate(()=>window.steps);
    assert.equal(end.max,end.y);
    assert.deepEqual(steps.map(s=>s.count),[12,13,14,15,16,17]);
    await shot(page,'end-key');
    await page.setViewport({width:1024,height:768});
    await wait(450);
    const rotated=await complete(page,false);
    await page.setViewport({width:768,height:1024});
    await bottom(page);
    await wait(500);
    const portrait=await complete(page,false);
    return {near,end,steps,rotated,portrait};
}
async function fragment({open,base}) {
    const {page}=await open('/projects',768,1024);
    const response=await page.goto(base+'/#contact',{waitUntil:'domcontentloaded'});
    assert.equal(hash(await response.buffer()),hash(fs.readFileSync('out/index.html')));
    await ready(page,'/');
    assert.equal(new URL(page.url()).hash,'#contact');
    const direct=await complete(page,false);
    assert(Math.abs(direct.max-direct.y)<=1);
    return direct;
}

const checks = process.argv.includes('--entry') ? {entry, progression, fragment} : baseline ? {matrix} : {matrix, reverse};
await run(checks,{visibleScrollbars:classic,userDataDir:process.env.CONTACT_CHECK_PROFILE});
