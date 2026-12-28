// Run from frontend with the pinned Node version. Only archive previews use
// these files. The story viewer continues to use project.images verbatim.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {PROJECT_ARCHIVE_MEDIA} from '../src/data/projects.ts';

const sources = [...PROJECT_ARCHIVE_MEDIA, '/images/achievements/sydney-2019/hero-podium.jpg'];
const output = 'public/images/projects/archive/previews';
const manifest = {};
await mkdir(output, {recursive:true});
for (const src of sources) {
    const input = await readFile('public' + src);
    const {width, height} = (await sharp(input).metadata()).autoOrient;
    const slug = path.parse(src).name;
    const id = slug + '-' + createHash('sha256').update(input).digest('hex').slice(0,10);
    // Thin colored CAD lines need the original sampling grid and RGB values.
    const drawing = src === '/images/projects/heat-pump.png';
    const widths = drawing ? [width] : [224, 368, 576, 832, 1152, 1536, 2048, 2560].filter(w => w < width);
    assert(widths.length && !manifest[src], src);
    for (const w of widths) {
        const result = await sharp(input).autoOrient().resize({width:w, withoutEnlargement:true})
            .webp(drawing ? {lossless:true, effort:6} : {quality:92, smartSubsample:true}).toFile(path.join(output, id + '-' + w + '.webp'));
        assert.equal(result.width,w);
        assert(Math.abs(result.height - height * w / width) <= 0.5);
    }
    manifest[src] = {id,width,height,widths};
    console.log(src,width,height,widths.length);
}
await writeFile('src/app/projects/previews.json',JSON.stringify(manifest,null,2) + '\n');
