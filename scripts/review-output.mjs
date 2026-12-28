import fs from 'node:fs';
import path from 'node:path';
import {createHash, randomUUID} from 'node:crypto';
import {checkPath, storage, project, review} from './portfolio-paths.mjs';

const marker = '.portfolio-review.json';
const hash = data => createHash('sha256').update(data).digest('hex');
const owner = hash('portfolio-review-v1\n' + project);

// Include empty directories and the ZIP. Refuse to replace changed or extra files.
function fingerprint(dir) {
    const paths = [];
    function visit(folder) {
        for (const name of fs.readdirSync(folder).sort()) {
            if (folder === dir && name === marker) continue;
            const file = path.join(folder, name);
            const stat = fs.lstatSync(file);
            if (stat.isSymbolicLink() || !(stat.isDirectory() || stat.isFile())) {
                throw Error('Unexpected review entry: ' + file);
            }
            paths.push([path.relative(dir, file), stat.isFile() ? hash(fs.readFileSync(file)) : null]);
            if (stat.isDirectory()) visit(file);
        }
    }
    visit(checkPath(dir));
    return hash(JSON.stringify(paths));
}

export function assertOwned(dir = review) {
    const file = checkPath(path.join(dir, marker));
    if (!fs.existsSync(file)) throw Error('Unmarked review directory. Preserve its contents before exporting.');
    const stamp = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (stamp.owner !== owner || stamp.digest !== fingerprint(dir)) {
        throw Error('Different checkout or modified review. Preserve unexpected files before exporting.');
    }
}

export function newStage() {
    if (fs.existsSync(checkPath(review))) assertOwned();
    fs.mkdirSync(storage, {recursive: true});
    return fs.mkdtempSync(path.join(storage, '.review-stage-'));
}

export function publish(stage) {
    if (path.dirname(stage) !== storage || !/^\.review-stage-[\w-]+$/.test(path.basename(stage))) {
        throw Error('Unexpected staging directory');
    }
    const stamp = {owner, digest: fingerprint(stage)};
    fs.writeFileSync(path.join(stage, marker), JSON.stringify(stamp), {flag: 'wx'});
    const previous = path.join(storage, '.review-previous-' + randomUUID());
    const replace = fs.existsSync(checkPath(review));
    if (replace) {
        assertOwned();
        fs.renameSync(review, previous);
    }
    try {
        fs.renameSync(stage, review);
    } catch (error) {
        if (replace && !fs.existsSync(review)) fs.renameSync(previous, review);
        throw error;
    }
    if (replace) {
        assertOwned(previous);
        fs.rmSync(previous, {recursive: true});
    }
}
