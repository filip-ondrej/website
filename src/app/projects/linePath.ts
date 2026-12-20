import type { PathSegment } from '@/data/00_linePathConfig';

// The root layout already owns the controller and both footer anchors.
export const archivePath: PathSegment[] = [
    { from: 'archive-top', to: 'archive-matrix', type: 'vertical', sectionNumber: 1 },
    { from: 'archive-matrix', to: 'footer-start-left', type: 'vertical', sectionNumber: 2 },
    { from: 'footer-start-left', to: 'footer-end-left', type: 'vertical', sectionNumber: 3 },
];
