// Scrollbar-drag simulation: external scrollTo bursts (the engine adopts them
// exactly like thumb-drag events). Reports tip trailing during the drag and
// tip settle time after the page stops.
import puppeteer from 'puppeteer-core';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const b = await puppeteer.launch({
    executablePath: EDGE, headless: true,
    args: ['--no-first-run', '--hide-scrollbars'],
});
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });
await p.goto('http://localhost:3001', { waitUntil: 'networkidle2', timeout: 90000 });
await p.waitForFunction(() => window.__loaderPerf?.reveal !== undefined, { timeout: 60000 }).catch(() => {});
await new Promise(r => setTimeout(r, 2000));

const drag = async (label, stepPx, intervalMs, steps, startY) => {
    const res = await p.evaluate(async ({ stepPx, intervalMs, steps, startY }) => {
        const sleep = (ms) => new Promise(r => setTimeout(r, ms));
        window.scrollTo(0, startY);
        await sleep(600); // let any catch-up from positioning finish

        const max = document.documentElement.scrollHeight - window.innerHeight;
        const samples = [];
        let y = startY;
        const t0 = performance.now();

        // rAF sampler running through the whole test
        let sampling = true;
        const tick = () => {
            samples.push({
                t: Math.round(performance.now() - t0),
                y: Math.round(window.scrollY),
                tip: Math.round(window.progressTipY ?? -1),
            });
            if (sampling) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);

        // the "drag": external scroll steps
        for (let i = 0; i < steps; i++) {
            y = Math.min(max, y + stepPx);
            window.scrollTo(0, y);
            await sleep(intervalMs);
            if (y >= max) break;
        }
        const dragEnd = performance.now() - t0;

        // wait for tip to settle
        let settled = null;
        let lastTip = null;
        let stableSince = null;
        while (performance.now() - t0 < dragEnd + 4000) {
            const tip = Math.round(window.progressTipY ?? -1);
            if (lastTip !== null && Math.abs(tip - lastTip) < 1) {
                if (stableSince === null) stableSince = performance.now() - t0;
                if (performance.now() - t0 - stableSince > 300) { settled = stableSince; break; }
            } else {
                stableSince = null;
            }
            lastTip = tip;
            await sleep(30);
        }
        sampling = false;

        // max tip distance behind the page-mapped position during drag ≈ use
        // final settle tip vs page relation: report max |tip - (y + finalOffset)|
        const final = samples[samples.length - 1];
        const offset = final.tip - final.y; // mapped tip ≈ y + offset near settle
        let maxBehind = 0;
        for (const s of samples) {
            if (s.t < dragEnd) maxBehind = Math.max(maxBehind, Math.abs((s.y + offset) - s.tip));
        }
        return { dragEnd: Math.round(dragEnd), settled: settled ? Math.round(settled) : null, maxBehind: Math.round(maxBehind) };
    }, { stepPx, intervalMs, steps, startY });

    const lag = res.settled !== null ? res.settled - res.dragEnd : '>4000';
    console.log(`${label}: drag ended ${res.dragEnd}ms, tip settled ${res.settled}ms → TIP LAG AFTER STOP: ${lag}ms; max trailing during drag ≈ ${res.maxBehind}px`);
};

await drag('SLOW drag (40px/30ms, 2.6kpx)', 40, 30, 65, 1000);
await drag('FAST drag (250px/16ms, 15kpx)', 250, 16, 60, 1000);

await b.close().catch(() => {});
process.exit(0);
