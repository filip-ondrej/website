// Only the SDK is shared. Each dialog owns its player and subscriptions.
type Listener = (data: { fullscreen: boolean }) => void;
type Player = {
    on(event: string, listener: Listener): void;
    off(event: string, listener: Listener): void;
    ready(): Promise<void>;
    pause(): Promise<void>;
    play(): Promise<void>;
    destroy(): Promise<void>;
};
type Constructor = new (frame: HTMLIFrameElement) => Player;

declare global {
    interface Window {
        Vimeo?: { Player: Constructor };
    }
}

const source = 'https://player.vimeo.com/api/player.js';
type Subscriber = (create: Constructor) => void;
let pending: Set<Subscriber> | undefined;

// A stalled network request must not retain a chain of closed React sessions.
// Keep the in-flight script across closes but remove each obsolete subscriber.
function whenLoaded(subscribe: Subscriber) {
    const Player = window.Vimeo?.Player;
    if (typeof Player === 'function') {
        subscribe(Player);
        return () => {};
    }

    const listeners = pending ?? new Set<Subscriber>();
    listeners.add(subscribe);
    if (!pending) {
        pending = listeners;
        const script = document.createElement('script');
        script.src = source;
        const finish = (ctor?: Constructor) => {
            if (pending !== listeners) return;
            pending = undefined;
            script.onload = script.onerror = null;
            if (typeof ctor === 'function') {
                listeners.forEach(listener => listener(ctor));
            } else {
                // Allow a later deliberate open to retry a failed request.
                script.remove();
            }
            listeners.clear();
        };
        script.onload = () => finish(window.Vimeo?.Player);
        script.onerror = () => finish();
        document.body.appendChild(script);
    }
    return () => { listeners.delete(subscribe); };
}

// An unavailable embed or denied autoplay must not interrupt dialog cleanup.
async function attempt(command: () => void | Promise<void>) {
    try { await command(); } catch { /* The iframe can still be closed manually. */ }
}

export function watchVimeoDialog(frame: HTMLIFrameElement, ended: () => void, closing?: () => boolean) {
    let active = true;
    let player: Player | undefined;
    let refresh = 0;
    const current = () => active && frame.isConnected && !closing?.();
    const onEnd = () => {
        if (current()) {
            active = false;
            ended();
        }
    };
    const onFullscreen: Listener = data => {
        if (!current() || data.fullscreen || refresh) return;
        refresh = requestAnimationFrame(() => {
            refresh = 0;
            if (!current()) return;
            window.dispatchEvent(new Event('scroll'));
            window.dispatchEvent(new Event('resize'));
        });
    };
    const cancel = whenLoaded(Player => {
        if (!current()) return;
        void attempt(() => {
            player = new Player(frame);
            player.on('ended', onEnd);
            player.on('fullscreenchange', onFullscreen);
        });
    });

    return () => {
        active = false;
        cancel();
        cancelAnimationFrame(refresh);
        const owned = player;
        if (!owned) return;
        void attempt(() => owned.off('ended', onEnd));
        void attempt(() => owned.off('fullscreenchange', onFullscreen));
        // Vimeo destroy removes its iframe. React owns the DOM and may replay
        // effects on a still-mounted frame, so only destroy detached players.
        if (!frame.isConnected) void attempt(() => owned.destroy());
    };
}

// Keep the approach window for player startup, but never boot a decorative
// embed for a hidden tab or an initial reduced-motion preference.
export function onVimeoApproach(section: Element, mount: () => void) {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;
    const observer = new IntersectionObserver(entries => {
        near = entries[entries.length - 1].isIntersecting;
        check();
    }, { rootMargin: '100% 0px' });
    function stop() {
        near = false;
        observer.disconnect();
        motion.removeEventListener('change', check);
        document.removeEventListener('visibilitychange', check);
    }
    function check() {
        if (!near || motion.matches || document.hidden) return;
        stop();
        mount();
    }
    motion.addEventListener('change', check);
    document.addEventListener('visibilitychange', check);
    observer.observe(section);
    return stop;
}

// The iframe stays mounted so the video can resume in place. Use the actual
// clipped intersection, including partially visible cards during track motion.
export function vimeoBackground(frame: HTMLIFrameElement) {
    const origin = 'https://player.vimeo.com';
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let intersects: boolean | undefined;
    let responsive = false;
    let covered = false;
    let disposed = false;
    let last: boolean | undefined;
    let player: Player | undefined;
    let ready = false;
    let cancel: (() => void) | undefined;

    function sync() {
        if (disposed || !frame.isConnected || intersects === undefined || (!responsive && !ready)) return;
        const play = intersects && !document.hidden && !motion.matches && !covered;
        if (last === play) return;
        last = play;
        const owned = player;
        if (owned && ready) {
            void attempt(() => play ? owned.play() : owned.pause());
        } else {
            // The same player protocol as the Press exit. Don't require an
            // SDK download just to manage a muted preview.
            frame.contentWindow?.postMessage({ method: play ? 'play' : 'pause' }, origin);
        }
    }

    // A Vimeo ready event or ping reply proves the document can receive
    // commands. A late reply reconciles the current state only once.
    function ping() {
        if (!disposed && !responsive) frame.contentWindow?.postMessage({ method: 'ping' }, origin);
    }
    function message(event: MessageEvent) {
        if (responsive || event.origin !== origin || event.source !== frame.contentWindow) return;
        let data = event.data;
        if (typeof data === 'string') {
            try { data = JSON.parse(data); } catch { return; }
        }
        if (data?.event !== 'ready' && data?.method !== 'ping') return;
        responsive = true;
        sync();
    }
    const observer = new IntersectionObserver(entries => {
        const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
        intersects = isIntersecting && intersectionRatio > 0;
        sync();
    }, { threshold: [0, 0.00001] });
    observer.observe(frame);
    frame.addEventListener('load', ping);
    window.addEventListener('message', message);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);

    ping();

    return {
        // Press keeps its message-based controls. Promo also retains its
        // existing SDK ownership once its foreground player has requested it.
        cover(useSdk = false) {
            covered = true;
            sync();
            if (!useSdk || player) return;
            cancel = whenLoaded(Player => {
                if (!covered || disposed || !frame.isConnected) return;
                void attempt(async () => {
                    const owned = new Player(frame);
                    player = owned;
                    await owned.ready();
                    if (player !== owned) return;
                    ready = true;
                    if (covered) sync();
                });
            });
        },
        uncover() {
            covered = false;
            cancel?.();
            cancel = undefined;
            sync();
        },
        dispose() {
            disposed = true;
            observer.disconnect();
            frame.removeEventListener('load', ping);
            window.removeEventListener('message', message);
            motion.removeEventListener('change', sync);
            document.removeEventListener('visibilitychange', sync);
            cancel?.();
            const owned = player;
            player = undefined;
            if (owned && !frame.isConnected) void attempt(() => owned.destroy());
        },
    };
}
