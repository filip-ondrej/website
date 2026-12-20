'use client';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { SharedStoryModal, readTimeOf, type StoryChapter } from './story-modal/SharedStoryModal';
import { filipRealEvents, impactConfig } from '@/data/graphData';
export type AchievementData = {
    chapters?: StoryChapter[];
    id: string;
    title: string;
    date: string;
    age?: number;
    location?: string;
    images: string[];
    videos?: string[];
    tags: string[];
    hook: string;
    pullQuote: string;
    challenge: string;
    outcome: string;
    metrics: string[];
    story: string;
    insight: string;
};
type Props = {
    data: AchievementData | null;
    isOpen: boolean;
    onClose: () => void;
};
function getImpactFromGraphData(storyId: string) {
    const matchingEvent = filipRealEvents.find(event => event.article === storyId);
    if (matchingEvent && matchingEvent.impactType !== 'None') {
        return {
            scale: matchingEvent.impactType,
            color: impactConfig.legendColors[matchingEvent.impactType],
        };
    }
    return {
        scale: 'Regional' as const,
        color: impactConfig.legendColors['Regional'],
    };
}
function LegacyBody({ data }: {
    data: AchievementData;
}) {
    const impactData = getImpactFromGraphData(data.id);
    const stakesStyle = { '--impact-color': impactData.color } as React.CSSProperties;
    const readTime = readTimeOf(data.story);
    return <>                {/* STAKES */}
                <div id="stakes" className="story-section stakes-section" style={stakesStyle}>
                    <div className="section-header">
                        <span className="section-number">01</span>
                        <span className="section-title">THE STAKES</span>
                    </div>

                    <div className="stakes-container">
                        <div className="stake-card challenge">
                            <div className="stake-header">
                                <div className="stake-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                                    </svg>
                                </div>
                                <div className="stake-label">Challenge</div>
                            </div>
                            <p>{data.challenge}</p>
                        </div>

                        <div className="stakes-divider">
                            <span className="divider-line"/>
                            <span className="divider-arrow">→</span>
                            <span className="divider-line"/>
                        </div>

                        <div className="stake-card outcome">
                            <div className="stake-header">
                                <div className="stake-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="20 6 9 17 4 12"/>
                                    </svg>
                                </div>
                                <div className="stake-label">Outcome</div>
                            </div>
                            <p>{data.outcome}</p>
                        </div>
                    </div>
                </div>

                {/* METRICS */}
                {data.metrics.length > 0 && (<div className="story-section metrics-section">
                        <div className="metrics-grid">
                            {data.metrics.map((metric, i) => (<div key={i} className="metric-badge" data-value={metric} style={{ animationDelay: `${i * 0.1}s` }}>
                                    {metric}
                                </div>))}
                        </div>
                    </div>)}

                {/* STORY */}
                <div id="story" className="story-section story-content">
                    <div className="section-header">
                        <div>
                            <span className="section-number">02</span>
                            <span className="section-title">THE STORY</span>
                        </div>
                        <div className="read-time-wrapper">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 6v6l4 2"/>
                            </svg>
                            <span>{readTime} MIN READ</span>
                        </div>
                    </div>

                    <ReactMarkdown components={{
            h2: ({ children, ...props }) => (<h2 className="story-h2" {...props}>
                                    <span className="h2-marker">
                                        <svg className="h2-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M5 12h14M12 5l7 7-7 7"/>
                                        </svg>
                                    </span>
                                    {children}
                                </h2>),
            h3: ({ children, ...props }) => (<h3 className="story-h3" {...props}>{children}</h3>),
            p: ({ children, ...props }) => {
                const text = children?.toString() || '';
                const imageMatch = text.match(/!\[IMAGE-(\d+)\]/);
                if (imageMatch) {
                    const idx = parseInt(imageMatch[1], 10);
                    const img = data.images[idx];
                    if (!img)
                        return null;
                    const parts = img.split('#');
                    const imagePath = parts[0].trim();
                    const caption = parts[1]?.trim();
                    return (<figure className="story-image">
                                            <div className="image-wrapper">
                                                <img src={imagePath} alt={caption || ''}/>
                                                <div className="image-border"/>
                                            </div>
                                            {caption && <figcaption>{caption}</figcaption>}
                                        </figure>);
                }
                return <p className="story-p" {...props}>{children}</p>;
            },
            ul: ({ children, ...props }) => (<ul className="story-list" {...props}>{children}</ul>),
            ol: ({ children, ...props }) => (<ol className="story-list ordered" {...props}>{children}</ol>),
            li: ({ children, ...props }) => (<li className="story-li" {...props}>{children}</li>),
            blockquote: ({ children, ...props }) => (<blockquote className="story-quote" {...props}>
                                    <span className="quote-mark">|</span>
                                    {children}
                                </blockquote>),
            strong: ({ ...props }) => <strong className="story-emphasis" {...props}/>,
        }}>
                        {data.story}
                    </ReactMarkdown>
                </div>

                {/* INSIGHT */}
                {data.insight && (<div id="insight" className="story-section insight-section">
                        <div className="section-header">
                            <span className="section-number">03</span>
                            <span className="section-title">THE LESSON</span>
                        </div>
                        <p className="insight-text">{data.insight}</p>
                    </div>)}

                {/* FOOTER */}
                <div className="story-section footer-section">
                    <div className="footer-tags">
                        {data.tags.map(tag => (<span key={tag} className="tag">#{tag}</span>))}
                    </div>
                </div></>;
}
export default function AchievementModal({ data, isOpen, onClose }: Props) { if (!isOpen || !data)
    return null; return <SharedStoryModal key={data.id} domain="achievement" onClose={onClose} startIndex={0} story={{ title: data.title, hero: data.chapters ? data.images : data.images.slice(0, 1), meta: [data.date, data.age ? 'AGE ' + data.age : '', data.location || ''].filter(Boolean), hook: data.hook, label: getImpactFromGraphData(data.id).scale, color: getImpactFromGraphData(data.id).color, chapters: [{ id: 'hero', name: 'Intro' }, { id: 'stakes', name: 'Stakes' }, { id: 'story', name: 'Story' }, ...(data.insight ? [{ id: 'insight', name: 'Insight' }] : [])] }} chapters={data.chapters}><LegacyBody data={data}/></SharedStoryModal>; }
