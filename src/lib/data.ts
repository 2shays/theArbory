
import { type WordCount, type Post, type TopicAnalysisData } from './types';
import { supabase } from './supabase';
import Sentiment from 'sentiment';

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
        const sentiment = new Sentiment();
        const wordCounts: Record<string, number> = {};
        const wordSentiments = new Map<string, number[]>(); // Stores sentiment scores for each word
        const authors = new Set(posts.map(p => p.author?.toLowerCase() || ''));

        posts.forEach(post => {
            const textContent = `${post.title} ${post.content}`;
            const cleanedText = cleanText(textContent, authors);
            
            // Analyze sentiment of the entire post/comment content
            const sentimentResult = sentiment.analyze(cleanedText);
            const score = sentimentResult.comparative; // Use comparative score for normalization

            const words = cleanedText
                .toLowerCase()
                .replace(/[^\w\s']/g, ' ') 
                .split(/\s+/) 
                .filter(word => word.length > 2 && !STOP_WORDS.has(word) && !authors.has(word) && isNaN(parseInt(word)));
            
            // Count word frequency
            words.forEach(word => {
                wordCounts[word] = (wordCounts[word] || 0) + 1;
            });

            // Associate sentiment score with each unique word in the document
            const uniqueWordsInDoc = new Set(words);
            uniqueWordsInDoc.forEach(word => {
                if (!wordSentiments.has(word)) {
                    wordSentiments.set(word, []);
                }
                wordSentiments.get(word)!.push(score);
            });
        });

        const sortedWordCounts: WordCount[] = Object.entries(wordCounts)
            .map(([word, count]) => {
                const scores = wordSentiments.get(word) || [];
                const avgSentiment = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
                return { word, count, sentiment: avgSentiment };
            })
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

        // 2. Sequentially fetch 5 most recent posts for each source to ensure all sources are queried
        let postsData: any[] = [];
        for (const source of sourcesData) {
            const { data, error: postsError } = await supabase
                .from('posts')
                .select('id, title, external_id, published_at, content, source_id')
                .eq('source_id', source.id)
                .order('published_at', { ascending: false })
                .limit(5);
            
            if (postsError) {
                console.error(`Error fetching posts for source ${source.name}:`, postsError.message);
                // Continue to next source if one fails
            } else if (data) {
                postsData = postsData.concat(data);
            }
        }
        
        // 3. Fetch recent comments for all the posts we've just fetched
        const postIds = postsData.map(p => p.id);
        let allComments: any[] = [];
        if (postIds.length > 0) {
             const { data, error: commentsError } = await supabase
                .from('comments')
                .select('id, post_id, external_id, content, author, published_at')
                .in('post_id', postIds)
                .order('published_at', { ascending: false });

            if (commentsError) {
                console.error('Error fetching comments from Supabase:', commentsError.message || commentsError);
                if (commentsError.message.includes("permission denied")) {
                    console.error("Supabase hint: This error suggests RLS is enabled on the 'comments' table. Please disable it.");
                }
            } else if(data) {
                allComments = data;
            }
        }

        // 4. Group comments by post and limit to 5 per post
        const commentsByPost = allComments.reduce((acc, comment) => {
            const postId = comment.post_id;
            if (!acc[postId]) {
                acc[postId] = [];
            }
            if (acc[postId].length < 5) {
                acc[postId].push(comment);
            }
            return acc;
        }, {} as Record<string, any[]>);

        const commentsData = Object.values(commentsByPost).flat();


        // 5. Create authors set for cleaning
        const authors = new Set(commentsData.map((c: any) => c.author?.toLowerCase()).filter(Boolean));
        const postsMap = new Map(postsData.map((p: any) => [p.id, { title: p.title, source_id: p.source_id }]));
        
        // 6. Map posts with cleaned content
        const mappedPosts: Post[] = postsData.map((p: any) => {
            const sourceInfo = sourcesMap.get(p.source_id);
            const link = sourceInfo?.type === 'reddit' ? `https://www.reddit.com${p.external_id}` : p.external_id;
            return {
                id: p.id,
                title: p.title || 'Untitled Post',
                link: link,
                author: 'N/A',
                updated: p.published_at,
                content: cleanText(p.content || '', authors),
                subreddit: sourceInfo?.name,
                type: 'post',
                sourceType: sourceInfo?.type as ('reddit' | 'external'),
            };
        });

        // 7. Map comments with cleaned content
        const mappedComments: Post[] = [];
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
                    content: cleanText(c.content || '', authors),
                    subreddit: sourceInfo?.name,
                    type: 'comment',
                    sourceType: sourceInfo?.type as ('reddit' | 'external'),
                });
            }
        });
        
        // 8. Combine, sort, and return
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
    console.log(`[Topic Analysis] Found ${posts.length} documents (posts & comments) to analyze.`);
    if (posts.length === 0) {
        return [];
    }

    const sentiment = new Sentiment();
    const authors = new Set(posts.map(p => p.author?.toLowerCase() || ''));
    const allStopWords = new Set([...STOP_WORDS, ...removedWords.map(w => w.toLowerCase())]);
    
    const topicToDocumentIds = new Map<string, Set<string>>();
    const topicToMentionCount = new Map<string, number>();
    const topicSentiments = new Map<string, number[]>();

    posts.forEach(doc => {
        if (!doc.id) return;
        
        const textToAnalyze = `${doc.title} ${doc.content}`;
        const text = cleanText(textToAnalyze, authors);
        
        const sentimentResult = sentiment.analyze(text);
        const score = sentimentResult.comparative;

        const ngrams = [...generateNgrams(text, 2, allStopWords), ...generateNgrams(text, 3, allStopWords)];
        
        const uniqueNgramsInDoc = new Set(ngrams);
        uniqueNgramsInDoc.forEach(ngram => {
            if (!topicToDocumentIds.has(ngram)) {
                topicToDocumentIds.set(ngram, new Set());
            }
            topicToDocumentIds.get(ngram)!.add(doc.id);

            if (!topicSentiments.has(ngram)) {
                topicSentiments.set(ngram, []);
            }
            topicSentiments.get(ngram)!.push(score);
        });

        ngrams.forEach(ngram => {
            topicToMentionCount.set(ngram, (topicToMentionCount.get(ngram) || 0) + 1);
        });
    });

    const topics = Array.from(topicToMentionCount.entries());

    const significantTopics = topics.filter(([, mentions]) => mentions > 1);

    const sortedTopics = significantTopics.sort(([, mentionsA], [, mentionsB]) => mentionsB - mentionsA);
    const topTopics = sortedTopics.slice(0, 20);

    const analysis: TopicAnalysisData[] = topTopics.map(([topic, mentions]) => {
        const scores = topicSentiments.get(topic) || [];
        const avgSentiment = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        
        return {
            topic,
            mentions,
            uniqueMentions: topicToDocumentIds.get(topic)?.size || 0,
            sentiment: avgSentiment,
        };
    });
    
    return analysis;
}
