
import { type WordCount, type Post, type TopicAnalysisData } from './types';

const EXTERNAL_FEEDS = [
  { name: 'UNEP', url: 'https://www.unep.org/news-and-stories/rss.xml' },
  { name: 'Grist', url: 'https://grist.org/feed/' },
  { name: 'Inside Climate News', url: 'https://insideclimatenews.org/feed/' },
  { name: 'The Guardian', url: 'https://www.theguardian.com/environment/rss' }
];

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

function parsePosts(xmlText: string, subreddit: string, type: 'post' | 'comment', postLinkToExclude?: string): Post[] {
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
        
        // For both posts and comments, the title from the RSS feed can contain a
        // prepended author string like "/u/username on ...". This should be removed
        // using a generic regex, as the <author> tag for a comment entry refers
        // to the comment author, not the post author in the title.
        const genericAuthorInTitleRegex = /^\/?u\/[\w-]+\s+on\s+/i;
        title = title.replace(genericAuthorInTitleRegex, '');


        return { id, title: decodeHtmlEntities(title), link, author, updated, content, subreddit, type, sourceType: 'reddit' };
    }).filter(post => {
        if (!postLinkToExclude) return true;
        // Normalize URLs by removing trailing slash before comparing
        const normalizedPostLink = post.link.endsWith('/') ? post.link.slice(0, -1) : post.link;
        const normalizedExcludeLink = postLinkToExclude.endsWith('/') ? postLinkToExclude.slice(0, -1) : postLinkToExclude;
        return normalizedPostLink !== normalizedExcludeLink;
    });

    return posts;
}

function parseRssItems(xmlText: string, sourceName: string): Post[] {
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    const items = [...xmlText.matchAll(itemRegex)].map(match => match[1]);

    const posts: Post[] = items.map(item => {
        const title = item.match(/<title>([\s\S]*?)<\/title>/)?.[1].replace(/<!\[CDATA\[(.*?)\]\]>/s, '$1') || '';
        const link = item.match(/<link>([\s\S]*?)<\/link>/)?.[1] || '';
        const updated = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || new Date().toISOString();
        const author = item.match(/<dc:creator>([\s\S]*?)<\/dc:creator>/)?.[1].replace(/<!\[CDATA\[(.*?)\]\]>/s, '$1') || sourceName;
        
        let contentHtml = item.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/)?.[1] 
                         || item.match(/<description>([\s\S]*?)<\/description>/)?.[1] || '';
        
        contentHtml = contentHtml.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/s, '$1');

        const decodedContent = decodeHtmlEntities(contentHtml);
        const content = stripHtml(decodedContent).substring(0, 500) + (stripHtml(decodedContent).length > 500 ? '...' : '');

        const id = link || `${sourceName}-${title}-${updated}`;

        return { id, title: decodeHtmlEntities(title), link, author, updated, content, subreddit: sourceName, type: 'post', sourceType: 'external' };
    });

    return posts;
}


function cleanText(text: string, authors: Set<string>): string {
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
        // 1. Fetch all hot posts from all specified subreddits
        const postFeedUrls = subreddits.map(sub => ({ url: `https://www.reddit.com/r/${sub}/hot/.rss?limit=25`, subreddit: sub }));
        
        const postPromises = postFeedUrls.map(async ({ url, subreddit }) => {
            const xmlText = await fetchUrl(url);
            return xmlText ? parsePosts(xmlText, subreddit, 'post') : [];
        });

        const postsBySubreddit = await Promise.all(postPromises);
        const allPosts = postsBySubreddit.flat();

        // 2. For each post, fetch its comments
        const commentPromises = allPosts.map(async (post) => {
            let commentRssUrl = post.link;
            if (commentRssUrl.endsWith('/')) {
                commentRssUrl = commentRssUrl.slice(0, -1);
            }
            commentRssUrl += '.rss?limit=100'; // Get a good number of comments

            const commentsXml = await fetchUrl(commentRssUrl);
            // Pass the post link to the parser to exclude the original post from the comment list
            return commentsXml ? parsePosts(commentsXml, post.subreddit || '', 'comment', post.link) : [];
        });

        const commentsByPost = await Promise.all(commentPromises);
        const allComments = commentsByPost.flat();

        // 3. Fetch from external feeds
        const externalFeedPromises = EXTERNAL_FEEDS.map(async (feed) => {
            const xmlText = await fetchUrl(feed.url);
            return xmlText ? parseRssItems(xmlText, feed.name) : [];
        });

        const externalPostsNested = await Promise.all(externalFeedPromises);
        const allExternalPosts = externalPostsNested.flat();


        // 4. Combine posts and comments, then sort by date
        const combinedData = [...allPosts, ...allComments, ...allExternalPosts];
        combinedData.sort((a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime());
        
        return combinedData;

    } catch (error) {
        console.error("Error processing RSS feeds for posts:", error);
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
    if (comments.length === 0) {
        return [];
    }

    const authors = new Set(posts.map(p => p.author.toLowerCase()));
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
