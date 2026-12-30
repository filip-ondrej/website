import type { PressVideo } from './readPress';

export function pressEmbed({ provider, videoId }: PressVideo, preview: boolean) {
    if (provider === 'vimeo') {
        const query = preview ? 'background=1&autoplay=0&loop=1&autopause=0&muted=1' : 'autoplay=1';
        return 'https://player.vimeo.com/video/' + videoId + '?' + query;
    }
    // These frames only mount on approach or on activation, after hydration.
    const params = new URLSearchParams({
        enablejsapi: '1', origin: window.location.origin, playsinline: '1',
        autoplay: preview ? '0' : '1',
    });
    if (preview) {
        // A single YouTube video loops only with the matching playlist.
        params.set('loop', '1');
        params.set('playlist', videoId);
        params.set('mute', '1');
        params.set('controls', '0');
        params.set('disablekb', '1');
    }
    return 'https://www.youtube.com/embed/' + videoId + '?' + params;
}

type Player = {
    mute(): void;
    playVideo(): void;
    pauseVideo(): void;
    destroy(): void;
};
type YouTube = {
    Player: new (frame: HTMLIFrameElement, options: {
        events: { onReady(): void; onStateChange(event: { data: number }): void };
    }) => Player;
};

declare global {
    interface Window {
        YT?: YouTube;
        onYouTubeIframeAPIReady?: () => void;
    }
}

const waiting = new Set<(api: YouTube) => void>();
let loading = false;

function whenReady(bind: (api: YouTube) => void) {
    if (window.YT?.Player) {
        bind(window.YT);
        return () => {};
    }
    waiting.add(bind);
    if (!loading) {
        loading = true;
        const previous = window.onYouTubeIframeAPIReady;
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        const finish = () => {
            loading = false;
            script.onerror = null;
            window.onYouTubeIframeAPIReady = previous;
            const api = window.YT;
            if (api?.Player) waiting.forEach(listener => listener(api));
            else script.remove();
            waiting.clear();
        };
        window.onYouTubeIframeAPIReady = () => {
            finish();
            previous?.();
        };
        script.onerror = finish;
        document.head.appendChild(script);
    }
    return () => { waiting.delete(bind); };
}

// React owns the iframe. Keep the API attached for its lifetime and apply
// the latest visibility/coverage decision even when readiness arrives late.
export function youtubePlayer(frame: HTMLIFrameElement, ended?: () => void) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, covered = false, disposed = false, ready = false;
    let last: boolean | undefined;
    let player: Player | undefined;
    function sync() {
        if (!player || !ready || disposed || !frame.isConnected) return;
        const play = !covered && visible && !motion.matches && !document.hidden;
        if (play === last) return;
        last = play;
        if (play) {
            player.mute();
            player.playVideo();
        } else player.pauseVideo();
    }
    const observer = ended ? null : new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        visible = entry.isIntersecting && entry.intersectionRatio > 0;
        sync();
    }, { threshold: [0, 0.00001] });
    if (observer) {
        observer.observe(frame);
        motion.addEventListener('change', sync);
        document.addEventListener('visibilitychange', sync);
    }
    const cancel = whenReady(api => {
        if (disposed || !frame.isConnected) return;
        player = new api.Player(frame, { events: {
            onReady() {
                ready = true;
                if (!ended || covered) sync();
            },
            onStateChange({ data }) {
                if (disposed || !frame.isConnected) return;
                if (data === 0 && !covered) ended?.();
                if (data === 1 && (covered || (!ended && !last))) player?.pauseVideo();
            },
        } });
    });
    return {
        cover() {
            covered = true;
            if (ended && ready) {
                player?.mute();
                player?.pauseVideo();
            } else sync();
        },
        uncover() { covered = false; sync(); },
        dispose() {
            disposed = true;
            cancel();
            observer?.disconnect();
            motion.removeEventListener('change', sync);
            document.removeEventListener('visibilitychange', sync);
            if (!frame.isConnected) player?.destroy();
        },
    };
}
