import {readFile, readdir, realpath} from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dev/test-samples/project-modal');
export const dynamic = 'force-static';
export async function generateStaticParams() {
    const files = await readdir(root, {recursive: true, withFileTypes: true});
    return files.filter(file => file.isFile()).map(file => ({
        asset: path.relative(root, path.join(file.parentPath, file.name)).split(path.sep),
    }));
}

const types: Record<string, string> = {
    html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml',
    jpg: 'image/jpeg', woff2: 'font/woff2', json: 'application/json', webm: 'video/webm',
    vtt: 'text/vtt', md: 'text/markdown', txt: 'text/plain', csv: 'text/csv',
    obj: 'model/obj', stl: 'model/stl', scad: 'text/plain', ino: 'text/plain',
};

// Only the development page extensions register this route. Keep the original
// sample URLs, including relative module imports and artwork in embedded frames.
export async function GET(_request: Request, {params}: {params: Promise<{asset: string[]}>}) {
    const {asset} = await params;
    const type = types[path.extname(asset.at(-1) ?? '').slice(1)];
    if (typeof type !== 'string' || !asset.every(part => /^[\w-][\w.-]*$/.test(part))) {
        return new Response(null, {status: 404});
    }
    const file = path.join(root, ...asset);
    try {
        if (await realpath(file) !== file) return new Response(null, {status: 404});
        return new Response(new Uint8Array(await readFile(file)), {
            headers: {'Content-Type': type, 'Cache-Control': 'no-store'},
        });
    } catch (error) {
        if (['ENOENT', 'ENOTDIR'].includes((error as NodeJS.ErrnoException).code ?? '')) {
            return new Response(null, {status: 404});
        }
        throw error;
    }
}
