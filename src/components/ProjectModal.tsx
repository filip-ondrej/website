'use client';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { SharedStoryModal, type StoryChapter } from './story-modal/SharedStoryModal';
export type ProjectVideo = {
    src: string;
    poster?: string;
    caption?: string;
};
export type ProjectDoc = {
    label: string;
    href: string;
};
// The card only needs id/title/year/blurb/images/tags. Everything below `--- rich ---`
// is OPTIONAL and drives the detail modal â€” each block renders ONLY when its field is
// present, so the data can be filled in later without touching this component and the
// modal grows from "gallery + overview" into a full case study as content arrives.
export type ProjectModalData = {
    chapters?: StoryChapter[];
    id: string;
    title: string;
    year?: number;
    blurb: string;
    images: string[];
    tags?: string[];
    // --- rich (optional) ---
    hook?: string; // one-line hero subtitle
    overview?: string; // fuller intro paragraph (falls back to blurb)
    challenge?: string; // "the stakes" â€” the problem
    outcome?: string; // "the stakes" â€” the result
    metrics?: string[]; // stat badges e.g. "4th / 20+ countries"
    story?: string; // long-form markdown; supports ![IMAGE-n] / ![VIDEO-n]
    takeaway?: string; // the lesson / reflection
    videos?: ProjectVideo[]; // embedded videos (Media section + ![VIDEO-n])
    documents?: ProjectDoc[]; // external docs / links (footer buttons)
};
type Props = {
    data: ProjectModalData | null;
    isOpen: boolean;
    onClose: () => void;
    startIndex?: number; // gallery opens on the image the card was showing
};
function LegacyBody({ data }: {
    data: ProjectModalData;
}) {
    const images = data.images ?? [], videos = data.videos ?? [], overviewText = data.overview ?? data.blurb;
    return <>                {/* OVERVIEW â€” description + optional metrics + tags */}
                <div id="project-overview" data-nav-section className="story-section overview-section">
                    <div className="section-header">
                        <span className="section-number">01</span>
                        <span className="section-title">OVERVIEW</span>
                    </div>

                    <div className="overview-content">
                        <p className="overview-text">{overviewText}</p>

                        {data.metrics && data.metrics.length > 0 && (<div className="metrics-grid">
                                {data.metrics.map((m, i) => (<div key={i} className="metric-badge" data-value={m}>{m}</div>))}
                            </div>)}

                        {data.tags && data.tags.length > 0 && (<div className="overview-tags">
                                {data.tags.map((t) => (<span key={t} className="tag">#{t}</span>))}
                            </div>)}
                    </div>
                </div>

                {/* STAKES â€” challenge â†’ outcome (renders only if provided) */}
                {(data.challenge || data.outcome) && (<div id="project-stakes" data-nav-section className="story-section stakes-section">
                        <div className="section-header">
                            <span className="section-number">02</span>
                            <span className="section-title">THE STAKES</span>
                        </div>
                        <div className="stakes-container">
                            {data.challenge && (<div className="stake-card">
                                    <div className="stake-label">Challenge</div>
                                    <p>{data.challenge}</p>
                                </div>)}
                            {data.challenge && data.outcome && (<div className="stakes-divider"><span className="divider-line"/><span className="divider-arrow">â†’</span><span className="divider-line"/></div>)}
                            {data.outcome && (<div className="stake-card">
                                    <div className="stake-label">Outcome</div>
                                    <p>{data.outcome}</p>
                                </div>)}
                        </div>
                    </div>)}

                {/* STORY â€” long-form markdown with ![IMAGE-n] / ![VIDEO-n] embeds */}
                {data.story && (<div id="project-story" data-nav-section className="story-section story-content">
                        <div className="section-header">
                            <span className="section-number">03</span>
                            <span className="section-title">THE STORY</span>
                        </div>
                        <ReactMarkdown components={{
                h2: ({ children, ...props }) => <h2 className="story-h2" {...props}>{children}</h2>,
                h3: ({ children, ...props }) => <h3 className="story-h3" {...props}>{children}</h3>,
                p: ({ children, ...props }) => {
                    const text = children?.toString() || '';
                    const imgMatch = text.match(/!\[IMAGE-(\d+)\]/);
                    if (imgMatch) {
                        const img = images[parseInt(imgMatch[1], 10)];
                        if (!img)
                            return null;
                        const [path, caption] = img.split('#').map((s) => s.trim());
                        return (<figure className="story-media">
                                                <img src={path} alt={caption || ''} loading="lazy" decoding="async"/>
                                                {caption && <figcaption>{caption}</figcaption>}
                                            </figure>);
                    }
                    const vidMatch = text.match(/!\[VIDEO-(\d+)\]/);
                    if (vidMatch) {
                        const v = videos[parseInt(vidMatch[1], 10)];
                        if (!v)
                            return null;
                        return (<figure className="story-media">
                                                <video src={v.src} poster={v.poster} controls preload="metadata"/>
                                                {v.caption && <figcaption>{v.caption}</figcaption>}
                                            </figure>);
                    }
                    return <p className="story-p" {...props}>{children}</p>;
                },
                ul: ({ children, ...props }) => <ul className="story-list" {...props}>{children}</ul>,
                ol: ({ children, ...props }) => <ol className="story-list ordered" {...props}>{children}</ol>,
                li: ({ children, ...props }) => <li className="story-li" {...props}>{children}</li>,
                blockquote: ({ children, ...props }) => (<blockquote className="story-quote" {...props}><span className="quote-mark">|</span>{children}</blockquote>),
                strong: ({ ...props }) => <strong className="story-emphasis" {...props}/>,
            }}>
                            {data.story}
                        </ReactMarkdown>
                    </div>)}

                {/* MEDIA â€” standalone videos not embedded in the story */}
                {videos.length > 0 && (<div id="project-media" data-nav-section className="story-section media-section">
                        <div className="section-header">
                            <span className="section-number">04</span>
                            <span className="section-title">MEDIA</span>
                        </div>
                        <div className="media-list">
                            {videos.map((v, i) => (<figure key={i} className="story-media">
                                    <video src={v.src} poster={v.poster} controls preload="metadata"/>
                                    {v.caption && <figcaption>{v.caption}</figcaption>}
                                </figure>))}
                        </div>
                    </div>)}

                {/* TAKEAWAY â€” the lesson */}
                {data.takeaway && (<div id="project-takeaway" data-nav-section className="story-section takeaway-section">
                        <div className="section-header">
                            <span className="section-number">05</span>
                            <span className="section-title">TAKEAWAY</span>
                        </div>
                        <p className="takeaway-text">{data.takeaway}</p>
                    </div>)}

                {/* FOOTER â€” documents / external links */}
                {data.documents && data.documents.length > 0 && (<div className="story-section footer-section">
                        {data.documents.map((d, i) => (<a key={i} href={d.href} target="_blank" rel="noopener noreferrer" className="doc-button">
                                <span>{d.label}</span>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                                    <polyline points="15 3 21 3 21 9"/>
                                    <line x1="10" y1="14" x2="21" y2="3"/>
                                </svg>
                            </a>))}
                    </div>)}</>;
}
export default function ProjectModal({ data, isOpen, onClose, startIndex = 0 }: Props) { if (!isOpen || !data)
    return null; return <SharedStoryModal key={data.id} domain="project" onClose={onClose} startIndex={startIndex} story={{ title: data.title, hero: data.images, meta: [data.year?.toString()].filter(Boolean) as string[], hook: data.hook, label: 'PROJECT', chapters: [{ id: 'project-hero', name: 'Intro' }, { id: 'project-overview', name: 'Overview' }, ...(data.challenge || data.outcome ? [{ id: 'project-stakes', name: 'Stakes' }] : []), ...(data.story ? [{ id: 'project-story', name: 'Story' }] : []), ...(data.videos?.length ? [{ id: 'project-media', name: 'Media' }] : []), ...(data.takeaway ? [{ id: 'project-takeaway', name: 'Takeaway' }] : [])] }} chapters={data.chapters}><LegacyBody data={data}/></SharedStoryModal>; }
