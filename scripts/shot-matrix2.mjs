import { run } from './browser-checks.mjs';
import { matrix } from './story-checks.mjs';

await run({ matrix });
