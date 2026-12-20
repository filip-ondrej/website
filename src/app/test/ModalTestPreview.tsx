'use client';

import {useScrollLock} from '@/lib/useScrollLock';

export default function ModalTestPreview({studio}: {studio?: string}) {
    useScrollLock(true);

    const title = studio ? 'Motion studio' : 'Engineering project modal prototype';
    return (
        <main aria-label={title}>
            <iframe
                title={title}
                srcDoc={studio}
                src={studio ? undefined : '/test-samples/project-modal/index.html'}
                allowFullScreen
                onLoad={event => event.currentTarget.contentWindow?.focus()}
                style={{
                    position: 'fixed',
                    inset: 0,
                    width: '100%',
                    height: '100dvh',
                    border: 0,
                    background: '#0b0b0d',
                    zIndex: 2000,
                }}
            />
        </main>
    );
}
