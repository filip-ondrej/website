// Archive display choices, keyed by stable project ID. The optional
// focal points follow gallery order and use CSS object-position percentages.
export type ArchivePresentation = Record<string, {
    shortTitle?: string;
    focalPoints?: readonly (`${number}% ${number}%` | undefined)[];
}>;

export const presentation: ArchivePresentation = {
    'thailand-2022': { shortTitle: 'RoboCup Thailand', focalPoints: ['50% 60%'] },
    'sydney-2019': { shortTitle: 'RoboCup Sydney', focalPoints: ['50% 50%', '50% 40%'] },
    'robocup-line': { shortTitle: 'Rescue Line', focalPoints: ['50% 54%', '50% 55%', '50% 50%'] },
    'heat-pump': { shortTitle: 'Heat Pump' },
    'placeholder-navigation-sandbox': { shortTitle: 'Navigation' },
    'placeholder-fabrication-sprint': { shortTitle: 'Fabrication' },
    'placeholder-autonomy-testbed': { shortTitle: 'Autonomy' },
    'placeholder-field-notes': { shortTitle: 'Field Notes' },
    'placeholder-sensor-bench': { shortTitle: 'Sensors' },
    'placeholder-control-study': { shortTitle: 'Control' },
    'placeholder-mapping-pass': { shortTitle: 'Mapping' },
    'placeholder-embedded-diagnostics': { shortTitle: 'Diagnostics' },
    'placeholder-mechanical-rig': { shortTitle: 'Test Rig' },
    'placeholder-prototype-log': { shortTitle: 'Prototype' },
    'placeholder-vision-pipeline': { shortTitle: 'Vision' },
    'placeholder-pcb-revision': { shortTitle: 'PCB Rev B' },
    'placeholder-telemetry-pass': { shortTitle: 'Telemetry' },
};
