import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Called by the server page at static export. Keep four independent source
// files and drawing slots. Only byte-identical WebPs share a request URL.
export function heroImages(read = (url: string) => readFileSync(join(process.cwd(), 'public', url))):
    [string, string, string, string] {
    const seen = new Map<string, Buffer>();
    function layer(n: number) {
        const url = `/images/filip-layer-${n}.webp`;
        const bytes = read(url);
        for (const [previous, data] of seen) {
            if (data.equals(bytes)) return previous;
        }
        seen.set(url, bytes);
        return url;
    }
    return [layer(1), layer(2), layer(3), layer(4)];
}
