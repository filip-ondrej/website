'use client';
import React from 'react';
import { useScrollLock } from '@/lib/useScrollLock';
import { bindStory } from './runtime';
import { renderers, normalize, slides, controls, esc } from './blocks';
import type { Photo, StoryChapter } from './types';
import './shell.css';
import './project-body.css';
import './collaboration-body.css';
import './gallery.css';
import './documents.css';
import './blocks.css';
import './viewer.css';
import './fallback.css';
export type { StoryChapter, StoryBlock } from './types';
export const readTimeOf = (raw: string) => Math.max(1, Math.ceil(raw.replace(/!\[[^\]]*\]\([^)]*\)|```[\s\S]*?```|`[^`]*`/g, ' ').replace(/[^\w\s]|_/g, ' ').trim().split(/\s+/).filter(Boolean).length / 225));
export type StoryShellData = {
    title: string;
    hero: (string | Photo)[];
    meta?: string[];
    hook?: string;
    label: string;
    color?: string;
    logo?: string;
    chapters: {
        id: string;
        name: string;
    }[];
};
export function SharedStoryModal({ story: incomingStory, chapters: incomingChapters, children: incomingChildren, domain, onClose, startIndex: incomingStartIndex = 0 }: {
    story: StoryShellData;
    chapters?: StoryChapter[];
    children?: React.ReactNode;
    domain: 'project' | 'achievement' | 'collaboration';
    onClose: () => void;
    startIndex?: number;
}) {
    // A keyed mount is one reading session; adapters remount for another story ID.
    // Freeze content too: parent-created equivalent objects/JSX must not replace
    // DOM currently owned by galleries, native media or an active CAD viewer.
    const [session] = React.useState(() => ({story: incomingStory, chapters: incomingChapters, children: incomingChildren, startIndex: incomingStartIndex}));
    const {story, chapters, children, startIndex} = session;
    const root = React.useRef<HTMLDivElement>(null), close = React.useRef(onClose);
    React.useLayoutEffect(() => { close.current = onClose; }, [onClose]);
    useScrollLock(true);
    const hero = story.hero.map(i => typeof i === 'string' ? { src: i.split('#')[0].trim(), alt: story.title } : i).filter(i => i.src?.trim());
    // A collaboration logo can sustain an explicit introduction chapter without
    // turning that logo into a photograph gallery.
    const chapterMedia = hero.length || domain !== 'collaboration' || !story.logo ? hero : [{src: story.logo}];
    const normalized = chapters ? normalize({ ...story, hero: chapterMedia, chapters }) : null;
    const nav: {
        id: string;
        name: string;
    }[] = normalized ? normalized.chapters.map((c: StoryChapter) => ({ id: c.id, name: c.nav || c.title || c.id })) : story.chapters;
    const heroId = normalized ? normalized.chapters.find((c: StoryChapter) => c.hero)?.id : nav[0]?.id;
    const mediaHeroMarkup = (id: string, next?: string) => `<section class="modal-hero visual-container" id="${esc(id)}" ${hero.length ? 'data-gallery' : ''}><div class="hero-media">${hero.length ? slides(hero, true) : story.logo ? `<div class="hero-logo-wrapper"><img class="hero-logo" src="${esc(story.logo)}" alt="${esc(story.title)}" width="200" height="200"></div>` : ''}<div class="hero-overlay"></div><div class="hero-grid"></div></div>${hero.length > 1 ? controls(hero) : ''}<div class="hero-content"><div class="hero-meta">${(story.meta || []).map((m, i) => `${i ? '<span class="meta-divider">/</span>' : ''}<span class="meta-item">${esc(m)}</span>`).join('')}</div><h1 class="hero-title"><span class="title-word">${esc(story.title)}</span></h1>${story.hook ? `<p class="hero-hook">${esc(story.hook)}</p>` : ''}${next ? `<button class="scroll-indicator" data-chapter="${esc(next)}"><span class="scroll-text">Read the Story</span><svg class="scroll-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M19 12l-7 7-7-7"/></svg></button>` : ''}</div></section>`;
    const fallbackMarkup = (id?: string) => `<section class="modal-intro-fallback" ${id ? `id="${esc(id)}"` : ''} ${domain === 'collaboration' ? 'data-intro-layout="text"' : 'data-content-error="missing-hero-image"'}><h1 class="hero-title"><span class="title-word">${esc(story.title)}</span></h1>${story.hook ? `<p class="hero-hook">${esc(story.hook)}</p>` : ''}</section>`;
    const heroMarkup = (id: string, next?: string) => hero.length || (domain === 'collaboration' && story.logo) ? mediaHeroMarkup(id, next) : fallbackMarkup(id);
    // nav/heroId are derived arrays, not lifecycle dependencies. Read their initial
    // values once; the mutable close ref always calls the latest committed callback.
    const binding = React.useRef({nav, heroId, startIndex});
    React.useEffect(() => {
        const el = root.current;
        if (!el) return;
        const {nav, heroId, startIndex} = binding.current;
        return bindStory(el, () => close.current(), nav, heroId, startIndex);
    }, []);
    // Keep HTML prop objects stable too: React can otherwise replace the same
    // innerHTML on a parent render, detaching an active imperative viewer.
    const [content] = React.useState(() => {
    let number = 0;
    return <div ref={root} className="story-modal achievement-modal-backdrop r-modal-backdrop" data-domain={domain} style={{ '--impact-color': story.color || '#fff' } as React.CSSProperties}>
 <article className="achievement-modal-container r-modal-shell" role="dialog" aria-modal="true" aria-label={story.title} tabIndex={-1}>
 <header className="progress-system"><div className="progress-bar" aria-hidden="true"/><div className="panel-left"><div className="impact-scale">{story.color && <span className="impact-dot" style={{ background: story.color }}/>}<span className="impact-label">{story.label}</span></div></div><nav className="section-dots" aria-label="Story chapters">{nav.map(c => <button key={c.id} className="section-dot" data-chapter={c.id} aria-label={`Jump to ${c.name}`}><span className="section-dot-inner"/><span className="section-label">{c.name}</span></button>)}</nav><button className="close-btn-panel" data-close-story aria-label="Close"><div className="close-icon"><span /><span /></div></button></header>
 {normalized ? <>{!heroId && <div dangerouslySetInnerHTML={{ __html: fallbackMarkup() }}/>}{normalized.chapters.map((c: StoryChapter, i: number) => <React.Fragment key={c.id}>{c.hero && <div dangerouslySetInnerHTML={{ __html: heroMarkup(c.id, c.blocks?.length ? `${c.id}-content` : normalized.chapters[i + 1]?.id) }}/>}{!!c.blocks?.length && <section id={c.hero ? `${c.id}-content` : c.id} className={`story-section ${number === 0 ? 'stakes-section' : 'story-content'}`}>{!c.hero && <div className="section-header"><span className="section-number">{String(++number).padStart(2, '0')}</span><span className="section-title">{c.title}</span></div>}{c.blocks.map((b, j) => <div key={j} className="block" data-block={b.type} data-wide={b.width === 'wide' ? '' : undefined} data-technical={b.technical ? '' : undefined} dangerouslySetInnerHTML={{ __html: renderers[b.type](b as never) }}/>)}</section>}</React.Fragment>)}</> : <><div dangerouslySetInnerHTML={{ __html: heroMarkup(heroId || 'intro', nav[1]?.id) }}/><div className="legacy-story">{children}</div></>}
 </article></div>;
    });
    return content;
}

