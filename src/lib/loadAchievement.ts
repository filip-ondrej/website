// lib/loadAchievement.ts
import { fetchStoryMarkdown } from './storyMarkdown';
import type { AchievementData } from '@/components/AchievementModal';

/**
 * Load achievement markdown file and parse frontmatter + content
 * @param id - Achievement ID (e.g., '2019-06-sydney')
 * @returns Parsed achievement data
 */
export async function loadAchievement(id: string): Promise<AchievementData> {
    try {
        const { data, content } = await fetchStoryMarkdown('achievements', id);

        // Return structured data with new fields
        return {
            id: data.id || id,
            title: data.title || 'Untitled Achievement',
            date: data.date || '',
            age: data.age,
            //grade: data.grade,
            location: data.location,
            images: data.images || [],
            videos: data.videos,
            tags: data.tags || [],
            hook: data.hook || '',
            pullQuote: data.pullQuote || '',
            challenge: data.challenge || '',
            //challengeImage: data.challengeImage,
            outcome: data.outcome || '',
            //outcomeImage: data.outcomeImage,
            metrics: data.metrics || [],
            story: content.trim(),
            insight: data.insight || '',
        };
    } catch (error) {
        console.error('Error loading achievement:', error);

        // Return fallback data if loading fails
        return {
            id,
            title: 'Achievement Not Found',
            date: '',
            images: [],
            tags: [],
            hook: '',
            pullQuote: '',
            challenge: 'Failed to load achievement data',
            outcome: '',
            metrics: [],
            story: 'Unable to load the full story. Please try again later.',
            insight: '',
        };
    }
}
