import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const read = file => fs.readFileSync(file, 'utf8').trim();
const digest = data => createHash('sha256').update(data).digest('hex');
const stamp = '.next/portfolio-export.json';
const pins = JSON.parse(read('package.json')).engines;

function inventory(paths) {
    const files = {};
    function visit(file) {
        const stat = fs.lstatSync(file);
        if (stat.isDirectory()) {
            for (const name of fs.readdirSync(file).sort()) visit(file + '/' + name);
        } else {
            assert(stat.isFile(), 'Unexpected build input or output ' + file);
            files[file] = digest(fs.readFileSync(file));
        }
    }
    paths.forEach(visit);
    return files;
}

function inputs() {
    return inventory(['src', 'public', 'content/press', 'content/contact/contact.json',
        ...['content/contact/images'].filter(f => fs.existsSync(f)),
        'package.json', 'package-lock.json', 'next.config.mjs',
        'tsconfig.json', 'eslint.config.mjs', 'postcss.config.js', 'netlify.toml', '.nvmrc',
        'scripts/static-export.mjs', 'scripts/preview.json',
        ...['.env', '.env.local', '.env.production', '.env.production.local'].filter(f => fs.existsSync(f))]);
}

function outputs(source) {
    const files = inventory(['out']);
    const routes = Object.keys(files).filter(f => /^out\/[^/]+\.html$/.test(f)).sort();
    assert.deepEqual(routes, ['out/404.html', 'out/__forms.html', 'out/collaborate.html', 'out/index.html', 'out/projects.html']);
    const privatePath = /(?:^|\/)(?:\.portfolio-local|\.audit|audit|backups|REVIEW|test|test-samples|dev|REVIEW_UPLOAD\.zip|_redirects)(?:\/|$)/i;
    assert(!Object.keys(files).some(f => privatePath.test(f)), 'Unexpected private or development export');
    for (const [file, hash] of Object.entries(source)) {
        if (file.startsWith('public/')) assert.equal(files['out/' + file.slice(7)], hash, 'Public asset mismatch ' + file);
    }
    return files;
}

function verify(record) {
    assert.equal(record.version, 1);
    assert.deepEqual(record.runtime, pins);
    assert.equal(record.buildId, read('.next/BUILD_ID'), 'Next build changed');
    const source = inputs();
    assert.deepEqual(record.source, source, 'Build inputs changed');
    assert.deepEqual(record.files, outputs(source), 'Export contents changed');
    console.log(JSON.stringify({buildId: record.buildId, built: record.built, runtime: record.runtime,
        source: digest(JSON.stringify(source)), output: digest(JSON.stringify(record.files)),
        files: Object.keys(record.files).length}));
}

try {
    const mode = process.argv[2];
    assert(['build', 'verify'].includes(mode), 'Expected build or verify');
    if (mode === 'build' && fs.existsSync(stamp)) fs.unlinkSync(stamp);
    if (mode === 'verify') assert(fs.existsSync(stamp), 'Unidentified export (missing build record)');
    assert.equal(process.versions.node, pins.node, 'Use Node ' + pins.node);
    assert.equal(read('.nvmrc'), pins.node);
    const host = read('netlify.toml');
    for (const [tool, version] of Object.entries(pins)) {
        assert(host.split(/\r?\n/).some(line => line.trim() === tool.toUpperCase() + '_VERSION = "' + version + '"'),
            'Check Netlify ' + tool + ' version');
    }
    if (mode === 'build') {
        assert.equal(process.env.npm_config_user_agent?.split(' ')[0], 'npm/' + pins.npm, 'Build with npm ' + pins.npm);
        const source = inputs();
        const next = createRequire(import.meta.url).resolve('next/dist/bin/next');
        execFileSync(process.execPath, [next, 'build'], {stdio: 'inherit'});
        const record = {version: 1, built: new Date().toISOString(), runtime: pins,
            buildId: read('.next/BUILD_ID'), source, files: outputs(source)};
        verify(record);
        fs.writeFileSync(stamp, JSON.stringify(record, null, 2) + '\n');
    } else {
        verify(JSON.parse(read(stamp)));
    }
} catch (error) {
    console.error(error.message);
    console.error('Export unavailable. Check the toolchain and run npm run build in an isolated copy before preview.');
    process.exitCode = 1;
}
