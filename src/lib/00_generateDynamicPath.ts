import { linePathConfig as homePath } from '@/data/00_linePathConfig';

type SegmentData = {
    length: number;
    scrollMultiplier: number;
    sectionNumber: number;
    type: string;
};

export function generateDynamicPath(linePathConfig = homePath) {
    const anchors = typeof window !== 'undefined' ? window.lineAnchors || {} : {};

    // Return empty if no anchors registered yet
    if (Object.keys(anchors).length === 0) {
        return {
            pathString: '',
            totalLength: 0,
            segmentData: [] as SegmentData[],
            minY: 0,
            maxY: 0,
        };
    }

    // Find the min and max Y values to normalize the path
    let minY = Infinity;
    let maxY = -Infinity;

    linePathConfig.forEach(segment => {
        const fromPoint = anchors[segment.from];
        const toPoint = anchors[segment.to];

        if (fromPoint && toPoint) {
            minY = Math.min(minY, fromPoint.y, toPoint.y);
            maxY = Math.max(maxY, fromPoint.y, toPoint.y);
        }
    });

    const pathCommands: string[] = [];
    const segmentData: SegmentData[] = [];

    let totalLength = 0;
    let firstPoint = true;

    // Now create the path with normalized Y coordinates
    // Map document Y coordinates to viewport-relative coordinates (0 to 100vh)
    const viewportHeight = window.innerHeight;
    const contentHeight = maxY - minY;
    const scale = viewportHeight / contentHeight;

    linePathConfig.forEach(segment => {
        const fromPoint = anchors[segment.from];
        const toPoint = anchors[segment.to];

        // Skip if anchors not registered yet
        if (!fromPoint || !toPoint) {
            console.warn(`Missing anchor: ${segment.from} or ${segment.to}`);
            return;
        }

        // Normalize Y coordinates to viewport
        // Subtract minY to start at 0, then scale to viewport height
        const normalizedFromY = (fromPoint.y - minY) * scale;
        const normalizedToY = (toPoint.y - minY) * scale;

        // Start path at first point
        if (firstPoint) {
            pathCommands.push(`M ${fromPoint.x} ${normalizedFromY}`);
            firstPoint = false;
        }

        // Calculate segment length (Pythagorean theorem)
        const dx = toPoint.x - fromPoint.x;
        const dy = normalizedToY - normalizedFromY;
        const length = Math.sqrt(dx * dx + dy * dy);

        // Add line to path
        pathCommands.push(`L ${toPoint.x} ${normalizedToY}`);

        totalLength += length;
        segmentData.push({
            length,
            scrollMultiplier: segment.scrollMultiplier || (segment.type === 'horizontal' ? 8 : 1),
            sectionNumber: segment.sectionNumber,
            type: segment.type,
        });
    });

    return {
        pathString: pathCommands.join(' '),
        totalLength,
        segmentData,
        minY,
        maxY,
    };
}
