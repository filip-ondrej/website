'use client';
import React from 'react';
import ProjectModal from '@/components/ProjectModal';
import AchievementModal, { type AchievementData } from '@/components/AchievementModal';
import CollaborationModal, { type CollaborationData } from '@/components/CollaborationModal';
import { PROJECTS } from '@/data/projects';
import { loadAchievement } from '@/lib/loadAchievement';
import { loadCollaboration } from '@/lib/loadCollaboration';
import { project as prototype } from '../../../../public/test-samples/project-modal/content.js';
import type { StoryChapter } from '@/components/story-modal/types';
const rook = JSON.parse(JSON.stringify(prototype).replaceAll('assets/rook/', '/test-samples/project-modal/assets/rook/'));
export default function Preview() {
    const [reviewLogo, setReviewLogo] = React.useState(false);
    React.useEffect(() => { setReviewLogo(new URLSearchParams(location.search).has('logo')); }, []);
    const [revision, rerender] = React.useReducer(n => n + 1, 0);
    const [closedRevision, setClosedRevision] = React.useState(-1);
    React.useEffect(() => {
        const update = () => rerender();
        window.addEventListener('modal-review-rerender', update);
        return () => window.removeEventListener('modal-review-rerender', update);
    }, []);
    const close = () => { setClosedRevision(revision); setOpen(false); };
    const [open, setOpen] = React.useState(false), [domain, setDomain] = React.useState('project'), [minimal, setMinimal] = React.useState(false), [blocks, setBlocks] = React.useState(false);
    const [achievement, setAchievement] = React.useState<AchievementData | null>(null), [collab, setCollab] = React.useState<CollaborationData | null>(null);
    React.useEffect(() => { const q = new URLSearchParams(location.search); setDomain(q.get('domain') || 'project'); setMinimal(q.has('minimal')); setBlocks(q.has('blocks')); Promise.all([loadAchievement('2019-06-sydney'), loadCollaboration('mtec')]).then(([a, c]) => { setAchievement(a); setCollab(c); }); }, []);
    const rich = { chapters: rook.chapters as StoryChapter[], images: rook.hero.map((i: {
            src: string;
        }) => i.src) };
    const a = achievement && (blocks ? { ...achievement, ...rich, title: rook.title, hook: rook.hook } : minimal ? { ...achievement, title: 'Minimal achievement', images: [], challenge: '', outcome: '', metrics: [], insight: '', story: 'A short achievement story.' } : achievement);
    const c = collab && (blocks ? { ...collab, ...rich, name: rook.title, description: rook.hook } : minimal ? { ...collab, name: 'Minimal collaboration', images: [], outcomes: [], story: 'A short collaboration story.' } : collab);
    const p = blocks ? { ...PROJECTS[1], ...rich, title: rook.title, hook: rook.hook } : minimal ? { id: 'minimal', title: 'Project without hero media', blurb: 'A short project overview.', images: [] } : PROJECTS[1];
    return <main data-revision={revision} data-closed-revision={closedRevision} style={{ minHeight: '200vh', padding: 60 }}><button id="review-open" onClick={() => setOpen(true)}>Open {domain}</button>{domain === 'project' ? <ProjectModal data={p} isOpen={open} onClose={close}/> : domain === 'achievement' ? <AchievementModal data={a} isOpen={open} onClose={close}/> : <CollaborationModal data={c} isOpen={open} logo={reviewLogo ? '/logos/mtec.svg' : undefined} onClose={close}/>}</main>;
}
