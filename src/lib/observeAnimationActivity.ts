/** Imperative visibility/motion policy; animation ticks need no React state. */
export function observeAnimationActivity(
    element: Element,
    update: (visible: boolean, reduced: boolean) => void,
) {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rect = element.getBoundingClientRect();
    let intersects = rect.bottom > 0 && rect.top < window.innerHeight &&
        rect.right > 0 && rect.left < window.innerWidth;
    const notify = () => update(intersects && !document.hidden, motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
        intersects = entry.isIntersecting;
        notify();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', notify);
    motion.addEventListener('change', notify);
    notify();
    return () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', notify);
        motion.removeEventListener('change', notify);
    };
}

// React 19 callback ref for continuous CSS effects. Pause in place so a
// return to the viewport resumes the same keyframes without a new entrance.
export function observeDecorativeLoop(element: HTMLElement | SVGElement | null) {
    if (!element) return;
    return observeAnimationActivity(element, (visible, reduced) => {
        element.style.animationPlayState = visible && !reduced ? 'running' : 'paused';
    });
}
