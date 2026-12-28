// lib/loadCollaboration.ts
import { fetchStoryMarkdown } from './storyMarkdown';
import type { CollaborationData } from '@/components/CollaborationModal';

/**
 * Load collaboration markdown file and parse frontmatter + content
 * @param slug - Collaboration slug/ID (e.g., 'boyser', 'mtec')
 * @returns Parsed collaboration data
 */
export async function loadCollaboration(slug: string): Promise<CollaborationData> {
    try {
        const { data, content } = await fetchStoryMarkdown('collaborations', slug);

        // Return structured data
        return {
            slug: data.slug || slug,
            name: data.name || 'Untitled Collaboration',
            description: data.description || '',
            established: data.established,
            duration: data.duration,
            role: data.role,
            location: data.location,
            outcomes: data.outcomes || [],
            tags: data.tags || [],
            images: data.images || [],
            story: content.trim(),
        };
    } catch (error) {
        console.error('Error loading collaboration:', error);

        // Return fallback data if loading fails
        return {
            slug,
            name: 'Collaboration Not Found',
            description: 'Failed to load collaboration data',
            outcomes: [],
            tags: [],
            images: [],
            story: 'Unable to load the full story. Please try again later.',
        };
    }
}
