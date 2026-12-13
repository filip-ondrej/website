// Source-preserving, deterministic archive collage. Node >=22.18 supports the
// erasable TypeScript data import; no browser downloads the original sources.
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { PROJECT_ARCHIVE_MEDIA } from '../src/data/projects.ts';

const root = path.resolve(import.meta.dirname, '..');
const output = path.join(root, 'public/images/projects/archive');
const grid5 = process.argv.includes('--grid-5x5');
const square = grid5 || process.argv.includes('--square');
const rows = grid5 ? 5 : 4;
const tileHeight = grid5 ? 320 : square ? 400 : 225;
await mkdir(output, { recursive: true });
const tiles = await Promise.all(Array.from({ length: 5 * rows }, async (_, index) => {
    const source = PROJECT_ARCHIVE_MEDIA[index % PROJECT_ARCHIVE_MEDIA.length];
    return {
        input: await sharp(path.join(root, 'public', source)).rotate()
            .resize(320, tileHeight, { fit: 'cover', position: 'centre' }).toBuffer(),
        left: index % 5 * 320,
        top: Math.floor(index / 5) * tileHeight,
    };
}));
const collage = await sharp({ create: { width: 1600, height: tileHeight * rows, channels: 3, background: '#000' } })
    .composite(tiles).png().toBuffer();
for (const width of [800, 1600]) {
    const file = path.join(output, `mosaic-${grid5 ? '5x5-' : square ? 'square-' : ''}${width}.webp`);
    await sharp(collage).resize(width).webp({ quality: 76, effort: 5 }).toFile(file);
    console.log(`${path.relative(root, file)}: ${(await stat(file)).size} bytes`);
}
