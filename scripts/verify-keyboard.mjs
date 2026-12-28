import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {run, target, wait} from './browser-checks.mjs';

const sizes = [[1440,900],[390,844]];
const year = n => '[data-year-key="'+(n-2016)+'"]';
const story = '[data-story-key]';
const rail = '.brands-rail';
const partner = name => '.brand-link[aria-label="Open '+name+' collaboration story"]';
const press = (page,key) => page.keyboard.press(key);
async function back(page) {
    await page.keyboard.down('Shift');
    await press(page,'Tab');
    await page.keyboard.up('Shift');
}

async function geometry(page) {
    return page.evaluate(() => {
        const box = el => {
            if(!el)return null;
            const b = el.getBoundingClientRect();
            return [b.x,b.y + scrollY,b.width,b.height].map(v=>Math.round(v*10)/10);
        };
        const dot = [...document.querySelectorAll('[data-event-id] circle[fill="transparent"]')];
        return {
            footer:box(document.querySelector('.contact-footer')),
            anchors:Object.fromEntries(Object.entries(window.lineAnchors).filter(([key])=>/footer|timeline/.test(key))),
            graph:[...document.querySelectorAll('.tl-plot,.tl-year-typo,.tl-v-year')].map(box),
            dots:dot.map(el=>[el.parentElement.dataset.eventId,el.getAttribute('r'),...box(el)]),
            brands:box(document.querySelector('.brands-rail'))
        };
    });
}

async function ax(page) {
    const client = await page.createCDPSession();
    try {
        const {nodes} = await client.send('Accessibility.getFullAXTree');
        const exposed = nodes.filter(n=>!n.ignored);
        const roles = exposed.filter(n=>n.role.value === 'button' && /^Year |^Open .* story/i.test(n.name?.value || ''));
        return {
            landmarks:exposed.filter(n=>n.role.value === 'contentinfo').length,
            buttons:roles.map(n=>({name:n.name.value,...Object.fromEntries(n.properties.filter(p=>['focused','focusable','expanded','pressed','hasPopup'].includes(p.name)).map(p=>[p.name,p.value.value]))}))
        };
    } finally { await client.detach(); }
}

async function focus(page,selector) {
    if(selector.startsWith('[data-year')) {
        await page.waitForFunction(()=> getComputedStyle(document.activeElement).fill==='rgb(255, 214, 10)',{timeout:1800});
    }
    const data = await page.evaluate(sel => {
        const el = document.activeElement;
        const b = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const card = el.querySelector('.brand-card');
        const header = document.querySelector('header.glass-nav').getBoundingClientRect();
        return {
            match:el.matches(sel), name:el.getAttribute('aria-label'), visible:el.matches(':focus-visible'),
            outline:cs.outlineStyle, fill:cs.fill, stroke:cs.stroke, opacity:cs.opacity,
            card:card && getComputedStyle(card).boxShadow,
            box:[b.x,b.y,b.width,b.height], viewport:[innerWidth,innerHeight],
            inside:b.left>=0 && b.top>=header.bottom && b.right<=innerWidth && b.bottom<=innerHeight && b.width>0 && b.height>0,
            hidden:!!el.closest('[inert],[aria-hidden=true]'), y:scrollY,
        };
    },selector);
    assert(data.match && data.visible && data.inside && !data.hidden && data.outline==='none',selector+' '+JSON.stringify(data));
    if (selector===story) assert.equal(data.stroke,'rgb(255, 255, 255)');
    else if (selector.startsWith('[data-year')) assert.equal(data.fill,'rgb(255, 214, 10)');
    else assert.match(data.card,/255, 214, 10/);
    return data;
}

async function activate(page,selector,key,domain,match) {
    const opener = await target(page,selector);
    const start = await focus(page,selector);
    await press(page,key);
    await page.waitForSelector('.story-modal[data-domain="'+domain+'"] [data-close-story]:focus');
    const title = await page.$eval('.r-modal-shell',el=>el.getAttribute('aria-label'));
    assert.match(title,match);
    assert(await page.evaluate(()=>document.body.style.overflow==='hidden' &&
        document.documentElement.hasAttribute('data-scroll-locked')));
    await page.mouse.move(5,500);
    await page.mouse.wheel({deltaY:450});
    await wait(340);
    assert.equal(await page.evaluate(()=>scrollY),start.y);
    await press(page,'Escape');
    await page.waitForSelector('.story-modal',{hidden:true});
    await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-scroll-locked') &&
        getComputedStyle(document.body).overflowY!=='hidden');
    assert(await opener.evaluate(el=>el===document.activeElement),'Exact opener lost');
    const restored = await focus(page,selector);
    assert.equal(restored.y,start.y);
    return {key,title,start,restored};
}

async function choose(page,n,key) {
    await press(page,key);
    await page.waitForSelector(year(n)+'[aria-expanded="true"][aria-pressed="true"]',{timeout:45000});
    await page.waitForSelector('.tl-plot[data-caption-complete="true"]',{timeout:45000}).catch(async error=>{
        console.log('Graph',await page.evaluate(()=>[document.activeElement.outerHTML.slice(0,260),JSON.stringify(document.querySelector('.tl-plot').dataset),scrollY]));
        throw error;
    });
    await wait(700);
    const current = await focus(page,year(n));
    const layout=await page.$eval('.tl-plot',el=>JSON.parse(el.dataset.captionSearch));
    const tree = await ax(page);
    const selected = tree.buttons.filter(b=>b.name.startsWith('Year ') && String(b.pressed)==='true');
    assert.equal(selected.length,1,JSON.stringify(tree));
    assert(selected[0].name.startsWith('Year '+n) && selected[0].expanded && selected[0].focused);
    return {current,tree,layout};
}

async function begin(page) {
    await page.focus('.tl-toggle-container');
    await press(page,'Tab');
    await wait(220);
    return focus(page,year(2016));
}

async function timeline({open,shot}) {
    const rows=[];
    for (const [w,h] of sizes) {
        let {page}=await open('/',w,h);
        await wait(1500);
        const row={w,h,base:await geometry(page),tree:await ax(page)};
        assert.equal(row.tree.buttons.filter(b=>b.name.startsWith('Year ')).length,11);
        assert.equal(await page.$(story),null);
        row.first=await begin(page);
        await press(page,'End');
        await wait(200);
        row.last=await focus(page,year(2026));
        await press(page,'Home');
        for(let i=0;i<3;i++)await press(page,w===390?'ArrowUp':'ArrowRight');
        await wait(250);
        row.selected=await choose(page,2019,'Enter');
        row.expanded=await geometry(page);
        await shot(page,w+'-year');
        await press(page,'Tab');
        await wait(370);
        row.story=await focus(page,story);
        row.storyTree=await ax(page);
        assert(row.storyTree.buttons.some(b=>b.name.includes('Sydney') && b.focused && b.hasPopup==='dialog'));
        const hit=row.expanded.dots.find(d=>Number(d[0])===19);
        assert(hit && hit[1]>0);
        const bounds=row.story.box.slice();
        bounds[1]+=row.story.y;
        assert(bounds.every((v,i)=>Math.abs(v-hit[i+2])<0.2),'Focus ring offset');
        await shot(page,w+'-story');
        await back(page);
        await wait(200);
        await focus(page,year(2019));
        await press(page,'Tab');
        await wait(220);
        row.sydney=await activate(page,story,'Space','achievement',/Sydney/);
        await press(page,'Escape');
        await wait(700);
        row.escape=await focus(page,year(2019));
        assert.equal(await page.$(story),null);
        assert.equal(await page.$eval(year(2019),n=>n.getAttribute('aria-expanded')),'false');
        // Also exercise the full phone width without the classic scrollbar.
        if(w===390) {
            await page.close();
            ({page}=await open('/',w,h,1,'',{}, {touch:true}));
            await begin(page);
        }
        row.reducedPlot=await page.$eval('.tl-plot',n=>n.clientWidth);
        await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
        await press(page,'End');
        for(let i=0;i<3;i++)await press(page,w===390?'ArrowDown':'ArrowLeft');
        await wait(200);
        row.reduced=await choose(page,2023,'Space');
        await press(page,'Tab');
        await wait(200);
        row.gorazd=await activate(page,story,'Enter','achievement',/Gorazd/);
        await press(page,'Tab');
        await wait(220);
        await focus(page,year(2024));
        await back(page);
        await wait(200);
        await focus(page,story);
        await back(page);
        await wait(200);
        await focus(page,year(2023));
        await press(page,'Enter');
        await wait(650);
        assert.equal(await page.$(story),null);
        rows.push(row);
        await page.close();
        console.log('timeline',w);
    }
    return rows;
}
async function railCheck(page) {
    const controls=await page.$$eval('.brands-rail [tabindex="0"]',els=>els.map(el=>({
        name:el.ariaLabel, clone:!!el.closest('[aria-hidden="true"]'), role:el.getAttribute('role'),
    })));
    assert.deepEqual(controls.map(c=>c.name),['Open MTEC collaboration story','Open Boyser collaboration story'],'Wrong rail stops');
    assert(controls.every(c=>!c.clone && c.role==='button'));
    assert.equal(await page.$('.brands-row[aria-hidden] [role=button],.brands-row[aria-hidden] [tabindex],.brand-link.no-story[tabindex]'),null);
    return controls;
}

async function centered(page,name) {
    const initial=await focus(page,partner(name));
    assert(Math.abs(initial.box[0]+initial.box[2]/2-initial.viewport[0]/2) <= 10,'Off-center');
    await wait(750);
    const held=await focus(page,partner(name));
    assert.deepEqual(held.box,initial.box);
    assert(!await page.evaluate(()=>document.documentElement.hasAttribute('data-rail-hijack')));
    return held;
}

async function partners({open,shot}) {
    const rows=[];
    for(const [w,h] of sizes){
        const {page}=await open('/',w,h);
        const data={w,h,controls:await railCheck(page),passes:[]};
        await page.mouse.move(3,5);
        await page.$eval(rail,n=>n.scrollIntoView({block:'center'}));
        await wait(500);
        const x=()=>page.$eval('.brands-row',n=>n.getBoundingClientRect().x);
        for (const reduced of [false,true]) {
            await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
            await wait(250);
            const x1=await x();
            await wait(400);
            const x2=await x();
            if(reduced)assert.equal(x1,x2);
            else assert(Math.abs(x1-x2)>3);
            await page.focus('.archive-card');
            await press(page,'Tab');
            const pass={reduced,x1,x2};
            pass.first=await centered(page,'MTEC');
            if(!reduced)await shot(page,w+'-mtec');
            pass.mtec=await activate(page,partner('MTEC'),'Enter','collaboration',/MTEC/);
            await press(page,'Tab');
            pass.second=await centered(page,'Boyser');
            if(!reduced)await shot(page,w+'-boyser');
            pass.boyser=await activate(page,partner('Boyser'),'Space','collaboration',/Template Robotics/);
            await press(page,'Tab');
            assert(await page.evaluate(()=>!document.activeElement.closest('.brands-rail')));
            await back(page);
            pass.reverse=await centered(page,'Boyser');
            await back(page);
            await centered(page,'MTEC');
            await back(page);
            assert(await page.evaluate(()=>document.activeElement.matches('.archive-card')));
            await page.$eval(rail,n=>n.scrollIntoView({block:'center'}));
            data.passes.push(pass);
        }
        rows.push(data);
        await page.close();
        console.log('partners',w);
    }
    return rows;
}

async function resize({open}) {
    const {page}=await open();
    const results=[];
    async function rotate(selector,verify) {
        const ref=await target(page,selector);
        for(const [width,height] of [...sizes].reverse()){
            await page.setViewport({width,height});
            await page.waitForSelector(width===390?'.tl-v-year':'.tl-year-typo');
            await wait(1300);
            assert(await ref.evaluate(n=>document.activeElement===n),'Lost '+selector);
            results.push(await verify());
        }
    }
    await begin(page);
    await press(page,'End');
    for(let i=0;i<3;i++)await press(page,'ArrowLeft');
    await rotate(year(2023),()=>focus(page,year(2023)));
    await choose(page,2023,'Enter');
    await press(page,'Tab');
    await rotate(story,()=>focus(page,story));
    await activate(page,story,'Enter','achievement',/Gorazd/);
    await press(page,'Escape');
    await wait(800);
    await page.focus('.archive-card');
    await press(page,'Tab');
    await rotate(partner('MTEC'),()=>centered(page,'MTEC'));
    await activate(page,partner('MTEC'),'Space','collaboration',/MTEC/);
    return results;
}

async function controls({open}) {
    const {page}=await open();
    const rejected=[];
    async function reject(name,action,re){
        await assert.rejects(action,err=>err.code==='ERR_ASSERTION' && re.test(err.message));
        rejected.push(name);
    }
    await begin(page);
    const first=year(2016);
    await page.$eval(first,n=>n.removeAttribute('role'));
    await reject('missing year button',async()=>assert.equal((await ax(page)).buttons.filter(n=>n.name.startsWith('Year ')).length,11,'Year count'),/Year count/);
    await railCheck(page);
    const clone='.brands-row[aria-hidden] .brand-link:not(.no-story)';
    await page.$eval(clone,n=>n.tabIndex=0);
    await reject('focusable clone',()=>railCheck(page),/Wrong rail stops/);
    await page.$eval(clone,n=>n.removeAttribute('tabindex'));
    await page.focus('.archive-card');
    await press(page,'Tab');
    await centered(page,'MTEC');
    await page.$eval(partner('MTEC'),n=>n.style.transform='translateX(-200vw)');
    await reject('offscreen focus',()=>focus(page,partner('MTEC')),/"inside":false/);
    await oneFooter(page);
    await page.evaluate(()=>document.body.append(document.createElement('footer')));
    await reject('second footer',()=>oneFooter(page),/contentinfo count/);
    return rejected;
}

async function oneFooter(page) {
    const tree=await ax(page);
    assert.equal(tree.landmarks,1,'contentinfo count');
    assert.equal((await page.$$('footer')).length,1);
    const {footer,anchors}=await geometry(page);
    assert(footer && footer[2]>0 && footer[3]>0 && anchors['footer-end-left']);
    return {tree,footer,anchors};
}

async function landmarks({open}) {
    const rows=[];
    for(const [w,h] of sizes) for(const route of ['/','/projects','/collaborate']){
        const {page}=await open(route,w,h);
        await wait(750);
        const result=await oneFooter(page);
        if(route==='/'){
            const controls=await railCheck(page);
            assert.deepEqual(result.tree.buttons.filter(b=>b.name.endsWith('collaboration story') && b.focusable).map(b=>b.name),controls.map(c=>c.name));
        }
        rows.push({w,h,route,...result});
        await page.close();
    }
    return rows;
}

// The 311px plot has a known repeated caption packing failure on the old
// build. Exercise keyboard access while packing is pending, including Escape.
async function narrow({open}) {
    const {page}=await open('/',390,844);
    await begin(page);
    await press(page,'End');
    for(let i=0;i<3;i++)await press(page,'ArrowLeft');
    await page.evaluate(()=>{window.plans=[];addEventListener('timeline-caption-plan',e=>window.plans.push(e.detail))});
    await press(page,'Space');
    await page.waitForFunction(()=>window.plans.some(p=>p.complete)||window.plans.length>=4,{timeout:45000});
    const sizing=await page.evaluate(()=>({plans:window.plans,plot:document.querySelector('.tl-plot').clientWidth}));
    await press(page,'Tab');
    const ref=await target(page,story);
    const start=await focus(page,story);
    await press(page,'Enter');
    await page.waitForSelector('.story-modal[data-domain=achievement] [data-close-story]:focus');
    const title=await page.$eval('.r-modal-shell',e=>e.ariaLabel);
    assert.match(title,/Gorazd/);
    await press(page,'Escape');
    await page.waitForSelector('.story-modal',{hidden:true});
    assert(await ref.evaluate(n=>n===document.activeElement));
    const restored=await focus(page,story);
    await press(page,'Escape');
    await wait(950);
    assert.equal(await page.$(story),null);
    return {sizing,start,title,restored,collapsed:await focus(page,year(2023))};
}

async function pointer({open}) {
    const rows=[];
    for(const [w,h] of sizes) {
        const touch=w===390;
        const {page}=await open('/',w,h,1,'',{}, {touch});
        const center=async selector=>{
            await page.$eval(selector,n=>n.scrollIntoView({block:'center'}));
            await wait(350);
            return page.$eval(selector,n=>{
                const b=n.getBoundingClientRect();
                return [b.x+b.width/2,b.y+b.height/2];
            });
        };
        const click=([x,y])=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
        await click(await center(year(2019)));
        await page.waitForSelector(year(2019)+'[aria-pressed=true]');
        await page.waitForSelector('.tl-plot[data-caption-complete=true]',{timeout:45000});
        await wait(700);
        assert.equal(await page.$('.tl-svg :focus-visible'),null);
        const dot=await center('[data-event-id="19"] circle[fill="transparent"]');
        await click(dot);
        await page.waitForSelector('.story-modal[data-domain=achievement] [data-close-story]:focus');
        const title=await page.$eval('.r-modal-shell',e=>e.ariaLabel);
        assert.match(title,/Sydney/);
        await press(page,'Escape');
        await page.waitForSelector('.story-modal',{hidden:true});
        await wait(700);
        const [x,y]=await center(rail);
        const sample=()=>page.$eval('.brands-rail',n=>{
            const boxes=[...n.querySelectorAll('.brands-row')].map(row=>row.getBoundingClientRect());
            return {x:boxes[0].x,width:boxes[0].width,y:scrollY,coverage:boxes.some(b=>b.left<=1&&b.right>0)&&boxes.some(b=>b.right>=n.clientWidth-1&&b.left<n.clientWidth)};
        });
        const data={w,touch,dot,title};
        if(touch){
            data.start=await sample();
            await page.touchscreen.touchStart(310,y);
            for(let x=290;x>=70;x-=20)await page.touchscreen.touchMove(x,y);
            await page.touchscreen.touchEnd();
            await wait(850);
            data.end=await sample();
            assert(data.start.x-data.end.x>180 && data.start.y===data.end.y && data.end.coverage);
            assert.equal(await page.$('.story-modal'),null);
        } else {
            await page.mouse.move(x,y);
            await page.waitForSelector('html[data-rail-hijack]');
            data.start=await sample();
            await page.mouse.wheel({deltaY:120});
            await wait(450);
            data.end=await sample();
            assert(data.start.x-data.end.x>5 && data.end.y===data.start.y);
            await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
            await wait(300);
            await page.waitForSelector('html[data-rail-hijack]');
            const count=Math.ceil(data.start.width/144)+1;
            let prev=await sample();
            data.wraps=0;
            for(let i=0;i<count;i++){
                await page.mouse.wheel({deltaY:120});
                await wait(70);
                const step=await sample();
                assert.equal(step.y,data.start.y);
                assert(step.coverage);
                if(step.x>prev.x)data.wraps++;
                const distance=(prev.x-step.x+Math.round(step.width))%Math.round(step.width);
                assert(Math.abs(distance-144)<1,JSON.stringify({prev,step}));
                prev=step;
            }
            assert(data.wraps>=1);
            await page.mouse.move(5,5);
            await page.waitForSelector('html:not([data-rail-hijack])');
        }
        const clone=await page.$$eval('.brands-row[aria-hidden=true] .brand-link:not(.no-story)',nodes=>{
            const b=nodes.map(n=>n.getBoundingClientRect()).find(b=>b.left>0 && b.right<innerWidth);
            return b && [b.x+b.width/2,b.y+b.height/2];
        });
        assert(clone,'Expected a visible clone');
        await click(clone);
        await page.waitForSelector('.story-modal[data-domain=collaboration] [data-close-story]:focus');
        data.cloneTitle=await page.$eval('.r-modal-shell',e=>e.ariaLabel);
        assert.match(data.cloneTitle,/MTEC|Template Robotics/);
        await press(page,'Escape');
        await page.waitForSelector('.story-modal',{hidden:true});
        rows.push(data);
        await page.close();
        console.log('pointer',w);
    }
    return rows;
}

async function semantics({open}) {
    const {page:staticPage}=await open('/',390,844,1,'',{}, {observeLoading:true,prepare:p=>p.setJavaScriptEnabled(false)});
    const dead=await staticPage.$$eval('.tl-wrap [tabindex="0"],.tl-wrap button:enabled,.brands-rail [tabindex="0"]',ns=>ns.length);
    assert.equal(dead,0);
    const fallback=await ax(staticPage);
    assert.equal(fallback.landmarks,1);
    await staticPage.close();
    const {page}=await open();
    await page.focus('.tl-toggle-container');
    await press(page,'Space');
    await page.waitForSelector('.tl-toggle-container[aria-pressed=true]');
    await press(page,'Tab');
    await press(page,'ArrowRight');
    await wait(230);
    await focus(page,year(2017));
    await press(page,'Enter');
    await page.waitForSelector(year(2017)+'[aria-pressed=true]');
    assert.equal(await page.$(story),null);
    await press(page,'Escape');
    await wait(600);
    // Exercise the coordinate-free DOM activation path separately from keyboard input.
    const invoke=selector=>page.$eval(selector,n=>n.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:0})));
    await invoke(year(2019));
    await page.waitForSelector(year(2019)+'[aria-pressed=true]');
    await page.waitForSelector('.tl-plot[data-caption-complete=true]');
    await wait(600);
    const selected=await ax(page);
    assert.equal(selected.buttons.filter(b=>b.hasPopup==='dialog' && !b.name.includes('collaboration')).length,1);
    const titles=[];
    for(const selector of [story,partner('MTEC')]){
        const opener=await target(page,selector);
        await invoke(selector);
        await page.waitForSelector('.story-modal [data-close-story]:focus');
        titles.push(await page.$eval('.r-modal-shell',n=>n.ariaLabel));
        await press(page,'Escape');
        await page.waitForSelector('.story-modal',{hidden:true});
        assert(await opener.evaluate(n=>document.activeElement===n));
    }
    assert.match(titles[0],/Sydney/);
    assert.match(titles[1],/MTEC/);
    return {dead,fallback,selected,titles};
}

const checks = {timeline,partners,resize,controls,landmarks,narrow,pointer,semantics};
const names = process.argv.slice(2).map(x=>x.replace(/^--/,''));
for (const name of names) assert(Object.hasOwn(checks,name),'Unknown check '+name);
const temp = fs.realpathSync(os.tmpdir());
const profile = fs.mkdtempSync(path.join(temp,'portfolio-keyboard-'));
try {
    const cases = names.length ? Object.fromEntries(names.map(n=>[n,checks[n]])) : checks;
    await run(cases,{userDataDir:profile});
} finally {
    // Keep Windows profile locks separate from actual assertion failures.
    assert.equal(fs.realpathSync(profile),profile);
    assert.equal(path.dirname(profile),temp);
    try {
        await fs.promises.rm(profile,{recursive:true,maxRetries:6,retryDelay:250});
    } catch (error) {
        if (process.platform !== 'win32' || error.code !== 'EPERM') throw error;
        console.warn('Windows retained temporary Edge data:',profile);
    }
}
