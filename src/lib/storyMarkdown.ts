import matter from 'gray-matter';

type Domain = 'achievements' | 'collaborations';
const fields = {
    achievements: ['id', 'title', 'date', 'location', 'hook', 'pullQuote', 'challenge', 'outcome', 'insight'],
    collaborations: ['slug', 'name', 'description', 'duration', 'role', 'location', 'established'],
};
const documentTag = /<!doctype\s+html\b|<\/?(?:html|head|body|script|title|meta|iframe)\b/i;

export function parseStoryMarkdown(domain: Domain, key: string, source: string) {
    const markdown = source.replace(/^\uFEFF/, '');
    // Only accept the site's YAML delimiter. Never select an engine from a response.
    const close = markdown.indexOf('\n---');
    if (!/^---\r?\n/.test(markdown) || close < 0 || !/^\n---(?:\r?\n|$)/.test(markdown.slice(close))
        || markdown.includes('\0') || documentTag.test(markdown)) {
        throw new Error('Invalid story document');
    }

    // Passing options also bypasses gray-matter's cache of partially parsed files.
    const { data, content } = matter(markdown, { language: 'yaml' });
    const achievement = domain === 'achievements';
    const identity = achievement ? 'id' : 'slug';
    const title = achievement ? 'title' : 'name';
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        (data[identity] !== undefined && data[identity] !== key) ||
        typeof data[title] !== 'string' || !data[title].trim() ||
        !content.trim() || /^\s*<\/?[a-z][\w-]*(?:\s|\/?>)/i.test(content)) {
        throw new Error('Missing or unexpected story record');
    }

    if (!achievement && Number.isInteger(data.established)) data.established = String(data.established);
    if (achievement && data.age !== undefined && !Number.isFinite(data.age)) throw new Error('Invalid age');
    for (const field of fields[domain]) {
        if (data[field] !== undefined && typeof data[field] !== 'string') throw new Error('Invalid ' + field);
    }
    const lists = achievement ? ['images', 'videos', 'tags', 'metrics'] : ['images', 'tags', 'outcomes'];
    for (const field of lists) {
        const value = data[field];
        if (value !== undefined && (!Array.isArray(value) ||
            !value.every(item => typeof item === 'string' && item.trim()))) throw new Error('Invalid ' + field);
    }
    return { data, content };
}

export async function fetchStoryMarkdown(domain: Domain, key: string) {
    if (!/^[\w-]+$/.test(key)) throw new Error('Invalid story key');
    const response = await fetch('/content/' + domain + '/' + key + '.md');
    const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    if (response.status !== 200 || !type || !['text/markdown', 'text/plain', 'text/x-markdown'].includes(type)) {
        throw new Error('Unexpected story response ' + response.status + ' ' + type);
    }
    return parseStoryMarkdown(domain, key, await response.text());
}
