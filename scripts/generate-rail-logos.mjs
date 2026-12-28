import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';
import { collaborators } from '../src/data/collaborators.ts';

// Retain the SVG renderer's masks, transforms and clipping. Re-encode only
// opaque, unprofiled embedded PNGs, keeping the smaller lossless stream.
const verify = process.argv.includes('--check');
const names = new Set(collaborators.map(c => c.logo).filter(Boolean));
const outputs = {};
const rgba = bytes => sharp(bytes).ensureAlpha().raw().toBuffer();
function emit(file, data) {
    if (verify) assert(fs.readFileSync(file).equals(Buffer.from(data)), 'Stale ' + file);
    else fs.writeFileSync(file, data);
}

if (!verify) fs.mkdirSync('public/logos/rail', { recursive: true });
for (const url of names) {
    if (!/^\/logos\/[\w-]+\.svg$/.test(url)) continue;
    const original = fs.readFileSync('public' + url, 'utf8');
    let reduced = original;
    let count = 0;
    for (const [uri, data] of original.matchAll(/data:image\/png;base64,([\w+/=]+)/g)) {
        const png = Buffer.from(data, 'base64');
        const info = await sharp(png).metadata();
        if (info.hasProfile || info.hasAlpha || info.depth !== 'uchar') continue;
        const webp = await sharp(png).webp({lossless: true, effort: 6}).toBuffer();
        const next = 'data:image/webp;base64,' + webp.toString('base64');
        if (next.length >= uri.length) continue;
        assert((await rgba(png)).equals(await rgba(webp)), 'Different pixels in ' + url);
        reduced = reduced.replace(uri, next);
        count++;
    }
    if (!count) continue;
    const target = url.replace('/logos/', '/logos/rail/');
    emit('public' + target, reduced);
    outputs[url] = target;
    console.log(url, count, Buffer.byteLength(original), Buffer.byteLength(reduced));
}
emit('src/data/railLogos.json', JSON.stringify(outputs, null, 2) + '\n');
