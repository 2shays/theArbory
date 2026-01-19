
import { type WordCount, type Post } from './types';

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

function parseWordFrequency(xmlText: string): WordCount[] {
     const titleRegex = /<title>([\s\S]*?)<\/title>/g;
    const contentRegex = /<content type="html">([\s\S]*?)<\/content>/g;
    const authorRegex = /<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g;

    let titles = [...xmlText.matchAll(titleRegex)].map(match => match[1]);
    titles = titles.slice(1);
    
    const contents = [...xmlText.matchAll(contentRegex)].map(match => match[1]);
    const authors = [...xmlText.matchAll(authorRegex)].map(match => match[1].replace('/u/', '').trim());
    const authorStopWords = new Set(authors);


    const allText = [...titles, ...contents].join(' ');

    const decodedText = decodeHtmlEntities(allText);
    let plainText = stripHtml(decodedText);

    // Clean out reddit-specific boilerplate from the text before counting words.
    plainText = plainText.replace(/submitted by\s+(\/u\/)?[\w-]+/gi, '');
    plainText = plainText.replace(/https?:\/\/www\.reddit\.com\/user\/[\w-]+/gi, '');
    plainText = plainText.replace(/\[link\]/g, '').replace(/\[comments\]/g, '');
    
    // Also remove author names specifically
    authors.forEach(author => {
        if (author && author !== 'N/A') {
            const authorRegex = new RegExp(`\\b${author.trim()}\\b`, 'gi');
            plainText = plainText.replace(authorRegex, '');
        }
    });


    const words = plainText
        .toLowerCase()
        .replace(/[^\w\s']/g, ' ') 
        .split(/\s+/) 
        .filter(word => word.length > 2 && !STOP_WORDS.has(word) && !authorStopWords.has(word) && isNaN(parseInt(word)));
    
    return words.map(word => ({ word, count: 1 }));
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
        
        // Clean the author from the title if it exists
        if (authorWithPrefix !== 'N/A') {
            const prefixToRemove = `${authorWithPrefix} on `;
            if (title.startsWith(prefixToRemove)) {
                title = title.substring(prefixToRemove.length);
            }
        }


        return { id, title: decodeHtmlEntities(title), link, author, updated, content, subreddit, type };
    });

    return posts;
}

export async function getWordFrequency(subreddits: string[]): Promise<WordCount[]> {
    try {
        const allWords = await processFeeds(subreddits, (xmlText, _subreddit, _type) => parseWordFrequency(xmlText));
        
        const wordCounts: Record<string, number> = {};
        for (const word of allWords.map(w => w.word)) {
            wordCounts[word] = (wordCounts[word] || 0) + 1;
        }

        const sortedWordCounts: WordCount[] = Object.entries(wordCounts)
            .map(([word, count]) => ({ word, count }))
            .sort((a, b) => b.count - a.count);

        return sortedWordCounts;

    } catch (error) {
        console.error("Error processing RSS feed for word frequency:", error);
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
