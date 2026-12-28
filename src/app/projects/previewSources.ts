import previews from './previews.json';

const catalog: Record<string, typeof previews[keyof typeof previews]> = previews;

// Bound each track from above as the archive changes density. Include the
// horizontal overflow of object-fit: cover and the 1.03 hover scale in the
// source budget. CSS still owns the exact slot and the per-slide focal point.
export function previewSources(src: string, span: number) {
    const photo = catalog[src];
    if (!photo) return { src };

    const frameRatio = span === 3 ? 16 / 9 : 3 / 2;
    const factor = span * 1.03 * Math.max(1, photo.width / photo.height / frameRatio);
    const sizes = [
        [40, 31], [59, 19], [88, 15], [128, 10.5], [142, 10], [160, 9],
    ].map(([limit, track]) => `(max-width: ${limit}rem) ${(track * factor).toFixed(2)}vw`);
    sizes.push(`${(12 * factor).toFixed(2)}rem`);

    const url = (width: number) => `/images/projects/archive/previews/${photo.id}-${width}.webp`;
    // Give the two feature cards extra detail even on 1x desktop displays.
    const widths = photo.widths.filter(width => span !== 3 || width >= 1152);
    const candidates = widths.map(width => `${url(width)} ${width}w`);
    // At extreme densities, prefer the original to upscaling a derivative.
    if (!widths.includes(photo.width)) candidates.push(`${src} ${photo.width}w`);
    return { sizes: sizes.join(', '), srcSet: candidates.join(', '), src };
}
