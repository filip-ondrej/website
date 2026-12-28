// Default is the minimum-photo rule. --all also tests the actual exported media over HTTP.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { PROJECTS, PROJECT_MATRIX_PROJECTS, PROJECT_ARCHIVE_MEDIA } from '../src/data/projects.ts';
import { collaborators } from '../src/data/collaborators.ts';
import { filipRealEvents } from '../src/data/graphData.ts';
import { parseStoryMarkdown } from '../src/lib/storyMarkdown.ts';

const all = process.argv.includes('--all');
const report = process.argv.indexOf('--report');
const errors = [], templates = [], media = new Map();
const stories = PROJECTS.map(record => ({domain:'project', ...record}));
const read = file => fs.readFileSync(file, 'utf8');

for (const [domain, links] of [
    ['achievement',filipRealEvents.map(e => e.article)],
    ['collaboration',collaborators.map(c => c.storySlug)],
]) {
    const directory = 'public/content/' + domain + 's/';
    const keys = new Set(links.filter(Boolean));
    for (const file of fs.readdirSync(directory).filter(f => f.endsWith('.md'))) {
        const key = file.slice(0,-3);
        if (key.startsWith('_')) templates.push({domain,key,linked:keys.has(key)});
        else keys.add(key);
    }
    for (const id of keys) {
        if (id.startsWith('_') && !all) continue;
        if (id.startsWith('_')) errors.push({domain,id,code:'LINKED_TEMPLATE'});
        try {
            const {data,content} = parseStoryMarkdown(domain+'s',id,read(directory + id + '.md'));
            stories.push({domain,id,...data,story:content});
        } catch (error) {
            errors.push({domain,id,code:'INVALID_STORY',message:error.message});
        }
    }
}

function add(value, owner, kind = 'image') {
    const src = (value?.src ?? value)?.split('#')[0].trim();
    if (!src || !/^\/(?!\/)/.test(src)) {
        errors.push({owner,src,code:'UNVERIFIED_REFERENCE'});
        return;
    }
    const key = kind + ':' + src;
    if (!media.has(key)) media.set(key,{src,kind,owners:[]});
    media.get(key).owners.push(owner);
}

async function photo(value) {
    const src = (value?.src ?? value)?.split('#')[0].trim();
    if (!src || !/^\/(?!\/)/.test(src)) return false;
    const file = path.resolve('public',src.slice(1));
    if (!file.startsWith(path.resolve('public') + path.sep)) return false;
    try {
        await sharp(file).resize(1,1).raw().toBuffer();
        return true;
    } catch { return false; }
}

for (const {domain,id,images = []} of stories) {
    if (domain === 'collaboration') continue;
    let usable = false;
    for (const value of images) if (await photo(value)) { usable = true; break; }
    if (!usable) errors.push({domain,id,code:'MISSING_HERO_IMAGE'});
}

if (all) {
    for (const record of [...stories,...PROJECT_MATRIX_PROJECTS.map(item => ({domain:'archive',...item}))]) {
        const owner = record.domain + '/' + record.id;
        // Keep a new chapter or media convention from silently escaping this legacy audit.
        if (record.chapters) errors.push({owner,code:'REVIEW_CHAPTER_MEDIA'});
        (record.images || []).forEach((src,i) => add(src, owner + '/slide-' + (i+1)));
        for (const video of record.videos || []) {
            add(video, owner, 'video');
            if (video.poster) add(video.poster, owner);
        }
        for (const doc of record.documents || []) add(doc.href, owner, 'document');
        for (const [,url] of (record.story || '').matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) add(url, owner + '/inline');
        for (const [,kind,index] of (record.story || '').matchAll(/!\[(IMAGE|VIDEO)-(\d+)\]/g)) {
            if (!record[kind.toLowerCase()+'s']?.[Number(index)]) errors.push({owner,kind,index,code:'BAD_MEDIA_INDEX'});
        }
    }
    PROJECT_ARCHIVE_MEDIA.forEach(src => add(src,'mosaic input'));
    for (const c of collaborators) if (c.logo) add(c.logo,c.name);
    const footer = read('src/components/09_ContactFooter.tsx');
    const photos = [...footer.matchAll(/\bsrc:\s*['"]([^'"]+)['"]/g)];
    assert.equal(photos.length,10,'Update the footer inventory');
    for (const [,src] of photos) add(src,'footer');
    add(footer.match(/href:\s*['"](\/cv\/[^'"]+)['"]/)?.[1],'footer','document');

    const {run} = await import('./browser-checks.mjs');
    await run({async mediaAudit({open}) {
        const {page} = await open();
        for (const entry of media.values()) {
            const result = await page.evaluate(async ({src,kind}) => {
                const response = await fetch(src);
                const type = response.headers.get('content-type')?.split(';')[0];
                const status = response.status;
                const expected = kind === 'document' ? 'application/pdf' : kind + '/';
                if (status !== 200 || !type?.startsWith(expected)) return {status,type,error:'STATUS_OR_MIME'};
                if (kind === 'document') {
                    const header = await (await response.blob()).slice(0,5).text();
                    return header === '%PDF-' ? {status,type} : {status,type,error:'INVALID_PDF'};
                }
                const url = URL.createObjectURL(await response.blob());
                try {
                    if (kind === 'video') {
                        const video = document.createElement('video');
                        await new Promise((resolve,reject) => {
                            video.onloadeddata = resolve;
                            video.onerror = reject;
                            video.src = url;
                        });
                        return {status,type,width:video.videoWidth,height:video.videoHeight};
                    }
                    const image = new Image();
                    image.src = url;
                    await image.decode();
                    return {status,type,width:image.naturalWidth,height:image.naturalHeight};
                } catch { return {status,type,error:'DECODE'}; }
                finally { URL.revokeObjectURL(url); }
            }, entry);
            Object.assign(entry,result);
            if (result.error || (entry.kind !== 'document' && !(entry.width && entry.height))) {
                errors.push({src:entry.src,code:result.error || 'ZERO_DIMENSIONS'});
            }
        }
        return {checked:media.size, errors:errors.length};
    }});
}
const result = {scope:all ? 'published references' : 'minimum local photo only',stories:stories.length,
    templates, media:[...media.values()], errors};
const json = JSON.stringify(result,null,2);
if (report >= 0) fs.writeFileSync(process.argv[report+1],json+'\n');
console.log(json);
process.exitCode = errors.length ? 1 : 0;
