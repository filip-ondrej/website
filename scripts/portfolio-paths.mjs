import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function contains(parent, child) {
    const rel = path.relative(parent, child);
    return !rel || !(path.isAbsolute(rel) || rel === '..' || rel.startsWith('..' + path.sep));
}

// Reject redirected ancestors as well as a redirected leaf, including dangling links.
export function checkPath(file) {
    for (let part = file; ; part = path.dirname(part)) {
        if (fs.lstatSync(part, {throwIfNoEntry: false})?.isSymbolicLink()) {
            throw Error('Redirected storage path: ' + part);
        }
        if (part === path.dirname(part)) break;
    }
    return file;
}

const fallback = path.join(project, '.portfolio-local');
const override = process.env.PORTFOLIO_LOCAL_DIR;
if (override && !path.isAbsolute(override)) throw Error('PORTFOLIO_LOCAL_DIR must be absolute');
export const storage = path.resolve(override || fallback);
if (storage !== fallback && (contains(project, storage) || contains(storage, project) ||
    contains(storage, os.homedir()) || storage === path.parse(storage).root)) {
    throw Error('Select a dedicated storage directory outside the checkout');
}
checkPath(storage);
export const audit = checkPath(path.join(storage, 'audit'));
export const review = checkPath(path.join(storage, 'REVIEW'));

export function captureDirectory(kind) {
    const root = checkPath(path.join(audit, kind));
    fs.mkdirSync(root, {recursive: true});
    return fs.mkdtempSync(path.join(root, 'run-'));
}
