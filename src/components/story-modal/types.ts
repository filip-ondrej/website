export type Photo = {
    src: string;
    alt?: string;
    caption?: string;
};
type Presentation = {
    enabled?: boolean;
    width?: 'wide';
    technical?: boolean;
};
export type StoryBlock = Presentation & ({
    type: 'overview' | 'story' | 'insight';
    heading?: string;
    subheading?: string;
    eyebrow?: string;
    paragraphs?: string[];
} | {
    type: 'facts' | 'specs';
    items: [
        string,
        string
    ][];
    title?: string;
    note?: string;
} | {
    type: 'cards';
    items: {
        label: string;
        text: string;
    }[];
} | {
    type: 'metrics';
    items: [
        string,
        string,
        string
    ][];
    note?: string;
} | ({
    type: 'photo';
} & Photo) | {
    type: 'pair' | 'gallery';
    images: Photo[];
} | {
    type: 'video';
    src: string;
    poster?: string;
    captions?: string;
    caption?: string;
} | {
    type: 'cad';
    model: string;
    poster: string;
    title?: string;
    text?: string;
    upAxis?: 'Y' | 'Z';
} | {
    type: 'code';
    code: string;
    filename?: string;
    language?: string;
    previewLines?: number;
    collapsible?: boolean;
    download?: string;
} | {
    type: 'downloads' | 'links';
    title?: string;
    items: {
        title: string;
        href: string;
        meta?: string;
        label?: string;
    }[];
} | {
    type: 'results';
    columns: string[];
    rows: string[][];
    title?: string;
    note?: string;
} | {
    type: 'quote';
    text: string;
    by?: string;
    role?: string;
} | {
    type: 'closing';
    text: string;
    note?: string;
});
export type StoryChapter = {
    id: string;
    nav?: string;
    title?: string;
    hero?: boolean;
    enabled?: boolean;
    blocks?: StoryBlock[];
};
