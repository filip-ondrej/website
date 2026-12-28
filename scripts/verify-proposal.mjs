import fs from 'node:fs';
import assert from 'node:assert/strict';
import {run,wait,hash} from './browser-checks.mjs';

const form='form[name="collaborate"]';
const send=form+' button[type="submit"]';
const failure='Couldn’t confirm submission. Your answers are still here. Please try again.';
const success='Thank you. Your proposal was submitted.';
const data={
    name:'Local Test',email:'local+retry@example.invalid',linkedin:'https://example.invalid/local',
    role:'Other',intent:'Other','custom-role':'Local & role','custom-intent':'Local + test',
    description:'Local test only & café + 100%',reason:'Test keyboard retry'
};
async function fill(page,values=data){
    for(const [id,value] of Object.entries(values)){
        const selector=form+' #'+id;
        await page.focus(selector);
        if(id==='role'||id==='intent'){
            await page.keyboard.press(value==='Other'?'End':'Home');
            await page.keyboard.press('Enter');
        }else await page.keyboard.sendCharacter(value);
    }
}
async function locate(page){
    await page.$eval(send,b=>b.scrollIntoView({block:'center'}));
    await page.keyboard.press('Tab');
    assert(await page.$eval(send,b=>document.activeElement===b));
    await wait(650);
}
async function state(page){
    return page.$eval(form,f=>{
        const btn=f.querySelector('button[type=submit]'),field=f.querySelector('fieldset');
        const current=document.activeElement;
        const measure=n=>{
            const {x,y,width,height}=n.getBoundingClientRect();
            return [x,y+scrollY,width,height];
        };
        return {focus:current===btn?'submit':current.id||current.tagName,focusVisible:btn.matches(':focus-visible'),
            status:f.querySelector('[role=status]').textContent,disabled:btn.disabled,locked:field.disabled,
            busy:field.getAttribute('aria-busy'),action:btn.getAttribute('aria-label'),y:scrollY,
            values:Object.fromEntries(new FormData(f)),rect:measure(btn),form:measure(f),
            controls:[...f.querySelectorAll('fieldset input:not([type=hidden]),[role=combobox],textarea')].map(measure),
            motion:getComputedStyle(btn).transitionDuration,arrow:btn.querySelector('svg') !== null,
            overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
    });
}
async function settled(page,message,timeout=6000){
    await page.waitForFunction((form,message)=>document.querySelector(form+' [role=status]').textContent===message,{timeout},form,message);
    await wait(650);
    return state(page);
}

const checks={};
const sending='Sending your proposal…';
const expected=values=>({'form-name':'collaborate','bot-field':'',...values});
const rejected={status:503,contentType:'text/plain',body:'Intercepted local error'};
const accepted={status:200,contentType:'text/plain',body:'Intercepted local success fixture'};
const definition=fs.readFileSync('out/__forms.html','utf8');
async function scene(open,width=1440,touch=false){
    const requests=[],posts=[],failed=[];
    const height=width<640?844:900;
    const {page}=await open('/collaborate',width,height,1,'',{},{
        touch,
        proposal:req=>{
            requests.push(req);
            const encoded=req.postData();
            posts.push({path:new URL(req.url()).pathname,contentType:req.headers()['content-type'],
                hash:hash(encoded),fields:[...new URLSearchParams(encoded).keys()]});
        },
        prepare:async p=>p.on('requestfailed',r=>{
            if(r.method()==='POST')failed.push(r.failure().errorText);
        })
    });
    await page.$eval(form,f=>{
        window.liveNode=f.querySelector('[role=status]');
        window.messages=[];
        new MutationObserver(()=>window.messages.push(window.liveNode.textContent))
            .observe(window.liveNode,{subtree:true,characterData:true,childList:true});
    });
    async function pending(n,values=data){
        await page.waitForFunction(sel=>document.querySelector(sel).disabled,{},send);
        for(let i=0;i<100&&requests.length<n;i++)await wait(20);
        assert.equal(requests.length,n);
        const req=requests[n-1],info=posts[n-1];
        assert.equal(info.path,'/__forms.html');
        assert.equal(info.contentType,'application/x-www-form-urlencoded');
        const params=new URLSearchParams(req.postData());
        assert.deepEqual(Object.fromEntries(params),expected(values));
        assert.equal(params.size,Object.keys(expected(values)).length);
        const busy=await state(page);
        assert(busy.locked&&busy.busy==='true'&&busy.action==='SENDING…'&&busy.status===sending);
        return req;
    }
    async function summary(n){
        await wait(100);
        assert.equal(posts.length,n);
        const messages=await page.$eval(form,f=>{
            if(f.querySelectorAll('[role=status]').length!==1||window.liveNode!==f.querySelector('[role=status]'))
                throw Error('Status node replaced');
            return window.messages;
        });
        return {posts,failed,messages};
    }
    return {page,height,pending,summary};
}
async function feedback(page,message){
    const session=await page.createCDPSession();
    try{
        const {nodes}=await session.send('Accessibility.getFullAXTree');
        const status=nodes.find(n=>n.role.value==='status'&&!n.ignored);
        assert(status,'Missing live status');
        const attrs=Object.fromEntries(status.properties.map(p=>[p.name,p.value.value]));
        assert.equal(attrs.live,'polite');
        assert.equal(attrs.atomic,true);
        const text=nodes.filter(n=>status.childIds.includes(n.nodeId)).map(n=>n.name?.value).join('');
        assert.equal(text,message);
        return {text,live:attrs.live,atomic:attrs.atomic};
    }finally{await session.detach()}
}
function checkRetry(before,after){
    assert.deepEqual(after.values,before.values);
    assert(!after.disabled&&!after.locked&&after.busy==='false');
    assert.equal(after.action,'SUBMIT PROPOSAL');
    assert.equal(after.status,failure);
    assert.equal(after.focus,'submit');
    assert(after.focusVisible);
    assert.equal(after.y,before.y);
    assert.equal(after.arrow,false);
    assert(after.overflow<=0);
}
async function burst(page){
    await page.$eval(form,f=>{f.requestSubmit();f.requestSubmit()});
}
async function repeated(page){
    await burst(page);
    await page.$eval(send,b=>b.click());
    await page.keyboard.press('Enter');
    await wait(100);
}
async function matrix({open,shot},widths){
    const rows=[];
    for(const width of widths){
        const {page,height,pending,summary}=await scene(open,width,width<640);
        await fill(page);
        await locate(page);
        const before=await state(page);
        assert.deepEqual(before.values,expected(data));
        assert.equal(before.focus,'submit');
        if([1440,390].includes(width))await shot(page,'ready-'+width);
        await page.keyboard.press('Enter');
        const first=await pending(1);
        const busy=await feedback(page,sending);
        await repeated(page);
        await first.respond(rejected);
        const after=await settled(page,failure);
        checkRetry(before,after);
        assert(after.rect[1]-after.y>0 && after.rect[1]-after.y+after.rect[3]<=height);
        assert.equal(after.controls[0][1]===after.controls[1][1],width>=640);
        assert.equal(after.controls[5][1]===after.controls[6][1],width>=640);
        const error=await feedback(page,failure);
        if([1440,390,320,640,1100].includes(width))await shot(page,'error-'+width);
        await page.keyboard.press('Space');
        const retry=await pending(2);
        await repeated(page);
        await retry.respond(accepted);
        const sent=await settled(page,success);
        assert(sent.locked&&sent.disabled&&sent.busy==='false'&&sent.action==='SUBMITTED');
        const done=await feedback(page,success);
        await repeated(page);
        const result=await summary(2);
        assert.equal(result.posts[0].hash,result.posts[1].hash);
        assert.deepEqual(result.messages,[sending,failure,sending,success]);
        rows.push({width,before,after,sent,accessibility:[busy,error,done],...result});
        console.log(width,after.focus,after.y,result.posts.length);
        await page.close();
    }
    return rows;
}
checks.primary=ctx=>matrix(ctx,[1440,390]);
checks.responsive=ctx=>matrix(ctx,[320,639,640,768,1099,1100,1360]);
checks.network=async({open})=>{
    const {page,pending,summary}=await scene(open,390,true);
    const limits={'custom-role':50,'custom-intent':50,description:500,reason:200};
    const values={...data};
    const clipped={...data};
    for(const [key,n] of Object.entries(limits)){
        values[key]=key.padEnd(n+5,'x');
        clipped[key]=values[key].slice(0,n);
    }
    await fill(page,values);
    await locate(page);
    const before=await state(page);
    assert.deepEqual(before.values,expected(clipped));
    const counters=await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('form [maxlength]')].map(n=>
        [n.name,[n.maxLength,document.getElementById(n.id+'-count').textContent]])));
    for(const [key,n] of Object.entries(limits))assert.deepEqual(counters[key],[n,n+' / '+n]);
    const rows=[];
    for(const kind of ['reset','static definition','Next fallback','timeout']){
        const start=Date.now();
        if(kind==='reset')await burst(page);
        else await page.keyboard.press('Enter');
        const req=await pending(rows.length+1,clipped);
        await repeated(page);
        if(kind==='reset')await req.abort('connectionreset');
        if(kind==='static definition'||kind==='Next fallback'){
            const body=kind==='static definition'?definition:fs.readFileSync('out/index.html','utf8');
            await req.respond({status:200,contentType:'text/html',body});
        }
        // A request left intercepted cannot reach a server. Let the real
        // AbortSignal timeout elapse without patching the browser clock.
        const after=await settled(page,failure,25000);
        checkRetry(before,after);
        const elapsed=Date.now()-start;
        if(kind==='timeout')assert(elapsed>=20000);
        rows.push({kind,elapsed,focus:after.focus,y:after.y,status:after.status});
    }
    const result=await summary(4);
    assert.equal(new Set(result.posts.map(p=>p.hash)).size,1);
    assert(result.failed.some(s=>s.includes('RESET')));
    return {counters,rows,...result};
};
checks.origin=async({open})=>{
    const {page,pending,summary}=await scene(open,390,true);
    await fill(page);
    await page.$eval('#email',n=>{n.scrollIntoView({block:'center'});n.focus()});
    await wait(400);
    const start=await state(page);
    await page.keyboard.press('Enter');
    const first=await pending(1);
    // An implicit submit above the fold reveals the clipped action group once.
    const revealed=await page.$eval(form+' [role=status]',status=>{
        const {top,bottom}=status.parentElement.getBoundingClientRect();
        return {y:scrollY,visible:top>=0 && bottom<=innerHeight};
    });
    assert(revealed.visible && revealed.y>start.y);
    await first.abort('internetdisconnected');
    const implicit=await settled(page,failure);
    checkRetry({...start,y:revealed.y},implicit);
    await page.keyboard.press('Enter');
    const second=await pending(2);
    await page.keyboard.press('Tab');
    await wait(450);
    const before=await page.evaluate(()=>{
        window.outside=document.activeElement;
        return {outside:!window.outside.closest('form')&&window.outside!==document.body,
            tag:window.outside.tagName,scrollY};
    });
    assert(before.outside);
    await second.respond(rejected);
    const after=await settled(page,failure);
    assert(await page.evaluate(()=>window.outside===document.activeElement));
    assert.equal(after.y,before.scrollY);
    await page.focus('#reason');
    await page.keyboard.sendCharacter('!');
    assert.equal((await state(page)).status,'');
    await locate(page);
    await page.keyboard.press('Space');
    await (await pending(3,{...data,reason:data.reason+'!'})).respond(accepted);
    await settled(page,success);
    return {start,implicit,before,after,...await summary(3)};
};
checks.validation=async({open})=>{
    const {page,pending,summary}=await scene(open);
    await page.focus(send);
    await page.keyboard.press('Enter');
    const empty=await state(page);
    assert.equal(empty.focus,'name');
    assert.equal(empty.status,'Please complete all required fields');
    await fill(page,{name:'Test',email:'invalid'});
    await page.keyboard.press('Enter');
    const invalid=await state(page);
    assert.equal(invalid.focus,'email');
    assert.equal(await page.$eval('#email-error',e=>e.textContent),'Invalid email');
    await page.keyboard.down('Control');
    await page.keyboard.press('a');
    await page.keyboard.up('Control');
    const rest={...data};
    delete rest.name;
    delete rest.linkedin;
    await fill(page,rest);
    await page.focus('#role');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    const same=await state(page);
    assert.equal(same.values['custom-role'],data['custom-role']);
    assert.equal(same.values['custom-intent'],data['custom-intent']);
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    const changed=await state(page);
    assert(!('custom-role' in changed.values)&&!('custom-intent' in changed.values));
    assert.equal(changed.values.intent,'');
    await page.focus(send);
    await page.keyboard.press('Enter');
    assert.equal((await state(page)).focus,'intent');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.focus(send);
    await page.keyboard.press('Enter');
    assert.equal((await state(page)).focus,'custom-intent');
    await page.focus('#intent');
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await summary(0);
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    await page.focus(send);
    const valid=await state(page);
    assert.equal(valid.motion,'0s');
    assert.equal(valid.values.linkedin,'');
    assert.equal(valid.values.role,'Engineer / Maker');
    assert.equal(valid.values.intent,'Propose an idea');
    assert(!('custom-intent' in valid.values));
    await page.keyboard.press('Enter');
    const req=await pending(1,{name:'Test',email:data.email,linkedin:'',role:'Engineer / Maker',
        intent:'Propose an idea',description:data.description,reason:data.reason});
    await req.respond(rejected);
    const retry=await settled(page,failure);
    checkRetry(valid,retry);
    assert.equal(retry.motion,'0s');
    const fields=await page.evaluate(html=>{
        const doc=new DOMParser().parseFromString(html,'text/html');
        const f=doc.querySelector('form[name="collaborate"][data-netlify="true"][netlify-honeypot="bot-field"]');
        if(!f||!f.hidden||f.method!=='post'||f.elements.email.type!=='email')throw Error('Static contract');
        return [...f.elements].map(el=>el.name).sort();
    },definition);
    assert.deepEqual(fields,['bot-field',...Object.keys(data)].sort());
    assert.equal(hash(definition),hash(fs.readFileSync('public/__forms.html')));
    return {empty,invalid,same,changed,valid,retry,fields,definitionHash:hash(definition),...await summary(1)};
};

checks.controls=async({open})=>{
    const rows=[];
    for(const width of [390,1440]){
        const {page,height,pending,summary}=await scene(open,width,width===390);
        await fill(page);
        // Follow the last answer with a real Tab, without centering the button.
        await page.keyboard.press('Tab');
        await wait(750);
        const start=await state(page);
        assert.equal(start.focus,'submit');
        await page.$eval(form,f=>{
            window.wave=[];
            new MutationObserver(records=>{
                for(const {target} of records)if(target.type==='submit')window.wave.push(target.dataset.flickering);
            }).observe(f,{subtree:true,attributes:true,attributeFilter:['data-flickering']});
        });
        await burst(page);
        const req=await pending(1);
        await req.respond(rejected);
        const retry=await settled(page,failure);
        checkRetry(start,retry);
        const top=retry.rect[1]-retry.y;
        assert(top>0&&top+retry.rect[3]<=height,'Retry outside viewport at '+width+' y='+top);
        const motion=await page.$eval(send,b=>({
            wave:window.wave,lift:new DOMMatrix(getComputedStyle(b).transform).m42
        }));
        assert(motion.wave.includes('true')&&motion.wave.at(-1)==='false');
        assert.equal(motion.lift,-1);
        const result=await summary(1);
        await page.$eval(send,b=>b.blur());
        const lost=await state(page);
        assert.equal(lost.focus,'BODY');
        assert.throws(()=>checkRetry(start,lost),assert.AssertionError);
        await page.focus(send);
        await page.$eval('#name',n=>{n.value=''});
        const cleared=await state(page);
        assert.equal(cleared.values.name,'');
        assert.throws(()=>checkRetry(start,cleared),assert.AssertionError);
        rows.push({width,top,scrollY:retry.y,motion,burstCount:result.posts.length,
            detected:{lostFocus:lost.focus,erasedName:cleared.values.name}});
        await page.close();
    }
    return rows;
};
const names=process.argv.slice(2).map(s=>s.replace(/^--/,''));
for(const name of names)assert(Object.hasOwn(checks,name),'Unknown group '+name);
await run(names.length?Object.fromEntries(names.map(name=>[name,checks[name]])):checks,
    {userDataDir:process.env.PROPOSAL_CHECK_PROFILE});
