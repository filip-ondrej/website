'use client';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { SharedStoryModal, readTimeOf, type StoryChapter } from './story-modal/SharedStoryModal';
export type CollaborationData = {
    chapters?: StoryChapter[];
    slug: string;
    name: string;
    description: string;
    established?: string;
    duration?: string;
    role?: string;
    location?: string;
    outcomes: string[];
    tags: string[];
    images: string[];
    story: string;
};
type Props = {
    data: CollaborationData | null;
    isOpen: boolean;
    onClose: () => void;
    logo?: string;
    href?: string;
    caption?: string;
};
function LegacyBody({ data, href }: {
    data: CollaborationData;
    href?: string;
}) {
    const storyMarkdown = React.useMemo(() => (<ReactMarkdown components={{
            h2: ({ children, ...props }) => (<h2 className="story-h2" {...props}>
                        <span className="h2-marker">
                            <svg className="h2-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 12h14M12 5l7 7-7 7"/>
                            </svg>
                        </span>
                        {children}
                    </h2>),
            h3: ({ children, ...props }) => (<h3 className="story-h3" {...props}>{children}</h3>),
            p: ({ children, ...props }) => (<p className="story-p" {...props}>{children}</p>),
            ul: ({ children, ...props }) => (<ul className="story-list" {...props}>{children}</ul>),
            ol: ({ children, ...props }) => (<ol className="story-list ordered" {...props}>{children}</ol>),
            li: ({ children, ...props }) => (<li className="story-li" {...props}>{children}</li>),
            blockquote: ({ children, ...props }) => (<blockquote className="story-quote" {...props}>
                        <span className="quote-mark">|</span>
                        {children}
                    </blockquote>),
            strong: ({ ...props }) => <strong className="story-emphasis" {...props}/>,
            // Media in the story body, all via markdown image syntax:
            //   ![caption](/images/foo.jpg)            → styled figure
            //   ![caption](https://vimeo.com/123)     → responsive Vimeo embed
            //   ![caption](https://youtube.com/watch?v=x | youtu.be/x) → YouTube embed
            // One convention for pictures AND videos so a collaboration's
            // media is added/removed by editing its .md file only.
            img: ({ src, alt }) => {
                const url = typeof src === 'string' ? src : '';
                const vimeo = url.match(/vimeo\.com\/(\d+)/);
                const youtube = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
                if (vimeo || youtube) {
                    const embedSrc = vimeo
                        ? `https://player.vimeo.com/video/${vimeo[1]}`
                        : `https://www.youtube-nocookie.com/embed/${youtube![1]}`;
                    return (<span className="story-media">
                                <iframe src={embedSrc} title={alt || 'Embedded video'} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="lazy"/>
                                {alt && <span className="story-media-caption">{alt}</span>}
                            </span>);
                }
                return (<span className="story-media">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={url} alt={alt || ''} loading="lazy" decoding="async"/>
                            {alt && <span className="story-media-caption">{alt}</span>}
                        </span>);
            },
        }}>
            {data?.story ?? ''}
        </ReactMarkdown>), [data?.story]);
    const readTime = readTimeOf(data.story);
    return <>                {/* SUMMARY */}
                <div id="collab-summary" className="story-section summary-section">
                    <div className="section-header">
                        <span className="section-number">01</span>
                        <span className="section-title">SUMMARY</span>
                    </div>

                    <div className="summary-content">
                        <p className="summary-text">{data.description}</p>

                        {(data.name || data.duration || data.location || data.role) && (<div className="summary-info">
                                {data.name && (<div className="info-card">
                                        <div className="info-label">Partner</div>
                                        <div className="info-value">{data.name}</div>
                                    </div>)}
                                {data.duration && (<div className="info-card">
                                        <div className="info-label">Duration</div>
                                        <div className="info-value">{data.duration}</div>
                                    </div>)}
                                {data.location && (<div className="info-card">
                                        <div className="info-label">Location</div>
                                        <div className="info-value">{data.location}</div>
                                    </div>)}
                                {data.role && (<div className="info-card">
                                        <div className="info-label">Role</div>
                                        <div className="info-value">{data.role}</div>
                                    </div>)}
                            </div>)}
                    </div>
                </div>

                {/* STAKES */}
                {data.outcomes && data.outcomes.length > 0 && (<div id="collab-stakes" className="story-section stakes-section">
                        <div className="section-header">
                            <span className="section-number">02</span>
                            <span className="section-title">THE STAKES</span>
                        </div>

                        <div className="outcomes-grid">
                            {data.outcomes.map((outcome, i) => (<div key={i} className="outcome-card">
                                    <div className="outcome-marker">{String(i + 1).padStart(2, '0')}</div>
                                    <p>{outcome}</p>
                                </div>))}
                        </div>
                    </div>)}

                {/* DETAILS */}
                <div id="collab-details" className="story-section story-content">
                    <div className="section-header">
                        <div>
                            <span className="section-number">03</span>
                            <span className="section-title">FULL DETAILS</span>
                        </div>
                        <div className="read-time-wrapper">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 6v6l4 2"/>
                            </svg>
                            <span>{readTime} MIN READ</span>
                        </div>
                    </div>

                    {storyMarkdown}
                </div>

                {/* FOOTER */}
                {href && (<div className="story-section footer-section">
                        <a href={href} target="_blank" rel="noopener noreferrer" className="website-button">
                            <span>Visit Website</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                                <polyline points="15 3 21 3 21 9"/>
                                <line x1="10" y1="14" x2="21" y2="3"/>
                            </svg>
                        </a>
                    </div>)}
    </>;
}
export default function CollaborationModal({ data, isOpen, onClose, logo, href, caption }: Props) { if (!isOpen || !data)
    return null; return <SharedStoryModal key={data.slug} domain="collaboration" onClose={onClose} startIndex={0} story={{ title: data.name, hero: data.chapters ? data.images : data.images.slice(0, 1), logo, meta: [caption, data.established, data.location].filter(Boolean).map(String), hook: data.description, label: 'COLLABORATION', chapters: [{ id: 'collab-hero', name: 'Intro' }, { id: 'collab-summary', name: 'Summary' }, ...(data.outcomes.length ? [{ id: 'collab-stakes', name: 'Stakes' }] : []), { id: 'collab-details', name: 'Details' }] }} chapters={data.chapters}><LegacyBody data={data} href={href}/></SharedStoryModal>; }
