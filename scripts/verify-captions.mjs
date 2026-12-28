import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {stripTypeScriptTypes} from 'node:module';
import {run,wait,hash} from './browser-checks.mjs';

const source = stripTypeScriptTypes(fs.readFileSync('src/data/graphData.ts','utf8'));
const {filipRealEvents:events} = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const round = v => Math.round(100*v)/100;

async function inspect(page){return page.evaluate(()=>{
const svg=document.querySelector('.tl-svg'),box=svg.getBoundingClientRect(),toLocal=e=>{const b=e.getBoundingClientRect();return{x1:b.x-box.x,y1:b.y-box.y,x2:b.right-box.x,y2:b.bottom-box.y}},routes=[...svg.querySelectorAll('[data-caption-route]')].map(e=>({...JSON.parse(e.dataset.captionRoute),rendered:e.querySelector('path').getAttribute('d')}));
const dots=[...svg.querySelectorAll('[data-event-id]')].map(e=>{const c=e.querySelector('circle[fill="transparent"]');return{id:+e.dataset.eventId,visible:c.style.pointerEvents==='auto',radius:+c.getAttribute('r'),point:{x:+c.getAttribute('cx'),y:+c.getAttribute('cy')}}});
const nums=svg.querySelector('.tl-path').getAttribute('d').match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number),points=[];for(let i=0;i<nums.length;i+=2)points.push({x:nums[i],y:nums[i+1]});
const labels=[...svg.querySelectorAll('text')].filter(e=>!e.closest('[data-caption-id]')).map(toLocal);
const rects=[...document.querySelectorAll('[data-caption-id]')].map(g=>{const rect=[...g.querySelectorAll('rect')].find(r=>r.getAttribute('stroke')&&r.getAttribute('rx')==='5'),text=g.querySelector('text'),b=rect.getBBox(),t=text.getBBox();return{lines:[...text.querySelectorAll('tspan')].map(n=>n.textContent),font:parseFloat(getComputedStyle(text).fontSize),id:+g.dataset.captionId,detached:!!g.dataset.captionDetached,rect:toLocal(rect),textFits:t.x>=b.x-.1&&t.x+t.width<=b.x+b.width+.1&&t.y>=b.y-.1&&t.y+t.height<=b.y+b.height+.1}});
const info=document.querySelector('.tl-info-btn'),face=document.querySelector('.tl-info-face');
const a=window.lineAnchors,owner=document.querySelector('[data-line-anchor="timeline-bottom"]');
return{ticks:[...svg.querySelectorAll('line')].filter(l=>l.y2.baseVal.value-l.y1.baseVal.value===8&&l.x1.baseVal.value===l.x2.baseVal.value).map(l=>l.x1.baseVal.value), vertical:svg.classList.contains('tl-vertical-svg'),viewBox:svg.getAttribute('viewBox'),plot:{width:box.width,height:box.height},routes,dots,points,labels,rects,
 fallback:[...document.querySelectorAll('.tl-caption-card')].map(e=>({label:e.getAttribute('aria-label'),rect:toLocal(e)})),info:{hit:toLocal(info),face:face&&toLocal(face)},
 anchorLag:Math.abs(owner.getBoundingClientRect().y+scrollY-a['timeline-bottom'].y),exitDx:a['pt-start-right-top']?a['timeline-bottom'].x-a['pt-start-right-top'].x:0,
 yearRegions:[...svg.querySelectorAll('[data-year]')].map(e=>({year:+e.dataset.year,height:+e.getAttribute('height')}))};
})}
// Independent segment intersection via parametric clipping (also checks collinear contact).
function hit(s,t){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,ex=t.b.x-t.a.x,ey=t.b.y-t.a.y,den=dx*ey-dy*ex,px=t.a.x-s.a.x,py=t.a.y-s.a.y;
if(Math.abs(den)>1e-8){const u=(px*ey-py*ex)/den,v=(px*dy-py*dx)/den;return u>=-1e-8&&u<=1+1e-8&&v>=-1e-8&&v<=1+1e-8}
if(Math.abs(px*dy-py*dx)>1e-6)return false;return Math.max(Math.min(s.a.x,s.b.x),Math.min(t.a.x,t.b.x))<=Math.min(Math.max(s.a.x,s.b.x),Math.max(t.a.x,t.b.x))+1e-8&&Math.max(Math.min(s.a.y,s.b.y),Math.min(t.a.y,t.b.y))<=Math.min(Math.max(s.a.y,s.b.y),Math.max(t.a.y,t.b.y))+1e-8;}
function rectHit(a,b){return a.x1<=b.x2&&a.x2>=b.x1&&a.y1<=b.y2&&a.y2>=b.y1}
function lineRect(s,r){if([s.a,s.b].some(p=>p.x>=r.x1&&p.x<=r.x2&&p.y>=r.y1&&p.y<=r.y2))return true;const q=[{x:r.x1,y:r.y1},{x:r.x2,y:r.y1},{x:r.x2,y:r.y2},{x:r.x1,y:r.y2}];return q.some((a,i)=>hit(s,{a,b:q[(i+1)%4]}))}
function counts(g){const count={captionCaption:0,captionGraph:0,captionPoint:0,captionAxis:0,connectorConnector:0,connectorGraph:0,connectorCaption:0,connectorAxis:0,connectorPoint:0,outside:0,attachment:0,nonOrthogonal:0,textOverflow:0};
const graph=g.points.slice(1).map((b,i)=>({a:g.points[i],b}));
for(const[ridx,r]of g.routes.entries()){
 const env=r.envelope,dot=g.dots.find(d=>d.id===r.id);count.attachment+=!dot||Math.hypot(dot.point.x-r.segments[0].a.x,dot.point.y-r.segments[0].a.y)>.001||r.rendered!==r.d;
 count.outside+=env.x1<0||env.y1<0||env.x2>g.plot.width||env.y2>g.plot.height;
 count.captionGraph+=graph.filter(s=>lineRect(s,env)).length;
 count.captionAxis+=g.labels.filter(l=>rectHit(l,env)).length;
 count.captionPoint+=g.dots.filter(d=>d.point.x>=env.x1&&d.point.x<=env.x2&&d.point.y>=env.y1&&d.point.y<=env.y2).length;
 for(const other of g.routes.slice(ridx+1)){count.captionCaption+=rectHit(env,other.envelope);count.connectorConnector+=r.segments.filter(s=>other.segments.some(t=>hit(s,t))).length;}
 r.segments.forEach((s,i)=>{count.nonOrthogonal+=Math.abs(s.a.x-s.b.x)>.001&&Math.abs(s.a.y-s.b.y)>.001;const len=Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y),trim=i===0?{a:{x:s.a.x+(s.b.x-s.a.x)*.02/len,y:s.a.y+(s.b.y-s.a.y)*.02/len},b:s.b}:s;
 count.connectorGraph+=graph.filter(t=>hit(trim,t)).length;
 count.connectorCaption+=g.routes.filter(o=>o.id!==r.id&&lineRect(s,o.envelope)).length;
 count.connectorAxis+=g.labels.filter(l=>lineRect(s,l)).length;
 count.connectorPoint+=g.dots.filter(d=>d.id!==r.id&&Math.abs((s.b.x-s.a.x)*(d.point.y-s.a.y)-(s.b.y-s.a.y)*(d.point.x-s.a.x))<.001&&d.point.x>=Math.min(s.a.x,s.b.x)&&d.point.x<=Math.max(s.a.x,s.b.x)&&d.point.y>=Math.min(s.a.y,s.b.y)&&d.point.y<=Math.max(s.a.y,s.b.y)).length;
 });
}
count.textOverflow=g.rects.filter(r=>!r.textFits).length;
return count}

function validate(g,year,key,unit) {
    const included = e=>!key||e.significant||e.impactType==='None';
    const ids = events.flatMap((e,id)=>e.year===year&&e.category&&included(e)?[id]:[]);
    assert.deepEqual(g.routes.map(r=>r.id),ids,'Missing or duplicate caption');
    assert.equal(g.rects.length,ids.length);
    assert.equal(g.dots.length,events.length);
    assert.equal(g.points.length,events.length);
    assert(g.dots.every((d,i)=>d.id===i&&d.visible===included(events[i])&&d.radius===(g.vertical?14:Math.max(12,12*unit))));
    assert(g.anchorLag<.51 && Math.abs(g.exitDx)<.51,'Anchor mismatch '+g.anchorLag+'/'+g.exitDx);
    const problems=counts(g);
    assert(Object.values(problems).every(v=>v===0),JSON.stringify(problems));
    const index=year-2016;
    const top=48+g.yearRegions.slice(index+1).reduce((n,r)=>n+r.height,0);
    if(!g.vertical)assert.equal(g.ticks.length,12);
    const lo=g.vertical?top:g.ticks[index],hi=g.vertical?top+g.yearRegions[index].height:g.ticks[index+1];
    assert(hi>lo);
    for(const r of g.routes){
        const text=g.rects.find(t=>t.id===r.id);
        assert.equal(text.lines.map(t=>t.replace(/-$/,'')).join('').replace(/\s/g,''),events[r.id].category.replace(/\s/g,''),'Changed wording');
        assert(Math.abs(text.font-13*unit)<.01);
        const env=r.envelope;
        const pts=[...r.segments.flatMap(s=>[s.a,s.b]),{x:env.x1,y:env.y1},{x:env.x2,y:env.y2}];
        assert(pts.every(p=>{const n=g.vertical?p.y:p.x;return n>=lo-.001&&n<=hi+.001}),'Year escape');
        assert.deepEqual(r.segments.at(-1).b,r.end);
        assert(r.segments.every((s,i)=>!i||s.a.x===r.segments[i-1].b.x&&s.a.y===r.segments[i-1].b.y));
        assert(Math.abs(Math.max(Math.abs(r.center.x-r.end.x)*2/r.width,Math.abs(r.center.y-r.end.y)*2/r.height)-1)<1e-6);
    }
    return hash(JSON.stringify(g.routes.map(r=>[r.id,r.d,r.width,r.height,r.lines])));
}

async function instrument(page) {
    await page.evaluate(()=>{
        const plot=document.querySelector('.tl-plot');
        window.runPlans=[];
        addEventListener('timeline-caption-plan',()=>{
            window.labelMetrics=Array.from(plot.querySelectorAll('svg text'),t=>{
                if(t.closest('[data-caption-id]')) return null;
                const {x,y,width,height}=t.getBBox();
                return [x,y,width,height];
            }).filter(Boolean);
        });
        addEventListener('timeline-caption-plan',e=>window.runPlans.push({...e.detail,at:performance.now()-window.selection}));
        new MutationObserver(()=>{
            if(plot.dataset.captionComplete==='true'&&window.runPlans.length&&!window.finished)
                window.finished=performance.now()-window.selection;
        }).observe(plot,{attributes:true,attributeFilter:['data-caption-complete']});
        document.addEventListener('keydown',e=>{
            if(e.key!=='Enter'||!e.target.matches('[data-year-key]'))return;
            window.selection=performance.now();
            window.finished=0;
            window.runPlans=[];
        },true);
    });
}

async function select(page,year) {
    await page.$eval('[data-year-key="'+(year-2016)+'"]',n=>n.focus());
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>window.finished>0||document.querySelector('.tl-plot').dataset.captionExhausted==='true',{timeout:7000});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
    return page.evaluate(()=>{
        const plot=document.querySelector('.tl-plot');
        return {labels:window.labelMetrics,plans:window.runPlans,elapsed:window.finished,unit:parseFloat(getComputedStyle(plot).getPropertyValue('--r-timeline-unit')),
          clientWidth:document.documentElement.clientWidth,height:plot.clientHeight,plot:plot.clientWidth,extra:+plot.dataset.captionSpace,retries:+plot.dataset.captionRetries,
          diagnostics:JSON.parse(plot.dataset.captionSearch),active:document.activeElement.dataset.yearKey,hidden:document.hidden};
    });
}

const matrix=(width,touch=false)=>async({open,shot})=>{
    const rows=[];
    for(const key of [false,true]){
        const {page}=await open('/',width,width<600?844:width===768?1024:900,1,'',{}, {touch});
        await wait(500);
        if(key){
            await page.focus('.tl-toggle-container');
            await page.keyboard.press('Space');
            await page.waitForSelector('.tl-toggle-container[aria-pressed=true]');
        }
        await instrument(page);
        const hashes=new Map(), labels=new Map();
        for(const cached of [false,true]) for(let year=2016;year<=2026;year++){
            let state=await select(page,year);
            let invalidation;
            if (!cached) labels.set(year,state.labels);
            if (cached && !state.plans.at(-1)?.cacheHit) {
                // Edge may refine glyph widths after first use. Require proof
                // of a changed obstacle and exactly one successful replay.
                const old=labels.get(year);
                const delta=Math.max(...state.labels.flatMap((box,i)=>box.map((n,j)=>Math.abs(n-old[i][j]))));
                assert(Number.isFinite(delta) && delta>0 && state.labels.length===old.length);
                assert(state.elapsed && state.plans.length===1 && state.plans[0].complete && state.plans[0].totalMs<1000);
                assert.equal(validate(await inspect(page),year,key,state.unit),hashes.get(year));
                const changes=state.labels.flatMap((after,i)=>after.some((n,j)=>n!==old[i][j])?[{before:old[i],after}]:[]);
                invalidation={delta,changes,elapsed:state.elapsed,attempt:state.plans[0]};
                // Repeat the year-to-year transition used in the matrix.
                const previous=year===2016?2026:year-1;
                const adjacent=await select(page,previous);
                assert(adjacent.elapsed && adjacent.plans.length===1 && adjacent.plans[0].cacheHit);
                assert.equal(validate(await inspect(page),previous,key,adjacent.unit),hashes.get(previous));
                invalidation.via={year:previous,elapsed:adjacent.elapsed,attempt:adjacent.plans[0]};
                state=await select(page,year);
            }
            const {plans,plot,elapsed,retries,extra,unit,diagnostics}=state;
            const g=await inspect(page);
            try{
                assert(!state.hidden&&Number(state.active)===year-2016);
                const gutter=width-state.clientWidth; // Mobile innerWidth includes overflowing content.
                assert.equal(gutter,touch?0:15,'Check actual scrollbar space');
                if(width===390)assert.equal(plot,touch?326:311);
                assert(elapsed>0&&plans.length&&plans.at(-1).complete);
                assert(retries<=2&&plans.length===retries+1);
                assert(plans.every(p=>p.computeMs<1000&&p.totalMs<1000));
                assert.equal(plans.at(-1).cacheHit,cached);
                if(cached)assert.equal(retries,0);
                const digest=validate(g,year,key,unit);
                if(!cached)hashes.set(year,digest);
                else assert.equal(digest,hashes.get(year),'Cached geometry changed');
                const row={width,touch,invalidation,gutter,plot,key,year,cached,elapsed:round(elapsed),retries,extra,
                    attempts:plans.map(p=>({ms:round(p.computeMs),total:round(p.totalMs),hit:p.cacheHit,complete:p.complete})),
                    phase:diagnostics.phase,compact:diagnostics.compact,pairs:cached?0:diagnostics.comparisons,
                    count:g.routes.length,hyphens:g.routes.filter(r=>r.lines.some(l=>l.endsWith('-'))).length,
                    longest:round(Math.max(0,...g.routes.map(r=>r.length))),anchor:round(g.anchorLag),digest};
                rows.push(row);
                if(!cached&&!key&&((!touch&&((width===390&&[2019,2023].includes(year))||(width===320&&[2019,2021,2022,2023].includes(year))||(width===1440&&year===2021)))||(touch&&width===390&&year===2023))){
                    await wait(1200);
                    await shot(page,String(year));
                }
            }catch(e){
                console.log(JSON.stringify({year,key,cached,state,ticks:g.ticks,problems:counts(g),routes:g.routes.map(r=>[r.id,r.lines])}));
                throw e;
            }
        }
        console.log(width,touch,key,rows.length);
        await page.close();
    }
    return rows;
};
const checks={};
for(const width of [320,360,375,390,412,430,768,1100,1440,1920]) {
    checks['classic'+width]=matrix(width);
    if(width<600||width===1440)checks['overlay'+width]=matrix(width,true);
}

checks.controls = async ({open,shot}) => {
    const {page}=await open('/',390,844);
    await instrument(page);
    // Force the chapter label to obstruct the entire plot. No legal
    // placement exists. Check the committed geometry well past a third retry.
    await page.evaluate(()=>{
        for(const label of document.querySelectorAll('.tl-v-chapter'))
            label.getBBox=()=>({x:0,y:0,width:10000,height:10000});
    });
    const blocked=await select(page,2023);
    assert(!blocked.elapsed&&blocked.plans.length===3&&blocked.retries===2);
    assert(blocked.plans.every(p=>!p.complete));
    await wait(1450);
    const stable=await page.evaluate(()=>({
        height:document.querySelector('.tl-plot').clientHeight,
        plans:window.runPlans.length, routes:document.querySelectorAll('[data-caption-id]').length
    }));
    assert.deepEqual(stable,{height:blocked.height,plans:3,routes:0});
    await page.keyboard.press('Escape');
    await wait(600);
    await page.evaluate(()=>{
        for(const label of document.querySelectorAll('.tl-v-chapter'))delete label.getBBox;
    });
    const recovered=await select(page,2023);
    assert(recovered.elapsed&&recovered.retries===0);
    const g=await inspect(page);
    validate(g,2023,false,recovered.unit);
    const rejected=[];
    for(const [name,change] of Object.entries({
        missing:c=>c.routes.pop(),
        crossed:c=>{c.routes[0].envelope=c.routes[1].envelope;},
        detached:c=>{c.routes[1].segments[0].a.x+=1;},
        clipped:c=>{c.rects[0].textFits=false;}
    })){
        const c=structuredClone(g);
        change(c);
        assert.throws(()=>validate(c,2023,false,recovered.unit),assert.AssertionError);
        rejected.push(name);
    }
    await page.keyboard.press('Escape');
    await wait(600);
    // Switch before the previous expansion can finish.
    for(const y of [2017,2022,2019]){
        await page.$eval('[data-year-key="'+(y-2016)+'"]',el=>el.focus());
        await page.keyboard.press('Enter');
        await wait(100);
    }
    await page.waitForFunction(()=>window.finished>0);
    await wait(1000);
    const switched=await inspect(page);
    validate(switched,2019,false,recovered.unit);
    await shot(page,'switched');
    return {blocked,stable,recovered,rejected,switched:switched.routes.map(r=>r.id)};
};
const names = process.argv.slice(2).map(x=>x.replace(/^--/,''));
for (const name of names) assert(Object.hasOwn(checks,name),'Unknown check '+name);
const temp = fs.realpathSync(os.tmpdir());
const profile = fs.mkdtempSync(path.join(temp,'portfolio-captions-'));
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
