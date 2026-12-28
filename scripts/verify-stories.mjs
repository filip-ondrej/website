import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import matter from 'gray-matter';

// Node strips types but needs the extension that Next resolves automatically.
registerHooks({resolve(specifier, context, next) {
    return next(specifier === './storyMarkdown' ? specifier + '.ts' : specifier, context);
}});
const { loadAchievement } = await import('../src/lib/loadAchievement.ts');
const { loadCollaboration } = await import('../src/lib/loadCollaboration.ts');
const read = file => readFileSync(file, 'utf8');
const home = read('out/index.html');
assert.match(home, /<!doctype html/i);
const results = [];
const previous = {fetch, error: console.error};
try {
    for (const [domain, load, field, keys] of [
        ['achievements', loadAchievement, 'title', ['2019-06-sydney', '2023-07-saint-gorazd']],
        ['collaborations', loadCollaboration, 'name', ['mtec', '_template']],
    ]) {
        let requested, errors;
        async function run(key, body, type = 'text/markdown', status = 200) {
            errors = 0;
            requested = null;
            console.error = () => { errors++; };
            globalThis.fetch = async url => {
                requested = url;
                if (body === null) throw Error('Offline');
                return new Response(body, {status, headers: {'Content-Type': type}});
            };
            const record = await load(key);
            assert.equal(requested, '/content/' + domain + '/' + key + '.md');
            return record;
        }
        for (const key of keys) {
            const file = 'content/' + domain + '/' + key + '.md';
            const original = read('public/' + file);
            assert.equal(read('out/' + file), original);
            const {data, content} = matter(original);
            const record = await run(key, original, 'text/markdown; charset=UTF-8');
            assert.equal(errors, 0);
            assert.equal(record.story, content.trim());
            for (const [name, value] of Object.entries(data)) {
                assert.deepEqual(record[name], name === 'established' ? String(value) : value);
            }
            results.push({domain, key, title: record[field], characters: record.story.length, images: record.images.length});
        }
        const yaml = (extra = '', body = '## Heading\n\n**Story**') =>
            '---\n' + field + ': Minimal\n' + extra + '---\n' + body;
        for (const type of ['text/plain', 'Text/Markdown; charset=utf-8', 'text/x-markdown']) {
            const record = await run('minimal', '\uFEFF' + yaml().replaceAll('\n', '\r\n'), type);
            assert.equal(errors, 0);
            assert.equal(record[field], 'Minimal');
            assert.deepEqual(record.images, []);
            assert.match(record.story, /\*\*Story\*\*/);
        }
        const malformed = [
            ['missing', home, 'text/html', 404], ['offline', null], ['partial', yaml(), 'text/plain', 206],
            ['HTML 200', home, 'text/html'], ['disguised homepage', home], ['HTML MIME', yaml(), 'text/html'],
            ['wrong MIME', yaml(), 'application/json'], ['blank', '  '], ['missing frontmatter', 'Story'],
            ['unclosed', '---\n' + field + ': Test'], ['broken YAML', yaml('tags: [\n')],
            ['alternate engine', '---js\n{}\n---\nText'], ['array', '---\n- name\n---\nText'],
            ['missing title', '---\ntags: []\n---\nBody'], ['nontext title', yaml().replace('Minimal', '{}')],
            ['no body', yaml('', ' ')], ['HTML body', yaml('', '<div>Missing</div>')],
            ['embedded document', yaml('', 'Oops\n<HTML lang="en">')], ['bad images', yaml('images: wrong\n')],
            ['nested tag', yaml('tags: [{bad: 1}]\n')], ['bad location', yaml('location: []\n')],
            ['wrong key', yaml((field === 'name' ? 'slug' : 'id') + ': other\n')],
            ['bad metadata', yaml(field === 'name' ? 'established: {}\n' : 'age: old\n')],
            ['bad list', yaml(field === 'name' ? 'outcomes: [{}]\n' : 'metrics: [{}]\n')],
        ];
        for (const [label, ...args] of malformed) {
            const record = await run('invalid', ...args);
            assert.equal(errors, 1, label);
            assert.equal(record[field], field === 'name' ? 'Collaboration Not Found' : 'Achievement Not Found', label);
            assert.equal(record.story, 'Unable to load the full story. Please try again later.', label);
            assert.deepEqual(record.images, []);
        }
        results.push({domain, minimal: 3, rejected: malformed.map(([name]) => name)});
    }
} finally {
    globalThis.fetch = previous.fetch;
    console.error = previous.error;
}
console.log(JSON.stringify(results, null, 2));
