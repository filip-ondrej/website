import type { ProjectModalData } from '@/components/ProjectModal';

/* ---------- Shared project data ----------
   One source of truth for the home-page Projects section AND the /projects
   matrix page. ProjectItem is the modal's data shape: id/title/year/blurb/
   images/tags drive the card + matrix row, plus the OPTIONAL rich fields
   (hook, overview, challenge, outcome, metrics, story, takeaway, videos,
   documents) that light up the detail modal as they're filled in. */
export type ProjectItem = ProjectModalData;

export type ProjectMatrixSize = 1 | 2 | 3;

export type ProjectMatrixItem = ProjectItem & {
    size: ProjectMatrixSize;
};

export const PROJECTS: ProjectItem[] = [
    {
        id: 'thailand-2022',
        title: 'RoboCup Thailand 2022 – Best Hardware Award',
        year: 2022,
        blurb:
            'Custom-designed autonomous rescue robot with hand-soldered PCBs, 3D-printed chassis, and advanced sensor arrays. Competed against 20+ countries and won Best Hardware Award for engineering excellence.',
        images: [
            '/images/projects/thailand.jpg',
            '/images/projects/thailand2.jpg',
        ],
        tags: ['world-class', 'pcb-design', 'embedded'],
    },
    {
        id: 'sydney-2019',
        title: 'RoboCup Sydney 2019 – 4th Place Worldwide',
        year: 2019,
        blurb:
            'Led team to 4th place finish at age 15 in virtual rescue simulation category. Programmed multi-agent coordination, A* pathfinding, and triage algorithms.',
        images: [
            '/images/projects/sydney.jpg',
            '/images/projects/sydney2.jpg',
            '/images/projects/sydney3.jpg',
            '/images/projects/sydney4.jpg',
        ],
        tags: ['multi-agent', 'pathfinding', 'world-class'],
    },
    {
        id: 'robocup-line',
        title: 'RoboCup – Rescue Line Robot',
        year: 2023,
        blurb:
            'Autonomous line-following with debris avoidance, ramp climbing and victim detection. Custom PCB design, PID control loops. Won 5 of 6 categories at nationals.',
        images: [
            '/images/projects/robocup-line.jpg',
            '/images/projects/robocup-line2.jpg',
            '/images/projects/robocup-line3.jpg',
        ],
        tags: ['robotics', 'embedded', 'pid'],
    },
    {
        id: 'heat-pump',
        title: 'Industrial Heat Pump – Diagnostic Model',
        year: 2022,
        blurb:
            'Reverse-engineered a 20-ton commercial heat pump from technical drawings. Built functional 1:200 scale model to resolve €50K+ project dispute.',
        images: [
            '/images/projects/heat-pump.png',
            '/images/projects/heat-pump-cad.png',
            '/images/projects/heat-pump-print.png',
        ],
        tags: ['mechanical', 'reverse-engineering', '3d-printing'],
    },
];

// Stage 4A provisional homepage edit: change these three IDs to curate/order
// the showcase without changing the shared records or the /projects matrix.
export const HOMEPAGE_FEATURED_PROJECT_IDS: readonly [string, string, string] = [
    'thailand-2022',
    'sydney-2019',
    'robocup-line',
];

// Concise tile copy only. Full project titles/blurbs remain in PROJECTS for
// galleries, modals and the unmodified /projects matrix.
export const HOMEPAGE_PROJECT_COPY: Record<string, { title: string; caption: string }> = {
    'thailand-2022': {
        title: 'RoboCup Thailand',
        caption: 'Best Hardware Award. Custom PCBs and a 3D-printed chassis.',
    },
    'sydney-2019': {
        title: 'RoboCup Sydney',
        caption: '4th worldwide at 15. Multi-agent simulation and pathfinding.',
    },
    'robocup-line': {
        title: 'Rescue Line Robot',
        caption: '5 of 6 national categories won. Custom PCBs and PID control.',
    },
};

export const HOMEPAGE_PROJECTS = HOMEPAGE_FEATURED_PROJECT_IDS.map((id) => {
    const project = PROJECTS.find((item) => item.id === id);
    if (!project) throw new Error(`Unknown homepage project: ${id}`);
    return project;
});

// Existing, available project media only. The archive uses 20 tiles drawn from
// this small source pool, not twenty distinct projects. Regenerate the two
// lightweight collages with node scripts/generate-project-mosaic.mjs.
export const PROJECT_ARCHIVE_MEDIA = [
    '/images/projects/robocup-line2.jpg',
    '/images/projects/thailand.jpg',
    '/images/projects/robocup-line.jpg',
    '/images/projects/sydney.jpg',
    '/images/projects/robocup-line3.jpg',
    '/images/projects/heat-pump.png',
];

/*
 * Temporary /projects composition.
 *
 * Keep matrix-only content here so the responsive system can be tested without
 * adding placeholder cards to the home-page Projects section. Replace this
 * array entry-by-entry as final case-study content becomes available.
 * The order is tuned for dense 8/7/6/5/4/3-column packing with no internal holes.
 */
export const PROJECT_MATRIX_PROJECTS: ProjectMatrixItem[] = [
    {
        ...PROJECTS[0],
        size: 3,
        images: [
            '/images/projects/thailand.jpg',
            '/images/achievements/saint-gorazd-2023/award-ceremony-live-tv.jpg',
            '/images/projects/robocup-line2.jpg',
        ],
        hook: 'A flagship robotics case study used to validate the large-card and rich-modal states.',
        overview:
            'Temporary matrix copy. This entry demonstrates a multi-image flagship card and a modal with optional, content-driven sections.',
        challenge:
            'Package complex embedded hardware into a reliable autonomous platform under competition constraints.',
        outcome:
            'A working prototype, documented engineering decisions, and an award-level hardware result.',
        metrics: ['3 image study', 'flagship card', 'rich modal'],
        takeaway:
            'The final case study can replace this temporary narrative without changing the matrix component.',
    },
    {
        ...PROJECTS[1],
        size: 3,
        images: [
            '/images/projects/sydney.jpg',
            '/images/achievements/sydney-2019/hero-podium.jpg',
        ],
        hook: 'A second flagship entry for testing hierarchy across every matrix breakpoint.',
        story:
            '## Temporary case-study structure\n\nThis markdown block demonstrates how a project-specific long-form section appears only when content exists.\n\nThe final portfolio narrative can replace it directly in the data file.',
        takeaway:
            'Large cards retain the full image-led hierarchy even when the matrix collapses to three columns.',
    },
    {
        ...PROJECTS[2],
        size: 2,
        overview:
            'Temporary matrix copy for an important project with multiple images, tags, and a concise modal.',
    },
    {
        ...PROJECTS[3],
        size: 2,
        images: ['/images/projects/heat-pump.png'],
    },
    {
        id: 'placeholder-navigation-sandbox',
        title: 'Navigation Sandbox',
        year: 2023,
        size: 2,
        blurb:
            'Temporary multi-image study for validating image cycling, card focus, and optional project detail sections.',
        images: [
            '/images/projects/robocup-line.jpg',
            '/images/projects/robocup-line2.jpg',
            '/images/projects/robocup-line3.jpg',
        ],
        tags: ['navigation', 'simulation', 'testing'],
        overview:
            'A replaceable matrix-only case study with a longer modal overview and no additional story section.',
        metrics: ['3 images', '2 × 2 card'],
    },
    {
        id: 'placeholder-fabrication-sprint',
        title: 'Fabrication Sprint',
        year: 2022,
        size: 2,
        blurb:
            'Temporary fabrication project for validating a medium card with one image and several hashtags.',
        images: ['/images/projects/heat-pump.png'],
        tags: ['fabrication', 'cad', 'prototype'],
    },
{
        id: 'placeholder-autonomy-testbed',
        title: 'Autonomy Testbed',
        year: 2024,
        size: 2,
        blurb:
            'Temporary multi-image project that completes the medium-card packing and exercises optional modal content.',
        images: [
            '/images/projects/thailand.jpg',
            '/images/projects/robocup-line2.jpg',
        ],
        tags: ['autonomy', 'prototype', 'testing'],
        overview:
            'A replaceable 2 × 2 matrix entry with image cycling, tags, and a concise project overview.',
    },
    {
        id: 'placeholder-field-notes',
        title: 'Field Robotics Notes',
        year: 2024,
        size: 1,
        blurb: 'Temporary project entry for validating the smallest square-card state.',
        images: ['/images/projects/robocup-line3.jpg'],
        tags: ['field-test', 'robotics'],
    },
    {
        id: 'placeholder-sensor-bench',
        title: 'Sensor Fusion Bench',
        year: 2024,
        size: 1,
        blurb: 'Temporary single-image project used to test compact metadata and minimal modal content.',
        images: ['/images/projects/robocup-line2.jpg'],
        tags: ['sensors'],
    },
    {
        id: 'placeholder-control-study',
        title: 'Control Loop Study',
        year: 2023,
        size: 1,
        blurb: 'Temporary project entry for dense matrix packing.',
        images: ['/images/projects/robocup-line.jpg'],
        tags: ['control'],
    },
    {
        id: 'placeholder-mapping-pass',
        title: 'Mapping Pass',
        year: 2022,
        size: 1,
        blurb: 'Temporary compact project with one image and no hashtags.',
        images: ['/images/projects/sydney.jpg'],
    },
    {
        id: 'placeholder-embedded-diagnostics',
        title: 'Embedded Diagnostics',
        year: 2021,
        size: 1,
        blurb: 'Temporary compact project for validating a one-tag state.',
        images: ['/images/projects/thailand.jpg'],
        tags: ['embedded'],
    },
    {
        id: 'placeholder-mechanical-rig',
        title: 'Mechanical Test Rig',
        year: 2021,
        size: 1,
        blurb: 'Temporary single-image project with optional outcome content.',
        images: ['/images/projects/heat-pump.png'],
        tags: ['mechanical', 'testing'],
        outcome:
            'The reusable modal renders this outcome section while omitting challenge, story, media, and links.',
    },
    {
        id: 'placeholder-prototype-log',
        title: 'Prototype Log 01',
        year: 2020,
        size: 1,
        blurb: 'Temporary minimal project entry for filling dense-grid gaps.',
        images: ['/images/projects/robocup-line3.jpg'],
        tags: ['prototype'],
    },
{
        id: 'placeholder-vision-pipeline',
        title: 'Vision Pipeline',
        year: 2020,
        size: 1,
        blurb: 'Temporary compact project for validating dense image-led packing.',
        images: ['/images/projects/sydney.jpg'],
        tags: ['vision'],
    },
{
        id: 'placeholder-pcb-revision',
        title: 'PCB Revision B',
        year: 2020,
        size: 1,
        blurb: 'Temporary compact hardware project with a single image.',
        images: ['/images/projects/thailand.jpg'],
        tags: ['pcb'],
    },
{
        id: 'placeholder-telemetry-pass',
        title: 'Telemetry Pass',
        year: 2019,
        size: 1,
        blurb: 'Temporary minimal entry that completes the responsive matrix composition.',
        images: ['/images/projects/robocup-line2.jpg'],
        tags: ['telemetry'],
    }
];
