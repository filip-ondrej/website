import {checkGuides} from './review-links.mjs';
/** Portable review export. Built-ins only; resolves the project from this file,
 * never process.cwd(). Register directories, not artifact filename/type lists. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { createReviewUpload, verifyReviewUpload } from './review-upload.mjs';

import {project as root, review as output, audit, contains as inside, checkPath} from './portfolio-paths.mjs';
import {assertOwned, newStage, publish} from './review-output.mjs';
const configFile = path.join(root, 'scripts/review-package.json');
const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
const args = process.argv.slice(2);
const slash = p => p.replaceAll('\\', '/');
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const relative = (from, to) => slash(path.relative(path.dirname(from), to)) || path.basename(to);
const read = f => fs.readFileSync(f, 'utf8');
const rawName = /(?:^|[-_.])(trace|heapsnapshot|heap-snapshot)(?:[-_.]|$)/i;
const forbiddenDir = new Set(['node_modules', '.next', '.git', 'out', 'build-snapshot', 'source-before', 'cache', 'caches', 'browser-cache']);
const glob = pattern => new RegExp('^' + pattern.split('**').map(part => part.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')).join('.*') + '$');

// Logical names keep the same registrations and manifests across storage roots.
function sourcePath(name) {
    const isAudit = name.startsWith('audit/');
    const base = isAudit ? audit : root;
    const parts = slash(name).split('/');
    if (parts.some(p => !p || p === '..' || p === '.' || p.includes(':') ||
        forbiddenDir.has(p) || /^\.env(?:\.|$)|^\.(portfolio-local|audit|claude|idea)$|^REVIEW$/i.test(p))) {
        throw Error('Unsafe review source: ' + name);
    }
    const file = safeTarget(base, isAudit ? name.slice(6) : name);
    return checkPath(file);
}
function sourceName(file) {
    return inside(audit, file) ? 'audit/' + slash(path.relative(audit, file)) : slash(path.relative(root, file));
}

// Optional extra task folders are persisted, so later refreshes keep discovering
// new files of ANY type in them. Remove obsolete roots from the source config.
for (let i = 0; i < args.length; i++) {
    if (args[i] !== '--artifact') continue;
    const source = args[++i], target = args[++i];
    if (!source || !target?.startsWith('deliverables/')) throw Error('Use --artifact SOURCE deliverables/TARGET');
    sourcePath(source);
    safeTarget(path.join(root, 'deliverables'), target.slice(13));
    const entry = { source, target };
    if (!config.artifactRoots.some(e => e.source === source && e.target === target)) config.artifactRoots.push(entry);
    fs.writeFileSync(configFile, JSON.stringify(config, null, 2) + '\n');
}

function safeTarget(base, name) {
    if (path.isAbsolute(name) || slash(name).split('/').includes('..')) throw Error('Invalid relative path: ' + name);
    const p = path.resolve(base, name);
    if (!inside(base, p) || p === base) throw Error('Unsafe export target: ' + name);
    return p;
}

async function boundaries() {
    const ts = JSON.parse(read(path.join(root, 'tsconfig.json')));
    const next = (await import(pathToFileURL(path.join(root, 'next.config.mjs')).href)).default;
    const publish = read(path.join(root, 'netlify.toml')).match(/^\s*publish\s*=\s*"([^"]+)"/m)?.[1];
    const checks = {
        gitIgnored: read(path.join(root, '.gitignore')).split(/\r?\n/).includes('/.portfolio-local/'),
        uploadGitIgnored: read(path.join(root, '.gitignore')).split(/\r?\n/).includes('/.portfolio-local/'),
        typecheckExcluded: ts.exclude.includes('.portfolio-local'),
        lintExcluded: read(path.join(root, 'eslint.config.mjs')).includes('".portfolio-local/**"'),
        tracingExcluded: Object.values(next.outputFileTracingExcludes || {}).flat().includes('./.portfolio-local/**/*'),
        deploymentOutsideReview: !!publish && !inside(path.resolve(root, publish), output) && !inside(output, path.resolve(root, publish)),
        localOutsidePublic: ['public', 'out'].every(dir => !fs.existsSync(path.join(root,dir,'.portfolio-local'))),
        notPublicAsset: !fs.existsSync(path.join(root, 'public/REVIEW')),
        notExportedAsset: !fs.existsSync(path.join(root, 'out/REVIEW')),
        uploadNotPublished: ['public/REVIEW_UPLOAD.zip', 'out/REVIEW_UPLOAD.zip', 'public/REVIEW/REVIEW_UPLOAD.zip', 'out/REVIEW/REVIEW_UPLOAD.zip'].every(name => !fs.existsSync(path.join(root, name))),
    };
    if (Object.values(checks).some(v => !v)) throw Error('Review/production exclusion failed: ' + JSON.stringify(checks));
    return checks;
}

function markdownProse(text, transform) {
    let fence = null;
    return text.split('\n').map(line => {
        const marker = line.match(/^\s*(`{3,}|~{3,})/);
        if (marker) { if (!fence) fence = marker[1][0]; else if (marker[1][0] === fence) fence = null; return line; }
        if (fence) return line;
        return line.split(/(`+[^`]*`+)/g).map(part => part.startsWith('`') ? part : transform(part)).join('');
    }).join('\n');
}

function references(text, extension) {
    const found = [];
    if (extension === '.md') markdownProse(text, prose => {
        for (const m of prose.matchAll(/!?\[[^\]\n]*\]\((<[^>]+>|[^\s)]+)\)/g)) found.push(m[1].replace(/^<|>$/g, ''));
        return prose;
    });
    if (extension === '.html') for (const m of text.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)) found.push(m[1]);
    if (extension === '.css') {
        for (const m of text.matchAll(/url\(\s*["']?([^\s)'";]+)["']?\s*\)/g)) found.push(m[1]);
        for (const m of text.matchAll(/@import\s+["'](\.[^"']+)["']/g)) found.push(m[1]);
    }
    return found.filter(ref => ref && !/^(?:#|data:|https?:|mailto:|tel:)/i.test(ref) && !ref.includes('${'));
}

function verifyPackage(base) {
    const manifest = JSON.parse(read(path.join(base, 'MANIFEST.json')));
    if (manifest.task !== config.task.id) throw Error('Stale review task');
    let links = 0;
    for (const entry of manifest.files) {
        const file = safeTarget(base, entry.path);
        if (!fs.existsSync(file) || hash(fs.readFileSync(file)) !== entry.sha256) throw Error('Missing/changed exported file: ' + entry.path);
        if (entry.source) {
            const source = sourcePath(entry.source);
            if (!fs.existsSync(source) || hash(fs.readFileSync(source)) !== entry.sourceSha256) throw Error('Stale export; refresh changed source: ' + entry.source);
        }
        const ext = path.extname(file).toLowerCase();
        if (!['.md', '.html', '.css'].includes(ext)) continue;
        const text = read(file);
        const htmlBase = ext === '.html' ? text.match(/<base\s+href=["']([^"']+)["']/i)?.[1] : undefined;
        for (const ref of references(text, ext)) {
            // A base element's own href resolves against the document, not itself.
            const directory = htmlBase && ref !== htmlBase ? path.resolve(path.dirname(file), htmlBase) : path.dirname(file);
            const dest = path.resolve(directory, decodeURIComponent(ref.split(/[?#]/)[0] || '.'));
            if (!inside(base, dest) || !fs.existsSync(dest)) throw Error('Broken/escaping review reference: ' + entry.path + ' -> ' + ref);
            links++;
        }
    }
    const guides = checkGuides(manifest.files.map(e => e.path).filter(f => /^docs\/[^/]+\.md$/.test(f)), f => read(safeTarget(base, f)));
    return { guides, files: manifest.files.length, bytes: manifest.files.reduce((n, f) => n + f.bytes, 0), localReferencesChecked: links, brokenReferences: 0, hashMismatches: 0, staleSourceCopies: 0 };
}

if (args.includes('--verify')) {
    assertOwned();
    const summary = verifyPackage(output);
    const exclusions = await boundaries();
    const upload = verifyReviewUpload({ root, review: output, config });
    console.log(JSON.stringify({ ...summary, productionExclusions: exclusions, upload }, null, 2));
    process.exit(0);
}

const stage = newStage();
const entries = new Map(), directories = new Map(), omitted = [], transformations = [];

function add(source, target, exclude = []) {
    const absolute = sourcePath(source), dest = safeTarget(stage, target);
    if (inside(output, absolute) || inside(absolute, output)) throw Error('Export sources must not come from generated REVIEW.');
    const patterns = exclude.map(glob);
    function walk(src, dst, rel = '') {
        const info = fs.lstatSync(src);
        if (info.isSymbolicLink()) throw Error('Register real artifact directories, not symlinks: ' + src);
        if (patterns.some(p => p.test(slash(rel))) || (info.isDirectory() && (forbiddenDir.has(path.basename(src)) || /^(?:Default|raw|profile(?:-.*)?|browser-.*|\.portfolio-local|\.claude)$/i.test(path.basename(src)))) || (!info.isDirectory() && rawName.test(path.basename(src)))) { omitted.push(sourceName(src)); return; }
        if (info.isDirectory()) {
            directories.set(src, dst);
            fs.mkdirSync(dst, { recursive: true });
            for (const name of fs.readdirSync(src).sort()) walk(path.join(src, name), path.join(dst, name), rel ? rel + '/' + name : name);
        } else {
            if ([...entries.values()].some(e => e.destination === dst && e.source !== src)) throw Error('Duplicate export destination: ' + dst);
            entries.set(src, { source: src, destination: dst, transforms: [] });
        }
    }
    walk(absolute, dest);
}

function destinationOf(source, baseElement = false) {
    // Canonical docs may link directly to the generated handover entry points.
    if (inside(output, source)) {
        const generated = path.relative(output, source);
        if (['LATEST.md', 'CHANGELOG.md', 'EXPORT_NOTES.md', 'MANIFEST.json', 'VERIFICATION.json'].includes(generated)) return path.join(stage, generated);
    }
    if (entries.has(source)) return entries.get(source).destination;
    if (directories.has(source)) {
        const dir = directories.get(source);
        if (!baseElement && entries.has(path.join(source, 'README.md'))) return entries.get(path.join(source, 'README.md')).destination;
        return dir + path.sep;
    }
    return null;
}

function portableReference(ref, entry, extension, htmlBase) {
    if (!ref || /^(?:#|data:|https?:|mailto:|tel:)/i.test(ref) || ref.includes('${')) return ref;
    const raw = ref.replace(/^<|>$/g, ''), name = decodeURIComponent(raw.split(/[?#]/)[0]), suffix = raw.slice(raw.split(/[?#]/)[0].length);
    const isBase = !!htmlBase && raw === htmlBase;
    const from = htmlBase && !isBase ? path.resolve(path.dirname(entry.source), htmlBase) : path.dirname(entry.source);
    const source = path.resolve(from, name || '.');
    let target = destinationOf(source, isBase);
    if (!target) {
        const rel = slash(path.relative(root, source));
        // Registered evidence must close over its local dependencies. A typo
        // inside a current artifact tree is never an omitted historical link.
        if (inside(audit, source) && [...directories.keys()].some(dir => inside(dir, source))) {
            throw Error('Register/include the required artifact: ' + sourceName(entry.source) + ' -> ' + raw);
        }
        const historical = inside(audit, source) || rel.startsWith('docs/archive/') || rel.startsWith('.audit/');
        const denied = source === root || !inside(root, source) || historical || rel.split('/').some(s => forbiddenDir.has(s)) || rawName.test(path.basename(source));
        // Close over local dependencies outside the declared folders as well.
        // Only excluded history/diagnostics may be replaced by an export note.
        if (!denied && fs.existsSync(source)) {
            add(source, 'deliverables/references/' + rel);
            target = destinationOf(source, isBase);
        }
        if (!target && !historical) throw Error('Register/include the required artifact: ' + path.relative(root, entry.source) + ' -> ' + raw);
    }
    if (!target) {
        if (extension !== '.md') throw Error('Missing required offline asset: ' + path.relative(root, entry.source) + ' -> ' + raw);
        entry.transforms.push('Historical/out-of-scope link replaced with included export notes');
        return relative(entry.destination, path.join(stage, 'EXPORT_NOTES.md')) + '#excluded-history';
    }
    const exportFrom = htmlBase && !isBase ? path.resolve(path.dirname(entry.destination), htmlBase) : path.dirname(entry.destination);
    let value = slash(path.relative(exportFrom, target)) || '.';
    if (target.endsWith(path.sep) && !value.endsWith('/')) value += '/';
    return value + suffix;
}

function portableText(entry, text) {
    const ext = path.extname(entry.source).toLowerCase();
    const htmlBase = ext === '.html' ? text.match(/<base\s+href=["']([^"']+)["']/i)?.[1] : undefined;
    if (ext === '.md') {
        text = markdownProse(text, prose => prose.replace(/(!?\[[^\]\n]*\]\()(<[^>]+>|[^\s)]+)(\))/g, (_m, a, ref, z) => a + portableReference(ref, entry, ext) + z));
        // Make source/document mentions useful offline. Commands and prose that
        // aren't file references remain intact; no second documentation authority.
        let fenced = false;
        text = text.split('\n').map(line => {
            if (/^\s*```/.test(line)) { fenced = !fenced; return line; }
            if (fenced) return line;
            return line.replace(/`([^`\n]+)`/g, (original, ref) => {
                if (!/^(?:src\/|scripts\/|\.audit\/|docs\/|[A-Z_]+\.md$)/.test(ref)) return original;
                const source = path.resolve(root, ref), dest = destinationOf(source);
                if (dest) return '[' + ref + '](' + relative(entry.destination, dest) + ')';
                if (ref.startsWith('.audit/') || ref.startsWith('docs/archive')) return '[historical evidence omitted](' + relative(entry.destination, path.join(stage, 'EXPORT_NOTES.md')) + '#excluded-history)';
                return original;
            });
        }).join('\n');
        // Rebase commands mentioning included audit files as well as links.
        text = text.replace(/\.audit\/[A-Za-z0-9._/-]+/g, original => {
            const dest = destinationOf(path.resolve(root, original));
            return dest ? relative(entry.destination, dest) : original;
        });
        text = text.replace(/https?:\/\/(?:127\.0\.0\.1|localhost):\d+[^\s)<]*/g, 'local-preview-unavailable-in-portable-export');
        // Global instruction source uses an absolute command on the owner's
        // machine; the portable copy points to the included corresponding file.
        // Match a drive letter, never the final letter of an https:// URL.
        text = text.replace(/\b[A-Za-z]:[\\/][^\s`"<>)]*/g, original => {
            const source = path.resolve(original.replaceAll('\\', '/')), dest = destinationOf(source);
            entry.transforms.push('Machine-specific instruction path rebased/omitted');
            return dest ? relative(entry.destination, dest) : '[machine-specific location omitted]';
        });
    } else if (ext === '.html') {
        // The motion route inlines these templates and substitutes the sample font.
        if (inside(path.join(root, 'dev/motion'), entry.source)) {
            text = text.replace('media/fonts.css', '../test-samples/project-modal/assets/fonts.css')
                .replace('<link rel="icon" href="icon.svg">', '');
        }
        text = text.replace(/(\b(?:src|href)=["'])([^"']+)(["'])/g, (_m, a, ref, z) => a + portableReference(ref, entry, ext, htmlBase) + z);
    } else if (ext === '.css') {
        text = text.replace(/(url\(\s*["']?)([^\s)'";]+)(["']?\s*\))/g, (_m, a, ref, z) => a + portableReference(ref, entry, ext) + z);
        text = text.replace(/(@import\s+["'])(\.[^"']+)(["'])/g, (_m, a, ref, z) => a + portableReference(ref, entry, ext) + z);
    } else if (ext === '.json') {
        const normalize = value => {
            if (Array.isArray(value)) return value.map(normalize);
            if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalize(v)]));
            if (typeof value !== 'string') return value;
            if (/^[A-Za-z]:[\\/]/.test(value)) {
                const dest = destinationOf(path.resolve(value.replaceAll('\\', '/')));
                entry.transforms.push('Absolute provenance path normalized; measured values retained');
                return dest ? relative(entry.destination, dest) : '[machine-specific provenance omitted]';
            }
            return value.replace(/\b[A-Za-z]:[\\/][^\s"<>]*/g, '[machine-specific provenance omitted]');
        };
        // Package/lock/config copies are review source and retain exact bytes.
        if (!inside(path.join(root, 'scripts'), entry.source) && !['package.json', 'package-lock.json', 'tsconfig.json'].includes(path.basename(entry.source))) text = JSON.stringify(normalize(JSON.parse(text.replace(/^\uFEFF/, ''))), null, 2) + '\n';
    }
    return text;
}

function write(name, text) { const dest = safeTarget(stage, name); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, text); }

try {
    const exclusions = await boundaries();
    // All root Markdown documentation is canonical; newly added root docs join
    // automatically. Add further canonical doc directories here/config as needed.
    for (const file of fs.readdirSync(root).filter(f => /\.md$/i.test(f))) add(file, 'docs/' + file);
    for (const extra of config.documentationRoots || []) add(extra.source, 'docs/' + extra.target);
    checkGuides([...entries.keys()].map(sourceName), f => read(sourcePath(f)));
    for (const item of config.artifactRoots) add(item.source, item.target, item.exclude);
    for (const entry of entries.values()) {
        fs.mkdirSync(path.dirname(entry.destination), { recursive: true });
        const original = fs.readFileSync(entry.source);
        const ext = path.extname(entry.source).toLowerCase();
        const exported = ['.md', '.html', '.css', '.json'].includes(ext) ? Buffer.from(portableText(entry, original.toString('utf8'))) : original;
        fs.writeFileSync(entry.destination, exported);
        entry.sourceSha256 = hash(original);
        if (!original.equals(exported)) { entry.transforms.push('Portable references/formatting normalized'); transformations.push(slash(path.relative(stage, entry.destination))); }
    }
    const list = xs => xs.map(s => '- ' + s).join('\n');
    const task = config.task;
    const sections = [['Changes', task.changes], ['Results', task.results], ['Decisions and implementation boundary', task.decisions], ['Limitations', task.limitations], ['Outstanding questions', task.questions]];
    write('LATEST.md', `# ${task.title}\n\nUpdated ${task.date}. Generated at ${new Date().toISOString()}.\n\n${task.summary}\n\n` + sections.map(([title, xs]) => `## ${title}\n\n${list(xs)}\n`).join('\n') + '\n## Review navigation\n\n' + list(task.links.map(l => `[${l.label}](${l.path})`)) + '\n\n[Progress](CHANGELOG.md) · [Export notes](EXPORT_NOTES.md) · [File manifest](MANIFEST.json).\n');
    write('CHANGELOG.md', '# Project progress\n\n' + config.history.map(h => `- **${h.date}:** ${h.text}`).join('\n') + '\n');
    write('EXPORT_NOTES.md', '# Portable export notes\n\nCanonical source files remain authoritative in the original repository. These copies are refreshed by the exporter; do not edit REVIEW. Markdown/HTML/CSS links are rebased, local preview URLs removed, and machine-specific provenance paths normalized. Original and exported SHA-256 values are recorded in MANIFEST.json. Numerical results are retained.\n\n## Excluded history\n\nUnrelated archived handoffs, raw diagnostic traces, temporary builds, caches and stale draft/source-before fixtures are excluded. Historical links outside the current registered review scope point here instead of escaping the package. See the task inventory for the selected evidence. Commands describing the original build/test environment are provenance, not instructions to rerun those tests in this portable export.\n\n## Source snapshots\n\nCurrent implementation and configuration are included for engineering review. Installable dependencies are represented by package/lock files; node_modules and production build directories are deliberately absent. Development fixtures are kept outside production.\n\n[Latest handover](LATEST.md).\n');
    write('deliverables/README.md', '# Current review deliverables\n\n' + list(task.links.filter(link => link.path.startsWith('deliverables/')).map(link => `[${link.label}](${link.path.slice('deliverables/'.length)})`)) + '\n');
    const files = [];
    function inventory(dir) { for (const name of fs.readdirSync(dir).sort()) { const f = path.join(dir, name); if (fs.statSync(f).isDirectory()) inventory(f); else { const data = fs.readFileSync(f), entry = [...entries.values()].find(e => e.destination === f); files.push({ path: slash(path.relative(stage, f)), bytes: data.length, sha256: hash(data), ...(entry ? { source: sourceName(entry.source), sourceSha256: entry.sourceSha256, transforms: [...new Set(entry.transforms)] } : { generated: true }) }); } } }
    inventory(stage);
    // Verification/manifest do not hash themselves; they describe all payloads.
    write('MANIFEST.json', JSON.stringify({ task: task.id, generatedAt: new Date().toISOString(), files, excluded: omitted, portableCopies: transformations }, null, 2) + '\n');
    // Create the verifier's own target before checking LATEST's navigation.
    write('VERIFICATION.json', '{}\n');
    const verified = verifyPackage(stage);
    for (const link of task.links) if (!fs.existsSync(safeTarget(stage, link.path))) throw Error('Missing task deliverable: ' + link.path);
    write('VERIFICATION.json', JSON.stringify({ ...verified, productionExclusions: exclusions, task: task.id, productionTestsRepeated: Boolean(task.productionTestsRepeated), note: 'Package hashes and local Markdown/HTML/CSS dependencies checked. MANIFEST and this result do not hash themselves.' }, null, 2) + '\n');
    const upload = createReviewUpload({ root, review: stage, config });
    publish(stage);
    upload.archive = path.join(output, 'REVIEW_UPLOAD.zip');
    console.log(JSON.stringify({ output, ...verified, productionExclusions: exclusions, upload }, null, 2));
} finally {
    if (fs.existsSync(stage)) fs.rmSync(checkPath(stage), {recursive: true});
}
