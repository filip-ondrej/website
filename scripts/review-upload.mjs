import {checkGuides} from './review-links.mjs';
/** Lightweight upload selection and ZIP writer. Node built-ins only. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import crypto from 'node:crypto';

const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const glob = pattern => new RegExp('^' + pattern.split('**').map(part => part.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')).join('.*') + '$');
const image = name => /\.(?:png|jpe?g|webp|avif|gif|svg)$/i.test(name);
const viewport = name => name.match(/(\d{3,5})x(\d{3,5})/);
const sheet = name => /(?:contact[-_ ]?sheet|comparison)/i.test(path.basename(name));
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
});
function crc32(data) {
    let crc = 0xffffffff;
    for (const byte of data) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
}

// Small, standard ZIP32 archive: UTF-8 paths, lossless deflate, no dependencies.
function zip(files) {
    const locals = [], directory = [];
    let offset = 0;
    const now = new Date(), time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    for (const [name, data] of files) {
        const encoded = Buffer.from(name), compressed = deflateRawSync(data, { level: 9 });
        const crc = crc32(data), header = Buffer.alloc(30), central = Buffer.alloc(46);
        header.writeUInt32LE(0x04034b50); header.writeUInt16LE(20, 4); header.writeUInt16LE(0x800, 6);
        header.writeUInt16LE(8, 8); header.writeUInt16LE(time, 10); header.writeUInt16LE(date, 12);
        header.writeUInt32LE(crc, 14); header.writeUInt32LE(compressed.length, 18); header.writeUInt32LE(data.length, 22); header.writeUInt16LE(encoded.length, 26);
        central.writeUInt32LE(0x02014b50); central.writeUInt16LE(20, 4); header.copy(central, 6, 4, 30);
        central.writeUInt32LE(offset, 42);
        locals.push(header, encoded, compressed); directory.push(central, encoded);
        offset += header.length + encoded.length + compressed.length;
    }
    const size = directory.reduce((n, b) => n + b.length, 0), end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50); end.writeUInt16LE(files.size, 8); end.writeUInt16LE(files.size, 10);
    end.writeUInt32LE(size, 12); end.writeUInt32LE(offset, 16);
    return Buffer.concat([...locals, ...directory, end]);
}

function readZip(data) {
    const files = new Map();
    let offset = 0;
    while (data.readUInt32LE(offset) === 0x04034b50) {
        const size = data.readUInt32LE(offset + 18), length = data.readUInt16LE(offset + 26), extra = data.readUInt16LE(offset + 28);
        const name = data.subarray(offset + 30, offset + 30 + length).toString('utf8');
        if (path.posix.isAbsolute(name) || name.split('/').includes('..') || files.has(name)) throw Error('Unsafe/duplicate ZIP entry: ' + name);
        const start = offset + 30 + length + extra, content = inflateRawSync(data.subarray(start, start + size));
        if (content.length !== data.readUInt32LE(offset + 22) || crc32(content) !== data.readUInt32LE(offset + 14)) throw Error('ZIP integrity failure: ' + name);
        files.set(name, content); offset = start + size;
    }
    if (data.readUInt32LE(offset) !== 0x02014b50 || data.readUInt32LE(data.length - 22) !== 0x06054b50 || data.readUInt16LE(data.length - 12) !== files.size) throw Error('Incomplete ZIP directory');
    return files;
}

function markdownProse(text, transform) {
    let fence = null;
    return text.split('\n').map(line => {
        const marker = line.match(/^\s*(`{3,}|~{3,})/);
        if (marker) { if (!fence) fence = marker[1][0]; else if (marker[1][0] === fence) fence = null; return line; }
        return fence ? line : line.split(/(`+[^`]*`+)/g).map(part => part.startsWith('`') ? part : transform(part)).join('');
    }).join('\n');
}
const local = ref => !/^(?:#|data:|https?:|mailto:|tel:)/i.test(ref);
const resolve = (file, ref) => path.posix.normalize(path.posix.join(path.posix.dirname(file), decodeURIComponent(ref.replace(/^<|>$/g, '').split(/[?#]/)[0])));
const relative = (file, target) => path.posix.relative(path.posix.dirname(file), target) || '.';
function hasTarget(files, target) {
    return files.has(target) || [...files.keys()].some(name => name.startsWith(target.replace(/\/$/, '') + '/'));
}
function checkLinks(files) {
    checkGuides([...files.keys()].filter(f => /^docs\/[^/]+\.md$/.test(f)), f => files.get(f).toString('utf8'));
    let count = 0;
    for (const [file, data] of files) {
        if (!/\.(?:html|css)$/i.test(file)) continue;
        const text = data.toString('utf8');
        const html = /\.html$/i.test(file);
        const base = html && text.match(/<base\s+href=["']([^"']+)["']/i)?.[1];
        const refs = html ? text.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)
            : text.matchAll(/(?:url\(\s*["']?|@import\s+["'])([^\s)'";]+)/gi);
        for (const [, ref] of refs) {
            if (!local(ref) || ref.includes('${')) continue;
            const from = base && base !== ref ? resolve(file, base) + '/index.html' : file;
            const target = resolve(from, ref);
            if (target.startsWith('../') || !hasTarget(files, target)) throw Error('Broken upload asset: ' + file + ' -> ' + ref);
            count++;
        }
    }
    for (const [file, data] of files) if (file.endsWith('.md')) markdownProse(data.toString('utf8'), prose => {
        for (const match of prose.matchAll(/!?\[[^\]\n]*\]\((<[^>]+>|[^\s)]+)\)/g)) {
            const ref = match[1];
            if (!local(ref.replace(/^<|>$/g, ''))) continue;
            const target = resolve(file, ref);
            if (target.startsWith('../') || !hasTarget(files, target)) throw Error('Broken upload link: ' + file + ' -> ' + ref);
            count++;
        }
        return prose;
    });
    return count;
}

function changedFiles(root) {
    const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }).split('\0').filter(Boolean);
    return new Set([...git(['diff', '--name-only', '-z', 'HEAD', '--']), ...git(['ls-files', '--others', '--exclude-standard', '-z'])]);
}

export function createReviewUpload({ root, review, config }) {
    const full = JSON.parse(fs.readFileSync(path.join(review, 'MANIFEST.json'), 'utf8'));
    const options = config.upload || {}, targetBytes = options.targetBytes || 20_000_000;
    const changed = changedFiles(root), files = new Map(), excluded = [], duplicate = new Map(), imageHashes = new Map();
    // A task-start comparison can separate this stage from earlier approved
    // work still uncommitted in the same checkout. Future task IDs fall back
    // to Git automatically; this is not a permanent source filename allowlist.
    const report = options.implementationChanges;
    let implementationChanged = changed;
    if (report?.taskId === config.task.id) {
        if (!full.files.some(entry => entry.path === report.path)) throw Error('Missing implementation change report');
        implementationChanged = new Set(JSON.parse(fs.readFileSync(path.join(review, report.path), 'utf8')).changed);
    }
    const patterns = (options.exclude || []).map(rule => ({ ...rule, regex: glob(rule.pattern) }));
    const selected = [];
    // Unknown names/types are included by default. Only documented semantic
    // exclusions, unchanged implementation, and repeated screenshot series drop.
    for (const entry of full.files) {
        let reason = patterns.find(rule => rule.regex.test(entry.path))?.reason;
        if (!reason && entry.path.startsWith('deliverables/implementation/') && entry.source && !implementationChanged.has(entry.source)) reason = 'Unchanged implementation source/configuration for the current review scope';
        if (reason) { excluded.push({ path: entry.path, reason }); continue; }
        selected.push(entry);
    }
    const omitShots = new Set();
    for (const rule of options.screenshotSeries || []) {
        const shots = selected.filter(e => e.path.startsWith(rule.directory + '/') && image(e.path) && viewport(e.path));
        const series = Map.groupBy(shots, e => e.path.replace(/\d{3,5}x\d{3,5}/, '{viewport}').replace(/-(?:section|full)(?=\.)/, ''));
        for (const members of series.values()) {
            const widths = [...new Set(members.map(e => Number(viewport(e.path)[1])))];
            const wanted = new Set((rule.widths || []).map(w => widths.reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a)));
            for (const width of widths) {
                const variants = members.filter(e => Number(viewport(e.path)[1]) === width).sort((a, b) => Number(/-(?:section|full)\./.test(b.path)) - Number(/-(?:section|full)\./.test(a.path)) || a.path.localeCompare(b.path));
                for (const entry of variants) if (!wanted.has(width) || entry !== variants[0]) omitShots.add(entry.path);
            }
        }
    }
    for (const entry of selected) {
        if (omitShots.has(entry.path)) { excluded.push({ path: entry.path, reason: 'Redundant viewport/section capture; comparison sheets and representative originals retained' }); continue; }
        const data = fs.readFileSync(path.join(review, entry.path));
        if (image(entry.path) && imageHashes.has(entry.sha256)) {
            duplicate.set(entry.path, imageHashes.get(entry.sha256));
            excluded.push({ path: entry.path, reason: 'Byte-identical image already included' }); continue;
        }
        if (image(entry.path)) imageHashes.set(entry.sha256, entry.path);
        files.set(entry.path, data);
    }
    // These describe the compact archive, not the complete local REVIEW export.
    const note = 'UPLOAD_NOTES.md';
    files.set(note, Buffer.from('# Lightweight external review upload\n\nStart with [LATEST.md](LATEST.md). This is a selected companion to the full local REVIEW export, not a second source of truth or a runnable site checkout. Canonical docs, current review Markdown, design specifications, dimensions/measurements, changed source, comparison sheets and representative original-resolution evidence are retained. Images are never downsampled. Unknown deliverable filenames/types join automatically unless an explicit semantic exclusion applies.\n\n## Selection\n\nOriginal media/font copies, unchanged implementation, superseded executable prototypes, raw diagnostics and redundant screenshots are omitted. Links to omitted captures use an included comparison sheet where possible, labelled accordingly; other omissions link here. Prior execution commands and import statements are provenance, not instructions to build this partial source snapshot. MANIFEST.json lists archive hashes, source REVIEW hashes and every omission. VERIFICATION.json describes this archive.\n\n## Visual evidence\n\n' + [...files.keys()].filter(name => image(name)).map(name => `- [${name}](${name})`).join('\n') + '\n'));
    const changedSource = full.files.filter(e => e.source && changed.has(e.source) && files.has(e.path));
    files.set('CHANGED_FILES.md', Buffer.from('# Included changed source and workflow files\n\n' + (implementationChanged !== changed ? `Implementation selection uses the current task-start change report: [report](${report.path}). Earlier approved implementation is excluded from this upload. Other registered export/workflow inputs use Git HEAD differences and untracked files.\n\n` : 'Selection uses Git HEAD differences (staged and unstaged) plus untracked files in registered REVIEW roots. Unchanged implementation is excluded.\n\n') + changedSource.filter(e => !e.path.startsWith('docs/')).map(e => `- [${e.source}](${e.path})`).join('\n') + '\n'));
    files.set('MANIFEST.json', Buffer.from('{}')); files.set('VERIFICATION.json', Buffer.from('{}'));
    const rewrites = [];
    for (const [name, data] of files) if (name.endsWith('.md')) {
        let text = data.toString('utf8');
        text = markdownProse(text, prose => prose.replace(/(!?)\[([^\]\n]*)\]\((<[^>]+>|[^\s)]+)\)/g, (original, embedded, label, ref) => {
            if (!local(ref.replace(/^<|>$/g, ''))) return original;
            const target = resolve(name, ref);
            if (hasTarget(files, target)) return original;
            let substitute = duplicate.get(target);
            // Find the closest retained comparison sheet; never silently relabel
            // a reduced sheet as the omitted original-resolution screenshot.
            if (!substitute && image(target)) {
                let dir = path.posix.dirname(target);
                const kind = path.posix.basename(target).startsWith('matrix') ? 'matrix' : path.posix.basename(target).startsWith('section') ? 'section' : 'projects';
                while (dir !== '.') {
                    substitute = [...files.keys()].find(candidate => path.posix.dirname(candidate) === dir && image(candidate) && sheet(candidate) && path.posix.basename(candidate).startsWith(kind));
                    if (substitute) break;
                    dir = path.posix.dirname(dir);
                }
            }
            const destination = substitute || note;
            rewrites.push({ document: name, omittedTarget: target, replacement: destination });
            return `[${label} (${substitute ? 'included comparison/duplicate' : 'excluded from upload; selection notes'})](${relative(name, destination)}${substitute ? '' : '#selection'})`;
        }));
        if (['LATEST.md', 'EXPORT_NOTES.md'].includes(name)) text = '> Lightweight upload selection. See [UPLOAD_NOTES.md](UPLOAD_NOTES.md) for included evidence and exclusions.\n\n' + text;
        files.set(name, Buffer.from(text));
    }
    const manifest = { task: config.task.id, generatedAt: new Date().toISOString(), selection: 'Default include with explicit exclusions; changed implementation only', targetBytes, files: [...files].filter(([name]) => !['MANIFEST.json', 'VERIFICATION.json'].includes(name)).map(([name, data]) => ({ path: name, bytes: data.length, sha256: sha(data), reviewSha256: full.files.find(e => e.path === name)?.sha256 })), excluded, rewrittenLinks: rewrites };
    files.set('MANIFEST.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'));
    const links = checkLinks(files);
    files.set('VERIFICATION.json', Buffer.from(JSON.stringify({ task: config.task.id, files: files.size, localReferencesChecked: links, brokenReferences: 0, targetBytes, productionTestsRepeated: Boolean(config.task.productionTestsRepeated), note: 'ZIP CRCs and payload SHA-256 are checked during export/verify; this file and MANIFEST do not hash themselves.' }, null, 2) + '\n'));
    const buffer = zip(files), archive = path.join(review, 'REVIEW_UPLOAD.zip');
    const temporary = path.join(review, '.upload-' + crypto.randomUUID() + '.zip');
    try { fs.writeFileSync(temporary, buffer); fs.renameSync(temporary, archive); }
    finally { if (fs.existsSync(temporary)) fs.unlinkSync(temporary); }
    const result = verifyReviewUpload({ root, review, config });
    if (!result.belowTarget) console.warn('REVIEW_UPLOAD.zip exceeds the practical size target; retained required evidence. Review selection before upload.');
    return result;
}

export function verifyReviewUpload({ review, config }) {
    const archive = path.join(review, 'REVIEW_UPLOAD.zip'), data = fs.readFileSync(archive), files = readZip(data);
    const manifest = JSON.parse(files.get('MANIFEST.json').toString('utf8'));
    if (manifest.task !== config.task.id) throw Error('Stale upload task');
    for (const entry of manifest.files) {
        if (!files.has(entry.path) || sha(files.get(entry.path)) !== entry.sha256) throw Error('Changed ZIP payload: ' + entry.path);
        if (entry.reviewSha256 && sha(fs.readFileSync(path.join(review, entry.path))) !== entry.reviewSha256) throw Error('Stale ZIP versus REVIEW: ' + entry.path);
    }
    if (manifest.files.length + 2 !== files.size) throw Error('Unexpected ZIP entries');
    const links = checkLinks(files), targetBytes = config.upload?.targetBytes || 20_000_000;
    return { archive, bytes: data.length, megabytes: +(data.length / 1_000_000).toFixed(2), files: files.size, localReferencesChecked: links, brokenReferences: 0, crcErrors: 0, hashMismatches: 0, targetBytes, belowTarget: data.length < targetBytes };
}
