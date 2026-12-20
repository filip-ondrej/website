import {readFileSync} from 'node:fs';
import path from 'node:path';

// Only the development server reads the standalone review. Neither document
// needs a public directory, API endpoint or running companion server.
export function motionStudio(): string | undefined {
    const root = path.join(process.cwd(), '.audit/2026-12-17/stage-7c2/evidence');
    const read = (file: string) => readFileSync(path.join(root, file), 'utf8');
    try {
        const inline = (file: string) => read(file)
            .replace('href="media/fonts.css"', 'href="/test-samples/project-modal/assets/fonts.css"')
            .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g, (_, css) => `<style>${read(css)}</style>`)
            .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, js) => `<script>${read(js)}</script>`);

        const stage = JSON.stringify(inline('stage.html')).replace(/</g, '\\u003c');
        return inline('index.html')
            .replace('<link rel="icon" href="icon.svg">', '')
            .replace('<body>', () => `<body><script>window.motionStage=${stage}</script>`);
    } catch (error) {
        // The ignored local review may not be present on a fresh checkout.
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
        throw error;
    }
}
