'use client';

import { useLayoutEffect } from 'react';

/**
 * Shared scroll lock for startup and full-screen overlays.
 *
 * Two jobs, both centralized here so individual overlays don't reinvent them:
 *   1. Lock the page behind the overlay (`body { overflow: hidden }`).
 *   2. Set `data-scroll-locked` on <html>, which the ProgressLine's global wheel
 *      handler checks to YIELD — that handler is non-passive and preventDefaults every
 *      wheel event to drive the custom "journey" scroll, which otherwise swallows an
 *      overlay's own scrolling. With this flag, overlays scroll natively and NO overlay
 *      needs per-element onWheel/stopPropagation guards anymore.
 *
 * Reference-counted so nested/stacked overlays don't unlock each other early.
 */
let lockCount = 0;
let savedOverflow = '';

export function acquireScrollLock() {
    const { body, documentElement: root } = document;
    if (lockCount++ === 0) {
        savedOverflow = body.style.overflow;
        const width = body.getBoundingClientRect().width;
        root.setAttribute('data-scroll-locked', '');
        body.style.overflow = 'hidden';
        // Stable gutters and overlay scrollbars normally need no help.
        // Reserve only space actually released by hiding the scrollbar.
        const released = body.getBoundingClientRect().width - width;
        if (released > 0) body.style.setProperty('--lock-gutter', `${released}px`);
    }
    let released = false;
    return () => {
        if (released) return;
        released = true;
        if (--lockCount === 0) {
            body.style.removeProperty('--lock-gutter');
            body.style.overflow = savedOverflow;
            root.removeAttribute('data-scroll-locked');
        }
    };
}

export function useScrollLock(active: boolean) {
    useLayoutEffect(() => {
        if (active) return acquireScrollLock();
    }, [active]);
}
