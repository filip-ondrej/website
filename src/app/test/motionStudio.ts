import {readFileSync} from 'node:fs';
import path from 'node:path';

// Read the versioned development fixture. Missing inputs must fail visibly.
export function motionStudio(): string {
    const root = path.join(process.cwd(), 'dev/motion');
    const read = (file: string) => readFileSync(path.join(root, file), 'utf8');
    const inline = (file: string) => read(file)
        .replace('href="media/fonts.css"', 'href="/test-samples/project-modal/assets/fonts.css"')
        .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g, (_, css) => `<style>${read(css)}</style>`)
        .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, js) => `<script>${read(js)}</script>`);

    const stage = JSON.stringify(inline('stage.html')).replace(/</g, '\\u003c');
    return inline('index.html')
        .replace('<link rel="icon" href="icon.svg">', '')
        .replace('<body>', () => `<body><script>window.motionStage=${stage}</script>`);
}
