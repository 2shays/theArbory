

import { type Post } from './types';
import { supabase } from './supabase';

function decodeHtmlEntities(text: string): string {
    if (!text) return '';
    // A more comprehensive list of HTML entities.
    const entities: [RegExp, string][] = [
        [/&lt;/g, '<'],
        [/&gt;/g, '>'],
        [/&amp;/g, '&'],
        [/&quot;/g, '"'],
        [/&#39;/g, "'"],
        [/&#x2F;/g, '/'],
        [/&#x27;/g, "'"],
        [/&#32;/g, ' '],
    ];

    for (const [entity, char] of entities) {
        text = text.replace(entity, char);
    }
    return text;
}

function stripHtml(text: string): string {
    if (!text) return '';
    return text.replace(/<[^>]*>/g, '');
}

function cleanText(text: string): string {
    if (!text) return '';
    let cleanedText = decodeHtmlEntities(text);
    cleanedText = stripHtml(cleanedText);

    // Remove URLs which can contain junk words like 'preview', 'redd', 'format', etc.
    cleanedText = cleanedText.replace(/https?:\/\/[^\s]+/g, '');

    // Clean out reddit-specific boilerplate from the text before counting words.
    cleanedText = cleanedText.replace(/submitted by\s+(\/u\/)?[\w-]+/gi, '');
    cleanedText = cleanedText.replace(/https?:\/\/www\.reddit\.com\/user\/[\w-]+/gi, '');
    cleanedText = cleanedText.replace(/\[link\]/g, '').replace(/\[comments\]/g, '');
    
    return cleanedText;
}

export async function getPosts(): Promise<Post[]> {
    try {
        // 1. Fetch sources first.
        const { data: sourcesData, error: sourcesError } = await supabase.from('sources').select('id, name, type');
        if (sourcesError) {
            console.error("CRITICAL: Failed to fetch sources.", sourcesError);
            throw new Error(sourcesError.message);
        }
        if (!sourcesData || sourcesData.length === 0) {
            console.warn("No sources found in the database. Returning empty array.");
            return [];
        }
        const sourcesMap = new Map(sourcesData.map(s => [s.id, { name: s.name, type: s.type }]));

        // 2. Fetch all posts.
        const { data: postsData, error: postsError } = await supabase
            .from('posts')
            .select('id, title, external_id, published_at, content, source_id');

        if (postsError) {
            console.error("Error fetching posts:", postsError);
            throw new Error(postsError.message);
        }
        if (!postsData) {
             console.warn("No posts found in the database.");
             return [];
        }

        // 3. Fetch all comments.
        let { data: commentsData, error: commentsError } = await supabase
            .from('comments')
            .select('id, post_id, external_id, content, published_at');

        if (commentsError) {
            console.error("Error fetching comments:", commentsError);
            throw new Error(commentsError.message);
        }
        if (!commentsData) {
             console.warn("No comments found in the database.");
             // This is not a fatal error, we might just have posts.
             commentsData = [];
        }

        // 4. Process and combine data.
        const allItems = [
            ...postsData.map(p => ({ ...p, item_type: 'post' as const })),
            ...commentsData.map(c => ({ ...c, item_type: 'comment' as const }))
        ];

        const postsById = new Map<string, any>();
        postsData.forEach(post => postsById.set(post.id, post));
        
        const mappedData: Post[] = allItems.map(item => {
            let sourceInfo;
            let title;
            let link;
            let itemType: 'post' | 'comment' = item.item_type;
            
            if (itemType === 'comment') {
                const parentPost = postsById.get(item.post_id);
                if (!parentPost) return null; // A comment's parent post must be in the fetched data.

                sourceInfo = sourcesMap.get(parentPost.source_id);
                title = `Comment in: "${parentPost.title}"`;
                link = `https://www.reddit.com${item.external_id}`;
            } else { // It's a post
                sourceInfo = sourcesMap.get(item.source_id);
                title = item.title || 'Untitled Post';
                link = sourceInfo?.type === 'reddit' 
                    ? `https://www.reddit.com${item.external_id}` 
                    : item.external_id; 
            }

            if (!sourceInfo) return null;

            return {
                id: item.id,
                title: title,
                link: link,
                updated: item.published_at,
                content: cleanText(item.content || ''),
                subreddit: sourceInfo.name,
                type: itemType,
                sourceType: sourceInfo.type as 'reddit' | 'external',
            };
        }).filter((item): item is Post => item !== null);

        mappedData.sort((a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime());
        return mappedData;

    } catch (error: any) {
        console.error("An unexpected error occurred in getPosts:", error.message || error);
        // The page component will catch this and display an error message.
        throw error;
    }
}
