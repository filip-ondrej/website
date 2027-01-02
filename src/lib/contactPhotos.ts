import { existsSync } from 'node:fs';
import path from 'node:path';
import contact from '../../content/contact/contact.json';

export const photoDirectory = path.join(process.cwd(), 'content', 'contact', 'images');

export function contactPhotos() {
    return contact.timelineImages
        .filter(({ year, src }) => /^\d{4}$/.test(year) && src === `images/${year}.webp`)
        .map(({ year }) => year + '.webp')
        .filter(name => existsSync(path.join(photoDirectory, name)));
}
