import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';

export type PressVideo = {
    id: string;
    order: number;
    year: number;
    title: string;
    shortTitle?: string;
    source: string;
    provider: 'vimeo' | 'youtube';
    videoId: string;
};

// Server only. Pass just the card fields to the statically rendered homepage.
export function readPress(): PressVideo[] {
    const root = join(process.cwd(), 'content', 'press');
    const videos = readdirSync(root, { withFileTypes: true })
        .filter(entry => entry.isDirectory())
        .map(({ name: id }): PressVideo => {
            const file = join(root, id, 'press.md');
            const { data } = matter(readFileSync(file, 'utf8'), { language: 'yaml' });
            const { order, year, title, shortTitle, source, provider, videoId } = data;
            if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) ||
                !Number.isInteger(order) || !Number.isInteger(year) || year < 1000 || year > 9999 ||
                typeof title !== 'string' || !title.trim() || typeof source !== 'string' || !source.trim() ||
                (shortTitle !== undefined && (typeof shortTitle !== 'string' || !shortTitle.trim())) ||
                typeof videoId !== 'string' ||
                !(provider === 'vimeo' && /^[1-9]\d*$/.test(videoId) ||
                  provider === 'youtube' && /^[\w-]{11}$/.test(videoId))) {
                throw new Error('Invalid Press metadata in ' + file + '. Check the slug, order, year, title, optional shortTitle, source, provider and quoted videoId.');
            }
            return { id, order, year, title, shortTitle, source, provider, videoId };
        })
        .sort((a, b) => a.order - b.order);
    if (videos.length !== 5 || videos.some((video, index) => video.order !== index + 1)) {
        throw new Error('Expected five Press records with unique order values 1 through 5.');
    }
    return videos;
}
