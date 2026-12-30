// Exercise the production checks on disposable copies, never on the owner's output.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {intervals} from './scroll-samples.mjs';

const stamp = '.next/portfolio-export.json';
const record = JSON.parse(fs.readFileSync(stamp, 'utf8'));
const temporary = fs.mkdtempDisposableSync(path.join(os.tmpdir(),'portfolio-controls-'));
const cwd = path.resolve(temporary.path);
assert.equal(path.dirname(cwd),path.resolve(os.tmpdir()));
assert(path.basename(cwd).startsWith('portfolio-controls-'));
process.once('exit', () => temporary.remove());
const results = [];
const dest = file => path.join(cwd,file);
function copy(file) {
    fs.mkdirSync(path.dirname(dest(file)),{recursive:true});
    fs.copyFileSync(file,dest(file));
}
function verify(label, expected) {
    const r = spawnSync(process.execPath,['scripts/static-export.mjs','verify'],{cwd,encoding:'utf8',windowsHide:true});
    assert.equal(r.status, expected ? 1 : 0, label + ' ' + r.stderr);
    if (expected) assert.match(r.stderr,expected);
    results.push({label,code:r.status,reason:r.stderr.split('\n')[0]});
}
for (const file of [...Object.keys(record.source),...Object.keys(record.files),'.next/BUILD_ID',stamp]) {
    // Avoid copying environment files containing private values into temp folders.
    assert(!file.startsWith('.env'), 'Use a clean isolated test build');
    assert(dest(file).startsWith(cwd + path.sep));
    copy(file);
}
verify('control');
for (const [file,pattern] of [
    ['src/app/layout.tsx',/Build inputs changed/],
    ['content/press/section.json',/Build inputs changed/],
    ['out/projects.html',/Export contents changed/],
    ['out/__forms.html',/Public asset mismatch/],
    ['.next/BUILD_ID',/Next build changed/],
]) {
    fs.appendFileSync(dest(file),'changed');
    verify(file,pattern);
    copy(file);
}
fs.writeFileSync(dest('out/stale.js'),'stale');
verify('extra file',/Export contents changed/);
fs.unlinkSync(dest('out/stale.js'));
verify('restored');
fs.unlinkSync(dest(stamp));
verify('no provenance',/Unidentified export/);
assert.throws(() => intervals([1,2,2,4,5].map(t => ({t,visible:true,tip:t}))), /Non-increasing/);
results.push({label:'duplicate frame time',detected:true});
console.log(JSON.stringify(results,null,2));
