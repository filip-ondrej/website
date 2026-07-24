// Isolated external jump (PgDn / track click): tip must GLIDE, not teleport.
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

const res = await p.evaluate(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    window.scrollTo(0, 2000);
    await sleep(800);

    const tips = [];
    let sampling = true;
    const tick = () => {
        tips.push(Math.round(window.progressTipY ?? -1));
        if (sampling) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    window.scrollTo(0, 2900); // one isolated 900px jump
    await sleep(700);
    sampling = false;

    const steps = [];
    for (let i = 1; i < tips.length; i++) steps.push(Math.abs(tips[i] - tips[i - 1]));
    const moved = steps.filter(s => s >= 1);
    return { totalTip: tips[tips.length - 1] - tips[0], framesMoving: moved.length, maxStep: Math.max(...steps) };
});
console.log(`isolated 900px jump: tip travelled ${res.totalTip}px over ${res.framesMoving} frames, max per-frame step ${res.maxStep}px (cap 120)`);

await b.close().catch(() => {});
process.exit(0);
