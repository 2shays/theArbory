
import { type WordCount, type Post, type TopicAnalysisData } from './types';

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
  'deleted', 'removed', 'link', 'submitted', 'amp'
]);


function decodeHtmlEntities(text: string): string {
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
    return text.replace(/<[^>]*>/g, '');
}

async function fetchUrl(url: string): Promise<string> {
    const response = await fetch(url, { next: { revalidate: 3600 } }); // Revalidate every hour
    if (!response.ok) {
        console.error(`Failed to fetch RSS feed from ${url}: ${response.statusText}`);
        return ''; // Return empty string on error to not break Promise.all
    }
    return response.text();
}

async function processFeeds<T>(
    subreddits: string[],
    parser: (xmlText: string, subreddit: string, type: 'post' | 'comment') => T[]
): Promise<T[]> {
    const urlsToFetch = subreddits.flatMap(sub => [
        { url: `https://www.reddit.com/r/${sub}/.rss`, subreddit: sub, type: 'post' as const },
        { url: `https://www.reddit.com/r/${sub}/comments/.rss`, subreddit: sub, type: 'comment' as const }
    ]);
    
    const feedPromises = urlsToFetch.map(async ({ url, subreddit, type }) => {
        const xmlText = await fetchUrl(url);
        return { xmlText, subreddit, type };
    });

    const feedResults = await Promise.all(feedPromises);

    const results = feedResults.flatMap(({ xmlText, subreddit, type }) => {
        if (xmlText) {
            return parser(xmlText, subreddit, type);
        }
        return [];
    });

    return results;
}

function parsePosts(xmlText: string, subreddit: string, type: 'post' | 'comment'): Post[] {
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    const entries = [...xmlText.matchAll(entryRegex)].map(match => match[1]);

    const posts: Post[] = entries.map(entry => {
        const id = entry.match(/<id>([\s\S]*?)<\/id>/)?.[1] || '';
        let title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '';
        const link = entry.match(/<link href="([^"]*)"/)?.[1] || '';
        const authorWithPrefix = entry.match(/<author><name>([\s\S]*?)<\/name><\/author>/)?.[1] || 'N/A';
        const author = authorWithPrefix.replace('/u/', '');
        const updated = entry.match(/<updated>([\s\S]*?)<\/updated>/)?.[1] || '';
        
        const contentHtml = entry.match(/<content type="html">([\s\S]*?)<\/content>/)?.[1] || '';
        const decodedContent = decodeHtmlEntities(contentHtml);
        let content = stripHtml(decodedContent);

        // Remove "submitted by /u/username" text which is often part of the content
        content = content.replace(/submitted by\s*(\/u\/)?[\w-]+\s*/gi, '');
        // Remove direct links to user profiles that might be in the content
        content = content.replace(/https?:\/\/www\.reddit\.com\/user\/[\w-]+/gi, '');
        
        // Remove the author's name if it appears alone
        if (author !== 'N/A') {
             const authorRegex = new RegExp(`\\b${author.trim()}\\b`, 'gi');
             content = content.replace(authorRegex, '');
        }

        // Remove [link] and [comments] artifacts
        content = content
            .replace(/\[link\]/g, '')
            .replace(/\[comments\]/g, '')
            .trim();
        
        // Clean the author from the title if it exists.
        title = title.replace(/^\/?u\/[^\s]+\s+on\s+/i, '');


        return { id, title: decodeHtmlEntities(title), link, author, updated, content, subreddit, type };
    });

    return posts;
}

function cleanText(text: string, authors: Set<string>): string {
    let cleanedText = decodeHtmlEntities(text);
    cleanedText = stripHtml(cleanedText);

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
        const authors = new Set(posts.map(p => p.author.toLowerCase()));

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

export async function getPosts(subreddits: string[]): Promise<Post[]> {
    try {
        const allPosts = await processFeeds(subreddits, parsePosts);
        
        // Sort all posts by date, newest first
        allPosts.sort((a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime());

        return allPosts;
    } catch (error) {
        console.error("Error processing RSS feed for posts:", error);
        return [];
    }
}


function generateNgrams(text: string, n: number): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !STOP_WORDS.has(word) && isNaN(parseInt(word)));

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

export async function getTopicAnalysis(posts: Post[]): Promise<TopicAnalysisData[]> {
    const comments = posts.filter(p => p.type === 'comment');
    if (comments.length === 0) {
        return [];
    }

    const allNgrams: string[] = [];
    const authors = new Set(posts.map(p => p.author.toLowerCase()));

    comments.forEach(comment => {
        const text = cleanText(`${comment.title} ${comment.content}`, authors);
        const unigrams = generateNgrams(text, 1);
        const bigrams = generateNgrams(text, 2);
        const trigrams = generateNgrams(text, 3);
        allNgrams.push(...unigrams, ...bigrams, ...trigrams);
    });

    const ngramCounts: Record<string, number> = {};
    for (const ngram of allNgrams) {
        ngramCounts[ngram] = (ngramCounts[ngram] || 0) + 1;
    }
    
    const sortedNgrams = Object.entries(ngramCounts)
        .filter(([, count]) => count > 1) // Only consider topics mentioned more than once
        .sort(([, a], [, b]) => b - a)
        .map(([topic]) => topic);
    
    const topTopics = sortedNgrams.slice(0, 10);
    
    const analysis: TopicAnalysisData[] = [];
    
    for (const topic of topTopics) {
        let commentsWithTopic = 0;
        const commenters = new Set<string>();

        for (const comment of comments) {
            const commentText = cleanText(`${comment.title} ${comment.content}`, new Set([comment.author.toLowerCase()]));
            if (commentText.toLowerCase().includes(topic.toLowerCase())) {
                commentsWithTopic++;
                commenters.add(comment.author);
            }
        }

        if (commentsWithTopic > 0) {
            const percentageOfComments = (commentsWithTopic / comments.length) * 100;
            
            analysis.push({
                topic,
                percentageOfComments: parseFloat(percentageOfComments.toFixed(2)),
                uniqueCommenters: commenters.size,
                avgCommentDepth: 0 // Not available from RSS
            });
        }
    }

    return analysis.sort((a,b) => b.percentageOfComments - a.percentageOfComments);
}
