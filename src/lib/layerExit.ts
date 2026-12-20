// The owning dialog stays mounted and keeps its lock and focus until finish.
// A forced unmount cancels this session without closing a replacement dialog.
export function createLayerExit(layer: HTMLElement, panel: HTMLElement, kind: 'story' | 'media', finish: () => void) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations: Animation[] = [];
    let closing = false;
    let done = false;

    function block(event: Event) {
        event.preventDefault();
        event.stopImmediatePropagation();
    }

    function dispose() {
        done = true;
        reduced.removeEventListener('change', complete);
        document.removeEventListener('visibilitychange', complete);
        document.removeEventListener('keydown', block, true);
        layer.removeEventListener('click', block, true);
        layer.removeEventListener('wheel', block, true);
        animations.forEach(animation => animation.cancel());
    }

    function complete() {
        if (done) return;
        done = true;
        // Hold the final frame until the owner actually removes the DOM.
        if (layer.isConnected) finish();
    }

    function close() {
        if (closing || done) return;
        closing = true;
        if (reduced.matches || document.hidden || !layer.animate) return complete();

        document.addEventListener('keydown', block, true);
        layer.addEventListener('click', block, true);
        layer.addEventListener('wheel', block, {capture: true, passive: false});
        reduced.addEventListener('change', complete);
        document.addEventListener('visibilitychange', complete);

        const story = kind === 'story';
        const options: KeyframeAnimationOptions = {
            duration: story ? 300 : 250,
            easing: 'cubic-bezier(0.42,0,1,1)',
            fill: 'forwards',
        };
        // A close during entry must start at the painted pose, including any
        // partial panel fade. Keep the two layers on the same timeline.
        const {transform, opacity} = getComputedStyle(panel);
        const target = story ? 'translateY(16px) scale(.98)' : 'scale(.97)';
        animations.push(
            panel.animate([{transform, opacity}, {transform: target, opacity}], options),
            layer.animate([{opacity: getComputedStyle(layer).opacity}, {opacity: 0}], options),
        );
        Promise.all(animations.map(animation => animation.finished)).then(complete, complete);
    }

    return {close, dispose, get closing() { return closing; }};
}
