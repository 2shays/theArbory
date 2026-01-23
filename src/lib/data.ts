
import { type WordCount, type Post, type TopicAnalysisData } from './types';
import { supabase } from './supabase';

const HARDCODED_EXTERNAL_SOURCE_NAMES = ['UNEP', 'Grist', 'Inside Climate News', 'The Guardian'];

// A simple list of common English stop words.
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can', 'can\'t', 'cannot',
  'com', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each',
  'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d',
  'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d',
  'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more',
  'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought',
  'our', 'ours', 'ourselves', 'out', 'over', 'own', 'r', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s',
  'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them',
  'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this',
  'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re',
  'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who',
  'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'www', 'you', 'you\'d', 'you\'ll',
  'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves', 'https', 'http', 'reddit', 'comments', 'post', 'posts',
  'deleted', 'removed', 'link', 'submitted', 'amp', 'preview', 'redd'
]);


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

function cleanText(text: string, authors: Set<string>): string {
    if (!text) return '';
    let cleanedText = decodeHtmlEntities(text);
    cleanedText = stripHtml(cleanedText);

    // Remove URLs which can contain junk words like 'preview', 'redd', 'format', etc.
    cleanedText = cleanedText.replace(/https?:\/\/[^\s]+/g, '');

    // Clean out reddit-specific boilerplate from the text before counting words.
    cleanedText = cleanedText.replace(/submitted by\s+(\/u\/)?[\w-]+/gi, '');
    cleanedText = cleanedText.replace(/https?:\/\/www\.reddit\.com\/user\/[\w-]+/gi, '');
    cleanedText = cleanedText.replace(/\[link\]/g, '').replace(/\[comments\]/g, '');
    
    // Also remove author names specifically
    authors.forEach(author => {
        if (author && author !== 'N/A') {
            const authorRegex = new RegExp(`\\b${author.trim()}\\b`, 'gi');
            cleanedText = cleanedText.replace(authorRegex, '');
        }
    });

    return cleanedText;
}


export async function getWordFrequency(posts: Post[]): Promise<WordCount[]> {
    try {
        const allText = posts.map(p => `${p.title} ${p.content}`).join(' ');
        const authors = new Set(posts.map(p => p.author?.toLowerCase() || ''));

        const cleanedText = cleanText(allText, authors);
        
        const words = cleanedText
            .toLowerCase()
            .replace(/[^\w\s']/g, ' ') 
            .split(/\s+/) 
            .filter(word => word.length > 2 && !STOP_WORDS.has(word) && !authors.has(word) && isNaN(parseInt(word)));
        
        const wordCounts: Record<string, number> = {};
        words.forEach(word => {
            wordCounts[word] = (wordCounts[word] || 0) + 1;
        });

        const sortedWordCounts: WordCount[] = Object.entries(wordCounts)
            .map(([word, count]) => ({ word, count }))
            .sort((a, b) => b.count - a.count);

        return sortedWordCounts;

    } catch (error) {
        console.error("Error processing posts for word frequency:", error);
        return [];
    }
}

export async function getPosts(): Promise<Post[]> {
    try {
        // 1. Fetch all sources to map them to posts and comments
        const { data: sourcesData, error: sourcesError } = await supabase
            .from('sources')
            .select('id, name, type, url');

        if (sourcesError) {
            console.error('Error fetching sources from Supabase:', sourcesError.message || sourcesError);
            if (sourcesError.message.includes("permission denied")) {
                console.error("Supabase hint: This error suggests RLS is enabled on the 'sources' table. Please disable it.");
            }
            return [];
        }
        
        if (!sourcesData || sourcesData.length === 0) {
            console.warn(`Supabase query for 'sources' returned no data. Please ensure the table is populated.`);
            return [];
        }

        const sourcesMap = new Map(sourcesData.map(s => [s.id, { name: s.name, type: s.type, url: s.url }]));

        // 2. Fetch recent posts
        const { data: postsData, error: postsError } = await supabase
            .from('posts')
            .select('id, title, external_id, published_at, content, source_id')
            .order('published_at', { ascending: false })
            .limit(25);

        if (postsError) {
            console.error('Error fetching posts from Supabase:', postsError.message || postsError);
            if (postsError.message.includes("permission denied")) {
                console.error("Supabase hint: This error suggests RLS is enabled on the 'posts' table. Please disable it.");
            }
            return [];
        }
        
        const postsMap = new Map((postsData || []).map((p: any) => [p.id, { title: p.title, source_id: p.source_id }]));
        
        const mappedPosts: Post[] = (postsData || []).map((p: any) => {
            const sourceInfo = sourcesMap.get(p.source_id);
            const link = sourceInfo?.type === 'reddit' ? `https://www.reddit.com${p.external_id}` : p.external_id;
            return {
                id: p.id,
                title: p.title || 'Untitled Post',
                link: link,
                author: 'N/A',
                updated: p.published_at,
                content: p.content || '',
                subreddit: sourceInfo?.name,
                type: 'post',
                sourceType: sourceInfo?.type as ('reddit' | 'external'),
            };
        });

        // 3. Fetch recent comments for the posts we've just fetched
        const postIds = (postsData || []).map(p => p.id);
        const mappedComments: Post[] = [];

        if (postIds.length > 0) {
            const { data: commentsData, error: commentsError } = await supabase
                .from('comments')
                .select('id, post_id, external_id, content, author, published_at')
                .in('post_id', postIds)
                .order('published_at', { ascending: false });

            if (commentsError) {
                console.error('Error fetching comments from Supabase:', commentsError.message || commentsError);
                if (commentsError.message.includes("permission denied")) {
                    console.error("Supabase hint: This error suggests RLS is enabled on the 'comments' table. Please disable it.");
                }
            } else if (commentsData) {
                commentsData.forEach((c: any) => {
                    const parentPost = postsMap.get(c.post_id);
                    if (parentPost) {
                        const sourceInfo = sourcesMap.get(parentPost.source_id);
                        const link = sourceInfo?.type === 'reddit' ? `https://www.reddit.com${c.external_id}` : c.external_id;
                        mappedComments.push({
                            id: c.id,
                            title: `Comment in: "${parentPost.title}"`,
                            link: link,
                            author: c.author || 'N/A',
                            updated: c.published_at,
                            content: c.content || '',
                            subreddit: sourceInfo?.name,
                            type: 'comment',
                            sourceType: sourceInfo?.type as ('reddit' | 'external'),
                        });
                    }
                });
            }
        }
        
        // 4. Combine, sort, and return
        const combinedData = [...mappedPosts, ...mappedComments];
        combinedData.sort((a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime());

        return combinedData;

    } catch (error: any) {
        console.error("An unexpected error occurred in getPosts:", error.message || error);
        return [];
    }
}


function generateNgrams(text: string, n: number, customStopWords: Set<string> = STOP_WORDS): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !customStopWords.has(word) && isNaN(parseInt(word)));

  const ngrams: string[] = [];
  for (let i = 0; i <= words.length - n; i++) {
    const ngram = words.slice(i, i + n).join(' ');
    // a quick filter to avoid n-grams made of just single letters after split
    if (ngram.length > (n * 2 - 1)) {
        ngrams.push(ngram);
    }
  }
  return ngrams;
}

export async function getTopicAnalysis(posts: Post[], removedWords: string[] = []): Promise<TopicAnalysisData[]> {
    const comments = posts.filter(p => p.type === 'comment');
    console.log(`[Topic Analysis] Found ${comments.length} comments to analyze.`);
    if (comments.length === 0) {
        return [];
    }

    const authors = new Set(posts.map(p => p.author?.toLowerCase() || ''));
    const allStopWords = new Set([...STOP_WORDS, ...removedWords.map(w => w.toLowerCase())]);
    
    const topicToCommentIds = new Map<string, Set<string>>();
    const topicToMentionCount = new Map<string, number>();

    comments.forEach(comment => {
        if (!comment.id) return;
        
        const text = cleanText(comment.content, authors);
        const ngrams = [...generateNgrams(text, 2, allStopWords), ...generateNgrams(text, 3, allStopWords)];
        
        // Use a Set to only count each topic once per comment for the ranking
        const uniqueNgramsInComment = new Set(ngrams);
        uniqueNgramsInComment.forEach(ngram => {
            if (!topicToCommentIds.has(ngram)) {
                topicToCommentIds.set(ngram, new Set());
            }
            topicToCommentIds.get(ngram)!.add(comment.id);
        });

        // Separately, count all mentions for the tooltip data
        ngrams.forEach(ngram => {
            topicToMentionCount.set(ngram, (topicToMentionCount.get(ngram) || 0) + 1);
        });
    });

    const topicCounts = Array.from(topicToCommentIds.entries()).map(([topic, commentIds]) => ({
        topic,
        commentCount: commentIds.size,
    }));

    const sortedTopicCounts = topicCounts.sort((a, b) => b.commentCount - a.commentCount);
    const topTopics = sortedTopicCounts.slice(0, 10);

    const analysis: TopicAnalysisData[] = topTopics.map(({ topic, commentCount }) => ({
        topic,
        percentageOfComments: parseFloat(((commentCount / comments.length) * 100).toFixed(2)),
        mentions: topicToMentionCount.get(topic) || 0,
    }));
    
    return analysis;
}
